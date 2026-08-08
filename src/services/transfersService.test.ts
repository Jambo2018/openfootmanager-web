import { beforeEach, describe, expect, it, vi } from "vitest";
import { invoke, isTauri } from "@tauri-apps/api/core";
import { httpRequest } from "../api/httpClient";

import {
  counterLoanOffer,
  counterOffer,
  exerciseLoanBuyOption,
  makeLoanOffer,
  makeTransferBid,
  previewTransferBidFinancialImpact,
  respondToLoanOffer,
  respondToOffer,
  toggleLoanList,
  toggleTransferList,
} from "./transfersService";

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

describe("transfersService", () => {
  beforeEach(() => {
    mockedInvoke.mockReset();
    mockedHttpRequest.mockReset();
    mockedIsTauri.mockReturnValue(true);
  });

  it("uses same-origin transfer endpoints in a browser", async () => {
    mockedIsTauri.mockReturnValue(false);
    mockedHttpRequest.mockResolvedValue({ manager: { id: "manager-1" } });

    await makeTransferBid("player / 1", 1500000);
    await makeLoanOffer("player / 1", "2027-01-01", 75, 1200000);
    await exerciseLoanBuyOption("player / 1");
    await respondToOffer("player / 1", "offer / 1", true);
    await respondToLoanOffer("player / 1", "loan / 1", false);
    await counterLoanOffer("player / 1", "loan / 1", "2027-02-01", 85);
    await counterOffer("player / 1", "offer / 1", 1800000);
    await previewTransferBidFinancialImpact("player / 1", 1250000);
    await toggleTransferList("player / 1");
    await toggleLoanList("player / 1");

    const player = "player%20%2F%201";
    const offer = "offer%20%2F%201";
    const loan = "loan%20%2F%201";
    expect(mockedHttpRequest).toHaveBeenNthCalledWith(
      1,
      `/api/v1/players/${player}/transfer-bids`,
      { method: "POST", body: JSON.stringify({ fee: 1500000 }) },
    );
    expect(mockedHttpRequest).toHaveBeenNthCalledWith(
      4,
      `/api/v1/players/${player}/transfer-offers/${offer}/response`,
      { method: "POST", body: JSON.stringify({ accept: true }) },
    );
    expect(mockedHttpRequest).toHaveBeenNthCalledWith(
      6,
      `/api/v1/players/${player}/loan-offers/${loan}/counter`,
      {
        method: "POST",
        body: JSON.stringify({
          endDate: "2027-02-01",
          wageContributionPct: 85,
          buyOptionFee: null,
        }),
      },
    );
    expect(mockedHttpRequest).toHaveBeenNthCalledWith(
      9,
      `/api/v1/players/${player}/transfer-list`,
      { method: "PATCH" },
    );
    expect(mockedHttpRequest).toHaveBeenNthCalledWith(
      10,
      `/api/v1/players/${player}/loan-list`,
      { method: "PATCH" },
    );
    expect(mockedInvoke).not.toHaveBeenCalled();
  });

});
