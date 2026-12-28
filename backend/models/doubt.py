from datetime import datetime, timezone
from typing import Optional
from sqlmodel import Field, SQLModel


class Doubt(SQLModel, table=True):
    __tablename__ = "doubts"  # type: ignore

    id: Optional[int] = Field(default=None, primary_key=True)
    learner_name: str = Field(min_length=1, max_length=120)
    question: str = Field(min_length=1, max_length=2000)
    status: str = Field(default="open", max_length=32)
    created_at: datetime = Field(
        default_factory=lambda: datetime.now(timezone.utc),
        nullable=False,
    )
    reply_mentor_name: Optional[str] = Field(default=None, max_length=120)
    reply_text: Optional[str] = Field(default=None, max_length=2000)
    replied_at: Optional[datetime] = Field(default=None)
