# OpenFoot Manager Web

[English](README.md) · [简体中文](README.zh-CN.md) · [Product site](https://jambo2018.github.io/openfootmanager-web/) · [GPLv3](LICENSE.md)

![Your club. Your decisions. Anywhere.](docs/product/media/banner.svg)

Run a football club in your browser. Build a squad, set the press and decide how much of next season’s budget to spend on one more striker. Host the game yourself and keep your saves on your machine.

An unofficial Web edition of [OpenFoot Manager](https://github.com/openfootmanager/openfootmanager), maintained independently by Jambo2018. [Report Web issues here](https://github.com/Jambo2018/openfootmanager-web/issues/new/choose). Our team handles browser, deployment and save problems independently of the original maintainers.

## Inside the dugout

![London FC preparing a 4-4-2 in the tactics editor](docs/product/media/tactics.jpg)

**Monday, London FC.** Two forwards need service, but pushing both fullbacks up leaves space behind them. Check your players’ condition, choose a formation and decide which risks to take. Follow the match minute by minute or delegate it.

![Club dashboard and preseason checklist](docs/product/media/home.jpg)
![Squad selection and player condition](docs/product/media/squad.jpg)
![Team training schedule](docs/product/media/training.jpg)

**Across a season.** Scout a replacement, negotiate wages and train the squad. Results shape your board review and your next transfer window. Explore leagues, cups, promotion and relegation, or build a new world with the editor and .ofm packages.

![Scout, prepare, play and review the budget](docs/product/media/cycle.svg)

## Why Web?

![Host once, open a browser and resume a saved career](docs/product/media/web.svg)

- **Skip client installs.** Play from a browser across operating systems. Switch computers and load the same saved career from a reachable server.
- **Maintain one installation.** Manage updates and backups centrally with Docker. The server stores saves, while each browser keeps its own preferences.
- **Experiment with the simulation.** HTTP makes tools and external AI experiments easier to build. The game already simulates computer managers. External agents and enterprise simulation are research directions.
- **Develop independently.** We can evolve the browser experience and deployment model while preserving the football systems that made the original worth playing.

## Kick off locally

Install Docker with Compose and Git. On Linux, give the container user (UID 10001) write access to the data directory before starting.

```sh
git clone https://github.com/Jambo2018/openfootmanager-web.git
cd openfootmanager-web
mkdir -p data
# Linux
sudo chown 10001:10001 data
docker compose up -d --build
curl --fail http://127.0.0.1:8080/health/ready
```

Open [the local game](http://127.0.0.1:8080/), start a career and choose a club. The interface starts in Simplified Chinese. Choose 设置 → 语言 for English or another of the 11 supported languages.

**One active career per instance.** All connected browsers share the session. There are no built-in accounts. Compose binds to localhost. For remote play, use HTTPS and authentication at the proxy. Keep a single writer and back up the entire data directory with the service stopped. See the [deployment guide](docs/WEB_DOCKER_DEPLOYMENT.md) (Chinese).

## From desktop to browser

![Python origins, Rust desktop rewrite, Web migration and independent repository](docs/product/media/history.svg)

OpenFoot Manager began in 2020. The February 2026 rewrite brought Rust, React and Tauri together. Our Web work began in August from [the desktop baseline](https://github.com/openfootmanager/openfootmanager/commit/c88403754b4453a170e93ef8c5586fb537f11ed8). The independent repository followed in December. We reconstructed the Web history from matching snapshots, preserving upstream authorship. See [provenance](NOTICE.md).

**Why maintain a fork?** The [desktop vision at the fork point](https://github.com/openfootmanager/openfootmanager/blob/c88403754b4453a170e93ef8c5586fb537f11ed8/VISION.md) prioritised offline play. Merging this edition wholesale would remove its desktop shell, replace local commands with HTTP and move file access to the server. We respect that direction and maintain the browser adapters and tests ourselves to keep that work off the desktop team’s plate. Shared fixes to simulation or translations can still be proposed upstream.

## Under the hood

React sends decisions to an Axum service. Rust advances the world and resolves matches. Each save has its own SQLite database. Explore the [illustrated guide](docs/product/guide.md), [architecture](docs/WEB_ARCHITECTURE.md), [match engine](docs/MATCH_SIMULATION.md) and [game systems](docs/GAME_SYSTEMS.md).

For researchers, the [football model](docs/football-ontology/README.md) maps objects, decisions and events. The [enterprise simulation study](docs/ontology/README.md) explores applying those ideas beyond football. Both collections are in Chinese.

## Join the project

Read the [Web vision](VISION.md), [contribution guide](CONTRIBUTING.md) and [site publishing notes](docs/product/README.md). Submit Web changes against master. The develop branch preserves desktop history.

Thanks to Pedrenrique G. Guimarães and the OpenFoot Manager contributors (© 2020–2026). Web modifications © 2026 Jambo2018. Distributed under [GNU GPL v3.0](LICENSE.md). See [copyright and changes](NOTICE.md) and [source code](https://github.com/Jambo2018/openfootmanager-web).
