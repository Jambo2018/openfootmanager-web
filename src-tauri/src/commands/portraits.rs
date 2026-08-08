use tauri::{AppHandle, Manager};

pub use ofm_app::portraits::{
    PlayerPortraitRequest, PlayerPortraitResponse, PrewarmPlayerPortraitsResponse,
};

fn portrait_cache_root(app: &AppHandle) -> Result<std::path::PathBuf, String> {
    Ok(app
        .path()
        .app_data_dir()
        .map_err(|error| format!("failed to resolve app data dir: {error}"))?
        .join("generated-player-portraits"))
}

#[tauri::command]
pub async fn generate_player_portrait(
    app: AppHandle,
    request: PlayerPortraitRequest,
) -> Result<PlayerPortraitResponse, String> {
    let cache_root = portrait_cache_root(&app)?;
    tauri::async_runtime::spawn_blocking(move || {
        ofm_app::portraits::generate_player_portrait(&cache_root, request)
    })
    .await
    .map_err(|error| format!("portrait generation task failed: {error}"))?
}

#[tauri::command]
pub async fn prewarm_player_portraits(
    app: AppHandle,
    requests: Vec<PlayerPortraitRequest>,
) -> Result<PrewarmPlayerPortraitsResponse, String> {
    let cache_root = portrait_cache_root(&app)?;
    tauri::async_runtime::spawn_blocking(move || {
        ofm_app::portraits::prewarm_player_portraits(&cache_root, requests)
    })
    .await
    .map_err(|error| format!("portrait prewarm task failed: {error}"))?
}
