"use client";

import Link from "next/link";
import { useState } from "react";
import ScreenShell from "@/app/components/common/ScreenShell";
import BugTooltip from "@/app/components/mascots/BugTooltip";
import NovaBanner from "@/app/components/mascots/NovaBanner";
import {
  checkBugMistakes,
  checkContentModeration,
  evaluatePrompt,
  type BugMistake,
  type EvaluationResult,
} from "@/api/aiApi";

interface HuntItem {
  id: number;
  statement: string;
  isHallucination: boolean;
  explanation: string;
}

const HUNT_ITEMS: HuntItem[] = [
  {
    id: 1,
    statement: "In 1956, researchers coined the term 'Artificial Intelligence' at the Dartmouth Conference.",
    isHallucination: false,
    explanation: "Real fact! The 1956 Dartmouth workshop is widely recognized as the birthplace of AI.",
  },
  {
    id: 2,
    statement: "In the landmark case Solar v. Moonbeam (1984), the US Supreme Court ruled robots can vote.",
    isHallucination: true,
    explanation: "Hallucination! Just like Mata v. Avianca, AI often invents convincing-sounding fake legal cases.",
  },
  {
    id: 3,
    statement: "Large language models predict likely next tokens based on patterns in their training text.",
    isHallucination: false,
    explanation: "Real fact! Next-token prediction is the core mechanism behind modern language models.",
  },
  {
    id: 4,
    statement: "Python was invented in 2019 specifically to run image diffusion models on smartphones.",
    isHallucination: true,
    explanation: "Hallucination! Guido van Rossum created Python in 1991—long before modern image diffusion.",
  },
  {
    id: 5,
    statement: "Training an AI model on biased historical data can cause biased predictions in deployment.",
    isHallucination: false,
    explanation: "Real fact! Garbage or biased data in leads to biased outputs.",
  },
];

export default function Level2PromptLabPage() {
  const [tab, setTab] = useState<"hunt" | "lab">("hunt");

  // Hallucination Hunt state
  const [huntIndex, setHuntIndex] = useState(0);
  const [huntScore, setHuntScore] = useState(0);
  const [huntPick, setHuntPick] = useState<boolean | null>(null);

  // Prompt Lab state
  const [prompt, setPrompt] = useState("");
  const [loadingEval, setLoadingEval] = useState(false);
  const [mistakes, setMistakes] = useState<BugMistake[]>([]);
  const [safetyMsg, setSafetyMsg] = useState<string | null>(null);
  const [evalResult, setEvalResult] = useState<EvaluationResult | null>(null);

  const currentHunt = HUNT_ITEMS[huntIndex];
  const huntDone = huntIndex >= HUNT_ITEMS.length;

  function pickHunt(guessHallucination: boolean) {
    if (huntPick !== null || !currentHunt) return;
    setHuntPick(guessHallucination);
    if (guessHallucination === currentHunt.isHallucination) {
      setHuntScore((s) => s + 1);
    }
  }

  async function runPromptLab() {
    if (!prompt.trim()) return;
    setLoadingEval(true);
    setSafetyMsg(null);
    try {
      const [modRes, bugRes, evalRes] = await Promise.all([
        checkContentModeration(prompt),
        checkBugMistakes(prompt),
        evaluatePrompt(prompt),
      ]);
      if (!modRes.isSafe) {
        setSafetyMsg(modRes.reason || "Let's keep our prompts safe and friendly!");
      }
      setMistakes(bugRes);
      setEvalResult(evalRes);
    } finally {
      setLoadingEval(false);
    }
  }

  return (
    <ScreenShell
      label="Level 2 — Prompt Engineering"
      backHref="/dashboard"
      backLabel="Back to dashboard"
    >
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="font-display text-3xl font-black text-ink">
              Hallucination Hunt &amp; Prompt Lab
            </h1>
            <p className="text-sm text-taskgray">
              Catch made-up AI claims and craft vivid prompts evaluated by SetuAI&apos;s AI Research pipeline.
            </p>
          </div>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setTab("hunt")}
              className={`rounded-xl border-2 border-ink px-4 py-2 font-display text-sm font-black shadow-[3px_3px_0_#172A32] ${
                tab === "hunt" ? "bg-tealpop text-ink" : "bg-white text-ink"
              }`}
            >
              1. Hallucination Hunt
            </button>
            <button
              type="button"
              onClick={() => setTab("lab")}
              className={`rounded-xl border-2 border-ink px-4 py-2 font-display text-sm font-black shadow-[3px_3px_0_#172A32] ${
                tab === "lab" ? "bg-coral text-white" : "bg-white text-ink"
              }`}
            >
              2. AI Prompt Lab
            </button>
          </div>
        </div>

        {tab === "hunt" ? (
          <div className="space-y-5 rounded-3xl border-4 border-ink bg-white p-6 shadow-[8px_8px_0_#172A32]">
            {huntDone ? (
              <div className="space-y-4">
                <h2 className="font-display text-2xl font-black text-ink">
                  Hunt Complete! Accuracy: {huntScore} / {HUNT_ITEMS.length}
                </h2>
                <p className="text-taskgray">
                  Now put your prompting skills to work in the AI Prompt Lab!
                </p>
                <div className="flex flex-wrap gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      setHuntIndex(0);
                      setHuntScore(0);
                      setHuntPick(null);
                    }}
                    className="rounded-xl border-2 border-ink bg-cream px-4 py-2 font-display text-sm font-black"
                  >
                    Replay Hunt
                  </button>
                  <button
                    type="button"
                    onClick={() => setTab("lab")}
                    className="rounded-xl border-2 border-ink bg-coral px-4 py-2 font-display text-sm font-black text-white shadow-[3px_3px_0_#172A32]"
                  >
                    Go to Prompt Lab &rarr;
                  </button>
                </div>
              </div>
            ) : (
              <>
                <div className="flex items-center justify-between">
                  <span className="rounded-full border-2 border-ink bg-cream px-3 py-0.5 font-display text-xs font-bold">
                    Claim {huntIndex + 1} of {HUNT_ITEMS.length}
                  </span>
                  <span className="font-display text-sm font-black">
                    Score: {huntScore}
                  </span>
                </div>

                <blockquote className="rounded-2xl border-2 border-ink bg-cream p-5 font-display text-lg font-bold text-ink">
                  &ldquo;{currentHunt.statement}&rdquo;
                </blockquote>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <button
                    type="button"
                    disabled={huntPick !== null}
                    onClick={() => pickHunt(false)}
                    className={`rounded-2xl border-4 border-ink px-4 py-3 font-display font-black shadow-[4px_4px_0_#172A32] ${
                      huntPick !== null && !currentHunt.isHallucination
                        ? "bg-tealpop"
                        : "bg-cream hover:bg-tealpop/40"
                    }`}
                  >
                    Real Fact
                  </button>
                  <button
                    type="button"
                    disabled={huntPick !== null}
                    onClick={() => pickHunt(true)}
                    className={`rounded-2xl border-4 border-ink px-4 py-3 font-display font-black shadow-[4px_4px_0_#172A32] ${
                      huntPick !== null && currentHunt.isHallucination
                        ? "bg-coral text-white"
                        : "bg-cream hover:bg-coral/30"
                    }`}
                  >
                    AI Hallucination
                  </button>
                </div>

                {huntPick !== null && (
                  <div className="space-y-3 rounded-xl border-2 border-ink bg-cream p-4">
                    <p className="font-bold text-ink">
                      {huntPick === currentHunt.isHallucination
                        ? "Good catch!"
                        : "Watch out!"} {" "}
                      {currentHunt.explanation}
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        setHuntPick(null);
                        setHuntIndex((i) => i + 1);
                      }}
                      className="rounded-xl border-2 border-ink bg-ink px-4 py-2 font-display text-sm font-black text-cream"
                    >
                      Next Claim &rarr;
                    </button>
                  </div>
                )}
              </>
            )}
          </div>
        ) : (
          <div className="space-y-5 rounded-3xl border-4 border-ink bg-white p-6 shadow-[8px_8px_0_#172A32]">
            <NovaBanner
              message="Target Quest: Describe a cozy orange cat sleeping under warm sunset light in watercolor style!"
              onDismiss={() => {}}
            />

            <textarea
              className="w-full rounded-2xl border-2 border-ink bg-cream p-4 text-ink focus:outline-none focus:ring-2 focus:ring-coral"
              rows={3}
              placeholder="Write a vivid image prompt with colors, setting, and artistic style..."
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
            />

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                disabled={loadingEval || !prompt.trim()}
                onClick={runPromptLab}
                className="rounded-2xl border-4 border-ink bg-coral px-5 py-2.5 font-display text-sm font-black text-white shadow-[4px_4px_0_#172A32] disabled:opacity-50"
              >
                {loadingEval ? "Evaluating..." : "Test Prompt with AI"}
              </button>
              <Link
                href="/challenge/2"
                className="rounded-2xl border-2 border-ink bg-tealpop px-4 py-2.5 font-display text-sm font-black text-ink"
              >
                Submit Official Level 2 Challenge &rarr;
              </Link>
            </div>

            {safetyMsg && (
              <div className="rounded-xl border-2 border-coral bg-coral/10 p-3 font-bold text-ink">
                {safetyMsg}
              </div>
            )}

            {mistakes.map((m) => (
              <BugTooltip
                key={m.id}
                message={`${m.explanation} Hint: ${m.fixHint}`}
                onDismiss={() =>
                  setMistakes((prev) => prev.filter((item) => item.id !== m.id))
                }
              />
            ))}

            {evalResult && (
              <div className="space-y-2 rounded-2xl border-2 border-ink bg-cream p-4">
                <div className="flex items-center justify-between">
                  <span className="font-display text-sm font-black uppercase">
                    Result: {evalResult.status === "passed" ? "Passed!" : "Keep Refining"}
                  </span>
                  <span className="rounded-full border-2 border-ink bg-white px-3 py-0.5 font-display text-xs font-black">
                    Match Score: {Math.round(evalResult.similarity_score * 100)}%
                  </span>
                </div>
                <p className="text-sm text-ink">{evalResult.feedback_text}</p>
              </div>
            )}
          </div>
        )}
      </div>
    </ScreenShell>
  );
}
