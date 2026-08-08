import { httpRequest } from "../api/httpClient";
import type { GameStateData } from "../store/types";

export interface SaveEntry {
  id: string;
  name: string;
  manager_name: string;
  team_name: string;
  db_filename: string;
  checksum: string;
  created_at: string;
  last_played_at: string;
}

type LoadSaveResponse = {
  managerName: string;
};

export function listSaves(): Promise<SaveEntry[]> {
  return httpRequest<SaveEntry[]>("/api/v1/saves");
}

export async function loadSave(saveId: string): Promise<string> {
  const response = await httpRequest<LoadSaveResponse>(
    `/api/v1/saves/${encodeURIComponent(saveId)}/load`,
    { method: "POST" },
  );
  return response.managerName;
}

export function deleteSave(saveId: string): Promise<boolean> {
  return httpRequest<boolean>(
    `/api/v1/saves/${encodeURIComponent(saveId)}/delete`,
    { method: "POST" },
  );
}

export function clearAllSaves(): Promise<void> {
  return httpRequest<void>("/api/v1/saves", { method: "DELETE" });
}

export function getActiveGame(): Promise<GameStateData> {
  return httpRequest<GameStateData>("/api/v1/session");
}

export function getActiveSaveId(): Promise<string | null> {
  return httpRequest<string | null>("/api/v1/session/save-id");
}

export function saveActiveGame(): Promise<void> {
  return httpRequest<void>("/api/v1/session/save", { method: "POST" });
}

export function exitToMenu(): Promise<void> {
  return httpRequest<void>("/api/v1/session/exit", { method: "POST" });
}
