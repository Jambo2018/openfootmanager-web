# OpenFoot Manager Web

OpenFoot Manager Web is an independent, web-only fork of
[OpenFoot Manager](https://github.com/openfootmanager/openfootmanager).

It is not the official OpenFoot Manager project and is not affiliated with or
endorsed by its maintainers. The upstream game is a Tauri desktop application; this
fork keeps the same Rust game core and React UI, removes the desktop shell, and ships
the game as a single self-hosted web container.

- Upstream: https://github.com/openfootmanager/openfootmanager
- This fork: https://github.com/Jambo2018/openfootmanager-web
- License: GPLv3 (see LICENSE.md)
- Attribution: see NOTICE.md

---

## What is included

- Match simulation -- 5-zone pitch model, minute-by-minute actions, 31 event
  types, 18 player attributes, 21 traits, 9 tactical dials, 6 play styles, live
  matches, extra time, penalty shootouts and AI managers.
- Squad and staff -- formations, starting XI, roles, set pieces, kit patterns,
  training focus/intensity/schedule, training groups, staff hiring and specialisations.
- Transfers and contracts -- transfer/loan listings, bids, counter-offers, loan
  buy options, free agents, renewals, exit intent, termination and wage policy.
- Scouting and youth -- senior scouting, youth scouting, search profiles and
  youth academy promotion.
- Competitions -- leagues, cups, group stages, national teams, World Cup,
  promotion/relegation, season awards and hall of fame.
- Club operations -- finances, sponsorship, facilities, board objectives,
  warnings, dismissal, job market and AI hiring.
- Content -- 15 inbox categories, 9 news categories, player talks, team talks
  and press conferences.
- Modding -- .ofm packages, package stacking, world editor, CSV export and the
  ofm-cli validation/build tool.
- 11 locales -- cs, de, en, es, fr, it, pt, pt-BR, ru, tr, zh-CN.
- Web delivery -- one ofm-web process serves the React SPA, /api/v1/* and
  SQLite-backed saves; /data is the only persistent directory.

## Architecture

~~~text
Browser
  |  same-origin HTTP
  v
ofm-web (Axum: static SPA + /api/v1/* + health checks)
  v
ofm_app (transport-neutral application layer, AppContext)
  v
ofm_core (game loop, turns, competitions, transfers, contracts, finances)
  |-- engine  (match simulation; deliberately independent of domain)
  |-- domain  (pure data types)
  `-- db      (SQLite persistence, 42 migrations)
~~~

The Rust workspace has 8 crates: domain, engine, ofm_core, db, ofm_app,
ofm_web, ofm-cli and sim-bench. engine never imports domain;
ofm_core/turn/ is the only bridge.

## Run it

### Docker (recommended)

~~~bash
cp .env.example .env
docker compose up -d --build
curl --fail http://127.0.0.1:8080/health/ready
~~~

The container runs as UID/GID 10001:10001, uses a read-only root filesystem,
drops all Linux capabilities and persists everything under /data.

### Local development

Requirements: Rust 1.97+, Node.js 20+ and pnpm 11.

~~~bash
pnpm install --frozen-lockfile
pnpm run build
cargo build --manifest-path src-tauri/Cargo.toml -p ofm_web
OFM_STATIC_DIR=dist OFM_DATA_DIR=./data cargo run --manifest-path src-tauri/Cargo.toml -p ofm_web
~~~

Open http://127.0.0.1:8080.

### Tests

~~~bash
pnpm test
cargo test --manifest-path src-tauri/Cargo.toml --workspace
cargo clippy --manifest-path src-tauri/Cargo.toml --workspace --all-targets -- -D warnings
~~~

The Rust suite currently passes (1,412 tests). The frontend suite is still being
migrated from the legacy Tauri IPC mocks to HTTP mocks; see docs/WEB_ARCHITECTURE.md.

## Configuration

| Variable | Default | Purpose |
|---|---|---|
| OFM_HOST | 0.0.0.0 in the container | Bind address |
| OFM_PORT | 8080 | Listen port |
| OFM_DATA_DIR | /data | Saves, packages, portraits, editor projects |
| OFM_STATIC_DIR | /app/public | Built React assets |

The OFM_ prefix is retained from upstream for compatibility; it is an internal
prefix, not a product name.

## Status and scope

This fork is web-only. It does not include the Tauri desktop shell, desktop file
dialogs, or the MCP server that existed in some upstream snapshots. Browser file
workflows use multipart upload, Blob downloads and controlled asset URLs instead of
local filesystem paths.

The server is a single-player, single-session application: one active game per
process, no built-in accounts and no multi-tenant isolation. Put HTTPS and an
authentication layer in front of it before exposing it to the internet.

## License and attribution

This project is licensed under the GNU General Public License v3.0. See
LICENSE.md and NOTICE.md.

Upstream copyright: Copyright (C) 2020-2026 Pedrenrique G. Guimarães and contributors.
Fork modifications: Copyright (C) 2026 Jambo2018.
