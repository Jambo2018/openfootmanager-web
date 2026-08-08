import { beforeEach, describe, expect, it, vi } from "vitest";
import { invoke, isTauri } from "@tauri-apps/api/core";
import { httpRequest } from "../api/httpClient";
import { selectTeam, startNewGame, type NewGameInput } from "./newGameService";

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

const newGameInput: NewGameInput = {
  firstName: "Ada",
  lastName: "Lovelace",
  dob: "1980-01-01",
  nationality: "ENG",
  startupOptions: {
    startYear: 2026,
    startPhase: "seasonStart",
    historyDepthYears: 12,
  },
  packageIds: ["classic-world"],
};

describe("newGameService", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("uses same-origin endpoints for game creation and team selection", async () => {
    mockedIsTauri.mockReturnValue(false);
    mockedHttpRequest.mockResolvedValue({});

    await startNewGame(newGameInput);
    await selectTeam({
      teamId: "team-1",
      activeRegionIds: ["europe"],
      activeCompetitionIds: ["league-1"],
    });

    expect(mockedHttpRequest).toHaveBeenNthCalledWith(1, "/api/v1/games", {
      method: "POST",
      body: JSON.stringify(newGameInput),
    });
    expect(mockedHttpRequest).toHaveBeenNthCalledWith(2, "/api/v1/session/team", {
      method: "POST",
      body: JSON.stringify({
        teamId: "team-1",
        activeRegionIds: ["europe"],
        activeCompetitionIds: ["league-1"],
      }),
    });
    expect(mockedInvoke).not.toHaveBeenCalled();
  });

});
