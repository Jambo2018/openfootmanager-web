import { httpRequest } from "../api/httpClient";
import type {
  NamesDefinition,
  PackageProjectData,
  PlayerDef,
  TeamDef,
  WorldMetaDef,
  ConfederationDef,
  CountryDef,
  StaffDef,
  CompetitionDef,
} from "../components/menu/PackageEditor/types";

export interface SaveEditorProjectInput {
  meta: WorldMetaDef;
  confederations: ConfederationDef[];
  countries: CountryDef[];
  teams: TeamDef[];
  players: PlayerDef[];
  staff: StaffDef[];
  names: NamesDefinition;
  competitions: CompetitionDef[];
}

interface ProjectIdResponse {
  projectId: string;
}

interface AssetPathResponse {
  path: string;
}

function projectPath(projectId: string): string {
  return `/api/v1/editor/projects/${encodeURIComponent(projectId)}`;
}

async function download(
  path: string,
  filename: string,
  options: RequestInit,
): Promise<void> {
  const response = await fetch(path, options);
  if (!response.ok) {
    const payload = (await response.json().catch(() => null)) as {
      error?: { key?: string; params?: Record<string, string> };
    } | null;
    const key = payload?.error?.key;
    const params = payload?.error?.params;
    const query = params ? new URLSearchParams(params).toString() : "";
    throw new Error(key ? `${key}${query ? `?${query}` : ""}` : `HTTP ${response.status}`);
  }
  const blob = await response.blob();
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  anchor.click();
  URL.revokeObjectURL(url);
}

export async function createEditorProject(meta: WorldMetaDef): Promise<string> {
  const response = await httpRequest<ProjectIdResponse>("/api/v1/editor/projects", {
    method: "POST",
    body: JSON.stringify({ meta }),
  });
  return response.projectId;
}

export async function importEditorProject(file: File): Promise<string> {
  const body = new FormData();
  body.append("package", file);
  const response = await httpRequest<ProjectIdResponse>("/api/v1/editor/projects/import", {
    method: "POST",
    body,
  });
  return response.projectId;
}

export function readEditorProject(projectId: string): Promise<PackageProjectData> {
  return httpRequest<PackageProjectData>(projectPath(projectId));
}

export function saveEditorProject(
  projectId: string,
  input: SaveEditorProjectInput,
): Promise<void> {
  return httpRequest<void>(projectPath(projectId), {
    method: "PUT",
    body: JSON.stringify(input),
  });
}

export function buildEditorProject(projectId: string, filename: string): Promise<void> {
  return download(`${projectPath(projectId)}/build`, filename, { method: "POST" });
}

export function exportTeamsCsv(teams: TeamDef[], filename: string): Promise<void> {
  return download("/api/v1/editor/csv/teams", filename, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(teams),
  });
}

export function exportPlayersCsv(players: PlayerDef[], filename: string): Promise<void> {
  return download("/api/v1/editor/csv/players", filename, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(players),
  });
}

export async function uploadEditorAsset(
  projectId: string,
  entityId: string,
  file: File,
): Promise<string> {
  const body = new FormData();
  body.append("asset", file);
  const response = await httpRequest<AssetPathResponse>(
    `${projectPath(projectId)}/asset-uploads/${encodeURIComponent(entityId)}`,
    { method: "POST", body },
  );
  return response.path;
}

export function editorAssetUrl(projectId: string, relativePath: string): string {
  const encodedPath = relativePath.split("/").map(encodeURIComponent).join("/");
  return `${projectPath(projectId)}/assets/${encodedPath}`;
}

export function chooseBrowserFile(accept: string): Promise<File | null> {
  return new Promise((resolve) => {
    const input = document.createElement("input");
    input.type = "file";
    input.accept = accept;
    input.addEventListener("change", () => resolve(input.files?.[0] ?? null), { once: true });
    input.click();
  });
}
