"""Optional hide-and-seek match in the existing seven-seat campus room.

The room is the only owner of credentials and seats. The local Node worker
only gets display names, seat numbers, controls and simulation time. A single
pipe request can be in flight, so a slow simulation never queues stale frames
or holds up the campus clock.
"""
import asyncio
import json
import logging
import math
from pathlib import Path
import secrets
import shutil
import subprocess
import time


WORKER = Path(__file__).resolve().parent / "src" / "hide" / "worker.cjs"
MODES = ("bc", "b", "c")
ACTIONS = ("catch", "whistle", "follow", "student", "ball", "pot", "bin",
           "dash", "jump", "stop", None)
GRACE = 20


def _node_path():
    bundled = (Path.home() / ".cache" / "codex-runtimes" / "codex-primary-runtime"
               / "dependencies" / "node" / "bin" / "node.exe")
    return str(bundled) if bundled.is_file() else shutil.which("node")


class HideRoom:
    def __init__(self):
        self.members = {}
        self.names = {}
        self.expires = {}
        self.host = self.last_seeker = -1
        self.mode = "bc"
        self.error = ""
        self.phase = "lobby"
        self._match = None
        self._views = {}
        self._moves = {}
        self._inputs = []
        self._elapsed = 0
        self._ready = asyncio.Event()
        self._task = None
        self._closed = False

    def contains(self, p):
        return p.id in self.members and self.members[p.id] == p.token

    def _online(self):
        return sorted(i for i in self.members if i not in self.expires)

    def _elect(self):
        online = self._online()
        if self.host not in online:
            self.host = online[0] if online else next(iter(self.members), -1)

    def _reset(self):
        self._match = None
        self._views.clear()
        self._moves.clear()
        self._inputs.clear()
        self._elapsed = 0
        self.phase = "lobby"
        self.error = ""
        self._ready.set()

    def _forget_inputs(self, i):
        self._moves.pop(i, None)
        self._inputs = [row for row in self._inputs if row[0] != i]

    def _remove(self, i):
        self.members.pop(i, None)
        self.names.pop(i, None)
        self.expires.pop(i, None)
        self._forget_inputs(i)
        self._elect()
        if not self.members:
            self._reset()
            self.last_seeker = -1
            self.mode = "bc"

    def disconnect(self, p):
        if self.contains(p):
            self._forget_inputs(p.id)
            if self.phase in ("hide", "seek"):
                self._inputs.append([p.id, 0, 0, None])
            self.expires[p.id] = time.monotonic() + GRACE
            self._elect()

    def reconnect(self, p):
        if p.id not in self.members:
            return
        if not self.contains(p) or self.expires.get(p.id, math.inf) <= time.monotonic():
            self._remove(p.id)
            return
        self.expires.pop(p.id, None)
        self._forget_inputs(p.id)
        # A socket replacement between two ticks may be invisible to the worker.
        if self.phase in ("hide", "seek"):
            self._inputs.append([p.id, 0, 0, None])
        self._elect()

    def command(self, players, p, data, now):
        i = p.id
        if self._closed or players.get(i) is not p:
            return "请重新连接校园"
        op = data.get("op")
        if op == "join":
            if self.contains(p):
                return None
            if self.phase != "lobby":
                return "本局已开始，请等队长回到捉迷藏大厅"
            self.members[i] = p.token
            self.names[i] = p.name or f"同学{i+1}"
            self.expires.pop(i, None)
            self._elect()
            return None
        if not self.contains(p) or i in self.expires:
            return "请先加入捉迷藏"
        if op == "leave":
            self._remove(i)
            return None
        if op == "input":
            # In-flight movement packets can arrive after the final snapshot.
            if self.phase not in ("hide", "seek"):
                return None
            x, z, act = data.get("x", 0), data.get("z", 0), data.get("act")
            if act not in ACTIONS or any(type(v) not in (int, float) or
                                        not -1e6 <= v <= 1e6 for v in (x, z)):
                return "动作无效"
            if len(self._inputs) >= 128:
                return "动作过快，请稍后再试"
            scale = max(1, math.hypot(x, z))
            self._inputs.append([i, x / scale, z / scale, act])
            if x or z:
                self._moves[i] = now
            else:
                self._moves.pop(i, None)
            return None
        if self.host != i:
            return "请让捉迷藏队长操作"
        if self.phase not in ("lobby", "end"):
            return "本局还没结束"
        if op == "lobby":
            self._reset()
            return None
        mode = data.get("mode", self.mode)
        if op not in ("mode", "start") or mode not in MODES:
            return "玩法无效"
        self.mode = mode
        if op == "start":
            online = self._online()
            practice = len(online) == 1
            if practice:
                # Let a lone visitor try disguises immediately, then swap roles.
                human = online[0]
                seeker = (human + 1) % 7 if self.last_seeker in (-1, human) else human
            elif self.last_seeker < 0:
                seeker = secrets.choice(online)
            else:
                seeker = next((j for j in online if j > self.last_seeker), online[0])
            self._reset()
            self.phase = "starting"
            self._match = {"mode": mode, "names": [self.names.get(j) for j in range(7)],
                           "seeker": seeker, "practice": practice}
        return None

    def snapshot(self, p):
        if not self.contains(p):
            return None
        seats = [None] * 7
        for i in self.members:
            seats[i] = {"name": self.names[i], "online": i not in self.expires}
        return {"id": p.id, "host": self.host, "mode": self.mode, "seats": seats,
                "game": self._views.get(str(p.id)), "starting": self.phase == "starting",
                "error": self.error}

    def advance(self, players, now, dt):
        if not self.members or self._closed:
            return
        for i, deadline in list(self.expires.items()):
            if now >= deadline:
                self._remove(i)
        for i, token in self.members.items():
            p = players.get(i)
            if p is not None and p.token == token and p.name:
                self.names[i] = p.name
        if self.phase in ("lobby", "end"):
            return
        for i, last in list(self._moves.items()):
            if now - last > .8:
                self._moves.pop(i)
                self._inputs.append([i, 0, 0, None])
        if self.phase != "starting":
            self._elapsed = min(280, self._elapsed + max(0, dt))
        self._ready.set()
        if self._task is None or self._task.done():
            self._task = asyncio.create_task(self._run(), name="campus-hide")

    async def _run(self):
        proc = None
        try:
            node = await asyncio.to_thread(_node_path)
            if not node:
                raise FileNotFoundError("Node.js")
            proc = await asyncio.create_subprocess_exec(
                node, str(WORKER), stdin=asyncio.subprocess.PIPE, stdout=asyncio.subprocess.PIPE,
                stderr=asyncio.subprocess.DEVNULL, limit=256 * 1024,
                creationflags=getattr(subprocess, "CREATE_NO_WINDOW", 0))
            current = None
            while not self._closed:
                await self._ready.wait()
                self._ready.clear()
                match = self._match
                if match is None or self._closed:
                    break
                # Preserve the disguise during the reload grace period. The
                # actor stays in play and can still be caught. Only vacated
                # seats (leave, replacement or timeout) pass to the AI.
                packet = {"controlled": list(self.members), "dt": self._elapsed, "inputs": self._inputs}
                if current is not match:
                    current = packet["start"] = match
                self._inputs = []
                self._elapsed = 0
                async with asyncio.timeout(8):
                    proc.stdin.write(json.dumps(packet, separators=(",", ":")).encode() + b"\n")
                    await proc.stdin.drain()
                    line = await proc.stdout.readline()
                if not line:
                    raise RuntimeError("Hide worker stopped")
                if match is not self._match:
                    continue  # All members left or a new match started during pipe I/O.
                views = json.loads(line)
                self.phase = views["0"]["phase"]
                self.last_seeker = match["seeker"]
                self._views = views
                if self.phase == "end":
                    break
        except Exception:
            logging.exception("Hide-and-seek simulation unavailable")
            if self.members and not self._closed:
                self._reset()
                self.error = "捉迷藏启动或运行失败，请返回校园。房主可检查 Node.js 和捉迷藏文件。"
        finally:
            if proc is not None:
                proc.stdin.close()
                try:
                    await asyncio.wait_for(proc.wait(), timeout=1)
                except TimeoutError:
                    if proc.returncode is None:
                        proc.kill()
                    await proc.wait()

    async def close(self):
        self._closed = True
        self._ready.set()
        if self._task is not None:
            await asyncio.gather(self._task, return_exceptions=True)
