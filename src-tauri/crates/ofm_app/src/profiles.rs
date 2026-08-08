use db::manager_profile::{self, ManagerProfile};
use std::path::Path;

pub fn get_manager_profiles(path: &Path) -> Result<Vec<ManagerProfile>, String> {
    let mut index = manager_profile::load_profiles(path)?;
    index.profiles.sort_by(|left, right| {
        let left_date = left.last_used_at.as_deref().unwrap_or(&left.created_at);
        let right_date = right.last_used_at.as_deref().unwrap_or(&right.created_at);
        right_date.cmp(left_date)
    });
    Ok(index.profiles)
}

pub fn touch_manager_profile(path: &Path, id: &str) -> Result<bool, String> {
    manager_profile::touch_profile(path, id)
}

pub fn save_manager_profile(
    path: &Path,
    first_name: String,
    last_name: String,
    dob: String,
    nationality: String,
    force: bool,
) -> Result<ManagerProfile, String> {
    if force {
        manager_profile::add_profile_force(path, first_name, last_name, dob, nationality)
    } else {
        manager_profile::add_profile(path, first_name, last_name, dob, nationality)
    }
}

pub fn update_manager_profile(
    path: &Path,
    id: &str,
    first_name: String,
    last_name: String,
    dob: String,
    nationality: String,
) -> Result<Option<ManagerProfile>, String> {
    manager_profile::update_profile(path, id, first_name, last_name, dob, nationality)
}

pub fn delete_manager_profile(path: &Path, id: &str) -> Result<bool, String> {
    manager_profile::remove_profile(path, id)
}
