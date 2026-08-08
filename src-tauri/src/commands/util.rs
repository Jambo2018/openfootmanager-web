#[cfg(test)]
mod tests {
    use chrono::{TimeZone, Utc};
    use domain::manager::Manager;
    use domain::team::Team;
    use ofm_app::squad::{user_team_id, user_team_mut};
    use ofm_core::clock::GameClock;
    use ofm_core::game::Game;

    fn make_game(manager_team_id: Option<&str>, teams: Vec<Team>) -> Game {
        let clock = GameClock::new(Utc.with_ymd_and_hms(2026, 8, 1, 12, 0, 0).unwrap());
        let mut manager = Manager::new(
            "manager-1".to_string(),
            "Test".to_string(),
            "Manager".to_string(),
            "1980-01-01".to_string(),
            "England".to_string(),
        );

        if let Some(team_id) = manager_team_id {
            manager.hire(team_id.to_string());
        }

        Game::new(clock, manager, teams, vec![], vec![], vec![])
    }

    fn make_team(id: &str) -> Team {
        Team::new(
            id.to_string(),
            "User FC".to_string(),
            "USR".to_string(),
            "England".to_string(),
            "London".to_string(),
            "User Ground".to_string(),
            25_000,
        )
    }

    #[test]
    fn resolves_the_managed_club() {
        let mut game = make_game(Some("team-1"), vec![make_team("team-1")]);

        assert_eq!(user_team_id(&game).expect("id"), "team-1");
        assert_eq!(user_team_mut(&mut game).expect("team").id, "team-1");
    }

    #[test]
    fn reports_an_unemployed_manager() {
        let mut game = make_game(None, vec![make_team("team-1")]);

        assert_eq!(user_team_id(&game), Err("be.error.noTeamAssigned".into()));
        assert_eq!(
            user_team_mut(&mut game).err(),
            Some("be.error.noTeamAssigned".into())
        );
    }

    #[test]
    fn reports_a_team_id_that_matches_no_club() {
        let mut game = make_game(Some("team-1"), vec![make_team("team-other")]);

        // The id resolves, so only the lookup can tell these two apart.
        assert_eq!(user_team_id(&game).expect("id"), "team-1");
        assert_eq!(
            user_team_mut(&mut game).err(),
            Some("be.error.teamNotFound".into())
        );
    }
}
