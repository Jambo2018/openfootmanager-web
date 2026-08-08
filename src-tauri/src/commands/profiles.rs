use db::manager_profile::ManagerProfile;
use tauri::Manager as TauriManager;

const PROFILES_PATH_ERROR: &str = "be.error.profiles.pathFailed";

fn profiles_path(app_handle: &tauri::AppHandle) -> Result<std::path::PathBuf, String> {
    let dir = app_handle
        .path()
        .app_data_dir()
        .map_err(|_| PROFILES_PATH_ERROR.to_string())?;
    Ok(dir.join("profiles.json"))
}

#[tauri::command]
pub fn get_manager_profiles(app_handle: tauri::AppHandle) -> Result<Vec<ManagerProfile>, String> {
    let path = profiles_path(&app_handle)?;
    ofm_app::profiles::get_manager_profiles(&path)
}

#[tauri::command]
pub fn touch_manager_profile(app_handle: tauri::AppHandle, id: String) -> Result<bool, String> {
    let path = profiles_path(&app_handle)?;
    ofm_app::profiles::touch_manager_profile(&path, &id)
}

#[tauri::command]
pub fn save_manager_profile(
    app_handle: tauri::AppHandle,
    first_name: String,
    last_name: String,
    dob: String,
    nationality: String,
    force: Option<bool>,
) -> Result<ManagerProfile, String> {
    let path = profiles_path(&app_handle)?;
    ofm_app::profiles::save_manager_profile(
        &path,
        first_name,
        last_name,
        dob,
        nationality,
        force.unwrap_or(false),
    )
}

#[tauri::command]
pub fn update_manager_profile(
    app_handle: tauri::AppHandle,
    id: String,
    first_name: String,
    last_name: String,
    dob: String,
    nationality: String,
) -> Result<Option<ManagerProfile>, String> {
    let path = profiles_path(&app_handle)?;
    ofm_app::profiles::update_manager_profile(&path, &id, first_name, last_name, dob, nationality)
}

#[tauri::command]
pub fn delete_manager_profile(app_handle: tauri::AppHandle, id: String) -> Result<bool, String> {
    let path = profiles_path(&app_handle)?;
    ofm_app::profiles::delete_manager_profile(&path, &id)
}
