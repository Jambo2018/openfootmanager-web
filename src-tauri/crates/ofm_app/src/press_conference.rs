use rand::RngExt;
use serde::{Deserialize, Serialize};
use std::collections::HashMap;

use ofm_core::state::StateManager;

#[derive(Debug, Deserialize)]
pub struct PressConferenceAnswer {
    pub question_id: String,
    pub response_id: String,
    #[serde(rename = "response_tone")]
    pub _response_tone: String,
    pub response_text: String,
    #[serde(default)]
    pub response_text_key: String,
    #[serde(default)]
    pub response_text_params: HashMap<String, String>,
    pub question_text: String,
    #[serde(default)]
    pub player_id: String,
}

#[derive(Debug, Serialize)]
struct LocalizedPressQuote {
    #[serde(skip_serializing_if = "String::is_empty")]
    key: String,
    fallback: String,
    #[serde(default, skip_serializing_if = "HashMap::is_empty")]
    params: HashMap<String, String>,
}

#[allow(clippy::too_many_arguments)]
pub fn submit_press_conference(
    state: &StateManager,
    answers: Vec<PressConferenceAnswer>,
    home_team: String,
    away_team: String,
    home_score: u8,
    away_score: u8,
    user_team_name: String,
    user_team_id: String,
) -> Result<serde_json::Value, String> {
    state
        .update_game(|game| {
            let today = game.clock.current_date.format("%Y-%m-%d").to_string();
            let mut rng = rand::rng();
            let mut quotes = Vec::new();
            let mut localized_quotes = Vec::new();
            let mut morale_delta: i16 = 0;
            let mut mentioned_player_ids = Vec::new();

            for answer in &answers {
                let rid = answer.response_id.as_str();
                let text = answer.response_text.as_str();
                let qid = answer.question_id.as_str();
                let _ = &answer.question_text;

                if !text.is_empty() {
                    quotes.push(format!("\"{text}\""));
                    localized_quotes.push(LocalizedPressQuote {
                        key: answer.response_text_key.clone(),
                        fallback: text.to_string(),
                        params: answer.response_text_params.clone(),
                    });
                }
                if !answer.player_id.is_empty() {
                    mentioned_player_ids.push(answer.player_id.clone());
                }

                match rid {
                    "humble" | "fair" | "positive" | "focused" | "grateful" | "patience"
                    | "appreciate" | "understand" => morale_delta += rng.random_range(1..=3),
                    "confident" | "ambitious" | "shared" => morale_delta += rng.random_range(2..=5),
                    "defiant" | "frustrated" => morale_delta += rng.random_range(-2..=2),
                    "curt" | "evasive" => morale_delta += rng.random_range(-3..=0),
                    "accept" | "detailed" | "apologize" => morale_delta += rng.random_range(0..=2),
                    "deflect" => morale_delta += rng.random_range(-1..=1),
                    "praise" => morale_delta += rng.random_range(3..=6),
                    "demanding" => morale_delta += rng.random_range(-2..=3),
                    _ => {}
                }

                if qid == "player_focus" && !answer.player_id.is_empty() {
                    let player_delta: i16 = match rid {
                        "praise" => rng.random_range(4..=8),
                        "demanding" => rng.random_range(-3..=4),
                        "deflect" => rng.random_range(-2..=1),
                        _ => rng.random_range(0..=3),
                    };
                    if let Some(player) = game
                        .players
                        .iter_mut()
                        .find(|player| player.id == answer.player_id)
                    {
                        player.morale =
                            ((player.morale as i16) + player_delta).clamp(10, 100) as u8;
                    }
                }
            }

            morale_delta = morale_delta.clamp(-8, 8);
            if morale_delta != 0 {
                for player in &mut game.players {
                    if player.team_id.as_deref() == Some(&user_team_id) {
                        player.morale =
                            ((player.morale as i16) + morale_delta).clamp(10, 100) as u8;
                    }
                }
            }

            let result = format!("{home_team} {home_score} - {away_score} {away_team}");
            let headline_key = if quotes.is_empty() {
                "be.news.pressConference.headlinePostMatch"
            } else if rng.random::<bool>() {
                "be.news.pressConference.headlineManagerQuote"
            } else {
                "be.news.pressConference.headlinePressConf"
            };
            let body_key = if quotes.len() > 1 {
                "be.news.pressConference.bodyMultiple"
            } else if quotes.len() == 1 {
                "be.news.pressConference.bodySingle"
            } else {
                "be.news.pressConference.bodyNone"
            };

            let mut params = HashMap::new();
            params.insert("team".to_string(), user_team_name.clone());
            params.insert("result".to_string(), result);
            if !localized_quotes.is_empty() {
                if let Ok(serialized) = serde_json::to_string(&localized_quotes) {
                    params.insert("quotesData".to_string(), serialized);
                }
                params.insert("quote".to_string(), quotes[0].trim_matches('"').to_string());
            }

            let article = domain::news::NewsArticle::new(
                format!("press_conf_{today}"),
                String::new(),
                String::new(),
                String::new(),
                today,
                domain::news::NewsCategory::MatchReport,
            )
            .with_teams(vec![user_team_id])
            .with_players(mentioned_player_ids)
            .with_i18n(headline_key, body_key, "be.source.sportsDaily", params);
            game.news.push(article);

            serde_json::json!({ "game": game, "morale_delta": morale_delta })
        })
        .ok_or_else(|| "be.error.noActiveGameSession".to_string())
}
