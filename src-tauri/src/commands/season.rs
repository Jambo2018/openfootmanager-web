use std::sync::Arc;
use tauri::State;

use ofm_core::state::StateManager;

#[tauri::command]
pub fn check_season_complete(state: State<'_, Arc<StateManager>>) -> Result<bool, String> {
    ofm_app::season::check_season_complete(&state)
}

#[tauri::command]
pub fn advance_to_next_season(
    state: State<'_, Arc<StateManager>>,
) -> Result<serde_json::Value, String> {
    ofm_app::season::advance_to_next_season(&state)
}

#[tauri::command]
pub fn get_season_awards(
    state: State<'_, Arc<StateManager>>,
) -> Result<ofm_core::season_awards::SeasonAwards, String> {
    ofm_app::season::get_season_awards(&state)
}
