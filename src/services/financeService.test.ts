import { beforeEach, describe, expect, it, vi } from "vitest";
import { invoke, isTauri } from "@tauri-apps/api/core";

import { httpRequest } from "../api/httpClient";
import {
  getFinanceSnapshot,
  requestBoardSupport,
  requestMarketingCampaign,
  requestSponsorPitch,
  upgradeFacility,
} from "./financeService";

vi.mock("@tauri-apps/api/core", () => ({ invoke: vi.fn(), isTauri: vi.fn() }));
vi.mock("../api/httpClient", () => ({ httpRequest: vi.fn() }));

const mockedInvoke = vi.mocked(invoke);
const mockedIsTauri = vi.mocked(isTauri);
const mockedHttpRequest = vi.mocked(httpRequest);

const backendSnapshot = {
  snapshot: {
    annual_wage_bill: 52_000,
    weekly_wage_spend: 1_000,
    weekly_wage_budget: 2_000,
    weekly_recurring_income: 100,
    weekly_sponsor_income: 50,
    projected_weekly_net: -850,
    cash_runway_weeks: 12,
    wage_budget_usage_percent: 50,
    currently_in_debt: false,
    currently_over_budget: false,
    wage_budget_status: "stable",
    runway_status: "watch",
    overall_status: "watch",
    marketing_campaign_cooldown_days_remaining: 0,
  },
  previews: {},
};

describe("financeService", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockedHttpRequest.mockResolvedValue(backendSnapshot);
    mockedInvoke.mockResolvedValue(backendSnapshot);
  });

  it("uses same-origin finance endpoints in a browser", async () => {
    mockedIsTauri.mockReturnValue(false);

    await getFinanceSnapshot("team/1");
    await upgradeFacility("Medical");
    await requestBoardSupport();
    await requestSponsorPitch();
    await requestMarketingCampaign();

    expect(mockedHttpRequest).toHaveBeenNthCalledWith(
      1,
      "/api/v1/teams/team%2F1/finance",
    );
    expect(mockedHttpRequest).toHaveBeenNthCalledWith(
      2,
      "/api/v1/session/facilities/Medical/upgrade",
      { method: "POST" },
    );
    expect(mockedHttpRequest).toHaveBeenNthCalledWith(
      3,
      "/api/v1/session/finance/board-support",
      { method: "POST" },
    );
    expect(mockedHttpRequest).toHaveBeenNthCalledWith(
      4,
      "/api/v1/session/finance/sponsor-pitch",
      { method: "POST" },
    );
    expect(mockedHttpRequest).toHaveBeenNthCalledWith(
      5,
      "/api/v1/session/finance/marketing-campaign",
      { method: "POST" },
    );
    expect(mockedInvoke).not.toHaveBeenCalled();
  });

});
