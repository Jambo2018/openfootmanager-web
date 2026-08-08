import { beforeEach, describe, expect, it, vi } from "vitest";
import { invoke, isTauri } from "@tauri-apps/api/core";
import { httpRequest } from "../api/httpClient";
import { listWorldDatabases } from "./worldService";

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

describe("worldService", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("uses the same-origin world catalog in a browser", async () => {
    mockedIsTauri.mockReturnValue(false);
    mockedHttpRequest.mockResolvedValue([{ id: "random" }]);

    await listWorldDatabases();

    expect(mockedHttpRequest).toHaveBeenCalledWith("/api/v1/worlds");
    expect(mockedInvoke).not.toHaveBeenCalled();
  });

});
