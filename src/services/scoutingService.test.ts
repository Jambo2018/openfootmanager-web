import { beforeEach, describe, expect, it, vi } from "vitest";
import { invoke, isTauri } from "@tauri-apps/api/core";
import { httpRequest } from "../api/httpClient";

import {
  cancelYouthScouting,
  reassignYouthScouting,
  sendScout,
  startYouthScouting,
} from "./scoutingService";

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

describe("scoutingService", () => {
  beforeEach(() => {
    mockedInvoke.mockReset();
    mockedHttpRequest.mockReset();
    mockedIsTauri.mockReturnValue(true);
  });

  it("uses same-origin scouting endpoints in a browser", async () => {
    mockedIsTauri.mockReturnValue(false);
    mockedHttpRequest.mockResolvedValue({ manager: { id: "manager-1" } });

    await sendScout("scout-1", "player-1");
    await startYouthScouting({
      scoutId: "scout-2",
      region: "Domestic",
      objective: "Balanced",
      targetPosition: "Defender",
    });
    await cancelYouthScouting("assignment / 1");
    await reassignYouthScouting("assignment / 1", "scout-3");

    expect(mockedHttpRequest).toHaveBeenNthCalledWith(
      1,
      "/api/v1/scouting/player-assignments",
      {
        method: "POST",
        body: JSON.stringify({ scoutId: "scout-1", playerId: "player-1" }),
      },
    );
    expect(mockedHttpRequest).toHaveBeenNthCalledWith(
      2,
      "/api/v1/scouting/youth-assignments",
      {
        method: "POST",
        body: JSON.stringify({
          scoutId: "scout-2",
          region: "Domestic",
          objective: "Balanced",
          targetPosition: "Defender",
        }),
      },
    );
    expect(mockedHttpRequest).toHaveBeenNthCalledWith(
      3,
      "/api/v1/scouting/youth-assignments/assignment%20%2F%201",
      { method: "DELETE" },
    );
    expect(mockedHttpRequest).toHaveBeenNthCalledWith(
      4,
      "/api/v1/scouting/youth-assignments/assignment%20%2F%201/scout",
      { method: "PUT", body: JSON.stringify({ scoutId: "scout-3" }) },
    );
    expect(mockedInvoke).not.toHaveBeenCalled();
  });

});
