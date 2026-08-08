import { beforeEach, describe, expect, it, vi } from "vitest";
import { invoke, isTauri } from "@tauri-apps/api/core";
import { httpRequest } from "../api/httpClient";
import { getNations, resetNationsCache } from "./nationsService";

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

describe("nationsService", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    resetNationsCache();
  });

  it("uses the same-origin nation catalog in a browser and caches it", async () => {
    const nations = [{ code: "ENG", name: "England", region: "europe" }];
    mockedIsTauri.mockReturnValue(false);
    mockedHttpRequest.mockResolvedValue(nations);

    await expect(getNations()).resolves.toBe(nations);
    await expect(getNations()).resolves.toBe(nations);

    expect(mockedHttpRequest).toHaveBeenCalledTimes(1);
    expect(mockedHttpRequest).toHaveBeenCalledWith("/api/v1/nations");
    expect(mockedInvoke).not.toHaveBeenCalled();
  });

});
