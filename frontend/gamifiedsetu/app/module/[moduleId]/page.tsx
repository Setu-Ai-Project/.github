import Link from "next/link";
import ScreenShell from "@/app/components/common/ScreenShell";

const MODULE_META: Record<
  string,
  {
    title: string;
    subtitle: string;
    interactiveHref?: string;
    interactiveLabel?: string;
  }
> = {
  "1": {
    title: "Module 1: What Is AI?",
    subtitle: "Explore AI vs Not AI examples, history milestones, and dataset bias.",
    interactiveHref: "/levels/1",
    interactiveLabel: "Play Swipe-Sort Game",
  },
  "2": {
    title: "Module 2: Prompt Engineering",
    subtitle: "Spot AI hallucinations and master clear, descriptive image prompts.",
    interactiveHref: "/levels/2",
    interactiveLabel: "Play Hallucination Hunt & Prompt Lab",
  },
  "3": {
    title: "Module 3: AI Entrepreneurship",
    subtitle: "Design an MVP chatbot and complete your 12-box Lean Canvas.",
    interactiveHref: "/levels/6",
    interactiveLabel: "Open Flagship Entrepreneurship Lab",
  },
  "6": {
    title: "Module 6: AI Entrepreneurship",
    subtitle: "Design an MVP chatbot and complete your 12-box Lean Canvas.",
    interactiveHref: "/levels/6",
    interactiveLabel: "Open Flagship Entrepreneurship Lab",
  },
};

type ModulePageProps = {
  params: Promise<{ moduleId: string }>;
};

export default async function ModuleOverviewPage({ params }: ModulePageProps) {
  const { moduleId } = await params;
  const meta = MODULE_META[moduleId] ?? {
    title: `Module ${moduleId}`,
    subtitle: "Complete the lesson, quiz, and builder challenge to earn XP.",
  };

  return (
    <ScreenShell
      label="Module Overview"
      backHref="/dashboard"
      backLabel="Back to dashboard"
    >
      <div className="space-y-6">
        <div>
          <h1 className="font-display text-3xl font-black text-ink">
            {meta.title}
          </h1>
          <p className="mt-2 text-base text-taskgray">{meta.subtitle}</p>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Link
            href={`/learn/${moduleId}`}
            className="rounded-2xl border-4 border-ink bg-white p-5 shadow-[4px_4px_0_#172A32] transition-transform hover:-translate-y-0.5"
          >
            <span className="font-display text-xs font-black uppercase text-coral">
              Step 1
            </span>
            <h2 className="mt-1 font-display text-xl font-black text-ink">
              Read Lesson
            </h2>
            <p className="mt-1 text-sm text-taskgray">
              Walk through the core concepts and examples.
            </p>
          </Link>

          <Link
            href={`/quiz/${moduleId}`}
            className="rounded-2xl border-4 border-ink bg-white p-5 shadow-[4px_4px_0_#172A32] transition-transform hover:-translate-y-0.5"
          >
            <span className="font-display text-xs font-black uppercase text-coral">
              Step 2
            </span>
            <h2 className="mt-1 font-display text-xl font-black text-ink">
              Take Quiz
            </h2>
            <p className="mt-1 text-sm text-taskgray">
              Check your understanding with interactive questions.
            </p>
          </Link>

          <Link
            href={`/challenge/${moduleId}`}
            className="rounded-2xl border-4 border-ink bg-white p-5 shadow-[4px_4px_0_#172A32] transition-transform hover:-translate-y-0.5"
          >
            <span className="font-display text-xs font-black uppercase text-coral">
              Step 3
            </span>
            <h2 className="mt-1 font-display text-xl font-black text-ink">
              Builder Challenge
            </h2>
            <p className="mt-1 text-sm text-taskgray">
              Submit your solution for verification and Bug AI hints.
            </p>
          </Link>

          {meta.interactiveHref && (
            <Link
              href={meta.interactiveHref}
              className="rounded-2xl border-4 border-ink bg-tealpop p-5 shadow-[4px_4px_0_#172A32] transition-transform hover:-translate-y-0.5"
            >
              <span className="font-display text-xs font-black uppercase text-ink">
                Interactive Game
              </span>
              <h2 className="mt-1 font-display text-xl font-black text-ink">
                {meta.interactiveLabel}
              </h2>
              <p className="mt-1 text-sm text-ink/80">
                Hands-on mini-game and sandbox activity.
              </p>
            </Link>
          )}
        </div>
      </div>
    </ScreenShell>
  );
}
