import { httpRequest } from "../api/httpClient";
import type { GameStateData } from "../store/types";

export interface StartupOptionsInput {
  startYear: number;
  startPhase: "seasonStart" | "midSeason";
  historyDepthYears: number;
}

export interface NewGameInput {
  firstName: string;
  lastName: string;
  dob: string;
  nationality: string;
  startupOptions?: StartupOptionsInput;
  worldSource?: string;
  competitionDefinitionsJson?: string;
  packageIds?: string[];
}

export interface TeamSelectionInput {
  teamId: string;
  activeRegionIds?: string[];
  activeCompetitionIds?: string[];
}

export function startNewGame(input: NewGameInput): Promise<GameStateData> {
  return httpRequest<GameStateData>("/api/v1/games", {
    method: "POST",
    body: JSON.stringify(input),
  });
}

export function selectTeam(input: TeamSelectionInput): Promise<GameStateData> {
  return httpRequest<GameStateData>("/api/v1/session/team", {
    method: "POST",
    body: JSON.stringify(input),
  });
}
