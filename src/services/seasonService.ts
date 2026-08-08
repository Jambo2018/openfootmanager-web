import { httpRequest } from "../api/httpClient";
import type { GameStateData, SeasonAwardsData } from "../store/gameStore";

export interface EndOfSeasonSummaryData {
  season: number;
  league_name: string;
  champion_id: string;
  champion_name: string;
  user_position: number;
  user_points: number;
  user_won: number;
  user_drawn: number;
  user_lost: number;
  user_goals_for: number;
  user_goals_against: number;
  golden_boot_player: string;
  golden_boot_goals: number;
  poty_player: string;
  poty_rating: number;
  total_teams: number;
  season_awards: SeasonAwardsData;
}

export interface AdvanceSeasonResponseData {
  action?: string;
  game: GameStateData;
  summary: EndOfSeasonSummaryData;
}

export async function checkSeasonComplete(): Promise<boolean> {
  return httpRequest<boolean>("/api/v1/session/season/complete");
}

export async function advanceToNextSeason(): Promise<AdvanceSeasonResponseData> {
  return httpRequest<AdvanceSeasonResponseData>("/api/v1/session/season/advance", {
    method: "POST",
  });
}

export async function getSeasonAwards(): Promise<SeasonAwardsData> {
  return httpRequest<SeasonAwardsData>("/api/v1/session/season/awards");
}
