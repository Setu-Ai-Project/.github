import type { Doubt } from "@/types/doubt";
import { getApiBaseUrl, shouldUseMock } from "./mockHelpers";
import {
  mockCreateDoubt,
  mockListDoubts,
  mockReplyToDoubt,
} from "./mockDoubtApi";

// When true, uses client-side localStorage simulation.
// When false, connects to the real backend via getApiBaseUrl().
export const USE_MOCK = shouldUseMock();

export async function listDoubts(): Promise<Doubt[]> {
  if (shouldUseMock()) {
    return mockListDoubts();
  }

  const res = await fetch(`${getApiBaseUrl()}/api/doubts`, {
    method: "GET",
  });

  if (!res.ok) {
    throw new Error("Could not load doubts");
  }

  return res.json();
}

export async function createDoubt(
  question: string,
  learnerName: string
): Promise<Doubt> {
  if (shouldUseMock()) {
    return mockCreateDoubt(question, learnerName);
  }

  const res = await fetch(`${getApiBaseUrl()}/api/doubts`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ question, learnerName }),
  });

  if (!res.ok) {
    const err = await res.json().catch(() => null);
    throw new Error(err?.detail || "Could not send doubt");
  }

  return res.json();
}

export async function replyToDoubt(
  id: string,
  text: string,
  mentorName: string
): Promise<Doubt> {
  if (shouldUseMock()) {
    return mockReplyToDoubt(id, text, mentorName);
  }

  const res = await fetch(
    `${getApiBaseUrl()}/api/doubts/${id}/reply`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text, mentorName }),
    }
  );

  if (!res.ok) {
    const err = await res.json().catch(() => null);
    throw new Error(err?.detail || "Could not send reply");
  }

  return res.json();
}
