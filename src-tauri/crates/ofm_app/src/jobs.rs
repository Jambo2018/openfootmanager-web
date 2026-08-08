use log::info;
use ofm_core::job_offers::{self, JobOpportunity};
use ofm_core::state::StateManager;

pub fn get_available_jobs(state: &StateManager) -> Result<Vec<JobOpportunity>, String> {
    state
        .get_game(job_offers::get_available_jobs)
        .ok_or_else(|| "be.error.noActiveGameSession".to_string())
}

pub fn apply_for_job(state: &StateManager, team_id: &str) -> Result<serde_json::Value, String> {
    info!("[app] apply_for_job: team_id={team_id}");
    state
        .update_game(|game| {
            let result = job_offers::apply_for_job(game, team_id);
            serde_json::json!({ "result": result, "game": game })
        })
        .ok_or_else(|| "be.error.noActiveGameSession".to_string())
}
