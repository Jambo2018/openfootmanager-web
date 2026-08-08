use std::sync::Arc;

use domain::message::InboxMessage;
use ofm_core::state::StateManager;
use tauri::State;

pub use ofm_app::messages::{
    clear_old_messages_internal, delete_message_internal, delete_messages_internal,
    mark_all_messages_read_internal, mark_message_read_internal, resolve_message_action_internal,
};

#[tauri::command]
pub fn mark_message_read(
    state: State<'_, Arc<StateManager>>,
    message_id: String,
) -> Result<Vec<InboxMessage>, String> {
    mark_message_read_internal(&state, &message_id)
}

#[tauri::command]
pub fn delete_message(
    state: State<'_, Arc<StateManager>>,
    message_id: String,
) -> Result<Vec<InboxMessage>, String> {
    delete_message_internal(&state, &message_id)
}

#[tauri::command]
pub fn delete_messages(
    state: State<'_, Arc<StateManager>>,
    message_ids: Vec<String>,
) -> Result<Vec<InboxMessage>, String> {
    delete_messages_internal(&state, message_ids)
}

#[tauri::command]
pub fn mark_all_messages_read(
    state: State<'_, Arc<StateManager>>,
) -> Result<Vec<InboxMessage>, String> {
    mark_all_messages_read_internal(&state)
}

#[tauri::command]
pub fn clear_old_messages(
    state: State<'_, Arc<StateManager>>,
) -> Result<Vec<InboxMessage>, String> {
    clear_old_messages_internal(&state)
}

#[tauri::command]
pub fn resolve_message_action(
    state: State<'_, Arc<StateManager>>,
    message_id: String,
    action_id: String,
    option_id: Option<String>,
) -> Result<serde_json::Value, String> {
    resolve_message_action_internal(&state, &message_id, &action_id, option_id.as_deref())
}
