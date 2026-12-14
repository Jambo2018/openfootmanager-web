# NOTICE

OpenFoot Manager Web is an independent, web-only fork of OpenFoot Manager.
It is not affiliated with or endorsed by the OpenFoot Manager project.

## Upstream

- Project: OpenFoot Manager
- Repository: https://github.com/openfootmanager/openfootmanager
- Desktop baseline: c88403754b4453a170e93ef8c5586fb537f11ed8 (2026-08-06)
- Imported snapshot: open-foot-manager-v1 @ fbe2e04 (2026-08-14)
- Upstream copyright: Copyright (C) 2020-2026 Pedrenrique G. Guimarães and contributors
- License: GNU General Public License v3.0 (see LICENSE.md)

## Changes in this fork

- Removed the Tauri desktop shell and the desktop IPC layer.
- Web-only runtime: Rust/Axum + React, delivered as a single container.
- Added Docker deployment, /data persistence, health checks and graceful shutdown.
- Renamed the project to OpenFoot Manager Web and replaced upstream branding assets.
- Reworked the frontend to call same-origin HTTP services.
- Web migration began 2026-08-07. Independent repository and product documentation dated 2026-12-14.
- On 2026-12-14 we reconstructed the Web lineage from two source copies. The first matches
  the desktop baseline after excluding local notes. The final August snapshot matches
  the December import. The original upstream commits retain their authors and IDs.
  Web commits use the maintainer’s current identity and new IDs. Empty import and
  documentation milestones preserve the chronology. The reconstructed August tip is 331ceb071.
- The product site includes original diagrams and screenshots from a generated career.
  Barlow Condensed is distributed with its SIL Open Font License in the site assets.

## Licensing

The upstream code remains copyright its original authors and is used under GPLv3.
New code and modifications in this fork are copyright Jambo2018 and licensed under GPLv3.
The combined work is distributed under GPLv3; see LICENSE.md.
