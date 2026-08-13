import "@testing-library/jest-dom/vitest";
import { beforeEach } from "vitest";

import * as commandModule from "./test-tauri-shim";

let commandModulePromise: Promise<typeof commandModule> | null = null;

beforeEach(() => {
  commandModulePromise = null;
});

// Legacy component tests mock desktop commands directly. Production now uses
// same-origin HTTP only, so this test-only adapter translates those requests
// back to the command names the existing fixtures already understand. Service
// contract tests continue to assert the real HTTP paths and payloads directly.
async function commandBackedFetch(
  input: RequestInfo | URL,
  init: RequestInit = {},
): Promise<Response> {
  const rawUrl = typeof input === "string" ? input : input instanceof URL ? input.href : input.url;
  const url = new URL(rawUrl, "http://ofm.test");
  const method = (init.method ?? "GET").toUpperCase();
  const body = typeof init.body === "string" ? JSON.parse(init.body) as Record<string, unknown> : {};
  const formData = typeof FormData !== "undefined" && init.body instanceof FormData
    ? init.body
    : null;
  const packageEntry = formData?.get("package");
  const packageFileName = packageEntry && typeof packageEntry !== "string"
    ? packageEntry.name
    : null;
  const path = url.pathname;
  const decode = (value: string) => decodeURIComponent(value);
  let command: string | null = null;
  let args: Record<string, unknown> | undefined;
  let match: RegExpMatchArray | null;

  const exact: Record<string, [string, Record<string, unknown>?]> = {
    "GET /api/v1/session": ["get_active_game"],
    "GET /api/v1/session/save-id": ["get_active_save_id"],
    "GET /api/v1/session/summary": ["get_session_state", { query: {} }],
    "GET /api/v1/saves": ["get_saves"],
    "DELETE /api/v1/saves": ["clear_all_saves"],
    "POST /api/v1/session/save": ["save_game"],
    "POST /api/v1/session/exit": ["exit_to_menu"],
    "GET /api/v1/nations": ["get_nations"],
    "GET /api/v1/worlds": ["list_world_databases"],
    "GET /api/v1/packages": ["list_installed_packages"],
    "POST /api/v1/packages": ["install_package", { path: packageFileName }],
    "POST /api/v1/packages/stack/check": ["check_package_stack", { packageIds: body.packageIds }],
    "POST /api/v1/games": ["start_new_game", body],
    "POST /api/v1/session/team": ["select_team", body],
    "GET /api/v1/session/blockers": ["check_blocking_actions"],
    "POST /api/v1/session/advance": ["advance_time_with_mode", { mode: body.mode }],
    "POST /api/v1/session/advance/day": ["advance_one_day"],
    "POST /api/v1/session/advance/raw": ["advance_time"],
    "POST /api/v1/session/advance/to-match": ["skip_to_match_day"],
    "POST /api/v1/session/advance/to-event": ["advance_to_next_event"],
    "GET /api/v1/session/season/complete": ["check_season_complete"],
    "POST /api/v1/session/season/advance": ["advance_to_next_season"],
    "GET /api/v1/session/season/awards": ["get_season_awards"],
    "POST /api/v1/players/query": ["get_players_page", { query: body }],
    "POST /api/v1/teams/query": ["get_teams_directory", { query: body }],
    "POST /api/v1/schedule/query": ["get_schedule", { query: body }],
    "GET /api/v1/news": ["get_news_feed", { query: {} }],
    "GET /api/v1/messages": ["get_messages_page", { query: {} }],
    "GET /api/v1/competitions": ["get_competitions_view", { query: {} }],
    "PATCH /api/v1/session/formation": ["set_formation", { formation: body.formation }],
    "PATCH /api/v1/session/play-style": ["set_play_style", { playStyle: body.playStyle }],
    "PUT /api/v1/session/match-roles": ["set_team_match_roles", { matchRoles: body.matchRoles }],
    "PUT /api/v1/session/starting-xi": ["set_starting_xi", { playerIds: body.playerIds }],
    "PATCH /api/v1/session/tactics": ["set_tactics_phase", body],
    "PATCH /api/v1/session/kit-pattern": ["set_team_kit_pattern", { kitPattern: body.kitPattern }],
    "POST /api/v1/session/set-pieces/auto-select": ["auto_select_set_pieces", { playerIds: body.playerIds }],
    "PATCH /api/v1/session/training": ["set_training", { focus: body.focus, intensity: body.intensity }],
    "PATCH /api/v1/session/training/schedule": ["set_training_schedule", { schedule: body.schedule }],
    "PUT /api/v1/session/training/groups": ["set_training_groups", { groups: body.groups }],
    "GET /api/v1/session/finance": ["get_finance_snapshot", { teamId: null }],
    "POST /api/v1/session/finance/board-support": ["request_board_support"],
    "POST /api/v1/session/finance/sponsor-pitch": ["request_sponsor_pitch"],
    "POST /api/v1/session/finance/marketing-campaign": ["request_marketing_campaign"],
    "POST /api/v1/session/contracts/delegate": ["delegate_renewals", body],
    "POST /api/v1/session/team-talk": ["apply_team_talk", body],
    "POST /api/v1/session/press-conference": ["submit_press_conference", body],
    "POST /api/v1/scouting/player-assignments": ["send_scout", body],
    "POST /api/v1/scouting/youth-assignments": ["start_youth_scouting", body],
    "GET /api/v1/matches/live": ["get_match_snapshot"],
    "POST /api/v1/matches/live": ["start_live_match", body],
    "POST /api/v1/matches/live/step": ["step_live_match", { minutes: body.minutes }],
    "POST /api/v1/matches/live/commands": ["apply_match_command", { command: body.command }],
    "POST /api/v1/matches/live/finish": ["finish_live_match"],
    "POST /api/v1/simulations/batch": ["run_sim_batch", { config: body }],
    "POST /api/v1/simulations/single": ["run_single_seeded_match", body],
    "GET /api/v1/manager-profiles": ["get_manager_profiles"],
    "POST /api/v1/manager-profiles": ["save_manager_profile", body],
    "POST /api/v1/portraits": ["generate_player_portrait", { request: body }],
    "POST /api/v1/portraits/prewarm": ["prewarm_player_portraits", { requests: body }],
  };
  const resolved = exact[`${method} ${path}`];
  if (resolved) [command, args] = resolved;

  if (!command && (match = path.match(/^\/api\/v1\/saves\/([^/]+)\/(load|delete)$/))) {
    command = match[2] === "load" ? "load_game" : "delete_save";
    args = { saveId: decode(match[1]) };
  } else if (!command && (match = path.match(/^\/api\/v1\/teams\/([^/]+)\/(squad|staff|finance|stats|matches)$/))) {
    const names = { squad: "get_squad", staff: "get_staff", finance: "get_finance_snapshot", stats: "get_team_stats_overview", matches: "get_team_match_history" } as const;
    command = names[match[2] as keyof typeof names];
    args = { teamId: decode(match[1]), ...(match[2] === "matches" ? { limit: Number(url.searchParams.get("limit") ?? 5) } : {}) };
  } else if (!command && (match = path.match(/^\/api\/v1\/jobs\/([^/]+)\/applications$/))) {
    command = "apply_for_job"; args = { teamId: decode(match[1]) };
  } else if (!command && path === "/api/v1/jobs") {
    command = "get_available_jobs";
  } else if (!command && (match = path.match(/^\/api\/v1\/staff\/([^/]+)(?:\/hire)?$/))) {
    command = method === "DELETE" ? "release_staff" : "hire_staff"; args = { staffId: decode(match[1]) };
  } else if (!command && (match = path.match(/^\/api\/v1\/messages\/([^/]+)\/read$/))) {
    command = "mark_message_read"; args = { messageId: decode(match[1]) };
  } else if (!command && path === "/api/v1/messages/read-all") {
    command = "mark_all_messages_read";
  } else if (!command && path === "/api/v1/messages/clear-old") {
    command = "clear_old_messages";
  } else if (!command && path === "/api/v1/messages/delete") {
    command = "delete_messages"; args = { messageIds: body.messageIds };
  } else if (!command && (match = path.match(/^\/api\/v1\/messages\/([^/]+)\/actions\/([^/]+)\/resolve$/))) {
    command = "resolve_message_action"; args = { messageId: decode(match[1]), actionId: decode(match[2]), optionId: body.optionId };
  } else if (!command && (match = path.match(/^\/api\/v1\/messages\/([^/]+)$/))) {
    command = "delete_message"; args = { messageId: decode(match[1]) };
  } else if (!command && (match = path.match(/^\/api\/v1\/players\/([^/]+)\/(stats|matches|squad-role|role|jersey-number|training-focus)$/))) {
    const names = { stats: "get_player_stats_overview", matches: "get_player_match_history", "squad-role": "set_player_squad_role", role: "set_player_role", "jersey-number": "assign_jersey_number", "training-focus": "set_player_training_focus" } as const;
    command = names[match[2] as keyof typeof names];
    args = { playerId: decode(match[1]), ...(match[2] === "matches" ? { limit: Number(url.searchParams.get("limit") ?? 5) } : body) };
  } else if (!command && (match = path.match(/^\/api\/v1\/players\/([^/]+)\/(transfer-list|loan-list|loan-buy-option)$/))) {
    const names = { "transfer-list": "toggle_transfer_list", "loan-list": "toggle_loan_list", "loan-buy-option": "exercise_loan_buy_option" } as const;
    command = names[match[2] as keyof typeof names]; args = { playerId: decode(match[1]) };
  } else if (!command && (match = path.match(/^\/api\/v1\/players\/([^/]+)\/(transfer-bids|loan-offers)(?:\/(preview))?$/))) {
    command = match[2] === "transfer-bids" ? (match[3] ? "preview_transfer_bid_financial_impact" : "make_transfer_bid") : "make_loan_offer";
    args = { playerId: decode(match[1]), ...body };
  } else if (!command && (match = path.match(/^\/api\/v1\/players\/([^/]+)\/(transfer-offers|loan-offers)\/([^/]+)\/(response|counter)$/))) {
    const loan = match[2] === "loan-offers";
    command = match[4] === "counter" ? (loan ? "counter_loan_offer" : "counter_offer") : (loan ? "respond_to_loan_offer" : "respond_to_offer");
    args = { playerId: decode(match[1]), offerId: decode(match[3]), ...body };
  } else if (!command && (match = path.match(/^\/api\/v1\/players\/([^/]+)\/contract\/(renewal|exit-intent|termination)(?:\/(preview))?$/))) {
    const part = match[2];
    command = part === "renewal" ? (match[3] ? "preview_renewal_financial_impact" : "propose_renewal") : part === "exit-intent" ? (method === "DELETE" ? "clear_contract_exit_intent" : "set_contract_exit_intent") : (method === "GET" ? "preview_contract_termination" : "terminate_contract_now");
    args = { playerId: decode(match[1]), ...body };
  } else if (!command && (match = path.match(/^\/api\/v1\/free-agents\/([^/]+)\/contract(?:\/(preview))?$/))) {
    command = match[2] ? "preview_free_agent_contract_impact" : "offer_free_agent_contract"; args = { playerId: decode(match[1]), ...body };
  } else if (!command && (match = path.match(/^\/api\/v1\/session\/facilities\/([^/]+)\/upgrade$/))) {
    command = "upgrade_facility"; args = { facility: decode(match[1]) };
  } else if (!command && (match = path.match(/^\/api\/v1\/scouting\/youth-assignments\/([^/]+)(?:\/scout)?$/))) {
    command = method === "DELETE" ? "cancel_youth_scouting" : "reassign_youth_scouting"; args = { assignmentId: decode(match[1]), ...body };
  } else if (!command && (match = path.match(/^\/api\/v1\/manager-profiles\/([^/]+)(?:\/(touch))?$/))) {
    command = match[2] ? "touch_manager_profile" : method === "DELETE" ? "delete_manager_profile" : "update_manager_profile"; args = { id: decode(match[1]), ...body };
  }

  if (!command) return new Response(JSON.stringify({ error: { key: "test.unmappedRoute", params: { method, path } } }), { status: 404, headers: { "content-type": "application/json" } });
  try {
    commandModulePromise ??= Promise.resolve(commandModule);
    const { invoke } = await commandModulePromise;
    const result = args === undefined ? await invoke(command) : await invoke(command, args);
    if (result === undefined) return new Response(null, { status: 204 });
    return new Response(JSON.stringify(result), { status: 200, headers: { "content-type": "application/json" } });
  } catch (error) {
    const key = error instanceof Error ? error.message : String(error);
    return new Response(JSON.stringify({ error: { key, params: {} } }), { status: 400, headers: { "content-type": "application/json" } });
  }
}

globalThis.fetch = commandBackedFetch;

// Polyfill localStorage for jsdom environment in Node 22+.
// Node 24+ removed the built-in localStorage implementation and now requires
// the --localstorage-file flag. Vitest's jsdom environment doesn't pass that
// flag, so we provide a minimal in-memory shim here.
if (typeof localStorage === "undefined" || localStorage === null) {
  const store: Record<string, string> = {};
  Object.defineProperty(globalThis, "localStorage", {
    value: {
      getItem(key: string) {
        return key in store ? store[key] : null;
      },
      setItem(key: string, value: string) {
        store[key] = value;
      },
      removeItem(key: string) {
        delete store[key];
      },
      clear() {
        for (const key of Object.keys(store)) {
          delete store[key];
        }
      },
      get length() {
        return Object.keys(store).length;
      },
      key(index: number) {
        const keys = Object.keys(store);
        return keys[index] ?? null;
      },
    },
    writable: false,
    configurable: true,
  });
}
