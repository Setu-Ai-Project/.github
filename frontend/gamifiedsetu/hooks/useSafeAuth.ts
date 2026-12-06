"use client";

import { useCallback } from "react";
import { useAuth } from "@clerk/nextjs";

export function useSafeAuth() {
  const fallbackGetToken = useCallback(async () => null, []);
  try {
    // When ClerkProvider is omitted (e.g. unconfigured preview env), fall back safely
    return useAuth();
  } catch {
    return { getToken: fallbackGetToken, isSignedIn: false };
  }
}
