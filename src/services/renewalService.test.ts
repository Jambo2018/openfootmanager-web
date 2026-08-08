import { beforeEach, describe, expect, it, vi } from "vitest";
import { invoke, isTauri } from "@tauri-apps/api/core";

import { httpRequest } from "../api/httpClient";
import {
  delegateRenewals,
  previewRenewalFinancialImpact,
  proposeRenewal,
} from "./renewalService";

vi.mock("@tauri-apps/api/core", () => ({ invoke: vi.fn(), isTauri: vi.fn() }));
vi.mock("../api/httpClient", () => ({ httpRequest: vi.fn() }));

const mockedInvoke = vi.mocked(invoke);
const mockedIsTauri = vi.mocked(isTauri);
const mockedHttpRequest = vi.mocked(httpRequest);

describe("renewalService", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockedHttpRequest.mockResolvedValue({});
    mockedInvoke.mockResolvedValue({});
  });

  it("uses same-origin renewal endpoints in a browser", async () => {
    mockedIsTauri.mockReturnValue(false);

    await previewRenewalFinancialImpact("player/1", 15_000);
    await proposeRenewal("player/1", 15_000, 3);
    await delegateRenewals(["player/1"], 35, 3);

    expect(mockedHttpRequest).toHaveBeenNthCalledWith(
      1,
      "/api/v1/players/player%2F1/contract/renewal/preview",
      { method: "POST", body: JSON.stringify({ weeklyWage: 15_000 }) },
    );
    expect(mockedHttpRequest).toHaveBeenNthCalledWith(
      2,
      "/api/v1/players/player%2F1/contract/renewal",
      { method: "POST", body: JSON.stringify({ weeklyWage: 15_000, contractYears: 3 }) },
    );
    expect(mockedHttpRequest).toHaveBeenNthCalledWith(
      3,
      "/api/v1/session/contracts/delegate",
      {
        method: "POST",
        body: JSON.stringify({
          playerIds: ["player/1"],
          maxWageIncreasePct: 35,
          maxContractYears: 3,
        }),
      },
    );
    expect(mockedInvoke).not.toHaveBeenCalled();
  });

});
