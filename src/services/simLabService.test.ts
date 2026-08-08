import { beforeEach, describe, expect, it, vi } from "vitest";
import { invoke, isTauri } from "@tauri-apps/api/core";
import { httpRequest } from "../api/httpClient";
import { runSimBatch, type SimBatchConfig } from "./simLabService";

vi.mock("@tauri-apps/api/core", () => ({ invoke: vi.fn(), isTauri: vi.fn() }));
vi.mock("../api/httpClient", () => ({ httpRequest: vi.fn() }));

const mockedInvoke = vi.mocked(invoke);
const mockedIsTauri = vi.mocked(isTauri);
const mockedHttpRequest = vi.mocked(httpRequest);
const config = {
  games: 2, seed: 42, home_style: "balanced", away_style: "balanced",
  home_formation: "4-4-2", away_formation: "4-4-2", home_rating: 70,
  away_rating: 70, home_advantage: null, shot_accuracy_base: null,
  goal_conversion_base: null, foul_probability: null,
  yellow_card_probability: null, red_card_probability: null,
  penalty_probability: null, injury_probability: null,
} satisfies SimBatchConfig;

describe("simLabService", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockedIsTauri.mockReturnValue(true);
  });

  it("uses the same-origin simulation endpoint in a browser", async () => {
    mockedIsTauri.mockReturnValue(false);
    mockedHttpRequest.mockResolvedValue({ games: 2 });

    await runSimBatch(config);

    expect(mockedHttpRequest).toHaveBeenCalledWith("/api/v1/simulations/batch", {
      method: "POST",
      body: JSON.stringify(config),
    });
    expect(mockedInvoke).not.toHaveBeenCalled();
  });

});
