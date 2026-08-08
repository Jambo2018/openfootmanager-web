use domain::negotiation::NegotiationFeedback;
use domain::player::{LoanOfferStatus, Position};
use log::info;
use ofm_core::game::{Game, YouthScoutingObjective, YouthScoutingRegion};
use ofm_core::state::StateManager;
use ofm_core::transfers::{
    LoanOfferDecision, LoanOfferOutcome, TransferBidFinancialProjection,
    TransferNegotiationDecision, TransferNegotiationOutcome,
};

use crate::squad::mutate_active_game;

pub const INVALID_YOUTH_SCOUTING_REGION_ERROR: &str =
    "be.error.transfers.invalidYouthScoutingRegion";
pub const INVALID_YOUTH_SCOUTING_OBJECTIVE_ERROR: &str =
    "be.error.transfers.invalidYouthScoutingObjective";
pub const INVALID_YOUTH_SCOUTING_TARGET_POSITION_ERROR: &str =
    "be.error.transfers.invalidYouthScoutingTargetPosition";
const ERR_PLAYER_NOT_OWNED_BY_USER: &str = "be.error.transfers.playerNotOwnedByUser";
const ERR_PLAYER_ALREADY_LOANED: &str = "be.error.transfers.playerAlreadyLoaned";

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

fn player_has_active_or_pending_loan(player: &domain::player::Player) -> bool {
    player.active_loan.is_some()
        || player
            .loan_offers
            .iter()
            .any(|offer| offer.status == LoanOfferStatus::PendingRegistration)
}

pub fn toggle_transfer_list(state: &StateManager, player_id: &str) -> Result<Game, String> {
    info!("[app] toggle_transfer_list: player_id={player_id}");
    mutate_active_game(state, |game| {
        let player = game
            .players
            .iter_mut()
            .find(|player| player.id == player_id)
            .ok_or_else(|| "be.error.playerNotFound".to_string())?;
        player.transfer_listed = !player.transfer_listed;
        Ok(())
    })
}

pub fn toggle_loan_list(state: &StateManager, player_id: &str) -> Result<Game, String> {
    info!("[app] toggle_loan_list: player_id={player_id}");
    mutate_active_game(state, |game| {
        let user_team_id = game
            .manager
            .team_id
            .clone()
            .ok_or_else(|| "be.error.noTeamAssigned".to_string())?;
        let player = game
            .players
            .iter_mut()
            .find(|player| player.id == player_id)
            .ok_or_else(|| "be.error.playerNotFound".to_string())?;

        if player.team_id.as_deref() != Some(user_team_id.as_str()) {
            return Err(ERR_PLAYER_NOT_OWNED_BY_USER.to_string());
        }
        if player_has_active_or_pending_loan(player) {
            return Err(ERR_PLAYER_ALREADY_LOANED.to_string());
        }

        player.loan_listed = !player.loan_listed;
        Ok(())
    })
}

pub fn make_transfer_bid(
    state: &StateManager,
    player_id: &str,
    fee: u64,
) -> Result<TransferNegotiationCommandResponse, String> {
    info!("[app] make_transfer_bid: player_id={player_id}, fee={fee}");
    state
        .update_game(|game| {
            let result = ofm_core::transfers::make_transfer_bid(game, player_id, fee)?;
            Ok(map_transfer_negotiation_response(result, game.clone()))
        })
        .unwrap_or_else(|| Err("be.error.noActiveGameSession".to_string()))
}

pub fn preview_transfer_bid_financial_impact(
    state: &StateManager,
    player_id: &str,
    fee: u64,
) -> Result<TransferBidFinancialProjectionCommandResponse, String> {
    info!("[app] preview_transfer_bid_financial_impact: player_id={player_id}, fee={fee}");
    let projection = state
        .get_game(|game| {
            ofm_core::transfers::project_transfer_bid_financial_impact(game, player_id, fee)
        })
        .ok_or_else(|| "be.error.noActiveGameSession".to_string())??;
    Ok(TransferBidFinancialProjectionCommandResponse { projection })
}

pub fn make_loan_offer(
    state: &StateManager,
    player_id: &str,
    end_date: &str,
    wage_contribution_pct: u8,
    buy_option_fee: Option<u64>,
) -> Result<LoanOfferCommandResponse, String> {
    info!(
        "[app] make_loan_offer: player_id={player_id}, end_date={end_date}, wage_contribution_pct={wage_contribution_pct}, buy_option_fee={buy_option_fee:?}"
    );
    let mut game = state
        .get_game(Clone::clone)
        .ok_or_else(|| "be.error.noActiveGameSession".to_string())?;
    let result = ofm_core::transfers::make_loan_offer(
        &mut game,
        player_id,
        end_date,
        wage_contribution_pct,
        buy_option_fee,
    )?;
    state.set_game(game.clone());
    Ok(map_loan_offer_response(result, game))
}

pub fn exercise_loan_buy_option(state: &StateManager, player_id: &str) -> Result<Game, String> {
    info!("[app] exercise_loan_buy_option: player_id={player_id}");
    let mut game = state
        .get_game(Clone::clone)
        .ok_or_else(|| "be.error.noActiveGameSession".to_string())?;
    ofm_core::transfers::exercise_loan_buy_option(&mut game, player_id)?;
    state.set_game(game.clone());
    Ok(game)
}

pub fn respond_to_offer(
    state: &StateManager,
    player_id: &str,
    offer_id: &str,
    accept: bool,
) -> Result<Game, String> {
    info!("[app] respond_to_offer: player_id={player_id}, offer_id={offer_id}, accept={accept}");
    mutate_active_game(state, |game| {
        ofm_core::transfers::respond_to_offer(game, player_id, offer_id, accept)
    })
}

pub fn respond_to_loan_offer(
    state: &StateManager,
    player_id: &str,
    offer_id: &str,
    accept: bool,
) -> Result<Game, String> {
    info!(
        "[app] respond_to_loan_offer: player_id={player_id}, offer_id={offer_id}, accept={accept}"
    );
    let mut game = state
        .get_game(Clone::clone)
        .ok_or_else(|| "be.error.noActiveGameSession".to_string())?;
    ofm_core::transfers::respond_to_loan_offer(&mut game, player_id, offer_id, accept)?;
    state.set_game(game.clone());
    Ok(game)
}

pub fn counter_loan_offer(
    state: &StateManager,
    player_id: &str,
    offer_id: &str,
    end_date: &str,
    wage_contribution_pct: u8,
    buy_option_fee: Option<u64>,
) -> Result<LoanOfferCommandResponse, String> {
    info!(
        "[app] counter_loan_offer: player_id={player_id}, offer_id={offer_id}, end_date={end_date}, wage_contribution_pct={wage_contribution_pct}, buy_option_fee={buy_option_fee:?}"
    );
    let mut game = state
        .get_game(Clone::clone)
        .ok_or_else(|| "be.error.noActiveGameSession".to_string())?;
    let result = ofm_core::transfers::counter_loan_offer(
        &mut game,
        player_id,
        offer_id,
        end_date,
        wage_contribution_pct,
        buy_option_fee,
    )?;
    state.set_game(game.clone());
    Ok(map_loan_offer_response(result, game))
}

pub fn counter_offer(
    state: &StateManager,
    player_id: &str,
    offer_id: &str,
    requested_fee: u64,
) -> Result<TransferNegotiationCommandResponse, String> {
    info!(
        "[app] counter_offer: player_id={player_id}, offer_id={offer_id}, requested_fee={requested_fee}"
    );
    state
        .update_game(|game| {
            let result =
                ofm_core::transfers::counter_offer(game, player_id, offer_id, requested_fee)?;
            Ok(map_transfer_negotiation_response(result, game.clone()))
        })
        .unwrap_or_else(|| Err("be.error.noActiveGameSession".to_string()))
}

pub fn send_scout(state: &StateManager, scout_id: &str, player_id: &str) -> Result<Game, String> {
    info!("[app] send_scout: scout_id={scout_id}, player_id={player_id}");
    mutate_active_game(state, |game| {
        ofm_core::scouting::send_scout(game, scout_id, player_id)
    })
}

pub fn start_youth_scouting(
    state: &StateManager,
    scout_id: &str,
    region: Option<&str>,
    objective: Option<&str>,
    target_position: Option<&str>,
) -> Result<Game, String> {
    let region = parse_youth_region(region)?;
    let objective = parse_youth_objective(objective)?;
    let target_position = parse_youth_target_position(target_position)?;
    info!("[app] start_youth_scouting: scout_id={scout_id}");
    mutate_active_game(state, |game| {
        ofm_core::scouting::start_youth_scouting(game, scout_id, region, objective, target_position)
    })
}

pub fn cancel_youth_scouting(state: &StateManager, assignment_id: &str) -> Result<Game, String> {
    info!("[app] cancel_youth_scouting: assignment_id={assignment_id}");
    mutate_active_game(state, |game| {
        ofm_core::scouting::cancel_youth_scouting(game, assignment_id)
    })
}

pub fn reassign_youth_scouting(
    state: &StateManager,
    assignment_id: &str,
    scout_id: &str,
) -> Result<Game, String> {
    info!("[app] reassign_youth_scouting: assignment_id={assignment_id}, scout_id={scout_id}");
    mutate_active_game(state, |game| {
        ofm_core::scouting::reassign_youth_scouting(game, assignment_id, scout_id)
    })
}

pub fn parse_youth_region(value: Option<&str>) -> Result<YouthScoutingRegion, String> {
    match value {
        None | Some("") | Some("Domestic") => Ok(YouthScoutingRegion::Domestic),
        Some("International") => Ok(YouthScoutingRegion::International),
        Some(_) => Err(INVALID_YOUTH_SCOUTING_REGION_ERROR.to_string()),
    }
}

pub fn parse_youth_objective(value: Option<&str>) -> Result<YouthScoutingObjective, String> {
    match value {
        None | Some("") | Some("Balanced") => Ok(YouthScoutingObjective::Balanced),
        Some("HighPotential") => Ok(YouthScoutingObjective::HighPotential),
        Some("ReadySoon") => Ok(YouthScoutingObjective::ReadySoon),
        Some(_) => Err(INVALID_YOUTH_SCOUTING_OBJECTIVE_ERROR.to_string()),
    }
}

pub fn parse_youth_target_position(value: Option<&str>) -> Result<Option<Position>, String> {
    match value {
        None | Some("") => Ok(None),
        Some("Goalkeeper") => Ok(Some(Position::Goalkeeper)),
        Some("Defender") => Ok(Some(Position::Defender)),
        Some("Midfielder") => Ok(Some(Position::Midfielder)),
        Some("Forward") => Ok(Some(Position::Forward)),
        Some(_) => Err(INVALID_YOUTH_SCOUTING_TARGET_POSITION_ERROR.to_string()),
    }
}

fn map_transfer_negotiation_response(
    outcome: TransferNegotiationOutcome,
    game: Game,
) -> TransferNegotiationCommandResponse {
    TransferNegotiationCommandResponse {
        decision: outcome.decision,
        suggested_fee: outcome.suggested_fee,
        is_terminal: outcome.is_terminal,
        registration_date: outcome.registration_date,
        feedback: outcome.feedback,
        game,
    }
}

fn map_loan_offer_response(outcome: LoanOfferOutcome, game: Game) -> LoanOfferCommandResponse {
    LoanOfferCommandResponse {
        decision: outcome.decision,
        offer_id: outcome.offer_id,
        suggested_wage_contribution_pct: outcome.suggested_wage_contribution_pct,
        suggested_end_date: outcome.suggested_end_date,
        suggested_buy_option_fee: outcome.suggested_buy_option_fee,
        is_terminal: outcome.is_terminal,
        game,
    }
}
