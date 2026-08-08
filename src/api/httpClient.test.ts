import { afterEach, describe, expect, it, vi } from "vitest";
import { httpRequest } from "./httpClient";

describe("httpRequest", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("parses a successful same-origin JSON response", async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      new Response(JSON.stringify([{ id: "save-1" }]), {
        status: 200,
        headers: { "content-type": "application/json" },
      }),
    );
    vi.stubGlobal("fetch", fetchMock);

    await expect(httpRequest<Array<{ id: string }>>("/api/v1/saves")).resolves.toEqual([
      { id: "save-1" },
    ]);
    expect(fetchMock).toHaveBeenCalledWith("/api/v1/saves", {
      headers: { Accept: "application/json" },
    });
  });

  it("converts structured backend errors to the existing translation-key format", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(
        new Response(
          JSON.stringify({
            error: {
              key: "be.error.saveNotFound",
              params: { saveId: "career 1" },
            },
          }),
          { status: 404, headers: { "content-type": "application/json" } },
        ),
      ),
    );

    await expect(httpRequest("/api/v1/saves/career%201/load")).rejects.toThrow(
      "be.error.saveNotFound?saveId=career+1",
    );
  });
});
