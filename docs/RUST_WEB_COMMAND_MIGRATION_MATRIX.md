> **Historical baseline.** The 123-command matrix refers to the pre-fork desktop command layer, which no longer exists in this web-only fork. Use [WEB_ARCHITECTURE.md](WEB_ARCHITECTURE.md) for the current API surface.

# Rust Web 命令迁移矩阵

**基线日期：** 2026-08-07
**权威来源：** `src-tauri/src/lib.rs` 中的 `tauri::generate_handler!`
**原命令总数：** 123
**迁移状态：** 已清零

## 统计

| 状态 | 数量 |
|---|---:|
| 同源 HTTP 或受控文件响应接管 | 121 |
| 浏览器本地替代 | 2 |
| 待迁移 | 0 |
| 合计 | 123 |

“接管”表示普通浏览器已有等价能力。原桌面入口可以继续作为兼容薄适配层存在，但 Docker 运行产物不使用它。

## 世界、内容包和新游戏

| 原命令 | 浏览器等价实现 |
|---|---|
| `list_world_databases` | `GET /api/v1/worlds` |
| `install_package` | `POST /api/v1/packages`，multipart 文件上传 |
| `list_installed_packages` | `GET /api/v1/packages` |
| `uninstall_package` | `DELETE /api/v1/packages/{id}` |
| `check_package_stack` | `POST /api/v1/packages/stack/check` |
| `get_nations` | `GET /api/v1/nations` |
| `start_new_game` | `POST /api/v1/games` |
| `validate_competition_definitions` | `POST /api/v1/worlds/competition-definitions/validate` |
| `validate_world_package` | `POST /api/v1/editor/projects/import` 后读取项目 `issues` |
| `inspect_world_package` | `GET /api/v1/editor/projects/{projectId}/inspect` |
| `export_world_database` | `GET /api/v1/session/world/export`，浏览器下载 |
| `write_temp_database` | `POST /api/v1/worlds/import`，服务器生成受控文件名 |
| `select_team` | `POST /api/v1/session/team` |

## 存档、会话和只读数据

| 原命令 | 浏览器等价实现 |
|---|---|
| `get_saves` | `GET /api/v1/saves` |
| `load_game` | `POST /api/v1/saves/{saveId}/load` |
| `get_active_game` | `GET /api/v1/session` |
| `get_players_page` | `POST /api/v1/players/query` |
| `get_teams_directory` | `POST /api/v1/teams/query` |
| `get_schedule` | `POST /api/v1/schedule/query` |
| `get_news_feed` | `GET /api/v1/news` |
| `get_messages_page` | `GET /api/v1/messages` |
| `get_competitions_view` | `GET /api/v1/competitions` |
| `get_session_state` | `GET /api/v1/session/summary` |
| `get_squad` | `GET /api/v1/teams/{teamId}/squad` |
| `get_staff` | `GET /api/v1/teams/{teamId}/staff` |
| `get_active_save_id` | `GET /api/v1/session/save-id` |
| `save_game` | `POST /api/v1/session/save` |
| `delete_save` | `POST /api/v1/saves/{saveId}/delete` |
| `exit_to_menu` | `POST /api/v1/session/exit` |
| `clear_all_saves` | `DELETE /api/v1/saves` |

## 时间、设施、财务与合同

| 原命令 | 浏览器等价实现 |
|---|---|
| `advance_time` | `POST /api/v1/session/advance/raw` |
| `advance_time_with_mode` | `POST /api/v1/session/advance` |
| `upgrade_facility` | `POST /api/v1/session/facilities/{facility}/upgrade` |
| `get_finance_snapshot` | `GET /api/v1/session/finance` 或 `GET /api/v1/teams/{teamId}/finance` |
| `request_board_support` | `POST /api/v1/session/finance/board-support` |
| `request_marketing_campaign` | `POST /api/v1/session/finance/marketing-campaign` |
| `request_sponsor_pitch` | `POST /api/v1/session/finance/sponsor-pitch` |
| `propose_renewal` | `POST /api/v1/players/{playerId}/contract/renewal` |
| `delegate_renewals` | `POST /api/v1/session/contracts/delegate` |
| `preview_renewal_financial_impact` | `POST /api/v1/players/{playerId}/contract/renewal/preview` |
| `offer_free_agent_contract` | `POST /api/v1/free-agents/{playerId}/contract` |
| `preview_free_agent_contract_impact` | `POST /api/v1/free-agents/{playerId}/contract/preview` |
| `set_contract_exit_intent` | `PUT /api/v1/players/{playerId}/contract/exit-intent` |
| `clear_contract_exit_intent` | `DELETE /api/v1/players/{playerId}/contract/exit-intent` |
| `preview_contract_termination` | `GET /api/v1/players/{playerId}/contract/termination` |
| `terminate_contract_now` | `POST /api/v1/players/{playerId}/contract/termination` |
| `skip_to_match_day` | `POST /api/v1/session/advance/to-match` |
| `advance_to_next_event` | `POST /api/v1/session/advance/to-event` |
| `advance_one_day` | `POST /api/v1/session/advance/day` |
| `check_blocking_actions` | `GET /api/v1/session/blockers` |

## 阵容、训练、战术、职员和收件箱

| 原命令 | 浏览器等价实现 |
|---|---|
| `set_formation` | `PATCH /api/v1/session/formation` |
| `set_starting_xi` | `PUT /api/v1/session/starting-xi` |
| `set_play_style` | `PATCH /api/v1/session/play-style` |
| `set_team_match_roles` | `PUT /api/v1/session/match-roles` |
| `set_training` | `PATCH /api/v1/session/training` |
| `set_training_schedule` | `PATCH /api/v1/session/training/schedule` |
| `set_training_groups` | `PUT /api/v1/session/training/groups` |
| `set_player_training_focus` | `PATCH /api/v1/players/{playerId}/training-focus` |
| `set_player_squad_role` | `PATCH /api/v1/players/{playerId}/squad-role` |
| `set_player_role` | `PATCH /api/v1/players/{playerId}/role` |
| `set_tactics_phase` | `PATCH /api/v1/session/tactics` |
| `assign_jersey_number` | `PATCH /api/v1/players/{playerId}/jersey-number` |
| `set_team_kit_pattern` | `PATCH /api/v1/session/kit-pattern` |
| `hire_staff` | `POST /api/v1/staff/{staffId}/hire` |
| `release_staff` | `DELETE /api/v1/staff/{staffId}` |
| `mark_message_read` | `PATCH /api/v1/messages/{messageId}/read` |
| `delete_message` | `DELETE /api/v1/messages/{messageId}` |
| `delete_messages` | `POST /api/v1/messages/delete` |
| `mark_all_messages_read` | `POST /api/v1/messages/read-all` |
| `clear_old_messages` | `POST /api/v1/messages/clear-old` |
| `auto_select_set_pieces` | `POST /api/v1/session/set-pieces/auto-select` |
| `resolve_message_action` | `POST /api/v1/messages/{messageId}/actions/{actionId}/resolve` |

## 转会、球探、赛季和统计

| 原命令 | 浏览器等价实现 |
|---|---|
| `toggle_transfer_list` | `PATCH /api/v1/players/{playerId}/transfer-list` |
| `toggle_loan_list` | `PATCH /api/v1/players/{playerId}/loan-list` |
| `make_transfer_bid` | `POST /api/v1/players/{playerId}/transfer-bids` |
| `make_loan_offer` | `POST /api/v1/players/{playerId}/loan-offers` |
| `exercise_loan_buy_option` | `POST /api/v1/players/{playerId}/loan-buy-option` |
| `preview_transfer_bid_financial_impact` | `POST /api/v1/players/{playerId}/transfer-bids/preview` |
| `respond_to_offer` | `POST /api/v1/players/{playerId}/transfer-offers/{offerId}/response` |
| `respond_to_loan_offer` | `POST /api/v1/players/{playerId}/loan-offers/{offerId}/response` |
| `counter_loan_offer` | `POST /api/v1/players/{playerId}/loan-offers/{offerId}/counter` |
| `counter_offer` | `POST /api/v1/players/{playerId}/transfer-offers/{offerId}/counter` |
| `send_scout` | `POST /api/v1/scouting/player-assignments` |
| `start_youth_scouting` | `POST /api/v1/scouting/youth-assignments` |
| `cancel_youth_scouting` | `DELETE /api/v1/scouting/youth-assignments/{assignmentId}` |
| `reassign_youth_scouting` | `PUT /api/v1/scouting/youth-assignments/{assignmentId}/scout` |
| `check_season_complete` | `GET /api/v1/session/season/complete` |
| `advance_to_next_season` | `POST /api/v1/session/season/advance` |
| `get_season_awards` | `GET /api/v1/session/season/awards` |
| `get_player_match_history` | `GET /api/v1/players/{playerId}/matches` |
| `get_player_stats_overview` | `GET /api/v1/players/{playerId}/stats` |
| `get_team_match_history` | `GET /api/v1/teams/{teamId}/matches` |
| `get_team_stats_overview` | `GET /api/v1/teams/{teamId}/stats` |

## 比赛交互和画像

| 原命令 | 浏览器等价实现 |
|---|---|
| `start_live_match` | `POST /api/v1/matches/live` |
| `step_live_match` | `POST /api/v1/matches/live/step` |
| `apply_match_command` | `POST /api/v1/matches/live/commands` |
| `get_match_snapshot` | `GET /api/v1/matches/live` |
| `finish_live_match` | `POST /api/v1/matches/live/finish` |
| `generate_player_portrait` | `POST /api/v1/portraits`，结果由画像 URL 返回 |
| `prewarm_player_portraits` | `POST /api/v1/portraits/prewarm` |
| `apply_team_talk` | `POST /api/v1/session/team-talk` |
| `submit_press_conference` | `POST /api/v1/session/press-conference` |

## 求职、档案、模拟与编辑器

| 原命令 | 浏览器等价实现 |
|---|---|
| `get_available_jobs` | `GET /api/v1/jobs` |
| `apply_for_job` | `POST /api/v1/jobs/{teamId}/applications` |
| `get_manager_profiles` | `GET /api/v1/manager-profiles` |
| `save_manager_profile` | `POST /api/v1/manager-profiles` |
| `update_manager_profile` | `PUT /api/v1/manager-profiles/{id}` |
| `delete_manager_profile` | `DELETE /api/v1/manager-profiles/{id}` |
| `touch_manager_profile` | `POST /api/v1/manager-profiles/{id}/touch` |
| `run_sim_batch` | `POST /api/v1/simulations/batch` |
| `run_single_seeded_match` | `POST /api/v1/simulations/single` |
| `create_package_project` | `POST /api/v1/editor/projects`，`packageType=package` |
| `create_world_project` | `POST /api/v1/editor/projects`，`packageType=database` |
| `read_package_project` | `GET /api/v1/editor/projects/{projectId}` |
| `save_package_project` | `PUT /api/v1/editor/projects/{projectId}` |
| `build_ofm` | `POST /api/v1/editor/projects/{projectId}/build`，浏览器下载 |
| `extract_ofm_for_editing` | `POST /api/v1/editor/projects/import`，multipart 文件上传 |
| `copy_package_asset` | `POST /api/v1/editor/projects/{projectId}/asset-uploads/{entityId}` |
| `export_teams_csv` | `POST /api/v1/editor/csv/teams`，浏览器下载 |
| `export_players_csv` | `POST /api/v1/editor/csv/players`，浏览器下载 |
| `read_file_as_data_url` | `GET /api/v1/editor/projects/{projectId}/assets/{assetPath}` |

## 浏览器本地替代

| 原命令 | 浏览器替代 |
|---|---|
| `get_settings` | 从当前浏览器的 `localStorage` 读取 `ofm-settings` |
| `save_settings` | 将 `ofm-settings` 写入当前浏览器的 `localStorage` |

## 完成证据

- 生产源码扫描没有桌面 API import 或 IPC 调用；
- 生产 Vite 构建没有桌面专用 chunk；
- 180 个前端测试文件、1267 项测试全部通过；
- `ofm_web` 的 30 项 HTTP/静态文件契约测试全部通过；
- Docker 镜像中的唯一业务进程是 `ofm-web`；
- 容器重启持久化及停机备份、全新卷恢复均已实际验证。
