import { httpRequest } from "../api/httpClient";

export interface WorldDatabaseInfo {
  id: string;
  name: string;
  description: string;
  team_count: number;
  player_count: number;
  history_mode?: "generated" | "reference" | "hybrid";
  base_year?: number | null;
  snapshot_date?: string | null;
  source: string;
  path: string;
}

export function listWorldDatabases(): Promise<WorldDatabaseInfo[]> {
  return httpRequest<WorldDatabaseInfo[]>("/api/v1/worlds");
}

export async function exportCurrentWorld(): Promise<string> {
  const response = await fetch("/api/v1/session/world/export");
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  const blob = await response.blob();
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = "exported-world.json";
  anchor.click();
  URL.revokeObjectURL(url);
  return anchor.download;
}

export async function importWorldDatabase(json: string): Promise<string> {
  const result = await httpRequest<{ worldId: string }>("/api/v1/worlds/import", {
    method: "POST",
    body: JSON.stringify({ json }),
  });
  return result.worldId;
}
