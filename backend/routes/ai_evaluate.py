"""FastAPI routes for AI submission evaluation (Step 8 Contract)."""

from typing import Optional
from fastapi import APIRouter, File, Form, HTTPException, UploadFile, status
from pydantic import BaseModel, Field

from models.ai_schemas import EvaluationResponse
from services.ai.evaluation import evaluate_submission
from services.ai_research_service import (
    check_content_safety,
    classify_prompt_feedback,
)

router = APIRouter(prefix="/ai", tags=["AI Evaluation"])


class EvaluateJsonRequest(BaseModel):
    prompt: str = Field(min_length=1, max_length=2000)
    submission_id: int = 0
    score_override: Optional[float] = Field(default=None, ge=0.0, le=1.0)


def _evaluate_prompt(
    prompt: str,
    reference_bytes: bytes = b"",
    generated_bytes: bytes = b"",
    submission_id: int = 0,
) -> EvaluationResponse:
    is_safe, reason = check_content_safety(prompt)
    if not is_safe:
        return EvaluationResponse(
            submission_id=submission_id,
            status="needs_revision",
            similarity_score=0.0,
            categories=["ambiguous_instructions"],
            feedback_text=reason or "Let's keep our prompts friendly, safe, and creative!",
            progress=None,
        )

    raw_eval = evaluate_submission(prompt, reference_bytes, generated_bytes)
    score = float(raw_eval["similarity_score"])
    categories = list(raw_eval["categories"])
    feedback_text = raw_eval["feedback_text"]

    # Enrich with AI Research classifier if score is below passing threshold
    if score < 0.85:
        classified = classify_prompt_feedback(prompt, score)
        if classified.get("ok") and classified.get("categories"):
            categories = [c["id"] for c in classified["categories"]]
            feedback_text = " ".join(c["tip"] for c in classified["categories"])

    eval_status = "passed" if score >= 0.85 else "needs_revision"
    return EvaluationResponse(
        submission_id=submission_id,
        status=eval_status,
        similarity_score=score,
        categories=categories,
        feedback_text=feedback_text,
        progress=None,
    )


@router.post("/evaluate", response_model=EvaluationResponse)
async def evaluate_multipart(
    prompt: str = Form(...),
    submission_id: int = Form(0),
    reference_image: Optional[UploadFile] = File(None),
    generated_image: Optional[UploadFile] = File(None),
) -> EvaluationResponse:
    """Evaluate a learner prompt and optional images against the Step 8 AI contract."""
    if not prompt or not prompt.strip():
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail="Prompt cannot be empty.",
        )

    ref_bytes = await reference_image.read() if reference_image else b""
    gen_bytes = await generated_image.read() if generated_image else b""
    return _evaluate_prompt(prompt.strip(), ref_bytes, gen_bytes, submission_id)


@router.post("/evaluate-json", response_model=EvaluationResponse)
def evaluate_json(payload: EvaluateJsonRequest) -> EvaluationResponse:
    """JSON convenience endpoint for evaluating prompts without file uploads."""
    return _evaluate_prompt(
        payload.prompt.strip(),
        b"",
        b"",
        payload.submission_id,
    )
