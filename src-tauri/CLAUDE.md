# Backend guidance — src-tauri/

Rust: eight workspace crates, a web server, a CLI, and a benchmark harness. This fork is
web-only; the Tauri desktop shell and the MCP server are not part of the build.

Read ../CLAUDE.md first for the project-wide rules, and ../docs/WEB_ARCHITECTURE.md for the
current topology.

---

## 1. Crate boundaries — the rule that matters most

~~~text
ofm_web (Axum routes, static files, uploads, health checks)
  |
ofm_app (transport-neutral use cases, AppContext)
  |
ofm_core (game logic, state, turn processing)
  /        \
engine      db        simulation | persistence
  |
domain                pure data types
~~~

- domain — structs and enums only. No game logic. Everything else may depend on it.
- engine — the match simulation. It does not depend on domain. It defines its own mirror types
  (PlayerData, TeamData, Position, PlayStyle) so it can be tested with synthetic data and evolved
  independently. ofm_core/turn/ performs the conversion, and it is the only place that conversion
  is allowed to live.
- ofm_core — game logic and StateManager. Depends on domain, engine, db.
- db — SQLite persistence. Depends on domain.
- ofm_app — transport-neutral application layer. Owns AppContext, AppPaths, SaveManager wiring,
  and use-case modules. ofm_web must call this layer rather than manipulating SQLite or game rules
  directly.
- ofm_web — Axum router and HTTP concerns only. Keep route handlers thin.

Adding domain = { path = "../domain" } to crates/engine/Cargo.toml to avoid duplication looks like
a cleanup and is actually the single most damaging change you can make to this codebase. If the
engine needs a new field, add it to the engine's own type and extend the bridge in
ofm_core/turn/.

The ofm-cli binary statically links ofm_core, which is why CLI package validation is guaranteed
to match in-game validation — same code, no duplicate validator.

---

## 2. Persistence: serde(default) is necessary but not sufficient

Old save files must keep loading. Two separate obligations:

a) Serde. Every new field on a serialized type gets #[serde(default)], or a
#[serde(default = "...")] function when zero/empty is the wrong default.

b) SQLite. The repositories in crates/db/src/repositories/ use positional SQL — column lists and
row.get(N) indices written out by hand. Serde defaults do nothing here: a field that is not in
the SQL is silently dropped on every save/load round trip.

Adding one field to Team means editing repositories/team_repo.rs in five places:

1. the INSERT OR REPLACE INTO teams (...) column list in save_team
2. its VALUES (?1, ..., ?N) placeholder run — the count must match
3. the params![...] list, in the same order
4. row_to_team's positional row.get(N)? mapping — every index after the insertion point shifts
5. the SELECT column lists in both load_all_teams and load_team (use COALESCE(col, default) for
   columns added by a migration, as the existing JSON columns do)

Plus a migration: add crates/db/src/sql/vNNN_<description>.sql, register it in
crates/db/src/migrations.rs, and bump MIGRATION_COUNT.

Then prove it: a save/load round-trip test asserting the new field survives. crates/db/ already
has these — extend the nearest one rather than starting fresh.

The same five-site pattern applies to player_repo.rs, staff_repo.rs, and the rest. Use
/add-domain-field, which walks the whole sequence.

---

## 3. State and locking

StateManager (crates/ofm_core/src/state.rs) holds the active game, stats, live match session,
and save id behind Mutex<Option<...>>. It is shared by every Axum request.

- To mutate, use update_game. It takes the lock once and hands you &mut Game, so the
  read-modify-write is atomic. A get_game -> mutate clone -> set_game sequence loses updates when
  concurrent requests overlap. There is regression history here (fix/lost-update-races).
- To read, use get_game with a closure that extracts and clones only what you need. Do not clone
  the whole Game to read one field.
- Never hold a lock across an .await. Do the locking work in a synchronous block, then await.
- Multi-step operations that must not interleave (advance-a-day, finish-a-live-match) belong
  inside a single update_game closure, not spread across several calls.

---

## 4. HTTP layer

- Routes live in crates/ofm_web/src/lib.rs. Handlers should deserialize the request, call one
  ofm_app use case, and map the result to JSON.
- Backend errors are translation keys (be.error.*), never English prose. Return them through
  ApiError so the frontend can resolve them.
- Browser file workflows use multipart uploads and controlled asset URLs. Never accept an
  arbitrary server path from the client; canonicalize and verify that the target stays under the
  configured data directory.
- Unknown /api/* paths must return 404, not the SPA shell.
- Keep /health/live and /health/ready working; they are used by the container health check.

---

## 5. Tests

~~~bash
cargo test --manifest-path Cargo.toml --workspace    # everything
cargo test -p ofm_core                               # one crate
cargo test -p ofm_web                                # HTTP contract tests
~~~

Conventions:

- Unit tests in a #[cfg(test)] module in the same file — the Rust norm and what CONTRIBUTING.md
  asks for.
- Cross-crate and end-to-end tests in crates/<crate>/tests/.
- Write the failing test first.
- Simulation changes: crates/sim-bench/ exists to check that balance changes do what you think
  across many matches. A tuning change without bench output is a guess.

---

## 6. Style

- cargo clippy --workspace --all-targets before every PR. Address warnings; don't #[allow] them
  without a comment saying why.
- cargo fmt your own files. A repo-wide format sweep is still pending; keep your diff to code you
  actually touched.
- User-facing text is a translation key, never English prose. The frontend resolves keys via
  src/utils/backendI18n.ts; scripts/audit-i18n.mjs scans src-tauri/ for literals that escaped.
  Adding a key means adding it to all 11 locale files — use /add-ui-string.
- Public API is a promise. Keep helpers private until a second caller exists.
- Large files get split into a mod.rs shell plus submodules. ofm_web/src/lib.rs is already past
  4,500 lines; split it by domain before adding another route group.
- Comments explain why. The time pin in Cargo.toml is the model: it names the breakage and the
  condition for removing the pin.
