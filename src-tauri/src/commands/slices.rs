use std::sync::Arc;

use tauri::State;

use domain::message::InboxMessage;
use ofm_core::slices::competitions::{CompetitionsQuery, CompetitionsView};
use ofm_core::slices::inbox::MessagesQuery;
use ofm_core::slices::news::{NewsFeed, NewsFeedQuery};
use ofm_core::slices::players::{PlayersPage, PlayersPageQuery};
use ofm_core::slices::schedule::{ScheduleQuery, ScheduleSlice};
use ofm_core::slices::session::{SessionState, SessionStateQuery};
use ofm_core::slices::staff::StaffSlice;
use ofm_core::slices::teams::{TeamsDirectory, TeamsDirectoryQuery};
use ofm_core::state::StateManager;

#[tauri::command]
pub async fn get_players_page(
    state: State<'_, Arc<StateManager>>,
    query: PlayersPageQuery,
) -> Result<PlayersPage, String> {
    ofm_app::queries::get_players_page(&state, &query)
}

#[tauri::command]
pub async fn get_teams_directory(
    state: State<'_, Arc<StateManager>>,
    query: TeamsDirectoryQuery,
) -> Result<TeamsDirectory, String> {
    ofm_app::queries::get_teams_directory(&state, &query)
}

#[tauri::command]
pub async fn get_schedule(
    state: State<'_, Arc<StateManager>>,
    query: ScheduleQuery,
) -> Result<ScheduleSlice, String> {
    ofm_app::queries::get_schedule(&state, &query)
}

#[tauri::command]
pub async fn get_news_feed(
    state: State<'_, Arc<StateManager>>,
    query: NewsFeedQuery,
) -> Result<NewsFeed, String> {
    ofm_app::queries::get_news_feed(&state, &query)
}

#[tauri::command]
pub async fn get_messages_page(
    state: State<'_, Arc<StateManager>>,
    query: MessagesQuery,
) -> Result<Vec<InboxMessage>, String> {
    ofm_app::queries::get_messages_page(&state, &query)
}

#[tauri::command]
pub async fn get_competitions_view(
    state: State<'_, Arc<StateManager>>,
    query: CompetitionsQuery,
) -> Result<CompetitionsView, String> {
    ofm_app::queries::get_competitions_view(&state, &query)
}

#[tauri::command]
pub async fn get_session_state(
    state: State<'_, Arc<StateManager>>,
    _query: SessionStateQuery,
) -> Result<SessionState, String> {
    ofm_app::squad::get_session_state(&state)
}

#[tauri::command]
pub async fn get_squad(
    state: State<'_, Arc<StateManager>>,
    team_id: String,
) -> Result<Vec<domain::player::Player>, String> {
    ofm_app::squad::get_squad(&state, &team_id)
}

#[tauri::command]
pub async fn get_staff(
    state: State<'_, Arc<StateManager>>,
    team_id: String,
) -> Result<StaffSlice, String> {
    ofm_app::squad::get_staff(&state, &team_id)
}
