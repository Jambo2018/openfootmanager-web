# From a decision to a result · 从决策到结果

[English](../../README.md) · [简体中文](../../README.zh-CN.md)

## Two ways to run the game · 两种运行方式

![Desktop and Web boundaries](media/fork.svg)
![桌面与浏览器的区别](media/fork-zh.svg)

The desktop shell speaks to local commands. The browser sends HTTP requests to a server with its own storage. Replacing the first path removes desktop integration. Both can still benefit from fixes to shared simulation rules.

桌面版调用本地命令。浏览器把请求交给服务器，由服务器管理存档。直接替换会移除桌面集成，双方仍可共享模拟规则的修复。

## Moving the clock · 推进时间

![Request flow](media/stack.svg)
![请求链路](media/stack-zh.svg)

Advance a day and the Web layer calls the application layer. The world processes training, injuries and fixtures. The match engine consumes a snapshot, and results return to the world. See [turn processing](../../src-tauri/crates/ofm_core/src/turn/mod.rs).

点击推进一天，Web 层调用应用层。游戏世界处理训练、伤病和赛程，比赛引擎根据快照计算结果，再由世界更新记录。

## One instance · 单实例部署

![Protected remote deployment](media/deploy.svg)
![受保护的远程访问](media/deploy-zh.svg)

This example adds a reverse proxy for remote access. Local Compose binds to 127.0.0.1. Browsers share a single active career. Back up the data directory after stopping the service.

图中远程访问需要自行配置反向代理。本机部署默认只监听回环地址。多个浏览器共享一局游戏，停服后再备份数据目录。

## Following one player · 追踪一名球员

![Club, contract, player and match](media/model.svg)
![俱乐部、合同、球员与比赛](media/model-zh.svg)

A signing connects a wage commitment to selection options. Appearances yield match events that inform the next selection. The [research catalog](../football-ontology/README.md) traces these relationships in detail.

签约把工资承诺和选人空间联系起来。球员上场后产生比赛事件，影响下一场的选择。可在[研究目录](../football-ontology/README.md)中追踪这些关系。
