import logging
from sqlalchemy import create_engine, inspect, text
from sqlalchemy.orm import declarative_base, sessionmaker

from app.config import get_settings

logger = logging.getLogger("aivoa.database")
settings = get_settings()

Base = declarative_base()


def _create_resilient_engine():
    primary_url = settings.database_url
    if primary_url.startswith("postgresql"):
        try:
            pg_engine = create_engine(
                primary_url,
                pool_pre_ping=True,
                connect_args={"connect_timeout": 3},
            )
            with pg_engine.connect() as conn:
                conn.execute(text("SELECT 1"))
            logger.info("Connected to PostgreSQL primary database.")
            return pg_engine, "postgresql"
        except Exception as exc:
            logger.warning(
                "PostgreSQL unavailable (%s). Falling back to local SQLite at %s.",
                exc,
                settings.sqlite_fallback_path,
            )

    sqlite_url = f"sqlite:///{settings.sqlite_fallback_path}"
    sqlite_engine = create_engine(
        sqlite_url,
        connect_args={"check_same_thread": False},
    )
    return sqlite_engine, "sqlite"


engine, active_db_backend = _create_resilient_engine()
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)


def _ensure_investigation_columns() -> None:
    inspector = inspect(engine)
    if not inspector.has_table("rca_investigations"):
        return

    existing_cols = {col["name"] for col in inspector.get_columns("rca_investigations")}
    migrations: list[str] = []
    if "created_by_email" not in existing_cols:
        migrations.append("ALTER TABLE rca_investigations ADD COLUMN created_by_email VARCHAR(255)")
    if "created_by_name" not in existing_cols:
        migrations.append("ALTER TABLE rca_investigations ADD COLUMN created_by_name VARCHAR(255)")

    if migrations:
        with engine.begin() as conn:
            for ddl in migrations:
                conn.execute(text(ddl))
        logger.info("Applied safe column migration to rca_investigations.")


def init_db() -> None:
    from app import models  # noqa: F401
    Base.metadata.create_all(bind=engine)
    _ensure_investigation_columns()


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
