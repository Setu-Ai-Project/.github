import os
from collections.abc import Generator
from pathlib import Path
from dotenv import load_dotenv
from sqlmodel import Session, create_engine

# Explicitly load .env from the backend directory
env_path = Path(__file__).resolve().parent / ".env"
load_dotenv(dotenv_path=env_path)

_raw_db_url = (os.getenv("DATABASE_URL") or "").strip()

if not _raw_db_url or "YOUR_PASSWORD_HERE" in _raw_db_url:
    # Graceful serverless/local fallback so testing works immediately without Postgres
    if os.getenv("VERCEL"):
        DATABASE_URL = "sqlite:////tmp/setuai.db"
    else:
        local_db = Path(__file__).resolve().parent / "setuai_local.db"
        DATABASE_URL = f"sqlite:///{local_db.as_posix()}"
else:
    DATABASE_URL = _raw_db_url

if DATABASE_URL.startswith("postgresql://"):
    DATABASE_URL = DATABASE_URL.replace("postgresql://", "postgresql+psycopg2://", 1)

connect_args = {"check_same_thread": False} if DATABASE_URL.startswith("sqlite") else {}
engine = create_engine(DATABASE_URL, echo=False, connect_args=connect_args)


def get_session() -> Generator[Session, None, None]:
    """FastAPI dependency that yields a database session per request."""
    with Session(engine) as session:
        yield session
