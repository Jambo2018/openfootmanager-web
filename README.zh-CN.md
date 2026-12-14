# OpenFoot Manager Web

[English](README.md) · [简体中文](README.zh-CN.md) · [产品官网](https://jambo2018.github.io/openfootmanager-web/zh-CN.html) · [GPLv3](LICENSE.md)

![你的俱乐部。你的决策。随处开赛。](docs/product/media/banner-zh.svg)

在浏览器里经营一家足球俱乐部。挑选首发，决定何时压上逼抢，也要考虑为了再签一名前锋，值得动用多少下赛季的预算。你可以自己部署游戏，把存档留在自己的机器上。

本项目是基于 [OpenFoot Manager](https://github.com/openfootmanager/openfootmanager) 的非官方 Web 版，由 Jambo2018 独立维护。浏览器、部署和存档问题请向[网页版反馈](https://github.com/Jambo2018/openfootmanager-web/issues/new/choose)。原项目团队不负责本版支持。

## 走进教练席

![伦敦队在战术板上布置 4-4-2 阵型](docs/product/media/tactics.jpg)

**周一，伦敦队训练基地。** 双前锋需要边路支援，可两名边后卫同时压上，身后就会留下空当。看看队员的体能，排好阵型，决定愿意冒多大风险。开赛后，你可以逐分钟指挥，也可以委托电脑带队。

![俱乐部首页与季前准备清单](docs/product/media/home.jpg)
![阵容选择与球员状态](docs/product/media/squad.jpg)
![球队训练安排](docs/product/media/training.jpg)

**把眼光放到整个赛季。** 派球探寻找替补，谈工资，安排训练。成绩会影响董事会评价，也会改变下一次转会窗口的选择。带队参加联赛和杯赛，体验升降级，或用世界编辑器和 .ofm 内容包创建自己的足球世界。

![考察、备战、比赛，再复盘预算](docs/product/media/cycle-zh.svg)

## 为什么开发 Web 版？

![部署一次，打开浏览器，继续执教](docs/product/media/web-zh.svg)

- **跨平台，免装客户端。** 不同操作系统都可以通过浏览器访问游戏。换一台电脑，只要能连接同一台服务器，就能读取原来的存档。
- **集中维护。** 用 Docker 统一升级和备份。存档保存在服务器上，各浏览器单独保留界面偏好。
- **探索模拟世界。** HTTP 接口为二次开发和外部 AI 实验提供了入口。游戏已有电脑经理，外部智能体接入和企业模拟仍属于研究方向。
- **长期独立演进。** 保留原项目的足球模拟机制，围绕浏览器体验和自托管需求持续改进。

## 在本机开赛

先安装 Git 和带 Compose 的 Docker。Linux 用户需要在启动前给容器用户（UID 10001）授予数据目录的写入权限。

```sh
git clone https://github.com/Jambo2018/openfootmanager-web.git
cd openfootmanager-web
mkdir -p data
# Linux
sudo chown 10001:10001 data
docker compose up -d --build
curl --fail http://127.0.0.1:8080/health/ready
```

打开[本机游戏](http://127.0.0.1:8080/)，新建生涯，选择俱乐部。界面默认使用简体中文，可在设置中切换语言，共支持 11 种语言。

**每个实例同时运行一局游戏。** 连接同一实例的浏览器共享当前进度，游戏没有内置账号。Compose 默认只允许本机访问。如需远程游玩，请在反向代理处配置 HTTPS 和身份验证。一个数据目录只供一个实例写入，停服后备份整个目录。详见[部署与恢复手册](docs/WEB_DOCKER_DEPLOYMENT.md)。

## 从桌面到浏览器

![从 Python 起步，到 Rust 桌面重写、Web 改造和独立建仓](docs/product/media/history-zh.svg)

OpenFoot Manager 始于 2020 年。2026 年 2 月，项目采用 Rust、React 和 Tauri 重写。8 月，我们从[桌面版基线](https://github.com/openfootmanager/openfootmanager/commit/c88403754b4453a170e93ef8c5586fb537f11ed8)开始 Web 改造，12 月独立建仓。我们通过核对源码快照重建了 Web 开发历史，保留上游原始署名。详见[来源声明](NOTICE.md)。

**为什么独立维护？** [分叉时的桌面版愿景](https://github.com/openfootmanager/openfootmanager/blob/c88403754b4453a170e93ef8c5586fb537f11ed8/VISION.md)优先保障离线单机体验。整套合回会移除桌面外壳，将本地命令改为 HTTP 请求，并把文件操作移到服务器。我们尊重原项目的选择，自行承担 Web 适配和测试工作，避免给上游增加维护负担。通用的模拟逻辑修复和翻译改进仍然可以单独贡献给上游。

## 游戏如何运转

React 将经理的决策发给 Axum 服务，Rust 推进足球世界并计算比赛结果。每份存档都有独立的 SQLite 数据库。可继续阅读[图解指南](docs/product/guide.md)、[系统架构](docs/WEB_ARCHITECTURE.md)、[比赛引擎](docs/MATCH_SIMULATION.md)和[经营系统](docs/GAME_SYSTEMS.md)。

[足球世界模型](docs/football-ontology/README.md)整理了对象、决策和事件的关系。[企业模拟研究](docs/ontology/README.md)进一步探索这些方法如何应用到足球以外的领域。

## 参与项目

欢迎阅读 [Web 版愿景](VISION.md)、[贡献指南](CONTRIBUTING.md)和[官网发布说明](docs/product/README.md)。Web 版改动以 master 为目标分支，develop 保留桌面版历史。

感谢 Pedrenrique G. Guimarães 和 OpenFoot Manager 贡献者（© 2020–2026）。Web 版修改 © 2026 Jambo2018。项目按 [GNU GPL v3.0](LICENSE.md) 发布。查看[版权和改动说明](NOTICE.md)及[完整源码](https://github.com/Jambo2018/openfootmanager-web)。
