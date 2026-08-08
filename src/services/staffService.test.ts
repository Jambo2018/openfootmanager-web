import { beforeEach, describe, expect, it, vi } from "vitest";
import { invoke, isTauri } from "@tauri-apps/api/core";
import { httpRequest } from "../api/httpClient";

import { getStaff, hireStaff, releaseStaff } from "./staffService";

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

describe("staffService", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("uses the same-origin staff endpoint in a browser", async () => {
    mockedIsTauri.mockReturnValue(false);
    mockedHttpRequest.mockResolvedValueOnce({ team_staff: [], available_staff: [] });

    await getStaff("team one");

    expect(mockedHttpRequest).toHaveBeenCalledWith(
      "/api/v1/teams/team%20one/staff",
    );
    expect(mockedInvoke).not.toHaveBeenCalled();
  });

  it("uses same-origin staff mutations in a browser", async () => {
    const response = { manager: { id: "manager-1" } };
    mockedIsTauri.mockReturnValue(false);
    mockedHttpRequest.mockResolvedValue(response);

    await expect(hireStaff("staff-1")).resolves.toBe(response);
    await expect(releaseStaff("staff/2")).resolves.toBe(response);
    expect(mockedHttpRequest).toHaveBeenNthCalledWith(
      1,
      "/api/v1/staff/staff-1/hire",
      { method: "POST" },
    );
    expect(mockedHttpRequest).toHaveBeenNthCalledWith(
      2,
      "/api/v1/staff/staff%2F2",
      { method: "DELETE" },
    );
    expect(mockedInvoke).not.toHaveBeenCalled();
  });

});
