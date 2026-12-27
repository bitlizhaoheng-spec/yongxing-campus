"""Offline tests: no cloudflared execution, downloads or network listeners."""

import asyncio
import hashlib
import io
import os
import sys
import tempfile
import unittest
from pathlib import Path
from unittest.mock import AsyncMock, Mock, patch

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
import quicklink as q


URL = "https://one-2-foo.trycloudflare.com"
LOG = f"INF |  {URL}/  |\nINF Registered tunnel connection connIndex=0\n".encode()


class DownloadTests(unittest.TestCase):
    def test_verify_then_replace(self):
        with tempfile.TemporaryDirectory() as tmp, patch.object(
                q.urllib.request, "build_opener") as opener:
            target = Path(tmp) / "client.exe"
            target.write_bytes(b"existing")
            fetch = opener.return_value.open
            fetch.return_value = io.BytesIO(b"invalid")
            with self.assertRaisesRegex(RuntimeError, "SHA-256"):
                q._download(target)
            self.assertEqual(target.read_bytes(), b"existing")
            self.assertEqual(list(target.parent.iterdir()), [target])
            data = b"mock binary"
            fetch.return_value = io.BytesIO(data)
            with patch.object(q, "_SHA256", hashlib.sha256(data).hexdigest()):
                q._download(target)
                self.assertTrue(q._verified(target))
                self.assertEqual(target.read_bytes(), data)
            self.assertEqual(fetch.call_args.args[0], q._DOWNLOAD)

    def test_redirects(self):
        for url in ("http://github.com/a", "https://github.com.invalid/a", "file:///a"):
            with self.assertRaises(RuntimeError):
                q._GitHubRedirect().redirect_request(None, None, 302, "", {}, url)

    @unittest.skipUnless(os.name == "nt", "Windows only")
    def test_cache_and_path_are_reverified(self):
        with tempfile.TemporaryDirectory() as tmp, patch.dict(os.environ, {"LOCALAPPDATA": tmp}), \
                patch.object(q.shutil, "which", return_value=None) as which, \
                patch.object(q, "_download") as download, \
                patch.object(q, "_SHA256", hashlib.sha256(b"verified").hexdigest()):
            target = q._executable()
            download.assert_called_once_with(target)
            target.parent.mkdir(parents=True)
            target.write_bytes(b"verified")
            self.assertEqual(q._executable(), target)
            target.write_bytes(b"unexpected")
            installed = Path(tmp) / "installed.exe"
            installed.write_bytes(b"verified")
            which.return_value = str(installed)
            self.assertEqual(q._executable(), installed.resolve())
            installed.write_bytes(b"unexpected")
            q._executable()
            self.assertEqual(download.call_count, 2)


class LifecycleTests(unittest.IsolatedAsyncioTestCase):
    async def asyncSetUp(self):
        self.proc = Mock(pid=1234, returncode=None, stdout=asyncio.StreamReader())
        self.proc.wait = AsyncMock()
        self.proc.kill.side_effect = self.terminate
        self.exe = self.enterContext(patch.object(q, "_executable", return_value="fake.exe"))
        self.launch = self.enterContext(patch.object(
            asyncio, "create_subprocess_exec", return_value=self.proc))
        self.guard = self.enterContext(patch.object(q, "_guard_child"))

    def terminate(self):
        self.proc.returncode = 1
        self.proc.stdout.feed_eof()

    async def test_success_and_cleanup(self):
        self.proc.stdout.feed_data(LOG)
        with patch.dict(os.environ, {"GAME_KEY": "secret", "TUNNEL_TOKEN": "secret"}):
            tunnel = await q.start_tunnel(8123)
        self.assertEqual(tunnel.url, URL)
        self.assertTrue(tunnel.alive())
        args, opts = self.launch.call_args
        self.assertIn("--config=", args)
        self.assertIn("--no-autoupdate", args)
        self.assertEqual(args[args.index("--url") + 1], "http://127.0.0.1:8123")
        self.assertEqual(args[args.index("--metrics") + 1], "127.0.0.1:0")
        self.assertNotIn("GAME_KEY", opts["env"])
        self.assertNotIn("TUNNEL_TOKEN", opts["env"])
        await tunnel.close()
        await tunnel.close()
        self.assertFalse(tunnel.alive())
        self.guard.return_value.assert_called_once()
        self.proc.kill.assert_called_once()

    async def test_bad_ports_before_download(self):
        for val in (-1, 0, 65536, True, "80", "80?key=123"):
            with self.assertRaises(ValueError):
                await q.start_tunnel(val)
        self.exe.assert_not_called()
        self.launch.assert_not_called()

    async def test_reject_non_tunnel_urls_and_do_not_forward_raw_output(self):
        for invalid in (URL + ".example", URL + ":443", URL + "@host", URL + "/secret",
                        "https://api.trycloudflare.com", "http://a.trycloudflare.com"):
            self.proc.stdout.feed_data((invalid + "\n").encode())
        self.proc.stdout.feed_data(b"Registered tunnel connection\n")
        self.proc.stdout.feed_eof()
        with self.assertRaisesRegex(RuntimeError, "启动失败") as err:
            await q.start_tunnel(8123)
        self.assertNotIn("secret", str(err.exception))
        self.guard.return_value.assert_called_once()

    async def test_unregistered_url_times_out(self):
        self.proc.stdout.feed_data((URL + "\n").encode())
        with patch.object(q, "_START_TIMEOUT", 0.01):
            with self.assertRaisesRegex(RuntimeError, "超时"):
                await q.start_tunnel(8123)
        self.proc.kill.assert_called_once()

    async def test_abort_during_startup(self):
        task = asyncio.create_task(q.start_tunnel(8123))
        async with asyncio.timeout(3):
            while not self.guard.called:
                await asyncio.sleep(0.01)
        task.cancel()
        with self.assertRaises(asyncio.CancelledError):
            await task
        self.guard.return_value.assert_called_once()
        self.proc.kill.assert_called_once()

    async def test_guard_failure_fails_closed(self):
        self.guard.side_effect = OSError("private diagnostic")
        with self.assertRaisesRegex(RuntimeError, "托管"):
            await q.start_tunnel(8123)
        self.proc.kill.assert_called_once()


@unittest.skipUnless(os.name == "nt", "Windows only")
class WindowsJobTests(unittest.IsolatedAsyncioTestCase):
    async def test_job_close_terminates_local_stub(self):
        # Real Windows job around a harmless Python stand-in, no sockets.
        child = await asyncio.create_subprocess_exec(
            sys.executable, "-I", "-S", "-c", "import time; print(1, flush=True); time.sleep(10)",
            creationflags=q.subprocess.CREATE_NO_WINDOW, stdout=q.subprocess.PIPE)
        try:
            self.assertEqual((await child.stdout.readline()).strip(), b"1")
            release = q._guard_child(child.pid)
            release()
            # Windows may report exit code zero for KILL_ON_JOB_CLOSE.
            await asyncio.wait_for(child.wait(), 3)
            self.assertIsNotNone(child.returncode)
        finally:
            if child.returncode is None:
                child.kill()
                await child.wait()

    async def test_close_with_stub_stream(self):
        real_spawn = asyncio.create_subprocess_exec

        async def stub(*_args, **opts):
            code = f"import sys,time; sys.stdout.buffer.write({LOG!r}); sys.stdout.flush(); time.sleep(10)"
            return await real_spawn(sys.executable, "-I", "-S", "-c", code, **opts)

        with patch.object(q, "_executable", return_value="fake.exe"), \
                patch.object(asyncio, "create_subprocess_exec", side_effect=stub):
            async with asyncio.timeout(4):
                tunnel = await q.start_tunnel(8123)
                self.assertTrue(tunnel.alive())
                await tunnel.close()
                self.assertFalse(tunnel.alive())


if __name__ == "__main__":
    unittest.main()
