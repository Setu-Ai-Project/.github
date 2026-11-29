import { describe, expect, it } from "vitest";
import { act, renderHook } from "@testing-library/react";

import type { ProgressSnapshot, Skill } from "@/types/progress";
import { useUnlockDetector } from "./useUnlockDetector";

const NAMES: Record<string, string> = { s5: "Hallucination Hunt", s6: "Prompt Lab" };

// A snapshot where each listed skill has the given status.
function snapshot(statuses: Record<string, Skill["status"]>, level = 1): ProgressSnapshot {
  const skills = Object.entries(statuses).map(([id, status]) => ({
    id,
    name: NAMES[id],
    description: "",
    moduleId: "2",
    status,
    prerequisites: [],
    xpReward: 50,
  }));
  return { totalXp: 0, level, xpIntoLevel: 0, xpForNextLevel: 100, skills };
}

const START = snapshot({ s5: "locked", s6: "locked" });

function renderDetector(initial: ProgressSnapshot | null) {
  return renderHook(({ snap }) => useUnlockDetector(snap), {
    initialProps: { snap: initial },
  });
}

describe("useUnlockDetector", () => {
  it("never celebrates the first snapshot, even after loading", () => {
    const { result, rerender } = renderDetector(null);
    expect(result.current.current).toBeNull();

    rerender({ snap: START });
    expect(result.current.current).toBeNull();
  });

  it("celebrates a skill that unlocked since the last snapshot", () => {
    const { result, rerender } = renderDetector(START);

    rerender({ snap: snapshot({ s5: "in-progress", s6: "locked" }) });

    expect(result.current.current?.message).toBe("You unlocked Hallucination Hunt!");
  });

  it("doesn't celebrate again when the same data arrives twice", () => {
    const unlocked = snapshot({ s5: "in-progress", s6: "locked" });
    const { result, rerender } = renderDetector(START);

    rerender({ snap: unlocked });
    rerender({ snap: structuredClone(unlocked) });
    act(() => result.current.dismiss("skill-s5"));

    expect(result.current.current).toBeNull();
  });

  it("queues several unlocks and shows them one after another", () => {
    const { result, rerender } = renderDetector(START);

    rerender({ snap: snapshot({ s5: "in-progress", s6: "in-progress" }) });
    const first = result.current.current;
    expect(first?.message).toBe("You unlocked Hallucination Hunt!");

    act(() => result.current.dismiss(first!.id));
    expect(result.current.current?.message).toBe("You unlocked Prompt Lab!");
  });

  it("celebrates a skill only once, even if it locks and unlocks again", () => {
    const { result, rerender } = renderDetector(START);

    rerender({ snap: snapshot({ s5: "in-progress", s6: "locked" }) });
    act(() => result.current.dismiss("skill-s5"));
    rerender({ snap: snapshot({ s5: "locked", s6: "locked" }) });
    rerender({ snap: snapshot({ s5: "in-progress", s6: "locked" }) });

    expect(result.current.current).toBeNull();
  });
});
