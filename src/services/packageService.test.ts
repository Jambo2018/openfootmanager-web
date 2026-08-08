import { beforeEach, describe, expect, it, vi } from "vitest";
import { invoke, isTauri } from "@tauri-apps/api/core";
import { httpRequest } from "../api/httpClient";
import {
  checkPackageStack,
  installPackage,
  listInstalledPackages,
  uninstallPackage,
} from "./packageService";

vi.mock("@tauri-apps/api/core", () => ({ invoke: vi.fn(), isTauri: vi.fn() }));
vi.mock("../api/httpClient", () => ({ httpRequest: vi.fn() }));
const mockedInvoke = vi.mocked(invoke);
const mockedIsTauri = vi.mocked(isTauri);
const mockedHttpRequest = vi.mocked(httpRequest);

describe("packageService", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockedIsTauri.mockReturnValue(true);
  });

  it("uses same-origin package endpoints in a browser", async () => {
    mockedIsTauri.mockReturnValue(false);
    mockedHttpRequest.mockResolvedValue([]);
    const file = new File(["archive"], "world.ofm");

    await listInstalledPackages();
    await installPackage(file);
    await checkPackageStack(["base"]);
    await uninstallPackage("base / one");

    expect(mockedHttpRequest).toHaveBeenNthCalledWith(1, "/api/v1/packages");
    expect(mockedHttpRequest.mock.calls[1]?.[0]).toBe("/api/v1/packages");
    expect(mockedHttpRequest.mock.calls[1]?.[1]?.method).toBe("POST");
    expect(mockedHttpRequest.mock.calls[1]?.[1]?.body).toBeInstanceOf(FormData);
    expect(mockedHttpRequest).toHaveBeenNthCalledWith(3, "/api/v1/packages/stack/check", {
      method: "POST",
      body: JSON.stringify({ packageIds: ["base"] }),
    });
    expect(mockedHttpRequest).toHaveBeenNthCalledWith(4, "/api/v1/packages/base%20%2F%20one", {
      method: "DELETE",
    });
    expect(mockedInvoke).not.toHaveBeenCalled();
  });
});
