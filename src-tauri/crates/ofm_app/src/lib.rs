use db::save_index::SaveEntry;
use db::save_manager::SaveManager;
use ofm_core::game::Game;
use ofm_core::state::StateManager;
use std::path::{Path, PathBuf};
use std::sync::{Arc, Mutex};

pub mod contracts;
pub mod editor;
pub mod finances;
pub mod jobs;
pub mod live_match;
pub mod messages;
pub mod new_game;
pub mod portraits;
pub mod press_conference;
pub mod profiles;
pub mod queries;
pub mod round_summary;
pub mod season;
pub mod sim_lab;
pub mod squad;
pub mod staff;
pub mod stats;
pub mod team_talk;
pub mod time;
pub mod time_advancement;
pub mod time_blockers;
pub mod transfers;
pub mod world;

const APP_STORAGE_UNAVAILABLE: &str = "be.error.saveManagerUnavailable";

/// Runtime paths shared by the desktop adapter and the Web server.
///
/// Keeping path resolution here prevents either transport from inventing its
/// own storage layout. In Docker, `data_dir` is always `/data`.
#[derive(Clone, Debug, PartialEq, Eq)]
pub struct AppPaths {
    data_dir: PathBuf,
    databases_dir: PathBuf,
    saves_dir: PathBuf,
    packages_dir: PathBuf,
    package_assets_dir: PathBuf,
    portraits_dir: PathBuf,
    uploads_dir: PathBuf,
    editor_projects_dir: PathBuf,
    exports_dir: PathBuf,
    settings_dir: PathBuf,
}

impl AppPaths {
    pub fn from_data_dir(data_dir: impl AsRef<Path>) -> Self {
        let data_dir = data_dir.as_ref().to_path_buf();
        Self {
            databases_dir: data_dir.join("databases"),
            saves_dir: data_dir.join("saves"),
            packages_dir: data_dir.join("packages"),
            package_assets_dir: data_dir.join("package-assets"),
            portraits_dir: data_dir.join("generated-player-portraits"),
            uploads_dir: data_dir.join("uploads"),
            editor_projects_dir: data_dir.join("editor-projects"),
            exports_dir: data_dir.join("exports"),
            settings_dir: data_dir.join("settings"),
            data_dir,
        }
    }

    pub fn data_dir(&self) -> &Path {
        &self.data_dir
    }

    pub fn saves_dir(&self) -> &Path {
        &self.saves_dir
    }

    pub fn databases_dir(&self) -> &Path {
        &self.databases_dir
    }

    pub fn packages_dir(&self) -> &Path {
        &self.packages_dir
    }

    pub fn package_assets_dir(&self) -> &Path {
        &self.package_assets_dir
    }

    pub fn portraits_dir(&self) -> &Path {
        &self.portraits_dir
    }

    pub fn uploads_dir(&self) -> &Path {
        &self.uploads_dir
    }

    pub fn editor_projects_dir(&self) -> &Path {
        &self.editor_projects_dir
    }

    pub fn exports_dir(&self) -> &Path {
        &self.exports_dir
    }

    pub fn settings_dir(&self) -> &Path {
        &self.settings_dir
    }

    pub fn runtime_directories(&self) -> [&Path; 10] {
        [
            self.data_dir(),
            self.databases_dir(),
            self.saves_dir(),
            self.packages_dir(),
            self.package_assets_dir(),
            self.portraits_dir(),
            self.uploads_dir(),
            self.editor_projects_dir(),
            self.exports_dir(),
            self.settings_dir(),
        ]
    }

    fn create_runtime_directories(&self) -> Result<(), String> {
        for directory in self.runtime_directories() {
            std::fs::create_dir_all(directory).map_err(|_| APP_STORAGE_UNAVAILABLE.to_string())?;
        }
        Ok(())
    }
}

/// Transport-neutral wrapper retained while Tauri and Axum coexist.
pub struct SaveManagerState(pub Mutex<SaveManager>);

/// Process-wide application resources. Both transports receive clones of the
/// same `Arc`s, so there is still only one active game and one save manager.
pub struct AppContext {
    state_manager: Arc<StateManager>,
    save_manager: Arc<SaveManagerState>,
    paths: AppPaths,
}

impl AppContext {
    pub fn initialize(data_dir: impl AsRef<Path>) -> Result<Self, String> {
        Self::initialize_with_state(data_dir, Arc::new(StateManager::new()))
    }

    pub fn initialize_with_state(
        data_dir: impl AsRef<Path>,
        state_manager: Arc<StateManager>,
    ) -> Result<Self, String> {
        let paths = AppPaths::from_data_dir(data_dir);
        paths.create_runtime_directories()?;

        let mut save_manager = SaveManager::init(paths.saves_dir())?;
        if db::legacy_migration::has_legacy_db(paths.data_dir()) {
            match db::legacy_migration::migrate_legacy_saves(paths.data_dir(), &mut save_manager) {
                Ok(results) => log::info!(
                    "[ofm_app] legacy save migration completed with {} result(s)",
                    results.len()
                ),
                Err(error) => log::error!("[ofm_app] legacy save migration failed: {error}"),
            }
        }

        Ok(Self {
            state_manager,
            save_manager: Arc::new(SaveManagerState(Mutex::new(save_manager))),
            paths,
        })
    }

    pub fn state_manager(&self) -> &Arc<StateManager> {
        &self.state_manager
    }

    pub fn save_manager(&self) -> &Arc<SaveManagerState> {
        &self.save_manager
    }

    pub fn paths(&self) -> &AppPaths {
        &self.paths
    }

    pub fn list_saves(&self) -> Result<Vec<SaveEntry>, String> {
        self.save_manager
            .0
            .lock()
            .map_err(|_| APP_STORAGE_UNAVAILABLE.to_string())?
            .load_saves()
    }

    pub fn delete_save(&self, save_id: &str) -> Result<bool, String> {
        self.save_manager
            .0
            .lock()
            .map_err(|_| APP_STORAGE_UNAVAILABLE.to_string())?
            .delete_save(save_id)
    }

    pub fn clear_all_saves(&self) -> Result<(), String> {
        let mut save_manager = self
            .save_manager
            .0
            .lock()
            .map_err(|_| APP_STORAGE_UNAVAILABLE.to_string())?;
        let save_ids = save_manager
            .load_saves()?
            .into_iter()
            .map(|save| save.id)
            .collect::<Vec<_>>();
        for save_id in save_ids {
            save_manager.delete_save(&save_id)?;
        }
        self.state_manager.clear_game();
        self.state_manager.clear_save_id();
        Ok(())
    }

    pub fn load_game(&self, save_id: &str) -> Result<String, String> {
        let (mut game, stats_state) = {
            let mut save_manager = self
                .save_manager
                .0
                .lock()
                .map_err(|_| APP_STORAGE_UNAVAILABLE.to_string())?;
            (
                save_manager.load_game(save_id)?,
                save_manager.load_stats_state(save_id)?,
            )
        };

        ofm_core::ai_hiring::seed_ai_managers(&mut game);
        ofm_core::season_context::refresh_game_context(&mut game);
        let manager_name = format!("{} {}", game.manager.first_name, game.manager.last_name);

        self.state_manager.set_save_id(save_id.to_string());
        self.state_manager.set_game(game);
        self.state_manager.set_stats_state(stats_state);
        Ok(manager_name)
    }

    pub fn active_game(&self) -> Result<Game, String> {
        self.state_manager
            .get_game(Clone::clone)
            .ok_or_else(|| "be.error.noActiveGameSession".to_string())
    }

    pub fn active_save_id(&self) -> Option<String> {
        self.state_manager.get_save_id()
    }

    pub fn save_active_game(&self) -> Result<(), String> {
        let game = self.active_game()?;
        let save_id = self
            .active_save_id()
            .ok_or_else(|| "be.error.noActiveSaveSession".to_string())?;
        let stats_state = self
            .state_manager
            .get_stats_state(Clone::clone)
            .ok_or_else(|| "be.error.noActiveStatsSession".to_string())?;

        self.save_manager
            .0
            .lock()
            .map_err(|_| APP_STORAGE_UNAVAILABLE.to_string())?
            .save_game_with_stats(&game, &stats_state, &save_id)
    }

    pub fn exit_to_menu(&self) -> Result<(), String> {
        self.active_game()?;
        if self.active_save_id().is_some() {
            self.save_active_game()?;
        }

        self.state_manager.clear_game();
        self.state_manager.clear_save_id();
        Ok(())
    }
}

#[cfg(test)]
mod tests {
    use super::{AppContext, AppPaths};
    use crate::new_game::{NewGameRequest, TeamSelectionRequest};

    #[test]
    fn app_paths_keep_every_runtime_file_below_the_data_root() {
        let root = std::path::PathBuf::from("/data");
        let paths = AppPaths::from_data_dir(&root);

        assert_eq!(paths.data_dir(), root.as_path());
        assert_eq!(paths.databases_dir(), root.join("databases"));
        assert_eq!(paths.saves_dir(), root.join("saves"));
        assert_eq!(paths.packages_dir(), root.join("packages"));
        assert_eq!(paths.package_assets_dir(), root.join("package-assets"));
        assert_eq!(
            paths.portraits_dir(),
            root.join("generated-player-portraits")
        );
        assert_eq!(paths.uploads_dir(), root.join("uploads"));
        assert_eq!(paths.editor_projects_dir(), root.join("editor-projects"));
        assert_eq!(paths.exports_dir(), root.join("exports"));
        assert_eq!(paths.settings_dir(), root.join("settings"));
    }

    #[test]
    fn initialize_creates_runtime_directories_and_empty_managers() {
        let temp = tempfile::tempdir().expect("temporary data directory");
        let data_dir = temp.path().join("ofm-data");

        let context = AppContext::initialize(&data_dir).expect("application context");

        for directory in context.paths().runtime_directories() {
            assert!(directory.is_dir(), "{} should exist", directory.display());
            assert!(directory.starts_with(&data_dir));
        }
        assert!(
            context
                .state_manager()
                .get_game(|game| game.clone())
                .is_none()
        );
        assert!(
            context
                .save_manager()
                .0
                .lock()
                .expect("save manager lock")
                .list_saves()
                .is_empty()
        );
    }

    #[test]
    fn lifecycle_operations_report_empty_initial_state_consistently() {
        let temp = tempfile::tempdir().expect("temporary data directory");
        let context = AppContext::initialize(temp.path()).expect("application context");

        assert!(context.list_saves().expect("save list").is_empty());
        assert_eq!(
            context.active_game().expect_err("no active game"),
            "be.error.noActiveGameSession"
        );
        assert_eq!(context.active_save_id(), None);
        assert_eq!(
            context.save_active_game().expect_err("nothing to save"),
            "be.error.noActiveGameSession"
        );
        assert_eq!(
            context.exit_to_menu().expect_err("nothing to exit"),
            "be.error.noActiveGameSession"
        );
    }

    #[test]
    fn new_game_and_team_selection_share_the_application_context() {
        let temp = tempfile::tempdir().expect("temporary data directory");
        let context = AppContext::initialize(temp.path()).expect("application context");

        let game = crate::new_game::start_new_game(
            &context,
            NewGameRequest {
                first_name: "Web".to_string(),
                last_name: "Manager".to_string(),
                dob: "1980-01-01".to_string(),
                nationality: "ENG".to_string(),
                startup_options: None,
                world_source: None,
                competition_definitions_json: None,
                package_ids: None,
            },
        )
        .expect("new game");
        assert!(game.manager.team_id.is_none());

        let team_id = game.teams[0].id.clone();
        let selected = crate::new_game::select_team(
            &context,
            TeamSelectionRequest {
                team_id: team_id.clone(),
                active_region_ids: None,
                active_competition_ids: None,
            },
        )
        .expect("team selection");

        assert_eq!(selected.manager.team_id.as_deref(), Some(team_id.as_str()));
        assert!(context.active_save_id().is_some());
        assert_eq!(context.list_saves().expect("save list").len(), 1);

        let before = selected.clock.current_date;
        let advanced =
            crate::time_advancement::advance_time_with_mode(context.state_manager(), "instant")
                .expect("time advance");
        assert_eq!(advanced.action, "advanced");
        assert!(advanced.game.expect("advanced game").clock.current_date > before);
    }
}
