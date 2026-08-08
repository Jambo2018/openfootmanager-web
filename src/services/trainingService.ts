import { httpRequest } from "../api/httpClient";
import type { GameStateData } from "../store/gameStore";

export interface TrainingGroupData {
  id: string;
  name: string;
  focus: string;
  player_ids: string[];
}

export async function setTraining(
  focus: string,
  intensity: string,
): Promise<GameStateData> {
  return httpRequest<GameStateData>("/api/v1/session/training", {
    method: "PATCH",
    body: JSON.stringify({ focus, intensity }),
  });
}

export async function setTrainingSchedule(
  schedule: string,
): Promise<GameStateData> {
  return httpRequest<GameStateData>("/api/v1/session/training/schedule", {
    method: "PATCH",
    body: JSON.stringify({ schedule }),
  });
}

export async function setTrainingGroups(
  groups: TrainingGroupData[],
): Promise<GameStateData> {
  return httpRequest<GameStateData>("/api/v1/session/training/groups", {
    method: "PUT",
    body: JSON.stringify({ groups }),
  });
}

export async function setPlayerTrainingFocus(
  playerId: string,
  focus: string | null,
): Promise<GameStateData> {
  return httpRequest<GameStateData>(
    `/api/v1/players/${encodeURIComponent(playerId)}/training-focus`,
    { method: "PATCH", body: JSON.stringify({ focus }) },
  );
}
