import { beforeEach, describe, expect, it, vi } from "vitest";
import { invoke, isTauri } from "@tauri-apps/api/core";
import { httpRequest } from "../api/httpClient";

import {
    assignJerseyNumber,
    autoSelectSetPieces,
    getSquad,
    setFormation,
    setPlayStyle,
    setPlayerRole,
    setPlayerSquadRole,
    setStartingXi,
    setTacticsPhase,
    setTeamKitPattern,
    setTeamMatchRoles,
} from "./squadService";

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

describe("squadService", () => {
    beforeEach(() => {
        vi.clearAllMocks();
        mockedIsTauri.mockReturnValue(true);
    });

    it("uses same-origin tactical mutation endpoints in a browser", async () => {
        const matchRoles = {
            captain: "player-1",
            vice_captain: null,
            penalty_taker: "player-1",
            free_kick_taker: "player-1",
            corner_taker: "player-1",
        };
        mockedIsTauri.mockReturnValue(false);
        mockedHttpRequest.mockResolvedValue({});

        await setPlayStyle("HighPress");
        await setTeamMatchRoles(matchRoles);
        await setPlayerSquadRole("player/1", "Senior");
        await setPlayerRole("player/1", "Standard");
        await assignJerseyNumber("player/1", 9);
        await setTacticsPhase({ build_up_style: "Short" });
        await setTeamKitPattern("Stripes");
        await autoSelectSetPieces(["player-1"]);

        expect(mockedHttpRequest).toHaveBeenNthCalledWith(
            1,
            "/api/v1/session/play-style",
            { method: "PATCH", body: JSON.stringify({ playStyle: "HighPress" }) },
        );
        expect(mockedHttpRequest).toHaveBeenNthCalledWith(
            2,
            "/api/v1/session/match-roles",
            { method: "PUT", body: JSON.stringify({ matchRoles }) },
        );
        expect(mockedHttpRequest).toHaveBeenNthCalledWith(
            3,
            "/api/v1/players/player%2F1/squad-role",
            { method: "PATCH", body: JSON.stringify({ squadRole: "Senior" }) },
        );
        expect(mockedHttpRequest).toHaveBeenNthCalledWith(
            4,
            "/api/v1/players/player%2F1/role",
            { method: "PATCH", body: JSON.stringify({ role: "Standard" }) },
        );
        expect(mockedHttpRequest).toHaveBeenNthCalledWith(
            5,
            "/api/v1/players/player%2F1/jersey-number",
            { method: "PATCH", body: JSON.stringify({ jerseyNumber: 9 }) },
        );
        expect(mockedHttpRequest).toHaveBeenNthCalledWith(
            6,
            "/api/v1/session/tactics",
            { method: "PATCH", body: JSON.stringify({ buildUpStyle: "Short" }) },
        );
        expect(mockedHttpRequest).toHaveBeenNthCalledWith(
            7,
            "/api/v1/session/kit-pattern",
            { method: "PATCH", body: JSON.stringify({ kitPattern: "Stripes" }) },
        );
        expect(mockedHttpRequest).toHaveBeenNthCalledWith(
            8,
            "/api/v1/session/set-pieces/auto-select",
            { method: "POST", body: JSON.stringify({ playerIds: ["player-1"] }) },
        );
        expect(mockedInvoke).not.toHaveBeenCalled();
    });

    it("uses same-origin squad and lineup endpoints in a browser", async () => {
        mockedIsTauri.mockReturnValue(false);
        mockedHttpRequest
            .mockResolvedValueOnce([{ id: "player-1" }])
            .mockResolvedValueOnce({ teams: [{ formation: "4-3-3" }] })
            .mockResolvedValueOnce({ teams: [{ starting_xi_ids: ["player-1"] }] });

        await getSquad("team one");
        await setFormation("4-3-3");
        await setStartingXi(["player-1"]);

        expect(mockedHttpRequest).toHaveBeenNthCalledWith(
            1,
            "/api/v1/teams/team%20one/squad",
        );
        expect(mockedHttpRequest).toHaveBeenNthCalledWith(
            2,
            "/api/v1/session/formation",
            { method: "PATCH", body: JSON.stringify({ formation: "4-3-3" }) },
        );
        expect(mockedHttpRequest).toHaveBeenNthCalledWith(
            3,
            "/api/v1/session/starting-xi",
            { method: "PUT", body: JSON.stringify({ playerIds: ["player-1"] }) },
        );
        expect(mockedInvoke).not.toHaveBeenCalled();
    });

});
