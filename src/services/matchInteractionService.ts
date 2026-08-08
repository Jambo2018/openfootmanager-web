import { httpRequest } from "../api/httpClient";
import type { GameStateData } from "../store/gameStore";

export interface TeamTalkResultData {
  player_id: string;
  player_name: string;
  old_morale: number;
  new_morale: number;
  delta: number;
}

export interface PressConferenceAnswerData {
  question_id: string;
  response_id: string;
  response_tone: string;
  response_text: string;
  response_text_key: string;
  response_text_params?: Record<string, string>;
  question_text: string;
  player_id?: string;
}

export interface PressConferenceRequestData {
  answers: PressConferenceAnswerData[];
  homeTeam: string;
  awayTeam: string;
  homeScore: number;
  awayScore: number;
  userTeamName: string;
  userTeamId: string;
  prerenderedBody?: string | null;
  prerenderedHeadline?: string | null;
}

export interface PressConferenceResponseData {
  game: GameStateData;
  morale_delta: number;
}

export async function applyTeamTalk(
  tone: string,
  context: string,
): Promise<TeamTalkResultData[]> {
  return httpRequest<TeamTalkResultData[]>("/api/v1/session/team-talk", {
    method: "POST",
    body: JSON.stringify({ tone, context }),
  });
}

export async function submitPressConference(
  request: PressConferenceRequestData,
): Promise<PressConferenceResponseData> {
  return httpRequest<PressConferenceResponseData>(
    "/api/v1/session/press-conference",
    { method: "POST", body: JSON.stringify(request) },
  );
}
