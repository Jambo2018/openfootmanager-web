import { beforeEach, describe, expect, it, vi } from "vitest";
import { invoke, isTauri } from "@tauri-apps/api/core";
import { httpRequest } from "../api/httpClient";

import {
    clearContractExitIntent,
    previewContractTermination,
    setContractExitIntent,
    terminateContractNow,
} from "./contractService";

vi.mock("@tauri-apps/api/core", () => ({
    invoke: vi.fn(),
    isTauri: vi.fn(),
}));
vi.mock("../api/httpClient", () => ({ httpRequest: vi.fn() }));

const mockedInvoke = vi.mocked(invoke);
const mockedIsTauri = vi.mocked(isTauri);
const mockedHttpRequest = vi.mocked(httpRequest);

describe("contractService", () => {
    beforeEach(() => {
        mockedInvoke.mockReset();
        mockedIsTauri.mockReturnValue(true);
        mockedHttpRequest.mockReset();
    });

    it("uses same-origin contract exit and termination endpoints in a browser", async () => {
        mockedIsTauri.mockReturnValue(false);
        mockedHttpRequest.mockResolvedValue({});

        await setContractExitIntent("player/1", "planning");
        await clearContractExitIntent("player/1");
        await previewContractTermination("player/1");
        await terminateContractNow("player/1");

        expect(mockedHttpRequest).toHaveBeenNthCalledWith(
            1,
            "/api/v1/players/player%2F1/contract/exit-intent",
            { method: "PUT", body: JSON.stringify({ reason: "planning" }) },
        );
        expect(mockedHttpRequest).toHaveBeenNthCalledWith(
            2,
            "/api/v1/players/player%2F1/contract/exit-intent",
            { method: "DELETE" },
        );
        expect(mockedHttpRequest).toHaveBeenNthCalledWith(
            3,
            "/api/v1/players/player%2F1/contract/termination",
        );
        expect(mockedHttpRequest).toHaveBeenNthCalledWith(
            4,
            "/api/v1/players/player%2F1/contract/termination",
            { method: "POST" },
        );
        expect(mockedInvoke).not.toHaveBeenCalled();
    });
});
