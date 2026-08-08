use domain::message::InboxMessage;
use ofm_core::slices::competitions::{CompetitionsQuery, CompetitionsView, query_competitions};
use ofm_core::slices::inbox::{MessagesQuery, query_messages};
use ofm_core::slices::news::{NewsFeed, NewsFeedQuery, query_news_feed};
use ofm_core::slices::players::{PlayersPage, PlayersPageQuery, query_page};
use ofm_core::slices::schedule::{ScheduleQuery, ScheduleSlice, query_schedule};
use ofm_core::slices::teams::{TeamsDirectory, TeamsDirectoryQuery, query_directory};
use ofm_core::state::StateManager;

const NO_ACTIVE_GAME: &str = "be.error.noActiveGameSession";

pub fn get_players_page(
    state: &StateManager,
    query: &PlayersPageQuery,
) -> Result<PlayersPage, String> {
    state
        .get_game(|game| query_page(game, query))
        .ok_or_else(|| NO_ACTIVE_GAME.to_string())
}

pub fn get_teams_directory(
    state: &StateManager,
    query: &TeamsDirectoryQuery,
) -> Result<TeamsDirectory, String> {
    state
        .get_game(|game| query_directory(game, query))
        .ok_or_else(|| NO_ACTIVE_GAME.to_string())
}

pub fn get_schedule(state: &StateManager, query: &ScheduleQuery) -> Result<ScheduleSlice, String> {
    state
        .get_game(|game| query_schedule(game, query))
        .flatten()
        .ok_or_else(|| NO_ACTIVE_GAME.to_string())
}

pub fn get_news_feed(state: &StateManager, query: &NewsFeedQuery) -> Result<NewsFeed, String> {
    state
        .get_game(|game| query_news_feed(game, query))
        .ok_or_else(|| NO_ACTIVE_GAME.to_string())
}

pub fn get_messages_page(
    state: &StateManager,
    query: &MessagesQuery,
) -> Result<Vec<InboxMessage>, String> {
    state
        .get_game(|game| query_messages(game, query))
        .ok_or_else(|| NO_ACTIVE_GAME.to_string())
}

pub fn get_competitions_view(
    state: &StateManager,
    query: &CompetitionsQuery,
) -> Result<CompetitionsView, String> {
    state
        .get_game(|game| query_competitions(game, query))
        .ok_or_else(|| NO_ACTIVE_GAME.to_string())
}

#[cfg(test)]
mod tests {
    use chrono::{TimeZone, Utc};
    use domain::manager::Manager;
    use domain::team::Team;
    use ofm_core::clock::GameClock;
    use ofm_core::game::Game;
    use ofm_core::slices::competitions::CompetitionsQuery;
    use ofm_core::slices::inbox::MessagesQuery;
    use ofm_core::slices::news::NewsFeedQuery;
    use ofm_core::slices::players::{PlayerSortKey, PlayerStatusFilter, PlayersPageQuery};
    use ofm_core::slices::teams::TeamsDirectoryQuery;
    use ofm_core::state::StateManager;

    use super::{
        get_competitions_view, get_messages_page, get_news_feed, get_players_page,
        get_teams_directory,
    };

    fn active_state() -> StateManager {
        let clock = GameClock::new(Utc.with_ymd_and_hms(2026, 8, 7, 12, 0, 0).unwrap());
        let manager = Manager::new(
            "manager-1".to_string(),
            "Test".to_string(),
            "Manager".to_string(),
            "1980-01-01".to_string(),
            "England".to_string(),
        );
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
    fn read_only_queries_project_the_shared_active_game() {
        let state = active_state();
        let players = get_players_page(
            &state,
            &PlayersPageQuery {
                search: None,
                position: None,
                team_id: None,
                status: PlayerStatusFilter::All,
                sort_key: PlayerSortKey::Name,
                sort_asc: true,
                page: 1,
                page_size: 25,
            },
        )
        .expect("players page");
        assert_eq!(players.total, 0);

        let teams = get_teams_directory(&state, &TeamsDirectoryQuery { search: None })
            .expect("teams directory");
        assert_eq!(
            teams
                .regions
                .iter()
                .map(|region| region.team_count)
                .sum::<usize>(),
            1
        );
        assert!(
            get_news_feed(&state, &NewsFeedQuery {})
                .expect("news feed")
                .articles
                .is_empty()
        );
        assert!(
            get_messages_page(&state, &MessagesQuery {})
                .expect("messages")
                .is_empty()
        );
        assert!(
            get_competitions_view(&state, &CompetitionsQuery {})
                .expect("competitions")
                .competitions
                .is_empty()
        );
    }

    #[test]
    fn read_only_queries_share_the_missing_session_error() {
        let state = StateManager::new();
        assert_eq!(
            get_news_feed(&state, &NewsFeedQuery {}).err().as_deref(),
            Some("be.error.noActiveGameSession")
        );
    }
}
