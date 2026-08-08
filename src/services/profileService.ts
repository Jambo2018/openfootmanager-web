import { httpRequest } from "../api/httpClient";
import type { ManagerProfile } from "../components/menu/types";

export interface ManagerProfileInput {
  firstName: string;
  lastName: string;
  dob: string;
  nationality: string;
  force?: boolean;
}

const profilePath = (id: string): string =>
  `/api/v1/manager-profiles/${encodeURIComponent(id)}`;

export async function getManagerProfiles(): Promise<ManagerProfile[]> {
  return httpRequest<ManagerProfile[]>("/api/v1/manager-profiles");
}

export async function saveManagerProfile(input: ManagerProfileInput): Promise<ManagerProfile> {
  return httpRequest<ManagerProfile>("/api/v1/manager-profiles", {
    method: "POST",
    body: JSON.stringify(input),
  });
}

export async function updateManagerProfile(
  id: string,
  input: ManagerProfileInput,
): Promise<ManagerProfile | null> {
  return httpRequest<ManagerProfile | null>(profilePath(id), {
    method: "PUT",
    body: JSON.stringify(input),
  });
}

export async function deleteManagerProfile(id: string): Promise<boolean> {
  return httpRequest<boolean>(profilePath(id), { method: "DELETE" });
}

export async function touchManagerProfile(id: string): Promise<boolean> {
  return httpRequest<boolean>(`${profilePath(id)}/touch`, { method: "POST" });
}
