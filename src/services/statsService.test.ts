import { beforeEach, describe, expect, it, vi } from "vitest";
import { invoke, isTauri } from "@tauri-apps/api/core";
import { httpRequest } from "../api/httpClient";
import {
  fetchPlayerMatchHistory,
  fetchPlayerStatsOverview,
  fetchTeamMatchHistory,
  fetchTeamStatsOverview,
} from "./statsService";

vi.mock("@tauri-apps/api/core", () => ({ invoke: vi.fn(), isTauri: vi.fn() }));
vi.mock("../api/httpClient", () => ({ httpRequest: vi.fn() }));

const mockedInvoke = vi.mocked(invoke);
const mockedIsTauri = vi.mocked(isTauri);
const mockedHttpRequest = vi.mocked(httpRequest);

describe("statsService", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockedIsTauri.mockReturnValue(true);
  });

  it("uses same-origin statistics endpoints in a browser", async () => {
    mockedIsTauri.mockReturnValue(false);
    mockedHttpRequest
      .mockResolvedValueOnce({ percentileEligible: false, metrics: {} })
      .mockResolvedValueOnce([])
      .mockResolvedValueOnce(null)
      .mockResolvedValueOnce([]);

    await fetchPlayerStatsOverview("player / 1");
    await fetchPlayerMatchHistory("player / 1", 7);
    await fetchTeamStatsOverview("team / 1");
    await fetchTeamMatchHistory("team / 1", 3);

    expect(mockedHttpRequest).toHaveBeenNthCalledWith(
      1,
      "/api/v1/players/player%20%2F%201/stats",
    );
    expect(mockedHttpRequest).toHaveBeenNthCalledWith(
      2,
      "/api/v1/players/player%20%2F%201/matches?limit=7",
    );
    expect(mockedHttpRequest).toHaveBeenNthCalledWith(
      3,
      "/api/v1/teams/team%20%2F%201/stats",
    );
    expect(mockedHttpRequest).toHaveBeenNthCalledWith(
      4,
      "/api/v1/teams/team%20%2F%201/matches?limit=3",
    );
    expect(mockedInvoke).not.toHaveBeenCalled();
  });

});
