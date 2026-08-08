use domain::negotiation::NegotiationFeedback;
use std::sync::Arc;
use tauri::State;

use ofm_core::game::Game;
use ofm_core::state::StateManager;
use ofm_core::transfers::{
    LoanOfferDecision, TransferBidFinancialProjection, TransferNegotiationDecision,
};

#[cfg(test)]
const INVALID_YOUTH_SCOUTING_REGION_ERROR: &str = "be.error.transfers.invalidYouthScoutingRegion";
#[cfg(test)]
const INVALID_YOUTH_SCOUTING_OBJECTIVE_ERROR: &str =
    "be.error.transfers.invalidYouthScoutingObjective";
#[cfg(test)]
const INVALID_YOUTH_SCOUTING_TARGET_POSITION_ERROR: &str =
    "be.error.transfers.invalidYouthScoutingTargetPosition";

#[derive(Debug, Clone, serde::Serialize)]
pub struct TransferNegotiationCommandResponse {
    pub decision: TransferNegotiationDecision,
    pub suggested_fee: Option<u64>,
    pub is_terminal: bool,
    pub registration_date: Option<String>,
    pub feedback: NegotiationFeedback,
    pub game: Game,
}

#[derive(Debug, Clone, serde::Serialize)]
pub struct TransferBidFinancialProjectionCommandResponse {
    pub projection: TransferBidFinancialProjection,
}

#[derive(Debug, Clone, serde::Serialize)]
pub struct LoanOfferCommandResponse {
    pub decision: LoanOfferDecision,
    pub offer_id: String,
    pub suggested_wage_contribution_pct: Option<u8>,
    pub suggested_end_date: Option<String>,
    pub suggested_buy_option_fee: Option<u64>,
    pub is_terminal: bool,
    pub game: Game,
}

impl From<ofm_app::transfers::TransferNegotiationCommandResponse>
    for TransferNegotiationCommandResponse
{
    fn from(response: ofm_app::transfers::TransferNegotiationCommandResponse) -> Self {
        Self {
            decision: response.decision,
            suggested_fee: response.suggested_fee,
            is_terminal: response.is_terminal,
            registration_date: response.registration_date,
            feedback: response.feedback,
            game: response.game,
        }
    }
}

impl From<ofm_app::transfers::TransferBidFinancialProjectionCommandResponse>
    for TransferBidFinancialProjectionCommandResponse
{
    fn from(response: ofm_app::transfers::TransferBidFinancialProjectionCommandResponse) -> Self {
        Self {
            projection: response.projection,
        }
    }
}

impl From<ofm_app::transfers::LoanOfferCommandResponse> for LoanOfferCommandResponse {
    fn from(response: ofm_app::transfers::LoanOfferCommandResponse) -> Self {
        Self {
            decision: response.decision,
            offer_id: response.offer_id,
            suggested_wage_contribution_pct: response.suggested_wage_contribution_pct,
            suggested_end_date: response.suggested_end_date,
            suggested_buy_option_fee: response.suggested_buy_option_fee,
            is_terminal: response.is_terminal,
            game: response.game,
        }
    }
}

#[tauri::command]
pub fn toggle_transfer_list(
    state: State<'_, Arc<StateManager>>,
    player_id: String,
) -> Result<Game, String> {
    toggle_transfer_list_internal(&state, &player_id)
}

pub fn toggle_transfer_list_internal(
    state: &StateManager,
    player_id: &str,
) -> Result<Game, String> {
    ofm_app::transfers::toggle_transfer_list(state, player_id)
}

#[tauri::command]
pub fn toggle_loan_list(
    state: State<'_, Arc<StateManager>>,
    player_id: String,
) -> Result<Game, String> {
    toggle_loan_list_internal(&state, &player_id)
}

pub fn toggle_loan_list_internal(state: &StateManager, player_id: &str) -> Result<Game, String> {
    ofm_app::transfers::toggle_loan_list(state, player_id)
}

#[tauri::command]
pub fn make_transfer_bid(
    state: State<'_, Arc<StateManager>>,
    player_id: String,
    fee: u64,
) -> Result<TransferNegotiationCommandResponse, String> {
    make_transfer_bid_internal(&state, &player_id, fee)
}

#[tauri::command]
pub fn preview_transfer_bid_financial_impact(
    state: State<'_, Arc<StateManager>>,
    player_id: String,
    fee: u64,
) -> Result<TransferBidFinancialProjectionCommandResponse, String> {
    preview_transfer_bid_financial_impact_internal(&state, &player_id, fee)
}

pub fn make_transfer_bid_internal(
    state: &StateManager,
    player_id: &str,
    fee: u64,
) -> Result<TransferNegotiationCommandResponse, String> {
    ofm_app::transfers::make_transfer_bid(state, player_id, fee).map(Into::into)
}

#[tauri::command]
pub fn make_loan_offer(
    state: State<'_, Arc<StateManager>>,
    player_id: String,
    end_date: String,
    wage_contribution_pct: u8,
    buy_option_fee: Option<u64>,
) -> Result<LoanOfferCommandResponse, String> {
    make_loan_offer_internal(
        &state,
        &player_id,
        &end_date,
        wage_contribution_pct,
        buy_option_fee,
    )
}

pub fn make_loan_offer_internal(
    state: &StateManager,
    player_id: &str,
    end_date: &str,
    wage_contribution_pct: u8,
    buy_option_fee: Option<u64>,
) -> Result<LoanOfferCommandResponse, String> {
    ofm_app::transfers::make_loan_offer(
        state,
        player_id,
        end_date,
        wage_contribution_pct,
        buy_option_fee,
    )
    .map(Into::into)
}

#[tauri::command]
pub fn exercise_loan_buy_option(
    state: State<'_, Arc<StateManager>>,
    player_id: String,
) -> Result<Game, String> {
    exercise_loan_buy_option_internal(&state, &player_id)
}

pub fn exercise_loan_buy_option_internal(
    state: &StateManager,
    player_id: &str,
) -> Result<Game, String> {
    ofm_app::transfers::exercise_loan_buy_option(state, player_id)
}

pub fn preview_transfer_bid_financial_impact_internal(
    state: &StateManager,
    player_id: &str,
    fee: u64,
) -> Result<TransferBidFinancialProjectionCommandResponse, String> {
    ofm_app::transfers::preview_transfer_bid_financial_impact(state, player_id, fee).map(Into::into)
}

#[tauri::command]
pub fn respond_to_offer(
    state: State<'_, Arc<StateManager>>,
    player_id: String,
    offer_id: String,
    accept: bool,
) -> Result<Game, String> {
    respond_to_offer_internal(&state, &player_id, &offer_id, accept)
}

pub fn respond_to_offer_internal(
    state: &StateManager,
    player_id: &str,
    offer_id: &str,
    accept: bool,
) -> Result<Game, String> {
    ofm_app::transfers::respond_to_offer(state, player_id, offer_id, accept)
}

#[tauri::command]
pub fn respond_to_loan_offer(
    state: State<'_, Arc<StateManager>>,
    player_id: String,
    offer_id: String,
    accept: bool,
) -> Result<Game, String> {
    respond_to_loan_offer_internal(&state, &player_id, &offer_id, accept)
}

pub fn respond_to_loan_offer_internal(
    state: &StateManager,
    player_id: &str,
    offer_id: &str,
    accept: bool,
) -> Result<Game, String> {
    ofm_app::transfers::respond_to_loan_offer(state, player_id, offer_id, accept)
}

#[tauri::command]
pub fn counter_loan_offer(
    state: State<'_, Arc<StateManager>>,
    player_id: String,
    offer_id: String,
    end_date: String,
    wage_contribution_pct: u8,
    buy_option_fee: Option<u64>,
) -> Result<LoanOfferCommandResponse, String> {
    counter_loan_offer_internal(
        &state,
        &player_id,
        &offer_id,
        &end_date,
        wage_contribution_pct,
        buy_option_fee,
    )
}

pub fn counter_loan_offer_internal(
    state: &StateManager,
    player_id: &str,
    offer_id: &str,
    end_date: &str,
    wage_contribution_pct: u8,
    buy_option_fee: Option<u64>,
) -> Result<LoanOfferCommandResponse, String> {
    ofm_app::transfers::counter_loan_offer(
        state,
        player_id,
        offer_id,
        end_date,
        wage_contribution_pct,
        buy_option_fee,
    )
    .map(Into::into)
}

#[tauri::command]
pub fn counter_offer(
    state: State<'_, Arc<StateManager>>,
    player_id: String,
    offer_id: String,
    requested_fee: u64,
) -> Result<TransferNegotiationCommandResponse, String> {
    counter_offer_internal(&state, &player_id, &offer_id, requested_fee)
}

pub fn counter_offer_internal(
    state: &StateManager,
    player_id: &str,
    offer_id: &str,
    requested_fee: u64,
) -> Result<TransferNegotiationCommandResponse, String> {
    ofm_app::transfers::counter_offer(state, player_id, offer_id, requested_fee).map(Into::into)
}

#[tauri::command]
pub fn send_scout(
    state: State<'_, Arc<StateManager>>,
    scout_id: String,
    player_id: String,
) -> Result<Game, String> {
    ofm_app::transfers::send_scout(&state, &scout_id, &player_id)
}

#[tauri::command]
pub fn start_youth_scouting(
    state: State<'_, Arc<StateManager>>,
    scout_id: String,
    region: Option<String>,
    objective: Option<String>,
    target_position: Option<String>,
) -> Result<Game, String> {
    ofm_app::transfers::start_youth_scouting(
        &state,
        &scout_id,
        region.as_deref(),
        objective.as_deref(),
        target_position.as_deref(),
    )
}

#[tauri::command]
pub fn cancel_youth_scouting(
    state: State<'_, Arc<StateManager>>,
    assignment_id: String,
) -> Result<Game, String> {
    ofm_app::transfers::cancel_youth_scouting(&state, &assignment_id)
}

#[tauri::command]
pub fn reassign_youth_scouting(
    state: State<'_, Arc<StateManager>>,
    assignment_id: String,
    scout_id: String,
) -> Result<Game, String> {
    ofm_app::transfers::reassign_youth_scouting(&state, &assignment_id, &scout_id)
}

#[cfg(test)]
fn parse_youth_region(value: Option<&str>) -> Result<ofm_core::game::YouthScoutingRegion, String> {
    ofm_app::transfers::parse_youth_region(value)
}

#[cfg(test)]
fn parse_youth_objective(
    value: Option<&str>,
) -> Result<ofm_core::game::YouthScoutingObjective, String> {
    ofm_app::transfers::parse_youth_objective(value)
}

#[cfg(test)]
fn parse_youth_target_position(
    value: Option<&str>,
) -> Result<Option<domain::player::Position>, String> {
    ofm_app::transfers::parse_youth_target_position(value)
}

#[cfg(test)]
mod tests {
    use super::{
        counter_loan_offer_internal, counter_offer_internal, exercise_loan_buy_option_internal,
        make_loan_offer_internal, make_transfer_bid_internal,
        preview_transfer_bid_financial_impact_internal, respond_to_loan_offer_internal,
        respond_to_offer_internal, toggle_loan_list_internal, toggle_transfer_list_internal,
    };
    use chrono::{TimeZone, Utc};
    use domain::manager::Manager;
    use domain::player::{
        ActiveLoan, LoanOffer, LoanOfferStatus, Player, PlayerAttributes, Position, TransferOffer,
        TransferOfferStatus,
    };
    use domain::season::TransferWindowStatus;
    use domain::team::Team;
    use ofm_core::clock::GameClock;
    use ofm_core::game::Game;
    use ofm_core::state::StateManager;
    use ofm_core::transfers::{LoanOfferDecision, TransferNegotiationDecision};

    fn default_attrs() -> PlayerAttributes {
        PlayerAttributes {
            pace: 60,
            stamina: 60,
            strength: 60,
            agility: 60,
            passing: 60,
            shooting: 60,
            tackling: 60,
            dribbling: 60,
            defending: 60,
            positioning: 60,
            vision: 60,
            decisions: 60,
            composure: 60,
            aggression: 60,
            teamwork: 60,
            leadership: 60,
            handling: 30,
            reflexes: 30,
            aerial: 60,
        }
    }

    fn make_user_team() -> Team {
        let mut team = Team::new(
            "team-1".to_string(),
            "User FC".to_string(),
            "USR".to_string(),
            "England".to_string(),
            "London".to_string(),
            "User Ground".to_string(),
            25_000,
        );
        team.finance = 5_000_000;
        team.transfer_budget = 2_000_000;
        team.manager_id = Some("manager-1".to_string());
        team
    }

    fn make_buyer_team() -> Team {
        let mut team = Team::new(
            "team-2".to_string(),
            "Buyer FC".to_string(),
            "BUY".to_string(),
            "England".to_string(),
            "Liverpool".to_string(),
            "Buyer Ground".to_string(),
            28_000,
        );
        team.finance = 6_000_000;
        team.transfer_budget = 3_000_000;
        team
    }

    fn make_player_with_offer() -> Player {
        let mut player = Player::new(
            "player-1".to_string(),
            "P. One".to_string(),
            "Player One".to_string(),
            "2000-01-01".to_string(),
            "England".to_string(),
            Position::Forward,
            default_attrs(),
        );
        player.team_id = Some("team-1".to_string());
        player.contract_end = Some("2028-06-30".to_string());
        player.market_value = 1_000_000;
        player.transfer_offers.push(TransferOffer {
            id: "offer-1".to_string(),
            from_team_id: "team-2".to_string(),
            fee: 900_000,
            wage_offered: 0,
            last_manager_fee: None,
            negotiation_round: 1,
            suggested_counter_fee: None,
            status: TransferOfferStatus::Pending,
            date: "2026-08-01".to_string(),
            registration_date: None,
        });
        player
    }

    fn make_game() -> Game {
        let clock = GameClock::new(Utc.with_ymd_and_hms(2026, 8, 1, 12, 0, 0).unwrap());
        let mut manager = Manager::new(
            "manager-1".to_string(),
            "Test".to_string(),
            "Manager".to_string(),
            "1980-01-01".to_string(),
            "England".to_string(),
        );
        manager.hire("team-1".to_string());

        let mut game = Game::new(
            clock,
            manager,
            vec![make_user_team(), make_buyer_team()],
            vec![make_player_with_offer()],
            vec![],
            vec![],
        );
        game.season_context.transfer_window.status = TransferWindowStatus::Open;
        game
    }

    fn make_bid_target_player() -> Player {
        let mut player = Player::new(
            "player-2".to_string(),
            "P. Two".to_string(),
            "Player Two".to_string(),
            "2000-01-01".to_string(),
            "England".to_string(),
            Position::Forward,
            default_attrs(),
        );
        player.team_id = Some("team-2".to_string());
        player.contract_end = Some("2028-06-30".to_string());
        player.market_value = 1_000_000;
        player.wage = 52_000;
        player.morale = 35;
        player.stats.appearances = 1;
        player
    }

    fn make_bid_game() -> Game {
        let clock = GameClock::new(Utc.with_ymd_and_hms(2026, 8, 1, 12, 0, 0).unwrap());
        let mut manager = Manager::new(
            "manager-1".to_string(),
            "Test".to_string(),
            "Manager".to_string(),
            "1980-01-01".to_string(),
            "England".to_string(),
        );
        manager.hire("team-1".to_string());

        let mut game = Game::new(
            clock,
            manager,
            vec![make_user_team(), make_buyer_team()],
            vec![make_bid_target_player()],
            vec![],
            vec![],
        );
        game.season_context.transfer_window.status = TransferWindowStatus::Open;
        game.teams[0].reputation = 700;
        game.teams[1].reputation = 350;
        game
    }

    #[test]
    fn counter_offer_internal_returns_payload_and_updates_state() {
        let state = StateManager::new();
        state.set_game(make_game());

        let response =
            counter_offer_internal(&state, "player-1", "offer-1", 1_050_000).expect("response");

        assert_eq!(response.decision, TransferNegotiationDecision::Accepted);
        assert_eq!(response.game.players[0].team_id.as_deref(), Some("team-2"));
        assert_eq!(
            response.game.players[0].transfer_offers[0].status,
            TransferOfferStatus::Accepted
        );

        let stored_game = state.get_game(|game| game.clone()).expect("stored game");
        assert_eq!(
            stored_game
                .players
                .iter()
                .find(|player| player.id == "player-1")
                .and_then(|player| player.team_id.clone())
                .as_deref(),
            Some("team-2")
        );
    }

    #[test]
    fn make_transfer_bid_internal_returns_payload_and_updates_state() {
        let state = StateManager::new();
        state.set_game(make_bid_game());

        let response = make_transfer_bid_internal(&state, "player-2", 1_050_000).expect("response");

        assert_eq!(response.decision, TransferNegotiationDecision::Accepted);
        assert_eq!(response.game.players[0].team_id.as_deref(), Some("team-1"));
        assert_eq!(
            response.game.players[0].transfer_offers[0].status,
            TransferOfferStatus::Accepted
        );

        let stored_game = state.get_game(|game| game.clone()).expect("stored game");
        assert_eq!(
            stored_game
                .players
                .iter()
                .find(|player| player.id == "player-2")
                .and_then(|player| player.team_id.clone())
                .as_deref(),
            Some("team-1")
        );
    }

    #[test]
    fn make_transfer_bid_internal_preserves_scheduled_registration_date() {
        let state = StateManager::new();
        let mut game = make_bid_game();
        game.clock.current_date = Utc.with_ymd_and_hms(2026, 12, 20, 12, 0, 0).unwrap();
        game.season_context.transfer_window.status = TransferWindowStatus::Closed;
        game.season_context.transfer_window.opens_on = Some("2027-01-01".to_string());
        state.set_game(game);

        let response = make_transfer_bid_internal(&state, "player-2", 1_050_000).expect("response");

        assert_eq!(response.decision, TransferNegotiationDecision::Accepted);
        assert_eq!(response.registration_date.as_deref(), Some("2027-01-01"));
        assert_eq!(response.game.players[0].team_id.as_deref(), Some("team-2"));
        assert_eq!(
            response.game.players[0].transfer_offers[0].status,
            TransferOfferStatus::PendingRegistration
        );
        assert_eq!(
            response.game.players[0].transfer_offers[0]
                .registration_date
                .as_deref(),
            Some("2027-01-01")
        );
    }

    #[test]
    fn make_loan_offer_internal_returns_payload_and_updates_state() {
        let state = StateManager::new();
        let mut game = make_bid_game();
        game.players[0].loan_listed = true;
        state.set_game(game);

        let response = make_loan_offer_internal(&state, "player-2", "2027-01-01", 100, None)
            .expect("response");

        assert_eq!(response.decision, LoanOfferDecision::Accepted);
        assert_eq!(response.game.players[0].team_id.as_deref(), Some("team-1"));
        assert!(response.game.players[0].active_loan.is_some());
        assert_eq!(
            response.game.players[0].loan_offers[0].status,
            LoanOfferStatus::Accepted
        );

        let stored_game = state.get_game(|game| game.clone()).expect("stored game");
        assert_eq!(
            stored_game
                .players
                .iter()
                .find(|player| player.id == "player-2")
                .and_then(|player| player.active_loan.as_ref())
                .map(|loan| loan.parent_team_id.as_str()),
            Some("team-2")
        );
    }

    #[test]
    fn exercise_loan_buy_option_internal_updates_state() {
        let state = StateManager::new();
        let mut game = make_bid_game();
        game.players[0].loan_listed = true;
        state.set_game(game);

        make_loan_offer_internal(&state, "player-2", "2027-01-01", 100, Some(1_000_000))
            .expect("loan-to-buy offer");
        let response =
            exercise_loan_buy_option_internal(&state, "player-2").expect("exercise option");

        let player = response
            .players
            .iter()
            .find(|player| player.id == "player-2")
            .expect("player should exist");
        assert_eq!(player.team_id.as_deref(), Some("team-1"));
        assert!(player.active_loan.is_none());

        let stored_game = state.get_game(|game| game.clone()).expect("stored game");
        assert_eq!(
            stored_game
                .players
                .iter()
                .find(|player| player.id == "player-2")
                .and_then(|player| player.active_loan.as_ref()),
            None
        );
    }

    #[test]
    fn make_transfer_bid_internal_can_return_counter_offer_feedback() {
        let state = StateManager::new();
        state.set_game(make_bid_game());

        let response = make_transfer_bid_internal(&state, "player-2", 900_000).expect("response");

        assert_eq!(response.decision, TransferNegotiationDecision::CounterOffer);
        assert_eq!(response.suggested_fee, Some(950_000));
        assert!(!response.is_terminal);
        assert_eq!(response.feedback.round, 1);

        let stored_game = state.get_game(|game| game.clone()).expect("stored game");
        assert_eq!(
            stored_game
                .players
                .iter()
                .find(|player| player.id == "player-2")
                .and_then(|player| player.team_id.clone())
                .as_deref(),
            Some("team-2")
        );
    }

    #[test]
    fn make_transfer_bid_internal_uses_existing_negotiation_round_on_follow_up_bid() {
        let state = StateManager::new();
        state.set_game(make_bid_game());

        let first = make_transfer_bid_internal(&state, "player-2", 900_000).expect("first bid");
        assert_eq!(first.decision, TransferNegotiationDecision::CounterOffer);
        assert_eq!(first.feedback.round, 1);

        let second = make_transfer_bid_internal(&state, "player-2", 950_000).expect("second bid");

        assert_eq!(second.decision, TransferNegotiationDecision::Accepted);
        assert_eq!(second.feedback.round, 2);
        assert_eq!(second.game.players[0].team_id.as_deref(), Some("team-1"));
    }

    #[test]
    fn respond_to_offer_internal_returns_game_and_updates_state() {
        let state = StateManager::new();
        state.set_game(make_game());

        let response =
            respond_to_offer_internal(&state, "player-1", "offer-1", false).expect("response");

        let player = response
            .players
            .iter()
            .find(|player| player.id == "player-1")
            .expect("player should exist");
        assert_eq!(player.team_id.as_deref(), Some("team-1"));
        assert_eq!(
            player.transfer_offers[0].status,
            TransferOfferStatus::Rejected
        );

        let stored_game = state.get_game(|game| game.clone()).expect("stored game");
        let stored_player = stored_game
            .players
            .iter()
            .find(|player| player.id == "player-1")
            .expect("stored player should exist");
        assert_eq!(stored_player.team_id.as_deref(), Some("team-1"));
        assert_eq!(
            stored_player.transfer_offers[0].status,
            TransferOfferStatus::Rejected
        );
    }

    #[test]
    fn respond_to_loan_offer_internal_returns_game_and_updates_state() {
        let state = StateManager::new();
        let mut game = make_game();
        game.players[0].loan_listed = true;
        game.players[0].loan_offers.push(LoanOffer {
            id: "loan-offer-1".to_string(),
            from_team_id: "team-2".to_string(),
            parent_team_id: "team-1".to_string(),
            start_date: "2026-08-01".to_string(),
            end_date: "2027-01-01".to_string(),
            wage_contribution_pct: 75,
            buy_option_fee: None,
            last_manager_wage_contribution_pct: None,
            last_manager_end_date: None,
            last_manager_buy_option_fee: None,
            negotiation_round: 1,
            suggested_wage_contribution_pct: None,
            suggested_end_date: None,
            suggested_buy_option_fee: None,
            status: LoanOfferStatus::Pending,
            date: "2026-08-01".to_string(),
        });
        state.set_game(game);

        let response = respond_to_loan_offer_internal(&state, "player-1", "loan-offer-1", true)
            .expect("response");

        let player = response
            .players
            .iter()
            .find(|player| player.id == "player-1")
            .expect("player should exist");
        assert_eq!(player.team_id.as_deref(), Some("team-2"));
        assert_eq!(player.loan_offers[0].status, LoanOfferStatus::Accepted);
        assert!(player.active_loan.is_some());

        let stored_game = state.get_game(|game| game.clone()).expect("stored game");
        let stored_player = stored_game
            .players
            .iter()
            .find(|player| player.id == "player-1")
            .expect("stored player should exist");
        assert_eq!(stored_player.team_id.as_deref(), Some("team-2"));
        assert!(stored_player.active_loan.is_some());
    }

    #[test]
    fn counter_loan_offer_internal_returns_payload_and_updates_state() {
        let state = StateManager::new();
        let mut game = make_game();
        game.players[0].loan_listed = true;
        game.players[0].wage = 520_000;
        game.players[0].ovr = 68;
        game.players[0].potential = 78;
        game.teams[1].finance = 6_000_000;
        game.players[0].loan_offers.push(LoanOffer {
            id: "loan-offer-counter".to_string(),
            from_team_id: "team-2".to_string(),
            parent_team_id: "team-1".to_string(),
            start_date: "2026-08-01".to_string(),
            end_date: "2027-01-01".to_string(),
            wage_contribution_pct: 65,
            buy_option_fee: None,
            last_manager_wage_contribution_pct: None,
            last_manager_end_date: None,
            last_manager_buy_option_fee: None,
            negotiation_round: 1,
            suggested_wage_contribution_pct: None,
            suggested_end_date: None,
            suggested_buy_option_fee: None,
            status: LoanOfferStatus::Pending,
            date: "2026-08-01".to_string(),
        });
        state.set_game(game);

        let response = counter_loan_offer_internal(
            &state,
            "player-1",
            "loan-offer-counter",
            "2027-01-01",
            85,
            None,
        )
        .expect("response");

        assert_eq!(response.decision, LoanOfferDecision::Accepted);
        assert_eq!(response.game.players[0].team_id.as_deref(), Some("team-2"));
        assert_eq!(
            response.game.players[0].loan_offers[0].last_manager_wage_contribution_pct,
            Some(85)
        );

        let stored_game = state.get_game(|game| game.clone()).expect("stored game");
        let stored_player = stored_game
            .players
            .iter()
            .find(|player| player.id == "player-1")
            .expect("stored player should exist");
        assert_eq!(stored_player.team_id.as_deref(), Some("team-2"));
        assert!(stored_player.active_loan.is_some());
    }

    #[test]
    fn toggle_transfer_list_internal_updates_state() {
        let state = StateManager::new();
        state.set_game(make_game());

        let response = toggle_transfer_list_internal(&state, "player-1").expect("response");

        let player = response
            .players
            .iter()
            .find(|player| player.id == "player-1")
            .expect("player should exist");
        assert!(player.transfer_listed);

        let stored_game = state.get_game(|game| game.clone()).expect("stored game");
        let stored_player = stored_game
            .players
            .iter()
            .find(|player| player.id == "player-1")
            .expect("stored player should exist");
        assert!(stored_player.transfer_listed);
    }

    #[test]
    fn toggle_loan_list_internal_updates_state() {
        let state = StateManager::new();
        state.set_game(make_game());

        let response = toggle_loan_list_internal(&state, "player-1").expect("response");

        let player = response
            .players
            .iter()
            .find(|player| player.id == "player-1")
            .expect("player should exist");
        assert!(player.loan_listed);

        let stored_game = state.get_game(|game| game.clone()).expect("stored game");
        let stored_player = stored_game
            .players
            .iter()
            .find(|player| player.id == "player-1")
            .expect("stored player should exist");
        assert!(stored_player.loan_listed);
    }

    #[test]
    fn toggle_loan_list_internal_rejects_other_club_player() {
        let state = StateManager::new();
        state.set_game(make_bid_game());

        let error = toggle_loan_list_internal(&state, "player-2")
            .expect_err("loan listing another club's player should fail");

        assert_eq!(error, "be.error.transfers.playerNotOwnedByUser");
        let stored_game = state.get_game(|game| game.clone()).expect("stored game");
        let stored_player = stored_game
            .players
            .iter()
            .find(|player| player.id == "player-2")
            .expect("stored player should exist");
        assert!(!stored_player.loan_listed);
    }

    #[test]
    fn toggle_loan_list_internal_rejects_active_loan_player() {
        let state = StateManager::new();
        let mut game = make_game();
        game.players[0].active_loan = Some(ActiveLoan {
            parent_team_id: "team-1".to_string(),
            loan_team_id: "team-2".to_string(),
            start_date: "2026-08-01".to_string(),
            end_date: "2027-01-01".to_string(),
            wage_contribution_pct: 75,
            buy_option_fee: None,
            loan_start_minutes: 0,
            loan_start_appearances: 0,
            development_reported_minutes: 0,
            development_reported_appearances: 0,
        });
        state.set_game(game);

        let error = toggle_loan_list_internal(&state, "player-1")
            .expect_err("active loan player should not be loan-listed");

        assert_eq!(error, "be.error.transfers.playerAlreadyLoaned");
        let stored_game = state.get_game(|game| game.clone()).expect("stored game");
        let stored_player = stored_game
            .players
            .iter()
            .find(|player| player.id == "player-1")
            .expect("stored player should exist");
        assert!(!stored_player.loan_listed);
    }

    #[test]
    fn toggle_loan_list_internal_rejects_pending_loan_registration_player() {
        let state = StateManager::new();
        let mut game = make_game();
        game.players[0].loan_offers.push(LoanOffer {
            id: "pending-loan-registration".to_string(),
            from_team_id: "team-2".to_string(),
            parent_team_id: "team-1".to_string(),
            start_date: "2026-09-01".to_string(),
            end_date: "2027-01-01".to_string(),
            wage_contribution_pct: 75,
            buy_option_fee: None,
            last_manager_wage_contribution_pct: None,
            last_manager_end_date: None,
            last_manager_buy_option_fee: None,
            negotiation_round: 1,
            suggested_wage_contribution_pct: None,
            suggested_end_date: None,
            suggested_buy_option_fee: None,
            status: LoanOfferStatus::PendingRegistration,
            date: "2026-08-01".to_string(),
        });
        state.set_game(game);

        let error = toggle_loan_list_internal(&state, "player-1")
            .expect_err("pending loan registration player should not be loan-listed");

        assert_eq!(error, "be.error.transfers.playerAlreadyLoaned");
        let stored_game = state.get_game(|game| game.clone()).expect("stored game");
        let stored_player = stored_game
            .players
            .iter()
            .find(|player| player.id == "player-1")
            .expect("stored player should exist");
        assert!(!stored_player.loan_listed);
    }

    #[test]
    fn preview_transfer_bid_financial_impact_internal_returns_projection() {
        let state = StateManager::new();
        state.set_game(make_bid_game());

        let response =
            preview_transfer_bid_financial_impact_internal(&state, "player-2", 1_000_000)
                .expect("response");

        assert_eq!(response.projection.transfer_budget_before, 2_000_000);
        assert_eq!(response.projection.transfer_budget_after, 1_000_000);
        assert_eq!(response.projection.finance_before, 5_000_000);
        assert_eq!(response.projection.finance_after, 4_000_000);
        assert!(!response.projection.exceeds_transfer_budget);
        assert!(!response.projection.exceeds_finance);
        // Window is open in the fixture — the debit fires today, no deferred
        // registration date to surface.
        assert!(response.projection.pending_registration_date.is_none());
        // Weekly wage figures are the annual ones divided by 52 (#300).
        assert_eq!(
            response.projection.current_weekly_wage_spend,
            response.projection.annual_wage_bill_before / 52
        );
        assert_eq!(
            response.projection.projected_weekly_wage_spend,
            response.projection.annual_wage_bill_after / 52
        );
        assert_eq!(
            response.projection.weekly_wage_budget,
            response.projection.annual_wage_budget / 52
        );
        // Target's annual wage is 52_000 → exactly 1_000/week.
        assert_eq!(response.projection.incoming_player_weekly_wage, 1_000);
    }

    #[test]
    fn preview_transfer_bid_financial_impact_reports_pending_registration_date_when_window_closed()
    {
        let state = StateManager::new();
        let mut game = make_bid_game();
        game.clock.current_date = Utc.with_ymd_and_hms(2026, 12, 20, 12, 0, 0).unwrap();
        game.season_context.transfer_window.status = TransferWindowStatus::Closed;
        game.season_context.transfer_window.opens_on = Some("2027-01-02".to_string());
        state.set_game(game);

        let response =
            preview_transfer_bid_financial_impact_internal(&state, "player-2", 1_000_000)
                .expect("response");

        assert_eq!(
            response.projection.pending_registration_date.as_deref(),
            Some("2027-01-02"),
        );
    }

    #[test]
    fn parse_youth_region_returns_backend_key_when_value_is_unsupported() {
        let result = super::parse_youth_region(Some("Intergalactic"));

        assert_eq!(
            result.unwrap_err(),
            super::INVALID_YOUTH_SCOUTING_REGION_ERROR
        );
    }

    #[test]
    fn parse_youth_objective_returns_backend_key_when_value_is_unsupported() {
        let result = super::parse_youth_objective(Some("WonderkidOnly"));

        assert_eq!(
            result.unwrap_err(),
            super::INVALID_YOUTH_SCOUTING_OBJECTIVE_ERROR
        );
    }

    #[test]
    fn parse_youth_target_position_returns_backend_key_when_value_is_unsupported() {
        let result = super::parse_youth_target_position(Some("Sweeper"));

        assert_eq!(
            result.unwrap_err(),
            super::INVALID_YOUTH_SCOUTING_TARGET_POSITION_ERROR
        );
    }

    #[test]
    fn parse_youth_target_position_accepts_goalkeeper() {
        let result = super::parse_youth_target_position(Some("Goalkeeper"));

        assert_eq!(result.unwrap(), Some(Position::Goalkeeper));
    }
}
