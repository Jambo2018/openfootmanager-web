import { httpRequest } from "../api/httpClient";

import type { GameStateData } from "../store/gameStore";

export interface StartYouthScoutingInput {
  scoutId: string;
  region?: string | null;
  objective?: string | null;
  targetPosition?: string | null;
}

export async function sendScout(
  scoutId: string,
  playerId: string,
): Promise<GameStateData> {
  return httpRequest<GameStateData>("/api/v1/scouting/player-assignments", {
    method: "POST",
    body: JSON.stringify({ scoutId, playerId }),
  });
}

export async function startYouthScouting(
  input: StartYouthScoutingInput,
): Promise<GameStateData> {
  return httpRequest<GameStateData>("/api/v1/scouting/youth-assignments", {
    method: "POST",
    body: JSON.stringify({
      scoutId: input.scoutId,
      region: input.region ?? null,
      objective: input.objective ?? null,
      targetPosition: input.targetPosition ?? null,
    }),
  });
}

export async function cancelYouthScouting(
  assignmentId: string,
): Promise<GameStateData> {
  return httpRequest<GameStateData>(
    `/api/v1/scouting/youth-assignments/${encodeURIComponent(assignmentId)}`,
    { method: "DELETE" },
  );
}

export async function reassignYouthScouting(
  assignmentId: string,
  scoutId: string,
): Promise<GameStateData> {
  return httpRequest<GameStateData>(
    `/api/v1/scouting/youth-assignments/${encodeURIComponent(assignmentId)}/scout`,
    { method: "PUT", body: JSON.stringify({ scoutId }) },
  );
}
