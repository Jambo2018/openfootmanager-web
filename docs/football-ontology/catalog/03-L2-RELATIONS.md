# L2 关系目录

关系拥有方向、基数、实现状态和生命周期；不能退化为两个对象编号之间的一条无状态连线。

> 生成源：[ontology.json](../ontology.json)。请修改机器可读源后运行 `node tools/build.mjs`，不要手工改生成目录。

| 编码 | 对象域 | 关系 | 起点 | 终点 | 基数 | 生命周期 | 实现状态 | 证据 |
|---|---|---|---|---|---|---|---|---|
| R-WORLD-001 | D01 | 世界由时钟推进 | O-WORLD-01 | O-WORLD-02 | 1:1 | 创建；运行；封存 | implemented | Game.clock |
| R-WORLD-002 | D01 | 世界处于赛季上下文 | O-WORLD-01 | O-WORLD-03 | 1:1 | 初始化；更新；赛季切换 | implemented | Game.season_context |
| R-WORLD-003 | D01 | 赛季定义转会窗口 | O-WORLD-03 | O-WORLD-04 | 1:N | 计划；开放；关闭 | implemented | SeasonContext.transfer_window |
| R-WORLD-004 | D02 | 国家属于地区 | O-WORLD-06 | O-WORLD-05 | N:1 | 定义；有效；重映射 | implemented | country/region definitions |
| R-WORLD-005 | D12 | 国家加入洲际足联 | O-WORLD-06 | O-WORLD-07 | N:1 | 加入；成员；退出 | implemented | ConfederationDef.country_codes |
| R-WORLD-006 | D01 | 数据包定义足球世界 | O-WORLD-08 | O-WORLD-01 | N:1 | 加载；合并；锁定；升级 | implemented | WorldPackage build/load |
| R-WORLD-007 | D14 | 规则集约束世界 | O-WORLD-09 | O-WORLD-01 | N:1 | 草拟；生效；废止 | partial | competition rules + 设计提案 |
| R-WORLD-008 | D15 | 随机流服务日推进 | O-WORLD-10 | O-AI-03 | N:1 | 派生；抽样；审计 | partial | seeded RNG pathways |
| R-WORLD-009 | D15 | 世界采用保真范围 | O-WORLD-01 | O-AI-02 | 1:1 | 配置；运行；扩展/收缩 | implemented | Game.active_regions |
| R-WORLD-010 | D15 | 日推进改变世界 | O-AI-03 | O-WORLD-01 | N:1 | 准备；处理；提交/阻塞 | implemented | process_day |
| R-PER-001 | D03 | 球员拥有能力档案 | O-PER-02 | O-PER-04 | 1:1 | 生成；发展；冻结于退役 | implemented | Player.attributes |
| R-PER-002 | D03 | 员工拥有能力档案 | O-PER-03 | O-PER-08 | 1:1 | 生成；发展；离职保留 | implemented | Staff.attributes |
| R-PER-003 | D03 | 经理拥有职业档案 | O-PER-01 | O-PER-05 | 1:1 | 创建；累计；职业结束 | implemented | Manager.career_stats/history |
| R-PER-004 | D09 | 经纪人代表球员 | O-PER-06 | O-PER-02 | 1:N | 接触；签约代理；活跃；终止 | proposed | 设计提案 |
| R-PER-005 | D15 | 经理受 AI 策略驱动 | O-PER-01 | O-AI-01 | 1:0..1 | 配置；运行；重评 | implemented | AI manager logic |
| R-CLUB-001 | D04 | 俱乐部位于国家 | O-CLUB-01 | O-WORLD-06 | N:1 | 成立；存续；迁移 | implemented | Team.country |
| R-CLUB-002 | D04 | 俱乐部拥有球队 | O-CLUB-01 | O-CLUB-02 | 1:N | 组建；参赛；重组/解散 | partial | 当前 Team 同时承担两概念；设计拆分 |
| R-CLUB-003 | D04 | 董事会治理俱乐部 | O-CLUB-03 | O-CLUB-01 | 1:1 | 组建；授权；复核；改组 | partial | board objective/finance support logic |
| R-CLUB-004 | D04 | 董事会向经理下达目标 | O-CLUB-03 | O-CLUB-04 | 1:N | 草拟；下达；复核；达成/失败 | implemented | board_objectives.rs |
| R-CLUB-005 | D04 | 目标评价经理 | O-CLUB-04 | O-PER-01 | N:1 | 下达；跟踪；评价 | implemented | firing.rs + board objectives |
| R-CLUB-006 | D04 | 岗位空缺属于俱乐部 | O-CLUB-05 | O-CLUB-01 | N:1 | 创建；开放；填补/取消 | implemented | Game.vacancies |
| R-CLUB-007 | D10 | 俱乐部拥有设施 | O-CLUB-01 | O-CLUB-06 | 1:N | 购置；使用；升级；退役 | implemented | Team.facilities |
| R-CLUB-008 | D11 | 球迷群体支持俱乐部 | O-CLUB-07 | O-CLUB-01 | N:1 | 认知；支持；活跃；疏离 | proposed | fan approval + 设计提案 |
| R-CLUB-009 | D11 | 媒体机构报道俱乐部 | O-CLUB-08 | O-CLUB-01 | N:N | 关注；报道；持续议题；衰减 | proposed | 新闻系统 + 设计提案 |
| R-CLUB-010 | D10 | 赞助商赞助俱乐部 | O-CLUB-09 | O-CLUB-01 | N:N | 接触；签约；激活；履约；续约/终止 | partial | Sponsorship |
| R-CLUB-011 | D04 | 俱乐部表达身份 | O-CLUB-01 | O-CLUB-10 | 1:1 | 定义；使用；演化 | implemented | Team media/colors/identity |
| R-CLUB-012 | D09 | 经理任职于俱乐部 | O-MKT-02 | O-CLUB-01 | N:1 | 接触；谈判；任职；受评估；离任 | partial | Manager.team_id + career history |
| R-CLUB-013 | D09 | 经理是任职关系当事人 | O-MKT-02 | O-PER-01 | N:1 | 候选；任职；离任 | partial | Manager career |
| R-CLUB-014 | D10 | 俱乐部持有预算 | O-CLUB-01 | O-FIN-01 | 1:1 | 设定；承诺；调整；结转 | implemented | Team budgets |
| R-CLUB-015 | D14 | 俱乐部接受许可审查 | O-CLUB-01 | O-FIN-11 | 1:N | 申请；审查；批准/整改；续期/撤销 | external-rule | UEFA licensing rules |
| R-COMP-001 | D06 | 赛事定义实例化赛季赛事 | O-COMP-01 | O-COMP-02 | 1:N | 定义；实例化；运行；归档 | implemented | competition definition builder |
| R-COMP-002 | D14 | 赛季赛事采用规则 | O-COMP-02 | O-COMP-09 | N:1 | 绑定；生效；赛季结束 | implemented | League.rules |
| R-COMP-003 | D06 | 赛季赛事包含阶段 | O-COMP-02 | O-COMP-03 | 1:N | 生成；开放；完成 | partial | group/knockout state |
| R-COMP-004 | D06 | 阶段包含分组 | O-COMP-03 | O-COMP-04 | 1:N | 抽签；比赛中；完成 | implemented | GroupState |
| R-COMP-005 | D06 | 阶段包含淘汰轮次 | O-COMP-03 | O-COMP-05 | 1:N | 生成；进行；完成 | implemented | KnockoutRoundState |
| R-COMP-006 | D06 | 赛季赛事安排赛程项 | O-COMP-02 | O-COMP-07 | 1:N | 排定；待赛；进行；完成/改期 | implemented | League.fixtures |
| R-COMP-007 | D06 | 球队参加赛季赛事 | O-CLUB-02 | O-COMP-02 | N:N | 取得资格；报名；参赛；结束 | implemented | League.team_ids |
| R-COMP-008 | D06 | 赛季赛事维护积分榜 | O-COMP-02 | O-COMP-08 | 1:N | 初始化；逐场更新；最终确认 | implemented | League.table |
| R-COMP-009 | D06 | 积分榜条目评价球队 | O-COMP-08 | O-CLUB-02 | N:1 | 创建；更新；锁定 | implemented | StandingEntry.team_id |
| R-COMP-010 | D06 | 赛事产生资格名额 | O-COMP-02 | O-COMP-06 | 1:N | 配置；暂定；确认；分配 | implemented | League.berths |
| R-COMP-011 | D06 | 资格名额授予球队 | O-COMP-06 | O-CLUB-02 | N:1 | 候选；确认；使用/放弃 | implemented | berth resolution |
| R-COMP-012 | D13 | 赛事评选赛季奖项 | O-COMP-02 | O-COMP-10 | 1:N | 候选；计算；颁发；归档 | implemented | season_awards.rs |
| R-COMP-013 | D12 | 国家队参加赛季赛事 | O-NAT-01 | O-COMP-02 | N:N | 资格；报名；参赛；结束 | implemented | world_cup/national_team modules |
| R-COMP-014 | D12 | 东道主关系指向国家 | O-NAT-04 | O-WORLD-06 | N:1 | 候选；确定；主办；归档 | implemented | WorldCupHostRecord |
| R-COMP-015 | D12 | 东道主关系对应赛事 | O-NAT-04 | O-COMP-02 | 1:1 | 确定；筹备；主办；完成 | partial | world cup history + 设计关联 |
| R-MATCH-001 | D05 | 赛程项兑现为比赛 | O-COMP-07 | O-MATCH-01 | 1:0..1 | 待赛；初始化；进行；结束 | implemented | live match manager |
| R-MATCH-002 | D05 | 比赛使用配置 | O-MATCH-01 | O-MATCH-02 | 1:1 | 构建；冻结；归档 | implemented | MatchConfig |
| R-MATCH-003 | D05 | 球队提交战术计划 | O-CLUB-02 | O-MATCH-03 | 1:N | 草拟；启用；调整；替换 | implemented | Team tactics |
| R-MATCH-004 | D05 | 球队提交比赛阵容 | O-CLUB-02 | O-MATCH-04 | 1:N | 选择；校验；提交；比赛后归档 | implemented | team_builder |
| R-MATCH-005 | D05 | 阵容采用战术计划 | O-MATCH-04 | O-MATCH-03 | N:1 | 绑定；比赛中调整；结束 | implemented | Match team data |
| R-MATCH-006 | D05 | 阵容包含角色分配 | O-MATCH-04 | O-MATCH-05 | 1:N | 分配；调整；解除 | implemented | MatchRoles |
| R-MATCH-007 | D05 | 角色分配指向球员 | O-MATCH-05 | O-PER-02 | N:1 | 分配；上场；换位/解除 | implemented | role mapping |
| R-MATCH-008 | D05 | 球员通过参与关系参加比赛 | O-PER-02 | O-MATCH-06 | 1:N | 入选；替补/首发；上场；离场；归档 | partial | stats/report + 设计提案 |
| R-MATCH-009 | D05 | 参与关系属于比赛 | O-MATCH-06 | O-MATCH-01 | N:1 | 注册；活跃；完成 | partial | match stats + 设计提案 |
| R-MATCH-010 | D05 | 比赛发生事件 | O-MATCH-01 | O-MATCH-07 | 1:N | 产生；确认；写入报告 | implemented | MatchEvent |
| R-MATCH-011 | D05 | 事件发生在区域 | O-MATCH-07 | O-MATCH-11 | N:1 | 定位；解析；归档 | implemented | Event zone |
| R-MATCH-012 | D05 | 球员参与比赛事件 | O-PER-02 | O-MATCH-07 | N:N | 发起/防守；解析；统计 | implemented | event participant ids |
| R-MATCH-013 | D05 | 比赛生成报告 | O-MATCH-01 | O-MATCH-08 | 1:1 | 累积；终场生成；提交 | implemented | MatchReport |
| R-MATCH-014 | D13 | 报告包含球员统计 | O-MATCH-08 | O-MATCH-09 | 1:N | 累积；汇总；归档 | implemented | MatchReport.player_stats |
| R-MATCH-015 | D13 | 报告包含球队统计 | O-MATCH-08 | O-MATCH-10 | 1:2 | 累积；汇总；归档 | implemented | MatchReport home/away stats |
| R-MATCH-016 | D05 | 定位球计划服务比赛 | O-MATCH-12 | O-MATCH-01 | N:1 | 指定；触发；执行/替换 | partial | SetPieceTakers |
| R-MATCH-017 | D05 | 比赛进入点球大战 | O-MATCH-01 | O-MATCH-13 | 1:0..1 | 触发；进行；决胜 | implemented | penalty shootout |
| R-MATCH-018 | D14 | 裁判执法比赛 | O-PER-07 | O-MATCH-01 | 1:N | 指派；执法；评价 | proposed | IFAB rules + 设计提案 |
| R-MATCH-019 | D06 | 比赛结果更新赛程项 | O-MATCH-08 | O-COMP-07 | 1:1 | 提交；校验；锁定 | implemented | apply_match_report |
| R-MATCH-020 | D06 | 比赛结果更新积分榜 | O-MATCH-08 | O-COMP-08 | 1:N | 读取结果；应用；重排 | implemented | league standings update |
| R-DEV-001 | D07 | 球队执行训练计划 | O-CLUB-02 | O-DEV-01 | 1:N | 制定；启用；执行；替换 | implemented | training.rs |
| R-DEV-002 | D07 | 训练计划包含小组 | O-DEV-01 | O-DEV-02 | 1:N | 组建；训练；调整 | implemented | TrainingGroup |
| R-DEV-003 | D07 | 球员加入训练小组 | O-PER-02 | O-DEV-02 | N:N | 分配；参与；调组 | implemented | TrainingGroup.player_ids |
| R-DEV-004 | D07 | 球员接受个人训练任务 | O-PER-02 | O-DEV-03 | 1:N | 分配；执行；复核；完成/变更 | partial | training_focus + 设计提案 |
| R-DEV-005 | D07 | 员工指导训练小组 | O-PER-03 | O-DEV-02 | N:N | 指派；执教；调整 | implemented | training coaching bonus |
| R-DEV-006 | D07 | 球员遭受伤病 | O-PER-02 | O-DEV-04 | 1:N | 发生；诊断；恢复；结束 | implemented | Player.injury |
| R-DEV-007 | D07 | 球员拥有体能状态 | O-PER-02 | O-DEV-05 | 1:1 | 初始化；消耗/恢复；退役冻结 | implemented | condition/fitness/fatigue |
| R-DEV-008 | D07 | 球员拥有士气核心 | O-PER-02 | O-DEV-06 | 1:1 | 初始化；受事件更新；衰减/恢复 | implemented | PlayerMoraleCore |
| R-DEV-009 | D07 | 球员提出议题 | O-PER-02 | O-DEV-07 | 1:N | 触发；待回应；解决/恶化；关闭 | implemented | PlayerIssue |
| R-DEV-010 | D11 | 经理向球员作出承诺 | O-PER-01 | O-DEV-08 | 1:N | 提出；有效；履行/违背；归档 | implemented | PlayerPromise |
| R-DEV-011 | D11 | 承诺面向球员 | O-DEV-08 | O-PER-02 | N:1 | 生效；等待；结算 | implemented | promise belongs to player |
| R-DEV-012 | D03 | 球员表现出特质 | O-PER-02 | O-DEV-09 | N:N | 获得；激活；保留/淡化 | implemented | Player.traits |
| R-DEV-013 | D07 | 伤病进入康复计划 | O-DEV-04 | O-DEV-10 | 1:0..1 | 诊断；计划；分阶段恢复；复出 | proposed | 设计提案 |
| R-DEV-014 | D07 | 设施支持训练计划 | O-CLUB-06 | O-DEV-01 | N:N | 可用；使用；升级影响 | implemented | facility effects |
| R-SCT-001 | D08 | 俱乐部发起考察任务 | O-CLUB-01 | O-SCT-01 | 1:N | 创建；执行；完成/取消 | implemented | scouting assignments |
| R-SCT-002 | D08 | 员工执行考察任务 | O-PER-03 | O-SCT-01 | 1:N | 指派；观察；报告；完成 | implemented | assignment.staff_id |
| R-SCT-003 | D08 | 考察任务观察球员 | O-SCT-01 | O-PER-02 | N:N | 发现；跟踪；完成/丢失 | implemented | assignment target |
| R-SCT-004 | D08 | 考察任务产生报告 | O-SCT-01 | O-SCT-02 | 1:N | 草稿；更新；发布；过期 | implemented | scout report message |
| R-SCT-005 | D08 | 报告基于观察证据 | O-SCT-02 | O-SCT-03 | 1:N | 采集；加权；引用；过期 | proposed | 设计提案 |
| R-SCT-006 | D08 | 青训任务搜索地区 | O-SCT-04 | O-WORLD-05 | N:1 | 选择；搜索；完成 | implemented | YouthScoutingRegion |
| R-SCT-007 | D08 | 青训任务产生招募批次 | O-SCT-04 | O-SCT-05 | 1:N | 搜索；发现；招募 | implemented | youth recruitment |
| R-SCT-008 | D08 | 候选名单包含球员 | O-SCT-06 | O-PER-02 | N:N | 加入；排序；接触/移除 | proposed | 设计提案 |
| R-MKT-001 | D09 | 球员以合同服务俱乐部 | O-MKT-01 | O-PER-02 | N:1 | 报价；签署；生效；履约；续约/到期/终止 | partial | Player contract fields |
| R-MKT-002 | D09 | 合同约束俱乐部 | O-MKT-01 | O-CLUB-01 | N:1 | 签署；履约；结束 | partial | team/player contract |
| R-MKT-003 | D14 | 球员注册于球队 | O-MKT-03 | O-CLUB-02 | N:1 | 申请；批准；有效；暂停/失效 | proposed | 设计提案 |
| R-MKT-004 | D14 | 注册资格面向球员 | O-MKT-03 | O-PER-02 | N:1 | 申请；有效；失效 | proposed | 设计提案 |
| R-MKT-005 | D14 | 注册资格限定赛事 | O-MKT-03 | O-COMP-02 | N:1 | 申请；赛事有效期；终止 | proposed | 设计提案 |
| R-MKT-006 | D09 | 转会报价指向球员 | O-MKT-04 | O-PER-02 | N:1 | 草拟；提交；接受/拒绝/撤回 | implemented | TransferOffer.player_id |
| R-MKT-007 | D09 | 转会谈判处理报价 | O-MKT-05 | O-MKT-04 | 1:N | 开启；多轮还价；达成/失败 | implemented | transfer negotiation |
| R-MKT-008 | D09 | 完成转会源于谈判 | O-MKT-06 | O-MKT-05 | 1:1 | 达成；执行；归档 | implemented | transfer execution |
| R-MKT-009 | D09 | 租借报价指向球员 | O-MKT-07 | O-PER-02 | N:1 | 提交；接受/拒绝；过期 | implemented | LoanOffer |
| R-MKT-010 | D09 | 租借报价转为生效租借 | O-MKT-07 | O-MKT-08 | 1:0..1 | 接受；生效；召回/到期 | implemented | loan execution |
| R-MKT-011 | D09 | 租借关系使用球员 | O-MKT-08 | O-PER-02 | N:1 | 加入；效力；返回 | implemented | ActiveLoan.player |
| R-MKT-012 | D09 | 续约会话更新合同 | O-MKT-09 | O-MKT-01 | N:1 | 开启；谈判；签署/失败 | implemented | renewals.rs |
| R-MKT-013 | D09 | 退出意图作用于合同 | O-MKT-10 | O-MKT-01 | N:1 | 设置；等待执行；清除/完成 | implemented | termination.rs |
| R-MKT-014 | D09 | 工作机会来自岗位空缺 | O-MKT-11 | O-CLUB-05 | N:1 | 发现；开放；填补/关闭 | implemented | job offers |
| R-MKT-015 | D09 | 经理申请工作机会 | O-MKT-12 | O-MKT-11 | N:1 | 提交；评估；接受/拒绝/撤回 | partial | JobApplicationResult |
| R-MKT-016 | D09 | 工作申请来自经理 | O-MKT-12 | O-PER-01 | N:1 | 提交；等待；结算 | partial | job application |
| R-FIN-001 | D10 | 合同产生工资承诺 | O-MKT-01 | O-FIN-03 | 1:N | 签署；周期到期；支付；结束 | partial | wage policy |
| R-FIN-002 | D10 | 财务交易改变预算和余额 | O-FIN-02 | O-FIN-01 | N:1 | 计划；发生；过账 | implemented | FinancialTransaction |
| R-FIN-003 | D10 | 赞助协议连接赞助商 | O-FIN-04 | O-CLUB-09 | N:1 | 谈判；签署；履约；结束 | partial | Sponsorship |
| R-FIN-004 | D10 | 赞助协议连接俱乐部 | O-FIN-04 | O-CLUB-01 | N:1 | 签署；生效；续约/终止 | implemented | Team.sponsorships |
| R-FIN-005 | D10 | 赞助协议包含奖金条件 | O-FIN-04 | O-FIN-05 | 1:N | 定义；跟踪；触发/过期 | implemented | Sponsorship bonuses |
| R-FIN-006 | D10 | 俱乐部发起营销活动 | O-CLUB-01 | O-FIN-06 | 1:N | 预览；批准；执行；结算 | implemented | marketing campaign |
| R-FIN-007 | D10 | 董事会向俱乐部提供支持 | O-FIN-07 | O-CLUB-01 | N:1 | 申请；评估；支付/拒绝 | implemented | board support |
| R-FIN-008 | D10 | 赛事产生奖金收入 | O-COMP-02 | O-FIN-08 | 1:N | 满足条件；确认；支付 | partial | financial transaction + 设计提案 |
| R-FIN-009 | D10 | 转会产生分期义务 | O-MKT-06 | O-FIN-09 | 1:N | 约定；到期；支付/违约 | proposed | 设计提案 |
| R-FIN-010 | D10 | 财务交易过账到账户 | O-FIN-02 | O-FIN-10 | N:N | 生成分录；过账；冲销/更正 | proposed | 设计提案：双重记账 |
| R-FIN-011 | D10 | 设施消耗俱乐部预算 | O-CLUB-06 | O-FIN-01 | N:1 | 预览；批准；扣款；升级 | implemented | club upgrade facility |
| R-NAR-001 | D11 | 消息附带玩家动作 | O-NAR-01 | O-NAR-02 | 1:0..N | 生成；可执行；执行/过期 | implemented | InboxMessage.action |
| R-NAR-002 | D11 | 消息送达经理 | O-NAR-01 | O-PER-01 | N:1 | 生成；未读；已读/处理 | implemented | inbox |
| R-NAR-003 | D11 | 新闻引用比赛报告 | O-NAR-03 | O-MATCH-08 | N:0..1 | 生成；发布；归档 | implemented | news/match_report.rs |
| R-NAR-004 | D11 | 传闻指向球员 | O-NAR-04 | O-PER-02 | N:1 | 出现；传播；证实/消散 | implemented | TransferRumour.player_id |
| R-NAR-005 | D11 | 新闻推动媒体议题 | O-NAR-03 | O-NAR-05 | N:N | 触发；强化；转向；衰减 | proposed | 设计提案 |
| R-NAR-006 | D11 | 媒体议题影响球迷群体 | O-NAR-05 | O-CLUB-07 | N:N | 曝光；解释；情绪变化；衰减 | proposed | 设计提案 |
| R-NAT-001 | D12 | 国家队代表国家 | O-NAT-01 | O-WORLD-06 | 1:1 | 建立；参赛；历史延续 | implemented | NationalTeam.country_code |
| R-NAT-002 | D12 | 国家队征召球员 | O-NAT-02 | O-PER-02 | N:1 | 预选；征召；报到；释放 | partial | national team squad logic |
| R-NAT-003 | D12 | 征召属于国家队 | O-NAT-02 | O-NAT-01 | N:1 | 选择；生效；结束 | partial | national team module |
| R-NAT-004 | D12 | 征召发生于国际窗口 | O-NAT-02 | O-NAT-03 | N:1 | 窗口开放；征召有效；释放 | proposed | 设计提案 |
| R-HIS-001 | D13 | 世界维护历史档案 | O-WORLD-01 | O-HIS-01 | 1:1 | 初始化；追加；封存 | implemented | Game.world_history |
| R-HIS-002 | D13 | 球队写入赛季记录 | O-CLUB-02 | O-HIS-02 | 1:N | 赛季开始；累计；赛季封存 | implemented | TeamSeasonRecord |
| R-HIS-003 | D13 | 球员拥有职业条目 | O-PER-02 | O-HIS-03 | 1:N | 开始赛季；累计；封存 | implemented | CareerEntry |
| R-HIS-004 | D13 | 球员拥有流动历史 | O-PER-02 | O-HIS-04 | 1:N | 事件发生；记录；永久保留 | implemented | movement_history |
| R-HIS-005 | D13 | 对抗关系连接球队 | O-HIS-05 | O-CLUB-02 | N:N | 形成；强化；维持；衰减 | partial | WorldRivalry 主要面向国家；设计扩展球队 |
| R-HIS-006 | D13 | 国家拥有排名记录 | O-WORLD-06 | O-HIS-06 | 1:N | 计算；发布；历史保留 | implemented | NationRankingRecord |
| R-HIS-007 | D13 | 比赛报告写入统计仓 | O-MATCH-08 | O-HIS-07 | N:1 | 生成；写入；查询 | implemented | StatsState |
