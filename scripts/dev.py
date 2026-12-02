import os
from pathlib import Path
import shutil
import signal
import subprocess
import sys
import time

from dotenv import load_dotenv


root = Path(__file__).resolve().parents[1]
load_dotenv(root / '.env')
required = ['BACKEND_HOST', 'BACKEND_PORT', 'FRONTEND_PORT', 'API_INTERNAL_URL']
missing = [name for name in required if not os.environ.get(name)]
if missing:
    raise SystemExit('Set these variables in .env: ' + ', '.join(missing))
npm = shutil.which('npm.cmd' if os.name == 'nt' else 'npm')
if not npm:
    raise SystemExit('Node.js and npm are required.')
children = []


def shutdown(*args):
    for process in children:
        if process.poll() is None:
            if os.name == 'nt':
                subprocess.run(['taskkill', '/PID', str(process.pid), '/T', '/F'], capture_output=True)
            else:
                os.killpg(process.pid, signal.SIGTERM)


try:
    subprocess.run([sys.executable, '-c', 'from app.db import initialize; initialize()'], cwd=root / 'backend', check=True)
    options = {'start_new_session': True} if os.name != 'nt' else {'creationflags': subprocess.CREATE_NEW_PROCESS_GROUP}
    for command, directory in [
        ([sys.executable, '-m', 'app.serve'], root / 'backend'),
        ([sys.executable, '-m', 'app.worker'], root / 'backend'),
        ([npm, 'run', 'dev'], root / 'frontend'),
    ]:
        children.append(subprocess.Popen(command, cwd=directory, env=os.environ.copy(), **options))
    print('PAY IT FWD is starting. Open the Local URL printed by Vite. Ctrl+C stops all services.', flush=True)
    while all(process.poll() is None for process in children):
        time.sleep(1)
    failed = next(process for process in children if process.poll() is not None)
    raise SystemExit(f'A service exited with code {failed.returncode}. Other services have been stopped.')
except KeyboardInterrupt:
    print('Stopping PAY IT FWD.')
finally:
    shutdown()
