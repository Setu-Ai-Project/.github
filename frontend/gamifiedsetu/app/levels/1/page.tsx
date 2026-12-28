"use client";

import Link from "next/link";
import { useState } from "react";
import ScreenShell from "@/app/components/common/ScreenShell";
import ProgressBar from "@/app/components/common/ProgressBar";
import ByteStrip from "@/app/components/mascots/ByteStrip";
import SparkCard from "@/app/components/mascots/SparkCard";

type Category = "ai" | "not_ai" | "hype";

interface RoundItem {
  id: number;
  title: string;
  description: string;
  answer: Category;
  byteFact: string;
}

const ROUNDS: RoundItem[] = [
  {
    id: 1,
    title: "Voice Assistant Predicting Your Song",
    description: "Learns your listening habits over time to suggest songs you might enjoy.",
    answer: "ai",
    byteFact: "Recommendation engines learn patterns from millions of listens using machine learning.",
  },
  {
    id: 2,
    title: "A Kitchen Toaster With a Timer Dial",
    description: "Turns off after 2 minutes every time you twist the knob.",
    answer: "not_ai",
    byteFact: "Fixed mechanical or basic timer rules do not learn from data, so they aren't AI.",
  },
  {
    id: 3,
    title: "Robot That Feels Genuine Human Love",
    description: "Ad claims a home chatbot experiences real emotions and consciousness like a person.",
    answer: "hype",
    byteFact: "Today's AI mimics language patterns—it doesn't have human feelings or consciousness!",
  },
  {
    id: 4,
    title: "Hospital Eye-Scan Triage Helper",
    description: "Analyzes thousands of retinal scans to flag urgent eye conditions for doctors.",
    answer: "ai",
    byteFact: "In the real DeepMind–NHS study, AI helped specialists spot retinal issues faster.",
  },
  {
    id: 5,
    title: "A Pocket Solar Calculator",
    description: "Always gives the exact math answer using fixed circuit logic.",
    answer: "not_ai",
    byteFact: "Calculators follow hardcoded arithmetic rules; they never adapt or learn patterns.",
  },
  {
    id: 6,
    title: "AI That Will Automatically Run Every Company Tomorrow",
    description: "Headline promises general artificial intelligence can replace all human judgment today.",
    answer: "hype",
    byteFact: "Narrow AI excels at specific tasks, while human-level AGI remains an unsolved myth/goal.",
  },
  {
    id: 7,
    title: "Photo App Grouping Faces by Person",
    description: "Recognizes your family members across different lighting and angles.",
    answer: "ai",
    byteFact: "Computer vision models extract facial geometry patterns to cluster photos automatically.",
  },
  {
    id: 8,
    title: "Automatic Sliding Door Sensor",
    description: "Opens whenever an infrared motion beam is broken in front of the door.",
    answer: "not_ai",
    byteFact: "Simple if-motion-then-open sensors don't learn or generalize—they're classic automation.",
  },
  {
    id: 9,
    title: "Spam Filter Catching Scam Emails",
    description: "Adapts to new tricks scammers try by learning from flagged messages.",
    answer: "ai",
    byteFact: "Spam filters were one of the earliest everyday uses of supervised machine learning!",
  },
  {
    id: 10,
    title: "Chatbot That Understands Everything Perfectly With Zero Mistakes",
    description: "Marketing claims an AI model never makes errors or hallucinations.",
    answer: "hype",
    byteFact: "Every AI model makes mistakes! Always verify important facts yourself.",
  },
];

const LABELS: Record<Category, string> = {
  ai: "Real AI",
  not_ai: "Not AI",
  hype: "AGI Hype Myth",
};

export default function Level1SwipeSortPage() {
  const [index, setIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [picked, setPicked] = useState<Category | null>(null);

  const finished = index >= ROUNDS.length;
  const current = ROUNDS[index];

  function handlePick(choice: Category) {
    if (picked !== null || !current) return;
    setPicked(choice);
    if (choice === current.answer) {
      setScore((s) => s + 1);
    }
  }

  function handleNext() {
    setPicked(null);
    setIndex((i) => i + 1);
  }

  function handleRestart() {
    setIndex(0);
    setScore(0);
    setPicked(null);
  }

  return (
    <ScreenShell
      label="Level 1 — What Is AI?"
      backHref="/dashboard"
      backLabel="Back to dashboard"
    >
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="font-display text-3xl font-black text-ink">
              Swipe-Sort: AI or Not AI?
            </h1>
            <p className="text-sm text-taskgray">
              Sort each example into Real AI, Not AI, or AGI Hype Myth.
            </p>
          </div>
          <div className="rounded-xl border-2 border-ink bg-white px-4 py-2 font-display text-sm font-black shadow-[3px_3px_0_#172A32]">
            Score: {score} / {ROUNDS.length}
          </div>
        </div>

        <ProgressBar
          value={Math.min(index + (picked ? 1 : 0), ROUNDS.length)}
          max={ROUNDS.length}
          label={`Round ${Math.min(index + 1, ROUNDS.length)} of ${ROUNDS.length}`}
        />

        {finished ? (
          <div className="space-y-5 rounded-3xl border-4 border-ink bg-white p-6 shadow-[8px_8px_0_#172A32]">
            <SparkCard
              message={`Level 1 Complete! You sorted ${score} out of ${ROUNDS.length} examples accurately. Ready to test your knowledge in the Level 1 Quiz or Builder Challenge?`}
              onDismiss={() => {}}
            />

            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                onClick={handleRestart}
                className="rounded-2xl border-4 border-ink bg-cream px-5 py-2.5 font-display text-sm font-black text-ink shadow-[4px_4px_0_#172A32]"
              >
                Play Again
              </button>
              <Link
                href="/quiz/1"
                className="rounded-2xl border-4 border-ink bg-tealpop px-5 py-2.5 font-display text-sm font-black text-ink shadow-[4px_4px_0_#172A32]"
              >
                Take Level 1 Quiz &rarr;
              </Link>
              <Link
                href="/challenge/1"
                className="rounded-2xl border-4 border-ink bg-coral px-5 py-2.5 font-display text-sm font-black text-white shadow-[4px_4px_0_#172A32]"
              >
                Open Builder Challenge &rarr;
              </Link>
            </div>
          </div>
        ) : (
          <div className="space-y-5 rounded-3xl border-4 border-ink bg-white p-6 shadow-[8px_8px_0_#172A32]">
            <span className="inline-block rounded-full border-2 border-ink bg-cream px-3 py-0.5 font-display text-xs font-bold">
              Card {index + 1} of {ROUNDS.length}
            </span>

            <h2 className="font-display text-2xl font-black text-ink">
              {current.title}
            </h2>
            <p className="text-base text-taskgray">{current.description}</p>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              {(["ai", "not_ai", "hype"] as Category[]).map((cat) => {
                const isSelected = picked === cat;
                const isCorrect = current.answer === cat;
                let btnStyle = "bg-cream hover:bg-tealpop/40";
                if (picked !== null) {
                  if (isCorrect) btnStyle = "bg-tealpop";
                  else if (isSelected) btnStyle = "bg-coral text-white";
                  else btnStyle = "bg-cream/60 opacity-60";
                }
                return (
                  <button
                    key={cat}
                    type="button"
                    disabled={picked !== null}
                    onClick={() => handlePick(cat)}
                    className={`rounded-2xl border-4 border-ink px-4 py-4 font-display text-base font-black shadow-[4px_4px_0_#172A32] transition-transform hover:-translate-y-0.5 disabled:hover:translate-y-0 ${btnStyle}`}
                  >
                    {LABELS[cat]}
                  </button>
                );
              })}
            </div>

            {picked !== null && (
              <div className="space-y-4 pt-2">
                <ByteStrip
                  message={`${picked === current.answer ? "Spot on!" : `Actually, this is ${LABELS[current.answer]}.`} ${current.byteFact}`}
                  onDismiss={() => {}}
                />
                <button
                  type="button"
                  onClick={handleNext}
                  className="rounded-2xl border-4 border-ink bg-ink px-6 py-3 font-display text-sm font-black text-cream shadow-[4px_4px_0_#172A32]"
                >
                  {index + 1 >= ROUNDS.length ? "See Final Score" : "Next Card →"}
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </ScreenShell>
  );
}
