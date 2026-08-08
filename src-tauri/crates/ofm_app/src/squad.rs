use chrono::Datelike;
use domain::player::{Player, Position};
use domain::team::{PlayerRole, Team};
use ofm_core::game::Game;
use ofm_core::slices::session::{SessionState, project_session};
use ofm_core::slices::squad::query_squad;
use ofm_core::slices::staff::{StaffSlice, query_staff};
use ofm_core::state::StateManager;
use std::collections::HashMap;

const NO_ACTIVE_GAME: &str = "be.error.noActiveGameSession";
const NO_TEAM_ASSIGNED: &str = "be.error.noTeamAssigned";
const TEAM_NOT_FOUND: &str = "be.error.teamNotFound";

pub fn get_session_state(state: &StateManager) -> Result<SessionState, String> {
    state
        .get_game(project_session)
        .ok_or_else(|| NO_ACTIVE_GAME.to_string())
}

pub fn get_squad(state: &StateManager, team_id: &str) -> Result<Vec<Player>, String> {
    state
        .get_game(|game| query_squad(game, team_id))
        .ok_or_else(|| NO_ACTIVE_GAME.to_string())
}

pub fn get_staff(state: &StateManager, team_id: &str) -> Result<StaffSlice, String> {
    state
        .get_game(|game| query_staff(game, team_id))
        .ok_or_else(|| NO_ACTIVE_GAME.to_string())
}

pub fn set_formation(state: &StateManager, formation: &str) -> Result<Game, String> {
    mutate_active_game(state, |game| {
        let team_id = user_team_id(game)?;
        user_team_mut(game)?.formation = formation.to_string();
        reconcile_player_roles(game, &team_id);
        Ok(())
    })
}

pub fn set_starting_xi(state: &StateManager, player_ids: Vec<String>) -> Result<Game, String> {
    mutate_active_game(state, |game| {
        let team_id = user_team_id(game)?;
        user_team_mut(game)?.starting_xi_ids = player_ids;
        reconcile_player_roles(game, &team_id);
        Ok(())
    })
}

pub fn set_training(state: &StateManager, focus: &str, intensity: &str) -> Result<Game, String> {
    mutate_active_game(state, |game| {
        let training_focus = match focus {
            "Physical" => domain::team::TrainingFocus::Physical,
            "Technical" => domain::team::TrainingFocus::Technical,
            "Tactical" => domain::team::TrainingFocus::Tactical,
            "Defending" => domain::team::TrainingFocus::Defending,
            "Attacking" => domain::team::TrainingFocus::Attacking,
            "Recovery" => domain::team::TrainingFocus::Recovery,
            _ => domain::team::TrainingFocus::Physical,
        };
        let training_intensity = match intensity {
            "Low" => domain::team::TrainingIntensity::Low,
            "Medium" => domain::team::TrainingIntensity::Medium,
            "High" => domain::team::TrainingIntensity::High,
            _ => domain::team::TrainingIntensity::Medium,
        };

        let team = user_team_mut(game)?;
        team.training_focus = training_focus;
        team.training_intensity = training_intensity;
        Ok(())
    })
}

pub fn set_training_schedule(state: &StateManager, schedule: &str) -> Result<Game, String> {
    mutate_active_game(state, |game| {
        let training_schedule = match schedule {
            "Intense" => domain::team::TrainingSchedule::Intense,
            "Balanced" => domain::team::TrainingSchedule::Balanced,
            "Light" => domain::team::TrainingSchedule::Light,
            _ => domain::team::TrainingSchedule::Balanced,
        };

        user_team_mut(game)?.training_schedule = training_schedule;
        Ok(())
    })
}

pub fn set_training_groups(
    state: &StateManager,
    groups: Vec<domain::team::TrainingGroup>,
) -> Result<Game, String> {
    mutate_active_game(state, |game| {
        user_team_mut(game)?.training_groups = groups;
        Ok(())
    })
}

pub fn set_player_training_focus(
    state: &StateManager,
    player_id: &str,
    focus: Option<&str>,
) -> Result<Game, String> {
    mutate_active_game(state, |game| {
        let team_id = user_team_id(game)?;
        let training_focus = focus.and_then(|value| match value {
            "Physical" => Some(domain::team::TrainingFocus::Physical),
            "Technical" => Some(domain::team::TrainingFocus::Technical),
            "Tactical" => Some(domain::team::TrainingFocus::Tactical),
            "Defending" => Some(domain::team::TrainingFocus::Defending),
            "Attacking" => Some(domain::team::TrainingFocus::Attacking),
            "Recovery" => Some(domain::team::TrainingFocus::Recovery),
            _ => None,
        });

        let player = game
            .players
            .iter_mut()
            .find(|player| {
                player.id == player_id && player.team_id.as_deref() == Some(team_id.as_str())
            })
            .ok_or_else(|| "be.error.playerNotFound".to_string())?;
        player.training_focus = training_focus;
        Ok(())
    })
}

pub fn set_play_style(state: &StateManager, play_style: &str) -> Result<Game, String> {
    mutate_active_game(state, |game| {
        let style = match play_style {
            "Attacking" => domain::team::PlayStyle::Attacking,
            "Defensive" => domain::team::PlayStyle::Defensive,
            "Possession" => domain::team::PlayStyle::Possession,
            "Counter" => domain::team::PlayStyle::Counter,
            "HighPress" => domain::team::PlayStyle::HighPress,
            _ => domain::team::PlayStyle::Balanced,
        };
        user_team_mut(game)?.play_style = style;
        Ok(())
    })
}

pub fn set_team_match_roles(
    state: &StateManager,
    match_roles: domain::team::MatchRoles,
) -> Result<Game, String> {
    mutate_active_game(state, |game| {
        user_team_mut(game)?.match_roles = match_roles;
        Ok(())
    })
}

fn parse_squad_role(squad_role: &str) -> Option<domain::player::SquadRole> {
    match squad_role {
        "Senior" => Some(domain::player::SquadRole::Senior),
        "Youth" => Some(domain::player::SquadRole::Youth),
        _ => None,
    }
}

fn player_age_on(current_date: chrono::NaiveDate, date_of_birth: &str) -> Option<i32> {
    let dob = chrono::NaiveDate::parse_from_str(date_of_birth, "%Y-%m-%d").ok()?;
    let mut age = current_date.year() - dob.year();
    if (current_date.month(), current_date.day()) < (dob.month(), dob.day()) {
        age -= 1;
    }
    Some(age)
}

pub fn set_player_squad_role(
    state: &StateManager,
    player_id: &str,
    squad_role: &str,
) -> Result<Game, String> {
    mutate_active_game(state, |game| {
        let team_id = user_team_id(game)?;
        let target_role =
            parse_squad_role(squad_role).ok_or_else(|| "be.error.invalidSquadRole".to_string())?;
        let current_date = game.clock.current_date.date_naive();
        let player_index = game
            .players
            .iter()
            .position(|player| player.id == player_id)
            .ok_or_else(|| "be.error.playerNotFound".to_string())?;

        if game.players[player_index].team_id.as_deref() != Some(team_id.as_str()) {
            return Err("be.error.playerNotInSquad".to_string());
        }
        if matches!(target_role, domain::player::SquadRole::Youth) {
            let age = player_age_on(current_date, &game.players[player_index].date_of_birth)
                .ok_or_else(|| "be.error.invalidDateOfBirth".to_string())?;
            if age > 21 {
                return Err("be.error.youthAcademyOverage".to_string());
            }
            user_team_mut(game)?
                .starting_xi_ids
                .retain(|id| id != player_id);
        }
        game.players[player_index].squad_role = target_role;
        Ok(())
    })
}

pub fn auto_select_set_pieces(
    state: &StateManager,
    player_ids: &[String],
) -> Result<serde_json::Value, String> {
    state
        .get_game(|game| {
            let (captain, penalty, free_kick, corner) =
                ofm_core::live_match_manager::auto_select_set_pieces(game, player_ids);
            serde_json::json!({
                "captain": captain,
                "penalty_taker": penalty,
                "free_kick_taker": free_kick,
                "corner_taker": corner,
            })
        })
        .ok_or_else(|| NO_ACTIVE_GAME.to_string())
}

pub fn assign_jersey_number(
    state: &StateManager,
    player_id: &str,
    jersey_number: Option<u8>,
) -> Result<Game, String> {
    mutate_active_game(state, |game| {
        let team_id = user_team_id(game)?;
        if let Some(number) = jersey_number {
            if !(1..=99).contains(&number) {
                return Err("be.error.jerseyNumberOutOfRange".to_string());
            }
            let conflict = game.players.iter().any(|player| {
                player.id != player_id
                    && player.team_id.as_deref() == Some(team_id.as_str())
                    && player.jersey_number == Some(number)
            });
            if conflict {
                return Err("be.error.jerseyNumberTaken".to_string());
            }
        }

        let player = game
            .players
            .iter_mut()
            .find(|player| {
                player.id == player_id && player.team_id.as_deref() == Some(team_id.as_str())
            })
            .ok_or_else(|| "be.error.playerNotFound".to_string())?;
        player.jersey_number = jersey_number;
        Ok(())
    })
}

pub fn set_team_kit_pattern(
    state: &StateManager,
    kit_pattern: domain::team::KitPattern,
) -> Result<Game, String> {
    mutate_active_game(state, |game| {
        if game.season_context.phase != domain::season::SeasonPhase::Preseason {
            return Err("be.error.kitChangesLockedInSeason".to_string());
        }
        user_team_mut(game)?.kit_pattern = kit_pattern;
        Ok(())
    })
}

pub fn set_player_role(
    state: &StateManager,
    player_id: String,
    role: Option<String>,
) -> Result<Game, String> {
    mutate_active_game(state, |game| {
        let team_id = user_team_id(game)?;
        let natural_position = game
            .players
            .iter()
            .find(|player| player.id == player_id && player.team_id.as_deref() == Some(&team_id))
            .map(|player| player.natural_position.clone())
            .ok_or_else(|| "be.error.playerNotOnTeam".to_string())?;
        let team = user_team_mut(game)?;
        let validation_position = ofm_core::player_rating::deployed_position(team, &player_id)
            .unwrap_or(natural_position);

        match role {
            Some(value) => {
                let role = value
                    .parse::<domain::team::PlayerRole>()
                    .map_err(|_| "be.error.invalidPlayerRole".to_string())?;
                if !role_valid_for_position(&role, &validation_position) {
                    return Err("be.error.roleNotValidForPosition".to_string());
                }
                team.player_roles.insert(player_id, role);
            }
            None => {
                team.player_roles.remove(&player_id);
            }
        }
        Ok(())
    })
}

#[derive(Debug, Clone, Default, serde::Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct TacticsPhasePatch {
    pub build_up_style: Option<String>,
    pub width: Option<String>,
    pub tempo: Option<String>,
    pub defensive_line: Option<String>,
    pub pressing_intensity: Option<String>,
    pub defensive_shape: Option<String>,
    pub marking_style: Option<String>,
    pub counter_press_duration: Option<String>,
    pub break_speed: Option<String>,
}

pub fn set_tactics_phase(state: &StateManager, patch: TacticsPhasePatch) -> Result<Game, String> {
    use domain::team::*;

    mutate_active_game(state, |game| {
        let phase = &mut user_team_mut(game)?.tactics_phase;
        if let Some(value) = patch.build_up_style {
            phase.build_up_style = match value.as_str() {
                "Short" => BuildUpStyle::Short,
                "Long" => BuildUpStyle::Long,
                _ => BuildUpStyle::Mixed,
            };
        }
        if let Some(value) = patch.width {
            phase.width = match value.as_str() {
                "Narrow" => PitchWidth::Narrow,
                "Wide" => PitchWidth::Wide,
                _ => PitchWidth::Normal,
            };
        }
        if let Some(value) = patch.tempo {
            phase.tempo = match value.as_str() {
                "Patient" => Tempo::Patient,
                _ => Tempo::Direct,
            };
        }
        if let Some(value) = patch.defensive_line {
            phase.defensive_line = match value.as_str() {
                "VeryLow" => DefensiveLine::VeryLow,
                "Low" => DefensiveLine::Low,
                "High" => DefensiveLine::High,
                _ => DefensiveLine::Medium,
            };
        }
        if let Some(value) = patch.pressing_intensity {
            phase.pressing_intensity = match value.as_str() {
                "Passive" => PressingIntensity::Passive,
                "Aggressive" => PressingIntensity::Aggressive,
                _ => PressingIntensity::Medium,
            };
        }
        if let Some(value) = patch.defensive_shape {
            phase.defensive_shape = match value.as_str() {
                "Stretched" => DefensiveShape::Stretched,
                "Compact" => DefensiveShape::Compact,
                _ => DefensiveShape::Normal,
            };
        }
        if let Some(value) = patch.marking_style {
            phase.marking_style = match value.as_str() {
                "ManToMan" => MarkingStyle::ManToMan,
                "Mixed" => MarkingStyle::Mixed,
                _ => MarkingStyle::Zonal,
            };
        }
        if let Some(value) = patch.counter_press_duration {
            phase.counter_press_duration = match value.as_str() {
                "Short" => CounterPressDuration::Short,
                "Long" => CounterPressDuration::Long,
                _ => CounterPressDuration::None,
            };
        }
        if let Some(value) = patch.break_speed {
            phase.break_speed = match value.as_str() {
                "Slow" => BreakSpeed::Slow,
                "Fast" => BreakSpeed::Fast,
                _ => BreakSpeed::Medium,
            };
        }
        Ok(())
    })
}

pub fn user_team_id(game: &Game) -> Result<String, String> {
    game.manager
        .team_id
        .clone()
        .ok_or_else(|| NO_TEAM_ASSIGNED.to_string())
}

pub fn user_team_mut(game: &mut Game) -> Result<&mut Team, String> {
    let team_id = user_team_id(game)?;
    game.teams
        .iter_mut()
        .find(|team| team.id == team_id)
        .ok_or_else(|| TEAM_NOT_FOUND.to_string())
}

pub fn mutate_active_game<F>(state: &StateManager, mutate: F) -> Result<Game, String>
where
    F: FnOnce(&mut Game) -> Result<(), String>,
{
    state
        .update_game(|game| {
            mutate(game)?;
            Ok(game.clone())
        })
        .unwrap_or_else(|| Err(NO_ACTIVE_GAME.to_string()))
}

/// Remove player roles that no longer match the player's deployed slot or,
/// for substitutes, their natural position.
pub fn reconcile_player_roles(game: &mut Game, team_id: &str) {
    let natural_positions: HashMap<String, Position> = game
        .players
        .iter()
        .filter(|player| player.team_id.as_deref() == Some(team_id))
        .map(|player| (player.id.clone(), player.natural_position.clone()))
        .collect();

    let Some(team) = game.teams.iter_mut().find(|team| team.id == team_id) else {
        return;
    };
    if team.player_roles.is_empty() {
        return;
    }

    let slots = ofm_core::player_rating::formation_slots(&team.formation);
    let invalid: Vec<String> = team
        .player_roles
        .iter()
        .filter_map(|(player_id, role)| {
            let position = team
                .starting_xi_ids
                .iter()
                .position(|id| id == player_id)
                .and_then(|slot_index| slots.get(slot_index).cloned())
                .or_else(|| natural_positions.get(player_id).cloned())?;
            (!role_valid_for_position(role, &position)).then(|| player_id.clone())
        })
        .collect();

    for player_id in invalid {
        team.player_roles.remove(&player_id);
    }
}

pub fn role_valid_for_position(role: &PlayerRole, position: &Position) -> bool {
    use domain::player::Position as P;
    use domain::team::PlayerRole as R;

    match position {
        P::Goalkeeper => matches!(role, R::Standard | R::BallPlayingKeeper | R::SweeperKeeper),
        P::CenterBack => matches!(
            role,
            R::Standard | R::Stopper | R::CoverCB | R::BallPlayingCB
        ),
        P::RightBack | P::LeftBack | P::RightWingBack | P::LeftWingBack => matches!(
            role,
            R::Standard | R::AttackingFB | R::DefensiveFB | R::InvertedFB | R::WingBack
        ),
        P::DefensiveMidfielder => matches!(
            role,
            R::Standard | R::AnchorMan | R::BallWinner | R::DeepLyingPlaymaker
        ),
        P::CentralMidfielder => {
            matches!(role, R::Standard | R::BoxToBox | R::Carrilero | R::Mezzala)
        }
        P::AttackingMidfielder => {
            matches!(role, R::Standard | R::AdvancedPlaymaker | R::ShadowStriker)
        }
        P::RightMidfielder | P::LeftMidfielder | P::RightWinger | P::LeftWinger => matches!(
            role,
            R::Standard | R::WideForward | R::InsideForward | R::InvertedWinger
        ),
        P::Striker => matches!(
            role,
            R::Standard
                | R::Poacher
                | R::TargetMan
                | R::DeepLyingForward
                | R::False9
                | R::PressingForward
                | R::CompleteForward
        ),
        P::Defender => !matches!(
            role,
            R::BallPlayingKeeper
                | R::SweeperKeeper
                | R::AnchorMan
                | R::BallWinner
                | R::DeepLyingPlaymaker
                | R::BoxToBox
                | R::Carrilero
                | R::Mezzala
                | R::AdvancedPlaymaker
                | R::ShadowStriker
                | R::WideForward
                | R::InsideForward
                | R::InvertedWinger
                | R::Poacher
                | R::TargetMan
                | R::DeepLyingForward
                | R::False9
                | R::PressingForward
                | R::CompleteForward
        ),
        P::Midfielder => !matches!(
            role,
            R::BallPlayingKeeper
                | R::SweeperKeeper
                | R::Stopper
                | R::CoverCB
                | R::BallPlayingCB
                | R::AttackingFB
                | R::DefensiveFB
                | R::InvertedFB
                | R::WingBack
                | R::Poacher
                | R::TargetMan
                | R::DeepLyingForward
                | R::False9
                | R::PressingForward
                | R::CompleteForward
        ),
        P::Forward => !matches!(
            role,
            R::BallPlayingKeeper
                | R::SweeperKeeper
                | R::Stopper
                | R::CoverCB
                | R::BallPlayingCB
                | R::AttackingFB
                | R::DefensiveFB
                | R::InvertedFB
                | R::WingBack
                | R::AnchorMan
                | R::BallWinner
                | R::DeepLyingPlaymaker
                | R::BoxToBox
                | R::Carrilero
                | R::Mezzala
                | R::AdvancedPlaymaker
                | R::ShadowStriker
        ),
    }
}

#[cfg(test)]
mod tests {
    use chrono::{TimeZone, Utc};
    use domain::manager::Manager;
    use domain::team::Team;
    use ofm_core::clock::GameClock;
    use ofm_core::game::Game;
    use ofm_core::state::StateManager;

    use super::{
        TacticsPhasePatch, get_session_state, get_squad, get_staff, set_formation, set_play_style,
        set_starting_xi, set_tactics_phase, set_training, set_training_schedule,
    };

    fn active_state() -> StateManager {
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
        let state = StateManager::new();
        state.set_game(Game::new(
            clock,
            manager,
            vec![team],
            vec![],
            vec![],
            vec![],
        ));
        state
    }

    #[test]
    fn session_and_squad_queries_share_the_active_application_state() {
        let state = active_state();

        let session = get_session_state(&state).expect("session state");
        assert_eq!(session.manager.team_id.as_deref(), Some("team-1"));
        assert_eq!(
            session.team.as_ref().map(|team| team.id.as_str()),
            Some("team-1")
        );
        assert!(get_squad(&state, "team-1").expect("squad").is_empty());
        let staff = get_staff(&state, "team-1").expect("staff");
        assert!(staff.team_staff.is_empty());
        assert!(staff.available_staff.is_empty());
    }

    #[test]
    fn formation_and_starting_xi_mutate_the_same_active_game() {
        let state = active_state();

        let formation = set_formation(&state, "4-3-3").expect("formation update");
        assert_eq!(formation.teams[0].formation, "4-3-3");

        let lineup = vec!["player-1".to_string(), "player-2".to_string()];
        let game = set_starting_xi(&state, lineup.clone()).expect("lineup update");
        assert_eq!(game.teams[0].starting_xi_ids, lineup);
    }

    #[test]
    fn training_configuration_mutates_the_same_active_game() {
        use domain::team::{TrainingFocus, TrainingIntensity, TrainingSchedule};

        let state = active_state();

        let game = set_training(&state, "Technical", "High").expect("training update");
        assert_eq!(game.teams[0].training_focus, TrainingFocus::Technical);
        assert_eq!(game.teams[0].training_intensity, TrainingIntensity::High);

        let game = set_training_schedule(&state, "Light").expect("schedule update");
        assert_eq!(game.teams[0].training_schedule, TrainingSchedule::Light);
    }

    #[test]
    fn tactical_configuration_mutates_the_same_active_game() {
        use domain::team::{BuildUpStyle, PlayStyle};

        let state = active_state();

        let game = set_play_style(&state, "HighPress").expect("play style update");
        assert_eq!(game.teams[0].play_style, PlayStyle::HighPress);

        let game = set_tactics_phase(
            &state,
            TacticsPhasePatch {
                build_up_style: Some("Short".to_string()),
                ..TacticsPhasePatch::default()
            },
        )
        .expect("tactics update");
        assert_eq!(
            game.teams[0].tactics_phase.build_up_style,
            BuildUpStyle::Short
        );
    }

    #[test]
    fn application_queries_report_a_missing_session_consistently() {
        let state = StateManager::new();

        assert_eq!(
            get_session_state(&state).err().as_deref(),
            Some("be.error.noActiveGameSession")
        );
        assert_eq!(
            get_squad(&state, "team-1").err().as_deref(),
            Some("be.error.noActiveGameSession")
        );
    }
}
