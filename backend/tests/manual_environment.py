from contextlib import contextmanager
from importlib import import_module
import os
from pathlib import Path
import sys
import tempfile


@contextmanager
def isolated_app_database():
    if 'app.db' in sys.modules:
        raise RuntimeError('Run this optional manual check in a fresh Python process.')
    previous = {key: os.environ.get(key) for key in ('DATA_DIR', 'DATABASE_URL', 'DEMO_SEED')}
    with tempfile.TemporaryDirectory(prefix='payitfwd-manual-') as temporary:
        database = None
        try:
            os.environ['DATA_DIR'] = temporary
            os.environ['DEMO_SEED'] = 'false'
            os.environ['DATABASE_URL'] = f'sqlite:///{(Path(temporary) / "integration.db").as_posix()}'
            database = import_module('app.db')
            database.initialize()
            yield database
        finally:
            try:
                if database is not None:
                    database.engine.dispose()
            finally:
                for key, value in previous.items():
                    if value is None:
                        os.environ.pop(key, None)
                    else:
                        os.environ[key] = value
