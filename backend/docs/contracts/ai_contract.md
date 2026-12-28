# AI Evaluation Contract (v1)
Changes only with a heads-up in #backend and #ai-research

## `evaluate_submission(prompt: str, reference_image: bytes, generated_image: bytes) -> dict`

Python service-level contract for evaluating a learner's prompt by scoring how closely the generated image matches the reference image and classifying prompt gaps into actionable feedback categories.

### Arguments
- `prompt`: `str` — the learner's text-to-image prompt.
- `reference_image`: `bytes` — raw bytes of the target/reference image.
- `generated_image`: `bytes` — raw bytes of the image produced from `prompt`.

### Example
```python
result = evaluate_submission(
    prompt="a beach",
    reference_image=reference_bytes,
    generated_image=generated_bytes,
)
```

Returns:
```json
{
  "similarity_score": 0.42,
  "categories": ["missing_details", "poor_specificity", "missing_style_information"],
  "feedback_text": "Try adding details about the background, using exact colors and shapes, and naming an art style like watercolor or cartoon."
}
```

### Fields
| Field | Type | Description |
|---|---|---|
| `similarity_score` | `float` | CLIP cosine similarity score between `0.0` and `1.0`. Working pass threshold is `0.85` (from `Ai Research/similarity_scorer.py` `is_close_enough`), to be confirmed. |
| `categories` | `list[str]` | List of `id` strings from AI Research's `classify_prompt_feedback`: `"missing_details"`, `"poor_specificity"`, `"incorrect_composition"`, `"ambiguous_instructions"`, `"missing_style_information"`. |
| `feedback_text` | `str` | Learner-facing summary feedback string derived from the evaluation/categories. |

### Integration Notes
- **`similarity_scorer.py` input types & caching:** `Ai Research/similarity_scorer.py` is documented and named around file paths and PIL images (e.g., `score_similarity(image_path_a, image_path_b)`), though its internal `_to_pil_image` helper accepts `str | bytes | PIL.Image.Image`. Its CLIP model (`load_clip_model`) loads lazily on the first call and is then cached in module-level globals (`_CACHED_MODEL`, `_CACHED_PROCESSOR`).
- **Category IDs:** The 5 fixed category IDs come from `CATEGORIES` in `Ai Research/feedback.py` (used by `classify_prompt_feedback` in `services/ai_research_service.py`).
- **Route ownership:** `routes/ai.py` belongs to AI Research and must **not** be edited by backend feature work.
- **Database schema (`submissions`):** The `submissions` table in `models/submission.py` currently has **no** `score` or `categories` columns (only `id`, `user_id`, `challenge_id`, `answer_text`, `status`, `xp_awarded`, `attempt_number`, `created_at`, and `feedback`). If scores or categories need to be persisted on submissions later, `models/submission.py` and an `ALTER TABLE` migration will be needed.

## Open questions
1. **`bytes` vs `PIL.Image` vs file path:** Should `evaluate_submission` standardize strictly on `bytes` (requiring callers/storage to read images into memory) or also accept `PIL.Image.Image` / `str` paths like `similarity_scorer.py`?
2. **Pass threshold:** Confirm whether the working `0.85` threshold in `similarity_scorer.is_close_enough` (`THRESHOLD = 0.85`) is the final pass cutoff for learner challenges or needs per-challenge tuning.
3. **Glue ownership:** Who writes and maintains the glue function combining `similarity_scorer` and `classify_prompt_feedback` (AI Research inside `Ai Research/`, or Backend inside `services/ai_research_service.py`)?
4. **CLIP load at startup:** Should CLIP stay lazy-loaded on first call, or be preloaded during FastAPI `lifespan` startup in `main.py` to avoid first-request latency (and what happens in environments without GPU/large RAM)?
5. **Import path for the real function:** Confirm the canonical import path callers/tests will import and mock (e.g., `from services.ai_research_service import evaluate_submission`).
6. **`torch` dependencies in `requirements.txt`:** `backend/requirements.txt` does not currently include `torch`, `transformers`, or the AI Research vision/LLM packages (`Ai Research/requirements.txt` lives separately). Confirm how `backend/requirements.txt` and deployment builds should handle `torch` (and image size/CPU-only wheels) or whether fallback/mocking applies when `torch` is absent.

