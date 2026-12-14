# OpenFoot Manager Docker 部署与恢复手册

## 1. 部署模型

生产环境只有一个业务容器和一个 Rust 进程：

```text
HTTPS 入口（可选）
  └─ http://127.0.0.1:8080
      └─ openfootmanager-web 容器
          └─ ofm-web
              ├─ React 静态页面
              ├─ /api/v1/*
              └─ /data
```

服务器不需要单独安装或配置 Rust、Node.js、SQLite 服务。Rust 和 Node.js 只存在于镜像构建阶段；SQLite 由 `ofm-web` 进程直接使用。

## 2. 资源准备

下面是起步建议，不是容量承诺。实际消耗取决于世界规模、比赛模拟批量和并发浏览器请求，正式运行后应以监控数据调整。

### 只运行预构建镜像

- 2 vCPU；
- 2～4 GB 内存；
- 10 GB 系统盘余量，用于镜像、容器层和日志；
- 另备本机 SSD 目录保存 `/data`；
- 一个仅绑定本机的 HTTP 端口；
- 如需公网访问，再准备域名、HTTPS 入口和访问保护。

### 在服务器上构建镜像

Rust 发布构建比运行时更消耗资源，建议：

- 4 vCPU；
- 8 GB 内存；
- 20 GB 以上临时磁盘余量。

资源较小的服务器应在开发机或持续集成环境构建镜像，再推送固定版本镜像；不要为构建工具长期占用生产服务器资源。

## 3. 准备数据目录

示例路径为 `/opt/openfootmanager-web/data`：

```bash
sudo mkdir -p /opt/openfootmanager-web/data
sudo chown -R 10001:10001 /opt/openfootmanager-web/data
sudo chmod 750 /opt/openfootmanager-web/data
```

要求：

- 使用本机磁盘，优先 SSD；
- 不要让两个应用容器同时写同一目录；
- 不要将 SQLite 放在 NFS 等网络文件系统；
- 备份整个目录，而不是只复制某一个 `.db` 文件。

运行后该目录会包含：

```text
data/
├── saves/
├── databases/
├── packages/
├── package-assets/
├── generated-player-portraits/
├── editor-projects/
├── exports/
├── uploads/
└── settings/
```

## 4. 环境文件

在项目目录创建 `.env`，可从 `.env.example` 复制：

```text
OFM_IMAGE=openfootmanager-web:0.3.0
OFM_DATA_PATH=/opt/openfootmanager-web/data
OFM_HTTP_PORT=8080
```

变量含义：

| 变量 | 含义 |
|---|---|
| `OFM_IMAGE` | 固定镜像名和版本标签；上线不要使用 `latest` |
| `OFM_DATA_PATH` | 宿主机持久化目录 |
| `OFM_HTTP_PORT` | 只绑定到 `127.0.0.1` 的宿主机端口 |

容器内部的 `/data`、端口 8080 和静态文件路径已经由 `compose.yaml` 固定，通常不需要修改。

## 5. 构建和启动

从源码构建：

```bash
docker compose build --pull
docker compose up -d
```

使用镜像仓库中的预构建镜像：

```bash
docker compose pull
docker compose up -d
```

### 5.1 生成离线人工部署包

在项目根目录执行：

```bash
pnpm run docker:artifact
```

默认构建 `linux/amd64`，产物写入项目内但不纳入 Git 的 `docker-artifacts/`：

```text
docker-artifacts/
├── openfootmanager-web-0.3.0-linux-amd64.tar
├── openfootmanager-web-0.3.0-linux-amd64.tar.sha256
├── compose.yaml
├── .env.example
└── WEB_DOCKER_DEPLOYMENT.md
```

如果目标服务器本身是 ARM，并且构建机也支持该目标，可以使用：

```bash
OFM_DOCKER_PLATFORM=linux/arm64 pnpm run docker:artifact
```

把整个 `docker-artifacts/` 复制到服务器后执行：

```bash
sha256sum -c openfootmanager-web-0.3.0-linux-amd64.tar.sha256
docker load -i openfootmanager-web-0.3.0-linux-amd64.tar
cp .env.example .env
```

确认 `.env` 中的数据目录和端口后启动：

```bash
docker compose up -d --no-build
docker compose ps
curl --fail http://127.0.0.1:8080/health/ready
```

镜像架构必须与服务器一致：`x86_64` 对应 `linux/amd64`，`aarch64` 对应 `linux/arm64`。

### 5.2 从本地自动构建、上传并启动

目标服务器允许 SSH 登录，并且登录用户拥有 Docker 操作权限时，可以先查看执行计划：

```bash
OFM_DEPLOY_HOST=服务器地址 pnpm run docker:deploy -- --dry-run
```

确认目标地址、端口和部署目录正确后正式执行：

```bash
OFM_DEPLOY_HOST=服务器地址 pnpm run docker:deploy
```

脚本会依次完成本地镜像构建、部署包上传、服务器架构检查、SHA-256 校验、镜像导入、首次环境文件创建、数据目录准备、容器重建和就绪检查。服务器已有的 `.env` 不会被覆盖，`/opt/openfootmanager-web/data` 不会被删除。

非默认 SSH 用户或端口可以这样指定：

```bash
OFM_DEPLOY_HOST=服务器地址 \
OFM_DEPLOY_USER=root \
OFM_DEPLOY_PORT=22 \
pnpm run docker:deploy
```

认证由本机的 SSH 配置、密钥或密码提示完成，脚本不保存服务器密码。

检查状态：

```bash
docker compose ps
docker compose logs --tail=200 openfootmanager-web
curl --fail http://127.0.0.1:8080/health/ready
```

正常响应：

```json
{"status":"ok"}
```

随后从服务器本机访问 `http://127.0.0.1:8080/`，或通过 HTTPS 入口访问域名。

## 6. HTTPS 与访问保护

Compose 默认不把应用端口直接暴露到公网。入口代理的上游应设置为：

```text
http://127.0.0.1:8080
```

至少配置：

- HTTPS 证书；
- HTTP 自动跳转 HTTPS；
- 基础认证、单点登录代理或 IP 白名单中的一种；
- 上传请求体上限不小于 256 MiB；
- 普通 API 超时不少于 60 秒；大型世界创建或模拟操作可单独延长；
- 转发真实客户端地址和协议头；
- 禁止缓存 `/api/` 响应。

当前应用没有内置账号系统。没有访问保护时，不应直接开放到公网。

## 7. 日志与日常检查

查看日志：

```bash
docker compose logs -f --tail=200 openfootmanager-web
```

建议监控：

- 容器是否健康；
- 容器重启次数；
- CPU 和内存峰值；
- `/data` 剩余空间和每日增长；
- HTTP 5xx 数量；
- 备份是否成功以及最近一次恢复演练日期。

镜像不负责长期保存日志。应使用宿主机的容器日志轮转或现有日志收集设施，避免系统盘被日志写满。

## 8. 一致性备份

最稳妥的首版方案是短暂停机后备份整个数据目录。以下示例假设项目位于 `/opt/openfootmanager-web/app`，数据位于 `/opt/openfootmanager-web/data`。

```bash
cd /opt/openfootmanager-web/app
docker compose stop openfootmanager-web

sudo mkdir -p /var/backups/openfootmanager
sudo tar --numeric-owner -czf \
  /var/backups/openfootmanager/data-2026-08-07T220000Z.tar.gz \
  -C /opt/openfootmanager-web data
sudo sha256sum \
  /var/backups/openfootmanager/data-2026-08-07T220000Z.tar.gz \
  > /var/backups/openfootmanager/data-2026-08-07T220000Z.tar.gz.sha256

docker compose start openfootmanager-web
curl --fail http://127.0.0.1:8080/health/ready
```

备份策略最低要求：

- 每日备份；
- 升级前立即备份；
- 至少保留一份异机副本；
- 对压缩包保存校验和；
- 定期恢复到独立目录或独立卷并实际启动验证。

只看到备份文件不等于备份可用，恢复演练才是有效证据。

## 9. 恢复

恢复会替换当前运行数据，必须先确认目标备份和路径。保留现有目录，不要立即删除，以便恢复失败时撤回。

```bash
cd /opt/openfootmanager-web/app
docker compose stop openfootmanager-web

sudo sha256sum -c \
  /var/backups/openfootmanager/data-2026-08-07T220000Z.tar.gz.sha256

sudo mv /opt/openfootmanager-web/data \
  /opt/openfootmanager-web/data-before-restore-2026-08-07T223000Z
sudo tar -xzf \
  /var/backups/openfootmanager/data-2026-08-07T220000Z.tar.gz \
  -C /opt/openfootmanager-web
sudo chown -R 10001:10001 /opt/openfootmanager-web/data
sudo chmod 750 /opt/openfootmanager-web/data

docker compose start openfootmanager-web
curl --fail http://127.0.0.1:8080/health/ready
```

恢复后应在浏览器依次验证：

1. 存档列表可见；
2. 旧存档可加载；
3. 游戏日期、经理和球队正确；
4. 可以完成一次保存；
5. 再重启容器后仍能加载。

在以上步骤全部通过前，不要删除 `data-before-restore-*`。

## 10. 升级

升级前：

1. 记录当前 `OFM_IMAGE`；
2. 完成一次停机备份并校验；
3. 阅读版本说明，确认是否包含数据迁移；
4. 准备上一镜像标签和备份路径。

升级命令：

```bash
docker compose pull
docker compose up -d --force-recreate
docker compose ps
curl --fail http://127.0.0.1:8080/health/ready
```

若在服务器构建源码，将 `pull` 替换为：

```bash
docker compose build --pull
```

升级后执行存档加载、保存、页面刷新、比赛快照和内容包读取冒烟测试。

## 11. 回滚

只回滚镜像不一定安全。若新版本写入了旧版本不认识的数据结构，必须同时恢复升级前的 `/data`。

步骤：

1. 停止服务；
2. 将 `.env` 的 `OFM_IMAGE` 改回上一个固定标签；
3. 若版本涉及数据变化，按“恢复”章节还原升级前备份；
4. 重新创建容器；
5. 验证健康检查、存档加载、保存和再次重启。

```bash
docker compose up -d --force-recreate
curl --fail http://127.0.0.1:8080/health/ready
```

不要使用浮动标签作为回滚目标，也不要让新旧两个容器同时写同一个 `/data`。

## 12. 当前扩展边界

- 一个容器只支持一个活动游戏会话；
- 不支持多副本共享 `/data`；
- 不支持在负载均衡后无状态横向扩容；
- 如需多用户隔离，需要重新设计身份、会话和存档所有权，不能只增加容器数量；
- 前端界面设置保存在各浏览器的 `localStorage`，不随服务器备份恢复。
