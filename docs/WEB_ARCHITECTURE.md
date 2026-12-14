# Web Architecture

This document describes the **web-only** architecture of OpenFoot Manager Web. It replaces the
pre-fork Tauri desktop topology in ARCHITECTURE.md.

OpenFoot Manager Web is an independent fork of
[OpenFoot Manager](https://github.com/openfootmanager/openfootmanager). The upstream project is a
Tauri desktop application; this fork removes the desktop shell and ships the same game core as a
single self-hosted web container.

## Runtime topology

~~~text
Browser
  |  same-origin HTTP
  v
ofm-web (Axum)
  |-- serves the built React SPA from OFM_STATIC_DIR
  |-- serves /api/v1/* JSON endpoints
  |-- serves /health/live and /health/ready
  |-- falls back to index.html for SPA routes
  v
ofm_app (transport-neutral application layer)
  |-- AppContext: StateManager + SaveManager + AppPaths
  |-- use-case modules: new game, time, squad, match, transfers, editor, ...
  v
ofm_core / db / domain / engine
  v
OFM_DATA_DIR (default /data)
  |-- saves/
  |-- databases/
  |-- packages/
  |-- package-assets/
  |-- generated-player-portraits/
  |-- editor-projects/
  |-- exports/
  |-- uploads/
  |-- settings/
~~~

## Crates

| Crate | Responsibility |
|---|---|
| domain | Pure data types; no game logic |
| engine | Match simulation; deliberately independent of domain |
| ofm_core | Game loop, clock, turns, training, competitions, transfers, contracts, finances |
| db | SQLite persistence, repositories, migrations, legacy save migration |
| ofm_app | Transport-neutral use cases and AppContext |
| ofm_web | Axum router, static files, uploads/downloads, health checks, graceful shutdown |
| ofm-cli | Package authoring and validation CLI |
| sim-bench | Match engine benchmark binary |

The only allowed bridge between domain and engine is ofm_core/turn/. engine must never import
domain.

## Frontend

- React 19 + TypeScript + Vite + Tailwind v4.
- Routing: /, /about, /select-team, /dashboard, /match, /settings, /sim-lab, /world-editor.
- Dashboard tabs are rendered conditionally, not by routes: Home, Squad, Tactics, Training,
  Schedule, Finances, Transfers, TransferCentre, HallOfFame, Players, Managers, Teams,
  Tournaments, Staff, Scouting, Youth, Inbox, Manager, News.
- All backend calls go through src/services/*Service.ts and src/api/httpClient.ts. Components do
  not call fetch directly.
- Settings are stored in localStorage; game saves are server-side SQLite.
- Every user-facing string exists in 11 locales: cs, de, en, es, fr, it, pt, pt-BR, ru, tr,
  zh-CN.

## API surface

The Axum router registers 117 routes under /api/v1/* plus the SPA fallback and health checks.
The main groups are:

- session and saves: /session, /saves, /games
- time: /session/advance, /session/advance/day, /session/advance/to-match,
  /session/advance/to-event, /session/blockers
- squad and tactics: /session/formation, /session/starting-xi, /session/tactics,
  /session/training, /session/match-roles, /session/set-pieces
- match: /matches/live, /matches/live/step, /matches/live/commands, /matches/live/finish
- transfers and contracts: /players/{id}/transfer-bids, /loan-offers, /contract/renewal,
  /free-agents/{id}/contract
- scouting and youth: /scouting/player-assignments, /scouting/youth-assignments
- competitions and world: /competitions, /nations, /schedule/query, /teams/query,
  /players/query
- content: /messages, /news
- editor and packages: /packages, /editor/projects, /editor/csv
- media: /portraits, /portraits/prewarm, /package-assets
- simulations: /simulations/batch, /simulations/single

Backend errors are returned as structured translation keys:

~~~json
{ "error": { "key": "be.error.noActiveGameSession", "params": {} } }
~~~

## Persistence

- SQLite database per save, managed by db::SaveManager.
- 19 tables, 42 migrations.
- Every new serialized field needs serde(default); fields that reach SQLite also need repository
  and migration changes. See src-tauri/CLAUDE.md.
- OFM_DATA_DIR is the only writable runtime directory. In Docker it is /data.

## Deployment

- One binary: ofm-web.
- One image: openfootmanager-web.
- One port: 8080.
- The container runs as UID/GID 10001:10001, with a read-only root filesystem, tmpfs /tmp,
  cap_drop ALL and no-new-privileges.
- docker compose publishes 127.0.0.1:8080 by default; put a reverse proxy with HTTPS and
  authentication in front for public access.

## Boundaries and known limitations

- Single active game per process; not multi-tenant.
- No built-in accounts or authorization.
- Single instance; do not share one /data volume between multiple writers.
- Match updates are request/response; there is no long-lived event channel.
- The frontend test suite is still being migrated from the legacy Tauri IPC mocks to HTTP mocks.
  The Rust suite passes; see README.md for the current status.
- The MCP server and desktop shell from some upstream snapshots are not part of this fork.

## Related documents

- README.md: product overview and quick start.
- NOTICE.md: upstream attribution and fork changes.
- GAME_SYSTEMS.md: training, staff, inbox, news, finances, transfers.
- MATCH_SIMULATION.md: engine internals.
- SAVE_SYSTEM_DESIGN.md: save format and persistence.
- WEB_DOCKER_DEPLOYMENT.md: build, deploy, backup and rollback.
