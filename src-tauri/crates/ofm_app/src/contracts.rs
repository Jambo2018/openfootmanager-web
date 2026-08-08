use domain::negotiation::NegotiationFeedback;
use domain::player::RenewalSessionStatus;
use ofm_core::contracts::{
    ContractTerminationPreview, ContractTerminationResult, DelegatedRenewalOptions,
    DelegatedRenewalReport, RenewalDecision, RenewalFinancialProjection, RenewalOffer,
};
use ofm_core::game::Game;
use ofm_core::squad_safety::SquadSafetyReport;
use ofm_core::state::StateManager;
use serde::Serialize;

use crate::squad::mutate_active_game;

#[derive(Debug, Clone, Serialize)]
pub struct RenewalResponse {
    pub outcome: RenewalDecision,
    pub game: Game,
    pub suggested_wage: Option<u32>,
    pub suggested_years: Option<u32>,
    pub session_status: String,
    pub is_terminal: bool,
    pub cooled_off: bool,
    pub feedback: Option<NegotiationFeedback>,
}

#[derive(Debug, Clone, Serialize)]
pub struct DelegatedRenewalResponse {
    pub game: Game,
    pub report: DelegatedRenewalReport,
}

#[derive(Debug, Clone, Serialize)]
pub struct RenewalFinancialProjectionResponse {
    pub projection: RenewalFinancialProjection,
}

pub type FreeAgentContractResponse = RenewalResponse;
pub type FreeAgentContractProjectionResponse = RenewalFinancialProjectionResponse;

#[derive(Debug, Clone, Serialize)]
pub struct ContractExitIntentResponse {
    pub game: Game,
}

#[derive(Debug, Clone, Serialize)]
pub struct ContractTerminationPreviewResponse {
    pub preview: ContractTerminationPreview,
}

#[derive(Debug, Clone, Serialize)]
pub struct ContractTerminationResponse {
    pub game: Game,
    pub severance_cost: i64,
    pub squad_safety: SquadSafetyReport,
}

pub fn serialize_session_status(status: RenewalSessionStatus) -> String {
    match status {
        RenewalSessionStatus::Idle => "idle",
        RenewalSessionStatus::Open => "open",
        RenewalSessionStatus::Agreed => "agreed",
        RenewalSessionStatus::Blocked => "blocked",
        RenewalSessionStatus::Stalled => "stalled",
    }
    .to_string()
}

pub fn propose_renewal(
    state: &StateManager,
    player_id: &str,
    weekly_wage: u32,
    contract_years: u32,
) -> Result<RenewalResponse, String> {
    state
        .update_game(|game| {
            let outcome = ofm_core::contracts::propose_renewal(
                game,
                player_id,
                RenewalOffer {
                    weekly_wage,
                    contract_years,
                },
            )?;
            Ok(RenewalResponse {
                outcome: outcome.decision,
                game: game.clone(),
                suggested_wage: outcome.suggested_wage,
                suggested_years: outcome.suggested_years,
                session_status: serialize_session_status(outcome.session_status),
                is_terminal: outcome.is_terminal,
                cooled_off: outcome.cooled_off,
                feedback: outcome.feedback,
            })
        })
        .unwrap_or_else(|| Err("be.error.noActiveGameSession".to_string()))
}

pub fn delegate_renewals(
    state: &StateManager,
    player_ids: Option<Vec<String>>,
    max_wage_increase_pct: u32,
    max_contract_years: u32,
) -> Result<DelegatedRenewalResponse, String> {
    state
        .update_game(|game| {
            let report = ofm_core::contracts::delegate_renewals(
                game,
                DelegatedRenewalOptions {
                    player_ids,
                    max_wage_increase_pct,
                    max_contract_years,
                },
            )?;
            Ok(DelegatedRenewalResponse {
                game: game.clone(),
                report,
            })
        })
        .unwrap_or_else(|| Err("be.error.noActiveGameSession".to_string()))
}

pub fn preview_renewal_financial_impact(
    state: &StateManager,
    player_id: &str,
    weekly_wage: u32,
) -> Result<RenewalFinancialProjectionResponse, String> {
    let projection = state
        .get_game(|game| {
            ofm_core::contracts::project_renewal_financial_impact(game, player_id, weekly_wage)
        })
        .ok_or_else(|| "be.error.noActiveGameSession".to_string())??;
    Ok(RenewalFinancialProjectionResponse { projection })
}

pub fn offer_free_agent_contract(
    state: &StateManager,
    player_id: &str,
    weekly_wage: u32,
    contract_years: u32,
) -> Result<FreeAgentContractResponse, String> {
    state
        .update_game(|game| {
            let outcome = ofm_core::contracts::offer_free_agent_contract(
                game,
                player_id,
                RenewalOffer {
                    weekly_wage,
                    contract_years,
                },
            )?;
            Ok(RenewalResponse {
                outcome: outcome.decision,
                game: game.clone(),
                suggested_wage: outcome.suggested_wage,
                suggested_years: outcome.suggested_years,
                session_status: serialize_session_status(outcome.session_status),
                is_terminal: outcome.is_terminal,
                cooled_off: outcome.cooled_off,
                feedback: outcome.feedback,
            })
        })
        .unwrap_or_else(|| Err("be.error.noActiveGameSession".to_string()))
}

pub fn preview_free_agent_contract_impact(
    state: &StateManager,
    player_id: &str,
    weekly_wage: u32,
) -> Result<FreeAgentContractProjectionResponse, String> {
    let projection = state
        .get_game(|game| {
            ofm_core::contracts::project_free_agent_contract_impact(game, player_id, weekly_wage)
        })
        .ok_or_else(|| "be.error.noActiveGameSession".to_string())??;
    Ok(RenewalFinancialProjectionResponse { projection })
}

pub fn set_contract_exit_intent(
    state: &StateManager,
    player_id: &str,
    reason: Option<String>,
) -> Result<ContractExitIntentResponse, String> {
    mutate_active_game(state, |game| {
        ofm_core::contracts::set_contract_exit_intent(game, player_id, reason)
    })
    .map(|game| ContractExitIntentResponse { game })
}

pub fn clear_contract_exit_intent(
    state: &StateManager,
    player_id: &str,
) -> Result<ContractExitIntentResponse, String> {
    mutate_active_game(state, |game| {
        ofm_core::contracts::clear_contract_exit_intent(game, player_id)
    })
    .map(|game| ContractExitIntentResponse { game })
}

pub fn preview_contract_termination(
    state: &StateManager,
    player_id: &str,
) -> Result<ContractTerminationPreviewResponse, String> {
    let preview = state
        .get_game(|game| ofm_core::contracts::preview_contract_termination(game, player_id))
        .ok_or_else(|| "be.error.noActiveGameSession".to_string())??;
    Ok(ContractTerminationPreviewResponse { preview })
}

pub fn terminate_contract_now(
    state: &StateManager,
    player_id: &str,
) -> Result<ContractTerminationResponse, String> {
    state
        .update_game(|game| {
            let ContractTerminationResult {
                severance_cost,
                squad_safety,
            } = ofm_core::contracts::terminate_contract_now(game, player_id)?;
            Ok(ContractTerminationResponse {
                game: game.clone(),
                severance_cost,
                squad_safety,
            })
        })
        .unwrap_or_else(|| Err("be.error.noActiveGameSession".to_string()))
}
