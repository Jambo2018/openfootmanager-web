use crate::AppPaths;
use chrono::Datelike;
use ofm_core::generator::WorldDatabaseInfo;
use ofm_core::state::StateManager;
use serde::{Deserialize, Serialize};
use std::path::Path;

const EXPORTED_WORLD_NAME_KEY: &str = "be.msg.world.exportedName";
const EXPORTED_WORLD_DESCRIPTION_KEY: &str = "be.msg.world.exportedDescription";

#[derive(Serialize, Deserialize, Debug, Clone)]
#[serde(rename_all = "camelCase")]
pub struct ConflictInfo {
    pub severity: String,
    pub code: String,
    pub entity_kind: String,
    pub entity_id: String,
    pub packages: Vec<String>,
}

impl From<ofm_core::generator::StackConflict> for ConflictInfo {
    fn from(conflict: ofm_core::generator::StackConflict) -> Self {
        Self {
            severity: match conflict.severity {
                ofm_core::generator::ConflictSeverity::Warning => "warning".to_string(),
                ofm_core::generator::ConflictSeverity::Error => "error".to_string(),
            },
            code: conflict.code,
            entity_kind: conflict.entity_kind,
            entity_id: conflict.entity_id,
            packages: conflict.packages,
        }
    }
}

const RANDOM_WORLD_NAME_KEY: &str = "be.msg.world.randomName";
const RANDOM_WORLD_DESCRIPTION_KEY: &str = "be.msg.world.randomDescription";
const TEAM_COUNT_PARAM: &str = "teamCount";
const STANDARD_TEAM_COUNT: usize = 440;
const STANDARD_PLAYER_COUNT: usize = 9_680;

#[derive(Serialize, Deserialize, Debug, Clone, PartialEq, Eq)]
pub struct NationInfo {
    pub code: String,
    pub name: String,
    pub region: String,
}

pub fn get_nations() -> Vec<NationInfo> {
    ofm_core::nations::all_nations()
        .map(|nation| NationInfo {
            code: nation.code.to_string(),
            name: nation.name.to_string(),
            region: nation.region_id.to_string(),
        })
        .collect()
}

pub fn list_world_databases(
    paths: &AppPaths,
    bundled_databases_dir: Option<&Path>,
) -> Vec<WorldDatabaseInfo> {
    let mut databases = vec![WorldDatabaseInfo {
        id: "random".to_string(),
        name: RANDOM_WORLD_NAME_KEY.to_string(),
        description: backend_text_with_param(
            RANDOM_WORLD_DESCRIPTION_KEY,
            TEAM_COUNT_PARAM,
            STANDARD_TEAM_COUNT,
        ),
        team_count: STANDARD_TEAM_COUNT,
        player_count: STANDARD_PLAYER_COUNT,
        history_mode: "generated".to_string(),
        base_year: None,
        snapshot_date: None,
        source: "builtin".to_string(),
        path: String::new(),
    }];

    if let Some(directory) = bundled_databases_dir {
        let mut bundled = ofm_core::generator::scan_world_databases(directory);
        for database in &mut bundled {
            database.source = "builtin".to_string();
        }
        databases.extend(bundled);
    }

    databases.extend(ofm_core::generator::scan_world_databases(
        paths.databases_dir(),
    ));
    databases
}

fn backend_text_with_param(key: &str, param_name: &str, param_value: usize) -> String {
    format!("{key}?{param_name}={param_value}")
}

pub fn write_database_json(paths: &AppPaths, json: &str) -> Result<String, String> {
    let world = ofm_core::generator::load_world_from_json(json)?;
    let normalized = ofm_core::generator::export_world_to_json(&world)?;
    let id = format!("imported_{}", chrono::Utc::now().format("%Y%m%d_%H%M%S"));
    let path = paths.databases_dir().join(format!("{id}.json"));
    std::fs::write(path, normalized)
        .map_err(|_| "be.error.worldWriteDatabaseFailed".to_string())?;
    Ok(id)
}

pub fn export_world_database(state: &StateManager, output: &Path) -> Result<(), String> {
    let game = state
        .get_game(Clone::clone)
        .ok_or_else(|| "be.error.noActiveGameSession".to_string())?;
    let stats = state.get_stats_state(Clone::clone).unwrap_or_default();
    let mut managers = game.managers.clone();
    if let Some(existing) = managers
        .iter_mut()
        .find(|manager| manager.id == game.manager_id)
    {
        *existing = game.manager.clone();
    } else {
        managers.push(game.manager.clone());
    }
    let world = ofm_core::generator::WorldData {
        name: EXPORTED_WORLD_NAME_KEY.to_string(),
        description: backend_text_with_param(
            EXPORTED_WORLD_DESCRIPTION_KEY,
            "teamCount",
            game.teams.len(),
        ),
        teams: game.teams.clone(),
        players: game.players.clone(),
        staff: game.staff.clone(),
        managers,
        competitions: game.competitions.clone(),
        competition_definitions: None,
        national_teams: game.national_teams.clone(),
        regions: Vec::new(),
        default_active_regions: game.active_region_ids.clone(),
        default_active_competitions: game.active_competition_ids.clone(),
        league: game.league.clone(),
        news: game.news.clone(),
        stats,
        world_history: game.world_history.clone(),
        metadata: ofm_core::generator::WorldDataMetadata {
            format_version: 2,
            world_id: format!(
                "world-export-{}-{}",
                game.manager.id,
                game.clock.current_date.timestamp()
            ),
            kind: ofm_core::generator::WorldDataKind::HistoricalSnapshot,
            base_year: Some(game.clock.start_date.year()),
            snapshot_date: Some(game.clock.current_date.to_rfc3339()),
        },
        extra_translations: game.extra_translations.clone(),
        build_notices: Vec::new(),
    };
    ofm_core::generator::export_world_package(&world, output)
        .map(|_| ())
        .map_err(|_| "be.error.worldWriteFileFailed".to_string())
}

#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
pub struct CompetitionDefinitionIssue {
    pub code: String,
    pub competition_id: String,
    pub params: std::collections::HashMap<String, String>,
}

pub fn validate_competition_definitions(
    world_source: Option<&str>,
    definitions: &str,
) -> Result<Vec<CompetitionDefinitionIssue>, String> {
    let file = ofm_core::generator::parse_definition_str(definitions)
        .map_err(|_| "be.error.competitionDef.parseFailed".to_string())?;
    let world = crate::new_game::load_world_data(world_source)?;
    let context = ofm_core::generator::WorldValidationContext::from_world(&world);
    Ok(ofm_core::generator::validate_definitions(&file, &context)
        .into_iter()
        .map(|error| CompetitionDefinitionIssue {
            code: error.code,
            competition_id: error.competition_id,
            params: error.params.into_iter().collect(),
        })
        .collect())
}

#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
pub struct WorldPackageInspection {
    pub name: String,
    pub team_count: usize,
    pub player_count: usize,
    pub issues: Vec<crate::editor::PackageIssue>,
}

pub fn inspect_world_package(path: &Path) -> Result<WorldPackageInspection, String> {
    let (package, errors) = ofm_core::generator::load_world_package(path);
    let issues = errors
        .into_iter()
        .map(|error| crate::editor::PackageIssue {
            code: error.code,
            file: error.file,
            params: error.params.into_iter().collect(),
        })
        .collect::<Vec<_>>();
    let fallback = path
        .file_name()
        .and_then(|name| name.to_str())
        .filter(|name| !name.is_empty())
        .unwrap_or("World Package")
        .to_string();
    if !issues.is_empty() {
        return Ok(WorldPackageInspection {
            name: fallback,
            team_count: 0,
            player_count: 0,
            issues,
        });
    }
    let world = ofm_core::generator::build_world_from_package(&package, None)?;
    Ok(WorldPackageInspection {
        name: if world.name.trim().is_empty() {
            fallback
        } else {
            world.name
        },
        team_count: world.teams.len(),
        player_count: world.players.len(),
        issues: Vec::new(),
    })
}

pub fn validate_package_id(id: &str) -> Result<(), String> {
    if ofm_core::generator::is_valid_package_id(id) {
        return Ok(());
    }
    Err(format!(
        "be.error.package.invalidPackageId?id={}",
        encode_error_param(id)
    ))
}

fn package_info_from_path(path: &Path) -> Option<ofm_core::generator::PackageInfo> {
    let meta = ofm_core::generator::read_package_manifest_from_ofm(path)?;
    let id = if meta.id.is_empty() {
        path.file_stem()?.to_str().unwrap_or("unknown").to_string()
    } else {
        meta.id.clone()
    };
    let (package, errors) = ofm_core::generator::load_world_package_from_ofm(path);
    if !errors.is_empty() {
        return None;
    }
    let logo_data_url = meta
        .logo
        .as_deref()
        .and_then(|logo| ofm_core::generator::read_logo_from_ofm(path, logo));
    Some(ofm_core::generator::PackageInfo {
        id,
        name: meta.name,
        version: meta.version,
        author: meta.author,
        description: meta.description,
        license: meta.license,
        game_min_version: meta.game_min_version,
        package_type: meta.package_type,
        team_count: package.teams.len(),
        player_count: package.players.len(),
        competition_count: package.competitions.len(),
        installed_path: path.to_string_lossy().to_string(),
        logo_data_url,
    })
}

pub fn install_package(
    paths: &AppPaths,
    source: &Path,
    current_version: &str,
) -> Result<ofm_core::generator::PackageInfo, String> {
    let source_size = std::fs::metadata(source)
        .map(|metadata| metadata.len())
        .unwrap_or(0);
    if source_size > ofm_core::generator::MAX_ARCHIVE_BYTES {
        return Err("be.error.package.archiveTooLarge".to_string());
    }
    let meta = ofm_core::generator::read_package_manifest_from_ofm(source)
        .ok_or_else(|| "be.error.package.noManifest".to_string())?;
    if !meta.game_min_version.is_empty() {
        let required = semver::Version::parse(&meta.game_min_version)
            .map_err(|_| "be.error.package.versionTooOld".to_string())?;
        let current = semver::Version::parse(current_version)
            .map_err(|_| "be.error.package.versionTooOld".to_string())?;
        if current < required {
            return Err("be.error.package.versionTooOld".to_string());
        }
    }
    let id = if meta.id.is_empty() {
        source
            .file_stem()
            .and_then(|stem| stem.to_str())
            .unwrap_or("unknown")
            .to_string()
    } else {
        meta.id.clone()
    };
    validate_package_id(&id)?;

    let (package, errors) = ofm_core::generator::load_world_package_from_ofm(source);
    if let Some(error) = errors.first() {
        return Err(error.code.clone());
    }
    if let Some(error) = ofm_core::generator::validate_references(&package).first() {
        return Err(error.code.clone());
    }

    std::fs::create_dir_all(paths.packages_dir())
        .map_err(|_| "be.error.package.installFailed".to_string())?;
    let destination = paths.packages_dir().join(format!("{id}.ofm"));
    std::fs::copy(source, &destination)
        .map_err(|_| "be.error.package.installFailed".to_string())?;
    replace_package_assets(&destination, paths.package_assets_dir(), &id);
    package_info_from_path(&destination).ok_or_else(|| "be.error.package.invalid".to_string())
}

pub fn list_installed_packages(
    paths: &AppPaths,
) -> Result<Vec<ofm_core::generator::PackageInfo>, String> {
    if !paths.packages_dir().exists() {
        return Ok(Vec::new());
    }
    let mut packages = std::fs::read_dir(paths.packages_dir())
        .map_err(|_| "be.error.package.installFailed".to_string())?
        .flatten()
        .filter_map(|entry| {
            let path = entry.path();
            (path.extension().and_then(|extension| extension.to_str()) == Some("ofm"))
                .then(|| package_info_from_path(&path))
                .flatten()
        })
        .collect::<Vec<_>>();
    packages.sort_by(|left, right| left.name.cmp(&right.name));
    Ok(packages)
}

pub fn uninstall_package(paths: &AppPaths, id: &str) -> Result<(), String> {
    validate_package_id(id)?;
    let archive = paths.packages_dir().join(format!("{id}.ofm"));
    if archive.exists() {
        std::fs::remove_file(archive).map_err(|_| "be.error.package.installFailed".to_string())?;
    }
    let assets = paths.package_assets_dir().join(id);
    if assets.exists() {
        std::fs::remove_dir_all(assets)
            .map_err(|_| "be.error.package.installFailed".to_string())?;
    }
    Ok(())
}

pub fn check_package_stack(
    paths: &AppPaths,
    package_ids: &[String],
) -> Result<Vec<ConflictInfo>, String> {
    let mut loaded = Vec::with_capacity(package_ids.len());
    for id in package_ids {
        validate_package_id(id)?;
        let archive = paths.packages_dir().join(format!("{id}.ofm"));
        let (package, errors) = ofm_core::generator::load_world_package_from_ofm(&archive);
        if !errors.is_empty() {
            return Err("be.error.package.invalid".to_string());
        }
        loaded.push(package);
    }
    let packages = loaded.iter().collect::<Vec<_>>();
    Ok(ofm_core::generator::validate_package_stack(&packages)
        .into_iter()
        .map(ConflictInfo::from)
        .collect())
}

fn replace_package_assets(archive: &Path, assets_root: &Path, id: &str) {
    let target = assets_root.join(id);
    if target.exists() {
        let _ = std::fs::remove_dir_all(&target);
    }
    let _ = ofm_core::generator::extract_package_assets(archive, &target);
}

fn encode_error_param(value: &str) -> String {
    value
        .replace('%', "%25")
        .replace('&', "%26")
        .replace('=', "%3D")
        .replace('?', "%3F")
        .replace('+', "%2B")
}

#[cfg(test)]
mod tests {
    use super::{get_nations, list_world_databases};
    use crate::AppPaths;

    #[test]
    fn nation_catalog_comes_from_the_core_source_of_truth() {
        let nations = get_nations();

        assert!(nations.len() > 100);
        assert!(nations.iter().any(|nation| nation.code == "ENG"));
        assert!(nations.iter().all(|nation| !nation.region.is_empty()));
    }

    #[test]
    fn world_catalog_always_contains_random_and_scans_data_directory() {
        let temp = tempfile::tempdir().expect("temporary directory");
        let paths = AppPaths::from_data_dir(temp.path());

        let worlds = list_world_databases(&paths, None);

        assert_eq!(worlds[0].id, "random");
        assert_eq!(worlds[0].source, "builtin");
        assert_eq!(worlds[0].team_count, 440);
    }

    #[test]
    fn package_ids_cannot_escape_the_packages_directory() {
        assert!(super::validate_package_id("classic-database").is_ok());
        assert_eq!(
            super::validate_package_id("../escape").expect_err("invalid package id"),
            "be.error.package.invalidPackageId?id=../escape"
        );
    }
}
