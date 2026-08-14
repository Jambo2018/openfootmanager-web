# L1 可观察旅程目录

八条旅程将足球经理世界的并行反馈拆成可正向运行、可反向追因的路径。

> 生成源：[ontology.json](../ontology.json)。请修改机器可读源后运行 `node tools/build.mjs`，不要手工改生成目录。

## L1-J01 · 俱乐部赛季成功循环

从接手赛季目标到竞技、财务与治理结果，再进入下一赛季或经理离任。

- 状态：implemented
- 根节点：season-start
- 证据：src-tauri/crates/ofm_core/src/turn/mod.rs；src-tauri/crates/ofm_core/src/end_of_season.rs；设计：将并行系统组织为反馈旅程

| 节点 | 名称 | 终局 |
|---|---|---|
| season-start | 进入新赛季：目标、阵容、预算和赛程已知 | — |
| season-plan | 制定阵容、战术、训练和资源计划 | — |
| season-execute | 逐日执行训练、比赛、合同与市场动作 | — |
| season-review | 阶段复核竞技、财务和支持状态 | — |
| season-adjust | 补强、变阵、恢复或目标纠偏 | RETRY |
| season-trust | 董事会决定继续信任或警告 | — |
| season-achieve | 完成主要赛季目标 | WIN |
| season-survive | 未完全达标但保住职位并进入下一季 | RETRY |
| season-fired | 经理被解雇，进入求职旅程 | RETRY |
| season-terminal | 俱乐部不可持续或经理职业无法继续 | LOST |

| 起点 | 条件 | 终点 |
|---|---|---|
| season-start | 必须形成计划 | season-plan |
| season-plan | 资源与权限允许 | season-execute |
| season-execute | 到达比赛/复核节点 | season-review |
| season-review | 存在可恢复偏差 | season-adjust |
| season-adjust | 调整生效 | season-execute |
| season-review | 目标严重偏离或到正式复核 | season-trust |
| season-trust | 信任跌破解雇阈值 | season-fired |
| season-review | 完成目标且赛季结束 | season-achieve |
| season-review | 赛季结束且仍获信任 | season-survive |
| season-trust | 职业与俱乐部均无恢复路径 | season-terminal |

## L1-J02 · 一次控球到进球/失去球权

以控球为基础粒度，通过五区域与足球动作解析到进球、定位球或攻守转换。

- 状态：implemented
- 根节点：possession
- 证据：src-tauri/crates/engine/src/engine/mod.rs；src-tauri/crates/engine/src/engine/resolution.rs；docs/MATCH_SIMULATION.md

| 节点 | 名称 | 终局 |
|---|---|---|
| possession | 球队获得控球 | — |
| build-up | 后场组织与出球 | — |
| midfield | 中场推进与对抗 | — |
| final-third | 进入进攻三区 | — |
| box-entry | 传中、直塞或突破进入禁区 | — |
| shot | 形成射门 | — |
| goal | 射门转化为进球 | WIN |
| set-piece | 获得定位球，重新组织进攻 | RETRY |
| turnover | 丢失球权并进入防守转换 | RETRY |
| terminal-miss | 本回合射偏/被扑且球权终止 | LOST |

| 起点 | 条件 | 终点 |
|---|---|---|
| possession | 从可控区域开始 | build-up |
| build-up | 传球/带球推进成功 | midfield |
| build-up | 出球失败或被抢断 | turnover |
| midfield | 中场对抗成功 | final-third |
| midfield | 对手犯规 | set-piece |
| final-third | 最后传递/突破成功 | box-entry |
| final-third | 被封堵或选择失败 | turnover |
| box-entry | 获得射门窗口 | shot |
| shot | 射门击败门将 | goal |
| shot | 射偏、封堵或扑救后回合结束 | terminal-miss |
| set-piece | 定位球继续 | final-third |

## L1-J03 · 球员职业与价值生命周期

球员从生成/青训出现，经发展、比赛贡献和合同流动，直到退役与历史沉淀。

- 状态：implemented
- 根节点：player-emerge
- 证据：src-tauri/crates/domain/src/player.rs；src-tauri/crates/ofm_core/src/aging.rs；src-tauri/crates/ofm_core/src/player_rating.rs

| 节点 | 名称 | 终局 |
|---|---|---|
| player-emerge | 球员进入可观察世界 | — |
| player-evaluate | 能力、潜力、位置与风险被评估 | — |
| player-register | 签约并取得参赛资格 | — |
| player-develop | 训练、比赛与恢复形成发展 | — |
| player-contribute | 在比赛和阵容中产生贡献 | — |
| player-replan | 外租、改角色、改训练或康复 | RETRY |
| player-renew-sell | 续约、出售或有计划退出 | — |
| player-value-win | 竞技或转会价值超过机会成本 | WIN |
| player-loss | 高成本低贡献或无偿流失 | LOST |
| player-retire | 退役并写入职业历史 | WIN |

| 起点 | 条件 | 终点 |
|---|---|---|
| player-emerge | 进入考察/青训/自由市场 | player-evaluate |
| player-evaluate | 决定引入且规则允许 | player-register |
| player-register | 加入阵容 | player-develop |
| player-develop | 获得适当训练与比赛 | player-contribute |
| player-develop | 发展停滞、伤病或角色不匹配 | player-replan |
| player-replan | 新路径生效 | player-develop |
| player-contribute | 合同/阵容节点到来 | player-renew-sell |
| player-renew-sell | 续约或交易价值合理 | player-value-win |
| player-renew-sell | 谈判失败或价值崩失 | player-loss |
| player-contribute | 达到退役阶段 | player-retire |

## L1-J04 · 考察到签约的招募旅程

从识别阵容缺口到建立证据、谈判、注册和整合的完整招募漏斗。

- 状态：implemented
- 根节点：need
- 证据：src-tauri/crates/ofm_core/src/scouting.rs；src-tauri/crates/ofm_core/src/transfers/mod.rs；src-tauri/crates/domain/src/message.rs

| 节点 | 名称 | 终局 |
|---|---|---|
| need | 识别位置、角色或年龄结构缺口 | — |
| search | 设定考察范围并发现候选人 | — |
| evidence | 累积观察证据和可靠度 | — |
| shortlist | 按适配、潜力、成本和风险排序 | — |
| approach | 询价、报价并进入谈判 | — |
| renegotiate | 修改结构、换目标或等待窗口 | RETRY |
| agreement | 俱乐部与球员条款达成一致 | — |
| registered | 完成签约、转会和注册 | WIN |
| failed | 被拒、预算不足或目标转投他队 | LOST |
| bad-fit | 签约后发现证据偏差，进入整合/退出 | RETRY |

| 起点 | 条件 | 终点 |
|---|---|---|
| need | 创建招募需求 | search |
| search | 球探开始观察 | evidence |
| evidence | 达到最低可靠阈值 | shortlist |
| shortlist | 获得预算和授权 | approach |
| approach | 对方还价或条款不合适 | renegotiate |
| renegotiate | 提交新方案 | approach |
| approach | 转会和个人条款接受 | agreement |
| agreement | 窗口、名单和规则允许 | registered |
| approach | 谈判终止 | failed |
| registered | 后续实际表现偏离预期 | bad-fit |

## L1-J05 · 合同续约与退出旅程

从合同风险监测到续约、委派、终止、到期或自由离队。

- 状态：implemented
- 根节点：contract-monitor
- 证据：src-tauri/crates/ofm_core/src/contracts/renewals.rs；src-tauri/crates/ofm_core/src/contracts/termination.rs；src-tauri/crates/domain/src/player.rs

| 节点 | 名称 | 终局 |
|---|---|---|
| contract-monitor | 监测剩余期限、工资、公平感和角色 | — |
| contract-intent | 俱乐部设置续约、出售或到期意图 | — |
| contract-offer | 提出期限、工资和角色方案 | — |
| contract-feedback | 球员反馈期望、情绪和阻塞原因 | — |
| contract-retry | 冷却后重谈或调整退出路径 | RETRY |
| contract-renewed | 新合同签署并生效 | WIN |
| contract-sale | 在价值尚存时出售/外租 | WIN |
| contract-expiry | 按计划到期离队 | RETRY |
| contract-free-loss | 无计划自由离队或关系破裂 | LOST |
| contract-terminated | 支付成本后立即终止 | RETRY |

| 起点 | 条件 | 终点 |
|---|---|---|
| contract-monitor | 进入风险窗口 | contract-intent |
| contract-intent | 选择续约 | contract-offer |
| contract-offer | 球员评估方案 | contract-feedback |
| contract-feedback | 可恢复拒绝 | contract-retry |
| contract-retry | 冷却结束并调整 | contract-offer |
| contract-feedback | 接受 | contract-renewed |
| contract-intent | 选择出售且成交 | contract-sale |
| contract-intent | 设置到期意图 | contract-expiry |
| contract-monitor | 到期且无计划 | contract-free-loss |
| contract-intent | 立即解约 | contract-terminated |

## L1-J06 · 俱乐部经济与能力飞轮

竞技和身份驱动收入，资源投入再改变球队能力；现金和预算形成生存约束。

- 状态：partial
- 根节点：economic-base
- 证据：src-tauri/crates/domain/src/team.rs；src-tauri/crates/ofm_core/src/finances.rs；src-tauri/crates/ofm_core/src/club.rs

| 节点 | 名称 | 终局 |
|---|---|---|
| economic-base | 期初现金、预算、工资承诺和设施能力 | — |
| economic-demand | 竞技表现与身份形成关注和商业机会 | — |
| economic-income | 获得比赛日、赞助、奖金与转会收入 | — |
| economic-allocate | 在阵容、工资、员工、设施与营销间分配 | — |
| economic-capability | 组织和竞技能力改变 | — |
| economic-review | 周期性评估现金、预算和财务健康 | — |
| economic-correct | 出售、降薪、求援或延后投资 | RETRY |
| economic-sustainable | 现金和能力形成正向飞轮 | WIN |
| economic-distress | 现金紧张但仍可纠偏 | RETRY |
| economic-failure | 现金断裂、持续超支或许可失败 | LOST |

| 起点 | 条件 | 终点 |
|---|---|---|
| economic-base | 进入经营周期 | economic-demand |
| economic-demand | 权益和成绩可变现 | economic-income |
| economic-income | 资金可用 | economic-allocate |
| economic-allocate | 投入生效 | economic-capability |
| economic-capability | 到周/月/赛季复核 | economic-review |
| economic-review | 偏离目标且可恢复 | economic-correct |
| economic-correct | 纠偏完成 | economic-base |
| economic-review | 现金与能力同时健康 | economic-sustainable |
| economic-review | 现金跑道缩短 | economic-distress |
| economic-distress | 无融资和处置路径 | economic-failure |

## L1-J07 · 经理任职与职业生涯旅程

经理从创建/自由身进入职位，接受目标评估，积累声望并在俱乐部之间流动。

- 状态：implemented
- 根节点：career-entry
- 证据：src-tauri/crates/domain/src/manager.rs；src-tauri/crates/ofm_core/src/firing.rs；src-tauri/crates/ofm_core/src/job_offers.rs

| 节点 | 名称 | 终局 |
|---|---|---|
| career-entry | 经理创建或处于自由身 | — |
| career-opportunity | 发现职位空缺或收到邀请 | — |
| career-evaluate | 比较俱乐部、目标、阵容和风险 | — |
| career-appointed | 接受职位并建立任职关系 | — |
| career-perform | 通过赛季循环接受持续评价 | — |
| career-rebuild | 警告后纠偏或主动换工作 | RETRY |
| career-success | 赢得荣誉、提高声望和选择权 | WIN |
| career-fired | 被解雇并返回职位市场 | RETRY |
| career-rejected | 申请失败，继续等待 | RETRY |
| career-end | 长期无职位或选择结束职业 | LOST |

| 起点 | 条件 | 终点 |
|---|---|---|
| career-entry | 职位市场刷新 | career-opportunity |
| career-opportunity | 具备申请/接受资格 | career-evaluate |
| career-evaluate | 双方接受 | career-appointed |
| career-evaluate | 申请被拒 | career-rejected |
| career-appointed | 任职生效 | career-perform |
| career-perform | 信任承压 | career-rebuild |
| career-rebuild | 纠偏生效 | career-perform |
| career-perform | 目标与荣誉达成 | career-success |
| career-perform | 信任跌破阈值 | career-fired |
| career-fired | 继续求职 | career-opportunity |
| career-rejected | 无可行机会且职业结束 | career-end |

## L1-J08 · 赛事赛季与资格流转旅程

球队通过资格进入赛事，完成阶段、排名、晋级/淘汰与跨赛季资格分配。

- 状态：implemented
- 根节点：competition-admit
- 证据：src-tauri/crates/domain/src/league.rs；src-tauri/crates/ofm_core/src/group_stage.rs；src-tauri/crates/ofm_core/src/promotion.rs；src-tauri/crates/ofm_core/src/end_of_season.rs

| 节点 | 名称 | 终局 |
|---|---|---|
| competition-admit | 按名额和规则确定参赛者 | — |
| competition-schedule | 生成赛制、分组、对阵和赛程 | — |
| competition-play | 逐轮完成比赛并记录结果 | — |
| competition-table | 更新积分、排名或淘汰状态 | — |
| competition-replay | 改期、补赛或下一回合继续 | RETRY |
| competition-advance | 晋级下一阶段 | — |
| competition-champion | 获得冠军、奖金与历史记录 | WIN |
| competition-eliminated | 本届淘汰，回到其他竞争循环 | LOST |
| competition-berth | 获得升级、洲际或下季参赛名额 | WIN |
| competition-relegated | 降级或失去资格，进入重建 | RETRY |

| 起点 | 条件 | 终点 |
|---|---|---|
| competition-admit | 参赛名单确认 | competition-schedule |
| competition-schedule | 到比赛日 | competition-play |
| competition-play | 结果提交 | competition-table |
| competition-table | 阶段未结束或需要改期 | competition-replay |
| competition-replay | 下一场可进行 | competition-play |
| competition-table | 满足晋级规则 | competition-advance |
| competition-advance | 生成下一阶段 | competition-play |
| competition-table | 决赛/联赛第一确认 | competition-champion |
| competition-table | 淘汰且无重试 | competition-eliminated |
| competition-table | 排名获得名额 | competition-berth |
| competition-table | 满足降级规则 | competition-relegated |

