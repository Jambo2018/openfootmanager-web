use ofm_core::game::Game;
use ofm_core::state::StateManager;

use crate::squad::{mutate_active_game, user_team_id, user_team_mut};

pub fn hire_staff(state: &StateManager, staff_id: &str) -> Result<Game, String> {
    log::info!("[cmd] hire_staff: staff_id={staff_id}");
    mutate_active_game(state, |game| {
        let team_id = user_team_id(game)?;
        let staff_wage = {
            let staff = game
                .staff
                .iter()
                .find(|staff| staff.id == staff_id)
                .ok_or("be.error.staffMemberNotFound".to_string())?;

            if staff.team_id.is_some() {
                return Err("be.error.staffMemberAlreadyEmployed".to_string());
            }
            staff.wage
        };

        user_team_mut(game)?.season_expenses += i64::from(staff_wage);
        game.staff
            .iter_mut()
            .find(|staff| staff.id == staff_id)
            .ok_or("be.error.staffMemberNotFound".to_string())?
            .team_id = Some(team_id);
        game.available_staff_market_last_activity_date =
            Some(game.clock.current_date.format("%Y-%m-%d").to_string());
        ofm_core::generator::process_available_staff_market(game);
        Ok(())
    })
}

pub fn release_staff(state: &StateManager, staff_id: &str) -> Result<Game, String> {
    log::info!("[cmd] release_staff: staff_id={staff_id}");
    mutate_active_game(state, |game| {
        let team_id = user_team_id(game)?;
        let staff_wage = {
            let staff = game
                .staff
                .iter()
                .find(|staff| staff.id == staff_id)
                .ok_or("be.error.staffMemberNotFound".to_string())?;

            if staff.team_id.as_deref() != Some(&team_id) {
                return Err("be.error.staffMemberNotInTeam".to_string());
            }
            staff.wage
        };

        let team = user_team_mut(game)?;
        team.season_expenses = team.season_expenses.saturating_sub(i64::from(staff_wage));
        game.staff
            .iter_mut()
            .find(|staff| staff.id == staff_id)
            .ok_or("be.error.staffMemberNotFound".to_string())?
            .team_id = None;
        Ok(())
    })
}
