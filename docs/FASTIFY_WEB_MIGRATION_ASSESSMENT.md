# OpenFoot Manager 前后端分离 Web 化与 Fastify 后端评测报告

**评测日期：** 2026-08-07
**评测对象：** 当前工作区 `open-foot-manager-v1`
**评测范围：** 风险、可行性、目标架构、迁移路径、环境准备、验证门槛
**不在本次范围：** 实际迁移代码、部署上线、业务功能修改

## 1. 结论先行

项目可以转换为前后端分离的 Web 项目，但“后端采用 Fastify”必须先定义清楚。

建议结论是：**有条件通过（GO with conditions）**。推荐让 Fastify 成为浏览器唯一访问的 API 服务，负责身份认证、权限、HTTP/WebSocket 接口、文件上传下载、限流和可观测性；已有 Rust 继续负责比赛引擎、赛季推进、游戏规则和存档读写。这个方案能够复用当前约 11.5 万行 Rust 代码和完整的 Rust 回归测试，整体风险可控。

如果目标是“后端只能有 Fastify/TypeScript，Rust 必须全部删除”，那么这不是框架替换，而是一次完整业务重写。基于当前代码规模、123 个 Tauri 命令、SQLite 存档兼容和复杂比赛状态机，**不建议直接批准大爆炸式重写（NO-GO）**。只有在业务明确接受更长周期、功能冻结、双轨校验和旧存档兼容成本后，才应单独立项。

最重要的前置决定不是 Fastify 路由怎么写，而是以下三件事：

1. Fastify 是对外 API 层，还是唯一业务实现层；
2. Web 版是单用户自托管，还是公网多用户产品；
3. 是否必须兼容现有 `.db` 存档和 `.ofm` 世界包。

这三项没有定案前，不应开始批量改写 123 个命令。

### 本文术语说明

- **API：** 前后端之间约定的请求地址、参数、响应和错误格式。
- **LTS：** 长期支持版本，适合作为生产环境的稳定运行时基线。
- **JSON Schema：** 一份机器可读的接口数据结构说明，可用于校验请求和限制响应字段。
- **SSE：** 服务端向浏览器单向持续推送事件的 HTTP 机制，适合状态通知和断线续传。
- **WebSocket：** 浏览器与服务端保持双向长连接的协议，适合实时比赛指令。
- **N-API：** Node.js 加载 Rust 等原生代码的稳定接口。
- **Worker Thread：** Node.js 的工作线程，用于避免 CPU 密集任务阻塞主请求线程。
- **持久卷：** 容器重启后数据仍保留的磁盘空间。
- **对象存储：** 通过对象键保存文件的远程存储，适合世界包、图片和存档快照。
- **幂等：** 同一个请求因超时被重复提交时，业务结果仍只执行一次。
- **多实例：** 同一个后端同时运行多个进程或容器，用于分担请求和提高可用性。

## 2. 评测依据与当前基线

### 2.1 代码与依赖现状

| 项目 | 当前事实 | 对迁移的含义 |
|---|---|---|
| 前端 | React 19、TypeScript 6、Vite 8、Tailwind CSS 4 | UI 本身已经是 Web 技术，浏览器化可行性高 |
| 桌面桥接 | Tauri 2；45 个生产前端文件直接引入 `@tauri-apps` | 不能直接把 `dist` 部署到浏览器后就宣布完成 |
| 调用面 | Rust 注册 123 个 Tauri 命令；前端生产代码至少 133 次静态 `invoke`，涉及 106 个唯一命令 | 传输层替换范围大，需要统一客户端适配层和 API 契约 |
| Rust 后端 | 228 个 Rust 源文件，约 115,570 行 | 全量 TypeScript 重写风险很高 |
| 前端规模 | 488 个 `.ts/.tsx` 文件，约 104,767 行（含测试） | 页面可复用，但需要系统移除桌面 API 假设 |
| 状态模型 | `StateManager` 只有一个 `active_game`、一个 `active_save_id` 和一个 `live_match` | 当前是单进程、单活动用户模型，不具备 Web 多租户隔离 |
| 持久化 | 每个存档一个 SQLite `.db` 文件，另有全局 `save_index.json` | 单机可用，多实例部署和并发写入风险高 |
| 本地能力 | 文件选择/保存、任意路径导入导出、应用数据目录、Tauri asset protocol、窗口关闭和事件通知 | 必须替换为浏览器上传下载、受控资源 URL 和 SSE/WebSocket |
| 可复用接口 | Rust 命令中已有约 57 个公开 `_internal` 函数；MCP 功能已用 Axum 在本机提供有状态 HTTP 服务 | 说明业务层可以逐步从 Tauri 壳中拆出，不必先改写全部规则 |

数据来自当前工作区的 [`package.json`](../package.json)、[`src-tauri/Cargo.toml`](../src-tauri/Cargo.toml)、[`src-tauri/src/lib.rs`](../src-tauri/src/lib.rs)、[`StateManager`](../src-tauri/crates/ofm_core/src/state.rs) 和存档实现。

### 2.2 本次实际环境与基线验证

本机具备以下工具：

| 工具 | 当前版本 | 判断 |
|---|---:|---|
| Node.js 默认版本 | 26.0.0 | 当前仍是 Current，不应作为生产基线 |
| Node.js 已安装 LTS | 24.15.0 | 本次前端基线使用该版本验证 |
| npm | 11.12.1 | 可继续使用现有 `package-lock.json` |
| Rust / Cargo | 1.97.1 | 当前 Rust 工作区可构建、可测试 |
| SQLite CLI | 3.51.0 | 足以检查现有存档 |
| Docker / Compose | 29.4.2 / 5.1.3 | 可用于后续本地服务编排 |

已执行的准备和验证：

- 使用现有锁文件执行 `npm install`，恢复 210 个 Node 依赖包；没有引入 Fastify，也没有改动依赖清单。
- Node 24.15.0 下 `npm test`：163 个测试文件、1276 个测试全部通过。
- Node 24.15.0 下 `npm run build`：通过。
- `cargo test --manifest-path src-tauri/Cargo.toml --workspace`：全工作区通过。
- Node 26.0.0 下前端测试出现 1 个失败，并伴随大量 `localStorage` 实验性警告；切换 Node 24 后同一套测试全部通过。

因此，迁移前代码基线整体健康。环境风险主要是运行时版本未固定，而不是现有业务代码已经失效。

## 3. Fastify 与运行时选择

截至评测日，Fastify 官方最新文档对应 5.10.x。Fastify 5 要求 Node.js 20 以上，并推荐通过 JSON Schema 同时完成请求校验和响应序列化。Fastify 还提供 Type Provider，让 TypeScript 类型从路由 Schema 推导，适合建立前后端共享契约。

生产环境建议使用**最新安全补丁版本的 Node 24 LTS**，不要使用本机默认的 Node 26 Current。Node 官方明确建议生产应用使用 LTS 版本；Node 26 要到 2026 年 10 月才进入 LTS。

建议的后端基线：

- Node.js：24.x LTS，镜像和 CI 固定到具体补丁版本，并按安全发布升级；
- Fastify：5.x，锁定在 `package-lock.json`，不要使用无上限版本范围；
- TypeScript：保持严格模式，禁止 `any`；
- API 契约：完整 JSON Schema，配合官方 Type Provider；
- 测试：路由单测使用 `fastify.inject()`，跨进程链路使用集成测试；
- 日志：Fastify/Pino 结构化日志，每个请求生成可信的服务端 `requestId`；
- 关闭流程：停止接收新请求、等待在途请求、保存活动游戏、释放存档租约后退出；
- 代理：只信任明确的反向代理网段，不把任意 `X-Forwarded-*` 当作可信身份信息。

官方依据：

- [Fastify 当前参考文档（5.10.x）](https://fastify.dev/docs/latest/Reference/)
- [Fastify 5 迁移指南与 Node.js 最低版本](https://fastify.dev/docs/latest/Guides/Migration-Guide-V5/)
- [Fastify 请求校验与响应序列化](https://fastify.dev/docs/latest/Reference/Validation-and-Serialization/)
- [Fastify Type Provider](https://fastify.dev/docs/latest/Reference/Type-Providers/)
- [Fastify 测试指南](https://fastify.dev/docs/v5.7.x/Guides/Testing/)
- [Fastify 服务配置、可信代理与关闭流程](https://fastify.dev/docs/latest/Reference/Server/)
- [Node.js 版本状态](https://nodejs.org/en/about/previous-releases)

## 4. 架构方案比较

| 方案 | 描述 | 复用率 | 主要风险 | 结论 |
|---|---|---:|---|---|
| A. Fastify API + Rust 核心服务 | 浏览器只访问 Fastify；Fastify 调用拆离 Tauri 的 Rust 游戏服务 | 高 | 两个服务的契约、部署和状态协调 | **推荐** |
| B. Fastify + Rust 原生 Node 模块 | 使用 N-API 把 Rust 链接到 Fastify 进程 | 高 | 原生构建、进程崩溃边界、CPU 任务阻塞事件循环 | 只做技术验证，不作为首选 |
| C. 全量改写为 Fastify/TypeScript | 把 domain、engine、ofm_core、db 全部重写 | 低 | 规则偏差、随机模拟偏差、旧存档破坏、周期不可控 | **不建议直接立项** |
| D. Rust 直接提供 Web API | 把现有 Axum/MCP 能力扩展成完整 API | 最高 | 不满足“后端采用 Fastify”的强约束 | 若 Fastify 不是硬要求，这是最短路线 |

### 4.1 推荐目标架构

```text
Browser / React
      │ HTTPS；同源优先
      ▼
Fastify API
  ├─ 身份认证、用户与存档所有权
  ├─ JSON Schema、错误映射、限流
  ├─ 上传下载、资源 URL
  ├─ SSE / WebSocket、请求追踪
  └─ 存档会话路由、幂等键
      │ 内网 HTTP/gRPC；不对公网暴露
      ▼
Rust Game Core Service
  ├─ domain
  ├─ engine
  ├─ ofm_core
  ├─ 每个 saveId 独立的活动状态
  └─ db / SQLite 兼容层
      │
      ├─ PostgreSQL：用户、存档目录、权限、版本、审计
      ├─ 持久卷或对象存储：SQLite 存档快照、世界包、图片
      └─ Redis（需要多实例时）：短租约、幂等记录、事件扇出
```

这里的“Fastify 后端”是对浏览器负责的后端入口；比赛与存档规则仍由 Rust 执行。Fastify 不应通过任意文件路径或 shell 命令驱动 Rust，而应调用一组受版本控制的内部 API。

### 4.2 为什么不建议先做 N-API

比赛模拟和时间推进属于 CPU 密集、长状态操作。如果直接在 Fastify 主线程加载 Rust 原生模块，错误的调用方式会阻塞 Node.js 事件循环；原生模块崩溃还会带走整个 API 进程。除非技术验证证明所有重任务都能稳定运行在 Worker Thread，并解决多平台构建、内存所有权和优雅关闭，否则独立 Rust 进程的故障边界更清晰。

## 5. Web API 边界建议

### 5.1 不要机械复制 Tauri 命令

123 个 Tauri 命令不能简单变成 123 个无状态 HTTP 路由。每个改变游戏的请求都至少要绑定：

- `userId`：谁在操作；
- `saveId`：操作哪个存档；
- `stateVersion`：客户端基于哪个游戏版本发起操作；
- `idempotencyKey`：超时重试时不能重复扣款、重复推进日期或重复转会；
- `requestId`：跨 Fastify 和 Rust 定位一次请求；
- 所有权检查：用户是否有权读写该存档和资源。

建议按资源与动作分组，例如：

```text
GET  /api/v1/saves
POST /api/v1/saves
POST /api/v1/saves/:saveId/load
GET  /api/v1/saves/:saveId/session
GET  /api/v1/saves/:saveId/players
POST /api/v1/saves/:saveId/actions/advance-time
POST /api/v1/saves/:saveId/squad/formation
POST /api/v1/saves/:saveId/matches/:matchId/commands
GET  /api/v1/saves/:saveId/matches/:matchId/events
```

响应错误继续使用现有国际化错误键，不返回硬编码英文：

```json
{
  "error": {
    "code": "SAVE_VERSION_CONFLICT",
    "messageKey": "be.error.saveVersionConflict",
    "params": { "expected": "42", "actual": "43" },
    "requestId": "..."
  }
}
```

### 5.2 实时比赛与状态通知

当前 `game-state-changed` 是 Tauri 进程内事件。Web 版应改为：

- 普通状态变化优先使用 SSE，客户端断线后按事件序号续传；
- 双向比赛指令可以使用 WebSocket，但指令仍需认证、版本号和去重；
- 服务端为每场比赛维护递增 `eventSequence`；
- 重连先获取快照，再从最后确认序号补事件；
- 同一存档只允许一个写入者持有短租约，其他连接只读或显式接管。

### 5.3 文件、世界包和图片

桌面版把用户选择的本地绝对路径传给 Rust。Web 服务绝不能接受客户端提供的服务端文件路径。必须改为：

- 浏览器使用 `multipart/form-data` 上传；
- 服务端限制文件大小、压缩后大小、条目数量、MIME 和扩展名；
- `.ofm` 解包防止路径穿越、符号链接、压缩炸弹和覆盖已有文件；
- 导出通过流式下载或短期签名 URL；
- 图片通过受控资源路由或对象存储 URL 返回；
- 临时文件使用随机服务端名称，处理完成后清理；
- 所有资源键都带用户/存档范围，禁止跨用户猜测访问。

## 6. 风险矩阵

评分：概率和影响均为 1～5；风险分为低、中、高、严重。这里评估的是公网多用户 Web 目标；单用户自托管版本会降低认证和横向扩容风险，但不会消除浏览器适配和存档并发风险。

| 风险 | 概率 | 影响 | 等级 | 处理措施与验收门槛 |
|---|---:|---:|---|---|
| 把 Rust 全量重写为 TypeScript 后规则不一致 | 5 | 5 | 严重 | 默认保留 Rust；若必须重写，先建立固定随机种子和黄金存档的逐命令对照测试 |
| 单例 `StateManager` 导致用户间状态串线 | 5 | 5 | 严重 | 状态键改为 `userId/saveId`；并发双用户测试必须证明无数据互读、互写 |
| 同一存档并发写产生丢更新或重复推进 | 4 | 5 | 严重 | 每存档单写者租约、`stateVersion`、幂等键、事务保存；故障注入测试 |
| SQLite 文件和 `save_index.json` 无法支持多实例 | 5 | 4 | 严重 | 短期单实例持久卷；目录元数据进 PostgreSQL；中期引入存档所有者路由和分布式租约 |
| 没有认证/授权模型 | 5 | 5 | 严重 | 先做用户、会话、存档所有权，再开放任何写接口；所有路由默认拒绝 |
| Tauri 文件能力暴露成服务端路径读取 | 4 | 5 | 严重 | 只接受上传对象 ID；绝不接收服务端绝对路径；上传安全测试 |
| 比赛模拟阻塞 Fastify 事件循环 | 4 | 4 | 高 | Rust 独立服务或工作线程；定义超时、取消和队列上限；压测事件循环延迟 |
| 实时比赛断线后状态无法恢复 | 4 | 4 | 高 | 快照 + 单调事件序号 + 续传；断网、重复包、乱序包测试 |
| 前后端/Rust 三处类型漂移 | 4 | 4 | 高 | 以 Schema/OpenAPI 为契约源；CI 做契约兼容检查；禁止手工复制无验证类型 |
| 旧 SQLite 存档无法加载或静默丢字段 | 3 | 5 | 高 | 保留现有迁移和 round-trip 测试；上线前建立真实存档样本库和回滚方案 |
| 自动保存失败后内存状态与磁盘不一致 | 3 | 5 | 高 | 原子快照、保存版本、可恢复日志；杀进程测试和备份恢复演练 |
| 世界包/图片上传导致资源耗尽 | 4 | 4 | 高 | 请求体和解压上限、病毒/格式检查、隔离处理、限流和配额 |
| CORS、Cookie、CSRF、代理信任配置错误 | 3 | 5 | 高 | 公网尽量同源；Cookie 使用 `HttpOnly/Secure/SameSite`；显式代理网段；安全测试 |
| 浏览器替代窗口、对话框、应用目录功能不完整 | 5 | 3 | 高 | 建立桌面能力替代表；世界编辑器、导入导出单独做纵向验证 |
| Node 运行时漂移导致测试和生产行为不同 | 4 | 3 | 高 | 固定 Node 24 LTS；`.nvmrc`、`engines`、容器和 CI 使用同一版本 |
| 双服务部署和故障定位复杂度增加 | 3 | 3 | 中 | 统一请求 ID、结构化日志、指标、分布式追踪、健康/就绪探针 |
| GPLv3 与 AI 辅助来源披露被遗漏 | 2 | 4 | 中 | 保留许可证和贡献要求；发布流程增加合规检查。此项需由法务最终确认 |

## 7. 可行性评分

| 维度 | 评分 | 说明 |
|---|---:|---|
| React 前端在普通浏览器运行 | 4/5 | 技术底座合适；主要工作是移除 45 个文件中的 Tauri 假设 |
| Tauri IPC 改为 Fastify API | 3/5 | 接口面大，但服务层和部分 slice API 已存在 |
| 保留 Rust 核心并服务化 | 4/5 | crate 边界清楚、测试完整、已有 headless HTTP 先例；仍需去除 `AppHandle` 等 Tauri 依赖 |
| 现有存档用于单实例 Web | 3/5 | 持久卷加单写者可以过渡，但必须补用户目录和锁 |
| 现有存档用于多实例 Web | 2/5 | 当前 SQLite 文件模型不适合直接横向扩容 |
| 全量 TypeScript/Fastify 重写 | 1/5 | 技术上能做，工程性价比和正确性风险都很差 |
| 公网多用户生产就绪度 | 2/5 | 当前没有用户、授权、配额、审计、分布式状态和恢复机制 |

综合判断：

- **单用户或小规模、自托管 Web MVP：可行性高。**
- **Fastify 对外、Rust 核心、单实例起步：可行性中高，推荐。**
- **公网多用户、多实例：可行，但需要独立的状态与持久化改造阶段。**
- **纯 Fastify/TypeScript 全量重写：可行性低，不建议作为首期目标。**

## 8. 环境与仓库准备清单

本次只恢复了现有依赖和验证基线。以下是开始实施前还需要批准的仓库改造，不应在评测阶段顺手执行。

### 8.1 运行时固定

- 新增 `.nvmrc`，固定 Node 24 LTS；
- 在根 `package.json` 增加 `engines.node` 和 `engines.npm`；
- 保留 npm 和 `package-lock.json`，迁移中不要同时更换包管理器；
- 若保留 Rust，新增 `rust-toolchain.toml` 固定版本；
- CI 和 Docker 使用同一 Node/Rust 版本；
- 清理用户级 npm `always-auth` 废弃配置，避免后续 npm 主版本升级失败。

### 8.2 建议目录，但不要一开始移动全部源码

```text
apps/
  web/                 React 浏览器应用
  api/                 Fastify API
packages/
  contracts/           JSON Schema / OpenAPI / 生成类型
src-tauri/
  crates/
    domain/
    engine/
    ofm_core/
    db/
    core-service/      新增：脱离 Tauri 的内部服务入口
```

第一阶段先建立边界和适配器，再迁移目录。直接重排 20 万行代码会制造大量无业务价值的冲突。

### 8.3 Fastify 服务最小能力

- `/health/live`：进程存活；
- `/health/ready`：Rust 核心、数据库和存储可用；
- 配置校验：启动时发现缺失或非法环境变量立即失败；
- JSON Schema：每个请求和响应都声明 Schema；
- 统一错误格式和国际化键；
- 服务端请求 ID、结构化日志、敏感字段脱敏；
- 认证、存档所有权和默认拒绝策略；
- 请求体、上传、并发任务和队列长度上限；
- 优雅关闭和活动存档落盘；
- OpenAPI 输出和契约兼容检查。

建议环境变量按职责设计，具体认证和存储方案确定后再落盘：

```text
NODE_ENV
HOST
PORT
LOG_LEVEL
DATABASE_URL
SESSION_SECRET 或 JWT_KEY_SET
PUBLIC_ORIGIN
TRUSTED_PROXY_CIDRS
RUST_CORE_URL
ASSET_STORAGE_BACKEND
ASSET_ROOT 或对象存储配置
MAX_UPLOAD_BYTES
SAVE_LEASE_TTL_MS
```

密钥只进入本地未跟踪文件或密钥管理服务，不能提交到仓库。

## 9. 分阶段迁移计划

以下周期是假设 2～3 名熟悉 TypeScript/Rust 的工程师、现有功能继续冻结或只接受必要修复后的数量级估算，不是承诺工期。

### 阶段 0：架构决策与特征测试，1～2 周

- 决定混合架构还是纯 TypeScript；
- 决定单用户还是多用户；
- 确定旧存档和 `.ofm` 包兼容要求；
- 为 123 个命令建立清单：读/写、输入、输出、错误键、是否需要实时事件；
- 选取固定随机种子和黄金存档，记录核心命令结果；
- 定义安全、性能、恢复和兼容目标。

**退出门槛：** 三项前置决定签字；API 清单完整；黄金样本可重复。

### 阶段 1：浏览器与 API 纵向切片，2～4 周

- 建立 `BackendClient` 接口，让 React 不再直接依赖 `invoke`；
- 建立 Fastify 服务、Schema、错误格式、健康检查和日志；
- 拆出最小 Rust 核心服务入口；
- 打通“列出存档 → 加载存档 → 获取 session → 修改阵型 → 保存”一条链路；
- 用浏览器文件上传替换一个本地文件选择流程。

**退出门槛：** 普通浏览器可完成纵向链路；同一接口的 Tauri 与 Web 黄金结果一致；API 无服务器路径参数。

### 阶段 2：用户隔离与存档一致性，3～5 周

- 用户、会话、存档所有权；
- 每个 `saveId` 独立状态和单写者租约；
- `stateVersion`、幂等键、保存失败恢复；
- 存档目录元数据迁移到共享数据库；
- 旧存档导入、备份和恢复。

**退出门槛：** 两个用户并发操作无串线；重复请求不重复执行；杀进程后能从最后确认版本恢复。

### 阶段 3：按业务域迁移，6～12 周

建议顺序：

1. 只读 slice：球员、球队、赛程、新闻、消息；
2. 阵容、训练、职员、财务；
3. 转会、合同、球探和职位；
4. 时间推进和赛季切换；
5. 实时比赛、球队讲话、新闻发布会；
6. 世界编辑器、包安装、CSV 和图片。

每个域完成后删除对应前端直接 `invoke`，不要长期维持两个并行调用源。

**退出门槛：** 普通浏览器覆盖现有主要流程；Web 构建不再引入 `@tauri-apps`；所有写接口有所有权、Schema 和幂等策略。

### 阶段 4：生产加固与切换，3～6 周

- 负载、断网、重复包、超时、磁盘满、Rust 进程重启测试；
- 上传安全、认证绕过、跨用户访问和限流测试；
- 指标、告警、日志、追踪、备份恢复演练；
- 旧存档批量兼容验证；
- 灰度和回滚预案。

**退出门槛：** 全部发布闸门通过，回滚和恢复演练成功，才允许停止桌面路径。

按上述阶段顺序执行，推荐路线的总量级约为 **15～29 周**。若同时要求公网多用户、多实例和完整世界编辑器，取上限仍可能偏乐观。纯 TypeScript 重写不应套用这个估算，应单独按所有 Rust 业务域重新估算。

## 10. 发布闸门

任何“迁移完成”的声明都至少要满足：

- Node 24 LTS 下前端测试和构建全绿；
- Rust 工作区测试全绿，或纯 TypeScript 重写拥有等价黄金测试；
- 普通浏览器产物不含 `@tauri-apps`；
- 旧存档加载、保存、再次加载后关键字段不变；
- 两个用户、两个存档并发运行无状态串线；
- 同一个写请求重复提交只执行一次；
- 实时比赛断线重连后事件无丢失、无重复应用；
- 任意上传不能读取或覆盖服务端非授权文件；
- 备份恢复、磁盘满、进程终止测试通过；
- 所有对外接口有身份验证、所有权检查、请求/响应 Schema 和审计信息；
- 运行手册、故障手册、迁移说明和回滚步骤齐全。

## 11. 最终建议

建议批准一个**两周架构验证阶段**，而不是直接批准全量迁移。验证阶段只做一条纵向链路和一个实时链路，回答三个问题：

1. Fastify 调用独立 Rust 核心服务的端到端延迟和部署复杂度是否可接受；
2. 按 `userId/saveId` 隔离状态后，现有游戏逻辑是否无需大改；
3. 旧 SQLite 存档能否在服务端持久卷上安全保存、并在故障后恢复。

若三项通过，按推荐混合架构推进。若业务坚持删除 Rust，应停止当前路线，重新按“核心业务重写”立项，不要把它包装成普通的前后端分离改造。

## 12. 尚待确认的决策

以下问题不会阻止本报告给出技术结论，但会显著改变工期和成本：

- Fastify 是否允许调用 Rust 内部服务；
- Web 版是单用户自托管，还是需要注册登录的公网多用户产品；
- 是否保留 Tauri 桌面版并与 Web 共用后端；
- 是否必须无损兼容所有旧存档和 `.ofm` 包；
- 部署目标、预计同时在线人数、单用户存档数量和恢复目标；
- 世界编辑器是否必须首期上线；
- 认证方式和资源存储平台。

在这些问题确认前，可以做两周验证，但不应承诺完整交付日期。
