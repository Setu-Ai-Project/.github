from routes.user import router as user_router
from routes.module import router as module_router
from routes.sub_module import router as sub_module_router
from routes.progression import router as progression_router
from routes.progress import router as progress_router
from routes.bug_trigger import router as bug_trigger_router
from routes.spark_term import router as spark_term_router
from routes.byte_fact import router as byte_fact_router
from routes.challenge import router as challenge_router
from routes.submissions import router as submission_router
from routes.me import router as me_router
from routes.ai import router as ai_router
from routes.ai_evaluate import router as ai_evaluate_router
from routes.doubts import router as doubts_router

__all__ = [
    "user_router",
    "module_router",
    "sub_module_router",
    "progression_router",
    "progress_router",
    "bug_trigger_router",
    "spark_term_router",
    "byte_fact_router",
    "challenge_router",
    "submission_router",
    "me_router",
    "ai_router",
    "ai_evaluate_router",
    "doubts_router",
]
