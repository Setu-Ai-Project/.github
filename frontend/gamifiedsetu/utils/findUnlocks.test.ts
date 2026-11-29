import { describe, expect, it } from "vitest";

import type { ProgressSnapshot, Skill } from "@/types/progress";
import { findUnlocks } from "./findUnlocks";

function skill(id: string, name: string, status: Skill["status"]): Skill {
  return { id, name, description: "", moduleId: "1", status, prerequisites: [], xpReward: 50 };
}

function snapshot(level: number, skills: Skill[]): ProgressSnapshot {
  return { totalXp: 0, level, xpIntoLevel: 0, xpForNextLevel: 100, skills };
}

const BEFORE = snapshot(1, [
  skill("s2", "AI History Timeline", "in-progress"),
  skill("s5", "Hallucination Hunt", "locked"),
]);

describe("findUnlocks", () => {
  it("celebrates a skill that went from locked to in-progress", () => {
    const after = snapshot(1, [
      skill("s2", "AI History Timeline", "in-progress"),
      skill("s5", "Hallucination Hunt", "in-progress"),
    ]);

    expect(findUnlocks(BEFORE, after)).toEqual([
      { id: "skill-s5", message: "You unlocked Hallucination Hunt!" },
    ]);
  });

  it("finds nothing when the snapshot hasn't changed", () => {
    expect(findUnlocks(BEFORE, structuredClone(BEFORE))).toEqual([]);
  });

  it("puts a level-up first, then the unlocked skill", () => {
    const after = snapshot(2, [
      skill("s2", "AI History Timeline", "complete"),
      skill("s5", "Hallucination Hunt", "in-progress"),
    ]);

    expect(findUnlocks(BEFORE, after)).toEqual([
      { id: "level-2", message: "Level up! You reached level 2!" },
      { id: "skill-s5", message: "You unlocked Hallucination Hunt!" },
    ]);
  });

  it("doesn't count in-progress → complete as an unlock", () => {
    const after = snapshot(1, [
      skill("s2", "AI History Timeline", "complete"),
      skill("s5", "Hallucination Hunt", "locked"),
    ]);

    expect(findUnlocks(BEFORE, after)).toEqual([]);
  });
});
