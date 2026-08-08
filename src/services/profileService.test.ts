import { beforeEach, describe, expect, it, vi } from "vitest";
import { invoke, isTauri } from "@tauri-apps/api/core";
import { httpRequest } from "../api/httpClient";
import {
  deleteManagerProfile,
  getManagerProfiles,
  saveManagerProfile,
  touchManagerProfile,
  updateManagerProfile,
} from "./profileService";

vi.mock("@tauri-apps/api/core", () => ({ invoke: vi.fn(), isTauri: vi.fn() }));
vi.mock("../api/httpClient", () => ({ httpRequest: vi.fn() }));
const mockedInvoke = vi.mocked(invoke);
const mockedIsTauri = vi.mocked(isTauri);
const mockedHttpRequest = vi.mocked(httpRequest);
const input = { firstName: "Ada", lastName: "Lovelace", dob: "1980-01-01", nationality: "England" };

describe("profileService", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockedIsTauri.mockReturnValue(true);
  });

  it("uses same-origin profile endpoints in a browser", async () => {
    mockedIsTauri.mockReturnValue(false);
    mockedHttpRequest.mockResolvedValue([]);
    await getManagerProfiles();
    await saveManagerProfile(input);
    await updateManagerProfile("profile / 1", input);
    await touchManagerProfile("profile / 1");
    await deleteManagerProfile("profile / 1");

    expect(mockedHttpRequest).toHaveBeenNthCalledWith(1, "/api/v1/manager-profiles");
    expect(mockedHttpRequest).toHaveBeenNthCalledWith(2, "/api/v1/manager-profiles", {
      method: "POST", body: JSON.stringify(input),
    });
    expect(mockedHttpRequest).toHaveBeenNthCalledWith(
      3, "/api/v1/manager-profiles/profile%20%2F%201",
      { method: "PUT", body: JSON.stringify(input) },
    );
    expect(mockedHttpRequest).toHaveBeenNthCalledWith(
      4, "/api/v1/manager-profiles/profile%20%2F%201/touch", { method: "POST" },
    );
    expect(mockedHttpRequest).toHaveBeenNthCalledWith(
      5, "/api/v1/manager-profiles/profile%20%2F%201", { method: "DELETE" },
    );
    expect(mockedInvoke).not.toHaveBeenCalled();
  });
});
