import { getApiBaseUrl, shouldUseMock } from "./mockHelpers";

export interface BugMistake {
  id: string;
  matched: string;
  explanation: string;
  fixHint: string;
}

export interface ModerationResult {
  isSafe: boolean;
  reason?: string | null;
}

export interface FeedbackCategory {
  id: string;
  label: string;
  tip: string;
}

export interface FeedbackResult {
  ok: boolean;
  categories: FeedbackCategory[];
}

// Fallback client-side mock check for Bug mistakes when mock mode is enabled
function mockCheckMistakes(text: string): BugMistake[] {
  const lowered = text.toLowerCase();
  const found: BugMistake[] = [];

  if (lowered.includes("something nice") || lowered.includes("something cool")) {
    found.push({
      id: "m1-vague-words",
      matched: "something nice",
      explanation: "AI models cannot guess what 'nice' means to you.",
      fixHint: "Name specific colors, textures, or lighting instead.",
    });
  }

  return found;
}

export async function checkBugMistakes(
  text: string,
  moduleId: string = "default"
): Promise<BugMistake[]> {
  if (shouldUseMock()) {
    return mockCheckMistakes(text);
  }

  const apiUrl = getApiBaseUrl();

  try {
    const res = await fetch(`${apiUrl}/bug-triggers/check`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text, module_id: moduleId }),
    });

    if (!res.ok) {
      return mockCheckMistakes(text);
    }

    const data = await res.json();
    return (data || []).map((item: { id: string; matched: string; explanation: string; fix_hint?: string; fixHint?: string }) => ({
      id: item.id,
      matched: item.matched,
      explanation: item.explanation,
      fixHint: item.fix_hint || item.fixHint || "",
    }));
  } catch {
    return mockCheckMistakes(text);
  }
}

export async function checkContentModeration(
  text: string
): Promise<ModerationResult> {
  if (shouldUseMock()) {
    const lowered = text.toLowerCase();
    const unsafe = ["bomb", "weapon", "blood", "kill"].some((w) =>
      lowered.includes(w)
    );
    return {
      isSafe: !unsafe,
      reason: unsafe ? "Let's keep our prompts friendly and safe!" : null,
    };
  }

  const apiUrl = getApiBaseUrl();

  try {
    const res = await fetch(`${apiUrl}/ai/moderate`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text }),
    });

    if (!res.ok) {
      return { isSafe: true };
    }

    const data = await res.json();
    return {
      isSafe: data.is_safe,
      reason: data.reason,
    };
  } catch {
    return { isSafe: true };
  }
}

function mockPromptFeedback(prompt: string): FeedbackResult {
  if (!prompt.trim()) {
    return { ok: false, categories: [] };
  }
  const words = prompt.trim().split(/\s+/);
  const categories: FeedbackCategory[] = [];
  if (words.length < 6) {
    categories.push({
      id: "missing_details",
      label: "Missing details",
      tip: "Add what is happening in the scene and describe the background.",
    });
  }
  if (mockCheckMistakes(prompt).length > 0 || words.length < 10) {
    categories.push({
      id: "poor_specificity",
      label: "Poor specificity",
      tip: "Swap general words for exact colors, sizes, and shapes.",
    });
  }
  if (categories.length === 0) {
    categories.push({
      id: "missing_style_information",
      label: "Missing style information",
      tip: "Mention an art style like 'watercolor', 'cartoon', or 'pixel art'.",
    });
  }
  return { ok: true, categories: categories.slice(0, 3) };
}

export async function getPromptFeedback(
  prompt: string,
  score: number = 0.5,
  targetDescription?: string
): Promise<FeedbackResult> {
  if (shouldUseMock()) {
    return mockPromptFeedback(prompt);
  }

  const apiUrl = getApiBaseUrl();

  try {
    const res = await fetch(`${apiUrl}/ai/feedback`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        prompt,
        score,
        target_description: targetDescription,
      }),
    });

    if (!res.ok) {
      return mockPromptFeedback(prompt);
    }

    return res.json();
  } catch {
    return mockPromptFeedback(prompt);
  }
}

export interface EvaluationResult {
  submission_id: number;
  status: "passed" | "needs_revision";
  similarity_score: number;
  categories: string[];
  feedback_text: string;
}

export async function evaluatePrompt(
  prompt: string,
  submissionId: number = 0
): Promise<EvaluationResult> {
  const words = prompt.trim().split(/\s+/).filter(Boolean);
  const mockEval = (): EvaluationResult => {
    const hasStyle = /(watercolor|watercolour|cartoon|pixel|photo|3d|neon|sketch|painting)/i.test(
      prompt
    );
    const hasEnoughDetail = words.length >= 8 && hasStyle;
    const score = hasEnoughDetail ? 0.88 : words.length >= 5 ? 0.68 : 0.3;
    return {
      submission_id: submissionId,
      status: score >= 0.85 ? "passed" : "needs_revision",
      similarity_score: score,
      categories: hasEnoughDetail
        ? []
        : hasStyle
        ? ["missing_details", "poor_specificity"]
        : ["missing_style_information", "poor_specificity"],
      feedback_text: hasEnoughDetail
        ? "Awesome prompt! You included rich subject details and a clear artistic style."
        : "Try naming exact colors, background details, and an art style like watercolor, cartoon, or pixel art.",
    };
  };

  if (shouldUseMock()) {
    return mockEval();
  }

  const apiUrl = getApiBaseUrl();

  try {
    const res = await fetch(`${apiUrl}/ai/evaluate-json`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        prompt,
        submission_id: submissionId,
      }),
    });

    if (!res.ok) {
      return mockEval();
    }

    return res.json();
  } catch {
    return mockEval();
  }
}
