import { beforeEach, describe, expect, it, vi } from "vitest";
import { invoke, isTauri } from "@tauri-apps/api/core";

import { httpRequest } from "../api/httpClient";
import {
  applyLiveMatchCommand,
  finishLiveMatch,
  getLiveMatchSnapshot,
  startLiveMatch,
  stepLiveMatch,
} from "./liveMatchService";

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

describe("liveMatchService", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockedIsTauri.mockReturnValue(false);
    mockedHttpRequest.mockResolvedValue({});
  });

  it("uses the same-origin live-match lifecycle endpoints in a browser", async () => {
    const startRequest = {
      fixtureIndex: 3,
      mode: "live",
      allowsExtraTime: true,
      homeTeamId: "home-1",
      awayTeamId: "away-1",
    };
    const command = {
      ChangeFormation: { side: "Home", formation: "4-3-3" },
    };

    await startLiveMatch(startRequest);
    await getLiveMatchSnapshot();
    await applyLiveMatchCommand(command);
    await stepLiveMatch(2);
    await finishLiveMatch();

    expect(mockedHttpRequest).toHaveBeenNthCalledWith(
      1,
      "/api/v1/matches/live",
      { method: "POST", body: JSON.stringify(startRequest) },
    );
    expect(mockedHttpRequest).toHaveBeenNthCalledWith(
      2,
      "/api/v1/matches/live",
    );
    expect(mockedHttpRequest).toHaveBeenNthCalledWith(
      3,
      "/api/v1/matches/live/commands",
      { method: "POST", body: JSON.stringify({ command }) },
    );
    expect(mockedHttpRequest).toHaveBeenNthCalledWith(
      4,
      "/api/v1/matches/live/step",
      { method: "POST", body: JSON.stringify({ minutes: 2 }) },
    );
    expect(mockedHttpRequest).toHaveBeenNthCalledWith(
      5,
      "/api/v1/matches/live/finish",
      { method: "POST" },
    );
    expect(mockedInvoke).not.toHaveBeenCalled();
  });

});
