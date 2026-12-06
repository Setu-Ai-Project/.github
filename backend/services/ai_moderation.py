"""AI Research moderation adapter for FastAPI backend services."""

from typing import Optional, Tuple
from services.ai_research_service import check_content_safety


def check_learner_text_safety(text: str) -> Tuple[bool, Optional[str]]:
    """Evaluates student text against child-safety rules via AI Research."""
    return check_content_safety(text)
