<div align="center">

![Openfoot logo](images/openfootlogo.svg)

[![Rust](https://shields.io/badge/-Rust-FF4500?style=flat&logo=rust)](https://www.rust-lang.org/)
[![Tauri](https://shields.io/badge/-Tauri-2E8B57?style=flat&logo=tauri)](https://tauri.app/)
[![React](https://shields.io/badge/-React_19-1434A4?style=flat&logo=react)](https://react.dev/)
[![Docker](https://shields.io/badge/-Docker-2496ED?style=flat&logo=docker)](https://www.docker.com/)

**一个足球经营模拟游戏**

[功能](#功能) • [截图](#截图) • [架构](#架构) • [原项目与改造](#原项目与改造) • [安装与开发](#安装与开发) • [文档](#文档)

</div>

---

**Openfoot Manager** 是一款足球经营游戏：你扮演主教练，挑选阵容、制定战术、谈判转会、应对董事会，并承担比赛结果。

本仓库基于上游项目 [openfootmanager/openfootmanager](https://github.com/openfootmanager/openfootmanager) 改造。原项目是一个 Tauri 桌面应用，本仓库将其迁移为**同源 Web 应用**，并以单个 Docker 容器交付。同一套 Rust 核心同时支持原生桌面运行（Tauri）和浏览器访问（Rust/Axum + React 静态资源打包进一个镜像），游戏逻辑、存档和数据格式在两种运行时下完全一致。

## 功能

- **实时与瞬时比赛模拟**--5 区域球场模型，逐分钟动作解析，22 种事件类型，18 项球员属性，20 种特质，战术指令、换人、体能消耗、点球大战，以及 AI 主帅决策。可以全程观看直播，也可以一步模拟整个比赛日。
- **完整球队管理**--阵型、比赛风格、阵容深度规划，以及详尽的球员数据库浏览。
- **训练系统**--6 个训练重点、3 档强度、3 种周训练计划，属性增长概率受年龄和教练组影响，附带状态恢复和体能预警。
- **教练组系统**--4 种角色、7 种执教专精，为训练和比赛准备提供加成。
- **转会与合同流程**--通过基于空缺的转会与执教职位市场买入、卖出、谈判球员及教练流动。
- **动态收件箱与新闻**--13 类收件箱消息（随机化、去重模板），外加 8 类新闻文章（赛报、联赛综述、积分榜、赛季前瞻、主帅任命等）。
- **联赛与赛程生成**--循环法生成双循环赛程，完整的积分榜追踪。
- **财务与董事会目标**--俱乐部预算，配合董事会警告、解雇流程与目标追踪。
- **本地持久化存档**--基于 SQLite，每个新增序列化字段都带 `#[serde(default)]`，保证旧存档在升级后仍可加载。
- **可模组化、数据驱动的世界**--以 `.ofm` 包形式编写俱乐部、球员、姓名、赛事，可堆叠、可分享。用应用内置的 Package Editor 或独立的 `ofm-cli` 校验。
- **面向 AI 智能体的 MCP 服务器**--内置 Model Context Protocol 服务器（89 个工具），让 AI 智能体游玩并对战。通过 `mcp` feature flag 开启。
- **无障碍优先与国际化优先**--完整的键盘路径和屏幕阅读器支持，所有用户可见字符串均翻译为 **11 种语言**（cs、de、en、es、fr、it、pt、pt-BR、ru、tr、zh-CN）。
- **双运行时**--原生桌面应用（Tauri）或自托管单容器 Web 应用（Docker）。

## 截图

点击任一图片查看完整尺寸。

<a href="images/screenshots/inbox.png"><img src="images/screenshots/inbox.png" alt="收件箱界面" width="220" /></a>
<a href="images/screenshots/news.png"><img src="images/screenshots/news.png" alt="新闻界面" width="220" /></a>
<a href="images/screenshots/manage_squad.png"><img src="images/screenshots/manage_squad.png" alt="阵容管理界面" width="220" /></a>

<a href="images/screenshots/matchlive.png"><img src="images/screenshots/matchlive.png" alt="比赛直播界面" width="220" /></a>
<a href="images/screenshots/training.png"><img src="images/screenshots/training.png" alt="训练界面" width="220" /></a>
<a href="images/screenshots/playertalk.png"><img src="images/screenshots/playertalk.png" alt="球员谈话界面" width="220" /></a>

<a href="images/screenshots/presstalk.png"><img src="images/screenshots/presstalk.png" alt="新闻发布会界面" width="220" /></a>

## 架构

OpenFoot Manager 是一个 Rust + React 单仓库。后端是包含 8 个 crate 的 Cargo workspace，依赖边界严格；前端是 React 19 + TypeScript + Tailwind v4。

| 层 | 技术 | 用途 |
|----|------|------|
| **桌面外壳** | Tauri v2 | 原生窗口、IPC、文件系统访问 |
| **Web 外壳** | Rust + Axum | 单进程 HTTP API + 静态资源服务器（Docker） |
| **后端** | Rust（8 个 crate） | 游戏逻辑、模拟、持久化、MCP |
| **前端** | React 19 + TypeScript | 界面渲染、用户交互 |
| **样式** | Tailwind CSS v4 | 实用优先 CSS，设计令牌位于 `@theme` |
| **前端状态** | Zustand | 轻量级游戏与设置状态库 |
| **国际化** | i18next + react-i18next | 11 种语言 |
| **持久化** | SQLite | 本地存档、新闻与元数据 |
| **包管理器** | pnpm | 前端依赖与脚本 |

### Crate 依赖关系

```
                 ┌──────────────────────────────┐
                 │  Tauri Commands / ofm_web    │  IPC / HTTP 边界
                 └───────────────┬──────────────┘
                                 │
                          ┌──────┴───────┐
                          │   ofm_app    │  传输无关应用层（桌面与 Web 共用）
                          └──────┬───────┘
                                 │
                          ┌──────┴───────┐
                          │   ofm_core   │  游戏逻辑、回合处理、状态、世界生成
                          └──┬───────┬───┘
                             │       │
                   ┌─────────┘       └─────────┐
              ┌────┴─────┐               ┌──────┴─────┐
              │  engine  │               │     db     │
              │          │               │            │
              └────┬─────┘               └────────────┘
                   │
              ┌────┴─────┐
              │  domain  │  纯数据类型（所有 crate 共享）
              └──────────┘
```

- **`domain`**--纯数据类型（player、team、staff、manager、league、message、news）。不含逻辑。
- **`engine`**--自包含的比赛模拟。**故意不**依赖 `domain`；它定义自己的镜像类型，以便独立测试和演进。
- **`ofm_core`**--游戏主循环：`Game` 状态、时钟、回合处理、训练、赛程、世界生成、直播比赛管理器、消息、新闻、工作邀约、解雇、AI 聘用、董事会目标。
- **`ofm_app`**--传输无关的应用层（世界/CSV 导出、球员肖像、版本检查、`AppContext`）。桌面适配器与 Axum 路由共用这一层，是本次改造新增的核心边界。
- **`db`**--SQLite 持久化：存档编排、`Game` 序列化、各 repository。
- **`ofm_web`**--Axum HTTP 服务器，提供 React 构建产物和 `/api/v1/*` 端点，将 SQLite 挂载到 `/data`。这是 Web/Docker 运行时。
- **`ofm-cli`**--独立二进制，用于内容包校验、查看与导出。静态链接 `ofm_core`，因此 CLI 校验结果与游戏内校验完全一致。
- **`sim-bench`**--比赛引擎的基准测试二进制。

不可违反的核心架构规则：**`engine` 永远不导入 `domain`。** `ofm_core/turn/` 是唯一的桥接层。详见 [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md) 的「Engine Isolation」一节。

## 原项目与改造

### 上游项目

上游 [openfootmanager/openfootmanager](https://github.com/openfootmanager/openfootmanager) 是一个 Tauri v2 桌面应用：React 负责界面，Rust 通过桌面 IPC 接收前端命令，SQLite 和本地文件保存在用户电脑上。改造前的调用链为：

```text
React 页面
  ↓
桌面 IPC invoke(command, params)
  ↓
Rust 桌面命令（参数接收 + 路径处理 + 业务编排 混合）
  ↓
StateManager / SaveManager / 游戏业务逻辑
  ↓
SQLite 与本地文件
```

这种模式适合安装在本机，但浏览器没有桌面 IPC，文件语义也不同（浏览器提供 `File` 对象而非服务器可读的本机绝对路径），且没有统一的监听端口、健康检查和持久化目录，不适合服务器部署。

### 改造目标

本次改造**不重写游戏逻辑**，只完成三项替换：

1. 将前端调用 Rust 的方式从桌面 IPC 换成同源 HTTP；
2. 将桌面文件读写换成浏览器上传、下载和受控资源访问；
3. 将桌面进程改造成一个同时提供 API 和静态页面的 Web 服务，并打包为 Docker 镜像。

保持不变的部分：React 页面与交互逻辑、Rust 领域模型与比赛引擎、SQLite 存档格式与旧存档兼容、世界数据库与 `.ofm` 内容包数据格式。

最终交付形态：

```text
一个 Docker 镜像
一个 ofm-web Rust 进程
一个 HTTP 服务端口
一个 /data 持久化目录
```

### 主要改造工作

**1. 抽离传输无关的应用层。** 新增 `ofm_app` crate，把原桌面命令中的状态访问、路径解析和业务编排抽出来。桌面适配器和 Axum 路由都调用这层，形成单一业务实现，避免 Web 路由直接操作 SQLite 或复制游戏规则，也避免桌面端和 Web 端行为分叉。

```text
桌面适配器 ─┐
             ├─-> ofm_app -> ofm_core / db / domain / engine
Axum 路由 ───┘
```

**2. 建立统一应用上下文。** 新增 `AppContext`，由 `Arc` 共享、`Mutex` 保护存档写入，统一管理 `StateManager`（活动游戏）、`SaveManager`（SQLite 存档与索引）和 `AppPaths`（将所有运行文件收敛到 `OFM_DATA_DIR`，容器生产环境固定为 `/data`）。

**3. 新增 Axum Web 服务。** 新增 `ofm_web` crate 与 `ofm-web` 可执行程序：从环境变量读取监听地址、端口和数据目录；初始化 `AppContext`；提供 `/health/live` 与 `/health/ready`；托管 React 静态资源并将页面路由回退到 `index.html`；对未知 `/api/*` 明确返回 404（不误返回 HTML）；接收 SIGTERM/Ctrl+C 优雅停止。生产环境由同一个 Rust 进程提供页面和 API，前端只用相对路径（`fetch("/api/v1/saves")`），无需单独部署前端服务器，也无需跨域配置。

**4. 按业务闭环迁移前端调用。** 前端新增统一 `httpClient`（处理 JSON、FormData 上传、204 空响应、结构化错误解析）和按业务域划分的 service（`saveService`、`matchService`、`transferService` 等），组件不再直接散落 `fetch` 或导入桌面 IPC API。迁移按可验收的纵向切片推进（列出存档 -> 加载 -> 获取活动游戏 -> 保存 -> 重启容器 -> 再次加载），稳定后再迁移世界目录、新游戏、阵容、时间推进、收件箱、训练、比赛、转会、合同、财务、赛季统计和编辑器等业务域。原 123 个桌面命令均有浏览器等价实现：121 个由同源 HTTP/文件响应接管，2 个设置命令由 `localStorage` 接管。

**5. 重做浏览器文件流程。** 桌面版「选择文件 -> 获取本机绝对路径 -> Rust 直接读取」改为「选择文件 -> 浏览器 `File` -> multipart 上传 -> Rust 校验并保存到 `/data`」。文件对话框、保存对话框、应用目录读取、编辑器资产、`.ofm` 打包分别替换为浏览器能力或受控 HTTP 端点；服务端只接受项目编号、实体编号和相对路径，并对目录逃逸做校验，不接受客户端提交任意服务器路径。

**6. 构建单容器 Docker 镜像。** Dockerfile 采用多阶段构建：Node 阶段用 `pnpm install --frozen-lockfile` + `pnpm run build` 产出 React `dist`；Rust 阶段用 `cargo build --locked --release -p ofm_web` 产出 `ofm-web`；运行阶段只保留二进制、`/app/public` 静态资源和 `/data`，不包含 Node.js、Rust 编译器、源码或桌面运行时。运行安全：固定 UID/GID `10001:10001`、只读根文件系统、`/tmp` 用 tmpfs、移除 Linux capabilities、启用 `no-new-privileges`、业务数据只通过 `/data` 持久化、端口默认绑定 `127.0.0.1` 由反向代理提供公网入口。

**7. 前端工具链与部署自动化。** 前端依赖从 npm 迁移到 pnpm（`pnpm@11`、`pnpm install --frozen-lockfile`）；新增 `scripts/build-docker-artifact.sh` 生成离线部署包（含镜像 tar、SHA-256 校验、`compose.yaml`、`.env.example`、部署手册），`scripts/deploy-docker-artifact.sh` 支持基于 SSH 的本地构建 -> 上传 -> 架构检查 -> 校验 -> 导入 -> 容器重建 -> 就绪检查的一键部署与 `--dry-run` 预览。

### 改造前后对比

| 维度 | 改造前 | 改造后 |
|------|--------|--------|
| 运行入口 | 桌面窗口 | 浏览器访问 HTTP |
| 前端调用 | Tauri IPC `invoke()` | 同源 REST 风格 API `/api/v1/*` |
| 业务位置 | 桌面命令与核心代码混合 | `ofm_app` 统一编排，桌面与 Web 复用 |
| 文件输入 | 本机绝对路径 | 浏览器上传内容（multipart） |
| 页面服务 | 桌面 WebView | `ofm-web` 托管静态文件 |
| 数据目录 | 操作系统应用目录 | `/data` 持久化挂载 |
| 部署方式 | 安装桌面程序 | Docker 镜像和单服务容器 |
| 公网入口 | 无固定 Web 入口 | 反向代理对外，后端端口本机绑定 |
| 状态边界 | 单个桌面进程 | 单个 Web 进程共享 `AppContext` |
| 前端工具 | npm | pnpm |

### 改造后整体调用链

```text
浏览器
  ↓ 同源 HTTP
ofm-web（唯一业务进程）
  ├─ 静态文件服务 + 前端路由回退
  ├─ Axum 路由 /api/v1/*
  └─ AppContext
      ├─ ofm_app
      ├─ ofm_core
      ├─ domain
      ├─ engine
      └─ db
          ↓
        /data
        ├─ saves
        ├─ databases
        ├─ packages
        ├─ editor-projects
        ├─ exports
        ├─ uploads
        └─ settings
```

### 验证结果

- 前端 180 个测试文件、1267 项测试通过；
- `ofm_app` 42 项测试通过，`ofm_web` 30 项测试通过，Rust workspace 全量测试通过；
- Clippy `workspace --all-targets -D warnings` 零警告；
- Docker 镜像 `openfootmanager-web:0.3.0` 构建成功，容器以非 root 用户启动；
- `/health/live` 与 `/health/ready` 可用，React 页面和 API 使用同一端口；
- 存档在容器重启后可重新加载，停机备份可恢复到全新数据卷。

### 运行边界

当前版本是**单活动会话**：`AppContext` 在进程内只有一个活动游戏，多个访问者共享它，不是多租户系统；不应让多个实例同时写同一个 `/data`，也不支持在负载均衡后无状态横向扩容。应用没有内置账号系统，公网使用前必须在入口层配置 HTTPS 和访问保护。比赛更新采用请求/响应（浏览器按步推进、可由快照接口恢复界面），当前没有单独的长连接事件通道。

> 完整复盘见 [`docs/RUST_WEB_MIGRATION_IMPLEMENTATION_GUIDE.md`](docs/RUST_WEB_MIGRATION_IMPLEMENTATION_GUIDE.md)，迁移完成状态见 [`docs/RUST_WEB_MIGRATION_STATUS.md`](docs/RUST_WEB_MIGRATION_STATUS.md)，123 个命令的逐项对照见 [`docs/RUST_WEB_COMMAND_MIGRATION_MATRIX.md`](docs/RUST_WEB_COMMAND_MIGRATION_MATRIX.md)。

## 安装与开发

### 前置条件

- **Rust**（通过 `rustup`）
- **Node.js** 20+ 和 **pnpm**（`corepack enable`）
- 目标操作系统的 Tauri 系统依赖--见 [Tauri Prerequisites Guide](https://v2.tauri.app/start/prerequisites/)
- **Docker**（仅 Web/容器运行时需要）

### 桌面应用（Tauri）

```bash
git clone https://github.com/openfootmanager/openfootmanager.git
cd openfootmanager
pnpm install --frozen-lockfile
pnpm run tauri dev
```

### Web / Docker（单容器）

构建并运行自托管 Web 镜像--React 静态资源和 Rust/Axum API 打包进同一容器，SQLite 持久化到 `/data`：

```bash
docker compose build --pull
docker compose up -d
curl --fail http://127.0.0.1:8080/health/ready
```

复制 `.env.example` 为 `.env`，设置 `OFM_IMAGE`、`OFM_DATA_PATH` 和 `OFM_HTTP_PORT`。离线部署包、基于 SSH 的部署、备份与回滚流程详见 [`docs/WEB_DOCKER_DEPLOYMENT.md`](docs/WEB_DOCKER_DEPLOYMENT.md)。

一键部署到远程服务器（本地构建 -> 上传 -> 校验 -> 导入 -> 重建 -> 就绪检查）：

```bash
OFM_DEPLOY_HOST=服务器地址 pnpm run docker:deploy -- --dry-run   # 先预览
OFM_DEPLOY_HOST=服务器地址 pnpm run docker:deploy                 # 正式执行
```

### MCP 服务器（AI 智能体）

开启 `mcp` feature 编译，并启动一个无头智能体实例：

```bash
cd src-tauri
cargo build --features mcp

openfootmanager \
  --mcp-port 3001 \
  --mcp-mode competition \
  --mcp-auto-start "/path/to/world.json,team_id" \
  --no-gui \
  --manager-name "Agent Alpha"
```

智能体通过 MCP SSE 连接 `http://localhost:3001/mcp`。完整 CLI 参考、工具列表与 competition 模式限制见 [`docs/MCP_SERVER.md`](docs/MCP_SERVER.md)。

### 运行测试

```bash
# 前端
pnpm test

# 后端（在 src-tauri/ 下执行，或使用 --manifest-path）
cargo test --manifest-path src-tauri/Cargo.toml --workspace
cargo clippy --manifest-path src-tauri/Cargo.toml --workspace --all-targets
```

> **注意：** Tauri 命令的测试位于 `openfootmanager_lib` 这个 lib target 中。请使用 `cargo test --manifest-path src-tauri/Cargo.toml --lib`--`cargo test --bin` 匹配不到任何测试，因为 `[lib] name` 被故意加了后缀。

## 文档

| 文档 | 内容 |
|------|------|
| [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) | crate 依赖图、状态管理、Tauri 命令表、数据流 |
| [docs/GAME_SYSTEMS.md](docs/GAME_SYSTEMS.md) | 训练、教练组、特质、赛程、收件箱、新闻、财务、转会 |
| [docs/MATCH_SIMULATION.md](docs/MATCH_SIMULATION.md) | 比赛引擎：区域模型、动作解析、属性、直播比赛、AI |
| [docs/MCP_SERVER.md](docs/MCP_SERVER.md) | MCP 服务器：89 个工具、competition 模式、传输协议 |
| [docs/RUST_WEB_MIGRATION_IMPLEMENTATION_GUIDE.md](docs/RUST_WEB_MIGRATION_IMPLEMENTATION_GUIDE.md) | Web 改造工作复盘：背景、架构变化、困难与解决 |
| [docs/RUST_WEB_MIGRATION_STATUS.md](docs/RUST_WEB_MIGRATION_STATUS.md) | Web 迁移完成状态与验证结果 |
| [docs/RUST_WEB_COMMAND_MIGRATION_MATRIX.md](docs/RUST_WEB_COMMAND_MIGRATION_MATRIX.md) | 123 个桌面命令的 HTTP 等价项逐项对照 |
| [docs/WEB_DOCKER_DEPLOYMENT.md](docs/WEB_DOCKER_DEPLOYMENT.md) | Web 容器的构建、部署、备份与回滚 |
| [docs/SAVE_SYSTEM_DESIGN.md](docs/SAVE_SYSTEM_DESIGN.md) | 存档格式与持久化设计 |
| [docs/modding/](docs/modding/) | `.ofm` 内容包、CLI、Package Editor、实体 schema 参考 |
| [docs/DEFINITIONS.md](docs/DEFINITIONS.md) | 世界生成器的定义文件格式 |
