"""Idempotent auto-seed helper for empty databases (e.g. fresh local or Vercel /tmp SQLite)."""

import logging
from sqlmodel import Session, select

from models.bug_trigger import BugTrigger
from models.byte_fact import ByteFact
from models.challenge import Challenge
from models.module import Module
from models.spark_term import SparkTerm
from models.sub_module import SubModule
from scripts.seed import MODULES
from scripts.seed_badges import seed_badges

logger = logging.getLogger(__name__)


def seed_if_empty(session: Session) -> None:
    """Populate initial curriculum modules, sub-modules, challenges, and badges if none exist."""
    existing_module = session.exec(select(Module)).first()
    if existing_module is not None:
        return

    for entry in MODULES:
        module = Module(**entry["module"])
        session.add(module)
        session.commit()
        session.refresh(module)

        first_sub_module = None
        for sub_data in entry.get("sub_modules", []):
            sm = SubModule(module_id=module.id, **sub_data)
            session.add(sm)
            session.commit()
            session.refresh(sm)
            if first_sub_module is None:
                first_sub_module = sm

        for bf in entry.get("byte_facts", []):
            session.add(ByteFact(module_id=module.id, **bf))
        for st in entry.get("spark_terms", []):
            session.add(SparkTerm(module_id=module.id, **st))
        for bt in entry.get("bug_triggers", []):
            session.add(BugTrigger(module_id=module.id, **bt))

        if first_sub_module is not None and first_sub_module.id is not None:
            session.add(
                Challenge(
                    sub_module_id=first_sub_module.id,
                    title=f"{module.title} Challenge",
                    xp_reward=50,
                    rules={"min_words": 5},
                )
            )
        session.commit()

    seed_badges(session)
    logger.info("Auto-seeded SetuAI curriculum modules, challenges, and badges.")
