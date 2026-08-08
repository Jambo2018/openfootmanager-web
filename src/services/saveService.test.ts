import { beforeEach, describe, expect, it, vi } from "vitest";
import { invoke, isTauri } from "@tauri-apps/api/core";
import { httpRequest } from "../api/httpClient";
import {
  clearAllSaves,
  deleteSave,
  exitToMenu,
  getActiveGame,
  getActiveSaveId,
  listSaves,
  loadSave,
  saveActiveGame,
} from "./saveService";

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

describe("saveService", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("uses same-origin HTTP endpoints in a browser", async () => {
    mockedIsTauri.mockReturnValue(false);
    mockedHttpRequest
      .mockResolvedValueOnce([{ id: "save-1" }])
      .mockResolvedValueOnce({ managerName: "Ada Lovelace" })
      .mockResolvedValueOnce(true)
      .mockResolvedValueOnce(undefined);

    await expect(listSaves()).resolves.toEqual([{ id: "save-1" }]);
    await expect(loadSave("career one")).resolves.toBe("Ada Lovelace");
    await expect(deleteSave("career one")).resolves.toBe(true);
    await clearAllSaves();

    expect(mockedHttpRequest).toHaveBeenNthCalledWith(1, "/api/v1/saves");
    expect(mockedHttpRequest).toHaveBeenNthCalledWith(
      2,
      "/api/v1/saves/career%20one/load",
      { method: "POST" },
    );
    expect(mockedHttpRequest).toHaveBeenNthCalledWith(
      3,
      "/api/v1/saves/career%20one/delete",
      { method: "POST" },
    );
    expect(mockedHttpRequest).toHaveBeenNthCalledWith(4, "/api/v1/saves", {
      method: "DELETE",
    });
    expect(mockedInvoke).not.toHaveBeenCalled();
  });

  it("uses the Web session endpoints outside Tauri", async () => {
    mockedIsTauri.mockReturnValue(false);
    mockedHttpRequest
      .mockResolvedValueOnce({ manager: { id: "mgr-1" } })
      .mockResolvedValueOnce(null)
      .mockResolvedValueOnce(undefined)
      .mockResolvedValueOnce(undefined);

    await expect(getActiveGame()).resolves.toEqual({ manager: { id: "mgr-1" } });
    await expect(getActiveSaveId()).resolves.toBeNull();
    await saveActiveGame();
    await exitToMenu();

    expect(mockedHttpRequest).toHaveBeenNthCalledWith(1, "/api/v1/session");
    expect(mockedHttpRequest).toHaveBeenNthCalledWith(2, "/api/v1/session/save-id");
    expect(mockedHttpRequest).toHaveBeenNthCalledWith(
      3,
      "/api/v1/session/save",
      { method: "POST" },
    );
    expect(mockedHttpRequest).toHaveBeenNthCalledWith(
      4,
      "/api/v1/session/exit",
      { method: "POST" },
    );
  });
});
