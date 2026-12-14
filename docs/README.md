# OpenFoot Manager — Documentation Index

This directory contains the technical documentation for OpenFoot Manager Web, an independent web-only fork of OpenFoot Manager. The fork ships a Rust/Axum API and React SPA in one Docker container; the Tauri desktop shell is not part of this build.

---

## Project direction

### [VISION.md](../VISION.md)

What Openfoot Manager is for, what it deliberately will not do, and where it is going. Covers the core pillars (open source, community-driven, offline-first, accessibility, internationalization, moddability, approachable depth), why this is explicitly not a Football Manager clone, the out-of-scope decisions (no multiplayer, no licensed data, no monetization), what 1.0 means as a quality bar, and the unscheduled long-horizon ambitions. Start here if you are proposing something new.

### [roadmap/ARCHIVE.md](roadmap/ARCHIVE.md)

Historical record of the shipped 0.1.x, 0.2.x and 0.3.0 releases, preserved verbatim from the roadmap issue before it was restructured into an index. Uses the old `-alpha`/`-beta` naming; see [CONTRIBUTING](../CONTRIBUTING.md) for the current odd/even scheme. The live roadmap is [issue #11](https://github.com/openfootmanager/openfootmanager/issues/11).

---

## Documents

### [GETTING_STARTED.md](GETTING_STARTED.md)

Player-facing gameplay guide. Walks through creating a new game (manager profile, world selection, team choice), navigating the Dashboard and its tabs, advancing time and match day options, setting up tactics (formations, play styles), the training system (focus, intensity, schedules), managing staff, the full match day experience (pre-match setup, live simulation controls, half-time, post-match, press conference), reading the league standings and news, and 10 practical tips for new managers.

### [WEB_ARCHITECTURE.md](WEB_ARCHITECTURE.md)

Current web-only architecture: runtime topology, 8-crate graph, frontend routes, 117 HTTP routes, /data persistence, Docker security posture, and known limitations. Start here for the current system.

### [ARCHITECTURE.md](ARCHITECTURE.md)

**Historical.** Pre-fork Tauri desktop architecture. See WEB_ARCHITECTURE.md for the current system. Covers the technology stack, crate dependency graph (`domain` → `engine` → `ofm_core` → Tauri), state management on both backend (Mutex-based) and frontend (Zustand stores), the full Tauri command interface (IPC), data flow diagrams for new-game and daily-turn processing, frontend routing and component architecture (Dashboard tabs, match day stages), and key architectural decisions such as engine isolation, backward-compatible serialization, and the `PlayerSnap` borrow-checker pattern.

### [FASTIFY_WEB_MIGRATION_ASSESSMENT.md](FASTIFY_WEB_MIGRATION_ASSESSMENT.md)

Risk and feasibility assessment for converting the current Tauri desktop application into a browser-based, frontend/backend-separated system with Fastify as the public API layer. Compares hybrid Rust/Fastify and full TypeScript rewrite options, defines the recommended target architecture, records the verified migration baseline, and provides environment, phased delivery, security, persistence, and release-gate requirements.

### [RUST_WEB_DOCKER_MIGRATION_PLAN.md](RUST_WEB_DOCKER_MIGRATION_PLAN.md)

Implementation plan for the selected single-container Web architecture: React static assets and a Rust/Axum API in one Docker image, with existing SQLite persistence mounted under `/data`. Defines scope, code boundaries, migration phases, testing gates, Docker delivery, deployment, and rollback.

### [RUST_WEB_MIGRATION_IMPLEMENTATION_GUIDE.md](RUST_WEB_MIGRATION_IMPLEMENTATION_GUIDE.md)

OpenFoot Manager Web 改造工作复盘。记录原项目地址、改造前后架构、本次完成的工作、迁移过程中的困难与解决方案、验证结果和当前边界。

### [RUST_WEB_MIGRATION_STATUS.md](RUST_WEB_MIGRATION_STATUS.md)

Authoritative completion report for the Rust Web migration, including the resulting architecture, verified capabilities, quality gates, Docker evidence, and remaining deployment-environment responsibilities.

### [RUST_WEB_COMMAND_MIGRATION_MATRIX.md](RUST_WEB_COMMAND_MIGRATION_MATRIX.md)

Exact inventory of all 123 registered desktop commands and their completed same-origin HTTP, controlled-file-response, or browser-local equivalents.

### [WEB_DOCKER_DEPLOYMENT.md](WEB_DOCKER_DEPLOYMENT.md)

Operational guide for building and running the single Docker image, including `/data` ownership, health checks, optional reverse proxy, backups, upgrades, and rollback.

### [MATCH_SIMULATION.md](MATCH_SIMULATION.md)

Deep dive into the match simulation engine (`engine` crate). Explains the 5-zone pitch model, minute-by-minute action resolution, shot/foul/card/penalty/injury mechanics, player attributes (18 total), trait bonuses across 7 contexts, composite team ratings, play style modifiers, home advantage, and tuneable `MatchConfig` parameters. Also documents the live match system (11 phases, tactical commands, stamina depletion, penalty shootout), AI manager decision logic, domain↔engine type conversion, and test coverage (69 tests).

### [GAME_SYSTEMS.md](GAME_SYSTEMS.md)

All gameplay systems beyond match simulation. Includes turn processing flow, the training system (6 focus areas, 3 intensity levels, 3 weekly schedules, probabilistic attribute gains with age/staff modifiers, condition recovery, fitness warnings), staff system (4 roles, coaching bonuses, 7 specializations), player traits (20 traits with attribute requirements), league and schedule generation (double round-robin circle method, standings), inbox messages (13 categories with randomized templates and deduplication), news articles (8 categories), world generation (player/staff/team creation from definition files or hardcoded fallbacks), finances, and the transfer market framework.

### [DEFINITIONS.md](DEFINITIONS.md)

Schema documentation for external definition files used by the world generator. Describes the JSON format for `default_names.json` (nationality-keyed name pools with ISO alpha-2 country codes) and `default_teams.json` (team templates with name, city, country, colors, play style, reputation and finance ranges). Includes a country codes reference table, the world database export format, and tips for creating custom definition files.

### [MCP_SERVER.md](MCP_SERVER.md)

**Historical.** The MCP server was removed with the Tauri desktop shell and is not part of this fork.

---

## Modding

Documentation for creating, distributing, and installing `.ofm` content packages.

### [modding/README.md](modding/README.md)

Concepts overview — what `.ofm` packages are, the entity model, file discovery rules, and when to use the CLI vs. the in-app Package Editor.

### [modding/QUICKSTART.md](modding/QUICKSTART.md)

End-to-end tutorial: scaffold a four-team league, validate it, build a `.ofm` file, and install it in-game. About 10 minutes.

### [modding/CLI_REFERENCE.md](modding/CLI_REFERENCE.md)

Complete `ofm-cli` command reference with every flag, example, and error code table.

### [modding/PACKAGE_EDITOR.md](modding/PACKAGE_EDITOR.md)

In-app Package Editor walkthrough — home view, all seven entity tabs (metadata, confederations, countries, teams, players, names, competitions), and the save/validate/build flow.

### [modding/SCHEMA_REFERENCE.md](modding/SCHEMA_REFERENCE.md)

Full field-by-field reference for all seven entity types: `world`, `team`, `player`, `confederation`, `country`, `competition`, `names`.

### [modding/INSTALLING_PACKAGES.md](modding/INSTALLING_PACKAGES.md)

How to install, manage, and remove `.ofm` packages, including directory paths for each OS.

### [modding/examples/mini-league/](modding/examples/mini-league/)

A fully working four-team example package. Valid, copy-paste starting point.

---

## Legacy

The `legacy/` directory contains earlier design documents from previous implementations:

- **`legacy/simulation.rst`** — Original simulation design with 15-zone transition matrices and detailed event chains. Kept for historical reference; the current engine uses a simplified 5-zone model documented in [MATCH_SIMULATION.md](MATCH_SIMULATION.md).
