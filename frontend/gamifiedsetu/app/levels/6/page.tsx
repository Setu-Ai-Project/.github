"use client";

import Link from "next/link";
import { useState } from "react";
import ScreenShell from "@/app/components/common/ScreenShell";
import ProgressBar from "@/app/components/common/ProgressBar";
import NovaBanner from "@/app/components/mascots/NovaBanner";
import { checkContentModeration } from "@/api/aiApi";

interface CanvasBox {
  id: string;
  title: string;
  hint: string;
  chips: string[];
}

const LEAN_CANVAS_BOXES: CanvasBox[] = [
  {
    id: "problem",
    title: "1. Problem",
    hint: "What real problem are you solving?",
    chips: ["Kids struggle to learn math", "Food waste in school cafeterias", "Recycling sorting confusion"],
  },
  {
    id: "customer",
    title: "2. Customer Segments",
    hint: "Who will use your AI product?",
    chips: ["Students aged 8–15", "School teachers", "Busy parents"],
  },
  {
    id: "uvp",
    title: "3. Unique Value Prop",
    hint: "Why is your app special in one line?",
    chips: ["Turns daily homework into a 5-min game", "Instant photo helper for eco-sorting"],
  },
  {
    id: "solution",
    title: "4. AI Solution",
    hint: "How does your AI help?",
    chips: ["Step-by-step tutor chatbot", "Camera scanner + friendly tips"],
  },
  {
    id: "channels",
    title: "5. Channels",
    hint: "How do users find your app?",
    chips: ["School STEM clubs", "Parent newsletters", "App store demo"],
  },
  {
    id: "revenue",
    title: "6. Revenue Streams",
    hint: "How does it stay sustainable?",
    chips: ["Free for kids, school licenses", "Optional family pro plan"],
  },
  {
    id: "cost",
    title: "7. Cost Structure",
    hint: "What costs money to run?",
    chips: ["AI API calls & cloud hosting", "Art & curriculum design"],
  },
  {
    id: "metrics",
    title: "8. Key Metrics",
    hint: "How do you measure success?",
    chips: ["Quests completed per week", "Learner quiz accuracy"],
  },
  {
    id: "advantage",
    title: "9. Unfair Advantage",
    hint: "What is hard for others to copy?",
    chips: ["Kid-safe mascots + local languages", "Teacher-curated examples"],
  },
  {
    id: "ai_safety",
    title: "10. Kid Safety & Ethics",
    hint: "How do you protect young users?",
    chips: ["Zero PII logging + safety filter", "Clear warning when AI guesses"],
  },
  {
    id: "mvp",
    title: "11. MVP Scope",
    hint: "What is the smallest Version 1?",
    chips: ["One working chatbot + 3 sample prompts", "Single-page web prototype"],
  },
  {
    id: "pitch",
    title: "12. 1-Sentence Pitch",
    hint: "Your demo day elevator pitch!",
    chips: ["We help students build safely with AI through 5-minute interactive quests."],
  },
];

export default function Level6FlagshipPage() {
  // MVP Chatbot builder state
  const [botName, setBotName] = useState("StudyBuddy AI");
  const [botRole, setBotRole] = useState("Friendly science & math coach for students");
  const [chatInput, setChatInput] = useState("");
  const [messages, setMessages] = useState<{ sender: "user" | "bot"; text: string }[]>([
    { sender: "bot", text: "Hi! I'm StudyBuddy AI. Ask me how your startup idea can help students!" },
  ]);
  const [sending, setSending] = useState(false);

  // 12-Box Lean Canvas state
  const [canvas, setCanvas] = useState<Record<string, string>>({});
  const [savedNotice, setSavedNotice] = useState(false);

  const filledCount = LEAN_CANVAS_BOXES.filter((b) => (canvas[b.id] || "").trim().length > 0).length;

  async function handleBotSend(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = chatInput.trim();
    if (!trimmed || sending) return;

    setSending(true);
    setChatInput("");
    setMessages((prev) => [...prev, { sender: "user", text: trimmed }]);

    try {
      const mod = await checkContentModeration(trimmed);
      if (!mod.isSafe) {
        setMessages((prev) => [
          ...prev,
          { sender: "bot", text: mod.reason || "Let's keep our chat friendly and safe!" },
        ]);
        return;
      }

      const reply = `${botName} (${botRole}): Great question about "${trimmed}"! Start by testing a 1-feature MVP with 5 classmates and check if it solves their real problem.`;
      setMessages((prev) => [...prev, { sender: "bot", text: reply }]);
    } finally {
      setSending(false);
    }
  }

  return (
    <ScreenShell
      label="Level 6 — Flagship: AI Entrepreneurship"
      backHref="/dashboard"
      backLabel="Back to dashboard"
    >
      <div className="space-y-8">
        <div>
          <span className="inline-block rounded-full border-2 border-ink bg-amber-300 px-3 py-0.5 font-display text-xs font-black uppercase">
            Flagship Studio
          </span>
          <h1 className="mt-2 font-display text-3xl font-black text-ink">
            AI Startup Builder: MVP Chatbot &amp; 12-Box Lean Canvas
          </h1>
          <p className="mt-1 text-sm text-taskgray">
            Design your own kid-safe AI chatbot prototype and tap-to-fill your startup Lean Canvas.
          </p>
        </div>

        <NovaBanner
          message="Build your MVP chatbot first, then fill all 12 boxes of your Lean Canvas to get demo-day ready!"
          onDismiss={() => {}}
        />

        {/* Part 1: MVP Chatbot Builder */}
        <section className="rounded-3xl border-4 border-ink bg-white p-6 shadow-[8px_8px_0_#172A32]">
          <h2 className="font-display text-2xl font-black text-ink">
            Part 1: Build &amp; Test Your MVP Chatbot
          </h2>

          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <label className="flex flex-col gap-1 text-sm font-bold">
              Chatbot Name
              <input
                type="text"
                value={botName}
                onChange={(e) => setBotName(e.target.value)}
                className="rounded-xl border-2 border-ink bg-cream px-3 py-2 font-normal"
              />
            </label>
            <label className="flex flex-col gap-1 text-sm font-bold">
              Bot Mission / Role
              <input
                type="text"
                value={botRole}
                onChange={(e) => setBotRole(e.target.value)}
                className="rounded-xl border-2 border-ink bg-cream px-3 py-2 font-normal"
              />
            </label>
          </div>

          <div className="mt-4 max-h-60 space-y-2 overflow-y-auto rounded-2xl border-2 border-ink bg-cream p-4">
            {messages.map((m, idx) => (
              <div
                key={idx}
                className={`rounded-xl border-2 border-ink px-3 py-2 text-sm ${
                  m.sender === "user" ? "ml-8 bg-tealpop font-bold" : "mr-8 bg-white"
                }`}
              >
                <span className="mr-1 font-display text-xs font-black uppercase">
                  {m.sender === "user" ? "You:" : `${botName}:`}
                </span>
                {m.text}
              </div>
            ))}
          </div>

          <form onSubmit={handleBotSend} className="mt-3 flex gap-2">
            <input
              type="text"
              value={chatInput}
              onChange={(e) => setChatInput(e.target.value)}
              placeholder="Test your chatbot with a message..."
              className="flex-1 rounded-xl border-2 border-ink bg-cream px-4 py-2 text-sm"
            />
            <button
              type="submit"
              disabled={sending || !chatInput.trim()}
              className="rounded-xl border-2 border-ink bg-coral px-5 py-2 font-display text-sm font-black text-white shadow-[3px_3px_0_#172A32] disabled:opacity-50"
            >
              {sending ? "Checking..." : "Send"}
            </button>
          </form>
        </section>

        {/* Part 2: 12-Box Lean Canvas */}
        <section className="space-y-5 rounded-3xl border-4 border-ink bg-white p-6 shadow-[8px_8px_0_#172A32]">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="font-display text-2xl font-black text-ink">
                Part 2: 12-Box Lean Canvas
              </h2>
              <p className="text-sm text-taskgray">
                Tap a quick-fill idea chip or type your own startup plan.
              </p>
            </div>
            <span className="rounded-full border-2 border-ink bg-tealpop px-3 py-1 font-display text-xs font-black">
              {filledCount} / {LEAN_CANVAS_BOXES.length} Completed
            </span>
          </div>

          <ProgressBar value={filledCount} max={LEAN_CANVAS_BOXES.length} label="Canvas Progress" />

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
            {LEAN_CANVAS_BOXES.map((box) => (
              <div
                key={box.id}
                className="flex flex-col justify-between rounded-2xl border-2 border-ink bg-cream p-4"
              >
                <div>
                  <h3 className="font-display text-sm font-black text-ink">
                    {box.title}
                  </h3>
                  <p className="text-xs text-taskgray">{box.hint}</p>

                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {box.chips.map((chip) => (
                      <button
                        key={chip}
                        type="button"
                        onClick={() => {
                          setSavedNotice(false);
                          setCanvas((prev) => ({ ...prev, [box.id]: chip }));
                        }}
                        className="rounded-lg border border-ink bg-white px-2 py-1 text-left text-[11px] font-bold hover:bg-tealpop/40"
                      >
                        + {chip}
                      </button>
                    ))}
                  </div>
                </div>

                <textarea
                  rows={2}
                  value={canvas[box.id] || ""}
                  onChange={(e) => {
                    setSavedNotice(false);
                    setCanvas((prev) => ({ ...prev, [box.id]: e.target.value }));
                  }}
                  placeholder="Tap a chip above or write here..."
                  className="mt-3 w-full rounded-xl border-2 border-ink bg-white p-2 text-xs text-ink"
                />
              </div>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => {
                try {
                  localStorage.setItem("setuai_lean_canvas", JSON.stringify({ botName, botRole, canvas }));
                } catch {
                  // Ignore storage errors
                }
                setSavedNotice(true);
              }}
              className="rounded-2xl border-4 border-ink bg-tealpop px-6 py-3 font-display text-sm font-black text-ink shadow-[4px_4px_0_#172A32]"
            >
              Save Startup Canvas
            </button>
            <Link
              href="/challenge/3"
              className="rounded-2xl border-4 border-ink bg-coral px-5 py-3 font-display text-sm font-black text-white shadow-[4px_4px_0_#172A32]"
            >
              Submit Entrepreneurship Challenge &rarr;
            </Link>
            {savedNotice && (
              <span className="font-display text-sm font-bold text-ink">
                Saved locally! ({filledCount}/12 boxes ready)
              </span>
            )}
          </div>
        </section>
      </div>
    </ScreenShell>
  );
}
