import { httpRequest } from "../api/httpClient";

import type { GameStateData } from "../store/gameStore";

export interface BlockerData {
  id: string;
  severity: string;
  text: string;
  text_key?: string;
  text_params?: Record<string, string>;
  tab: string;
}

/** One finished match shown in the post-advance results recap. */
export interface AdvanceMatchResultData {
  date: string;
  competition: string;
  international: boolean;
  home_team: string;
  away_team: string;
  home_goals: number;
  away_goals: number;
  home_penalties?: number | null;
  away_penalties?: number | null;
  involves_user: boolean;
}

export interface AdvanceTimeWithModeResponse {
  action: string;
  game?: GameStateData;
  snapshot?: unknown;
  fixture_index?: number;
  mode?: string;
  round_summary?: unknown;
  results?: AdvanceMatchResultData[];
}

export interface SkipToMatchDayResponse {
  action: string;
  game?: GameStateData;
  blockers?: BlockerData[];
  days_skipped?: number;
  results?: AdvanceMatchResultData[];
}

export async function advanceTimeWithMode(
  mode: string,
): Promise<AdvanceTimeWithModeResponse> {
  return httpRequest<AdvanceTimeWithModeResponse>(
    "/api/v1/session/advance",
    { method: "POST", body: JSON.stringify({ mode }) },
  );
}

export async function checkBlockingActions(
  logContext: string,
): Promise<BlockerData[]> {
  try {
    const blockers = await httpRequest<BlockerData[]>("/api/v1/session/blockers");
    console.info(`[useAdvanceTime] ${logContext}:blockers`, {
      count: blockers.length,
      blockers,
    });
    return blockers;
  } catch (err) {
    console.warn(`[useAdvanceTime] ${logContext}:blockerCheckFailed`, err);
    return [];
  }
}

export async function skipToMatchDay(): Promise<SkipToMatchDayResponse> {
  return httpRequest<SkipToMatchDayResponse>(
    "/api/v1/session/advance/to-match",
    { method: "POST" },
  );
}

/** Per-day response used by the digest feed loop. */
export interface OneDayResponse {
  /** "advanced" | "match_day" | "blocked" | "fired" */
  action: string;
  game?: GameStateData;
  /** YYYY-MM-DD of the day that was checked or processed. */
  date: string;
  results?: AdvanceMatchResultData[];
  blockers?: BlockerData[];
}

/**
 * Advance exactly one day. Stop conditions (match today, blocker) are checked
 * *before* advancing so the frontend digest loop can surface per-day events
 * without ever auto-simulating the user's own match.
 */
export async function advanceOneDay(): Promise<OneDayResponse> {
  return httpRequest<OneDayResponse>("/api/v1/session/advance/day", {
    method: "POST",
  });
}

/** Compatibility entry point for the original unguarded one-day command. */
export async function advanceRawTime(): Promise<GameStateData> {
  return httpRequest<GameStateData>("/api/v1/session/advance/raw", {
    method: "POST",
  });
}

/** Advance until a match, blocker, deadline, window event, or urgent message. */
export async function advanceToNextEvent(): Promise<SkipToMatchDayResponse> {
  return httpRequest<SkipToMatchDayResponse>(
    "/api/v1/session/advance/to-event",
    { method: "POST" },
  );
}
