pub use ofm_app::sim_lab::{PlayStyleDto, SimBatchConfig, SimBatchResults, SingleMatchResult};

#[tauri::command]
pub fn run_sim_batch(config: SimBatchConfig) -> Result<SimBatchResults, String> {
    ofm_app::sim_lab::run_sim_batch(config)
}

#[tauri::command]
#[allow(clippy::too_many_arguments)]
pub fn run_single_seeded_match(
    seed: u64,
    home_style: PlayStyleDto,
    away_style: PlayStyleDto,
    home_formation: String,
    away_formation: String,
    home_rating: u8,
    away_rating: u8,
) -> Result<SingleMatchResult, String> {
    ofm_app::sim_lab::run_single_seeded_match(
        seed,
        home_style,
        away_style,
        home_formation,
        away_formation,
        home_rating,
        away_rating,
    )
}
