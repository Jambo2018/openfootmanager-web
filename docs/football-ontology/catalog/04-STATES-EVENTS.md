# L2 状态、事件与本体语句

事件在时间点改变状态；语句把对象、关系、状态、事件和对 L1 的影响连接起来。

> 生成源：[ontology.json](../ontology.json)。请修改机器可读源后运行 `node tools/build.mjs`，不要手工改生成目录。

## 事件目录

| 编码 | 对象域 | 事件 | 状态变化 | 实现状态 | 证据 |
|---|---|---|---|---|---|
| E-WORLD-001 | D01 | 足球世界创建 | 生成对象和稳定编号；设置日期、种子和激活范围 | implemented | Game::new / world generator |
| E-WORLD-002 | D15 | 一天推进开始 | 冻结今日上下文；启动日处理阶段 | implemented | process_day_with_capture |
| E-WORLD-003 | D15 | 一天推进提交 | 世界日期增加；消息和状态可见 | implemented | GameClock.advance_days |
| E-WORLD-004 | D01 | 转会窗口开放 | 允许窗口内交易和部分注册动作 | implemented | SeasonContext transfer window |
| E-WORLD-005 | D01 | 转会窗口关闭 | 阻止新的窗口内交易执行 | implemented | season context |
| E-WORLD-006 | D01 | 赛季开始 | 更新赛季阶段；生成/激活赛事与目标 | implemented | season_context/end_of_season |
| E-WORLD-007 | D01 | 赛季结束 | 结算赛事、奖项、升降级与历史 | implemented | end_of_season.rs |
| E-WORLD-008 | D01 | 内容包加载 | 合并世界定义；锁定包版本和哈希 | implemented | generator/package.rs |
| E-WORLD-009 | D14 | 规则版本生效 | 后续事件采用新规则；旧存档保持规则引用 | proposed | 设计提案 |
| E-WORLD-010 | D15 | 保真范围改变 | 地区/赛事进入详细或休眠模拟 | partial | active scope fields + 设计提案：显式事件 |
| E-CLUB-001 | D04 | 经理上任 | 建立任职关系；写入职业记录；关闭岗位空缺 | implemented | manager appointment/job offers |
| E-CLUB-002 | D04 | 经理收到警告 | 警告阶段升高；解雇风险增加 | implemented | firing.rs |
| E-CLUB-003 | D04 | 经理被解雇 | 结束任职；产生岗位空缺；经理回到工作市场 | implemented | firing.rs |
| E-CLUB-004 | D04 | 经理辞职 | 结束任职；产生岗位空缺 | implemented | manager career flow |
| E-CLUB-005 | D04 | 董事会目标下达 | 建立目标和评价窗口 | implemented | board_objectives.rs |
| E-CLUB-006 | D04 | 董事会目标复核 | 更新完成度、信任和警告 | implemented | board objective evaluation |
| E-CLUB-007 | D04 | 岗位空缺开放 | 职位进入经理/员工市场 | implemented | Game.vacancies |
| E-CLUB-008 | D04 | 岗位空缺填补 | 关闭空缺；建立任职或劳动关系 | implemented | ai_hiring/job_offers |
| E-CLUB-009 | D10 | 设施升级完成 | 扣除资金；提高设施等级和长期能力 | implemented | club.rs:upgrade_facility |
| E-CLUB-010 | D11 | 球迷抗议或抵制 | 支持度、收入和治理压力改变 | proposed | 设计提案 |
| E-CLUB-011 | D14 | 俱乐部许可批准 | 获得赛事参赛资格 | external-rule | UEFA licensing rules |
| E-CLUB-012 | D14 | 俱乐部许可拒绝/撤销 | 失去参赛资格并触发治理危机 | external-rule | UEFA licensing rules |
| E-COMP-001 | D06 | 球队取得赛事资格 | 加入参赛者集合 | implemented | berth/promotion resolution |
| E-COMP-002 | D06 | 赛事抽签或分组 | 确定小组或淘汰对阵 | implemented | group_stage.rs |
| E-COMP-003 | D06 | 赛程项排定 | 确定双方、日期和赛事归属 | implemented | schedule.rs |
| E-COMP-004 | D06 | 赛程项改期 | 改变比赛日期并重新评估冲突 | partial | fixture status/date fields；设计提案：显式改期事件 |
| E-COMP-005 | D06 | 积分榜更新 | 更新胜平负、得失球、积分和排名 | implemented | standing update |
| E-COMP-006 | D06 | 赛事阶段完成 | 确认晋级者或淘汰者 | implemented | group_stage.rs |
| E-COMP-007 | D06 | 球队晋级 | 进入下一阶段 | implemented | knockout/group progression |
| E-COMP-008 | D06 | 球队淘汰 | 结束本届赛事参与 | implemented | competition state |
| E-COMP-009 | D06 | 球队夺冠 | 写入冠军、奖杯、声望与奖金 | implemented | end_of_season/world_history |
| E-COMP-010 | D06 | 球队升级 | 下季进入更高等级赛事 | implemented | promotion.rs |
| E-COMP-011 | D06 | 球队降级 | 下季进入更低等级赛事 | implemented | promotion.rs |
| E-COMP-012 | D06 | 资格名额确认 | 球队获得目标赛事资格 | implemented | berth resolution |
| E-COMP-013 | D13 | 赛季奖项颁发 | 写入获奖者和历史 | implemented | season_awards.rs |
| E-MATCH-001 | D05 | 比赛初始化 | 冻结阵容、战术、配置和随机状态 | implemented | live_match_manager |
| E-MATCH-002 | D05 | 比赛开球 | 比赛阶段进入上半场；设置初始控球 | implemented | LiveMatchState |
| E-MATCH-003 | D05 | 控球权改变 | 切换进攻与防守方；进入转换 | implemented | match engine |
| E-MATCH-004 | D05 | 传球尝试 | 推进区域、维持或失去球权；累计统计 | implemented | EventType pass / resolution |
| E-MATCH-005 | D05 | 盘带尝试 | 突破、被抢断或制造犯规 | implemented | EventType dribble |
| E-MATCH-006 | D05 | 传中尝试 | 形成禁区对抗、射门或解围 | implemented | EventType cross |
| E-MATCH-007 | D05 | 射门发生 | 产生进球、扑救、封堵或射偏结果 | implemented | EventType shot |
| E-MATCH-008 | D05 | 进球确认 | 改变比分、球员统计和比赛态势 | implemented | GoalDetail/GoalEvent |
| E-MATCH-009 | D05 | 犯规发生 | 停止开放比赛并产生定位球/纪律结果 | implemented | engine/fouls.rs |
| E-MATCH-010 | D14 | 出示纪律牌 | 累计黄牌或罚下球员 | implemented | EventType card |
| E-MATCH-011 | D07 | 比赛中受伤 | 降低可用性并可能强制换人 | implemented | player_wear.rs |
| E-MATCH-012 | D05 | 换人执行 | 一名球员离场、一名球员上场；更新角色 | implemented | live_match/substitution.rs |
| E-MATCH-013 | D05 | 比赛中战术调整 | 替换后续动作解析参数 | implemented | MatchCommand tactics |
| E-MATCH-014 | D05 | 半场结束 | 进入中场阶段并允许调整 | implemented | MatchPhase |
| E-MATCH-015 | D05 | 比赛终场 | 冻结比分并生成完整报告 | implemented | LiveMatchState finish |
| E-MATCH-016 | D05 | 比赛报告提交世界 | 更新赛程、积分、球员状态、统计、消息与新闻 | implemented | turn/post_match.rs |
| E-MATCH-017 | D05 | 点球大战开始 | 进入点球轮次并确定主罚顺序 | implemented | live_match/penalty.rs |
| E-MATCH-018 | D05 | 点球大战决胜 | 确定淘汰赛胜者 | implemented | PenaltyShootoutSnapshot |
| E-DEV-001 | D07 | 训练日完成 | 更新球员能力、体能、疲劳和伤病风险 | implemented | training.rs |
| E-DEV-002 | D07 | 球员能力成长 | 一个或多个能力属性提高 | implemented | training/player rating |
| E-DEV-003 | D07 | 球员能力衰退 | 年龄或长期状态导致属性下降 | implemented | aging.rs |
| E-DEV-004 | D07 | 疲劳累积 | 降低 condition 并提高伤病风险 | implemented | player_wear.rs |
| E-DEV-005 | D07 | 体能恢复 | 提高 condition/fitness 或降低疲劳 | implemented | daily recovery |
| E-DEV-006 | D07 | 伤病诊断 | 设置伤病类型和恢复日期 | implemented | Injury |
| E-DEV-007 | D07 | 伤病康复 | 移除伤病并恢复可用性 | implemented | injury recovery |
| E-DEV-008 | D07 | 球员议题提出 | 创建待回应议题和消息 | implemented | player_events |
| E-DEV-009 | D07 | 经理回应球员 | 改变士气、信任、承诺或议题状态 | implemented | player_events/responses.rs |
| E-DEV-010 | D11 | 球员承诺建立 | 记录承诺类型与期限 | implemented | PlayerPromise |
| E-DEV-011 | D11 | 球员承诺履行 | 改善关系并关闭承诺 | implemented | promise resolution |
| E-DEV-012 | D11 | 球员承诺违背 | 降低士气/信任并产生新议题 | implemented | promise resolution |
| E-DEV-013 | D03 | 球员退役 | 移出可用市场和阵容；封存职业历史 | implemented | aging.rs |
| E-SCT-001 | D08 | 考察任务创建 | 分配球探、目标和周期 | implemented | scouting.rs |
| E-SCT-002 | D08 | 观察证据记录 | 增加报告样本和可靠度 | proposed | 设计提案 |
| E-SCT-003 | D08 | 球探报告更新 | 扩大已知属性并更新建议 | implemented | scouting progress/report |
| E-SCT-004 | D08 | 考察任务完成 | 冻结任务并发送最终报告 | implemented | scouting.rs |
| E-SCT-005 | D08 | 青训招募完成 | 新球员加入青训/一线世界 | implemented | YouthRecruitmentEffect |
| E-MKT-001 | D09 | 转会报价提交 | 创建待决策报价 | implemented | transfer offer |
| E-MKT-002 | D09 | 转会报价还价 | 提高谈判轮次并更新金额 | implemented | transfer negotiation |
| E-MKT-003 | D09 | 转会报价接受 | 允许进入执行/个人条款阶段 | implemented | transfer decision |
| E-MKT-004 | D09 | 转会报价拒绝 | 结束或冷却谈判 | implemented | transfer decision |
| E-MKT-005 | D09 | 转会完成 | 改变球队归属、预算、历史和市场状态 | implemented | transfers/execution.rs |
| E-MKT-006 | D09 | 租借报价提交 | 创建三方待决策方案 | implemented | LoanOffer |
| E-MKT-007 | D09 | 租借生效 | 改变临时球队归属和工资分担 | implemented | ActiveLoan |
| E-MKT-008 | D09 | 租借召回 | 提前结束使用关系并返回所属队 | implemented | loan recall |
| E-MKT-009 | D09 | 租借到期返回 | 结束租借并恢复所属队状态 | implemented | loan returns |
| E-MKT-010 | D09 | 续约会话开始 | 记录第一轮报价和期望 | implemented | propose_renewal |
| E-MKT-011 | D09 | 续约接受 | 更新合同期限、工资和角色 | implemented | renewals.rs |
| E-MKT-012 | D09 | 续约拒绝/阻塞 | 更新情绪、轮次和下次可谈日期 | implemented | renewal feedback |
| E-MKT-013 | D09 | 合同自然到期 | 结束劳动关系并成为自由身/离队 | implemented | contracts/expiry.rs |
| E-MKT-014 | D09 | 合同立即终止 | 支付解约成本并结束关系 | implemented | contracts/termination.rs |
| E-MKT-015 | D09 | 自由球员签约 | 建立新合同和球队归属 | implemented | contracts/free_agent.rs |
| E-MKT-016 | D09 | 工作机会生成 | 经理获得可评估职位 | implemented | job_offers.rs |
| E-MKT-017 | D09 | 工作申请接受 | 建立经理任职 | implemented | JobApplicationResult |
| E-MKT-018 | D09 | 工作申请拒绝 | 机会关闭或进入冷却 | implemented | JobApplicationResult |
| E-FIN-001 | D10 | 周期工资支付 | 扣除现金并写入工资交易 | implemented | finances.rs weekly finances |
| E-FIN-002 | D10 | 赞助协议签署 | 建立期限、基础收入和奖金条件 | implemented | SponsorPitchResult |
| E-FIN-003 | D10 | 赞助基础款支付 | 增加现金并记录交易 | implemented | finances.rs |
| E-FIN-004 | D10 | 赞助奖金触发 | 按成绩条件增加收入 | implemented | SponsorshipBonusCriterion |
| E-FIN-005 | D10 | 营销活动执行 | 扣除成本并产生商业回报 | implemented | MarketingCampaignResult |
| E-FIN-006 | D10 | 董事会支持批准 | 增加俱乐部资金并记录治理动作 | implemented | BoardSupportResult |
| E-FIN-007 | D10 | 财务健康降级 | 触发警告、限制或纠偏需求 | implemented | FinanceHealthLevel |
| E-FIN-008 | D10 | 分期款到期 | 产生应付/应收和现金压力 | proposed | 设计提案 |
| E-FIN-009 | D14 | 俱乐部许可财务审查 | 评价可持续性和逾期债务 | external-rule | UEFA 2025 financial sustainability rules |
| E-NAR-001 | D11 | 收件箱消息生成 | 向经理暴露事实和待办 | implemented | messages modules |
| E-NAR-002 | D11 | 消息动作执行 | 调用对应领域动作并关闭/更新消息 | implemented | message action handlers |
| E-NAR-003 | D11 | 新闻发布 | 公共事实进入新闻时间线 | implemented | news.rs |
| E-NAR-004 | D11 | 转会传闻出现 | 增加市场可见信息和关注 | implemented | TransferRumour |
| E-NAR-005 | D11 | 媒体议题衰减 | 降低关注和情绪影响 | proposed | 设计提案 |
| E-NAT-001 | D12 | 国家队征召发布 | 球员进入国家队阵容并影响俱乐部可用性 | partial | national_team.rs |
| E-NAT-002 | D12 | 国家队球员释放 | 球员返回俱乐部并保留疲劳/伤病 | partial | national team schedule |
| E-NAT-003 | D13 | 国家排名更新 | 写入新的国家排名记录 | implemented | NationRankingRecord |
| E-NAT-004 | D12 | 世界杯东道主确定 | 写入东道主历史和赛事配置 | implemented | world_cup.rs |

## 本体语句

| 编码 | 对象 | 关系 | 状态 | 事件 | 影响 | 可观察入口 | 状态 |
|---|---|---|---|---|---|---|---|
| S-MATCH-001 | O-PER-02 | R-MATCH-008 | condition 低、fatigue 高且近期分钟多 | E-MATCH-002 | 降低后续对抗/动作成功率，提高比赛中受伤概率 | 阵容页、体能警告、比赛报告 | implemented |
| S-MATCH-002 | O-MATCH-05 | R-MATCH-007 | 角色所需属性与球员优势一致或冲突 | E-MATCH-001 | 改变具体传球、盘带、射门和防守动作的选择与解析 | 战术页、球员属性、比赛事件 | implemented |
| S-MATCH-003 | O-MATCH-03 | R-MATCH-005 | 无球压迫强度高 | E-MATCH-003 | 提高部分区域夺回球权概率，同时加快体能消耗 | 战术设置、比赛事件、体能 | implemented |
| S-MATCH-004 | O-MATCH-11 | R-MATCH-011 | 进攻方在区域的人员、能力与战术合成占优 | E-MATCH-004 | 提高进入下一进攻区域的条件概率 | 事件区域、球队/球员统计 | implemented |
| S-MATCH-005 | O-MATCH-07 | R-MATCH-012 | 射门位置、球员终结、门将扑救和防守压力已确定 | E-MATCH-007 | 分支为进球、扑救、封堵或射偏 | 射门事件、危险度、比赛报告 | implemented |
| S-MATCH-006 | O-MATCH-06 | R-MATCH-009 | 替补可用且换人名额允许 | E-MATCH-012 | 改变后续球员能力、体能、角色和战术适配 | 现场比赛、换人记录 | implemented |
| S-MATCH-007 | O-MATCH-08 | R-MATCH-019 | 比分和事件已冻结 | E-MATCH-016 | 同时改变积分榜、统计、体能、士气、新闻和治理评价 | 赛程、积分榜、收件箱、新闻 | implemented |
| S-DEV-001 | O-DEV-01 | R-DEV-001 | 训练强度、球员体能与赛程间隔形成组合 | E-DEV-001 | 决定能力成长、疲劳和伤病风险的方向与幅度 | 训练页、体能、成长变化 | implemented |
| S-DEV-002 | O-PER-02 | R-PER-001 | 年龄、潜力和当前能力处于特定区间 | E-DEV-003 | 改变长期能力分布和市场价值 | 球员属性与历史 | implemented |
| S-DEV-003 | O-DEV-04 | R-DEV-006 | 伤病处于活跃且恢复日未到 | E-DEV-006 | 阻止训练/比赛选择并制造阵容缺口 | 球员状态、阵容警告 | implemented |
| S-DEV-004 | O-DEV-07 | R-DEV-009 | 球员议题待回应且具有严重度/期望 | E-DEV-009 | 改变士气、满意度、承诺与合同谈判环境 | 消息结果、球员士气 | implemented |
| S-DEV-005 | O-DEV-08 | R-DEV-011 | 承诺在期限内满足条件 | E-DEV-011 | 改善士气和未来沟通/续约关系 | 承诺状态、士气变化 | implemented |
| S-DEV-006 | O-DEV-08 | R-DEV-011 | 承诺到期但条件未满足 | E-DEV-012 | 降低士气、提高议题和离队风险 | 承诺消息、士气核心 | implemented |
| S-SCT-001 | O-SCT-01 | R-SCT-004 | 球探能力、距离、目标和已投入时间已知 | E-SCT-003 | 降低招募决策的不确定性，但不改变球员真值 | 球探报告 | implemented |
| S-SCT-002 | O-SCT-03 | R-SCT-005 | 证据样本小、过期或来自单一情境 | E-SCT-002 | 报告可能高估/低估能力、适配和风险 | 报告来源、样本和置信度 | proposed |
| S-SCT-003 | O-SCT-04 | R-SCT-006 | 地区、目标、员工能力和设施等级形成搜索环境 | E-SCT-005 | 改变新球员数量、位置和潜力分布 | 青训结果与任务设置 | implemented |
| S-CTR-001 | O-MKT-01 | R-MKT-001 | 剩余期限短、球员意愿和俱乐部意图已知 | E-MKT-001 | 改变卖方接受阈值和自由离队风险 | 合同页、报价反馈 | implemented |
| S-CTR-002 | O-MKT-04 | R-MKT-006 | 报价、球员价值、卖方需求和阵容安全形成差距 | E-MKT-003 | 决定接受、还价或拒绝分支 | 谈判反馈和财务预览 | implemented |
| S-CTR-003 | O-MKT-08 | R-MKT-011 | 承诺角色/出场与累计分钟不一致 | E-MKT-008 | 影响发展、关系和召回选择 | 租借报告、出场统计 | partial |
| S-CTR-004 | O-MKT-09 | R-MKT-012 | 工资、期限、角色与球员期望和队内参照比较 | E-MKT-012 | 改变接受、拒绝、情绪和阻塞期 | 续约反馈 | implemented |
| S-CTR-005 | O-MKT-10 | R-MKT-013 | 出售、到期或立即终止意图已设置 | E-MKT-013 | 决定到期处理、市场动作和阵容安全检查 | 合同意图和消息 | implemented |
| S-CTR-006 | O-MKT-03 | R-MKT-005 | 球员有合同但未在赛事有效名单中 | E-COMP-003 | 可以训练和领薪但不能代表球队参赛 | 注册名单和阵容校验 | proposed |
| S-FIN-001 | O-FIN-03 | R-FIN-001 | 当前和拟议工资接近或超过预算 | E-MKT-011 | 阻止新合同或要求出售/降薪 | 工资预算占用和财务投影 | implemented |
| S-FIN-002 | O-CLUB-06 | R-FIN-011 | 设施未达上限且现金足够 | E-CLUB-009 | 短期现金下降，长期训练/青训/医疗效果提高 | 升级预览、财务交易、设施等级 | implemented |
| S-FIN-003 | O-FIN-05 | R-FIN-005 | 赛事结果达到合同条件 | E-FIN-004 | 增加现金并提高协议实际价值 | 赞助详情和财务交易 | implemented |
| S-FIN-004 | O-FIN-01 | R-FIN-007 | 现金/预算压力与历史支持状态已知 | E-FIN-006 | 决定额外资金是否批准及其规模 | 财务健康、支持结果 | implemented |
| S-FIN-005 | O-FIN-09 | R-FIN-009 | 未来到期付款超过预计可用现金 | E-FIN-008 | 限制后续签约并可能触发违约/出售 | 未来付款日历和现金预测 | proposed |
| S-FIN-006 | O-FIN-11 | R-CLUB-015 | 逾期债务、可持续指标或证据不满足规则 | E-CLUB-012 | 俱乐部失去目标赛事资格 | 许可审查和整改项 | external-rule |
| S-GOV-001 | O-CLUB-04 | R-CLUB-005 | 加权目标完成度低于容忍区间且近期走势差 | E-CLUB-006 | 提高警告阶段或触发解雇 | 董事会目标与警告 | implemented |
| S-GOV-002 | O-PER-01 | R-MKT-016 | 经理声望与目标俱乐部级别存在匹配差距 | E-MKT-017 | 改变工作申请接受概率 | 经理档案与申请结果 | implemented |
| S-GOV-003 | O-MKT-02 | R-CLUB-012 | 经理任职被终止 | E-CLUB-003 | 俱乐部出现空缺、经理进入市场、AI 招聘启动 | 新闻、职位、经理档案 | implemented |
| S-COMP-001 | O-COMP-08 | R-MATCH-020 | 终场比分和赛事积分规则已确定 | E-COMP-005 | 改变排名、目标、资格和赛季叙事 | 积分榜和轮次摘要 | implemented |
| S-COMP-002 | O-COMP-06 | R-COMP-011 | 最终排名满足名额规则 | E-COMP-012 | 球队进入下季或洲际赛事 | 赛事资格和赛季总结 | implemented |
| S-COMP-003 | O-COMP-02 | R-COMP-007 | 球队位于降级区且赛季结束 | E-COMP-011 | 改变下季赛事、声望、目标和经济条件 | 赛季总结、新闻、预算 | implemented |
| S-COMP-004 | O-HIS-01 | R-HIS-001 | 赛事冠军已确认 | E-COMP-009 | 增加俱乐部/经理声望、奖金和历史记录 | 历史、奖项、新闻 | implemented |
| S-NAR-001 | O-NAR-01 | R-NAR-001 | 存在需要经理知晓或处理的领域事件 | E-NAR-001 | 让玩家获得信息并执行有权限的动作 | 收件箱 | implemented |
| S-NAR-002 | O-NAR-03 | R-NAR-003 | 文章引用已发生比赛/转会/伤病事实 | E-NAR-003 | 提供叙事而不改变原始事实 | 新闻文章及上下文 | partial |
| S-NAR-003 | O-NAR-04 | R-NAR-004 | 存在兴趣但交易尚未确认 | E-NAR-004 | 影响玩家关注和潜在竞争，但不改变球员归属 | 转会新闻/传闻 | implemented |
| S-NAT-001 | O-NAT-02 | R-NAT-002 | 球员被征召且处于国际窗口 | E-NAT-001 | 俱乐部短期不可使用球员，疲劳和伤病可返回俱乐部 | 国家队消息和赛程 | partial |
| S-HIS-001 | O-HIS-02 | R-HIS-002 | 球队拥有连续赛季成绩和荣誉记录 | E-WORLD-007 | 影响目标期望、工作机会和商业价值 | 俱乐部历史与声望 | partial |
