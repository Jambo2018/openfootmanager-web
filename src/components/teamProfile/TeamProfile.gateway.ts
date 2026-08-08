import type { TeamRecentMatchEntry, TeamStatsOverview } from "./TeamProfile.types";
import {
  fetchTeamMatchHistory,
  fetchTeamStatsOverview as fetchTeamStatsOverviewService,
} from "../../services/statsService";

export const TEAM_PROFILE_RECENT_MATCH_LIMIT = 5;

export async function fetchTeamStatsOverview(
  teamId: string,
): Promise<TeamStatsOverview | null> {
  return fetchTeamStatsOverviewService(teamId);
}

export async function fetchTeamRecentMatches(
  teamId: string,
  limit = TEAM_PROFILE_RECENT_MATCH_LIMIT,
): Promise<TeamRecentMatchEntry[]> {
  return fetchTeamMatchHistory(teamId, limit);
}
