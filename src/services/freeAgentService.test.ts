import { beforeEach, describe, expect, it, vi } from "vitest";
import { invoke, isTauri } from "@tauri-apps/api/core";
import { httpRequest } from "../api/httpClient";

import {
  offerFreeAgentContract,
  previewFreeAgentContractImpact,
} from "./freeAgentService";

vi.mock("@tauri-apps/api/core", () => ({
  invoke: vi.fn(),
  isTauri: vi.fn(),
}));
vi.mock("../api/httpClient", () => ({ httpRequest: vi.fn() }));

const mockedInvoke = vi.mocked(invoke);
const mockedIsTauri = vi.mocked(isTauri);
const mockedHttpRequest = vi.mocked(httpRequest);

describe("freeAgentService", () => {
  beforeEach(() => {
    mockedInvoke.mockReset();
    mockedIsTauri.mockReturnValue(true);
    mockedHttpRequest.mockReset();
  });

  it("uses same-origin free-agent contract endpoints in a browser", async () => {
    mockedIsTauri.mockReturnValue(false);
    mockedHttpRequest.mockResolvedValue({});

    await offerFreeAgentContract("player/1", 4000, 3);
    await previewFreeAgentContractImpact("player/1", 4000);

    expect(mockedHttpRequest).toHaveBeenNthCalledWith(
      1,
      "/api/v1/free-agents/player%2F1/contract",
      { method: "POST", body: JSON.stringify({ weeklyWage: 4000, contractYears: 3 }) },
    );
    expect(mockedHttpRequest).toHaveBeenNthCalledWith(
      2,
      "/api/v1/free-agents/player%2F1/contract/preview",
      { method: "POST", body: JSON.stringify({ weeklyWage: 4000 }) },
    );
    expect(mockedInvoke).not.toHaveBeenCalled();
  });
});
