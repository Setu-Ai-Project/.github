from typing import Literal, Optional
from pydantic import BaseModel, Field


class EvaluationResponse(BaseModel):
    """Response schema for the AI image-evaluation submission endpoint."""

    submission_id: int
    status: Literal["passed", "needs_revision"]
    similarity_score: float = Field(ge=0.0, le=1.0)
    categories: list[str]
    feedback_text: str
    progress: Optional[dict] = None
