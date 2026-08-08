import { beforeEach, describe, expect, it, vi } from "vitest";
import { invoke, isTauri } from "@tauri-apps/api/core";
import { httpRequest } from "../api/httpClient";

import {
  advanceOneDay,
  advanceRawTime,
  advanceTimeWithMode,
  advanceToNextEvent,
  checkBlockingActions,
  skipToMatchDay,
} from "./advanceTimeService";

vi.mock("@tauri-apps/api/core", () => ({
  invoke: vi.fn(),
  isTauri: vi.fn(),
}));

vi.mock("../api/httpClient", () => ({
  httpRequest: vi.fn(),
}));

const mockedInvoke = vi.mocked(invoke);
const mockedIsTauri = vi.mocked(isTauri);
const mockedHttpRequest = vi.mocked(httpRequest);

describe("advanceTimeService", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockedIsTauri.mockReturnValue(true);
  });

  it("uses same-origin advance and blocker endpoints in a browser", async () => {
    mockedIsTauri.mockReturnValue(false);
    mockedHttpRequest
      .mockResolvedValueOnce({ action: "advanced" })
      .mockResolvedValueOnce([])
      .mockResolvedValueOnce({ action: "advanced", date: "2026-08-08" })
      .mockResolvedValueOnce({ action: "advanced", days_skipped: 3 })
      .mockResolvedValueOnce({ clock: { current_date: "2026-08-08" } })
      .mockResolvedValueOnce({ action: "advanced", days_skipped: 2 });

    await advanceTimeWithMode("instant");
    await checkBlockingActions("browser");
    await advanceOneDay();
    await skipToMatchDay();
    await advanceRawTime();
    await advanceToNextEvent();

    expect(mockedHttpRequest).toHaveBeenNthCalledWith(
      1,
      "/api/v1/session/advance",
      { method: "POST", body: JSON.stringify({ mode: "instant" }) },
    );
    expect(mockedHttpRequest).toHaveBeenNthCalledWith(
      2,
      "/api/v1/session/blockers",
    );
    expect(mockedHttpRequest).toHaveBeenNthCalledWith(
      3,
      "/api/v1/session/advance/day",
      { method: "POST" },
    );
    expect(mockedHttpRequest).toHaveBeenNthCalledWith(
      4,
      "/api/v1/session/advance/to-match",
      { method: "POST" },
    );
    expect(mockedHttpRequest).toHaveBeenNthCalledWith(
      5,
      "/api/v1/session/advance/raw",
      { method: "POST" },
    );
    expect(mockedHttpRequest).toHaveBeenNthCalledWith(
      6,
      "/api/v1/session/advance/to-event",
      { method: "POST" },
    );
    expect(mockedInvoke).not.toHaveBeenCalled();
  });

  it("returns blocker data when the blocker command succeeds", async () => {
    const blockers = [
      {
        id: "urgent_messages",
        severity: "info",
        text: "1 urgent unread message(s)",
        tab: "Inbox",
      },
    ];
    mockedHttpRequest.mockResolvedValueOnce(blockers);

    await expect(checkBlockingActions("test")).resolves.toEqual(blockers);
    expect(mockedHttpRequest).toHaveBeenCalledWith("/api/v1/session/blockers");
  });

  it("falls back to an empty blocker list when the blocker command fails", async () => {
    const consoleWarnSpy = vi
      .spyOn(console, "warn")
      .mockImplementation(() => { });
    mockedHttpRequest.mockRejectedValueOnce(new Error("boom"));

    try {
      await expect(checkBlockingActions("test")).resolves.toEqual([]);
    } finally {
      consoleWarnSpy.mockRestore();
    }
  });

});
