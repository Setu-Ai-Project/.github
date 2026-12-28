"""User progression and overview routes."""

from datetime import datetime
from typing import Literal
from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel
from sqlmodel import Session, col, select

try:
    from config.progression_rules import xp_to_next_level
    from database import get_session
    from middleware.auth import get_current_user_id
    from models.badge import Badge
    from models.certificate import Certificate
    from models.challenge import Challenge
    from models.completed_challenge import CompletedChallenge
    from models.module import Module
    from models.sub_module import SubModule
    from models.user import User
    from models.user_badge import UserBadge
except ImportError:
    from backend.config.progression_rules import xp_to_next_level
    from backend.database import get_session
    from backend.middleware.auth import get_current_user_id
    from backend.models.badge import Badge
    from backend.models.certificate import Certificate
    from backend.models.challenge import Challenge
    from backend.models.completed_challenge import CompletedChallenge
    from backend.models.module import Module
    from backend.models.sub_module import SubModule
    from backend.models.user import User
    from backend.models.user_badge import UserBadge

router = APIRouter(prefix="/progress", tags=["Progression"])


class BadgeProgressRead(BaseModel):
    slug: str
    name: str
    awarded_at: datetime


class CertificateProgressRead(BaseModel):
    module_id: int
    image_url: str
    issued_at: datetime


class SkillProgressRead(BaseModel):
    id: int
    name: str
    description: str
    module_id: int
    status: Literal["complete", "in-progress", "locked"]
    prerequisites: list[int] = []
    xp_reward: int = 50
    progress: int = 0


class UserProgressMeRead(BaseModel):
    total_xp: int
    level: int
    xp_to_next_level: int
    badges: list[BadgeProgressRead] = []
    certificates: list[CertificateProgressRead] = []
    skills: list[SkillProgressRead] = []


def _build_user_skills(session: Session, user_id: int) -> list[SkillProgressRead]:
    """Build skill map items from seeded modules, sub-modules, challenges, and completions."""
    modules = session.exec(select(Module).order_by(col(Module.order))).all()
    if not modules:
        return []

    sub_modules = session.exec(
        select(SubModule).order_by(col(SubModule.module_id), col(SubModule.order))
    ).all()
    if not sub_modules:
        return []

    challenges = session.exec(select(Challenge)).all()
    completed_ids = {
        cid
        for cid in session.exec(
            select(CompletedChallenge.challenge_id).where(
                CompletedChallenge.user_id == user_id
            )
        ).all()
    }

    challenges_by_sub: dict[int, list[Challenge]] = {}
    for ch in challenges:
        challenges_by_sub.setdefault(ch.sub_module_id, []).append(ch)

    module_order_by_id = {m.id: m.order for m in modules if m.id is not None}
    skills: list[SkillProgressRead] = []
    prev_module_first_sub: dict[int, int] = {}
    last_sub_id_for_module: dict[int, int] = {}

    for sm in sub_modules:
        if sm.id is None:
            continue
        mod_order = module_order_by_id.get(sm.module_id, 1)
        sub_challenges = challenges_by_sub.get(sm.id, [])
        xp_reward = sum(c.xp_reward for c in sub_challenges) if sub_challenges else 50
        is_complete = bool(sub_challenges) and all(
            c.id in completed_ids for c in sub_challenges if c.id is not None
        )

        prereqs: list[int] = []
        if mod_order > 1:
            # Link to previous module's last sub-module if known
            prev_orders = sorted(o for o in prev_module_first_sub if o < mod_order)
            if prev_orders:
                prev_mod_order = prev_orders[-1]
                prev_sid = last_sub_id_for_module.get(prev_mod_order)
                if prev_sid is not None:
                    prereqs.append(prev_sid)

        if is_complete:
            skill_status: Literal["complete", "in-progress", "locked"] = "complete"
            pct = 100
        elif mod_order == 1 or all(
            any(s.id == p and s.status == "complete" for s in skills)
            for p in prereqs
        ):
            skill_status = "in-progress"
            pct = 0
        else:
            skill_status = "locked"
            pct = 0

        skills.append(
            SkillProgressRead(
                id=sm.id,
                name=sm.title,
                description=sm.description,
                module_id=sm.module_id,
                status=skill_status,
                prerequisites=prereqs,
                xp_reward=xp_reward,
                progress=pct,
            )
        )
        prev_module_first_sub.setdefault(mod_order, sm.id)
        last_sub_id_for_module[mod_order] = sm.id

    return skills


@router.get("/me", response_model=UserProgressMeRead)
def get_my_progress(
    clerk_user_id: str = Depends(get_current_user_id),
    session: Session = Depends(get_session),
) -> UserProgressMeRead:
    """Fetch current user's level, XP, remaining XP, earned badges, certificates, and skills."""
    statement = select(User).where(User.clerk_user_id == clerk_user_id)
    user = session.exec(statement).first()

    if not user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="User not found",
        )

    xp_needed = xp_to_next_level(user.total_xp)

    badge_stmt = (
        select(Badge.slug, Badge.name, UserBadge.awarded_at)
        .join(Badge, UserBadge.badge_id == Badge.id)
        .where(UserBadge.user_id == user.id)
        .order_by(UserBadge.awarded_at.asc())
    )
    badge_rows = session.exec(badge_stmt).all()
    badges = [
        BadgeProgressRead(slug=slug, name=name, awarded_at=awarded_at)
        for slug, name, awarded_at in badge_rows
    ]

    cert_stmt = (
        select(Certificate.module_id, Certificate.image_url, Certificate.issued_at)
        .where(Certificate.user_id == user.id)
        .order_by(Certificate.issued_at.asc())
    )
    cert_rows = session.exec(cert_stmt).all()
    certificates = [
        CertificateProgressRead(
            module_id=module_id, image_url=image_url, issued_at=issued_at
        )
        for module_id, image_url, issued_at in cert_rows
    ]

    skills = _build_user_skills(session, user.id) if user.id is not None else []

    return UserProgressMeRead(
        total_xp=user.total_xp,
        level=user.level,
        xp_to_next_level=xp_needed,
        badges=badges,
        certificates=certificates,
        skills=skills,
    )
