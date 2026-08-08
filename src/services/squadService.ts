import { httpRequest } from "../api/httpClient";
import type { GameStateData, PlayerData } from "../store/gameStore";
import type {
    KitPattern,
    PlayerRole,
    PlayerSquadRole,
    TacticsPhaseSettings,
    TeamMatchRolesData,
} from "../store/types";

export async function getSquad(teamId: string): Promise<PlayerData[]> {
    return httpRequest<PlayerData[]>(
        `/api/v1/teams/${encodeURIComponent(teamId)}/squad`,
    );
}

export async function setFormation(formation: string): Promise<GameStateData> {
    return httpRequest<GameStateData>("/api/v1/session/formation", {
        method: "PATCH",
        body: JSON.stringify({ formation }),
    });
}

export async function setPlayStyle(playStyle: string): Promise<GameStateData> {
    return httpRequest<GameStateData>("/api/v1/session/play-style", {
        method: "PATCH",
        body: JSON.stringify({ playStyle }),
    });
}

export async function setTeamMatchRoles(
    matchRoles: TeamMatchRolesData,
): Promise<GameStateData> {
    return httpRequest<GameStateData>("/api/v1/session/match-roles", {
        method: "PUT",
        body: JSON.stringify({ matchRoles }),
    });
}

export async function setPlayerSquadRole(
    playerId: string,
    squadRole: PlayerSquadRole,
): Promise<GameStateData> {
    return httpRequest<GameStateData>(
        `/api/v1/players/${encodeURIComponent(playerId)}/squad-role`,
        { method: "PATCH", body: JSON.stringify({ squadRole }) },
    );
}

export async function setStartingXi(
    playerIds: string[],
): Promise<GameStateData> {
    return httpRequest<GameStateData>("/api/v1/session/starting-xi", {
        method: "PUT",
        body: JSON.stringify({ playerIds }),
    });
}

export async function setPlayerRole(
    playerId: string,
    role: PlayerRole | null,
): Promise<GameStateData> {
    return httpRequest<GameStateData>(
        `/api/v1/players/${encodeURIComponent(playerId)}/role`,
        { method: "PATCH", body: JSON.stringify({ role }) },
    );
}

export async function assignJerseyNumber(
    playerId: string,
    jerseyNumber: number | null,
): Promise<GameStateData> {
    return httpRequest<GameStateData>(
        `/api/v1/players/${encodeURIComponent(playerId)}/jersey-number`,
        { method: "PATCH", body: JSON.stringify({ jerseyNumber }) },
    );
}

export async function setTacticsPhase(
    patch: Partial<TacticsPhaseSettings>,
): Promise<GameStateData> {
    const payload = {
        buildUpStyle: patch.build_up_style,
        width: patch.width,
        tempo: patch.tempo,
        defensiveLine: patch.defensive_line,
        pressingIntensity: patch.pressing_intensity,
        defensiveShape: patch.defensive_shape,
        markingStyle: patch.marking_style,
        counterPressDuration: patch.counter_press_duration,
        breakSpeed: patch.break_speed,
    };
    return httpRequest<GameStateData>("/api/v1/session/tactics", {
        method: "PATCH",
        body: JSON.stringify(payload),
    });
}

export async function setTeamKitPattern(
    kitPattern: KitPattern,
): Promise<GameStateData> {
    return httpRequest<GameStateData>("/api/v1/session/kit-pattern", {
        method: "PATCH",
        body: JSON.stringify({ kitPattern }),
    });
}

export interface AutoSetPiecesResult {
    captain: string | null;
    penalty_taker: string | null;
    free_kick_taker: string | null;
    corner_taker: string | null;
}

export async function autoSelectSetPieces(
    playerIds: string[],
): Promise<AutoSetPiecesResult> {
    return httpRequest<AutoSetPiecesResult>(
        "/api/v1/session/set-pieces/auto-select",
        { method: "POST", body: JSON.stringify({ playerIds }) },
    );
}
