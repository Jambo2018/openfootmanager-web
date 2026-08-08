import { beforeEach, describe, expect, it, vi } from "vitest";
import { invoke, isTauri } from "@tauri-apps/api/core";
import { httpRequest } from "../api/httpClient";
import {
  advanceToNextSeason,
  checkSeasonComplete,
  getSeasonAwards,
} from "./seasonService";

vi.mock("@tauri-apps/api/core", () => ({ invoke: vi.fn(), isTauri: vi.fn() }));
vi.mock("../api/httpClient", () => ({ httpRequest: vi.fn() }));

const mockedInvoke = vi.mocked(invoke);
const mockedIsTauri = vi.mocked(isTauri);
const mockedHttpRequest = vi.mocked(httpRequest);

describe("seasonService", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockedIsTauri.mockReturnValue(true);
  });

  it("uses same-origin season endpoints in a browser", async () => {
    mockedIsTauri.mockReturnValue(false);
    mockedHttpRequest
      .mockResolvedValueOnce(false)
      .mockResolvedValueOnce({ game: {}, summary: {} })
      .mockResolvedValueOnce({ golden_boot: [] });

    await checkSeasonComplete();
    await advanceToNextSeason();
    await getSeasonAwards();

    expect(mockedHttpRequest).toHaveBeenNthCalledWith(
      1,
      "/api/v1/session/season/complete",
    );
    expect(mockedHttpRequest).toHaveBeenNthCalledWith(
      2,
      "/api/v1/session/season/advance",
      { method: "POST" },
    );
    expect(mockedHttpRequest).toHaveBeenNthCalledWith(
      3,
      "/api/v1/session/season/awards",
    );
    expect(mockedInvoke).not.toHaveBeenCalled();
  });

});
