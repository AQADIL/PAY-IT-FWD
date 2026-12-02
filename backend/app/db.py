import os
from pathlib import Path

from dotenv import load_dotenv
from sqlalchemy import create_engine, event
from sqlalchemy.orm import DeclarativeBase, sessionmaker

load_dotenv(Path(__file__).resolve().parents[2] / '.env')


class Base(DeclarativeBase):
    pass


data_dir = Path(os.environ.get('DATA_DIR', str(Path(__file__).resolve().parents[1] / 'data')))
data_dir.mkdir(parents=True, exist_ok=True)
database_url = os.environ.get('DATABASE_URL', f'sqlite:///{data_dir / "payitfwd.db"}')
connect_args = {'check_same_thread': False, 'timeout': 30} if database_url.startswith('sqlite') else {}
engine = create_engine(database_url, connect_args=connect_args, pool_pre_ping=True)
SessionLocal = sessionmaker(bind=engine, expire_on_commit=False)

if database_url.startswith('sqlite'):
    @event.listens_for(engine, 'connect')
    def configure_sqlite(connection, record):
        connection.execute('PRAGMA foreign_keys=ON')
        connection.execute('PRAGMA journal_mode=WAL')
        connection.execute('PRAGMA busy_timeout=30000')


def get_db():
    with SessionLocal() as session:
        try:
            yield session
        finally:
            session.rollback()


def initialize():
    from .models import StateLock, Fund
    Base.metadata.create_all(engine)
    with SessionLocal.begin() as db:
        if db.get(StateLock, 1) is None:
            db.add(StateLock(id=1, version=0))
        if db.get(Fund, 1) is None:
            db.add(Fund(id=1, balance_units=0, reserved_units=0))
    if os.environ.get('DEMO_SEED', 'false').lower() == 'true':
        from .demo_seed import seed_demo
        with SessionLocal.begin() as db:
            seed_demo(db)
