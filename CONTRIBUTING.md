# CONTRIBUTING

> **Branch note.** This fork uses `master` as its integration and default branch.
> The upstream `develop` branch is retained unchanged as an archive; new pull requests
> should target `master`.

This repository is an independent, web-only fork of OpenFoot Manager. The upstream project is a Tauri desktop application; this fork ships the game as a single self-hosted web container. See NOTICE.md for attribution.

Use [Web issues](https://github.com/Jambo2018/openfootmanager-web/issues) for browser bugs,
deployment reports and feature proposals. Include reproduction steps, browser and version.
Use a synthetic save for examples. Keep personal settings and credentials private.

Read the [Web vision](VISION.md) before proposing a platform change. For product documentation,
update both READMEs and follow the [Pages checks](docs/product/README.md). For a fix that
also applies to the desktop version, isolate the shared logic and follow the upstream project's
contribution process separately.

## Submitting code

The most traditional way to contribute is to submit new code. **Openfoot Manager** is a GPLv3 licensed project, read the [LICENSE.md](LICENSE.md) before submitting your code.

Your code must be GPLv3 compliant, which means you understand that any code submitted here is original or also GPL-compliant, and must not depend on patents or copyrighted third-party content. Your code is subject to a free and open source license that will be available to the entire open source community.

Once you understand that concept, you're welcome to submit new code.

### Installing dependencies

This project uses **Rust** for the backend and **Node.js/pnpm** for the frontend.

1. Ensure you have [Rust](https://www.rust-lang.org/tools/install) installed.
2. Ensure you have [Node.js](https://nodejs.org/) (v24 with pnpm 11) installed.
3. Install Docker Desktop if you want to run the bundled Web service locally.

After cloning the repository, install the frontend dependencies:

```bash
pnpm install --frozen-lockfile
```

To run the Vite development server (start the Rust API separately, or use Docker):

```bash
pnpm run dev
```

### Understanding the code

The backend is split into multiple Rust crates:

- `domain`: Pure business logic and models.
- `engine`: Match simulation engine.
- `db`: Database access and persistence handling.
- `ofm_core`: Coordinates state, the game clock, and data flow.

The frontend is built with React, TypeScript, and TailwindCSS in the `src/` directory.

### Fork and Pull

We work with a [Fork & Pull](https://docs.github.com/en/github/collaborating-with-pull-requests/proposing-changes-to-your-work-with-pull-requests/about-pull-requests#fork--pull) method. Fork this repo, write your code in a feature branch (make sure it is up to date with the `master` branch), and open a **Pull Request** targeting `master`, describing your changes and referencing the **Issue** that inspired your code when applicable.

If you're working on a new feature that has no prior **Issue** related to it, please open an **Issue** describing the feature and then reference it in your new **Pull Request**.

### Code conventions

- **Rust**:
  - Run `cargo fmt` to format your Rust code.
  - Run `cargo clippy` to catch common mistakes and improve code quality. Address all warnings before submitting a PR.
  - Use descriptive variable names and leverage Rust's strong type system.
  - Write docstrings for public functions and complex logic.

- **Frontend (TypeScript/React)**:
  - Keep components modular.
  - Use TailwindCSS for styling instead of raw CSS where possible.
  - Ensure type safety across the application (avoid `any` types).

### Tests

Whenever you add a new feature (backend or frontend), include tests to ensure it behaves as expected.

Write unit tests in the same file as your code using the `#[cfg(test)]` module, as is standard in the Rust community.

Run all relevant tests before opening a Pull Request:

```bash
pnpm test
```

```bash
cd src-tauri
cargo test --workspace
```

If your change affects both layers, run both test suites.

### Web releases and upstream contributions

Web changes target [Jambo2018/openfootmanager-web](https://github.com/Jambo2018/openfootmanager-web)
on `master`. Check both the base repository and branch in the pull request form.
The version comes from `package.json`. A push to master deploys the static product site.
Docker builds and game releases are separate. When distributing a game image, identify the
exact source revision and provide its corresponding source, build scripts, license and notices.

The Web team owns browser, deployment, HTTP, save handling and integration reports.
Please [report them here](.github/SUPPORT.md). We investigate shared gameplay bugs first.
Only after reproducing a problem on an unmodified upstream build should a maintainer check
for existing upstream reports and offer a minimal, sanitized reproduction.

For a shared fix, start a clean branch from upstream's current development branch, isolate the
change and its regression test, and follow the [upstream contribution guide](https://github.com/openfootmanager/openfootmanager/blob/develop/CONTRIBUTING.md).
Disclose AI assistance. Keep the Web history and deployment changes out of that pull request.
Coordinate privately with the reporter before reusing their material. Nothing is forwarded automatically.

### Translations

OpenFoot Manager ships in **11 locales**. Any string a player can read must exist in all of them, not only English.

Two tests enforce this, and it is worth knowing precisely what each one catches, because between them they leave a gap:

- `src/i18n/localeCoverage.test.ts` — every locale file has every key `en.json` has, and no locale simply copies the English text. Add a key to `en.json` and stop, and CI fails here.
- `src/i18n/frontendKeyCoverage.test.ts` — every literal `t("…")` key used in `src/` exists in `en.json`, so a typo'd key fails too.

Neither catches English text hardcoded straight into a component, because it never becomes a key at all. `pnpm run audit:i18n` scans for those, but it is a heuristic reporter and **always exits 0** — read its output, don't rely on its exit code.

The locale list lives in `SUPPORTED_LANGUAGES` in `src/i18n/index.ts`, and the files are in `src/i18n/locales/`. On the Rust side, never emit English prose for the player: emit a translation key (like `be.error.noTeamAssigned`) and add that key to every locale file.

## Contributing with AI agents

AI coding agents are welcome here, and the repository is set up so they start with the project's actual conventions instead of guessing.

**Read these first** (your agent will pick them up automatically):

- [`CLAUDE.md`](CLAUDE.md) — commands, the project's six non-negotiable rules, and an index into `docs/`
- [`AGENTS.md`](AGENTS.md) — the same rules, for tools that don't read `CLAUDE.md`
- `src/CLAUDE.md` and `src-tauri/CLAUDE.md` — frontend and backend specifics, loaded when working in those trees

**Claude Code users** also get project skills and review agents in `.claude/`:

| Skill | Use it when |
|-------|-------------|
| `/add-ui-string` | Adding or changing any text a player can see |
| `/new-ui-surface` | Building a new component, panel, tab, or screen |
| `/add-domain-field` | Adding a field that must survive save/load |
| `/preflight` | Before opening a PR — the full local check sequence |

| Review agent | What it checks |
|--------------|----------------|
| `ofm-architecture-reviewer` | Crate boundaries, layering, save compatibility, SOLID |
| `i18n-auditor` | Untranslated strings, missing locales, translation quality |
| `ui-accessibility-reviewer` | Design tokens, theme parity, focus, keyboard, labelling |

**The bar is the same.** An AI-assisted PR is held to exactly the standards above: tests that would have failed before the change, all 11 locales, clean `cargo clippy`, and a description that explains *why*. "The agent wrote it" is not a review comment we can act on.

**A note on `.claude/settings.json`.** The shared settings pre-approve only read-only `git` inspection commands. Build and test commands are deliberately left prompting, even though approving them would be more convenient: `pnpm test`, `cargo test`, and `cargo clippy` all execute code from the working tree — test files, `vite.config.ts`, `build.rs`, proc macros. On a fork-and-pull project you will sometimes check out someone else's branch to review it, and a checked-in allowlist would run their code without asking you first. If you want those commands approved on your own machine, put them in `.claude/settings.local.json`, which is gitignored.

**Please disclose it.** The pull request template has a checkbox. This is a GPLv3 project, and knowing how a contribution was produced matters for licensing and for review. Read your own diff before you open the PR — you are the author, and you are vouching for it.
