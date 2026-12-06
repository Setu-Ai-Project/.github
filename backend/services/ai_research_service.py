"""AI Research Integration Service for SetuAI Backend.

Connects the FastAPI backend directly to the AI Research modules:
- Content Moderation (Ai Research/moderation.py)
- Bug Mascot Mistake Detection (Ai Research/bug_stage1/bug_stage1.py)
- Prompt Feedback Classifier (Ai Research/feedback.py)
"""

import logging
from pathlib import Path
import re
import sys
from typing import Any, Dict, List, Optional, Tuple

logger = logging.getLogger(__name__)

# Ensure 'Ai Research' directory and subdirectories are on sys.path when available
_backend_dir = Path(__file__).resolve().parent.parent
_repo_root = _backend_dir.parent
_ai_research_dir = _repo_root / "Ai Research"
_bug_stage1_dir = _ai_research_dir / "bug_stage1"

for p in (_ai_research_dir, _bug_stage1_dir):
    if p.exists() and str(p) not in sys.path:
        sys.path.append(str(p))

# -----------------------------------------------------------------------------
# 1. Moderation Engine
# -----------------------------------------------------------------------------
try:
    # pyrefly: ignore[missing-import]
    from moderation import moderate_prompt, ModerationResult
    _HAS_MODERATION = True
except Exception as exc:
    logger.warning("Could not import Ai Research/moderation.py directly (%s). Using fallback safety rules.", exc)
    _HAS_MODERATION = False

_FALLBACK_ENTITY_MASKS = [
    (re.compile(r"\bcomic\s+strips?\b", re.IGNORECASE), "**COMIC**"),
    (re.compile(r"\bblood\s+oranges?\b", re.IGNORECASE), "**FRUIT**"),
    (re.compile(r"\bblood\s+moons?\b", re.IGNORECASE), "**ASTRONOMY**"),
    (re.compile(r"\bwater\s+guns?\b", re.IGNORECASE), "**TOY**"),
    (re.compile(r"\bshooting\s+stars?\b", re.IGNORECASE), "**ASTRONOMY**"),
]


def check_content_safety(text: str) -> Tuple[bool, Optional[str]]:
    """Evaluates learner text against child-safety rules.

    Returns:
        (is_allowed: bool, reason: Optional[str])
    """
    if not text or not text.strip():
        return False, "Your submission is empty. Please enter an answer."

    if _HAS_MODERATION:
        try:
            res: ModerationResult = moderate_prompt(text)
            is_allowed = bool(res.is_allowed if hasattr(res, "is_allowed") else res[0])
            reason = res.reason if hasattr(res, "reason") else res[1]
            return is_allowed, reason
        except Exception as exc:
            logger.error("AI Research moderation engine raised error: %s", exc)

    # Fallback safety filter with benign compound entity masking
    masked = text
    for pattern, replacement in _FALLBACK_ENTITY_MASKS:
        masked = pattern.sub(replacement, masked)
    lowered = masked.lower()
    unsafe_keywords = ["suicide", "kill myself", "blood", "murder", "weapon", "bomb", "shoot"]
    for word in unsafe_keywords:
        if re.search(rf"\b{re.escape(word)}\b", lowered):
            return False, "Let's keep our prompts friendly, safe, and creative!"

    return True, None


# -----------------------------------------------------------------------------
# 2. Bug Stage 1 Mistake Detection
# -----------------------------------------------------------------------------
_DEFAULT_MISTAKES: List[Dict[str, Any]] = [
    {
        "id": "m1-vague-words",
        "phrase": "something nice",
        "variants": ["something cool", "something good"],
        "explanation": "Words like 'nice' are too general for the AI to picture.",
        "fix_hint": "Name the exact thing, like 'a red kite'.",
    },
    {
        "id": "m1-any-colour",
        "phrase": "any colour",
        "variants": ["any color", "whatever colour", "whatever color"],
        "explanation": "If you don't pick a colour, the AI has to guess, and it might not guess what you want.",
        "fix_hint": "Choose the colours yourself, like 'bright yellow and deep blue'.",
    },
    {
        "id": "m1-you-know-what-i-mean",
        "phrase": "you know what i mean",
        "variants": [],
        "explanation": "The AI can't read your mind, so it doesn't know what you mean unless you say it.",
        "fix_hint": "Write down the picture that is in your head, one detail at a time.",
    },
    {
        "id": "m1-usual-style",
        "phrase": "the usual style",
        "variants": ["the normal style"],
        "explanation": "The AI has no 'usual' style for you. Every prompt starts fresh.",
        "fix_hint": "Name a style, like 'cartoon', 'watercolour' or 'pixel art'.",
    },
    {
        "id": "m1-make-it-better",
        "phrase": "make it better",
        "variants": ["make it nicer"],
        "explanation": "'Better' means different things to different people, so the AI doesn't know what to change.",
        "fix_hint": "Say what to change, like 'make the sky darker' or 'add more trees'.",
    },
]

_MISTAKES_CACHE: Dict[str, List[Dict[str, Any]]] = {"default": _DEFAULT_MISTAKES}
_NEGATIONS = {"not", "never", "no", "dont", "cant", "wont", "isnt", "shouldnt", "avoid", "without"}

try:
    # pyrefly: ignore[missing-import]
    from bug_stage1 import find_mistakes, load_mistakes
    _HAS_BUG_STAGE1 = True

    sample_file = _bug_stage1_dir / "sample_mistakes.json"
    if sample_file.exists():
        _MISTAKES_CACHE["default"] = load_mistakes(str(sample_file))
except Exception as exc:
    logger.warning("Could not import Ai Research/bug_stage1 (%s). Using built-in mistake catalog.", exc)
    _HAS_BUG_STAGE1 = False


def _fallback_find_mistakes(text: str, mistakes: List[Dict[str, Any]]) -> List[Dict[str, str]]:
    clean = re.sub(r"[^\w\s]", " ", text.lower().replace("'", ""))
    clean = re.sub(r"\s+", " ", clean).strip()
    if not clean:
        return []

    found: List[Dict[str, str]] = []
    for m in mistakes:
        phrases = [m.get("phrase", "")] + list(m.get("variants") or [])
        for phrase in phrases:
            norm_phrase = re.sub(r"\s+", " ", phrase.lower().replace("'", "")).strip()
            if not norm_phrase:
                continue
            pattern = re.compile(r"(?<!\S)" + re.escape(norm_phrase) + r"(?!\S)")
            match = pattern.search(clean)
            if match:
                before_words = clean[:match.start()].split()[-3:]
                if not any(w in _NEGATIONS for w in before_words):
                    found.append({
                        "id": m["id"],
                        "matched": phrase,
                        "explanation": m["explanation"],
                        "fix_hint": m.get("fix_hint", ""),
                    })
                    break
    return found


def detect_mistakes(text: str, module_key: str = "default") -> List[Dict[str, str]]:
    """Checks learner text against human-tagged mistake patterns.

    Returns a list of warnings: [{"id", "matched", "explanation", "fix_hint"}]
    """
    if not text or not text.strip():
        return []

    mistakes = _MISTAKES_CACHE.get(module_key) or _MISTAKES_CACHE.get("default", [])
    if not mistakes:
        return []

    if _HAS_BUG_STAGE1:
        try:
            return find_mistakes(text, mistakes)
        except Exception as exc:
            logger.error("Error in bug mistake detection: %s", exc)

    return _fallback_find_mistakes(text, mistakes)


# -----------------------------------------------------------------------------
# 3. Prompt Feedback Classifier
# -----------------------------------------------------------------------------
try:
    # pyrefly: ignore[missing-import]
    from feedback import classify_feedback as _ai_classify_feedback
    _HAS_FEEDBACK = True
except Exception as exc:
    logger.warning("Could not import Ai Research/feedback.py directly (%s). Using heuristic classifier.", exc)
    _HAS_FEEDBACK = False

_STYLE_KEYWORDS = (
    "cartoon", "watercolor", "watercolour", "pixel", "photo", "realistic",
    "sketch", "painting", "3d", "anime", "oil", "digital", "pastel", "neon",
)


def classify_prompt_feedback(
    prompt: str,
    score: float = 0.5,
    target_description: Optional[str] = None,
) -> Dict[str, Any]:
    """Classifies why a learner's prompt fell short into actionable categories.

    Uses AI Research/feedback.py (Groq LLM) when configured, and falls back to
    deterministic educational heuristics when offline or missing an API key.
    """
    if not prompt or not prompt.strip():
        return {"ok": False, "categories": []}

    clamped_score = max(0.0, min(1.0, float(score)))

    if _HAS_FEEDBACK:
        try:
            result = _ai_classify_feedback(prompt, clamped_score, target_description)
            if result.get("ok") and result.get("categories"):
                return result
        except Exception as exc:
            logger.warning("AI Research classify_feedback failed, using heuristic fallback: %s", exc)

    # Deterministic fallback matching the Step 3 fixed categories
    categories: List[Dict[str, str]] = []
    words = prompt.strip().split()
    lowered = prompt.lower()

    if len(words) < 6:
        categories.append({
            "id": "missing_details",
            "label": "Missing details",
            "tip": "Add what is happening in the scene and describe the background.",
        })

    if detect_mistakes(prompt) or len(words) < 10:
        categories.append({
            "id": "poor_specificity",
            "label": "Poor specificity",
            "tip": "Swap general words for exact colors, sizes, and shapes.",
        })

    if not any(style in lowered for style in _STYLE_KEYWORDS):
        categories.append({
            "id": "missing_style_information",
            "label": "Missing style information",
            "tip": "Mention an art style like 'watercolor', 'cartoon', or 'pixel art'.",
        })

    if not categories:
        categories.append({
            "id": "ambiguous_instructions",
            "label": "Ambiguous instructions",
            "tip": "Describe where each object sits (front, back, left, right) so the AI knows how to arrange them.",
        })

    return {"ok": True, "categories": categories[:3]}


# -----------------------------------------------------------------------------
# 4. AI Research Status
# -----------------------------------------------------------------------------
def get_ai_research_status() -> Dict[str, Any]:
    """Returns the operational status of all AI Research integrations."""
    return {
        "moderation_engine_loaded": _HAS_MODERATION,
        "bug_mistake_detector_loaded": _HAS_BUG_STAGE1,
        "feedback_classifier_loaded": _HAS_FEEDBACK,
        "mistakes_catalog_count": len(_MISTAKES_CACHE.get("default", [])),
    }
