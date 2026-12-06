"use client";

import { useCallback } from "react";
import { useSafeAuth } from "./useSafeAuth";

import { shouldUseMock } from "@/api/mockHelpers";
import { DEFAULT_POLL_MS, useProgressPolling } from "./useProgressPolling";
import { useProgressSocket } from "./useProgressSocket";

export type LiveMode = "websocket" | "polling";

const SLOW_POLL_MS = 30000; // safety net while the socket is open

// The one hook pages use for live progress.
// The WebSocket is the doorbell: each pushed message fetches progress straight away.
// Polling always runs as the safety net: slow while the socket is open, normal otherwise.
// Changing `refreshKey` fetches again straight away (e.g. after a DEV ONLY action).
export function useLiveProgress(refreshKey = 0) {
  const wsBase = process.env.NEXT_PUBLIC_WS_URL;
  const { getToken, isSignedIn } = useSafeAuth();

  // Builds the socket URL with a fresh login token (called on every reconnect).
  const buildUrl = useCallback(async () => {
    const token = await getToken();
    return token ? `${wsBase}?token=${encodeURIComponent(token)}` : null;
  }, [getToken, wsBase]);

  // Same mock check as the data, so the socket and the data always agree.
  const socketEnabled = !shouldUseMock() && Boolean(wsBase) && Boolean(isSignedIn);

  // Both hooks are always called, in the same order (React's rule of hooks).
  const socket = useProgressSocket(socketEnabled ? buildUrl : null);
  const socketOpen = socket.status === "open";
  const polling = useProgressPolling(
    socketOpen ? SLOW_POLL_MS : DEFAULT_POLL_MS,
    socket.messageCount + refreshKey,
  );

  const mode: LiveMode = socketOpen ? "websocket" : "polling";
  return { ...polling, mode };
}
