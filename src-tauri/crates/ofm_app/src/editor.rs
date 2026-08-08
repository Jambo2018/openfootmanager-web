use crate::AppPaths;
use ofm_core::generator::{
    CompetitionDefinition, ConfederationDef, CountryDef, NamesDefinition, PlayerDef, StaffDef,
    TeamDef, WorldMetaDef,
};
use serde::{Deserialize, Serialize};
use serde_json::json;
use std::collections::HashMap;
use std::path::{Component, Path, PathBuf};

#[derive(Debug, Clone, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct PackageIssue {
    pub code: String,
    pub file: String,
    pub params: HashMap<String, String>,
}

#[derive(Debug, Clone, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct PackageProjectData {
    pub meta: WorldMetaDef,
    pub confederations: Vec<ConfederationDef>,
    pub countries: Vec<CountryDef>,
    pub teams: Vec<TeamDef>,
    pub players: Vec<PlayerDef>,
    pub staff: Vec<StaffDef>,
    pub names: Option<NamesDefinition>,
    pub competitions: Vec<CompetitionDefinition>,
    pub issues: Vec<PackageIssue>,
}

#[derive(Debug, Clone, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct SavePackageProjectRequest {
    pub meta: WorldMetaDef,
    pub confederations: Vec<ConfederationDef>,
    pub countries: Vec<CountryDef>,
    pub teams: Vec<TeamDef>,
    pub players: Vec<PlayerDef>,
    #[serde(default)]
    pub staff: Vec<StaffDef>,
    pub names: NamesDefinition,
    pub competitions: Vec<CompetitionDefinition>,
}

pub fn validate_project_id(id: &str) -> Result<(), String> {
    if id.is_empty()
        || id.len() > 128
        || id.contains('/')
        || id.contains('\\')
        || id.contains("..")
        || !id
            .bytes()
            .all(|byte| byte.is_ascii_alphanumeric() || byte == b'-' || byte == b'_')
    {
        return Err("be.error.invalidPath".to_string());
    }
    Ok(())
}

pub fn project_dir(paths: &AppPaths, id: &str) -> Result<PathBuf, String> {
    validate_project_id(id)?;
    Ok(paths.editor_projects_dir().join(id))
}

fn dir_is_nonempty(path: &Path) -> bool {
    std::fs::read_dir(path)
        .map(|mut entries| entries.next().is_some())
        .unwrap_or(false)
}

pub fn create_project(paths: &AppPaths, id: &str, meta: &WorldMetaDef) -> Result<String, String> {
    let destination = project_dir(paths, id)?;
    if destination.exists() && dir_is_nonempty(&destination) {
        return Err("be.error.package.projectAlreadyExists".to_string());
    }
    ofm_core::generator::scaffold_package(&destination, meta)?;
    Ok(id.to_string())
}

pub fn import_archive(
    paths: &AppPaths,
    archive: &Path,
    fallback_id: &str,
) -> Result<String, String> {
    let meta = ofm_core::generator::read_package_manifest_from_ofm(archive)
        .ok_or_else(|| "be.error.package.noManifest".to_string())?;
    let id = if meta.id.trim().is_empty() {
        fallback_id
    } else {
        meta.id.as_str()
    };
    validate_project_id(id)?;
    let destination = project_dir(paths, id)?;
    if destination.exists() && dir_is_nonempty(&destination) {
        return Err("be.error.package.projectAlreadyExists".to_string());
    }
    if destination.exists() {
        std::fs::remove_dir_all(&destination).map_err(|_| "be.error.package.extractFailed")?;
    }
    ofm_core::generator::extract_ofm_to_dir(archive, &destination)?;
    Ok(id.to_string())
}

pub fn read_project(paths: &AppPaths, id: &str) -> Result<PackageProjectData, String> {
    let directory = project_dir(paths, id)?;
    let (package, errors) = ofm_core::generator::load_world_package(&directory);
    if !errors.is_empty() && ofm_core::generator::is_unreadable(&package) {
        return Err(crate::new_game::first_package_error_message(&errors));
    }
    Ok(PackageProjectData {
        meta: package.meta.unwrap_or_default(),
        confederations: package.confederations,
        countries: package.countries,
        teams: package.teams,
        players: package.players,
        staff: package.staff,
        names: package.names,
        competitions: package.competitions,
        issues: errors
            .into_iter()
            .map(|error| PackageIssue {
                code: error.code,
                file: error.file,
                params: error.params.into_iter().collect(),
            })
            .collect(),
    })
}

fn write_json_atomic(path: &Path, value: &serde_json::Value) -> Result<(), String> {
    let content = serde_json::to_string_pretty(value).map_err(|error| error.to_string())?;
    let temporary = path.with_extension("json.tmp");
    std::fs::write(&temporary, content).map_err(|error| error.to_string())?;
    std::fs::rename(temporary, path).map_err(|error| error.to_string())
}

pub fn save_project(
    paths: &AppPaths,
    id: &str,
    request: SavePackageProjectRequest,
) -> Result<(), String> {
    let directory = project_dir(paths, id)?;
    if !directory.is_dir() {
        return Err("be.error.package.projectNotFound".to_string());
    }
    write_json_atomic(
        &directory.join("package.json"),
        &ofm_core::generator::manifest_json(&request.meta)?,
    )?;
    write_json_atomic(
        &directory.join("confederations/confederations.json"),
        &json!({"schema": "confederation", "items": request.confederations}),
    )?;
    write_json_atomic(
        &directory.join("countries/countries.json"),
        &json!({"schema": "country", "items": request.countries}),
    )?;
    write_json_atomic(
        &directory.join("teams/teams.json"),
        &json!({"schema": "team", "items": request.teams}),
    )?;
    write_json_atomic(
        &directory.join("players/players.json"),
        &json!({"schema": "player", "items": request.players}),
    )?;
    std::fs::create_dir_all(directory.join("staff")).map_err(|error| error.to_string())?;
    write_json_atomic(
        &directory.join("staff/staff.json"),
        &json!({"schema": "staff", "items": request.staff}),
    )?;
    write_json_atomic(
        &directory.join("names/names.json"),
        &ofm_core::generator::names_json(&request.names)?,
    )?;
    write_json_atomic(
        &directory.join("competitions/competitions.json"),
        &json!({"schema": "competition", "items": request.competitions}),
    )?;
    Ok(())
}

pub fn build_archive(paths: &AppPaths, id: &str) -> Result<PathBuf, String> {
    let source = project_dir(paths, id)?;
    let (_package, errors) = ofm_core::generator::load_world_package(&source);
    if !errors.is_empty() {
        let summary = errors
            .iter()
            .map(|error| format!("{}: {}", error.file, error.code))
            .collect::<Vec<_>>()
            .join("; ");
        return Err(format!(
            "be.error.package.validationFailed?errors={summary}"
        ));
    }
    let output = paths.exports_dir().join(format!("{id}.ofm"));
    ofm_core::generator::export_directory_to_ofm(&source, &output)?;
    Ok(output)
}

pub fn store_asset(
    paths: &AppPaths,
    project_id: &str,
    entity_id: &str,
    extension: &str,
    bytes: &[u8],
) -> Result<String, String> {
    validate_project_id(entity_id)?;
    let extension = extension.to_ascii_lowercase();
    if !matches!(
        extension.as_str(),
        "png" | "jpg" | "jpeg" | "gif" | "webp" | "svg"
    ) {
        return Err("be.error.package.unsupportedAsset".to_string());
    }
    let directory = project_dir(paths, project_id)?.join("assets/images");
    std::fs::create_dir_all(&directory).map_err(|error| error.to_string())?;
    let name = format!("{entity_id}.{extension}");
    std::fs::write(directory.join(&name), bytes).map_err(|error| error.to_string())?;
    Ok(format!("assets/images/{name}"))
}

pub fn resolve_asset(
    paths: &AppPaths,
    project_id: &str,
    relative: &str,
) -> Result<PathBuf, String> {
    if Path::new(relative)
        .components()
        .any(|component| !matches!(component, Component::Normal(_)))
    {
        return Err("be.error.invalidPath".to_string());
    }
    let base = project_dir(paths, project_id)?
        .canonicalize()
        .map_err(|_| "be.error.invalidPath".to_string())?;
    let target = base
        .join(relative)
        .canonicalize()
        .map_err(|_| "be.error.invalidPath".to_string())?;
    if !target.starts_with(base) || !target.is_file() {
        return Err("be.error.invalidPath".to_string());
    }
    Ok(target)
}

fn formula_safe(value: String) -> String {
    if value
        .trim_start_matches('\'')
        .starts_with(['=', '+', '-', '@'])
    {
        format!("'{value}")
    } else {
        value
    }
}

pub fn teams_csv(teams: &[TeamDef]) -> Result<Vec<u8>, String> {
    let mut writer = csv::Writer::from_writer(Vec::new());
    writer
        .write_record([
            "id",
            "name",
            "shortName",
            "city",
            "country",
            "playStyle",
            "stadiumName",
            "primaryColor",
            "secondaryColor",
            "reputationMin",
            "reputationMax",
            "financeMin",
            "financeMax",
            "kitPattern",
            "logo",
        ])
        .map_err(|_| "be.error.csv.writeFailed".to_string())?;
    for team in teams {
        writer
            .write_record([
                formula_safe(team.id.clone()),
                formula_safe(team.name.clone()),
                formula_safe(team.short_name.clone()),
                formula_safe(team.city.clone()),
                formula_safe(team.country.clone()),
                formula_safe(team.play_style.clone()),
                formula_safe(team.stadium_name.clone()),
                formula_safe(team.colors.primary.clone()),
                formula_safe(team.colors.secondary.clone()),
                team.reputation_range
                    .map(|range| range[0].to_string())
                    .unwrap_or_default(),
                team.reputation_range
                    .map(|range| range[1].to_string())
                    .unwrap_or_default(),
                team.finance_range
                    .map(|range| range[0].to_string())
                    .unwrap_or_default(),
                team.finance_range
                    .map(|range| range[1].to_string())
                    .unwrap_or_default(),
                formula_safe(team.kit_pattern.clone().unwrap_or_default()),
                formula_safe(team.logo.clone().unwrap_or_default()),
            ])
            .map_err(|_| "be.error.csv.writeFailed".to_string())?;
    }
    writer
        .into_inner()
        .map_err(|_| "be.error.csv.writeFailed".to_string())
}

fn serde_token<T: Serialize>(value: &T) -> String {
    serde_json::to_value(value)
        .ok()
        .and_then(|json| json.as_str().map(str::to_string))
        .unwrap_or_default()
}

pub fn players_csv(players: &[PlayerDef]) -> Result<Vec<u8>, String> {
    let headers = [
        "id",
        "firstName",
        "lastName",
        "name",
        "club",
        "nationality",
        "position",
        "dateOfBirth",
        "age",
        "footedness",
        "youth",
        "photo",
        "overall",
        "pace",
        "stamina",
        "strength",
        "agility",
        "passing",
        "shooting",
        "tackling",
        "dribbling",
        "defending",
        "positioning",
        "vision",
        "decisions",
        "composure",
        "aggression",
        "teamwork",
        "leadership",
        "handling",
        "reflexes",
        "aerial",
    ];
    let mut writer = csv::Writer::from_writer(Vec::new());
    writer
        .write_record(headers)
        .map_err(|_| "be.error.csv.writeFailed".to_string())?;
    for player in players {
        let mut row = vec![
            player.id.clone(),
            player.first_name.clone(),
            player.last_name.clone(),
            player.name.clone(),
            player.club.clone(),
            player.nationality.clone(),
            serde_token(&player.position),
            player.date_of_birth.clone().unwrap_or_default(),
            player
                .age
                .map(|value| value.to_string())
                .unwrap_or_default(),
            player.footedness.clone().unwrap_or_default(),
            if player.youth {
                "true".to_string()
            } else {
                String::new()
            },
            player.photo.clone().unwrap_or_default(),
            player
                .overall
                .map(|value| value.to_string())
                .unwrap_or_default(),
        ];
        row.iter_mut()
            .take(12)
            .for_each(|value| *value = formula_safe(std::mem::take(value)));
        if let Some(attributes) = &player.attributes {
            row.extend(
                [
                    attributes.pace,
                    attributes.stamina,
                    attributes.strength,
                    attributes.agility,
                    attributes.passing,
                    attributes.shooting,
                    attributes.tackling,
                    attributes.dribbling,
                    attributes.defending,
                    attributes.positioning,
                    attributes.vision,
                    attributes.decisions,
                    attributes.composure,
                    attributes.aggression,
                    attributes.teamwork,
                    attributes.leadership,
                    attributes.handling,
                    attributes.reflexes,
                    attributes.aerial,
                ]
                .map(|value| value.to_string()),
            );
        } else {
            row.extend(std::iter::repeat_n(String::new(), 19));
        }
        writer
            .write_record(row)
            .map_err(|_| "be.error.csv.writeFailed".to_string())?;
    }
    writer
        .into_inner()
        .map_err(|_| "be.error.csv.writeFailed".to_string())
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn project_ids_cannot_escape_the_managed_directory() {
        for invalid in ["", "../escape", "a/b", "a\\b", "two words"] {
            assert_eq!(
                validate_project_id(invalid),
                Err("be.error.invalidPath".to_string())
            );
        }
        assert!(validate_project_id("sample_world-1").is_ok());
    }
}
