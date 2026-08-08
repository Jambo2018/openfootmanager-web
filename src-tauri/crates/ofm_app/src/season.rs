use log::info;
use ofm_core::season_awards::SeasonAwards;
use ofm_core::state::StateManager;

pub fn check_season_complete(state: &StateManager) -> Result<bool, String> {
    state
        .get_game(ofm_core::end_of_season::is_season_complete)
        .ok_or_else(|| "be.error.noActiveGameSession".to_string())
}

pub fn advance_to_next_season(state: &StateManager) -> Result<serde_json::Value, String> {
    info!("[app] advance_to_next_season");
    state
        .update_game(|game| {
            if !ofm_core::end_of_season::is_season_complete(game) {
                return Err("be.error.seasonNotComplete".to_string());
            }

            let summary = ofm_core::end_of_season::process_end_of_season(game);
            ofm_core::firing::check_manager_firing(game);

            if game.manager.team_id.is_none() {
                Ok(serde_json::json!({
                    "action": "fired",
                    "game": game,
                    "summary": summary,
                }))
            } else {
                Ok(serde_json::json!({
                    "game": game,
                    "summary": summary,
                }))
            }
        })
        .unwrap_or_else(|| Err("be.error.noActiveGameSession".to_string()))
}

pub fn get_season_awards(state: &StateManager) -> Result<SeasonAwards, String> {
    state
        .get_game(|game| {
            let user_team_id = game.manager.team_id.clone().unwrap_or_default();
            match ofm_core::end_of_season::user_division(game, &user_team_id) {
                Some(division) => {
                    ofm_core::season_awards::compute_division_season_awards(game, division)
                }
                None => ofm_core::season_awards::compute_season_awards(game),
            }
        })
        .ok_or_else(|| "be.error.noActiveGameSession".to_string())
}

#[cfg(test)]
mod tests {
    use super::{advance_to_next_season, check_season_complete, get_season_awards};
    use ofm_core::state::StateManager;

    #[test]
    fn season_operations_require_an_active_game() {
        let state = StateManager::new();

        assert_eq!(
            check_season_complete(&state).unwrap_err(),
            "be.error.noActiveGameSession"
        );
        assert_eq!(
            advance_to_next_season(&state).unwrap_err(),
            "be.error.noActiveGameSession"
        );
        assert_eq!(
            get_season_awards(&state).unwrap_err(),
            "be.error.noActiveGameSession"
        );
    }
}
