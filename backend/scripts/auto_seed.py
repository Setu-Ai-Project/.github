"""Idempotent auto-seed helper for empty databases (e.g. fresh local or Vercel /tmp SQLite)."""

import logging
from typing import Any, cast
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

    for raw_entry in MODULES:
        entry = cast(dict[str, Any], raw_entry)
        mod_data = cast(dict[str, Any], entry["module"])
        module = Module(
            title=str(mod_data["title"]),
            description=str(mod_data["description"]),
            order=int(mod_data["order"]),
        )
        session.add(module)
        session.commit()
        session.refresh(module)

        if module.id is None:
            continue

        first_sub_module = None
        for sub_data in cast(list[dict[str, Any]], entry.get("sub_modules", [])):
            sm = SubModule(
                module_id=module.id,
                title=str(sub_data["title"]),
                description=str(sub_data["description"]),
                order=int(sub_data["order"]),
            )
            session.add(sm)
            session.commit()
            session.refresh(sm)
            if first_sub_module is None:
                first_sub_module = sm

        for bf in cast(list[dict[str, Any]], entry.get("byte_facts", [])):
            session.add(ByteFact(module_id=module.id, fact=str(bf["fact"])))
        for st in cast(list[dict[str, Any]], entry.get("spark_terms", [])):
            session.add(
                SparkTerm(
                    module_id=module.id,
                    term=str(st["term"]),
                    definition=str(st["definition"]),
                )
            )
        for bt in cast(list[dict[str, Any]], entry.get("bug_triggers", [])):
            session.add(
                BugTrigger(
                    module_id=module.id,
                    trigger_phrase=str(bt["trigger_phrase"]),
                    warning_message=str(bt["warning_message"]),
                )
            )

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
