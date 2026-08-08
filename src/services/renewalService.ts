import { httpRequest } from "../api/httpClient";
import type {
  DelegatedRenewalResponseData,
  RenewalProjectionData,
  RenewalResponseData,
} from "../components/playerProfile/PlayerProfile.renewal";

export async function previewRenewalFinancialImpact(
  playerId: string,
  weeklyWage: number,
): Promise<RenewalProjectionData> {
  const payload = { weeklyWage };
  return httpRequest<RenewalProjectionData>(
      `/api/v1/players/${encodeURIComponent(playerId)}/contract/renewal/preview`,
      { method: "POST", body: JSON.stringify(payload) },
    );
}

export async function proposeRenewal(
  playerId: string,
  weeklyWage: number,
  contractYears: number,
): Promise<RenewalResponseData> {
  const payload = { weeklyWage, contractYears };
  return httpRequest<RenewalResponseData>(
      `/api/v1/players/${encodeURIComponent(playerId)}/contract/renewal`,
      { method: "POST", body: JSON.stringify(payload) },
    );
}

export async function delegateRenewals(
  playerIds: string[] | null,
  maxWageIncreasePct: number,
  maxContractYears: number,
): Promise<DelegatedRenewalResponseData> {
  const payload = { playerIds, maxWageIncreasePct, maxContractYears };
  return httpRequest<DelegatedRenewalResponseData>(
      "/api/v1/session/contracts/delegate",
      { method: "POST", body: JSON.stringify(payload) },
    );
}
