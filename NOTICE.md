# NOTICE

OpenFoot Manager Web is an independent, web-only fork of OpenFoot Manager.
It is not affiliated with or endorsed by the OpenFoot Manager project.

## Upstream

- Project: OpenFoot Manager
- Repository: https://github.com/openfootmanager/openfootmanager
- Imported snapshot: open-foot-manager-v1 @ fbe2e04 (2026-08-14)
- Upstream copyright: Copyright (C) 2020-2026 Pedrenrique G. Guimarães and contributors
- License: GNU General Public License v3.0 (see LICENSE.md)

## Changes in this fork

- Removed the Tauri desktop shell and the desktop IPC layer.
- Web-only runtime: Rust/Axum + React, delivered as a single container.
- Added Docker deployment, /data persistence, health checks and graceful shutdown.
- Renamed the project to OpenFoot Manager Web and replaced upstream branding assets.
- Reworked the frontend to call same-origin HTTP services.
- Fork date: 2026-12-14.

## Licensing

The upstream code remains copyright its original authors and is used under GPLv3.
New code and modifications in this fork are copyright Jambo2018 and licensed under GPLv3.
The combined work is distributed under GPLv3; see LICENSE.md.
