use ofm_core::job_offers::JobOpportunity;
use ofm_core::state::StateManager;
use std::sync::Arc;
use tauri::State;

#[tauri::command]
pub fn get_available_jobs(
    state: State<'_, Arc<StateManager>>,
) -> Result<Vec<JobOpportunity>, String> {
    ofm_app::jobs::get_available_jobs(&state)
}

#[tauri::command]
pub fn apply_for_job(
    state: State<'_, Arc<StateManager>>,
    team_id: String,
) -> Result<serde_json::Value, String> {
    ofm_app::jobs::apply_for_job(&state, &team_id)
}
