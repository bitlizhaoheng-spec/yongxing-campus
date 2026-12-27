"""Opt-in Cloudflare Quick Tunnel for the Windows host. No work on import."""

import asyncio
import ctypes
import hashlib
import os
import platform
import re
import shutil
import subprocess
import tempfile
import time
import urllib.request
from contextlib import suppress
from http.client import HTTPException
from pathlib import Path
from urllib.parse import urlsplit


# https://github.com/cloudflare/cloudflared/releases/tag/2026.12.2
_VERSION = "2026.12.2"
_SHA256 = "6957105acaf646bd45a85f651057bde93738a7124dc41d6324f8abfe530a7264"
_DOWNLOAD = ("https://github.com/cloudflare/cloudflared/releases/download/"
             f"{_VERSION}/cloudflared-windows-amd64.exe")
_PUBLIC_URL = re.compile(
    rb'(?:^|[\s|"])(https://(?!api\.)[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?'
    rb'\.trycloudflare\.com)/?(?=$|[\s|"])'
)
_START_TIMEOUT = 45


class _GitHubRedirect(urllib.request.HTTPRedirectHandler):
    def redirect_request(self, req, fp, code, msg, headers, newurl):
        dest = urlsplit(newurl)
        if dest.scheme != "https" or dest.netloc not in {
            "github.com", "release-assets.githubusercontent.com",
            "objects.githubusercontent.com",
        }:
            raise RuntimeError("下载地址异常，已停止下载 cloudflared。")
        return super().redirect_request(req, fp, code, msg, headers, newurl)


def _verified(path):
    if not path.is_file():
        return False
    with path.open("rb") as f:
        return hashlib.file_digest(f, "sha256").hexdigest() == _SHA256


def _download(target):
    target.parent.mkdir(parents=True, exist_ok=True)
    deadline = time.monotonic() + 120
    opener = urllib.request.build_opener(_GitHubRedirect())
    with tempfile.NamedTemporaryFile(dir=target.parent, suffix=".part", delete=False) as out:
        part = Path(out.name)
    try:
        with opener.open(_DOWNLOAD, timeout=15) as response, part.open("wb") as out:
            while chunk := response.read(256 * 1024):
                if time.monotonic() > deadline or out.tell() + len(chunk) > 128 * 1024**2:
                    raise RuntimeError("cloudflared 下载超时或文件过大，请检查网络后重试。")
                out.write(chunk)
        if not _verified(part):
            raise RuntimeError("cloudflared 文件未通过官方 SHA-256 校验，已拒绝运行。")
        part.replace(target)
    finally:
        part.unlink(missing_ok=True)


def _executable():
    if os.name != "nt" or platform.machine().lower() not in ("amd64", "x86_64"):
        raise RuntimeError("临时公网链接目前只支持 Windows x64 房主。")
    local = os.environ.get("LOCALAPPDATA")
    if not local or not Path(local).is_absolute():
        raise RuntimeError("找不到 Windows 本地应用数据目录，无法准备公网链接。")
    target = Path(local) / "YongxingCampus" / f"cloudflared-{_VERSION}.exe"
    try:
        if _verified(target):
            return target
        installed = shutil.which("cloudflared.exe")
        if installed and _verified(Path(installed)):
            return Path(installed).resolve()
        _download(target)
        return target
    except (OSError, HTTPException, ValueError):
        raise RuntimeError("无法准备 cloudflared。请检查 GitHub 连通性和本地磁盘空间后重试。") from None


def _guard_child(pid):
    """Return a job closer. Windows also closes the job if the host crashes."""
    from ctypes import c_size_t, c_longlong, c_uint32, c_void_p

    class Limits(ctypes.Structure):
        # JOBOBJECT_EXTENDED_LIMIT_INFORMATION, including the embedded IO_COUNTERS.
        _fields_ = [
            ("times", c_longlong * 2), ("flags", c_uint32),
            ("working_set", c_size_t * 2), ("active", c_uint32),
            ("affinity", c_size_t), ("priority", c_uint32), ("schedule", c_uint32),
            ("io", c_longlong * 6), ("memory", c_size_t * 4),
        ]

    kernel = ctypes.WinDLL("kernel32", use_last_error=True)
    kernel.CreateJobObjectW.restype = kernel.OpenProcess.restype = c_void_p
    kernel.CloseHandle.argtypes = [c_void_p]
    kernel.SetInformationJobObject.argtypes = [c_void_p, c_uint32, c_void_p, c_uint32]
    kernel.AssignProcessToJobObject.argtypes = [c_void_p, c_void_p]
    job = kernel.CreateJobObjectW(None, None)
    if not job:
        raise ctypes.WinError(ctypes.get_last_error())
    try:
        limits = Limits(flags=0x2000)  # JOB_OBJECT_LIMIT_KILL_ON_JOB_CLOSE
        if not kernel.SetInformationJobObject(job, 9, ctypes.byref(limits), ctypes.sizeof(limits)):
            raise ctypes.WinError(ctypes.get_last_error())
        child = kernel.OpenProcess(0x0101, False, pid)  # SET_QUOTA | TERMINATE
        if not child:
            raise ctypes.WinError(ctypes.get_last_error())
        try:
            if not kernel.AssignProcessToJobObject(job, child):
                raise ctypes.WinError(ctypes.get_last_error())
        finally:
            kernel.CloseHandle(child)
    except BaseException:
        kernel.CloseHandle(job)
        raise
    return lambda: kernel.CloseHandle(job)


async def _read_startup(stream):
    url = None
    while line := await stream.readline():
        match = _PUBLIC_URL.search(line)
        if match:
            url = match[1].decode("ascii")
        # cloudflared prints the hostname before it connects to the edge.
        if url and b"Registered tunnel connection" in line:
            return url
    raise RuntimeError("临时公网链接启动失败。请检查能否连接 Cloudflare 后重试。")


async def _discard(stream):
    # Avoid filling a pipe or retaining logs with request data.
    while await stream.read(65536):
        pass


class _Tunnel:
    def __init__(self, proc):
        self._proc = proc
        self._release = self._reader = None
        self.url = ""

    def alive(self):
        """Process status only. Remote connectivity can still fluctuate."""
        return self._proc.returncode is None and self._release is not None

    async def close(self):
        if self._release is not None:
            self._release()
            self._release = None
        if self._proc.returncode is None:
            with suppress(ProcessLookupError):
                self._proc.kill()
        if self._reader is None:
            self._reader = asyncio.create_task(_discard(self._proc.stdout))
        await asyncio.gather(self._reader, self._proc.wait(), return_exceptions=True)


async def start_tunnel(port: int) -> _Tunnel:
    """Only call on explicit public hosting. Always await close() on host exit."""
    if type(port) is not int or not 1 <= port <= 65535:
        raise ValueError("开服端口必须是 1 到 65535 之间的整数。")
    exe = await asyncio.to_thread(_executable)
    # Drop inherited tunnel options, credentials and game secrets. An explicitly
    # empty --config prevents discovery of the host's personal tunnel config.
    env = {k: os.environ[k] for k in ("SYSTEMROOT", "WINDIR", "TEMP", "TMP", "USERPROFILE")
           if k in os.environ}
    tunnel = None
    try:
        proc = await asyncio.create_subprocess_exec(
            str(exe), "tunnel", "--config=", "--no-autoupdate",
            "--metrics", "127.0.0.1:0", "--loglevel", "info",
            "--url", f"http://127.0.0.1:{port}",
            env=env, stdin=subprocess.DEVNULL, stdout=subprocess.PIPE, stderr=subprocess.STDOUT,
            creationflags=getattr(subprocess, "CREATE_NO_WINDOW", 0),
        )
        tunnel = _Tunnel(proc)
        tunnel._release = _guard_child(proc.pid)
        async with asyncio.timeout(_START_TIMEOUT):
            tunnel.url = await _read_startup(proc.stdout)
        if not tunnel.alive():
            raise RuntimeError("临时公网链接已断开，请重新开服。")
        tunnel._reader = asyncio.create_task(_discard(proc.stdout))
        return tunnel
    except BaseException as exc:
        if tunnel is not None:
            await tunnel.close()
        if isinstance(exc, TimeoutError):
            raise RuntimeError("连接 Cloudflare 超时，请检查网络后重试。") from None
        if isinstance(exc, (OSError, ValueError, NotImplementedError)):
            raise RuntimeError("无法启动或托管 cloudflared 进程，请检查系统权限和安全软件。") from None
        raise
