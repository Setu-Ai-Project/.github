// Shared helpers for the fake backends in api/, so each mock file
// doesn't need its own copy.

// Mock or real backend? Reads the env WHEN CALLED (not at the top of the file),
// so tests can change it. Same rule as api/learningApi.ts.
export function shouldUseMock(): boolean {
  if (process.env.NEXT_PUBLIC_USE_MOCK === "true") return true;
  if (process.env.NEXT_PUBLIC_USE_MOCK === "false") return false;
  return !process.env.NEXT_PUBLIC_API_URL;
}

// Base URL for backend requests. Returns "" when using same-origin Vercel Services rewrites.
export function getApiBaseUrl(): string {
  return (process.env.NEXT_PUBLIC_API_URL || "").replace(/\/+$/, "");
}

// Pretends to be the network: waits `delayMs`, then fails if `forceError` is true.
export async function fakeNetwork(delayMs: number, forceError: boolean): Promise<void> {
  await new Promise((resolve) => setTimeout(resolve, delayMs));

  if (forceError) {
    throw new Error("Mock server is down");
  }
}
