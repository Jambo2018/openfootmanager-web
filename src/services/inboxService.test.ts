import { beforeEach, describe, expect, it, vi } from "vitest";
import { invoke, isTauri } from "@tauri-apps/api/core";
import { httpRequest } from "../api/httpClient";

import {
  clearOldMessages,
  deleteMessage,
  deleteMessages,
  markAllMessagesRead,
  markMessageRead,
  resolveMessageAction,
} from "./inboxService";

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

describe("inboxService", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockedIsTauri.mockReturnValue(true);
  });

  it("uses same-origin message mutation endpoints in a browser", async () => {
    mockedIsTauri.mockReturnValue(false);
    mockedHttpRequest.mockResolvedValue([]);

    await markMessageRead("m/1");
    await resolveMessageAction("m/1", "a/1", "o1");
    await markAllMessagesRead();
    await clearOldMessages();
    await deleteMessage("m/1");
    await deleteMessages(["m1", "m2"]);

    expect(mockedHttpRequest).toHaveBeenNthCalledWith(
      1,
      "/api/v1/messages/m%2F1/read",
      { method: "PATCH" },
    );
    expect(mockedHttpRequest).toHaveBeenNthCalledWith(
      2,
      "/api/v1/messages/m%2F1/actions/a%2F1/resolve",
      { method: "POST", body: JSON.stringify({ optionId: "o1" }) },
    );
    expect(mockedHttpRequest).toHaveBeenNthCalledWith(
      3,
      "/api/v1/messages/read-all",
      { method: "POST" },
    );
    expect(mockedHttpRequest).toHaveBeenNthCalledWith(
      4,
      "/api/v1/messages/clear-old",
      { method: "POST" },
    );
    expect(mockedHttpRequest).toHaveBeenNthCalledWith(
      5,
      "/api/v1/messages/m%2F1",
      { method: "DELETE" },
    );
    expect(mockedHttpRequest).toHaveBeenNthCalledWith(
      6,
      "/api/v1/messages/delete",
      { method: "POST", body: JSON.stringify({ messageIds: ["m1", "m2"] }) },
    );
    expect(mockedInvoke).not.toHaveBeenCalled();
  });

});
