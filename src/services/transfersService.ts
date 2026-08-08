import { httpRequest } from "../api/httpClient";

import type { GameStateData } from "../store/gameStore";

export interface TransferNegotiationFeedbackData {
  mood: "calm" | "firm" | "tense" | "positive" | "guarded";
  headline_key: string;
  detail_key?: string | null;
  tension: number;
  patience: number;
  round: number;
  params?: Record<string, string>;
}

export interface TransferNegotiationResponseData {
  decision: "accepted" | "rejected" | "counter_offer";
  suggested_fee: number | null;
  is_terminal: boolean;
  registration_date?: string | null;
  feedback: TransferNegotiationFeedbackData;
  game: GameStateData;
}

export interface TransferBidProjectionData {
  projection: {
    transfer_budget_before: number;
    transfer_budget_after: number;
    finance_before: number;
    finance_after: number;
    annual_wage_bill_before: number;
    annual_wage_bill_after: number;
    annual_wage_budget: number;
    current_weekly_wage_spend: number;
    projected_weekly_wage_spend: number;
    weekly_wage_budget: number;
    incoming_player_weekly_wage: number;
    projected_wage_budget_usage_pct: number;
    exceeds_transfer_budget: boolean;
    exceeds_finance: boolean;
    /** Debit fires on this date (window closed → PendingRegistration). Absent when the deal would execute immediately. */
    pending_registration_date?: string | null;
  };
}

export interface LoanOfferResponseData {
  decision: "accepted" | "rejected" | "counter_offer";
  offer_id: string;
  suggested_wage_contribution_pct: number | null;
  suggested_end_date: string | null;
  suggested_buy_option_fee: number | null;
  is_terminal: boolean;
  game: GameStateData;
}

function playerPath(playerId: string): string {
  return `/api/v1/players/${encodeURIComponent(playerId)}`;
}

export async function makeTransferBid(
  playerId: string,
  fee: number,
): Promise<TransferNegotiationResponseData> {
  return httpRequest<TransferNegotiationResponseData>(
    `${playerPath(playerId)}/transfer-bids`,
    { method: "POST", body: JSON.stringify({ fee }) },
  );
}

export async function makeLoanOffer(
  playerId: string,
  endDate: string,
  wageContributionPct: number,
  buyOptionFee: number | null = null,
): Promise<LoanOfferResponseData> {
  return httpRequest<LoanOfferResponseData>(
      `${playerPath(playerId)}/loan-offers`,
      {
        method: "POST",
        body: JSON.stringify({ endDate, wageContributionPct, buyOptionFee }),
      },
    );
}

export async function exerciseLoanBuyOption(
  playerId: string,
): Promise<GameStateData> {
  return httpRequest<GameStateData>(
    `${playerPath(playerId)}/loan-buy-option`,
    { method: "POST" },
  );
}

export async function respondToOffer(
  playerId: string,
  offerId: string,
  accept: boolean,
): Promise<GameStateData> {
  return httpRequest<GameStateData>(
    `${playerPath(playerId)}/transfer-offers/${encodeURIComponent(offerId)}/response`,
    { method: "POST", body: JSON.stringify({ accept }) },
  );
}

export async function respondToLoanOffer(
  playerId: string,
  offerId: string,
  accept: boolean,
): Promise<GameStateData> {
  return httpRequest<GameStateData>(
    `${playerPath(playerId)}/loan-offers/${encodeURIComponent(offerId)}/response`,
    { method: "POST", body: JSON.stringify({ accept }) },
  );
}

export async function counterLoanOffer(
  playerId: string,
  offerId: string,
  endDate: string,
  wageContributionPct: number,
  buyOptionFee: number | null = null,
): Promise<LoanOfferResponseData> {
  return httpRequest<LoanOfferResponseData>(
      `${playerPath(playerId)}/loan-offers/${encodeURIComponent(offerId)}/counter`,
      {
        method: "POST",
        body: JSON.stringify({ endDate, wageContributionPct, buyOptionFee }),
      },
    );
}

export async function counterOffer(
  playerId: string,
  offerId: string,
  requestedFee: number,
): Promise<TransferNegotiationResponseData> {
  return httpRequest<TransferNegotiationResponseData>(
    `${playerPath(playerId)}/transfer-offers/${encodeURIComponent(offerId)}/counter`,
    { method: "POST", body: JSON.stringify({ requestedFee }) },
  );
}

export async function previewTransferBidFinancialImpact(
  playerId: string,
  fee: number,
): Promise<TransferBidProjectionData> {
  return httpRequest<TransferBidProjectionData>(
    `${playerPath(playerId)}/transfer-bids/preview`,
    { method: "POST", body: JSON.stringify({ fee }) },
  );
}

export async function toggleTransferList(
  playerId: string,
): Promise<GameStateData> {
  return httpRequest<GameStateData>(`${playerPath(playerId)}/transfer-list`, {
    method: "PATCH",
  });
}

export async function toggleLoanList(
  playerId: string,
): Promise<GameStateData> {
  return httpRequest<GameStateData>(`${playerPath(playerId)}/loan-list`, {
    method: "PATCH",
  });
}
