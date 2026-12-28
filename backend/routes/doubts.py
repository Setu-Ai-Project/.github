"""Mentor Mode Doubts API routes matching frontend doubtApi.ts contract."""

from datetime import datetime, timezone
from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel, Field
from sqlmodel import Session, select

from database import get_session
from models.doubt import Doubt
from services.ai_research_service import check_content_safety

router = APIRouter(prefix="/api/doubts", tags=["Mentor Doubts"])


class MentorReplyOut(BaseModel):
    mentorName: str
    text: str
    repliedAt: str


class DoubtOut(BaseModel):
    id: str
    learnerName: str
    question: str
    status: str
    createdAt: str
    reply: Optional[MentorReplyOut] = None


class CreateDoubtRequest(BaseModel):
    question: str = Field(min_length=3, max_length=2000)
    learnerName: str = Field(default="Learner", min_length=1, max_length=120)


class ReplyDoubtRequest(BaseModel):
    text: str = Field(min_length=1, max_length=2000)
    mentorName: str = Field(default="Mentor", min_length=1, max_length=120)


def _format_iso(dt: datetime) -> str:
    if dt.tzinfo is None:
        dt = dt.replace(tzinfo=timezone.utc)
    return dt.isoformat().replace("+00:00", "Z")


def _to_out(d: Doubt) -> DoubtOut:
    reply = None
    if d.reply_text and d.reply_mentor_name and d.replied_at:
        reply = MentorReplyOut(
            mentorName=d.reply_mentor_name,
            text=d.reply_text,
            repliedAt=_format_iso(d.replied_at),
        )
    return DoubtOut(
        id=str(d.id),
        learnerName=d.learner_name,
        question=d.question,
        status=d.status,
        createdAt=_format_iso(d.created_at),
        reply=reply,
    )


@router.get("", response_model=List[DoubtOut])
def list_doubts(session: Session = Depends(get_session)) -> List[DoubtOut]:
    """List all learner doubts ordered newest first."""
    stmt = select(Doubt).order_by(Doubt.created_at.desc(), Doubt.id.desc())  # type: ignore
    doubts = session.exec(stmt).all()
    return [_to_out(d) for d in doubts]


@router.post("", response_model=DoubtOut, status_code=status.HTTP_201_CREATED)
def create_doubt(
    payload: CreateDoubtRequest,
    session: Session = Depends(get_session),
) -> DoubtOut:
    """Create a new learner doubt after AI Research safety moderation."""
    question = payload.question.strip()
    if len(question) < 3:
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail="Question must be at least 3 characters.",
        )

    is_safe, reason = check_content_safety(question)
    if not is_safe:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=reason or "Please keep questions friendly and safe.",
        )

    doubt = Doubt(
        learner_name=payload.learnerName.strip() or "Learner",
        question=question,
        status="open",
    )
    session.add(doubt)
    session.commit()
    session.refresh(doubt)
    return _to_out(doubt)


@router.post("/{doubt_id}/reply", response_model=DoubtOut)
def reply_to_doubt(
    doubt_id: int,
    payload: ReplyDoubtRequest,
    session: Session = Depends(get_session),
) -> DoubtOut:
    """Submit a mentor reply to an open doubt."""
    doubt = session.get(Doubt, doubt_id)
    if not doubt:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Doubt with id {doubt_id} not found",
        )

    text = payload.text.strip()
    if not text:
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail="Reply text cannot be empty.",
        )

    is_safe, reason = check_content_safety(text)
    if not is_safe:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=reason or "Please keep replies friendly and safe.",
        )

    doubt.reply_mentor_name = payload.mentorName.strip() or "Mentor"
    doubt.reply_text = text
    doubt.replied_at = datetime.now(timezone.utc)
    doubt.status = "answered"
    session.add(doubt)
    session.commit()
    session.refresh(doubt)
    return _to_out(doubt)
