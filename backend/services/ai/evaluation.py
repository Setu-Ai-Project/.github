"""AI submission evaluation service.

NOTE: This module currently provides a temporary stub implementation of
`evaluate_submission` for integration and endpoint development. The real
CLIP similarity + AI Research evaluation function will replace `_stub` in Step 8.11.
"""

REQUIRED_KEYS = ("similarity_score", "categories", "feedback_text")


def check_contract(result: dict) -> dict:
    """Validate that an evaluation result satisfies docs/contracts/ai_contract.md."""
    if not isinstance(result, dict):
        raise ValueError("Evaluation result must be a dict.")

    missing = [key for key in REQUIRED_KEYS if key not in result]
    if missing:
        raise ValueError(f"Evaluation result missing required keys: {missing}")

    score = result["similarity_score"]
    if isinstance(score, bool) or not isinstance(score, (int, float)):
        raise ValueError("similarity_score must be a float or int (not bool).")
    if not (0.0 <= score <= 1.0):
        raise ValueError(f"similarity_score must be between 0.0 and 1.0, got {score}.")

    categories = result["categories"]
    if not isinstance(categories, list) or not all(isinstance(cat, str) for cat in categories):
        raise ValueError("categories must be a list of strings.")

    if not isinstance(result["feedback_text"], str):
        raise ValueError("feedback_text must be a string.")

    return result


def _stub(prompt: str, reference_image: bytes, generated_image: bytes) -> dict:
    """Temporary stub returning contract-shaped placeholder data until Step 8.11."""
    # reference_image and generated_image are accepted to satisfy the Step 8 contract;
    # real image comparison will replace this stub in Step 8.11.
    _ = (reference_image, generated_image)

    word_count = len((prompt or "").strip().split())
    if word_count < 5:
        return {
            "similarity_score": 0.30,
            "categories": ["poor_specificity", "missing_details"],
            "feedback_text": (
                "Try naming the main subject, an art style, and the mood—for example: "
                "'A fluffy orange cat in soft watercolor with a peaceful sunset mood.'"
            ),
        }

    return {
        "similarity_score": 0.75,
        "categories": ["missing_style_information"],
        "feedback_text": (
            "Good start! Try adding an art style or mood (such as watercolor, cartoon, "
            "or cozy) so the result matches even better."
        ),
    }


def evaluate_submission(prompt: str, reference_image: bytes, generated_image: bytes) -> dict:
    """Evaluate a learner prompt against reference and generated image bytes.

    Temporary stub for Step 8; the real evaluator will replace `_stub` in Step 8.11.
    """
    return check_contract(_stub(prompt, reference_image, generated_image))
