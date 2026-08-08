use ofm_core::finances::{
    self, BoardSupportResult, FinanceActionPreviews, FinanceHealthLevel, MarketingCampaignResult,
    SponsorPitchResult, TeamFinanceSnapshot,
};
use ofm_core::game::Game;
use ofm_core::state::StateManager;
use serde::Serialize;

use crate::squad::mutate_active_game;

#[derive(Debug, Clone, Serialize)]
pub struct FinanceSnapshotResponse {
    pub snapshot: TeamFinanceSnapshot,
    pub previews: FinanceActionPreviews,
}

#[derive(Debug, Clone, Serialize)]
pub struct BoardSupportResponse {
    pub game: Game,
    pub result: BoardSupportResult,
}

#[derive(Debug, Clone, Serialize)]
pub struct SponsorPitchResponse {
    pub game: Game,
    pub result: SponsorPitchResult,
}

#[derive(Debug, Clone, Serialize)]
pub struct MarketingCampaignResponse {
    pub game: Game,
    pub result: MarketingCampaignResult,
}

pub fn get_finance_snapshot(
    state: &StateManager,
    team_id: Option<&str>,
) -> Result<FinanceSnapshotResponse, String> {
    let game = state
        .get_game(Clone::clone)
        .ok_or("be.error.noActiveGameSession".to_string())?;
    let resolved_team_id = team_id.map(str::to_string).map_or_else(
        || {
            game.manager
                .team_id
                .clone()
                .ok_or("be.error.noTeamAssigned".to_string())
        },
        Ok,
    )?;
    let snapshot = finances::team_finance_snapshot(&game, &resolved_team_id)
        .ok_or("be.error.managedTeamNotFound".to_string())?;
    let previews = finances::finance_action_previews(&game, &resolved_team_id).unwrap_or_default();
    Ok(FinanceSnapshotResponse { snapshot, previews })
}

pub fn request_board_support(state: &StateManager) -> Result<BoardSupportResponse, String> {
    state
        .update_game(|game| {
            let team_id = game
                .manager
                .team_id
                .clone()
                .ok_or("be.error.noTeamAssigned".to_string())?;
            let result = finances::request_board_support(game, &team_id)?;
            Ok(BoardSupportResponse {
                game: game.clone(),
                result,
            })
        })
        .ok_or("be.error.noActiveGameSession".to_string())?
}

pub fn request_sponsor_pitch(state: &StateManager) -> Result<SponsorPitchResponse, String> {
    state
        .update_game(|game| {
            let team_id = game
                .manager
                .team_id
                .clone()
                .ok_or("be.error.noTeamAssigned".to_string())?;
            let result = finances::request_sponsor_pitch(game, &team_id)?;
            Ok(SponsorPitchResponse {
                game: game.clone(),
                result,
            })
        })
        .ok_or("be.error.noActiveGameSession".to_string())?
}

pub fn request_marketing_campaign(
    state: &StateManager,
) -> Result<MarketingCampaignResponse, String> {
    state
        .update_game(|game| {
            let team_id = game
                .manager
                .team_id
                .clone()
                .ok_or("be.error.noTeamAssigned".to_string())?;
            let result = finances::request_marketing_campaign(game, &team_id)?;
            Ok(MarketingCampaignResponse {
                game: game.clone(),
                result,
            })
        })
        .ok_or("be.error.noActiveGameSession".to_string())?
}

pub fn upgrade_facility(state: &StateManager, facility: &str) -> Result<Game, String> {
    mutate_active_game(state, |game| {
        let team_id = game
            .manager
            .team_id
            .clone()
            .ok_or("be.error.noTeamAssigned".to_string())?;
        let facility_type = match facility {
            "Training" => domain::team::FacilityType::Training,
            "Medical" => domain::team::FacilityType::Medical,
            "Scouting" => domain::team::FacilityType::Scouting,
            _ => return Err("be.error.unknownFacilityType".to_string()),
        };
        let snapshot = finances::team_finance_snapshot(game, &team_id)
            .ok_or("be.error.managedTeamNotFound".to_string())?;
        if snapshot.currently_over_budget {
            return Err("be.error.finance.facilityUpgradeOverBudget".to_string());
        }
        if matches!(
            snapshot.overall_status,
            FinanceHealthLevel::Warning | FinanceHealthLevel::Critical
        ) {
            return Err("be.error.finance.facilityUpgradeCritical".to_string());
        }
        let team = game
            .teams
            .iter_mut()
            .find(|team| team.id == team_id)
            .ok_or("be.error.managedTeamNotFound".to_string())?;
        ofm_core::club::upgrade_facility(team, facility_type)?;
        Ok(())
    })
}
