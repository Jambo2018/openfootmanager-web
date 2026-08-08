import { httpRequest } from "../api/httpClient";
import type { GameStateData } from "../store/gameStore";
import type {
  MatchSnapshot,
  MinuteResult,
  RoundSummary,
} from "../components/match/types";

export interface StartLiveMatchRequest {
  fixtureIndex: number;
  mode: string;
  allowsExtraTime: boolean;
  homeTeamId?: string | null;
  awayTeamId?: string | null;
}

export interface FinishLiveMatchResponse {
  game: GameStateData;
  round_summary?: RoundSummary | null;
}

export async function startLiveMatch(
  request: StartLiveMatchRequest,
): Promise<MatchSnapshot> {
  return httpRequest<MatchSnapshot>("/api/v1/matches/live", {
    method: "POST",
    body: JSON.stringify(request),
  });
}

export async function getLiveMatchSnapshot(): Promise<MatchSnapshot> {
  return httpRequest<MatchSnapshot>("/api/v1/matches/live");
}

export async function applyLiveMatchCommand(
  command: unknown,
): Promise<MatchSnapshot> {
  return httpRequest<MatchSnapshot>("/api/v1/matches/live/commands", {
    method: "POST",
    body: JSON.stringify({ command }),
  });
}

export async function stepLiveMatch(minutes: number): Promise<MinuteResult[]> {
  return httpRequest<MinuteResult[]>("/api/v1/matches/live/step", {
    method: "POST",
    body: JSON.stringify({ minutes }),
  });
}

export async function finishLiveMatch(): Promise<FinishLiveMatchResponse> {
  return httpRequest<FinishLiveMatchResponse>("/api/v1/matches/live/finish", {
    method: "POST",
  });
}
