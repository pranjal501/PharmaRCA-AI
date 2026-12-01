from datetime import datetime, timezone
import uuid
from sqlalchemy import Column, DateTime, Integer, JSON, String, Text

from app.database import Base


def _utcnow():
    return datetime.now(timezone.utc)


class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, autoincrement=True)
    full_name = Column(String(255), nullable=False)
    email = Column(String(255), nullable=False, unique=True, index=True)
    password_hash = Column(String(512), nullable=False)
    role = Column(String(128), nullable=False, default="QA Lead")
    organization = Column(String(255), nullable=False, default="AIVOA Pharma")
    created_at = Column(DateTime(timezone=True), nullable=False, default=_utcnow)


class Investigation(Base):
    __tablename__ = "rca_investigations"

    id = Column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    deviation_id = Column(String(64), nullable=False, index=True)
    product_name = Column(String(255), nullable=False, default="")
    batch_number = Column(String(128), nullable=False, default="", index=True)
    severity = Column(String(32), nullable=False, default="Major")
    workflow_status = Column(String(64), nullable=False, default="Draft")
    problem_statement = Column(Text, nullable=False, default="")

    created_by_email = Column(String(255), nullable=True, index=True)
    created_by_name = Column(String(255), nullable=True)

    rca_data = Column(JSON, nullable=False)
    source_document = Column(JSON, nullable=False)
    ai_extracted_fields = Column(JSON, nullable=False, default=list)
    qa_edited_fields = Column(JSON, nullable=False, default=list)
    audit_trail = Column(JSON, nullable=False, default=list)

    created_at = Column(DateTime(timezone=True), nullable=False, default=_utcnow)
    updated_at = Column(DateTime(timezone=True), nullable=False, default=_utcnow, onupdate=_utcnow)
