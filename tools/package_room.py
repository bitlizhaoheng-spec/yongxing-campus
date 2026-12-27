"""Rebuild the anonymous trial and package only room runtime files."""
from pathlib import Path
from tempfile import TemporaryDirectory
from zipfile import ZIP_DEFLATED, ZipFile
import hashlib
import subprocess
import sys

ROOT = Path(__file__).resolve().parents[1]
ARCHIVE = ROOT / 'dist' / 'yongxing-room-windows.zip'
FILES = (
    '启动校园服务器.cmd', '七人联机说明.md', 'launcher.py', 'host.html',
    'room_server.py', 'quicklink.py', 'basketball.py', 'pitch.py', 'duel.py', 'hide_room.py',
    'src/hide/worker.cjs', 'src/hide/engine.cjs', 'src/hide/ground.cjs',
    'preview/room.jpg', 'dist/trial/index.html', 'dist/trial/THREE-LICENSE.txt',
)


def main():
    subprocess.run([sys.executable, '-B', 'tools/build_football.py', '--check'], check=True, cwd=ROOT)
    subprocess.run([sys.executable, '-B', 'tools/build_preview.py'], check=True, cwd=ROOT)
    page = (ROOT / 'dist/trial/index.html').read_bytes()
    for marker in (b'yx-trial-v1', b'noindex,nofollow', b'makeCampusSession',
                   b'makeDuelController', b'campusHideDocument', b'basketball.disconnect',
                   b'campusPitch', b'campusFootballDocument', b'footballJoin', b'footballSolo',
                   b'createCampusMatch', b'makeMatchHud', b'matchBig', b'matchSmall'):
        if marker not in page:
            raise ValueError('Missing room component ' + marker.decode())
    with TemporaryDirectory(dir=ARCHIVE.parent) as temp:
        package = Path(temp) / ARCHIVE.name
        with ZipFile(package, 'w', compression=ZIP_DEFLATED, compresslevel=7) as archive:
            for name in FILES:
                path = ROOT / name
                if not path.is_file() or path.resolve() != path:
                    raise ValueError('Check runtime file ' + name)
                contents = path.read_bytes()
                if name.endswith('.cmd'):
                    contents = contents.replace(b'\r\n', b'\n').replace(b'\n', b'\r\n')
                archive.writestr('yongxing-room/' + name, contents)
        with ZipFile(package) as archive:
            if archive.testzip() or archive.read('yongxing-room/dist/trial/index.html') != page:
                raise ValueError('Package verification failed')
        package.replace(ARCHIVE)
    print(ARCHIVE.name, ARCHIVE.stat().st_size, hashlib.sha256(ARCHIVE.read_bytes()).hexdigest())


if __name__ == '__main__':
    main()
