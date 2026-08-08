import { beforeEach, describe, expect, it, vi } from "vitest";
import { invoke, isTauri } from "@tauri-apps/api/core";
import { httpRequest } from "../api/httpClient";
import { fetchCompetitionsView } from "./competitionsService";
import { fetchMessages } from "./inboxService";
import { fetchNewsFeed } from "./newsService";
import { fetchPlayersPage, type PlayersPageQuery } from "./playersService";
import { fetchSchedule } from "./scheduleService";
import { fetchTeamsDirectory } from "./teamsService";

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

const playersQuery: PlayersPageQuery = {
  search: null,
  position: null,
  team_id: null,
  status: "all",
  sort_key: "name",
  sort_asc: true,
  page: 1,
  page_size: 25,
};

describe("read slice services", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockedHttpRequest.mockResolvedValue({});
    mockedInvoke.mockResolvedValue({});
  });

  it("uses same-origin JSON APIs in a browser", async () => {
    mockedIsTauri.mockReturnValue(false);

    await fetchPlayersPage(playersQuery);
    await fetchTeamsDirectory({ search: null });
    await fetchSchedule({ competition_id: "league-1" });
    await fetchNewsFeed();
    await fetchMessages();
    await fetchCompetitionsView();

    expect(mockedHttpRequest).toHaveBeenNthCalledWith(1, "/api/v1/players/query", {
      method: "POST",
      body: JSON.stringify(playersQuery),
    });
    expect(mockedHttpRequest).toHaveBeenNthCalledWith(2, "/api/v1/teams/query", {
      method: "POST",
      body: JSON.stringify({ search: null }),
    });
    expect(mockedHttpRequest).toHaveBeenNthCalledWith(3, "/api/v1/schedule/query", {
      method: "POST",
      body: JSON.stringify({ competition_id: "league-1" }),
    });
    expect(mockedHttpRequest).toHaveBeenNthCalledWith(4, "/api/v1/news");
    expect(mockedHttpRequest).toHaveBeenNthCalledWith(5, "/api/v1/messages");
    expect(mockedHttpRequest).toHaveBeenNthCalledWith(6, "/api/v1/competitions");
    expect(mockedInvoke).not.toHaveBeenCalled();
  });

});
