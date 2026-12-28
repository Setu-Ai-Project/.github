import os
from pathlib import Path
from typing import List
from dotenv import load_dotenv

# Ensure backend .env is loaded
env_path = Path(__file__).resolve().parent.parent / ".env"
load_dotenv(dotenv_path=env_path)


def _parse_float(name: str, default: float) -> float:
    raw = os.getenv(name)
    if raw is None or not raw.strip():
        return default
    try:
        return float(raw.strip())
    except ValueError as exc:
        raise ValueError(f"{name} must be a valid float, got: '{raw}'") from exc


def _parse_int(name: str, default: int) -> int:
    raw = os.getenv(name)
    if raw is None or not raw.strip():
        return default
    try:
        return int(raw.strip())
    except ValueError as exc:
        raise ValueError(f"{name} must be a valid integer, got: '{raw}'") from exc


def _parse_bool(name: str, default: bool) -> bool:
    raw = os.getenv(name)
    if raw is None or not raw.strip():
        return default
    normalized = raw.strip().lower()
    if normalized in {"true", "1", "yes", "on"}:
        return True
    if normalized in {"false", "0", "no", "off"}:
        return False
    raise ValueError(f"{name} must be a boolean (true/false), got: '{raw}'")


class Settings:
    """Application settings loaded from environment variables with fail-fast validation."""

    def __init__(self) -> None:
        raw_issuer = os.getenv("CLERK_ISSUER")
        if not raw_issuer or not raw_issuer.strip():
            raise RuntimeError(
                "CLERK_ISSUER is not set. Please configure it in your environment or .env file."
            )

        issuer = raw_issuer.strip().rstrip("/")
        if not issuer.startswith("https://"):
            raise ValueError(
                f"CLERK_ISSUER must start with 'https://', got: '{issuer}'"
            )
        self.clerk_issuer: str = issuer

        # Parse CORS_ORIGINS as a comma-separated list
        raw_cors = os.getenv("CORS_ORIGINS")
        if raw_cors is None:
            self.cors_origins: List[str] = [
                "http://localhost:3000",
                "http://localhost:5173",
            ]
        else:
            origins = [o.strip() for o in raw_cors.split(",") if o.strip()]
            # Disallow wildcard origins per security requirements
            origins = [o for o in origins if o != "*"]
            if not origins:
                self.cors_origins = [
                    "http://localhost:3000",
                ]
            else:
                self.cors_origins = origins

        self.database_url: str = os.getenv(
            "DATABASE_URL",
            "postgresql://postgres:YOUR_PASSWORD_HERE@localhost:5432/neuroteach_db",
        )

        # AI evaluation settings (server starts even if ANTHROPIC_API_KEY is unset)
        self.anthropic_api_key: str = os.getenv("ANTHROPIC_API_KEY", "").strip()
        raw_model = os.getenv("ANTHROPIC_MODEL")
        self.anthropic_model: str = (
            raw_model.strip() if raw_model and raw_model.strip() else "claude-haiku-5-5"
        )

        pass_threshold = _parse_float("AI_PASS_THRESHOLD", 0.85)
        if not 0.0 <= pass_threshold <= 1.0:
            raise ValueError(
                f"AI_PASS_THRESHOLD must be between 0.0 and 1.0, got: {pass_threshold}"
            )
        self.ai_pass_threshold: float = pass_threshold

        max_image_mb = _parse_int("AI_MAX_IMAGE_MB", 5)
        if max_image_mb <= 0:
            raise ValueError(
                f"AI_MAX_IMAGE_MB must be positive, got: {max_image_mb}"
            )
        self.ai_max_image_mb: int = max_image_mb

        daily_limit = _parse_int("AI_DAILY_LIMIT", 20)
        if daily_limit < 0:
            raise ValueError(
                f"AI_DAILY_LIMIT must be non-negative, got: {daily_limit}"
            )
        self.ai_daily_limit: int = daily_limit

        self.use_real_evaluator: bool = _parse_bool("USE_REAL_EVALUATOR", False)


def get_settings() -> Settings:
    return Settings()


# Lazy-loaded or initialized settings instance
try:
    settings = get_settings()
except RuntimeError:
    # If CLERK_ISSUER is not yet in environment (e.g. during certain unit test setups),
    # settings will be instantiated when accessed or can be initialized when env is ready.
    settings = None  # type: ignore
