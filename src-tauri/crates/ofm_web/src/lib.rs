use axum::{
    Json, Router,
    extract::{DefaultBodyLimit, Multipart, Path as AxumPath, Query, State},
    http::{HeaderMap, HeaderValue, StatusCode, header},
    response::{IntoResponse, Response},
    routing::{any, delete, get, patch, post, put},
};
use ofm_app::AppContext;
use ofm_core::slices::competitions::CompetitionsQuery;
use ofm_core::slices::inbox::MessagesQuery;
use ofm_core::slices::news::NewsFeedQuery;
use ofm_core::slices::players::PlayersPageQuery;
use ofm_core::slices::schedule::ScheduleQuery;
use ofm_core::slices::teams::TeamsDirectoryQuery;
use serde::{Deserialize, Serialize};
use std::collections::BTreeMap;
use std::net::{IpAddr, Ipv4Addr, SocketAddr};
use std::path::Path;
use std::path::PathBuf;
use std::sync::Arc;
use tower_http::services::{ServeDir, ServeFile};

#[derive(Clone, Debug, PartialEq, Eq)]
pub struct WebConfig {
    socket_addr: SocketAddr,
    data_dir: PathBuf,
    static_dir: PathBuf,
}

impl WebConfig {
    pub fn from_env() -> Result<Self, String> {
        Self::from_lookup(|name| std::env::var(name).ok())
    }

    fn from_lookup(mut lookup: impl FnMut(&str) -> Option<String>) -> Result<Self, String> {
        let host = match lookup("OFM_HOST") {
            Some(value) => value
                .parse::<IpAddr>()
                .map_err(|_| "be.error.web.invalidHost".to_string())?,
            None => IpAddr::V4(Ipv4Addr::UNSPECIFIED),
        };
        let port = match lookup("OFM_PORT") {
            Some(value) => value
                .parse::<u16>()
                .map_err(|_| "be.error.web.invalidPort".to_string())?,
            None => 8080,
        };

        Ok(Self {
            socket_addr: SocketAddr::new(host, port),
            data_dir: lookup("OFM_DATA_DIR")
                .map(PathBuf::from)
                .unwrap_or_else(|| PathBuf::from("/data")),
            static_dir: lookup("OFM_STATIC_DIR")
                .map(PathBuf::from)
                .unwrap_or_else(|| PathBuf::from("/app/public")),
        })
    }

    pub fn socket_addr(&self) -> SocketAddr {
        self.socket_addr
    }

    pub fn data_dir(&self) -> &Path {
        &self.data_dir
    }

    pub fn static_dir(&self) -> &Path {
        &self.static_dir
    }
}

#[derive(Serialize)]
struct HealthResponse {
    status: &'static str,
}

#[derive(Serialize)]
struct ApiErrorBody {
    error: ApiErrorDetail,
}

#[derive(Serialize)]
struct ApiErrorDetail {
    key: String,
    params: BTreeMap<String, String>,
}

struct ApiError(String);

impl From<String> for ApiError {
    fn from(error: String) -> Self {
        Self(error)
    }
}

impl IntoResponse for ApiError {
    fn into_response(self) -> Response {
        let (key, params) = parse_backend_error(&self.0);
        let status = match key.as_str() {
            "be.error.saveManagerUnavailable" => StatusCode::SERVICE_UNAVAILABLE,
            "be.error.saveNotFound" => StatusCode::NOT_FOUND,
            key if key.starts_with("be.error.noActive") => StatusCode::CONFLICT,
            _ => StatusCode::BAD_REQUEST,
        };
        (
            status,
            Json(ApiErrorBody {
                error: ApiErrorDetail { key, params },
            }),
        )
            .into_response()
    }
}

fn parse_backend_error(error: &str) -> (String, BTreeMap<String, String>) {
    let Some((key, query)) = error.split_once('?') else {
        return (error.to_string(), BTreeMap::new());
    };
    let params = query
        .split('&')
        .filter_map(|pair| pair.split_once('='))
        .map(|(name, value)| (decode_error_component(name), decode_error_component(value)))
        .collect();
    (key.to_string(), params)
}

fn decode_error_component(value: &str) -> String {
    let bytes = value.as_bytes();
    let mut decoded = Vec::with_capacity(bytes.len());
    let mut index = 0;
    while index < bytes.len() {
        match bytes[index] {
            b'+' => {
                decoded.push(b' ');
                index += 1;
            }
            b'%' if index + 2 < bytes.len() => {
                let high = (bytes[index + 1] as char).to_digit(16);
                let low = (bytes[index + 2] as char).to_digit(16);
                if let (Some(high), Some(low)) = (high, low) {
                    decoded.push((high * 16 + low) as u8);
                    index += 3;
                } else {
                    decoded.push(bytes[index]);
                    index += 1;
                }
            }
            byte => {
                decoded.push(byte);
                index += 1;
            }
        }
    }
    String::from_utf8_lossy(&decoded).into_owned()
}

async fn live() -> Json<HealthResponse> {
    Json(HealthResponse { status: "ok" })
}

async fn ready(State(context): State<Arc<AppContext>>) -> (StatusCode, Json<HealthResponse>) {
    let ready = context
        .paths()
        .runtime_directories()
        .iter()
        .all(|directory| directory.is_dir());

    if ready {
        (StatusCode::OK, Json(HealthResponse { status: "ok" }))
    } else {
        (
            StatusCode::SERVICE_UNAVAILABLE,
            Json(HealthResponse {
                status: "unavailable",
            }),
        )
    }
}

async fn list_saves(State(context): State<Arc<AppContext>>) -> Result<impl IntoResponse, ApiError> {
    Ok(Json(context.list_saves()?))
}

async fn clear_all_saves(State(context): State<Arc<AppContext>>) -> Result<StatusCode, ApiError> {
    context.clear_all_saves()?;
    Ok(StatusCode::NO_CONTENT)
}

async fn get_session(
    State(context): State<Arc<AppContext>>,
) -> Result<impl IntoResponse, ApiError> {
    Ok(Json(context.active_game()?))
}

async fn get_active_save_id(State(context): State<Arc<AppContext>>) -> Json<Option<String>> {
    Json(context.active_save_id())
}

async fn get_nations() -> Json<Vec<ofm_app::world::NationInfo>> {
    Json(ofm_app::world::get_nations())
}

async fn get_worlds(
    State(context): State<Arc<AppContext>>,
) -> Json<Vec<ofm_core::generator::WorldDatabaseInfo>> {
    Json(ofm_app::world::list_world_databases(context.paths(), None))
}

async fn list_installed_packages(
    State(context): State<Arc<AppContext>>,
) -> Result<impl IntoResponse, ApiError> {
    Ok(Json(ofm_app::world::list_installed_packages(
        context.paths(),
    )?))
}

async fn install_package(
    State(context): State<Arc<AppContext>>,
    mut multipart: Multipart,
) -> Result<impl IntoResponse, ApiError> {
    let mut archive = None;
    while let Some(field) = multipart
        .next_field()
        .await
        .map_err(|_| ApiError("be.error.package.installFailed".to_string()))?
    {
        if field.name() == Some("package") {
            let bytes = field
                .bytes()
                .await
                .map_err(|_| ApiError("be.error.package.installFailed".to_string()))?;
            archive = Some(bytes);
            break;
        }
    }
    let archive = archive.ok_or_else(|| ApiError("be.error.package.noFile".to_string()))?;
    if archive.len() as u64 > ofm_core::generator::MAX_ARCHIVE_BYTES {
        return Err(ApiError("be.error.package.archiveTooLarge".to_string()));
    }
    let unique = std::time::SystemTime::now()
        .duration_since(std::time::UNIX_EPOCH)
        .map(|duration| duration.as_nanos())
        .unwrap_or(0);
    let upload = context
        .paths()
        .uploads_dir()
        .join(format!("package-{unique}.ofm"));
    std::fs::write(&upload, archive)
        .map_err(|_| ApiError("be.error.package.installFailed".to_string()))?;
    let result =
        ofm_app::world::install_package(context.paths(), &upload, env!("CARGO_PKG_VERSION"));
    let _ = std::fs::remove_file(&upload);
    Ok(Json(result?))
}

async fn uninstall_package(
    State(context): State<Arc<AppContext>>,
    AxumPath(id): AxumPath<String>,
) -> Result<StatusCode, ApiError> {
    ofm_app::world::uninstall_package(context.paths(), &id)?;
    Ok(StatusCode::NO_CONTENT)
}

#[derive(Deserialize)]
#[serde(rename_all = "camelCase")]
struct PackageStackRequest {
    package_ids: Vec<String>,
}

async fn check_package_stack(
    State(context): State<Arc<AppContext>>,
    Json(request): Json<PackageStackRequest>,
) -> Result<impl IntoResponse, ApiError> {
    Ok(Json(ofm_app::world::check_package_stack(
        context.paths(),
        &request.package_ids,
    )?))
}

#[derive(Deserialize)]
struct CreateEditorProjectRequest {
    meta: ofm_core::generator::WorldMetaDef,
}

async fn create_editor_project(
    State(context): State<Arc<AppContext>>,
    Json(request): Json<CreateEditorProjectRequest>,
) -> Result<impl IntoResponse, ApiError> {
    let id = request.meta.id.clone();
    Ok(Json(serde_json::json!({
        "projectId": ofm_app::editor::create_project(context.paths(), &id, &request.meta)?,
    })))
}

async fn import_editor_project(
    State(context): State<Arc<AppContext>>,
    mut multipart: Multipart,
) -> Result<impl IntoResponse, ApiError> {
    let field = multipart
        .next_field()
        .await
        .map_err(|_| ApiError("be.error.package.extractFailed".to_string()))?
        .ok_or_else(|| ApiError("be.error.package.noFile".to_string()))?;
    let original_name = field.file_name().unwrap_or("imported.ofm").to_string();
    let bytes = field
        .bytes()
        .await
        .map_err(|_| ApiError("be.error.package.extractFailed".to_string()))?;
    if bytes.len() as u64 > ofm_core::generator::MAX_ARCHIVE_BYTES {
        return Err(ApiError("be.error.package.archiveTooLarge".to_string()));
    }
    let unique = std::time::SystemTime::now()
        .duration_since(std::time::UNIX_EPOCH)
        .map(|duration| duration.as_nanos())
        .unwrap_or(0);
    let upload = context
        .paths()
        .uploads_dir()
        .join(format!("editor-{unique}.ofm"));
    std::fs::write(&upload, bytes)
        .map_err(|_| ApiError("be.error.package.extractFailed".to_string()))?;
    let fallback = Path::new(&original_name)
        .file_stem()
        .and_then(|stem| stem.to_str())
        .filter(|stem| ofm_app::editor::validate_project_id(stem).is_ok())
        .map(str::to_string)
        .unwrap_or_else(|| format!("imported-{unique}"));
    let result = ofm_app::editor::import_archive(context.paths(), &upload, &fallback);
    let _ = std::fs::remove_file(upload);
    Ok(Json(serde_json::json!({ "projectId": result? })))
}

async fn read_editor_project(
    State(context): State<Arc<AppContext>>,
    AxumPath(project_id): AxumPath<String>,
) -> Result<impl IntoResponse, ApiError> {
    Ok(Json(ofm_app::editor::read_project(
        context.paths(),
        &project_id,
    )?))
}

async fn save_editor_project(
    State(context): State<Arc<AppContext>>,
    AxumPath(project_id): AxumPath<String>,
    Json(request): Json<ofm_app::editor::SavePackageProjectRequest>,
) -> Result<StatusCode, ApiError> {
    ofm_app::editor::save_project(context.paths(), &project_id, request)?;
    Ok(StatusCode::NO_CONTENT)
}

fn download_response(
    content_type: &'static str,
    filename: &str,
    bytes: Vec<u8>,
) -> Result<Response, ApiError> {
    let mut headers = HeaderMap::new();
    headers.insert(header::CONTENT_TYPE, HeaderValue::from_static(content_type));
    headers.insert(
        header::CONTENT_DISPOSITION,
        HeaderValue::from_str(&format!("attachment; filename=\"{filename}\""))
            .map_err(|_| ApiError("be.error.invalidPath".to_string()))?,
    );
    Ok((headers, bytes).into_response())
}

async fn build_editor_project(
    State(context): State<Arc<AppContext>>,
    AxumPath(project_id): AxumPath<String>,
) -> Result<Response, ApiError> {
    let archive = ofm_app::editor::build_archive(context.paths(), &project_id)?;
    let bytes = std::fs::read(&archive)
        .map_err(|_| ApiError("be.error.package.exportFailed".to_string()))?;
    let _ = std::fs::remove_file(archive);
    download_response(
        "application/octet-stream",
        &format!("{project_id}.ofm"),
        bytes,
    )
}

async fn upload_editor_asset(
    State(context): State<Arc<AppContext>>,
    AxumPath((project_id, entity_id)): AxumPath<(String, String)>,
    mut multipart: Multipart,
) -> Result<impl IntoResponse, ApiError> {
    let field = multipart
        .next_field()
        .await
        .map_err(|_| ApiError("be.error.package.assetUploadFailed".to_string()))?
        .ok_or_else(|| ApiError("be.error.package.noFile".to_string()))?;
    let extension = field
        .file_name()
        .and_then(|name| Path::new(name).extension())
        .and_then(|extension| extension.to_str())
        .unwrap_or("png")
        .to_string();
    let bytes = field
        .bytes()
        .await
        .map_err(|_| ApiError("be.error.package.assetUploadFailed".to_string()))?;
    let relative =
        ofm_app::editor::store_asset(context.paths(), &project_id, &entity_id, &extension, &bytes)?;
    Ok(Json(serde_json::json!({ "path": relative })))
}

async fn get_editor_asset(
    State(context): State<Arc<AppContext>>,
    AxumPath((project_id, asset_path)): AxumPath<(String, String)>,
) -> Result<Response, ApiError> {
    let path = ofm_app::editor::resolve_asset(context.paths(), &project_id, &asset_path)?;
    let content_type = match path
        .extension()
        .and_then(|extension| extension.to_str())
        .unwrap_or_default()
        .to_ascii_lowercase()
        .as_str()
    {
        "png" => "image/png",
        "jpg" | "jpeg" => "image/jpeg",
        "gif" => "image/gif",
        "webp" => "image/webp",
        "svg" => "image/svg+xml",
        _ => "application/octet-stream",
    };
    let bytes = std::fs::read(path).map_err(|_| ApiError("be.error.invalidPath".to_string()))?;
    Ok(([(header::CONTENT_TYPE, content_type)], bytes).into_response())
}

async fn get_package_asset(
    State(context): State<Arc<AppContext>>,
    AxumPath(asset_path): AxumPath<String>,
) -> Result<Response, ApiError> {
    if Path::new(&asset_path)
        .components()
        .any(|component| !matches!(component, std::path::Component::Normal(_)))
    {
        return Err(ApiError("be.error.invalidPath".to_string()));
    }
    let base = context
        .paths()
        .package_assets_dir()
        .canonicalize()
        .map_err(|_| ApiError("be.error.invalidPath".to_string()))?;
    let target = base
        .join(asset_path)
        .canonicalize()
        .map_err(|_| ApiError("be.error.invalidPath".to_string()))?;
    if !target.starts_with(&base) || !target.is_file() {
        return Err(ApiError("be.error.invalidPath".to_string()));
    }
    let content_type = match target
        .extension()
        .and_then(|extension| extension.to_str())
        .unwrap_or_default()
        .to_ascii_lowercase()
        .as_str()
    {
        "png" => "image/png",
        "jpg" | "jpeg" => "image/jpeg",
        "gif" => "image/gif",
        "webp" => "image/webp",
        "svg" => "image/svg+xml",
        _ => "application/octet-stream",
    };
    let bytes = std::fs::read(target).map_err(|_| ApiError("be.error.invalidPath".to_string()))?;
    Ok(([(header::CONTENT_TYPE, content_type)], bytes).into_response())
}

async fn export_teams_csv(
    Json(teams): Json<Vec<ofm_core::generator::TeamDef>>,
) -> Result<Response, ApiError> {
    download_response(
        "text/csv; charset=utf-8",
        "teams.csv",
        ofm_app::editor::teams_csv(&teams)?,
    )
}

async fn export_players_csv(
    Json(players): Json<Vec<ofm_core::generator::PlayerDef>>,
) -> Result<Response, ApiError> {
    download_response(
        "text/csv; charset=utf-8",
        "players.csv",
        ofm_app::editor::players_csv(&players)?,
    )
}

async fn export_current_world(
    State(context): State<Arc<AppContext>>,
) -> Result<Response, ApiError> {
    let output = context.paths().exports_dir().join("exported-world.json");
    ofm_app::world::export_world_database(context.state_manager(), &output)?;
    let bytes = std::fs::read(&output)
        .map_err(|_| ApiError("be.error.worldWriteFileFailed".to_string()))?;
    let _ = std::fs::remove_file(output);
    download_response("application/json", "exported-world.json", bytes)
}

#[derive(Deserialize)]
struct ImportWorldRequest {
    json: String,
}

async fn import_world_database(
    State(context): State<Arc<AppContext>>,
    Json(request): Json<ImportWorldRequest>,
) -> Result<impl IntoResponse, ApiError> {
    Ok(Json(serde_json::json!({
        "worldId": ofm_app::world::write_database_json(context.paths(), &request.json)?,
    })))
}

#[derive(Deserialize)]
#[serde(rename_all = "camelCase")]
struct ValidateDefinitionsRequest {
    world_source: Option<String>,
    definitions_json: String,
}

async fn validate_competition_definitions(
    Json(request): Json<ValidateDefinitionsRequest>,
) -> Result<impl IntoResponse, ApiError> {
    Ok(Json(ofm_app::world::validate_competition_definitions(
        request.world_source.as_deref(),
        &request.definitions_json,
    )?))
}

async fn inspect_editor_project(
    State(context): State<Arc<AppContext>>,
    AxumPath(project_id): AxumPath<String>,
) -> Result<impl IntoResponse, ApiError> {
    let directory = ofm_app::editor::project_dir(context.paths(), &project_id)?;
    Ok(Json(ofm_app::world::inspect_world_package(&directory)?))
}

async fn create_game(
    State(context): State<Arc<AppContext>>,
    Json(request): Json<ofm_app::new_game::NewGameRequest>,
) -> Result<impl IntoResponse, ApiError> {
    Ok(Json(ofm_app::new_game::start_new_game(&context, request)?))
}

async fn select_team(
    State(context): State<Arc<AppContext>>,
    Json(request): Json<ofm_app::new_game::TeamSelectionRequest>,
) -> Result<impl IntoResponse, ApiError> {
    Ok(Json(ofm_app::new_game::select_team(&context, request)?))
}

#[derive(Deserialize)]
struct AdvanceRequest {
    mode: String,
}

async fn get_blockers(
    State(context): State<Arc<AppContext>>,
) -> Result<impl IntoResponse, ApiError> {
    let game = context.active_game()?;
    Ok(Json(ofm_app::time_blockers::compute_blocking_actions(
        &game,
    )))
}

async fn advance_session(
    State(context): State<Arc<AppContext>>,
    Json(request): Json<AdvanceRequest>,
) -> Result<impl IntoResponse, ApiError> {
    let response = tokio::task::spawn_blocking(move || {
        ofm_app::time_advancement::advance_time_with_mode(context.state_manager(), &request.mode)
    })
    .await
    .map_err(|_| ApiError("be.error.taskJoinFailed".to_string()))??;
    Ok(Json(response))
}

async fn advance_one_day(
    State(context): State<Arc<AppContext>>,
) -> Result<impl IntoResponse, ApiError> {
    let response = tokio::task::spawn_blocking(move || {
        ofm_app::time::advance_one_day_internal(context.state_manager())
    })
    .await
    .map_err(|_| ApiError("be.error.taskJoinFailed".to_string()))??;
    Ok(Json(response))
}

async fn advance_raw_time(
    State(context): State<Arc<AppContext>>,
) -> Result<impl IntoResponse, ApiError> {
    let game = tokio::task::spawn_blocking(move || {
        ofm_app::time::advance_time_internal(context.state_manager())
    })
    .await
    .map_err(|_| ApiError("be.error.taskJoinFailed".to_string()))??;
    Ok(Json(game))
}

async fn advance_to_match(
    State(context): State<Arc<AppContext>>,
) -> Result<impl IntoResponse, ApiError> {
    let response = tokio::task::spawn_blocking(move || {
        ofm_app::time::skip_to_match_day_internal(context.state_manager())
    })
    .await
    .map_err(|_| ApiError("be.error.taskJoinFailed".to_string()))??;
    Ok(Json(response))
}

async fn advance_to_event(
    State(context): State<Arc<AppContext>>,
) -> Result<impl IntoResponse, ApiError> {
    let response = tokio::task::spawn_blocking(move || {
        ofm_app::time::advance_to_next_event_internal(context.state_manager())
    })
    .await
    .map_err(|_| ApiError("be.error.taskJoinFailed".to_string()))??;
    Ok(Json(response))
}

async fn check_season_complete(
    State(context): State<Arc<AppContext>>,
) -> Result<impl IntoResponse, ApiError> {
    Ok(Json(ofm_app::season::check_season_complete(
        context.state_manager(),
    )?))
}

async fn advance_to_next_season(
    State(context): State<Arc<AppContext>>,
) -> Result<impl IntoResponse, ApiError> {
    Ok(Json(ofm_app::season::advance_to_next_season(
        context.state_manager(),
    )?))
}

async fn get_season_awards(
    State(context): State<Arc<AppContext>>,
) -> Result<impl IntoResponse, ApiError> {
    Ok(Json(ofm_app::season::get_season_awards(
        context.state_manager(),
    )?))
}

async fn get_session_summary(
    State(context): State<Arc<AppContext>>,
) -> Result<impl IntoResponse, ApiError> {
    Ok(Json(ofm_app::squad::get_session_state(
        context.state_manager(),
    )?))
}

async fn get_squad(
    State(context): State<Arc<AppContext>>,
    AxumPath(team_id): AxumPath<String>,
) -> Result<impl IntoResponse, ApiError> {
    Ok(Json(ofm_app::squad::get_squad(
        context.state_manager(),
        &team_id,
    )?))
}

async fn get_staff(
    State(context): State<Arc<AppContext>>,
    AxumPath(team_id): AxumPath<String>,
) -> Result<impl IntoResponse, ApiError> {
    Ok(Json(ofm_app::squad::get_staff(
        context.state_manager(),
        &team_id,
    )?))
}

async fn get_available_jobs(
    State(context): State<Arc<AppContext>>,
) -> Result<impl IntoResponse, ApiError> {
    Ok(Json(ofm_app::jobs::get_available_jobs(
        context.state_manager(),
    )?))
}

async fn apply_for_job(
    State(context): State<Arc<AppContext>>,
    AxumPath(team_id): AxumPath<String>,
) -> Result<impl IntoResponse, ApiError> {
    Ok(Json(ofm_app::jobs::apply_for_job(
        context.state_manager(),
        &team_id,
    )?))
}

async fn query_players(
    State(context): State<Arc<AppContext>>,
    Json(query): Json<PlayersPageQuery>,
) -> Result<impl IntoResponse, ApiError> {
    Ok(Json(ofm_app::queries::get_players_page(
        context.state_manager(),
        &query,
    )?))
}

#[derive(Deserialize)]
struct HistoryQuery {
    limit: Option<usize>,
}

async fn get_player_stats_overview(
    State(context): State<Arc<AppContext>>,
    AxumPath(player_id): AxumPath<String>,
) -> Result<impl IntoResponse, ApiError> {
    Ok(Json(ofm_app::stats::get_player_stats_overview_internal(
        context.state_manager(),
        &player_id,
    )?))
}

async fn get_player_match_history(
    State(context): State<Arc<AppContext>>,
    AxumPath(player_id): AxumPath<String>,
    Query(query): Query<HistoryQuery>,
) -> Result<impl IntoResponse, ApiError> {
    Ok(Json(ofm_app::stats::get_player_match_history_internal(
        context.state_manager(),
        &player_id,
        query.limit,
    )?))
}

async fn get_team_stats_overview(
    State(context): State<Arc<AppContext>>,
    AxumPath(team_id): AxumPath<String>,
) -> Result<impl IntoResponse, ApiError> {
    Ok(Json(ofm_app::stats::get_team_stats_overview_internal(
        context.state_manager(),
        &team_id,
    )?))
}

async fn get_team_match_history(
    State(context): State<Arc<AppContext>>,
    AxumPath(team_id): AxumPath<String>,
    Query(query): Query<HistoryQuery>,
) -> Result<impl IntoResponse, ApiError> {
    Ok(Json(ofm_app::stats::get_team_match_history_internal(
        context.state_manager(),
        &team_id,
        query.limit,
    )?))
}

async fn query_teams(
    State(context): State<Arc<AppContext>>,
    Json(query): Json<TeamsDirectoryQuery>,
) -> Result<impl IntoResponse, ApiError> {
    Ok(Json(ofm_app::queries::get_teams_directory(
        context.state_manager(),
        &query,
    )?))
}

async fn query_schedule_slice(
    State(context): State<Arc<AppContext>>,
    Json(query): Json<ScheduleQuery>,
) -> Result<impl IntoResponse, ApiError> {
    Ok(Json(ofm_app::queries::get_schedule(
        context.state_manager(),
        &query,
    )?))
}

async fn get_news(State(context): State<Arc<AppContext>>) -> Result<impl IntoResponse, ApiError> {
    Ok(Json(ofm_app::queries::get_news_feed(
        context.state_manager(),
        &NewsFeedQuery {},
    )?))
}

async fn get_messages(
    State(context): State<Arc<AppContext>>,
) -> Result<impl IntoResponse, ApiError> {
    Ok(Json(ofm_app::queries::get_messages_page(
        context.state_manager(),
        &MessagesQuery {},
    )?))
}

async fn mark_message_read(
    State(context): State<Arc<AppContext>>,
    AxumPath(message_id): AxumPath<String>,
) -> Result<impl IntoResponse, ApiError> {
    Ok(Json(ofm_app::messages::mark_message_read_internal(
        context.state_manager(),
        &message_id,
    )?))
}

async fn delete_message(
    State(context): State<Arc<AppContext>>,
    AxumPath(message_id): AxumPath<String>,
) -> Result<impl IntoResponse, ApiError> {
    Ok(Json(ofm_app::messages::delete_message_internal(
        context.state_manager(),
        &message_id,
    )?))
}

#[derive(Deserialize)]
#[serde(rename_all = "camelCase")]
struct DeleteMessagesRequest {
    message_ids: Vec<String>,
}

async fn delete_messages(
    State(context): State<Arc<AppContext>>,
    Json(request): Json<DeleteMessagesRequest>,
) -> Result<impl IntoResponse, ApiError> {
    Ok(Json(ofm_app::messages::delete_messages_internal(
        context.state_manager(),
        request.message_ids,
    )?))
}

async fn mark_all_messages_read(
    State(context): State<Arc<AppContext>>,
) -> Result<impl IntoResponse, ApiError> {
    Ok(Json(ofm_app::messages::mark_all_messages_read_internal(
        context.state_manager(),
    )?))
}

async fn clear_old_messages(
    State(context): State<Arc<AppContext>>,
) -> Result<impl IntoResponse, ApiError> {
    Ok(Json(ofm_app::messages::clear_old_messages_internal(
        context.state_manager(),
    )?))
}

#[derive(Deserialize)]
#[serde(rename_all = "camelCase")]
struct ResolveMessageActionRequest {
    option_id: Option<String>,
}

async fn resolve_message_action(
    State(context): State<Arc<AppContext>>,
    AxumPath((message_id, action_id)): AxumPath<(String, String)>,
    Json(request): Json<ResolveMessageActionRequest>,
) -> Result<impl IntoResponse, ApiError> {
    Ok(Json(ofm_app::messages::resolve_message_action_internal(
        context.state_manager(),
        &message_id,
        &action_id,
        request.option_id.as_deref(),
    )?))
}

async fn get_competitions(
    State(context): State<Arc<AppContext>>,
) -> Result<impl IntoResponse, ApiError> {
    Ok(Json(ofm_app::queries::get_competitions_view(
        context.state_manager(),
        &CompetitionsQuery {},
    )?))
}

#[derive(Deserialize)]
struct FormationRequest {
    formation: String,
}

async fn update_formation(
    State(context): State<Arc<AppContext>>,
    Json(request): Json<FormationRequest>,
) -> Result<impl IntoResponse, ApiError> {
    Ok(Json(ofm_app::squad::set_formation(
        context.state_manager(),
        &request.formation,
    )?))
}

#[derive(Deserialize)]
#[serde(rename_all = "camelCase")]
struct StartingXiRequest {
    player_ids: Vec<String>,
}

async fn update_starting_xi(
    State(context): State<Arc<AppContext>>,
    Json(request): Json<StartingXiRequest>,
) -> Result<impl IntoResponse, ApiError> {
    Ok(Json(ofm_app::squad::set_starting_xi(
        context.state_manager(),
        request.player_ids,
    )?))
}

#[derive(Deserialize)]
struct TrainingRequest {
    focus: String,
    intensity: String,
}

async fn update_training(
    State(context): State<Arc<AppContext>>,
    Json(request): Json<TrainingRequest>,
) -> Result<impl IntoResponse, ApiError> {
    Ok(Json(ofm_app::squad::set_training(
        context.state_manager(),
        &request.focus,
        &request.intensity,
    )?))
}

#[derive(Deserialize)]
struct TrainingScheduleRequest {
    schedule: String,
}

async fn update_training_schedule(
    State(context): State<Arc<AppContext>>,
    Json(request): Json<TrainingScheduleRequest>,
) -> Result<impl IntoResponse, ApiError> {
    Ok(Json(ofm_app::squad::set_training_schedule(
        context.state_manager(),
        &request.schedule,
    )?))
}

#[derive(Deserialize)]
struct TrainingGroupsRequest {
    groups: Vec<domain::team::TrainingGroup>,
}

async fn update_training_groups(
    State(context): State<Arc<AppContext>>,
    Json(request): Json<TrainingGroupsRequest>,
) -> Result<impl IntoResponse, ApiError> {
    Ok(Json(ofm_app::squad::set_training_groups(
        context.state_manager(),
        request.groups,
    )?))
}

#[derive(Deserialize)]
struct PlayerTrainingFocusRequest {
    focus: Option<String>,
}

async fn update_player_training_focus(
    State(context): State<Arc<AppContext>>,
    AxumPath(player_id): AxumPath<String>,
    Json(request): Json<PlayerTrainingFocusRequest>,
) -> Result<impl IntoResponse, ApiError> {
    Ok(Json(ofm_app::squad::set_player_training_focus(
        context.state_manager(),
        &player_id,
        request.focus.as_deref(),
    )?))
}

#[derive(Deserialize)]
#[serde(rename_all = "camelCase")]
struct PlayStyleRequest {
    play_style: String,
}

async fn update_play_style(
    State(context): State<Arc<AppContext>>,
    Json(request): Json<PlayStyleRequest>,
) -> Result<impl IntoResponse, ApiError> {
    Ok(Json(ofm_app::squad::set_play_style(
        context.state_manager(),
        &request.play_style,
    )?))
}

#[derive(Deserialize)]
#[serde(rename_all = "camelCase")]
struct MatchRolesRequest {
    match_roles: domain::team::MatchRoles,
}

async fn update_match_roles(
    State(context): State<Arc<AppContext>>,
    Json(request): Json<MatchRolesRequest>,
) -> Result<impl IntoResponse, ApiError> {
    Ok(Json(ofm_app::squad::set_team_match_roles(
        context.state_manager(),
        request.match_roles,
    )?))
}

#[derive(Deserialize)]
#[serde(rename_all = "camelCase")]
struct PlayerSquadRoleRequest {
    squad_role: String,
}

async fn update_player_squad_role(
    State(context): State<Arc<AppContext>>,
    AxumPath(player_id): AxumPath<String>,
    Json(request): Json<PlayerSquadRoleRequest>,
) -> Result<impl IntoResponse, ApiError> {
    Ok(Json(ofm_app::squad::set_player_squad_role(
        context.state_manager(),
        &player_id,
        &request.squad_role,
    )?))
}

#[derive(Deserialize)]
struct PlayerRoleRequest {
    role: Option<String>,
}

async fn update_player_role(
    State(context): State<Arc<AppContext>>,
    AxumPath(player_id): AxumPath<String>,
    Json(request): Json<PlayerRoleRequest>,
) -> Result<impl IntoResponse, ApiError> {
    Ok(Json(ofm_app::squad::set_player_role(
        context.state_manager(),
        player_id,
        request.role,
    )?))
}

#[derive(Deserialize)]
#[serde(rename_all = "camelCase")]
struct JerseyNumberRequest {
    jersey_number: Option<u8>,
}

async fn update_jersey_number(
    State(context): State<Arc<AppContext>>,
    AxumPath(player_id): AxumPath<String>,
    Json(request): Json<JerseyNumberRequest>,
) -> Result<impl IntoResponse, ApiError> {
    Ok(Json(ofm_app::squad::assign_jersey_number(
        context.state_manager(),
        &player_id,
        request.jersey_number,
    )?))
}

async fn update_tactics_phase(
    State(context): State<Arc<AppContext>>,
    Json(patch): Json<ofm_app::squad::TacticsPhasePatch>,
) -> Result<impl IntoResponse, ApiError> {
    Ok(Json(ofm_app::squad::set_tactics_phase(
        context.state_manager(),
        patch,
    )?))
}

#[derive(Deserialize)]
#[serde(rename_all = "camelCase")]
struct KitPatternRequest {
    kit_pattern: domain::team::KitPattern,
}

async fn update_kit_pattern(
    State(context): State<Arc<AppContext>>,
    Json(request): Json<KitPatternRequest>,
) -> Result<impl IntoResponse, ApiError> {
    Ok(Json(ofm_app::squad::set_team_kit_pattern(
        context.state_manager(),
        request.kit_pattern,
    )?))
}

#[derive(Deserialize)]
#[serde(rename_all = "camelCase")]
struct AutoSetPiecesRequest {
    player_ids: Vec<String>,
}

async fn auto_select_set_pieces(
    State(context): State<Arc<AppContext>>,
    Json(request): Json<AutoSetPiecesRequest>,
) -> Result<impl IntoResponse, ApiError> {
    Ok(Json(ofm_app::squad::auto_select_set_pieces(
        context.state_manager(),
        &request.player_ids,
    )?))
}

async fn hire_staff(
    State(context): State<Arc<AppContext>>,
    AxumPath(staff_id): AxumPath<String>,
) -> Result<impl IntoResponse, ApiError> {
    Ok(Json(ofm_app::staff::hire_staff(
        context.state_manager(),
        &staff_id,
    )?))
}

async fn release_staff(
    State(context): State<Arc<AppContext>>,
    AxumPath(staff_id): AxumPath<String>,
) -> Result<impl IntoResponse, ApiError> {
    Ok(Json(ofm_app::staff::release_staff(
        context.state_manager(),
        &staff_id,
    )?))
}

async fn get_finance_snapshot(
    State(context): State<Arc<AppContext>>,
    AxumPath(team_id): AxumPath<String>,
) -> Result<impl IntoResponse, ApiError> {
    Ok(Json(ofm_app::finances::get_finance_snapshot(
        context.state_manager(),
        Some(&team_id),
    )?))
}

async fn get_managed_finance_snapshot(
    State(context): State<Arc<AppContext>>,
) -> Result<impl IntoResponse, ApiError> {
    Ok(Json(ofm_app::finances::get_finance_snapshot(
        context.state_manager(),
        None,
    )?))
}

async fn request_board_support(
    State(context): State<Arc<AppContext>>,
) -> Result<impl IntoResponse, ApiError> {
    Ok(Json(ofm_app::finances::request_board_support(
        context.state_manager(),
    )?))
}

async fn request_sponsor_pitch(
    State(context): State<Arc<AppContext>>,
) -> Result<impl IntoResponse, ApiError> {
    Ok(Json(ofm_app::finances::request_sponsor_pitch(
        context.state_manager(),
    )?))
}

async fn request_marketing_campaign(
    State(context): State<Arc<AppContext>>,
) -> Result<impl IntoResponse, ApiError> {
    Ok(Json(ofm_app::finances::request_marketing_campaign(
        context.state_manager(),
    )?))
}

async fn upgrade_facility(
    State(context): State<Arc<AppContext>>,
    AxumPath(facility): AxumPath<String>,
) -> Result<impl IntoResponse, ApiError> {
    Ok(Json(ofm_app::finances::upgrade_facility(
        context.state_manager(),
        &facility,
    )?))
}

#[derive(Deserialize)]
#[serde(rename_all = "camelCase")]
struct ContractOfferRequest {
    weekly_wage: u32,
    contract_years: u32,
}

#[derive(Deserialize)]
#[serde(rename_all = "camelCase")]
struct ContractPreviewRequest {
    weekly_wage: u32,
}

#[derive(Deserialize)]
#[serde(rename_all = "camelCase")]
struct DelegateRenewalsRequest {
    player_ids: Option<Vec<String>>,
    max_wage_increase_pct: u32,
    max_contract_years: u32,
}

#[derive(Deserialize)]
struct ContractExitIntentRequest {
    reason: Option<String>,
}

async fn propose_renewal(
    State(context): State<Arc<AppContext>>,
    AxumPath(player_id): AxumPath<String>,
    Json(request): Json<ContractOfferRequest>,
) -> Result<impl IntoResponse, ApiError> {
    Ok(Json(ofm_app::contracts::propose_renewal(
        context.state_manager(),
        &player_id,
        request.weekly_wage,
        request.contract_years,
    )?))
}

async fn delegate_renewals(
    State(context): State<Arc<AppContext>>,
    Json(request): Json<DelegateRenewalsRequest>,
) -> Result<impl IntoResponse, ApiError> {
    Ok(Json(ofm_app::contracts::delegate_renewals(
        context.state_manager(),
        request.player_ids,
        request.max_wage_increase_pct,
        request.max_contract_years,
    )?))
}

async fn preview_renewal_financial_impact(
    State(context): State<Arc<AppContext>>,
    AxumPath(player_id): AxumPath<String>,
    Json(request): Json<ContractPreviewRequest>,
) -> Result<impl IntoResponse, ApiError> {
    Ok(Json(ofm_app::contracts::preview_renewal_financial_impact(
        context.state_manager(),
        &player_id,
        request.weekly_wage,
    )?))
}

async fn offer_free_agent_contract(
    State(context): State<Arc<AppContext>>,
    AxumPath(player_id): AxumPath<String>,
    Json(request): Json<ContractOfferRequest>,
) -> Result<impl IntoResponse, ApiError> {
    Ok(Json(ofm_app::contracts::offer_free_agent_contract(
        context.state_manager(),
        &player_id,
        request.weekly_wage,
        request.contract_years,
    )?))
}

async fn preview_free_agent_contract_impact(
    State(context): State<Arc<AppContext>>,
    AxumPath(player_id): AxumPath<String>,
    Json(request): Json<ContractPreviewRequest>,
) -> Result<impl IntoResponse, ApiError> {
    Ok(Json(
        ofm_app::contracts::preview_free_agent_contract_impact(
            context.state_manager(),
            &player_id,
            request.weekly_wage,
        )?,
    ))
}

async fn set_contract_exit_intent(
    State(context): State<Arc<AppContext>>,
    AxumPath(player_id): AxumPath<String>,
    Json(request): Json<ContractExitIntentRequest>,
) -> Result<impl IntoResponse, ApiError> {
    Ok(Json(ofm_app::contracts::set_contract_exit_intent(
        context.state_manager(),
        &player_id,
        request.reason,
    )?))
}

async fn clear_contract_exit_intent(
    State(context): State<Arc<AppContext>>,
    AxumPath(player_id): AxumPath<String>,
) -> Result<impl IntoResponse, ApiError> {
    Ok(Json(ofm_app::contracts::clear_contract_exit_intent(
        context.state_manager(),
        &player_id,
    )?))
}

async fn preview_contract_termination(
    State(context): State<Arc<AppContext>>,
    AxumPath(player_id): AxumPath<String>,
) -> Result<impl IntoResponse, ApiError> {
    Ok(Json(ofm_app::contracts::preview_contract_termination(
        context.state_manager(),
        &player_id,
    )?))
}

async fn terminate_contract_now(
    State(context): State<Arc<AppContext>>,
    AxumPath(player_id): AxumPath<String>,
) -> Result<impl IntoResponse, ApiError> {
    Ok(Json(ofm_app::contracts::terminate_contract_now(
        context.state_manager(),
        &player_id,
    )?))
}

#[derive(Deserialize)]
struct TeamTalkRequest {
    tone: String,
    context: String,
}

#[derive(Deserialize)]
#[serde(rename_all = "camelCase")]
struct PressConferenceRequest {
    answers: Vec<ofm_app::press_conference::PressConferenceAnswer>,
    home_team: String,
    away_team: String,
    home_score: u8,
    away_score: u8,
    user_team_name: String,
    user_team_id: String,
    #[allow(dead_code)]
    prerendered_body: Option<String>,
    #[allow(dead_code)]
    prerendered_headline: Option<String>,
}

async fn apply_team_talk(
    State(context): State<Arc<AppContext>>,
    Json(request): Json<TeamTalkRequest>,
) -> Result<impl IntoResponse, ApiError> {
    Ok(Json(ofm_app::team_talk::apply_team_talk_to_state(
        context.state_manager(),
        &request.tone,
        &request.context,
    )?))
}

async fn submit_press_conference(
    State(context): State<Arc<AppContext>>,
    Json(request): Json<PressConferenceRequest>,
) -> Result<impl IntoResponse, ApiError> {
    Ok(Json(ofm_app::press_conference::submit_press_conference(
        context.state_manager(),
        request.answers,
        request.home_team,
        request.away_team,
        request.home_score,
        request.away_score,
        request.user_team_name,
        request.user_team_id,
    )?))
}

#[derive(Deserialize)]
#[serde(rename_all = "camelCase")]
struct SingleSimulationRequest {
    seed: u64,
    home_style: ofm_app::sim_lab::PlayStyleDto,
    away_style: ofm_app::sim_lab::PlayStyleDto,
    home_formation: String,
    away_formation: String,
    home_rating: u8,
    away_rating: u8,
}

async fn run_sim_batch(
    Json(config): Json<ofm_app::sim_lab::SimBatchConfig>,
) -> Result<impl IntoResponse, ApiError> {
    let result = tokio::task::spawn_blocking(move || ofm_app::sim_lab::run_sim_batch(config))
        .await
        .map_err(|_| ApiError("be.error.taskJoinFailed".to_string()))??;
    Ok(Json(result))
}

async fn run_single_seeded_match(
    Json(request): Json<SingleSimulationRequest>,
) -> Result<impl IntoResponse, ApiError> {
    let result = tokio::task::spawn_blocking(move || {
        ofm_app::sim_lab::run_single_seeded_match(
            request.seed,
            request.home_style,
            request.away_style,
            request.home_formation,
            request.away_formation,
            request.home_rating,
            request.away_rating,
        )
    })
    .await
    .map_err(|_| ApiError("be.error.taskJoinFailed".to_string()))??;
    Ok(Json(result))
}

async fn generate_player_portrait(
    State(context): State<Arc<AppContext>>,
    Json(request): Json<ofm_app::portraits::PlayerPortraitRequest>,
) -> Result<impl IntoResponse, ApiError> {
    let cache_root = context.paths().portraits_dir().to_path_buf();
    let mut response = tokio::task::spawn_blocking(move || {
        ofm_app::portraits::generate_player_portrait(&cache_root, request)
    })
    .await
    .map_err(|_| ApiError("be.error.taskJoinFailed".to_string()))??;
    response.data_url = Some(format!("/api/v1/portraits/{}", response.cache_key));
    Ok(Json(response))
}

async fn prewarm_player_portraits(
    State(context): State<Arc<AppContext>>,
    Json(requests): Json<Vec<ofm_app::portraits::PlayerPortraitRequest>>,
) -> Result<impl IntoResponse, ApiError> {
    let cache_root = context.paths().portraits_dir().to_path_buf();
    let mut response = tokio::task::spawn_blocking(move || {
        ofm_app::portraits::prewarm_player_portraits(&cache_root, requests)
    })
    .await
    .map_err(|_| ApiError("be.error.taskJoinFailed".to_string()))??;
    for record in &mut response.records {
        record.data_url = Some(format!("/api/v1/portraits/{}", record.cache_key));
    }
    Ok(Json(response))
}

async fn get_player_portrait(
    State(context): State<Arc<AppContext>>,
    AxumPath(cache_key): AxumPath<String>,
) -> Result<impl IntoResponse, ApiError> {
    if cache_key.len() != 16 || !cache_key.bytes().all(|byte| byte.is_ascii_hexdigit()) {
        return Err(ApiError("be.error.portrait.invalidCacheKey".to_string()));
    }
    let path = context
        .paths()
        .portraits_dir()
        .join("runtime-component-recipe-rust-v1")
        .join(format!("{cache_key}.webp"));
    let bytes =
        std::fs::read(path).map_err(|_| ApiError("be.error.portrait.notFound".to_string()))?;
    Ok(([(header::CONTENT_TYPE, "image/webp")], bytes))
}

#[derive(Deserialize)]
#[serde(rename_all = "camelCase")]
struct ManagerProfileRequest {
    first_name: String,
    last_name: String,
    dob: String,
    nationality: String,
    #[serde(default)]
    force: bool,
}

fn profiles_path(context: &AppContext) -> PathBuf {
    context.paths().data_dir().join("profiles.json")
}

async fn get_manager_profiles(
    State(context): State<Arc<AppContext>>,
) -> Result<impl IntoResponse, ApiError> {
    Ok(Json(ofm_app::profiles::get_manager_profiles(
        &profiles_path(&context),
    )?))
}

async fn save_manager_profile(
    State(context): State<Arc<AppContext>>,
    Json(request): Json<ManagerProfileRequest>,
) -> Result<impl IntoResponse, ApiError> {
    Ok(Json(ofm_app::profiles::save_manager_profile(
        &profiles_path(&context),
        request.first_name,
        request.last_name,
        request.dob,
        request.nationality,
        request.force,
    )?))
}

async fn update_manager_profile(
    State(context): State<Arc<AppContext>>,
    AxumPath(id): AxumPath<String>,
    Json(request): Json<ManagerProfileRequest>,
) -> Result<impl IntoResponse, ApiError> {
    Ok(Json(ofm_app::profiles::update_manager_profile(
        &profiles_path(&context),
        &id,
        request.first_name,
        request.last_name,
        request.dob,
        request.nationality,
    )?))
}

async fn delete_manager_profile(
    State(context): State<Arc<AppContext>>,
    AxumPath(id): AxumPath<String>,
) -> Result<impl IntoResponse, ApiError> {
    Ok(Json(ofm_app::profiles::delete_manager_profile(
        &profiles_path(&context),
        &id,
    )?))
}

async fn touch_manager_profile(
    State(context): State<Arc<AppContext>>,
    AxumPath(id): AxumPath<String>,
) -> Result<impl IntoResponse, ApiError> {
    Ok(Json(ofm_app::profiles::touch_manager_profile(
        &profiles_path(&context),
        &id,
    )?))
}

#[derive(Deserialize)]
struct TransferBidRequest {
    fee: u64,
}

#[derive(Deserialize)]
#[serde(rename_all = "camelCase")]
struct LoanOfferRequest {
    end_date: String,
    wage_contribution_pct: u8,
    buy_option_fee: Option<u64>,
}

#[derive(Deserialize)]
struct OfferResponseRequest {
    accept: bool,
}

#[derive(Deserialize)]
#[serde(rename_all = "camelCase")]
struct CounterOfferRequest {
    requested_fee: u64,
}

#[derive(Deserialize)]
#[serde(rename_all = "camelCase")]
struct PlayerScoutingRequest {
    scout_id: String,
    player_id: String,
}

#[derive(Deserialize)]
#[serde(rename_all = "camelCase")]
struct YouthScoutingRequest {
    scout_id: String,
    region: Option<String>,
    objective: Option<String>,
    target_position: Option<String>,
}

#[derive(Deserialize)]
#[serde(rename_all = "camelCase")]
struct ReassignScoutRequest {
    scout_id: String,
}

async fn toggle_transfer_list(
    State(context): State<Arc<AppContext>>,
    AxumPath(player_id): AxumPath<String>,
) -> Result<impl IntoResponse, ApiError> {
    Ok(Json(ofm_app::transfers::toggle_transfer_list(
        context.state_manager(),
        &player_id,
    )?))
}

async fn toggle_loan_list(
    State(context): State<Arc<AppContext>>,
    AxumPath(player_id): AxumPath<String>,
) -> Result<impl IntoResponse, ApiError> {
    Ok(Json(ofm_app::transfers::toggle_loan_list(
        context.state_manager(),
        &player_id,
    )?))
}

async fn make_transfer_bid(
    State(context): State<Arc<AppContext>>,
    AxumPath(player_id): AxumPath<String>,
    Json(request): Json<TransferBidRequest>,
) -> Result<impl IntoResponse, ApiError> {
    Ok(Json(ofm_app::transfers::make_transfer_bid(
        context.state_manager(),
        &player_id,
        request.fee,
    )?))
}

async fn preview_transfer_bid_financial_impact(
    State(context): State<Arc<AppContext>>,
    AxumPath(player_id): AxumPath<String>,
    Json(request): Json<TransferBidRequest>,
) -> Result<impl IntoResponse, ApiError> {
    Ok(Json(
        ofm_app::transfers::preview_transfer_bid_financial_impact(
            context.state_manager(),
            &player_id,
            request.fee,
        )?,
    ))
}

async fn make_loan_offer(
    State(context): State<Arc<AppContext>>,
    AxumPath(player_id): AxumPath<String>,
    Json(request): Json<LoanOfferRequest>,
) -> Result<impl IntoResponse, ApiError> {
    Ok(Json(ofm_app::transfers::make_loan_offer(
        context.state_manager(),
        &player_id,
        &request.end_date,
        request.wage_contribution_pct,
        request.buy_option_fee,
    )?))
}

async fn exercise_loan_buy_option(
    State(context): State<Arc<AppContext>>,
    AxumPath(player_id): AxumPath<String>,
) -> Result<impl IntoResponse, ApiError> {
    Ok(Json(ofm_app::transfers::exercise_loan_buy_option(
        context.state_manager(),
        &player_id,
    )?))
}

async fn respond_to_offer(
    State(context): State<Arc<AppContext>>,
    AxumPath((player_id, offer_id)): AxumPath<(String, String)>,
    Json(request): Json<OfferResponseRequest>,
) -> Result<impl IntoResponse, ApiError> {
    Ok(Json(ofm_app::transfers::respond_to_offer(
        context.state_manager(),
        &player_id,
        &offer_id,
        request.accept,
    )?))
}

async fn respond_to_loan_offer(
    State(context): State<Arc<AppContext>>,
    AxumPath((player_id, offer_id)): AxumPath<(String, String)>,
    Json(request): Json<OfferResponseRequest>,
) -> Result<impl IntoResponse, ApiError> {
    Ok(Json(ofm_app::transfers::respond_to_loan_offer(
        context.state_manager(),
        &player_id,
        &offer_id,
        request.accept,
    )?))
}

async fn counter_loan_offer(
    State(context): State<Arc<AppContext>>,
    AxumPath((player_id, offer_id)): AxumPath<(String, String)>,
    Json(request): Json<LoanOfferRequest>,
) -> Result<impl IntoResponse, ApiError> {
    Ok(Json(ofm_app::transfers::counter_loan_offer(
        context.state_manager(),
        &player_id,
        &offer_id,
        &request.end_date,
        request.wage_contribution_pct,
        request.buy_option_fee,
    )?))
}

async fn counter_offer(
    State(context): State<Arc<AppContext>>,
    AxumPath((player_id, offer_id)): AxumPath<(String, String)>,
    Json(request): Json<CounterOfferRequest>,
) -> Result<impl IntoResponse, ApiError> {
    Ok(Json(ofm_app::transfers::counter_offer(
        context.state_manager(),
        &player_id,
        &offer_id,
        request.requested_fee,
    )?))
}

async fn send_scout(
    State(context): State<Arc<AppContext>>,
    Json(request): Json<PlayerScoutingRequest>,
) -> Result<impl IntoResponse, ApiError> {
    Ok(Json(ofm_app::transfers::send_scout(
        context.state_manager(),
        &request.scout_id,
        &request.player_id,
    )?))
}

async fn start_youth_scouting(
    State(context): State<Arc<AppContext>>,
    Json(request): Json<YouthScoutingRequest>,
) -> Result<impl IntoResponse, ApiError> {
    Ok(Json(ofm_app::transfers::start_youth_scouting(
        context.state_manager(),
        &request.scout_id,
        request.region.as_deref(),
        request.objective.as_deref(),
        request.target_position.as_deref(),
    )?))
}

async fn cancel_youth_scouting(
    State(context): State<Arc<AppContext>>,
    AxumPath(assignment_id): AxumPath<String>,
) -> Result<impl IntoResponse, ApiError> {
    Ok(Json(ofm_app::transfers::cancel_youth_scouting(
        context.state_manager(),
        &assignment_id,
    )?))
}

async fn reassign_youth_scouting(
    State(context): State<Arc<AppContext>>,
    AxumPath(assignment_id): AxumPath<String>,
    Json(request): Json<ReassignScoutRequest>,
) -> Result<impl IntoResponse, ApiError> {
    Ok(Json(ofm_app::transfers::reassign_youth_scouting(
        context.state_manager(),
        &assignment_id,
        &request.scout_id,
    )?))
}

#[derive(Deserialize)]
#[serde(rename_all = "camelCase")]
struct StartLiveMatchRequest {
    fixture_index: usize,
    mode: String,
    allows_extra_time: bool,
    home_team_id: Option<String>,
    away_team_id: Option<String>,
}

async fn start_live_match(
    State(context): State<Arc<AppContext>>,
    Json(request): Json<StartLiveMatchRequest>,
) -> Result<impl IntoResponse, ApiError> {
    let snapshot = tokio::task::spawn_blocking(move || {
        ofm_app::live_match::start_live_match(
            context.state_manager(),
            request.fixture_index,
            &request.mode,
            request.allows_extra_time,
            request.home_team_id.as_deref(),
            request.away_team_id.as_deref(),
        )
    })
    .await
    .map_err(|_| ApiError("be.error.taskJoinFailed".to_string()))??;
    Ok(Json(snapshot))
}

#[derive(Deserialize)]
struct StepLiveMatchRequest {
    minutes: u16,
}

async fn step_live_match(
    State(context): State<Arc<AppContext>>,
    Json(request): Json<StepLiveMatchRequest>,
) -> Result<impl IntoResponse, ApiError> {
    let results = tokio::task::spawn_blocking(move || {
        ofm_app::live_match::step_live_match(context.state_manager(), request.minutes)
    })
    .await
    .map_err(|_| ApiError("be.error.taskJoinFailed".to_string()))??;
    Ok(Json(results))
}

#[derive(Deserialize)]
struct MatchCommandRequest {
    command: engine::MatchCommand,
}

async fn apply_match_command(
    State(context): State<Arc<AppContext>>,
    Json(request): Json<MatchCommandRequest>,
) -> Result<impl IntoResponse, ApiError> {
    let snapshot = tokio::task::spawn_blocking(move || {
        ofm_app::live_match::apply_match_command(context.state_manager(), request.command)
    })
    .await
    .map_err(|_| ApiError("be.error.taskJoinFailed".to_string()))??;
    Ok(Json(snapshot))
}

async fn get_live_match_snapshot(
    State(context): State<Arc<AppContext>>,
) -> Result<impl IntoResponse, ApiError> {
    Ok(Json(ofm_app::live_match::get_match_snapshot(
        context.state_manager(),
    )?))
}

async fn finish_live_match(
    State(context): State<Arc<AppContext>>,
) -> Result<impl IntoResponse, ApiError> {
    let response = tokio::task::spawn_blocking(move || {
        ofm_app::live_match::finish_live_match(context.state_manager())
    })
    .await
    .map_err(|_| ApiError("be.error.taskJoinFailed".to_string()))??;
    Ok(Json(response))
}

#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
struct LoadGameResponse {
    manager_name: String,
}

async fn load_game(
    State(context): State<Arc<AppContext>>,
    AxumPath(save_id): AxumPath<String>,
) -> Result<impl IntoResponse, ApiError> {
    Ok(Json(LoadGameResponse {
        manager_name: context.load_game(&save_id)?,
    }))
}

async fn delete_save(
    State(context): State<Arc<AppContext>>,
    AxumPath(save_id): AxumPath<String>,
) -> Result<impl IntoResponse, ApiError> {
    Ok(Json(context.delete_save(&save_id)?))
}

async fn save_session(State(context): State<Arc<AppContext>>) -> Result<StatusCode, ApiError> {
    context.save_active_game()?;
    Ok(StatusCode::NO_CONTENT)
}

async fn exit_session(State(context): State<Arc<AppContext>>) -> Result<StatusCode, ApiError> {
    context.exit_to_menu()?;
    Ok(StatusCode::NO_CONTENT)
}

async fn api_not_found() -> StatusCode {
    StatusCode::NOT_FOUND
}

/// Build the single-origin HTTP surface: health/API routes are matched first,
/// then real static files, then the React entry point for client-side routes.
pub fn build_router(context: Arc<AppContext>, static_dir: impl AsRef<Path>) -> Router {
    let static_dir = static_dir.as_ref().to_path_buf();
    let index_file = static_dir.join("index.html");
    let static_service = ServeDir::new(static_dir).fallback(ServeFile::new(index_file));

    Router::new()
        .route("/health/live", get(live))
        .route("/health/ready", get(ready))
        .route("/api/v1/saves", get(list_saves).delete(clear_all_saves))
        .route("/api/v1/saves/{save_id}/load", post(load_game))
        .route("/api/v1/saves/{save_id}/delete", post(delete_save))
        .route("/api/v1/session", get(get_session))
        .route("/api/v1/session/save-id", get(get_active_save_id))
        .route("/api/v1/session/summary", get(get_session_summary))
        .route("/api/v1/nations", get(get_nations))
        .route("/api/v1/worlds", get(get_worlds))
        .route("/api/v1/worlds/import", post(import_world_database))
        .route(
            "/api/v1/worlds/competition-definitions/validate",
            post(validate_competition_definitions),
        )
        .route("/api/v1/session/world/export", get(export_current_world))
        .route(
            "/api/v1/packages",
            get(list_installed_packages).post(install_package),
        )
        .route("/api/v1/packages/stack/check", post(check_package_stack))
        .route("/api/v1/packages/{id}", delete(uninstall_package))
        .route(
            "/api/v1/package-assets/{*asset_path}",
            get(get_package_asset),
        )
        .route("/api/v1/editor/projects", post(create_editor_project))
        .route(
            "/api/v1/editor/projects/import",
            post(import_editor_project),
        )
        .route(
            "/api/v1/editor/projects/{project_id}",
            get(read_editor_project).put(save_editor_project),
        )
        .route(
            "/api/v1/editor/projects/{project_id}/inspect",
            get(inspect_editor_project),
        )
        .route(
            "/api/v1/editor/projects/{project_id}/build",
            post(build_editor_project),
        )
        .route(
            "/api/v1/editor/projects/{project_id}/asset-uploads/{entity_id}",
            post(upload_editor_asset),
        )
        .route(
            "/api/v1/editor/projects/{project_id}/assets/{*asset_path}",
            get(get_editor_asset),
        )
        .route("/api/v1/editor/csv/teams", post(export_teams_csv))
        .route("/api/v1/editor/csv/players", post(export_players_csv))
        .route("/api/v1/games", post(create_game))
        .route("/api/v1/session/team", post(select_team))
        .route("/api/v1/session/blockers", get(get_blockers))
        .route("/api/v1/session/advance", post(advance_session))
        .route("/api/v1/session/advance/day", post(advance_one_day))
        .route("/api/v1/session/advance/raw", post(advance_raw_time))
        .route("/api/v1/session/advance/to-match", post(advance_to_match))
        .route("/api/v1/session/advance/to-event", post(advance_to_event))
        .route(
            "/api/v1/session/season/complete",
            get(check_season_complete),
        )
        .route(
            "/api/v1/session/season/advance",
            post(advance_to_next_season),
        )
        .route("/api/v1/session/season/awards", get(get_season_awards))
        .route("/api/v1/teams/{team_id}/squad", get(get_squad))
        .route("/api/v1/teams/{team_id}/staff", get(get_staff))
        .route("/api/v1/jobs", get(get_available_jobs))
        .route("/api/v1/jobs/{team_id}/applications", post(apply_for_job))
        .route("/api/v1/players/query", post(query_players))
        .route(
            "/api/v1/players/{player_id}/stats",
            get(get_player_stats_overview),
        )
        .route(
            "/api/v1/players/{player_id}/matches",
            get(get_player_match_history),
        )
        .route("/api/v1/teams/query", post(query_teams))
        .route(
            "/api/v1/teams/{team_id}/stats",
            get(get_team_stats_overview),
        )
        .route(
            "/api/v1/teams/{team_id}/matches",
            get(get_team_match_history),
        )
        .route("/api/v1/schedule/query", post(query_schedule_slice))
        .route("/api/v1/news", get(get_news))
        .route("/api/v1/messages", get(get_messages))
        .route(
            "/api/v1/messages/{message_id}/read",
            patch(mark_message_read),
        )
        .route("/api/v1/messages/{message_id}", delete(delete_message))
        .route("/api/v1/messages/delete", post(delete_messages))
        .route("/api/v1/messages/read-all", post(mark_all_messages_read))
        .route("/api/v1/messages/clear-old", post(clear_old_messages))
        .route(
            "/api/v1/messages/{message_id}/actions/{action_id}/resolve",
            post(resolve_message_action),
        )
        .route("/api/v1/competitions", get(get_competitions))
        .route("/api/v1/session/formation", patch(update_formation))
        .route("/api/v1/session/starting-xi", put(update_starting_xi))
        .route("/api/v1/session/training", patch(update_training))
        .route(
            "/api/v1/session/training/schedule",
            patch(update_training_schedule),
        )
        .route(
            "/api/v1/session/training/groups",
            put(update_training_groups),
        )
        .route(
            "/api/v1/players/{player_id}/training-focus",
            patch(update_player_training_focus),
        )
        .route("/api/v1/session/play-style", patch(update_play_style))
        .route("/api/v1/session/match-roles", put(update_match_roles))
        .route(
            "/api/v1/players/{player_id}/squad-role",
            patch(update_player_squad_role),
        )
        .route(
            "/api/v1/players/{player_id}/role",
            patch(update_player_role),
        )
        .route(
            "/api/v1/players/{player_id}/jersey-number",
            patch(update_jersey_number),
        )
        .route("/api/v1/session/tactics", patch(update_tactics_phase))
        .route("/api/v1/session/kit-pattern", patch(update_kit_pattern))
        .route(
            "/api/v1/session/set-pieces/auto-select",
            post(auto_select_set_pieces),
        )
        .route("/api/v1/staff/{staff_id}/hire", post(hire_staff))
        .route("/api/v1/staff/{staff_id}", delete(release_staff))
        .route("/api/v1/teams/{team_id}/finance", get(get_finance_snapshot))
        .route("/api/v1/session/finance", get(get_managed_finance_snapshot))
        .route(
            "/api/v1/session/finance/board-support",
            post(request_board_support),
        )
        .route(
            "/api/v1/session/finance/sponsor-pitch",
            post(request_sponsor_pitch),
        )
        .route(
            "/api/v1/session/finance/marketing-campaign",
            post(request_marketing_campaign),
        )
        .route(
            "/api/v1/session/facilities/{facility}/upgrade",
            post(upgrade_facility),
        )
        .route(
            "/api/v1/players/{player_id}/contract/renewal",
            post(propose_renewal),
        )
        .route(
            "/api/v1/players/{player_id}/contract/renewal/preview",
            post(preview_renewal_financial_impact),
        )
        .route(
            "/api/v1/session/contracts/delegate",
            post(delegate_renewals),
        )
        .route("/api/v1/session/team-talk", post(apply_team_talk))
        .route(
            "/api/v1/session/press-conference",
            post(submit_press_conference),
        )
        .route("/api/v1/simulations/batch", post(run_sim_batch))
        .route("/api/v1/simulations/single", post(run_single_seeded_match))
        .route(
            "/api/v1/manager-profiles",
            get(get_manager_profiles).post(save_manager_profile),
        )
        .route(
            "/api/v1/manager-profiles/{id}",
            put(update_manager_profile).delete(delete_manager_profile),
        )
        .route(
            "/api/v1/manager-profiles/{id}/touch",
            post(touch_manager_profile),
        )
        .route("/api/v1/portraits", post(generate_player_portrait))
        .route("/api/v1/portraits/prewarm", post(prewarm_player_portraits))
        .route("/api/v1/portraits/{cache_key}", get(get_player_portrait))
        .route(
            "/api/v1/free-agents/{player_id}/contract",
            post(offer_free_agent_contract),
        )
        .route(
            "/api/v1/free-agents/{player_id}/contract/preview",
            post(preview_free_agent_contract_impact),
        )
        .route(
            "/api/v1/players/{player_id}/contract/exit-intent",
            put(set_contract_exit_intent).delete(clear_contract_exit_intent),
        )
        .route(
            "/api/v1/players/{player_id}/contract/termination",
            get(preview_contract_termination).post(terminate_contract_now),
        )
        .route(
            "/api/v1/players/{player_id}/transfer-list",
            patch(toggle_transfer_list),
        )
        .route(
            "/api/v1/players/{player_id}/loan-list",
            patch(toggle_loan_list),
        )
        .route(
            "/api/v1/players/{player_id}/transfer-bids",
            post(make_transfer_bid),
        )
        .route(
            "/api/v1/players/{player_id}/transfer-bids/preview",
            post(preview_transfer_bid_financial_impact),
        )
        .route(
            "/api/v1/players/{player_id}/loan-offers",
            post(make_loan_offer),
        )
        .route(
            "/api/v1/players/{player_id}/loan-buy-option",
            post(exercise_loan_buy_option),
        )
        .route(
            "/api/v1/players/{player_id}/transfer-offers/{offer_id}/response",
            post(respond_to_offer),
        )
        .route(
            "/api/v1/players/{player_id}/transfer-offers/{offer_id}/counter",
            post(counter_offer),
        )
        .route(
            "/api/v1/players/{player_id}/loan-offers/{offer_id}/response",
            post(respond_to_loan_offer),
        )
        .route(
            "/api/v1/players/{player_id}/loan-offers/{offer_id}/counter",
            post(counter_loan_offer),
        )
        .route("/api/v1/scouting/player-assignments", post(send_scout))
        .route(
            "/api/v1/scouting/youth-assignments",
            post(start_youth_scouting),
        )
        .route(
            "/api/v1/scouting/youth-assignments/{assignment_id}",
            delete(cancel_youth_scouting),
        )
        .route(
            "/api/v1/scouting/youth-assignments/{assignment_id}/scout",
            put(reassign_youth_scouting),
        )
        .route(
            "/api/v1/matches/live",
            get(get_live_match_snapshot).post(start_live_match),
        )
        .route("/api/v1/matches/live/step", post(step_live_match))
        .route("/api/v1/matches/live/commands", post(apply_match_command))
        .route("/api/v1/matches/live/finish", post(finish_live_match))
        .route("/api/v1/session/save", post(save_session))
        .route("/api/v1/session/exit", post(exit_session))
        .route("/api/{*path}", any(api_not_found))
        .fallback_service(static_service)
        .layer(DefaultBodyLimit::max(
            ofm_core::generator::MAX_ARCHIVE_BYTES as usize,
        ))
        .with_state(context)
}

#[cfg(test)]
mod tests {
    use axum::{
        body::{Body, to_bytes},
        http::{Request, StatusCode, header},
    };
    use ofm_app::AppContext;
    use std::sync::Arc;
    use tower::ServiceExt;

    use super::{WebConfig, build_router};

    #[test]
    fn web_config_uses_the_single_container_defaults() {
        let config = WebConfig::from_lookup(|_| None).expect("default Web configuration");

        assert_eq!(config.socket_addr().to_string(), "0.0.0.0:8080");
        assert_eq!(config.data_dir(), std::path::Path::new("/data"));
        assert_eq!(config.static_dir(), std::path::Path::new("/app/public"));
    }

    #[test]
    fn web_config_rejects_an_invalid_port_before_startup() {
        let result =
            WebConfig::from_lookup(|name| (name == "OFM_PORT").then(|| "not-a-port".to_string()));

        assert_eq!(
            result.expect_err("invalid port should fail"),
            "be.error.web.invalidPort"
        );
    }

    fn test_context(data_dir: &std::path::Path) -> Arc<AppContext> {
        Arc::new(AppContext::initialize(data_dir).expect("application context"))
    }

    fn active_test_context(data_dir: &std::path::Path) -> Arc<AppContext> {
        use chrono::{TimeZone, Utc};
        use domain::manager::Manager;
        use domain::staff::{Staff, StaffAttributes, StaffRole};
        use domain::team::Team;
        use ofm_core::clock::GameClock;
        use ofm_core::game::Game;

        let context = test_context(data_dir);
        let clock = GameClock::new(Utc.with_ymd_and_hms(2026, 8, 7, 12, 0, 0).unwrap());
        let mut manager = Manager::new(
            "manager-1".to_string(),
            "Test".to_string(),
            "Manager".to_string(),
            "1980-01-01".to_string(),
            "England".to_string(),
        );
        manager.hire("team-1".to_string());
        let team = Team::new(
            "team-1".to_string(),
            "Test FC".to_string(),
            "TST".to_string(),
            "England".to_string(),
            "London".to_string(),
            "Test Ground".to_string(),
            25_000,
        );
        let mut staff = Staff::new(
            "staff-1".to_string(),
            "Alex".to_string(),
            "Coach".to_string(),
            "1985-01-01".to_string(),
            StaffRole::Coach,
            StaffAttributes {
                coaching: 70,
                judging_ability: 50,
                judging_potential: 50,
                physiotherapy: 30,
            },
        );
        staff.wage = 12_000;
        context.state_manager().set_game(Game::new(
            clock,
            manager,
            vec![team],
            vec![],
            vec![staff],
            vec![],
        ));
        context
    }

    fn live_match_test_context(data_dir: &std::path::Path) -> Arc<AppContext> {
        use chrono::{TimeZone, Utc};
        use domain::league::{Fixture, FixtureCompetition, FixtureStatus, League, StandingEntry};
        use domain::manager::Manager;
        use domain::player::{Player, PlayerAttributes, Position};
        use domain::team::Team;
        use ofm_core::clock::GameClock;
        use ofm_core::game::Game;

        fn attributes(position: &Position) -> PlayerAttributes {
            let goalkeeper = matches!(position, Position::Goalkeeper);
            PlayerAttributes {
                pace: 65,
                stamina: 65,
                strength: 65,
                agility: 65,
                passing: 65,
                shooting: if goalkeeper { 30 } else { 65 },
                tackling: if goalkeeper { 30 } else { 65 },
                dribbling: if goalkeeper { 30 } else { 65 },
                defending: if goalkeeper { 30 } else { 65 },
                positioning: 65,
                vision: 65,
                decisions: 65,
                composure: 65,
                aggression: 50,
                teamwork: 65,
                leadership: 50,
                handling: if goalkeeper { 75 } else { 20 },
                reflexes: if goalkeeper { 75 } else { 20 },
                aerial: 60,
            }
        }

        fn squad(team_id: &str) -> Vec<Player> {
            let positions = std::iter::once(Position::Goalkeeper)
                .chain(std::iter::repeat_n(Position::Defender, 4))
                .chain(std::iter::repeat_n(Position::Midfielder, 4))
                .chain(std::iter::repeat_n(Position::Forward, 2));
            positions
                .enumerate()
                .map(|(index, position)| {
                    let mut player = Player::new(
                        format!("{team_id}-player-{index}"),
                        format!("P{index}"),
                        format!("Player {index}"),
                        "1995-01-01".to_string(),
                        "England".to_string(),
                        position.clone(),
                        attributes(&position),
                    );
                    player.team_id = Some(team_id.to_string());
                    player
                })
                .collect()
        }

        let context = test_context(data_dir);
        let clock = GameClock::new(Utc.with_ymd_and_hms(2026, 8, 7, 12, 0, 0).unwrap());
        let mut manager = Manager::new(
            "manager-1".to_string(),
            "Test".to_string(),
            "Manager".to_string(),
            "1980-01-01".to_string(),
            "England".to_string(),
        );
        manager.hire("team-1".to_string());
        let teams = vec![
            Team::new(
                "team-1".to_string(),
                "Home FC".to_string(),
                "HOM".to_string(),
                "England".to_string(),
                "London".to_string(),
                "Home Ground".to_string(),
                25_000,
            ),
            Team::new(
                "team-2".to_string(),
                "Away FC".to_string(),
                "AWY".to_string(),
                "England".to_string(),
                "Leeds".to_string(),
                "Away Ground".to_string(),
                25_000,
            ),
        ];
        let mut players = squad("team-1");
        players.extend(squad("team-2"));
        let league = League {
            id: "league-1".to_string(),
            name: "Test League".to_string(),
            season: 2026,
            fixtures: vec![Fixture {
                id: "fixture-1".to_string(),
                competition_id: "league-1".to_string(),
                matchday: 1,
                date: "2026-08-07".to_string(),
                home_team_id: "team-1".to_string(),
                away_team_id: "team-2".to_string(),
                competition: FixtureCompetition::League,
                status: FixtureStatus::Scheduled,
                result: None,
            }],
            standings: vec![
                StandingEntry::new("team-1".to_string()),
                StandingEntry::new("team-2".to_string()),
            ],
            ..League::default()
        };
        let mut game = Game::new(clock, manager, teams, players, vec![], vec![]);
        game.league = Some(league.clone());
        game.competitions = vec![league];
        context.state_manager().set_game(game);
        context
    }

    fn finance_test_context(data_dir: &std::path::Path, pressured: bool) -> Arc<AppContext> {
        let context = active_test_context(data_dir);
        context
            .state_manager()
            .update_game(|game| {
                let team = &mut game.teams[0];
                team.finance = if pressured { -40_000 } else { 1_000_000 };
                team.wage_budget = if pressured { 100 } else { 120_000 };
                team.transfer_budget = 300_000;
                game.manager.satisfaction = 70;
            })
            .expect("active finance game");
        context
    }

    fn contract_test_context(data_dir: &std::path::Path) -> Arc<AppContext> {
        use domain::player::Position;
        use domain::season::TransferWindowStatus;
        use domain::staff::{Staff, StaffAttributes, StaffRole};

        let context = live_match_test_context(data_dir);
        context
            .state_manager()
            .update_game(|game| {
                game.teams[0].finance = 1_000_000;
                game.teams[0].wage_budget = 50_000;
                let player = &mut game.players[0];
                player.wage = 12_000;
                player.contract_end = Some("2026-10-15".to_string());
                player.market_value = 350_000;
                player.morale = 75;

                let mut extra = player.clone();

                let termination_player = &mut game.players[10];
                termination_player.wage = 8_000;
                termination_player.contract_end = Some("2027-08-01".to_string());
                termination_player.market_value = 250_000;

                extra.id = "team-1-extra-player".to_string();
                extra.match_name = "Extra".to_string();
                extra.full_name = "Extra Player".to_string();
                extra.position = Position::Forward;
                extra.natural_position = Position::Forward;
                game.players.push(extra);

                let mut free_agent = game.players[12].clone();
                free_agent.id = "free-agent-1".to_string();
                free_agent.match_name = "Free Agent".to_string();
                free_agent.full_name = "Free Agent One".to_string();
                free_agent.team_id = None;
                free_agent.contract_end = None;
                free_agent.wage = 0;
                free_agent.market_value = 600_000;
                game.players.push(free_agent);

                let mut assistant = Staff::new(
                    "assistant-1".to_string(),
                    "Alex".to_string(),
                    "Assistant".to_string(),
                    "1985-01-01".to_string(),
                    StaffRole::AssistantManager,
                    StaffAttributes {
                        coaching: 82,
                        judging_ability: 76,
                        judging_potential: 74,
                        physiotherapy: 30,
                    },
                );
                assistant.team_id = Some("team-1".to_string());
                game.staff.push(assistant);
                game.season_context.transfer_window.status = TransferWindowStatus::Open;
            })
            .expect("active contract game");
        context
    }

    fn transfer_test_context(data_dir: &std::path::Path) -> Arc<AppContext> {
        use domain::player::{LoanOffer, LoanOfferStatus, TransferOffer, TransferOfferStatus};
        use domain::season::TransferWindowStatus;
        use domain::staff::{Staff, StaffAttributes, StaffRole};

        let context = live_match_test_context(data_dir);
        context
            .state_manager()
            .update_game(|game| {
                game.teams[0].finance = 5_000_000;
                game.teams[0].transfer_budget = 2_000_000;
                game.teams[0].wage_budget = 3_000_000;
                game.teams[0].reputation = 700;
                game.teams[1].finance = 6_000_000;
                game.teams[1].transfer_budget = 3_000_000;
                game.teams[1].reputation = 350;
                game.season_context.transfer_window.status = TransferWindowStatus::Open;

                let owned = game
                    .players
                    .iter_mut()
                    .find(|player| player.id == "team-1-player-0")
                    .expect("owned player");
                owned.market_value = 1_000_000;
                owned.wage = 520_000;
                owned.ovr = 68;
                owned.potential = 78;
                owned.transfer_offers.push(TransferOffer {
                    id: "offer-1".to_string(),
                    from_team_id: "team-2".to_string(),
                    fee: 900_000,
                    wage_offered: 0,
                    last_manager_fee: None,
                    negotiation_round: 1,
                    suggested_counter_fee: None,
                    status: TransferOfferStatus::Pending,
                    date: "2026-08-07".to_string(),
                    registration_date: None,
                });
                owned.loan_listed = true;
                owned.loan_offers.push(LoanOffer {
                    id: "loan-offer-1".to_string(),
                    from_team_id: "team-2".to_string(),
                    parent_team_id: "team-1".to_string(),
                    start_date: "2026-08-07".to_string(),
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
                    date: "2026-08-07".to_string(),
                });

                let target = game
                    .players
                    .iter_mut()
                    .find(|player| player.id == "team-2-player-10")
                    .expect("bid target");
                target.market_value = 1_000_000;
                target.wage = 52_000;
                target.morale = 35;
                target.stats.appearances = 1;
                target.loan_listed = true;

                for index in 1..=3 {
                    let mut scout = Staff::new(
                        format!("scout-{index}"),
                        "Test".to_string(),
                        format!("Scout {index}"),
                        "1985-01-01".to_string(),
                        StaffRole::Scout,
                        StaffAttributes {
                            coaching: 30,
                            judging_ability: 80,
                            judging_potential: 80,
                            physiotherapy: 20,
                        },
                    );
                    scout.team_id = Some("team-1".to_string());
                    game.staff.push(scout);
                }
            })
            .expect("active transfer game");
        context
    }

    #[tokio::test]
    async fn liveness_and_readiness_are_available_without_an_active_game() {
        let temp = tempfile::tempdir().expect("temporary directory");
        let static_dir = temp.path().join("public");
        std::fs::create_dir_all(&static_dir).expect("static directory");
        std::fs::write(static_dir.join("index.html"), "web shell").expect("index file");
        let router = build_router(test_context(&temp.path().join("data")), &static_dir);

        for path in ["/health/live", "/health/ready"] {
            let response = router
                .clone()
                .oneshot(Request::get(path).body(Body::empty()).expect("request"))
                .await
                .expect("health response");
            assert_eq!(response.status(), StatusCode::OK);
            let body = to_bytes(response.into_body(), usize::MAX)
                .await
                .expect("health body");
            assert_eq!(body.as_ref(), br#"{"status":"ok"}"#);
        }
    }

    #[tokio::test]
    async fn static_assets_and_spa_routes_are_served_from_the_same_router() {
        let temp = tempfile::tempdir().expect("temporary directory");
        let static_dir = temp.path().join("public");
        std::fs::create_dir_all(static_dir.join("assets")).expect("asset directory");
        std::fs::write(static_dir.join("index.html"), "web shell").expect("index file");
        std::fs::write(static_dir.join("assets/app.js"), "asset body").expect("asset file");
        let router = build_router(test_context(&temp.path().join("data")), &static_dir);

        let asset = router
            .clone()
            .oneshot(
                Request::get("/assets/app.js")
                    .body(Body::empty())
                    .expect("asset request"),
            )
            .await
            .expect("asset response");
        assert_eq!(asset.status(), StatusCode::OK);
        assert_eq!(
            to_bytes(asset.into_body(), usize::MAX)
                .await
                .expect("asset body")
                .as_ref(),
            b"asset body"
        );

        let spa = router
            .oneshot(
                Request::get("/dashboard")
                    .body(Body::empty())
                    .expect("spa request"),
            )
            .await
            .expect("spa response");
        assert_eq!(spa.status(), StatusCode::OK);
        assert_eq!(
            to_bytes(spa.into_body(), usize::MAX)
                .await
                .expect("spa body")
                .as_ref(),
            b"web shell"
        );
    }

    #[tokio::test]
    async fn save_and_session_endpoints_use_json_instead_of_the_spa_fallback() {
        let temp = tempfile::tempdir().expect("temporary directory");
        let static_dir = temp.path().join("public");
        std::fs::create_dir_all(&static_dir).expect("static directory");
        std::fs::write(static_dir.join("index.html"), "web shell").expect("index file");
        let router = build_router(test_context(&temp.path().join("data")), &static_dir);

        let saves = router
            .clone()
            .oneshot(
                Request::get("/api/v1/saves")
                    .body(Body::empty())
                    .expect("saves request"),
            )
            .await
            .expect("saves response");
        assert_eq!(saves.status(), StatusCode::OK);
        assert_eq!(
            to_bytes(saves.into_body(), usize::MAX)
                .await
                .expect("saves body")
                .as_ref(),
            b"[]"
        );

        let session = router
            .oneshot(
                Request::get("/api/v1/session")
                    .body(Body::empty())
                    .expect("session request"),
            )
            .await
            .expect("session response");
        assert_eq!(session.status(), StatusCode::CONFLICT);
        let body = to_bytes(session.into_body(), usize::MAX)
            .await
            .expect("session body");
        let payload: serde_json::Value = serde_json::from_slice(&body).expect("error json");
        assert_eq!(payload["error"]["key"], "be.error.noActiveGameSession");
        assert_eq!(payload["error"]["params"], serde_json::json!({}));

        let save_id = build_router(test_context(&temp.path().join("other-data")), &static_dir)
            .oneshot(
                Request::get("/api/v1/session/save-id")
                    .body(Body::empty())
                    .expect("save id request"),
            )
            .await
            .expect("save id response");
        assert_eq!(save_id.status(), StatusCode::OK);
        assert_eq!(
            to_bytes(save_id.into_body(), usize::MAX)
                .await
                .expect("save id body")
                .as_ref(),
            b"null"
        );
    }

    #[tokio::test]
    async fn world_and_nation_catalogs_are_available_before_a_game_starts() {
        let temp = tempfile::tempdir().expect("temporary directory");
        let static_dir = temp.path().join("public");
        std::fs::create_dir_all(&static_dir).expect("static directory");
        std::fs::write(static_dir.join("index.html"), "web shell").expect("index file");
        let router = build_router(test_context(&temp.path().join("data")), &static_dir);

        let nations = router
            .clone()
            .oneshot(
                Request::get("/api/v1/nations")
                    .body(Body::empty())
                    .expect("nations request"),
            )
            .await
            .expect("nations response");
        assert_eq!(nations.status(), StatusCode::OK);
        let payload: serde_json::Value = serde_json::from_slice(
            &to_bytes(nations.into_body(), usize::MAX)
                .await
                .expect("nations body"),
        )
        .expect("nations json");
        assert!(payload.as_array().is_some_and(|items| items.len() > 100));
        assert!(
            payload
                .as_array()
                .is_some_and(|items| { items.iter().any(|nation| nation["code"] == "ENG") })
        );

        let worlds = router
            .oneshot(
                Request::get("/api/v1/worlds")
                    .body(Body::empty())
                    .expect("worlds request"),
            )
            .await
            .expect("worlds response");
        assert_eq!(worlds.status(), StatusCode::OK);
        let payload: serde_json::Value = serde_json::from_slice(
            &to_bytes(worlds.into_body(), usize::MAX)
                .await
                .expect("worlds body"),
        )
        .expect("worlds json");
        assert_eq!(payload[0]["id"], "random");
        assert_eq!(payload[0]["team_count"], 440);
    }

    #[tokio::test]
    async fn browser_can_create_a_game_select_a_team_and_receive_a_save() {
        let temp = tempfile::tempdir().expect("temporary directory");
        let static_dir = temp.path().join("public");
        std::fs::create_dir_all(&static_dir).expect("static directory");
        std::fs::write(static_dir.join("index.html"), "web shell").expect("index file");
        let router = build_router(test_context(&temp.path().join("data")), &static_dir);

        let created = router
            .clone()
            .oneshot(
                Request::post("/api/v1/games")
                    .header("content-type", "application/json")
                    .body(Body::from(
                        r#"{"firstName":"Web","lastName":"Manager","dob":"1980-01-01","nationality":"ENG","startupOptions":{"startYear":2026,"startPhase":"seasonStart","historyDepthYears":0}}"#,
                    ))
                    .expect("new game request"),
            )
            .await
            .expect("new game response");
        assert_eq!(created.status(), StatusCode::OK);
        let payload: serde_json::Value = serde_json::from_slice(
            &to_bytes(created.into_body(), usize::MAX)
                .await
                .expect("new game body"),
        )
        .expect("new game json");
        assert_eq!(payload["manager"]["team_id"], serde_json::Value::Null);
        let team_id = payload["teams"][0]["id"]
            .as_str()
            .expect("generated team id")
            .to_string();

        let selected = router
            .clone()
            .oneshot(
                Request::post("/api/v1/session/team")
                    .header("content-type", "application/json")
                    .body(Body::from(
                        serde_json::json!({ "teamId": team_id }).to_string(),
                    ))
                    .expect("team selection request"),
            )
            .await
            .expect("team selection response");
        assert_eq!(selected.status(), StatusCode::OK);
        let payload: serde_json::Value = serde_json::from_slice(
            &to_bytes(selected.into_body(), usize::MAX)
                .await
                .expect("team selection body"),
        )
        .expect("team selection json");
        assert_eq!(payload["manager"]["team_id"], team_id);

        let save_id = router
            .oneshot(
                Request::get("/api/v1/session/save-id")
                    .body(Body::empty())
                    .expect("save id request"),
            )
            .await
            .expect("save id response");
        assert_eq!(save_id.status(), StatusCode::OK);
        assert_ne!(
            to_bytes(save_id.into_body(), usize::MAX)
                .await
                .expect("save id body")
                .as_ref(),
            b"null"
        );
    }

    #[tokio::test]
    async fn unknown_api_paths_never_return_the_react_entry_point() {
        let temp = tempfile::tempdir().expect("temporary directory");
        let static_dir = temp.path().join("public");
        std::fs::create_dir_all(&static_dir).expect("static directory");
        std::fs::write(static_dir.join("index.html"), "web shell").expect("index file");
        let router = build_router(test_context(&temp.path().join("data")), &static_dir);

        let response = router
            .oneshot(
                Request::get("/api/v1/not-a-real-endpoint")
                    .body(Body::empty())
                    .expect("unknown API request"),
            )
            .await
            .expect("unknown API response");

        assert_eq!(response.status(), StatusCode::NOT_FOUND);
        assert_ne!(
            to_bytes(response.into_body(), usize::MAX)
                .await
                .expect("unknown API body")
                .as_ref(),
            b"web shell"
        );
    }

    #[tokio::test]
    async fn session_summary_squad_and_lineup_mutations_share_one_active_game() {
        let temp = tempfile::tempdir().expect("temporary directory");
        let static_dir = temp.path().join("public");
        std::fs::create_dir_all(&static_dir).expect("static directory");
        std::fs::write(static_dir.join("index.html"), "web shell").expect("index file");
        let router = build_router(active_test_context(&temp.path().join("data")), &static_dir);

        let summary = router
            .clone()
            .oneshot(
                Request::get("/api/v1/session/summary")
                    .body(Body::empty())
                    .expect("summary request"),
            )
            .await
            .expect("summary response");
        assert_eq!(summary.status(), StatusCode::OK);
        let body = to_bytes(summary.into_body(), usize::MAX)
            .await
            .expect("summary body");
        let payload: serde_json::Value = serde_json::from_slice(&body).expect("summary json");
        assert_eq!(payload["team"]["id"], "team-1");

        let squad = router
            .clone()
            .oneshot(
                Request::get("/api/v1/teams/team-1/squad")
                    .body(Body::empty())
                    .expect("squad request"),
            )
            .await
            .expect("squad response");
        assert_eq!(squad.status(), StatusCode::OK);
        assert_eq!(
            to_bytes(squad.into_body(), usize::MAX)
                .await
                .expect("squad body")
                .as_ref(),
            b"[]"
        );

        let staff = router
            .clone()
            .oneshot(
                Request::get("/api/v1/teams/team-1/staff")
                    .body(Body::empty())
                    .expect("staff request"),
            )
            .await
            .expect("staff response");
        assert_eq!(staff.status(), StatusCode::OK);
        let body = to_bytes(staff.into_body(), usize::MAX)
            .await
            .expect("staff body");
        let payload: serde_json::Value = serde_json::from_slice(&body).expect("staff json");
        assert_eq!(payload["team_staff"], serde_json::json!([]));
        assert_eq!(payload["available_staff"].as_array().map(Vec::len), Some(1));
        assert_eq!(payload["available_staff"][0]["id"], "staff-1");

        let formation = router
            .clone()
            .oneshot(
                Request::patch("/api/v1/session/formation")
                    .header("content-type", "application/json")
                    .body(Body::from(r#"{"formation":"4-3-3"}"#))
                    .expect("formation request"),
            )
            .await
            .expect("formation response");
        assert_eq!(formation.status(), StatusCode::OK);
        let body = to_bytes(formation.into_body(), usize::MAX)
            .await
            .expect("formation body");
        let payload: serde_json::Value = serde_json::from_slice(&body).expect("formation json");
        assert_eq!(payload["teams"][0]["formation"], "4-3-3");

        let lineup = router
            .oneshot(
                Request::put("/api/v1/session/starting-xi")
                    .header("content-type", "application/json")
                    .body(Body::from(r#"{"playerIds":["player-1","player-2"]}"#))
                    .expect("lineup request"),
            )
            .await
            .expect("lineup response");
        assert_eq!(lineup.status(), StatusCode::OK);
        let body = to_bytes(lineup.into_body(), usize::MAX)
            .await
            .expect("lineup body");
        let payload: serde_json::Value = serde_json::from_slice(&body).expect("lineup json");
        assert_eq!(
            payload["teams"][0]["starting_xi_ids"],
            serde_json::json!(["player-1", "player-2"])
        );
    }

    #[tokio::test]
    async fn read_only_game_slices_are_exposed_as_json_apis() {
        let temp = tempfile::tempdir().expect("temporary directory");
        let static_dir = temp.path().join("public");
        std::fs::create_dir_all(&static_dir).expect("static directory");
        std::fs::write(static_dir.join("index.html"), "web shell").expect("index file");
        let router = build_router(active_test_context(&temp.path().join("data")), &static_dir);

        let players = router
            .clone()
            .oneshot(
                Request::post("/api/v1/players/query")
                    .header("content-type", "application/json")
                    .body(Body::from(
                        r#"{"search":null,"position":null,"team_id":null,"status":"all","sort_key":"name","sort_asc":true,"page":1,"page_size":25}"#,
                    ))
                    .expect("players request"),
            )
            .await
            .expect("players response");
        assert_eq!(players.status(), StatusCode::OK);

        let teams = router
            .clone()
            .oneshot(
                Request::post("/api/v1/teams/query")
                    .header("content-type", "application/json")
                    .body(Body::from(r#"{"search":null}"#))
                    .expect("teams request"),
            )
            .await
            .expect("teams response");
        assert_eq!(teams.status(), StatusCode::OK);

        for path in ["/api/v1/news", "/api/v1/messages", "/api/v1/competitions"] {
            let response = router
                .clone()
                .oneshot(
                    Request::get(path)
                        .body(Body::empty())
                        .expect("slice request"),
                )
                .await
                .expect("slice response");
            assert_eq!(response.status(), StatusCode::OK, "{path}");
        }

        let schedule = router
            .oneshot(
                Request::post("/api/v1/schedule/query")
                    .header("content-type", "application/json")
                    .body(Body::from(r#"{"competition_id":"missing"}"#))
                    .expect("schedule request"),
            )
            .await
            .expect("schedule response");
        assert_eq!(schedule.status(), StatusCode::CONFLICT);
    }

    #[tokio::test]
    async fn browser_can_update_and_resolve_inbox_messages() {
        use domain::message::{ActionType, InboxMessage, MessageAction};

        let temp = tempfile::tempdir().expect("temporary directory");
        let static_dir = temp.path().join("public");
        std::fs::create_dir_all(&static_dir).expect("static directory");
        std::fs::write(static_dir.join("index.html"), "web shell").expect("index file");
        let context = active_test_context(&temp.path().join("data"));
        context
            .state_manager()
            .update_game(|game| {
                let mut actionable = InboxMessage::new(
                    "message-1".to_string(),
                    "Action needed".to_string(),
                    "Choose".to_string(),
                    "Board".to_string(),
                    "2026-08-07".to_string(),
                );
                actionable.actions.push(MessageAction {
                    id: "action-1".to_string(),
                    label: "Acknowledge".to_string(),
                    action_type: ActionType::Acknowledge,
                    resolved: false,
                    label_key: None,
                });
                let second = InboxMessage::new(
                    "message-2".to_string(),
                    "Update".to_string(),
                    "Read me".to_string(),
                    "Staff".to_string(),
                    "2026-08-07".to_string(),
                );
                let mut stale = InboxMessage::new(
                    "message-old".to_string(),
                    "Old".to_string(),
                    "Archive me".to_string(),
                    "Staff".to_string(),
                    "2026-07-01".to_string(),
                );
                stale.read = true;
                game.messages = vec![actionable, second, stale];
            })
            .expect("active game");
        let router = build_router(context, &static_dir);

        let marked = router
            .clone()
            .oneshot(
                Request::patch("/api/v1/messages/message-1/read")
                    .body(Body::empty())
                    .expect("mark read request"),
            )
            .await
            .expect("mark read response");
        assert_eq!(marked.status(), StatusCode::OK);
        let payload: serde_json::Value = serde_json::from_slice(
            &to_bytes(marked.into_body(), usize::MAX)
                .await
                .expect("mark read body"),
        )
        .expect("mark read json");
        assert_eq!(payload[0]["read"], true);

        let resolved = router
            .clone()
            .oneshot(
                Request::post("/api/v1/messages/message-1/actions/action-1/resolve")
                    .header("content-type", "application/json")
                    .body(Body::from(r#"{"optionId":null}"#))
                    .expect("resolve request"),
            )
            .await
            .expect("resolve response");
        assert_eq!(resolved.status(), StatusCode::OK);
        let payload: serde_json::Value = serde_json::from_slice(
            &to_bytes(resolved.into_body(), usize::MAX)
                .await
                .expect("resolve body"),
        )
        .expect("resolve json");
        assert_eq!(
            payload["game"]["messages"][0]["actions"][0]["resolved"],
            true
        );

        let read_all = router
            .clone()
            .oneshot(
                Request::post("/api/v1/messages/read-all")
                    .body(Body::empty())
                    .expect("read all request"),
            )
            .await
            .expect("read all response");
        assert_eq!(read_all.status(), StatusCode::OK);

        let cleared = router
            .clone()
            .oneshot(
                Request::post("/api/v1/messages/clear-old")
                    .body(Body::empty())
                    .expect("clear old request"),
            )
            .await
            .expect("clear old response");
        assert_eq!(cleared.status(), StatusCode::OK);
        let payload: serde_json::Value = serde_json::from_slice(
            &to_bytes(cleared.into_body(), usize::MAX)
                .await
                .expect("clear old body"),
        )
        .expect("clear old json");
        assert_eq!(payload.as_array().map(Vec::len), Some(2));

        let deleted_batch = router
            .clone()
            .oneshot(
                Request::post("/api/v1/messages/delete")
                    .header("content-type", "application/json")
                    .body(Body::from(r#"{"messageIds":["message-2"]}"#))
                    .expect("batch delete request"),
            )
            .await
            .expect("batch delete response");
        assert_eq!(deleted_batch.status(), StatusCode::OK);

        let deleted = router
            .oneshot(
                Request::delete("/api/v1/messages/message-1")
                    .body(Body::empty())
                    .expect("delete request"),
            )
            .await
            .expect("delete response");
        assert_eq!(deleted.status(), StatusCode::OK);
        let payload: serde_json::Value = serde_json::from_slice(
            &to_bytes(deleted.into_body(), usize::MAX)
                .await
                .expect("delete body"),
        )
        .expect("delete json");
        assert_eq!(payload, serde_json::json!([]));
    }

    #[tokio::test]
    async fn browser_can_update_team_and_player_training() {
        use domain::player::{Player, PlayerAttributes, Position};

        let temp = tempfile::tempdir().expect("temporary directory");
        let static_dir = temp.path().join("public");
        std::fs::create_dir_all(&static_dir).expect("static directory");
        std::fs::write(static_dir.join("index.html"), "web shell").expect("index file");
        let context = active_test_context(&temp.path().join("data"));
        context
            .state_manager()
            .update_game(|game| {
                let mut player = Player::new(
                    "player-1".to_string(),
                    "P. One".to_string(),
                    "Player One".to_string(),
                    "2000-01-01".to_string(),
                    "England".to_string(),
                    Position::Forward,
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
                    },
                );
                player.team_id = Some("team-1".to_string());
                game.players.push(player);
            })
            .expect("active game");
        let router = build_router(context, &static_dir);

        let training = router
            .clone()
            .oneshot(
                Request::patch("/api/v1/session/training")
                    .header("content-type", "application/json")
                    .body(Body::from(r#"{"focus":"Technical","intensity":"High"}"#))
                    .expect("training request"),
            )
            .await
            .expect("training response");
        assert_eq!(training.status(), StatusCode::OK);

        let schedule = router
            .clone()
            .oneshot(
                Request::patch("/api/v1/session/training/schedule")
                    .header("content-type", "application/json")
                    .body(Body::from(r#"{"schedule":"Light"}"#))
                    .expect("schedule request"),
            )
            .await
            .expect("schedule response");
        assert_eq!(schedule.status(), StatusCode::OK);

        let groups = router
            .clone()
            .oneshot(
                Request::put("/api/v1/session/training/groups")
                    .header("content-type", "application/json")
                    .body(Body::from(r#"{"groups":[]}"#))
                    .expect("groups request"),
            )
            .await
            .expect("groups response");
        assert_eq!(groups.status(), StatusCode::OK);

        let focus = router
            .clone()
            .oneshot(
                Request::patch("/api/v1/players/player-1/training-focus")
                    .header("content-type", "application/json")
                    .body(Body::from(r#"{"focus":"Recovery"}"#))
                    .expect("player focus request"),
            )
            .await
            .expect("player focus response");
        assert_eq!(focus.status(), StatusCode::OK);
        let payload: serde_json::Value = serde_json::from_slice(
            &to_bytes(focus.into_body(), usize::MAX)
                .await
                .expect("player focus body"),
        )
        .expect("player focus json");
        assert_eq!(payload["teams"][0]["training_focus"], "Technical");
        assert_eq!(payload["teams"][0]["training_intensity"], "High");
        assert_eq!(payload["teams"][0]["training_schedule"], "Light");
        assert_eq!(
            payload["teams"][0]["training_groups"],
            serde_json::json!([])
        );
        assert_eq!(payload["players"][0]["training_focus"], "Recovery");

        let play_style = router
            .clone()
            .oneshot(
                Request::patch("/api/v1/session/play-style")
                    .header("content-type", "application/json")
                    .body(Body::from(r#"{"playStyle":"HighPress"}"#))
                    .expect("play style request"),
            )
            .await
            .expect("play style response");
        assert_eq!(play_style.status(), StatusCode::OK);

        let match_roles = router
            .clone()
            .oneshot(
                Request::put("/api/v1/session/match-roles")
                    .header("content-type", "application/json")
                    .body(Body::from(
                        r#"{"matchRoles":{"captain":"player-1","vice_captain":null,"penalty_taker":"player-1","free_kick_taker":"player-1","corner_taker":"player-1"}}"#,
                    ))
                    .expect("match roles request"),
            )
            .await
            .expect("match roles response");
        assert_eq!(match_roles.status(), StatusCode::OK);

        for (path, body) in [
            (
                "/api/v1/players/player-1/squad-role",
                r#"{"squadRole":"Senior"}"#,
            ),
            ("/api/v1/players/player-1/role", r#"{"role":"Standard"}"#),
            (
                "/api/v1/players/player-1/jersey-number",
                r#"{"jerseyNumber":9}"#,
            ),
        ] {
            let response = router
                .clone()
                .oneshot(
                    Request::patch(path)
                        .header("content-type", "application/json")
                        .body(Body::from(body))
                        .expect("player update request"),
                )
                .await
                .expect("player update response");
            assert_eq!(response.status(), StatusCode::OK, "{path}");
        }

        let tactics = router
            .clone()
            .oneshot(
                Request::patch("/api/v1/session/tactics")
                    .header("content-type", "application/json")
                    .body(Body::from(r#"{"buildUpStyle":"Short"}"#))
                    .expect("tactics request"),
            )
            .await
            .expect("tactics response");
        assert_eq!(tactics.status(), StatusCode::OK);

        let kit = router
            .clone()
            .oneshot(
                Request::patch("/api/v1/session/kit-pattern")
                    .header("content-type", "application/json")
                    .body(Body::from(r#"{"kitPattern":"Stripes"}"#))
                    .expect("kit request"),
            )
            .await
            .expect("kit response");
        assert_eq!(kit.status(), StatusCode::OK);
        let payload: serde_json::Value = serde_json::from_slice(
            &to_bytes(kit.into_body(), usize::MAX)
                .await
                .expect("kit body"),
        )
        .expect("kit json");
        assert_eq!(payload["teams"][0]["play_style"], "HighPress");
        assert_eq!(payload["teams"][0]["match_roles"]["captain"], "player-1");
        assert_eq!(payload["players"][0]["jersey_number"], 9);
        assert_eq!(
            payload["teams"][0]["tactics_phase"]["build_up_style"],
            "Short"
        );
        assert_eq!(payload["teams"][0]["kit_pattern"], "Stripes");

        let set_pieces = router
            .oneshot(
                Request::post("/api/v1/session/set-pieces/auto-select")
                    .header("content-type", "application/json")
                    .body(Body::from(r#"{"playerIds":["player-1"]}"#))
                    .expect("set pieces request"),
            )
            .await
            .expect("set pieces response");
        assert_eq!(set_pieces.status(), StatusCode::OK);
    }

    #[tokio::test]
    async fn browser_can_check_blockers_and_advance_the_active_game() {
        let temp = tempfile::tempdir().expect("temporary directory");
        let static_dir = temp.path().join("public");
        std::fs::create_dir_all(&static_dir).expect("static directory");
        std::fs::write(static_dir.join("index.html"), "web shell").expect("index file");
        let router = build_router(active_test_context(&temp.path().join("data")), &static_dir);

        let blockers = router
            .clone()
            .oneshot(
                Request::get("/api/v1/session/blockers")
                    .body(Body::empty())
                    .expect("blockers request"),
            )
            .await
            .expect("blockers response");
        assert_eq!(blockers.status(), StatusCode::OK);
        let payload: serde_json::Value = serde_json::from_slice(
            &to_bytes(blockers.into_body(), usize::MAX)
                .await
                .expect("blockers body"),
        )
        .expect("blockers json");
        assert!(payload.is_array());

        let advanced = router
            .clone()
            .oneshot(
                Request::post("/api/v1/session/advance")
                    .header("content-type", "application/json")
                    .body(Body::from(r#"{"mode":"instant"}"#))
                    .expect("advance request"),
            )
            .await
            .expect("advance response");
        assert_eq!(advanced.status(), StatusCode::OK);
        let payload: serde_json::Value = serde_json::from_slice(
            &to_bytes(advanced.into_body(), usize::MAX)
                .await
                .expect("advance body"),
        )
        .expect("advance json");
        assert_eq!(payload["action"], "advanced");
        assert_eq!(
            payload["game"]["clock"]["current_date"],
            "2026-08-08T12:00:00Z"
        );

        let one_day = router
            .clone()
            .oneshot(
                Request::post("/api/v1/session/advance/day")
                    .body(Body::empty())
                    .expect("one day request"),
            )
            .await
            .expect("one day response");
        assert_eq!(one_day.status(), StatusCode::OK);
        let payload: serde_json::Value = serde_json::from_slice(
            &to_bytes(one_day.into_body(), usize::MAX)
                .await
                .expect("one day body"),
        )
        .expect("one day json");
        assert_eq!(payload["action"], "blocked");

        let to_match = router
            .oneshot(
                Request::post("/api/v1/session/advance/to-match")
                    .body(Body::empty())
                    .expect("to match request"),
            )
            .await
            .expect("to match response");
        assert_eq!(to_match.status(), StatusCode::OK);
        let payload: serde_json::Value = serde_json::from_slice(
            &to_bytes(to_match.into_body(), usize::MAX)
                .await
                .expect("to match body"),
        )
        .expect("to match json");
        assert_eq!(payload["action"], "blocked");
        assert_eq!(payload["days_skipped"], 1);
    }

    #[tokio::test]
    async fn browser_can_use_legacy_and_attention_event_time_advancement() {
        let temp = tempfile::tempdir().expect("temporary directory");
        let static_dir = temp.path().join("public");
        std::fs::create_dir_all(&static_dir).expect("static directory");
        std::fs::write(static_dir.join("index.html"), "web shell").expect("index file");

        let legacy_router = build_router(
            active_test_context(&temp.path().join("legacy-data")),
            &static_dir,
        );
        let legacy = legacy_router
            .oneshot(
                Request::post("/api/v1/session/advance/raw")
                    .body(Body::empty())
                    .expect("legacy advance request"),
            )
            .await
            .expect("legacy advance response");
        assert_eq!(legacy.status(), StatusCode::OK);
        let payload: serde_json::Value = serde_json::from_slice(
            &to_bytes(legacy.into_body(), usize::MAX)
                .await
                .expect("legacy advance body"),
        )
        .expect("legacy advance json");
        assert_eq!(payload["clock"]["current_date"], "2026-08-08T12:00:00Z");

        let event_router = build_router(
            active_test_context(&temp.path().join("event-data")),
            &static_dir,
        );
        let event = event_router
            .oneshot(
                Request::post("/api/v1/session/advance/to-event")
                    .body(Body::empty())
                    .expect("attention event request"),
            )
            .await
            .expect("attention event response");
        assert_eq!(event.status(), StatusCode::OK);
        let payload: serde_json::Value = serde_json::from_slice(
            &to_bytes(event.into_body(), usize::MAX)
                .await
                .expect("attention event body"),
        )
        .expect("attention event json");
        assert!(payload["days_skipped"].as_u64().is_some());
        assert!(payload["game"].is_object());
    }

    #[tokio::test]
    async fn browser_can_read_season_state_and_reject_an_early_rollover() {
        let temp = tempfile::tempdir().expect("temporary directory");
        let static_dir = temp.path().join("public");
        std::fs::create_dir_all(&static_dir).expect("static directory");
        std::fs::write(static_dir.join("index.html"), "web shell").expect("index file");
        let router = build_router(
            live_match_test_context(&temp.path().join("data")),
            &static_dir,
        );

        let (status, complete) = send_json(
            router.clone(),
            Request::get("/api/v1/session/season/complete")
                .body(Body::empty())
                .expect("season complete request"),
        )
        .await;
        assert_eq!(status, StatusCode::OK);
        assert_eq!(complete, false);

        let (status, awards) = send_json(
            router.clone(),
            Request::get("/api/v1/session/season/awards")
                .body(Body::empty())
                .expect("season awards request"),
        )
        .await;
        assert_eq!(status, StatusCode::OK);
        assert!(awards.is_object());

        let rollover = router
            .oneshot(
                Request::post("/api/v1/session/season/advance")
                    .body(Body::empty())
                    .expect("season rollover request"),
            )
            .await
            .expect("season rollover response");
        assert_eq!(rollover.status(), StatusCode::BAD_REQUEST);
    }

    #[tokio::test]
    async fn browser_can_read_player_and_team_statistics() {
        let temp = tempfile::tempdir().expect("temporary directory");
        let static_dir = temp.path().join("public");
        std::fs::create_dir_all(&static_dir).expect("static directory");
        std::fs::write(static_dir.join("index.html"), "web shell").expect("index file");
        let router = build_router(
            live_match_test_context(&temp.path().join("data")),
            &static_dir,
        );

        let cases = [
            "/api/v1/players/team-1-player-0/stats",
            "/api/v1/players/team-1-player-0/matches?limit=5",
            "/api/v1/teams/team-1/stats",
            "/api/v1/teams/team-1/matches?limit=5",
        ];
        for path in cases {
            let response = router
                .clone()
                .oneshot(
                    Request::get(path)
                        .body(Body::empty())
                        .expect("statistics request"),
                )
                .await
                .expect("statistics response");
            assert_eq!(response.status(), StatusCode::OK, "{path}");
        }
    }

    #[tokio::test]
    async fn browser_can_list_jobs_apply_and_clear_saves() {
        let temp = tempfile::tempdir().expect("temporary directory");
        let static_dir = temp.path().join("public");
        std::fs::create_dir_all(&static_dir).expect("static directory");
        std::fs::write(static_dir.join("index.html"), "web shell").expect("index file");
        let router = build_router(active_test_context(&temp.path().join("data")), &static_dir);

        let jobs = router
            .clone()
            .oneshot(
                Request::get("/api/v1/jobs")
                    .body(Body::empty())
                    .expect("jobs request"),
            )
            .await
            .expect("jobs response");
        assert_eq!(jobs.status(), StatusCode::OK);

        let (status, application) = send_json(
            router.clone(),
            Request::post("/api/v1/jobs/missing-team/applications")
                .body(Body::empty())
                .expect("job application request"),
        )
        .await;
        assert_eq!(status, StatusCode::OK);
        assert_eq!(application["result"], "invalid_team");

        let cleared = router
            .clone()
            .oneshot(
                Request::delete("/api/v1/saves")
                    .body(Body::empty())
                    .expect("clear saves request"),
            )
            .await
            .expect("clear saves response");
        assert_eq!(cleared.status(), StatusCode::NO_CONTENT);

        let session = router
            .oneshot(
                Request::get("/api/v1/session")
                    .body(Body::empty())
                    .expect("session request"),
            )
            .await
            .expect("session response");
        assert_eq!(session.status(), StatusCode::CONFLICT);
    }

    #[tokio::test]
    async fn browser_can_run_and_finish_a_live_match() {
        let temp = tempfile::tempdir().expect("temporary directory");
        let static_dir = temp.path().join("public");
        std::fs::create_dir_all(&static_dir).expect("static directory");
        std::fs::write(static_dir.join("index.html"), "web shell").expect("index file");
        let router = build_router(
            live_match_test_context(&temp.path().join("data")),
            &static_dir,
        );

        let started = router
            .clone()
            .oneshot(
                Request::post("/api/v1/matches/live")
                    .header("content-type", "application/json")
                    .body(Body::from(
                        r#"{"fixtureIndex":0,"mode":"live","allowsExtraTime":false,"homeTeamId":null,"awayTeamId":null}"#,
                    ))
                    .expect("start match request"),
            )
            .await
            .expect("start match response");
        assert_eq!(started.status(), StatusCode::OK);

        let snapshot = router
            .clone()
            .oneshot(
                Request::get("/api/v1/matches/live")
                    .body(Body::empty())
                    .expect("snapshot request"),
            )
            .await
            .expect("snapshot response");
        assert_eq!(snapshot.status(), StatusCode::OK);

        let changed = router
            .clone()
            .oneshot(
                Request::post("/api/v1/matches/live/commands")
                    .header("content-type", "application/json")
                    .body(Body::from(
                        r#"{"command":{"ChangeFormation":{"side":"Home","formation":"4-3-3"}}}"#,
                    ))
                    .expect("match command request"),
            )
            .await
            .expect("match command response");
        assert_eq!(changed.status(), StatusCode::OK);

        let stepped = router
            .clone()
            .oneshot(
                Request::post("/api/v1/matches/live/step")
                    .header("content-type", "application/json")
                    .body(Body::from(r#"{"minutes":1}"#))
                    .expect("step request"),
            )
            .await
            .expect("step response");
        assert_eq!(stepped.status(), StatusCode::OK);

        let finished = router
            .oneshot(
                Request::post("/api/v1/matches/live/finish")
                    .body(Body::empty())
                    .expect("finish request"),
            )
            .await
            .expect("finish response");
        assert_eq!(finished.status(), StatusCode::OK);
        let payload: serde_json::Value = serde_json::from_slice(
            &to_bytes(finished.into_body(), usize::MAX)
                .await
                .expect("finish body"),
        )
        .expect("finish json");
        assert_eq!(
            payload["game"]["competitions"][0]["fixtures"][0]["status"],
            "Completed"
        );
    }

    #[tokio::test]
    async fn browser_can_submit_team_talks_and_press_conferences() {
        let temp = tempfile::tempdir().expect("temporary directory");
        let static_dir = temp.path().join("public");
        std::fs::create_dir_all(&static_dir).expect("static directory");
        std::fs::write(static_dir.join("index.html"), "web shell").expect("index file");
        let router = build_router(
            live_match_test_context(&temp.path().join("data")),
            &static_dir,
        );

        let (status, results) = send_json(
            router.clone(),
            Request::post("/api/v1/session/team-talk")
                .header("content-type", "application/json")
                .body(Body::from(r#"{"tone":"motivational","context":"drawing"}"#))
                .expect("team talk request"),
        )
        .await;
        assert_eq!(status, StatusCode::OK);
        assert_eq!(results.as_array().unwrap().len(), 11);

        let (status, press) = send_json(
            router,
            Request::post("/api/v1/session/press-conference")
                .header("content-type", "application/json")
                .body(Body::from(
                    r#"{
                        "answers":[{
                            "question_id":"result",
                            "response_id":"humble",
                            "response_tone":"calm",
                            "response_text":"We played well.",
                            "response_text_key":"press.result.humble",
                            "response_text_params":{},
                            "question_text":"How do you assess the result?",
                            "player_id":""
                        }],
                        "homeTeam":"Home FC",
                        "awayTeam":"Away FC",
                        "homeScore":1,
                        "awayScore":1,
                        "userTeamName":"Home FC",
                        "userTeamId":"team-1",
                        "prerenderedBody":null,
                        "prerenderedHeadline":null
                    }"#,
                ))
                .expect("press conference request"),
        )
        .await;
        assert_eq!(status, StatusCode::OK);
        assert_eq!(press["game"]["news"].as_array().unwrap().len(), 1);
    }

    #[tokio::test]
    async fn browser_can_run_batch_and_single_match_simulations() {
        let temp = tempfile::tempdir().expect("temporary directory");
        let static_dir = temp.path().join("public");
        std::fs::create_dir_all(&static_dir).expect("static directory");
        std::fs::write(static_dir.join("index.html"), "web shell").expect("index file");
        let router = build_router(test_context(&temp.path().join("data")), &static_dir);

        let (status, batch) = send_json(
            router.clone(),
            Request::post("/api/v1/simulations/batch")
                .header("content-type", "application/json")
                .body(Body::from(
                    r#"{
                      "games":2,"seed":42,
                      "home_style":"balanced","away_style":"balanced",
                      "home_formation":"4-4-2","away_formation":"4-4-2",
                      "home_rating":70,"away_rating":70,
                      "home_advantage":null,"shot_accuracy_base":null,
                      "goal_conversion_base":null,"foul_probability":null,
                      "yellow_card_probability":null,"red_card_probability":null,
                      "penalty_probability":null,"injury_probability":null
                    }"#,
                ))
                .expect("batch simulation request"),
        )
        .await;
        assert_eq!(status, StatusCode::OK);
        assert_eq!(batch["games"], 2);

        let (status, single) = send_json(
            router,
            Request::post("/api/v1/simulations/single")
                .header("content-type", "application/json")
                .body(Body::from(
                    r#"{
                      "seed":42,"homeStyle":"balanced","awayStyle":"balanced",
                      "homeFormation":"4-4-2","awayFormation":"4-4-2",
                      "homeRating":70,"awayRating":70
                    }"#,
                ))
                .expect("single simulation request"),
        )
        .await;
        assert_eq!(status, StatusCode::OK);
        assert!(single["home_goals"].is_number());
        assert!(single["away_goals"].is_number());
    }

    #[tokio::test]
    async fn browser_can_manage_manager_profiles() {
        let temp = tempfile::tempdir().expect("temporary directory");
        let static_dir = temp.path().join("public");
        std::fs::create_dir_all(&static_dir).expect("static directory");
        std::fs::write(static_dir.join("index.html"), "web shell").expect("index file");
        let router = build_router(test_context(&temp.path().join("data")), &static_dir);

        let (status, profile) = send_json(
            router.clone(),
            Request::post("/api/v1/manager-profiles")
                .header("content-type", "application/json")
                .body(Body::from(
                    r#"{"firstName":"Ada","lastName":"Lovelace","dob":"1980-01-01","nationality":"England","force":false}"#,
                ))
                .expect("create profile request"),
        )
        .await;
        assert_eq!(status, StatusCode::OK);
        let id = profile["id"].as_str().expect("profile id").to_string();

        let (status, profiles) = send_json(
            router.clone(),
            Request::get("/api/v1/manager-profiles")
                .body(Body::empty())
                .expect("list profiles request"),
        )
        .await;
        assert_eq!(status, StatusCode::OK);
        assert_eq!(profiles.as_array().unwrap().len(), 1);

        let (status, updated) = send_json(
            router.clone(),
            Request::put(format!("/api/v1/manager-profiles/{id}"))
                .header("content-type", "application/json")
                .body(Body::from(
                    r#"{"firstName":"Grace","lastName":"Hopper","dob":"1906-12-09","nationality":"USA"}"#,
                ))
                .expect("update profile request"),
        )
        .await;
        assert_eq!(status, StatusCode::OK);
        assert_eq!(updated["first_name"], "Grace");

        let (status, touched) = send_json(
            router.clone(),
            Request::post(format!("/api/v1/manager-profiles/{id}/touch"))
                .body(Body::empty())
                .expect("touch profile request"),
        )
        .await;
        assert_eq!(status, StatusCode::OK);
        assert_eq!(touched, true);

        let (status, deleted) = send_json(
            router,
            Request::delete(format!("/api/v1/manager-profiles/{id}"))
                .body(Body::empty())
                .expect("delete profile request"),
        )
        .await;
        assert_eq!(status, StatusCode::OK);
        assert_eq!(deleted, true);
    }

    #[tokio::test]
    async fn browser_can_list_validate_and_reject_invalid_package_uploads() {
        let temp = tempfile::tempdir().expect("temporary directory");
        let static_dir = temp.path().join("public");
        std::fs::create_dir_all(&static_dir).expect("static directory");
        std::fs::write(static_dir.join("index.html"), "web shell").expect("index file");
        let router = build_router(test_context(&temp.path().join("data")), &static_dir);

        let (status, packages) = send_json(
            router.clone(),
            Request::get("/api/v1/packages")
                .body(Body::empty())
                .expect("package list request"),
        )
        .await;
        assert_eq!(status, StatusCode::OK);
        assert!(packages.as_array().unwrap().is_empty());

        let (status, conflicts) = send_json(
            router.clone(),
            Request::post("/api/v1/packages/stack/check")
                .header("content-type", "application/json")
                .body(Body::from(r#"{"packageIds":[]}"#))
                .expect("package stack request"),
        )
        .await;
        assert_eq!(status, StatusCode::OK);
        assert!(conflicts.as_array().unwrap().is_empty());

        let boundary = "ofm-boundary";
        let body = format!(
            "--{boundary}\r\nContent-Disposition: form-data; name=\"package\"; filename=\"invalid.ofm\"\r\nContent-Type: application/octet-stream\r\n\r\nnot-an-archive\r\n--{boundary}--\r\n"
        );
        let upload = router
            .oneshot(
                Request::post("/api/v1/packages")
                    .header(
                        "content-type",
                        format!("multipart/form-data; boundary={boundary}"),
                    )
                    .body(Body::from(body))
                    .expect("package upload request"),
            )
            .await
            .expect("package upload response");
        assert_eq!(upload.status(), StatusCode::BAD_REQUEST);
    }

    #[tokio::test]
    async fn browser_can_generate_cache_and_serve_player_portraits() {
        let temp = tempfile::tempdir().expect("temporary directory");
        let static_dir = temp.path().join("public");
        std::fs::create_dir_all(&static_dir).expect("static directory");
        std::fs::write(static_dir.join("index.html"), "web shell").expect("index file");
        let router = build_router(test_context(&temp.path().join("data")), &static_dir);
        let request = r#"{
          "playerId":"player-1","fullName":"Ada Player","matchName":"A. Player",
          "nationality":"England","dateOfBirth":"2000-01-01"
        }"#;

        let (status, portrait) = send_json(
            router.clone(),
            Request::post("/api/v1/portraits")
                .header("content-type", "application/json")
                .body(Body::from(request))
                .expect("portrait request"),
        )
        .await;
        assert_eq!(status, StatusCode::OK);
        let image_url = portrait["dataUrl"].as_str().expect("portrait URL");
        let image = router
            .clone()
            .oneshot(
                Request::get(image_url)
                    .body(Body::empty())
                    .expect("portrait image request"),
            )
            .await
            .expect("portrait image response");
        assert_eq!(image.status(), StatusCode::OK);
        assert_eq!(image.headers()[header::CONTENT_TYPE], "image/webp");

        let (status, prewarm) = send_json(
            router,
            Request::post("/api/v1/portraits/prewarm")
                .header("content-type", "application/json")
                .body(Body::from(format!("[{request}]")))
                .expect("portrait prewarm request"),
        )
        .await;
        assert_eq!(status, StatusCode::OK);
        assert_eq!(prewarm["requestedCount"], 1);
        assert_eq!(prewarm["cachedCount"], 1);
    }

    #[tokio::test]
    async fn browser_can_hire_and_release_staff() {
        let temp = tempfile::tempdir().expect("temporary directory");
        let static_dir = temp.path().join("public");
        std::fs::create_dir_all(&static_dir).expect("static directory");
        std::fs::write(static_dir.join("index.html"), "web shell").expect("index file");
        let router = build_router(active_test_context(&temp.path().join("data")), &static_dir);

        let hired = router
            .clone()
            .oneshot(
                Request::post("/api/v1/staff/staff-1/hire")
                    .body(Body::empty())
                    .expect("hire request"),
            )
            .await
            .expect("hire response");
        assert_eq!(hired.status(), StatusCode::OK);
        let game: serde_json::Value = serde_json::from_slice(
            &to_bytes(hired.into_body(), usize::MAX)
                .await
                .expect("hire body"),
        )
        .expect("hire game");
        assert_eq!(game["staff"][0]["team_id"], "team-1");
        assert_eq!(game["teams"][0]["season_expenses"], 12_000);

        let released = router
            .oneshot(
                Request::delete("/api/v1/staff/staff-1")
                    .body(Body::empty())
                    .expect("release request"),
            )
            .await
            .expect("release response");
        assert_eq!(released.status(), StatusCode::OK);
        let game: serde_json::Value = serde_json::from_slice(
            &to_bytes(released.into_body(), usize::MAX)
                .await
                .expect("release body"),
        )
        .expect("release game");
        assert!(game["staff"][0]["team_id"].is_null());
        assert_eq!(game["teams"][0]["season_expenses"], 0);
    }

    #[tokio::test]
    async fn browser_can_read_finances_and_use_recovery_actions() {
        let temp = tempfile::tempdir().expect("temporary directory");
        let static_dir = temp.path().join("public");
        std::fs::create_dir_all(&static_dir).expect("static directory");
        std::fs::write(static_dir.join("index.html"), "web shell").expect("index file");

        let snapshot_router = build_router(
            finance_test_context(&temp.path().join("snapshot-data"), true),
            &static_dir,
        );
        let snapshot = snapshot_router
            .oneshot(
                Request::get("/api/v1/teams/team-1/finance")
                    .body(Body::empty())
                    .expect("finance snapshot request"),
            )
            .await
            .expect("finance snapshot response");
        assert_eq!(snapshot.status(), StatusCode::OK);
        let payload: serde_json::Value = serde_json::from_slice(
            &to_bytes(snapshot.into_body(), usize::MAX)
                .await
                .expect("finance snapshot body"),
        )
        .expect("finance snapshot json");
        assert!(payload["previews"]["board_support"].is_object());
        assert!(payload["previews"]["sponsor_pitch"].is_object());
        assert!(payload["previews"]["marketing_campaign"].is_object());

        for (index, action) in ["board-support", "sponsor-pitch", "marketing-campaign"]
            .into_iter()
            .enumerate()
        {
            let router = build_router(
                finance_test_context(&temp.path().join(format!("action-{index}")), true),
                &static_dir,
            );
            let response = router
                .oneshot(
                    Request::post(format!("/api/v1/session/finance/{action}"))
                        .body(Body::empty())
                        .expect("finance action request"),
                )
                .await
                .expect("finance action response");
            assert_eq!(response.status(), StatusCode::OK, "action {action}");
        }

        let facility_router = build_router(
            finance_test_context(&temp.path().join("facility-data"), false),
            &static_dir,
        );
        let upgraded = facility_router
            .oneshot(
                Request::post("/api/v1/session/facilities/Medical/upgrade")
                    .body(Body::empty())
                    .expect("facility request"),
            )
            .await
            .expect("facility response");
        assert_eq!(upgraded.status(), StatusCode::OK);
        let game: serde_json::Value = serde_json::from_slice(
            &to_bytes(upgraded.into_body(), usize::MAX)
                .await
                .expect("facility body"),
        )
        .expect("facility game");
        assert_eq!(game["teams"][0]["facilities"]["medical"], 2);
    }

    #[tokio::test]
    async fn browser_can_manage_renewals_free_agents_and_contract_exits() {
        let temp = tempfile::tempdir().expect("temporary directory");
        let static_dir = temp.path().join("public");
        std::fs::create_dir_all(&static_dir).expect("static directory");
        std::fs::write(static_dir.join("index.html"), "web shell").expect("index file");

        let renewal_router = build_router(
            contract_test_context(&temp.path().join("renewal-data")),
            &static_dir,
        );
        for (path, body) in [
            (
                "/api/v1/players/team-1-player-0/contract/renewal/preview",
                r#"{"weeklyWage":15000}"#,
            ),
            (
                "/api/v1/players/team-1-player-0/contract/renewal",
                r#"{"weeklyWage":15000,"contractYears":3}"#,
            ),
        ] {
            let response = renewal_router
                .clone()
                .oneshot(
                    Request::post(path)
                        .header("content-type", "application/json")
                        .body(Body::from(body))
                        .expect("renewal request"),
                )
                .await
                .expect("renewal response");
            assert_eq!(response.status(), StatusCode::OK, "path {path}");
        }

        let delegate_router = build_router(
            contract_test_context(&temp.path().join("delegate-data")),
            &static_dir,
        );
        let delegated = delegate_router
            .oneshot(
                Request::post("/api/v1/session/contracts/delegate")
                    .header("content-type", "application/json")
                    .body(Body::from(
                        r#"{"playerIds":["team-1-player-0"],"maxWageIncreasePct":35,"maxContractYears":3}"#,
                    ))
                    .expect("delegate request"),
            )
            .await
            .expect("delegate response");
        assert_eq!(delegated.status(), StatusCode::OK);

        let free_agent_router = build_router(
            contract_test_context(&temp.path().join("free-agent-data")),
            &static_dir,
        );
        for (path, body) in [
            (
                "/api/v1/free-agents/free-agent-1/contract/preview",
                r#"{"weeklyWage":15000}"#,
            ),
            (
                "/api/v1/free-agents/free-agent-1/contract",
                r#"{"weeklyWage":15000,"contractYears":3}"#,
            ),
        ] {
            let response = free_agent_router
                .clone()
                .oneshot(
                    Request::post(path)
                        .header("content-type", "application/json")
                        .body(Body::from(body))
                        .expect("free agent request"),
                )
                .await
                .expect("free agent response");
            assert_eq!(response.status(), StatusCode::OK, "path {path}");
        }

        let exit_router = build_router(
            contract_test_context(&temp.path().join("exit-data")),
            &static_dir,
        );
        let set_exit = exit_router
            .clone()
            .oneshot(
                Request::put("/api/v1/players/team-1-player-0/contract/exit-intent")
                    .header("content-type", "application/json")
                    .body(Body::from(r#"{"reason":"squad planning"}"#))
                    .expect("set exit request"),
            )
            .await
            .expect("set exit response");
        assert_eq!(set_exit.status(), StatusCode::OK);
        let clear_exit = exit_router
            .oneshot(
                Request::delete("/api/v1/players/team-1-player-0/contract/exit-intent")
                    .body(Body::empty())
                    .expect("clear exit request"),
            )
            .await
            .expect("clear exit response");
        assert_eq!(clear_exit.status(), StatusCode::OK);

        let termination_router = build_router(
            contract_test_context(&temp.path().join("termination-data")),
            &static_dir,
        );
        let preview = termination_router
            .clone()
            .oneshot(
                Request::get("/api/v1/players/team-1-player-10/contract/termination")
                    .body(Body::empty())
                    .expect("termination preview request"),
            )
            .await
            .expect("termination preview response");
        assert_eq!(preview.status(), StatusCode::OK);
        let terminated = termination_router
            .oneshot(
                Request::post("/api/v1/players/team-1-player-10/contract/termination")
                    .body(Body::empty())
                    .expect("termination request"),
            )
            .await
            .expect("termination response");
        assert_eq!(terminated.status(), StatusCode::OK);
    }

    #[tokio::test]
    async fn browser_exposes_transfer_and_scouting_commands() {
        let temp = tempfile::tempdir().expect("temporary directory");
        let static_dir = temp.path().join("public");
        std::fs::create_dir_all(&static_dir).expect("static directory");
        std::fs::write(static_dir.join("index.html"), "web shell").expect("index file");
        let router = build_router(active_test_context(&temp.path().join("data")), &static_dir);

        let transfer = router
            .clone()
            .oneshot(
                Request::patch("/api/v1/players/missing/transfer-list")
                    .body(Body::empty())
                    .expect("transfer-list request"),
            )
            .await
            .expect("transfer-list response");
        assert_eq!(transfer.status(), StatusCode::BAD_REQUEST);

        let scouting = router
            .oneshot(
                Request::post("/api/v1/scouting/player-assignments")
                    .header("content-type", "application/json")
                    .body(Body::from(r#"{"scoutId":"missing","playerId":"missing"}"#))
                    .expect("scouting request"),
            )
            .await
            .expect("scouting response");
        assert_eq!(scouting.status(), StatusCode::BAD_REQUEST);
    }

    async fn send_json(
        router: axum::Router,
        request: Request<Body>,
    ) -> (StatusCode, serde_json::Value) {
        let response = router.oneshot(request).await.expect("HTTP response");
        let status = response.status();
        let payload = serde_json::from_slice(
            &to_bytes(response.into_body(), usize::MAX)
                .await
                .expect("HTTP response body"),
        )
        .expect("JSON response");
        (status, payload)
    }

    #[tokio::test]
    async fn browser_can_complete_transfer_loan_and_scouting_workflows() {
        let temp = tempfile::tempdir().expect("temporary directory");
        let static_dir = temp.path().join("public");
        std::fs::create_dir_all(&static_dir).expect("static directory");
        std::fs::write(static_dir.join("index.html"), "web shell").expect("index file");

        let listing_router = build_router(
            transfer_test_context(&temp.path().join("listing-data")),
            &static_dir,
        );
        let (status, payload) = send_json(
            listing_router.clone(),
            Request::patch("/api/v1/players/team-1-player-1/transfer-list")
                .body(Body::empty())
                .expect("transfer-list request"),
        )
        .await;
        assert_eq!(status, StatusCode::OK);
        assert!(payload["players"][1]["transfer_listed"].as_bool().unwrap());
        let (status, payload) = send_json(
            listing_router,
            Request::patch("/api/v1/players/team-1-player-1/loan-list")
                .body(Body::empty())
                .expect("loan-list request"),
        )
        .await;
        assert_eq!(status, StatusCode::OK);
        assert!(payload["players"][1]["loan_listed"].as_bool().unwrap());

        let bid_router = build_router(
            transfer_test_context(&temp.path().join("bid-data")),
            &static_dir,
        );
        let (status, projection) = send_json(
            bid_router.clone(),
            Request::post("/api/v1/players/team-2-player-10/transfer-bids/preview")
                .header("content-type", "application/json")
                .body(Body::from(r#"{"fee":1000000}"#))
                .expect("bid preview request"),
        )
        .await;
        assert_eq!(status, StatusCode::OK);
        assert_eq!(projection["projection"]["transfer_budget_after"], 1_000_000);
        let (status, bid) = send_json(
            bid_router,
            Request::post("/api/v1/players/team-2-player-10/transfer-bids")
                .header("content-type", "application/json")
                .body(Body::from(r#"{"fee":1050000}"#))
                .expect("bid request"),
        )
        .await;
        assert_eq!(status, StatusCode::OK);
        assert_eq!(bid["decision"], "accepted");

        let loan_router = build_router(
            transfer_test_context(&temp.path().join("loan-data")),
            &static_dir,
        );
        let (status, loan) = send_json(
            loan_router.clone(),
            Request::post("/api/v1/players/team-2-player-10/loan-offers")
                .header("content-type", "application/json")
                .body(Body::from(
                    r#"{"endDate":"2027-01-01","wageContributionPct":100,"buyOptionFee":1000000}"#,
                ))
                .expect("loan request"),
        )
        .await;
        assert_eq!(status, StatusCode::OK);
        assert_eq!(loan["decision"], "accepted");
        let (status, game) = send_json(
            loan_router,
            Request::post("/api/v1/players/team-2-player-10/loan-buy-option")
                .body(Body::empty())
                .expect("buy-option request"),
        )
        .await;
        assert_eq!(status, StatusCode::OK);
        let player = game["players"]
            .as_array()
            .unwrap()
            .iter()
            .find(|player| player["id"] == "team-2-player-10")
            .expect("purchased player");
        assert_eq!(player["team_id"], "team-1");
        assert!(player["active_loan"].is_null());

        let response_router = build_router(
            transfer_test_context(&temp.path().join("response-data")),
            &static_dir,
        );
        for (path, body) in [
            (
                "/api/v1/players/team-1-player-0/transfer-offers/offer-1/response",
                r#"{"accept":false}"#,
            ),
            (
                "/api/v1/players/team-1-player-0/loan-offers/loan-offer-1/response",
                r#"{"accept":false}"#,
            ),
        ] {
            let (status, _) = send_json(
                response_router.clone(),
                Request::post(path)
                    .header("content-type", "application/json")
                    .body(Body::from(body))
                    .expect("offer response request"),
            )
            .await;
            assert_eq!(status, StatusCode::OK);
        }

        let counter_router = build_router(
            transfer_test_context(&temp.path().join("counter-data")),
            &static_dir,
        );
        let (status, counter) = send_json(
            counter_router,
            Request::post("/api/v1/players/team-1-player-0/transfer-offers/offer-1/counter")
                .header("content-type", "application/json")
                .body(Body::from(r#"{"requestedFee":1050000}"#))
                .expect("counter request"),
        )
        .await;
        assert_eq!(status, StatusCode::OK);
        assert_eq!(counter["decision"], "accepted");

        let loan_counter_router = build_router(
            transfer_test_context(&temp.path().join("loan-counter-data")),
            &static_dir,
        );
        let (status, _) = send_json(
            loan_counter_router,
            Request::post("/api/v1/players/team-1-player-0/loan-offers/loan-offer-1/counter")
                .header("content-type", "application/json")
                .body(Body::from(
                    r#"{"endDate":"2027-01-01","wageContributionPct":85,"buyOptionFee":null}"#,
                ))
                .expect("loan counter request"),
        )
        .await;
        assert_eq!(status, StatusCode::OK);

        let scouting_router = build_router(
            transfer_test_context(&temp.path().join("scouting-data")),
            &static_dir,
        );
        let (status, game) = send_json(
            scouting_router.clone(),
            Request::post("/api/v1/scouting/player-assignments")
                .header("content-type", "application/json")
                .body(Body::from(
                    r#"{"scoutId":"scout-1","playerId":"team-2-player-10"}"#,
                ))
                .expect("player scouting request"),
        )
        .await;
        assert_eq!(status, StatusCode::OK);
        assert_eq!(game["scouting_assignments"].as_array().unwrap().len(), 1);
        let (status, game) = send_json(
            scouting_router.clone(),
            Request::post("/api/v1/scouting/youth-assignments")
                .header("content-type", "application/json")
                .body(Body::from(
                    r#"{"scoutId":"scout-2","region":"Domestic","objective":"Balanced","targetPosition":"Defender"}"#,
                ))
                .expect("youth scouting request"),
        )
        .await;
        assert_eq!(status, StatusCode::OK);
        let assignment_id = game["youth_scouting_assignments"][0]["id"]
            .as_str()
            .expect("assignment id")
            .to_string();
        let (status, game) = send_json(
            scouting_router.clone(),
            Request::put(format!(
                "/api/v1/scouting/youth-assignments/{assignment_id}/scout"
            ))
            .header("content-type", "application/json")
            .body(Body::from(r#"{"scoutId":"scout-3"}"#))
            .expect("reassign request"),
        )
        .await;
        assert_eq!(status, StatusCode::OK);
        assert_eq!(game["youth_scouting_assignments"][0]["scout_id"], "scout-3");
        let (status, game) = send_json(
            scouting_router,
            Request::delete(format!(
                "/api/v1/scouting/youth-assignments/{assignment_id}"
            ))
            .body(Body::empty())
            .expect("cancel request"),
        )
        .await;
        assert_eq!(status, StatusCode::OK);
        assert!(
            game["youth_scouting_assignments"]
                .as_array()
                .unwrap()
                .is_empty()
        );
    }

    #[tokio::test]
    async fn browser_can_create_edit_build_and_serve_a_managed_project() {
        let temp = tempfile::tempdir().unwrap();
        let static_dir = temp.path().join("static");
        std::fs::create_dir_all(&static_dir).unwrap();
        std::fs::write(static_dir.join("index.html"), "web").unwrap();
        let context = test_context(&temp.path().join("data"));
        let router = build_router(context.clone(), &static_dir);

        let response = router
            .clone()
            .oneshot(
                Request::post("/api/v1/editor/projects")
                    .header("content-type", "application/json")
                    .body(Body::from(
                        r#"{"meta":{"id":"web-project","name":"Web Project","description":"","version":"1.0.0","author":"Test","license":"CC0-1.0","packageType":"database","gameMinVersion":"0.3.0","baseYear":2026,"formatVersion":1,"defaultActiveRegions":[],"defaultActiveCompetitions":[],"logo":null}}"#,
                    ))
                    .unwrap(),
            )
            .await
            .unwrap();
        assert_eq!(response.status(), StatusCode::OK);
        assert!(
            context
                .paths()
                .editor_projects_dir()
                .join("web-project/package.json")
                .is_file()
        );

        let response = router
            .clone()
            .oneshot(
                Request::get("/api/v1/editor/projects/web-project")
                    .body(Body::empty())
                    .unwrap(),
            )
            .await
            .unwrap();
        assert_eq!(response.status(), StatusCode::OK);

        let boundary = "OFMBOUNDARY";
        let multipart = format!(
            "--{boundary}\r\nContent-Disposition: form-data; name=\"asset\"; filename=\"logo.svg\"\r\nContent-Type: image/svg+xml\r\n\r\n<svg/>\r\n--{boundary}--\r\n"
        );
        let response = router
            .clone()
            .oneshot(
                Request::post("/api/v1/editor/projects/web-project/asset-uploads/club-logo")
                    .header(
                        "content-type",
                        format!("multipart/form-data; boundary={boundary}"),
                    )
                    .body(Body::from(multipart))
                    .unwrap(),
            )
            .await
            .unwrap();
        assert_eq!(response.status(), StatusCode::OK);

        let response = router
            .clone()
            .oneshot(
                Request::get(
                    "/api/v1/editor/projects/web-project/assets/assets/images/club-logo.svg",
                )
                .body(Body::empty())
                .unwrap(),
            )
            .await
            .unwrap();
        assert_eq!(response.status(), StatusCode::OK);
        assert_eq!(response.headers()["content-type"], "image/svg+xml");

        let response = router
            .oneshot(
                Request::post("/api/v1/editor/projects/web-project/build")
                    .body(Body::empty())
                    .unwrap(),
            )
            .await
            .unwrap();
        assert_eq!(response.status(), StatusCode::OK);
        assert_eq!(
            response.headers()["content-type"],
            "application/octet-stream"
        );
    }

    #[tokio::test]
    async fn browser_can_download_the_active_world_and_package_artwork() {
        let temp = tempfile::tempdir().unwrap();
        let static_dir = temp.path().join("static");
        std::fs::create_dir_all(&static_dir).unwrap();
        std::fs::write(static_dir.join("index.html"), "web").unwrap();
        let context = active_test_context(&temp.path().join("data"));
        let asset = context
            .paths()
            .package_assets_dir()
            .join("demo/assets/logo.png");
        std::fs::create_dir_all(asset.parent().unwrap()).unwrap();
        std::fs::write(&asset, b"png").unwrap();
        let router = build_router(context, &static_dir);

        let response = router
            .clone()
            .oneshot(
                Request::get("/api/v1/package-assets/demo/assets/logo.png")
                    .body(Body::empty())
                    .unwrap(),
            )
            .await
            .unwrap();
        assert_eq!(response.status(), StatusCode::OK);
        assert_eq!(response.headers()["content-type"], "image/png");

        let response = router
            .oneshot(
                Request::get("/api/v1/session/world/export")
                    .body(Body::empty())
                    .unwrap(),
            )
            .await
            .unwrap();
        assert_eq!(response.status(), StatusCode::OK);
        assert_eq!(response.headers()["content-type"], "application/json");
    }
}
