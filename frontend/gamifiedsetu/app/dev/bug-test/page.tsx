"use client";

import { useState } from "react";
import BugTooltip from "../../components/mascots/BugTooltip";
import {
  BugMistake,
  checkBugMistakes,
  checkContentModeration,
  FeedbackCategory,
  getPromptFeedback,
  ModerationResult,
} from "@/api/aiApi";

export default function BugTestPage() {
  const [inputText, setInputText] = useState("");
  const [detectedMistakes, setDetectedMistakes] = useState<BugMistake[]>([]);
  const [moderation, setModeration] = useState<ModerationResult | null>(null);
  const [feedbackTips, setFeedbackTips] = useState<FeedbackCategory[]>([]);
  const [isChecking, setIsChecking] = useState(false);

  const handleCheck = async () => {
    setIsChecking(true);
    try {
      const [mistakes, modResult, fbResult] = await Promise.all([
        checkBugMistakes(inputText),
        checkContentModeration(inputText),
        getPromptFeedback(inputText, 0.5),
      ]);
      setDetectedMistakes(mistakes);
      setModeration(modResult);
      setFeedbackTips(fbResult.ok ? fbResult.categories : []);
    } finally {
      setIsChecking(false);
    }
  };

  return (
    <main className="min-h-screen bg-cream p-8">
      <div className="mx-auto flex max-w-2xl flex-col gap-6">
        <h1 className="font-display text-3xl font-bold text-ink">
          Bug Mascot & AI Research Integration Test
        </h1>

        <section className="rounded-2xl border-4 border-ink bg-white p-6 shadow-[8px_8px_0_#172A32]">
          <h2 className="font-display text-xl font-bold text-ink mb-2">
            Live AI Research Checker (Moderation + Bug + Prompt Coach)
          </h2>
          <p className="text-sm text-ink/70 mb-4">
            Type an answer below (try &quot;draw something nice&quot;) to run all connected
            AI Research checks via the FastAPI backend:
          </p>

          <div className="flex flex-col gap-3">
            <textarea
              className="w-full rounded-xl border-2 border-ink bg-cream p-3 font-sans text-ink focus:outline-none focus:ring-2 focus:ring-coral"
              rows={3}
              placeholder="e.g. Please draw something nice for my game"
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
            />

            <button
              onClick={handleCheck}
              disabled={isChecking || !inputText.trim()}
              className="self-start rounded-xl border-2 border-ink bg-coral px-4 py-2 font-display font-bold text-ink shadow-[4px_4px_0_#172A32] transition hover:-translate-y-0.5 disabled:opacity-50"
            >
              {isChecking ? "Analyzing with AI Research..." : "Analyze with AI Research"}
            </button>
          </div>

          {moderation && (
            <div className="mt-4 rounded-xl border-2 border-ink bg-cream p-3 text-sm">
              <span className="font-bold">Safety Check: </span>
              <span>{moderation.isSafe ? "Safe" : moderation.reason || "Flagged"}</span>
            </div>
          )}

          <div className="mt-4 flex flex-col gap-3">
            {detectedMistakes.map((m) => (
              <BugTooltip
                key={m.id}
                message={`${m.explanation} Hint: ${m.fixHint}`}
                onDismiss={() => {
                  setDetectedMistakes((prev) => prev.filter((item) => item.id !== m.id));
                }}
              />
            ))}
          </div>

          {feedbackTips.length > 0 && (
            <div className="mt-4 rounded-xl border-2 border-ink bg-cream p-4">
              <h3 className="font-display text-sm font-bold text-ink mb-2">
                AI Prompt Coach Tips
              </h3>
              <ul className="list-disc pl-5 space-y-1 text-sm text-ink">
                {feedbackTips.map((cat) => (
                  <li key={cat.id}>
                    <strong>{cat.label}:</strong> {cat.tip}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </section>

        <section className="flex flex-col gap-4">
          <h2 className="font-display text-xl font-bold text-ink">Static Examples</h2>
          <BugTooltip
            message="Careful, you're missing a step!"
            onDismiss={() => console.log("First BugTooltip dismissed")}
          />

          <BugTooltip
            message="Double-check that answer before submitting."
            onDismiss={() => console.log("Second BugTooltip dismissed")}
          />
        </section>
      </div>
    </main>
  );
}
