"use client";

import SparkCard from "@/app/components/mascots/SparkCard";
import type { Celebration } from "@/utils/findUnlocks";

type UnlockCelebrationProps = {
  // The celebration to show right now, or null for nothing.
  celebration: Celebration | null;
  onDismiss: (id: string) => void;
};

// Spark pops up when a skill unlocks or the learner levels up.
// It sits at the top of the screen, under the sticky header, so it never covers
// the buttons at the bottom of the page (like the DEV ONLY simulator).
export default function UnlockCelebration({ celebration, onDismiss }: UnlockCelebrationProps) {
  if (!celebration) return null;

  return (
    <div
      aria-live="polite"
      className="fixed inset-x-4 top-20 z-40 mx-auto max-w-md sm:left-auto sm:right-6 sm:mx-0"
    >
      {/* A new key per celebration makes each one a fresh Spark. */}
      <SparkCard
        key={celebration.id}
        message={celebration.message}
        onDismiss={() => onDismiss(celebration.id)}
      />
    </div>
  );
}
