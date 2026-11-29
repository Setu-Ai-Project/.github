import type { ProgressSnapshot } from "@/types/progress";

// One thing worth celebrating. The id makes sure the same moment is never celebrated twice.
export type Celebration = { id: string; message: string };

// A pure function: compares two progress snapshots and lists what's new to celebrate.
// A level-up comes first, then every skill that went from locked to unlocked.
export function findUnlocks(prev: ProgressSnapshot, next: ProgressSnapshot): Celebration[] {
  const celebrations: Celebration[] = [];

  if (next.level > prev.level) {
    celebrations.push({
      id: `level-${next.level}`,
      message: `Level up! You reached level ${next.level}!`,
    });
  }

  const previousStatus = new Map(prev.skills.map((skill) => [skill.id, skill.status]));

  for (const skill of next.skills) {
    // Only locked → in-progress/complete counts. A skill that didn't exist before,
    // or went from in-progress to complete, isn't an unlock.
    if (previousStatus.get(skill.id) === "locked" && skill.status !== "locked") {
      celebrations.push({ id: `skill-${skill.id}`, message: `You unlocked ${skill.name}!` });
    }
  }

  return celebrations;
}
