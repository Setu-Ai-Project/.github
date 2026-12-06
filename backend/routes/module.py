"""Module management, lesson, quiz, and challenge query routes."""

from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel
from sqlmodel import Session, col, select

try:
    from database import get_session
    from models.challenge import Challenge
    from models.module import Module, ModuleRead
    from models.sub_module import SubModule
except ImportError:
    from backend.database import get_session
    from backend.models.challenge import Challenge
    from backend.models.module import Module, ModuleRead
    from backend.models.sub_module import SubModule

router = APIRouter(prefix="/modules", tags=["Modules"])

# Default quiz bank keyed by module_id so learningApi quiz screens work out of the box
_DEFAULT_QUIZZES = {
    1: [
        {
            "id": 1,
            "question": "Which statement best describes Artificial Intelligence?",
            "options": [
                "Systems that learn patterns from data to perform tasks that usually need human intelligence",
                "Any device that uses electricity and a screen",
                "A robot that always thinks and feels exactly like a human",
            ],
            "correct_index": 0,
            "explanation": "AI systems recognize patterns in data to solve specific tasks, rather than feeling emotions like humans.",
        },
        {
            "id": 2,
            "question": "What happens when an AI model is trained on biased data?",
            "options": [
                "It automatically removes all bias on its own",
                "It can repeat and amplify that bias in its outputs",
                "It stops working completely",
            ],
            "correct_index": 1,
            "explanation": "AI learns directly from its training examples, so biased data leads to biased predictions.",
        },
    ],
    2: [
        {
            "id": 1,
            "question": "What is an AI hallucination?",
            "options": [
                "When an AI refuses to answer a prompt",
                "When an AI generates confident-sounding information that is actually false",
                "When an AI runs faster than usual",
            ],
            "correct_index": 1,
            "explanation": "AI models predict likely words, so they can sound confident even when inventing false facts.",
        },
        {
            "id": 2,
            "question": "How do you get better images or answers from an AI prompt?",
            "options": [
                "Use vague words like 'something nice'",
                "Include clear details like colors, setting, and artistic style",
                "Write as few words as possible",
            ],
            "correct_index": 1,
            "explanation": "Specific details about subject, colors, lighting, and style give the AI clear instructions.",
        },
    ],
}


class QuizCheckRequest(BaseModel):
    question_id: int
    selected_index: int


def _get_module_or_404(module_id: int, session: Session) -> Module:
    module = session.get(Module, module_id)
    if not module:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Module not found",
        )
    return module


@router.get("/", response_model=List[ModuleRead])
def get_modules(session: Session = Depends(get_session)):
    """Fetch all modules ordered by their order field."""
    statement = select(Module).order_by(col(Module.order))
    return session.exec(statement).all()


@router.get("/{module_id}", response_model=ModuleRead)
def get_module_by_id(module_id: int, session: Session = Depends(get_session)):
    """Fetch an existing module by its ID."""
    return _get_module_or_404(module_id, session)


@router.get("/{module_id}/lesson")
def get_module_lesson(module_id: int, session: Session = Depends(get_session)) -> dict:
    """Fetch lesson sections for a module (used by frontend learningApi)."""
    module = _get_module_or_404(module_id, session)
    sub_modules = session.exec(
        select(SubModule)
        .where(SubModule.module_id == module_id)
        .order_by(col(SubModule.order))
    ).all()

    sections = (
        [{"heading": sm.title, "body": sm.description} for sm in sub_modules]
        if sub_modules
        else [{"heading": module.title, "body": module.description}]
    )

    return {
        "id": module.id,
        "module_id": module.id,
        "title": module.title,
        "sections": sections,
    }


@router.get("/{module_id}/quiz")
def get_module_quiz(module_id: int, session: Session = Depends(get_session)) -> dict:
    """Fetch quiz questions for a module without exposing correct answers."""
    module = _get_module_or_404(module_id, session)
    raw_questions = _DEFAULT_QUIZZES.get(module_id, _DEFAULT_QUIZZES[1])
    return {
        "id": module.id,
        "module_id": module.id,
        "title": f"{module.title} Quiz",
        "questions": [
            {
                "id": q["id"],
                "question": q["question"],
                "options": q["options"],
            }
            for q in raw_questions
        ],
    }


@router.post("/{module_id}/quiz/check")
def check_module_quiz_answer(
    module_id: int,
    payload: QuizCheckRequest,
    session: Session = Depends(get_session),
) -> dict:
    """Validate a selected quiz answer and return explanation."""
    _get_module_or_404(module_id, session)
    raw_questions = _DEFAULT_QUIZZES.get(module_id, _DEFAULT_QUIZZES[1])
    question = next((q for q in raw_questions if q["id"] == payload.question_id), None)
    if not question:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Question not found",
        )

    correct_index = int(question["correct_index"])
    return {
        "correct": payload.selected_index == correct_index,
        "correct_index": correct_index,
        "explanation": question["explanation"],
    }


@router.get("/{module_id}/challenge")
def get_module_challenge(module_id: int, session: Session = Depends(get_session)) -> dict:
    """Fetch the Builder Challenge for a module."""
    module = _get_module_or_404(module_id, session)
    sub_module_ids = [
        sm.id
        for sm in session.exec(
            select(SubModule).where(SubModule.module_id == module_id)
        ).all()
        if sm.id is not None
    ]

    challenge: Optional[Challenge] = None
    if sub_module_ids:
        challenge = session.exec(
            select(Challenge).where(col(Challenge.sub_module_id).in_(sub_module_ids))
        ).first()

    if challenge:
        rules = challenge.rules or {}
        hints: list[str] = []
        if rules.get("min_words"):
            hints.append(f"Write at least {rules['min_words']} descriptive words.")
        if rules.get("required_keywords"):
            hints.append("Include key details like: " + ", ".join(rules["required_keywords"]) + ".")
        if not hints:
            hints.append("Be specific about subject, colors, mood, and style.")
        return {
            "id": challenge.id,
            "module_id": module.id,
            "title": challenge.title,
            "goal": f"Complete the {module.title} builder challenge to earn +{challenge.xp_reward} XP.",
            "instructions": "Write a clear, specific answer and submit it for verification and AI Research feedback.",
            "hints": hints,
        }

    return {
        "id": module.id,
        "module_id": module.id,
        "title": f"{module.title} Challenge",
        "goal": f"Apply what you learned in {module.title}.",
        "instructions": "Write a detailed response describing the scene, style, and key elements.",
        "hints": [
            "Avoid vague phrases like 'something nice' or 'any color'.",
            "Include an artistic style such as watercolor, cartoon, or pixel art.",
        ],
    }
