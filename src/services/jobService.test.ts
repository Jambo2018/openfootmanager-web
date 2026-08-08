import { beforeEach, describe, expect, it, vi } from "vitest";
import { invoke, isTauri } from "@tauri-apps/api/core";
import { httpRequest } from "../api/httpClient";
import { applyForJob, getAvailableJobs } from "./jobService";

vi.mock("@tauri-apps/api/core", () => ({ invoke: vi.fn(), isTauri: vi.fn() }));
vi.mock("../api/httpClient", () => ({ httpRequest: vi.fn() }));

const mockedInvoke = vi.mocked(invoke);
const mockedIsTauri = vi.mocked(isTauri);
const mockedHttpRequest = vi.mocked(httpRequest);

describe("jobService", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockedIsTauri.mockReturnValue(true);
  });

  it("uses same-origin job endpoints in a browser", async () => {
    mockedIsTauri.mockReturnValue(false);
    mockedHttpRequest.mockResolvedValueOnce([]).mockResolvedValueOnce({ result: "hired" });

    await getAvailableJobs();
    await applyForJob("team / 1");

    expect(mockedHttpRequest).toHaveBeenNthCalledWith(1, "/api/v1/jobs");
    expect(mockedHttpRequest).toHaveBeenNthCalledWith(
      2,
      "/api/v1/jobs/team%20%2F%201/applications",
      { method: "POST" },
    );
    expect(mockedInvoke).not.toHaveBeenCalled();
  });

});
