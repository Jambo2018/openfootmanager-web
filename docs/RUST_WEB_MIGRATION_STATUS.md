> **Historical status report.** It describes the migration that still retained the desktop entry point. The current fork is web-only; see [WEB_ARCHITECTURE.md](WEB_ARCHITECTURE.md).

# Rust 同源 Web 迁移实施状态

**更新时间：** 2026-08-07
**实施分支：** `codex/rust-web-docker-migration`
**状态：** Docker 部署目标已实现并完成本机验收

## 结论

项目现在可以构建为一个 Docker 镜像。镜像中只有一个业务进程 `ofm-web`：它同时提供 React 静态页面、同源 HTTP API、比赛与游戏逻辑以及 SQLite 存档访问。

部署服务器不需要安装 Rust、Node.js 或桌面图形环境，只需要 Docker、Compose 和一个映射到 `/data` 的本机持久化目录。

代码仓库仍保留原桌面入口及其兼容测试，便于回归和后续维护；这些内容不会进入最终运行镜像。浏览器生产代码已经全部改为 HTTP 或浏览器本地能力，不再调用桌面 IPC。

## 最终产物

```text
浏览器
  └─ HTTP/HTTPS，同一个域名
      └─ openfootmanager-web Docker 容器
          └─ ofm-web（唯一业务进程）
              ├─ React 静态文件与前端路由回退
              ├─ /api/v1/* HTTP API
              ├─ Rust 游戏逻辑和比赛引擎
              └─ SQLite、内容包、画像和编辑器文件
                  └─ /data（唯一业务持久化目录）
```

构建期存在 `ofm_app` 和 `ofm_web` 两个 Rust crate，但它们最终链接成一个 `ofm-web` 可执行文件，不是两个运行服务。

## 已完成范围

### Rust 应用层

- 新增无桌面运行时依赖的 `ofm_app`；
- `AppContext` 统一管理活动游戏、存档管理器和运行目录；
- `AppPaths` 将存档、内容包、资产、画像、编辑器项目、导出和上传全部限制在数据根目录；
- 游戏创建、球队选择、存档、会话、读切片、时间推进、阻断器、收件箱、训练、战术和实时比赛逻辑已收敛到共享应用层；
- 职员、设施、财务、合同、自由球员、转会、球探、赛季、统计、求职、经理档案、球队谈话、发布会、模拟实验室、画像和内容包逻辑已提供共享入口；
- 世界编辑器的项目创建、导入、读取、保存、检查、构建、资产上传和 CSV 导出使用服务器管理目录，不接受客户端绝对路径；
- 原桌面命令作为兼容薄适配层调用同一业务逻辑，没有维护第二套游戏实现。

### Rust Web 服务

- 新增 Axum 服务 `ofm_web` 和可执行程序 `ofm-web`；
- 支持 `OFM_HOST`、`OFM_PORT`、`OFM_DATA_DIR`、`OFM_STATIC_DIR`；
- 提供 `/health/live` 与 `/health/ready`；
- 未知 `/api/*` 返回 404，不会误返回 React 页面；
- 普通页面路由回退到 `index.html`；
- 请求错误继续使用现有国际化错误键；
- 内容包和编辑器使用浏览器上传、服务器校验、浏览器下载；
- 内容包资产、编辑器资产和生成画像通过受约束的同源 URL 返回；
- SIGTERM 和 Ctrl+C 可触发优雅关闭；
- 123 个原命令均有浏览器等价实现：121 个由同源 HTTP/文件响应接管，2 个设置命令由 `localStorage` 接管。

完整对应关系见 [RUST_WEB_COMMAND_MIGRATION_MATRIX.md](RUST_WEB_COMMAND_MIGRATION_MATRIX.md)。

### 前端

- `src/api/httpClient.ts` 统一请求、JSON 解析和错误键处理；
- 所有生产 service 都只调用同源 HTTP；
- 设置保存在浏览器 `localStorage`；
- 文件选择使用浏览器 `File` 与 `<input type="file">`；
- 文件导出使用 Blob 下载；
- 外部链接使用浏览器 `window.open`；
- 浏览器端不再注册桌面窗口关闭和桌面事件监听；
- 生产源码扫描没有 `@tauri-apps` import、`isTauri` 或 `invoke()`；
- Vite 生产产物没有桌面专用 chunk。

### Docker

- 多阶段构建：Node 只构建 React，Rust 只构建 `ofm_web`，运行层为精简 Debian；
- 最终镜像不包含 Node.js、Rust 编译器、源码或桌面运行时；
- 容器以固定 UID/GID `10001:10001` 运行；
- 根文件系统只读，`/tmp` 使用临时文件系统；
- 所有 Linux capabilities 均移除，并启用 `no-new-privileges`；
- `/data` 是唯一业务持久化挂载点；
- Compose 默认只将端口绑定到 `127.0.0.1`；
- 健康检查、60 秒停止窗口和自动重启策略已经配置。

## 验证结果

2026-08-07 的最终验证结果：

| 检查 | 结果 |
|---|---|
| 前端生产构建 | 通过 |
| 前端完整测试 | 180 个文件、1267 项测试全部通过 |
| `ofm_app` 测试 | 42/42 通过 |
| `ofm_web` 测试 | 30/30 通过 |
| Rust workspace 全量测试 | 通过；仅保留项目原本明确忽略的性能基准/文档示例 |
| Clippy workspace/all-targets，`-D warnings` | 通过，零警告 |
| 新增 Rust crate 格式检查 | 通过 |
| 全 workspace 格式检查 | 未通过；未参与本次改造的既有文件存在大范围历史格式差异，未自动改写以避免无关变更 |
| Compose 配置解析 | 通过 |
| Docker 镜像构建 | 通过，镜像 `openfootmanager-web:0.3.0` |
| 健康检查与静态页面 | 通过 |
| 容器运行身份 | `10001:10001` |
| 重启持久化 | 通过；重启后可读取同一 `/data` 项目 |
| 停机备份与全新卷恢复 | 通过；恢复实例可读取相同项目 |

此前的完整容器纵向验证还覆盖了随机世界创建、球队选择、SQLite 初始存档、时间推进、保存、容器重启和重新加载；本轮用最终镜像再次验证了静态页面、健康检查、非 root 身份、编辑器持久化和备份恢复。

## 运行约束

当前版本的边界必须明确：

1. **单活动会话。** `AppContext` 在进程内只有一个活动游戏，所有访问者共享它；当前不是多租户系统。
2. **单实例。** 不应同时运行多个共享同一 `/data` 的应用副本，也不应放在负载均衡后横向扩容。
3. **没有应用内登录。** 公网使用前必须在入口层配置 HTTPS 和访问保护。
4. **本机存储。** SQLite 和 `/data` 应放在本机 SSD，不应使用 NFS 一类网络文件系统。
5. **比赛更新采用请求/响应。** 浏览器按步推进比赛，并可通过快照接口恢复界面；当前没有单独的长连接事件通道。
6. **浏览器设置不进备份。** `localStorage` 中的界面设置属于浏览器本地数据，不在服务器 `/data` 中。
7. **旧镜像回滚要与旧数据配套。** 若未来版本发生数据库迁移，回滚镜像时必须同步恢复升级前的 `/data` 备份。

## 发布前还需要由部署方完成

代码改造已经完成，但一次真实上线仍需完成环境侧操作：

- 为域名配置 HTTPS；
- 配置基础认证、单点登录代理或 IP 白名单之一；
- 指定真实的 `OFM_DATA_PATH` 并确认 UID 10001 可写；
- 建立定时备份和异机副本；
- 固定镜像版本标签，不使用浮动标签回滚；
- 在真实服务器用自己的旧存档再做一次加载、保存、重启、重载验收；
- 根据实际世界规模监控内存、CPU、磁盘增长和请求耗时。

具体命令见 [WEB_DOCKER_DEPLOYMENT.md](WEB_DOCKER_DEPLOYMENT.md)。
