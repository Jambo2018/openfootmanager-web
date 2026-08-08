import { beforeEach, describe, expect, it, vi } from "vitest";
import { invoke, isTauri } from "@tauri-apps/api/core";
import { httpRequest } from "../api/httpClient";
import { getSessionState } from "./sessionService";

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

describe("sessionService", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("uses the compact same-origin session endpoint in a browser", async () => {
    mockedIsTauri.mockReturnValue(false);
    const response = { manager: { id: "manager-1" }, team: null };
    mockedHttpRequest.mockResolvedValueOnce(response);

    await expect(getSessionState()).resolves.toBe(response);
    expect(mockedHttpRequest).toHaveBeenCalledWith("/api/v1/session/summary");
    expect(mockedInvoke).not.toHaveBeenCalled();
  });

});
