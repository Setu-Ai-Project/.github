import { afterEach, describe, expect, it, vi } from "vitest";
import { renderHook } from "@testing-library/react";

import { useProgressPolling } from "./useProgressPolling";
import { useProgressSocket } from "./useProgressSocket";
import { useLiveProgress } from "./useLiveProgress";

// A stable getToken, like Clerk's.
const getToken = vi.hoisted(() => vi.fn(async () => "test-token"));
vi.mock("@clerk/nextjs", () => ({ useAuth: () => ({ getToken, isSignedIn: true }) }));

vi.mock("./useProgressPolling", () => ({
  useProgressPolling: vi.fn(() => ({ data: null, error: null, loading: true })),
  DEFAULT_POLL_MS: 5000,
}));
vi.mock("./useProgressSocket", () => ({ useProgressSocket: vi.fn() }));

const pollingMock = vi.mocked(useProgressPolling);
const socketMock = vi.mocked(useProgressSocket);

// Real backend: API and WebSocket URLs set, mock mode off.
function setRealBackend() {
  vi.stubEnv("NEXT_PUBLIC_USE_MOCK", "");
  vi.stubEnv("NEXT_PUBLIC_API_URL", "http://test");
  vi.stubEnv("NEXT_PUBLIC_WS_URL", "ws://test/ws");
}

afterEach(() => {
  vi.unstubAllEnvs();
  vi.clearAllMocks();
});

describe("useLiveProgress", () => {
  it("keeps the socket off in mock mode and polls at the normal speed", () => {
    vi.stubEnv("NEXT_PUBLIC_USE_MOCK", "true");
    socketMock.mockReturnValue({ status: "off", messageCount: 0 });

    const { result } = renderHook(() => useLiveProgress());

    expect(socketMock).toHaveBeenLastCalledWith(null);
    expect(pollingMock).toHaveBeenLastCalledWith(5000, 0);
    expect(result.current.mode).toBe("polling");
  });

  it("polls slowly and refetches on each push while the socket is open", () => {
    setRealBackend();
    socketMock.mockReturnValue({ status: "open", messageCount: 3 });

    const { result } = renderHook(() => useLiveProgress());

    expect(socketMock).toHaveBeenLastCalledWith(expect.any(Function));
    expect(pollingMock).toHaveBeenLastCalledWith(30000, 3);
    expect(result.current.mode).toBe("websocket");
  });

  it("falls back to normal polling while the socket is closed", () => {
    setRealBackend();
    socketMock.mockReturnValue({ status: "closed", messageCount: 0 });

    const { result } = renderHook(() => useLiveProgress());

    expect(pollingMock).toHaveBeenLastCalledWith(5000, 0);
    expect(result.current.mode).toBe("polling");
  });
});
