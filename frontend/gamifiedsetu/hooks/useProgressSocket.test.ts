import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, renderHook } from "@testing-library/react";

import { useProgressSocket } from "./useProgressSocket";

// A tiny stand-in for the browser's WebSocket that the test controls by hand.
class FakeWebSocket {
  static instances: FakeWebSocket[] = [];

  url: string;
  onopen: (() => void) | null = null;
  onmessage: ((event: { data: unknown }) => void) | null = null;
  onclose: (() => void) | null = null;
  send = vi.fn();
  close = vi.fn();

  constructor(url: string) {
    this.url = url;
    FakeWebSocket.instances.push(this);
  }

  open() {
    act(() => this.onopen?.());
  }

  message(data: string) {
    act(() => this.onmessage?.({ data }));
  }

  drop() {
    act(() => this.onclose?.());
  }
}

const SOCKET_URL = "ws://test/ws?token=t";
// Created once per test (outside the hook), so it stays stable like a useCallback.
let buildUrl: () => Promise<string | null>;

// Moves the fake clock forward and lets the async connect() finish.
async function advance(ms = 0) {
  await act(async () => {
    await vi.advanceTimersByTimeAsync(ms);
  });
}

function latestSocket() {
  return FakeWebSocket.instances[FakeWebSocket.instances.length - 1];
}

beforeEach(() => {
  vi.useFakeTimers();
  FakeWebSocket.instances = [];
  vi.stubGlobal("WebSocket", FakeWebSocket);
  buildUrl = vi.fn(async () => SOCKET_URL);
});

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

describe("useProgressSocket", () => {
  it("stays off and opens nothing without a URL builder", async () => {
    const { result } = renderHook(() => useProgressSocket(null));
    await advance();

    expect(result.current.status).toBe("off");
    expect(FakeWebSocket.instances).toHaveLength(0);
  });

  it("connects to the built URL and reports when it's open", async () => {
    const { result } = renderHook(() => useProgressSocket(buildUrl));
    await advance();

    expect(FakeWebSocket.instances).toHaveLength(1);
    expect(latestSocket().url).toBe(SOCKET_URL);

    latestSocket().open();
    expect(result.current.status).toBe("open");
  });

  it("counts pushed messages but ignores the keep-alive pong", async () => {
    const { result } = renderHook(() => useProgressSocket(buildUrl));
    await advance();
    latestSocket().open();

    latestSocket().message('{"type":"level_up"}');
    expect(result.current.messageCount).toBe(1);

    latestSocket().message("pong");
    expect(result.current.messageCount).toBe(1);
  });

  it("reconnects after a drop, waiting longer each time", async () => {
    const { result } = renderHook(() => useProgressSocket(buildUrl));
    await advance();

    latestSocket().drop();
    expect(result.current.status).toBe("closed");

    await advance(999);
    expect(FakeWebSocket.instances).toHaveLength(1);
    await advance(1);
    expect(FakeWebSocket.instances).toHaveLength(2);

    latestSocket().drop();
    await advance(1999);
    expect(FakeWebSocket.instances).toHaveLength(2);
    await advance(1);
    expect(FakeWebSocket.instances).toHaveLength(3);
  });

  it("retries if getting the URL fails, instead of giving up", async () => {
    vi.mocked(buildUrl).mockRejectedValueOnce(new Error("token failed"));
    const { result } = renderHook(() => useProgressSocket(buildUrl));
    await advance();

    expect(result.current.status).toBe("closed");
    expect(FakeWebSocket.instances).toHaveLength(0);

    await advance(1000);
    expect(FakeWebSocket.instances).toHaveLength(1);
  });

  it("closes the socket when the page goes away and never reconnects", async () => {
    const { unmount } = renderHook(() => useProgressSocket(buildUrl));
    await advance();
    const socket = latestSocket();

    unmount();
    expect(socket.close).toHaveBeenCalled();

    socket.drop();
    await advance(60000);
    expect(FakeWebSocket.instances).toHaveLength(1);
  });

  it("sends a keep-alive ping every 25 seconds", async () => {
    renderHook(() => useProgressSocket(buildUrl));
    await advance();
    latestSocket().open();

    await advance(25000);

    expect(latestSocket().send).toHaveBeenCalledWith("ping");
  });
});
