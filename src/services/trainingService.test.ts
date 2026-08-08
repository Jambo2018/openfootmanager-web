import { beforeEach, describe, expect, it, vi } from "vitest";
import { invoke, isTauri } from "@tauri-apps/api/core";
import { httpRequest } from "../api/httpClient";

import {
  setPlayerTrainingFocus,
  setTraining,
  setTrainingGroups,
  setTrainingSchedule,
} from "./trainingService";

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

describe("trainingService", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockedIsTauri.mockReturnValue(true);
  });

  it("uses same-origin training endpoints in a browser", async () => {
    const groups = [
      {
        id: "grp-1",
        name: "Attack",
        focus: "Attacking",
        player_ids: ["player-1"],
      },
    ];
    mockedIsTauri.mockReturnValue(false);
    mockedHttpRequest.mockResolvedValue({});

    await setTraining("Technical", "High");
    await setTrainingSchedule("Light");
    await setTrainingGroups(groups);
    await setPlayerTrainingFocus("player/1", "Recovery");

    expect(mockedHttpRequest).toHaveBeenNthCalledWith(
      1,
      "/api/v1/session/training",
      {
        method: "PATCH",
        body: JSON.stringify({ focus: "Technical", intensity: "High" }),
      },
    );
    expect(mockedHttpRequest).toHaveBeenNthCalledWith(
      2,
      "/api/v1/session/training/schedule",
      { method: "PATCH", body: JSON.stringify({ schedule: "Light" }) },
    );
    expect(mockedHttpRequest).toHaveBeenNthCalledWith(
      3,
      "/api/v1/session/training/groups",
      { method: "PUT", body: JSON.stringify({ groups }) },
    );
    expect(mockedHttpRequest).toHaveBeenNthCalledWith(
      4,
      "/api/v1/players/player%2F1/training-focus",
      { method: "PATCH", body: JSON.stringify({ focus: "Recovery" }) },
    );
    expect(mockedInvoke).not.toHaveBeenCalled();
  });

});
