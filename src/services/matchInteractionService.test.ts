import { beforeEach, describe, expect, it, vi } from "vitest";
import { invoke, isTauri } from "@tauri-apps/api/core";
import { httpRequest } from "../api/httpClient";
import { applyTeamTalk, submitPressConference } from "./matchInteractionService";

vi.mock("@tauri-apps/api/core", () => ({ invoke: vi.fn(), isTauri: vi.fn() }));
vi.mock("../api/httpClient", () => ({ httpRequest: vi.fn() }));

const mockedInvoke = vi.mocked(invoke);
const mockedIsTauri = vi.mocked(isTauri);
const mockedHttpRequest = vi.mocked(httpRequest);

const pressRequest = {
  answers: [],
  homeTeam: "Home",
  awayTeam: "Away",
  homeScore: 1,
  awayScore: 0,
  userTeamName: "Home",
  userTeamId: "team-1",
  prerenderedBody: null,
  prerenderedHeadline: null,
};

describe("matchInteractionService", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockedIsTauri.mockReturnValue(true);
  });

  it("uses same-origin match interaction endpoints in a browser", async () => {
    mockedIsTauri.mockReturnValue(false);
    mockedHttpRequest.mockResolvedValueOnce([]).mockResolvedValueOnce({ game: {} });

    await applyTeamTalk("calm", "drawing");
    await submitPressConference(pressRequest);

    expect(mockedHttpRequest).toHaveBeenNthCalledWith(
      1,
      "/api/v1/session/team-talk",
      { method: "POST", body: JSON.stringify({ tone: "calm", context: "drawing" }) },
    );
    expect(mockedHttpRequest).toHaveBeenNthCalledWith(
      2,
      "/api/v1/session/press-conference",
      { method: "POST", body: JSON.stringify(pressRequest) },
    );
    expect(mockedInvoke).not.toHaveBeenCalled();
  });

});
