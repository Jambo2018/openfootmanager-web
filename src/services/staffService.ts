import { httpRequest } from "../api/httpClient";
import type { GameStateData } from "../store/gameStore";
import type { ScoutingAssignment, StaffData, YouthScoutingAssignment } from "../store/types";

export interface StaffSlice {
  team_staff: StaffData[];
  available_staff: StaffData[];
  scouting_assignments: ScoutingAssignment[];
  youth_scouting_assignments: YouthScoutingAssignment[];
}

export async function getStaff(teamId: string): Promise<StaffSlice> {
  return httpRequest<StaffSlice>(
    `/api/v1/teams/${encodeURIComponent(teamId)}/staff`,
  );
}

export async function hireStaff(staffId: string): Promise<GameStateData> {
  return httpRequest<GameStateData>(
    `/api/v1/staff/${encodeURIComponent(staffId)}/hire`,
    { method: "POST" },
  );
}

export async function releaseStaff(staffId: string): Promise<GameStateData> {
  return httpRequest<GameStateData>(
    `/api/v1/staff/${encodeURIComponent(staffId)}`,
    { method: "DELETE" },
  );
}
