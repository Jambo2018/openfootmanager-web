import { httpRequest } from "../api/httpClient";
import type { PlayerAdvancedStatsSummary } from "../components/playerProfile/PlayerProfile.helpers";
import type { PlayerRecentMatchEntry } from "../components/playerProfile/PlayerProfileRecentMatchesCard";
import type {
  TeamRecentMatchEntry,
  TeamStatsOverview,
} from "../components/teamProfile/TeamProfile.types";

function entityPath(kind: "players" | "teams", id: string): string {
  return `/api/v1/${kind}/${encodeURIComponent(id)}`;
}

function limitQuery(limit: number): string {
  return `?limit=${encodeURIComponent(String(limit))}`;
}

export async function fetchPlayerStatsOverview(
  playerId: string,
): Promise<PlayerAdvancedStatsSummary> {
  return httpRequest<PlayerAdvancedStatsSummary>(
    `${entityPath("players", playerId)}/stats`,
  );
}

export async function fetchPlayerMatchHistory(
  playerId: string,
  limit = 5,
): Promise<PlayerRecentMatchEntry[]> {
  return httpRequest<PlayerRecentMatchEntry[]>(
    `${entityPath("players", playerId)}/matches${limitQuery(limit)}`,
  );
}

export async function fetchTeamStatsOverview(
  teamId: string,
): Promise<TeamStatsOverview | null> {
  return httpRequest<TeamStatsOverview | null>(
    `${entityPath("teams", teamId)}/stats`,
  );
}

export async function fetchTeamMatchHistory(
  teamId: string,
  limit = 5,
): Promise<TeamRecentMatchEntry[]> {
  const result = await httpRequest<TeamRecentMatchEntry[] | null>(
    `${entityPath("teams", teamId)}/matches${limitQuery(limit)}`,
  );
  return Array.isArray(result) ? result : [];
}
