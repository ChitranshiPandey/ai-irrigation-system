from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker, declarative_base

from app.core.config import settings

# Engine: manages the actual connection pool to PostgreSQL
engine = create_engine(settings.DATABASE_URL)

# SessionLocal: a factory that creates new DB sessions per request
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

# Base: every SQLAlchemy model (Farmer, Farm, Crop, etc.) will inherit from this
Base = declarative_base()


def get_db():
    """
    Dependency used in FastAPI routes to get a DB session.
    Guarantees the session is always closed after the request finishes,
    even if an error occurs.
    """
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()