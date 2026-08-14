# L2 对象目录

对象具有稳定身份；状态可随时间变化；每个对象都标注实现状态和证据。

> 生成源：[ontology.json](../ontology.json)。请修改机器可读源后运行 `node tools/build.mjs`，不要手工改生成目录。

| 编码 | 对象域 | 对象 | 定义 | 关键状态 | 实现状态 | 证据 |
|---|---|---|---|---|---|---|
| O-WORLD-01 | D01 | 足球世界 | 一个可保存、可推进且具有稳定规则版本的完整足球宇宙。 | 当前日期；激活区域；内容包锁定；世界历史 | implemented | src-tauri/crates/ofm_core/src/game.rs:Game |
| O-WORLD-02 | D01 | 游戏时钟 | 世界中所有比赛、合同和周期事件共享的单调日期。 | 当前 UTC 日期；下一推进边界 | implemented | src-tauri/crates/ofm_core/src/clock.rs:GameClock |
| O-WORLD-03 | D01 | 赛季上下文 | 描述当前赛季阶段和转会窗口状态的时间上下文。 | 赛季阶段；窗口状态；赛季编号 | implemented | src-tauri/crates/domain/src/season.rs:SeasonContext |
| O-WORLD-04 | D01 | 转会窗口 | 允许特定转会和注册动作发生的时间区间。 | 开放；关闭；开始日；结束日 | implemented | src-tauri/crates/domain/src/season.rs:TransferWindowContext |
| O-WORLD-05 | D02 | 足球地区 | 用于激活范围、洲际赛事和人才环境的地理足球范围。 | 激活状态；所属洲足联；声望 | partial | src-tauri/crates/ofm_core/src/generator/definitions.rs:WorldRegionDefinition |
| O-WORLD-06 | D02 | 国家 | 球队、人员和国家队身份所依附的国家单位。 | 国家代码；地区；足球身份 | implemented | src-tauri/crates/ofm_core/src/generator/package.rs:CountryDef |
| O-WORLD-07 | D12 | 洲际足联 | 组织洲际赛事和国家资格流的足球治理范围。 | 成员国；赛事集合 | implemented | src-tauri/crates/ofm_core/src/generator/package.rs:ConfederationDef |
| O-WORLD-08 | D01 | 世界数据包 | 定义世界、俱乐部、球员、赛事和资源的可版本化内容包。 | 包编号；格式版本；依赖；校验状态 | implemented | src-tauri/crates/ofm_core/src/generator/package.rs:WorldPackage |
| O-WORLD-09 | D14 | 规则集版本 | 决定比赛、赛事、合同和存档语义的一组版本化规则。 | 规则版本；生效赛季；兼容范围 | partial | src-tauri/crates/domain/src/league.rs:CompetitionRules；设计提案：跨系统 RuleSet |
| O-WORLD-10 | D15 | 派生随机流 | 由世界种子、子系统、日期、对象和用途派生的可重放随机序列。 | 主种子；流用途；抽样索引 | partial | 当前各系统存在 seeded RNG 路径；设计提案：统一随机用途编号 |
| O-PER-01 | D03 | 经理 | 制定竞技和资源决策并拥有职业生涯的人员。 | 声望；满意度；球迷认可；当前球队；警告阶段 | implemented | src-tauri/crates/domain/src/manager.rs:Manager |
| O-PER-02 | D03 | 球员 | 拥有位置、能力、状态、合同和职业历史的竞技主体。 | 能力；潜力；体能；士气；伤病；合同；市场状态 | implemented | src-tauri/crates/domain/src/player.rs:Player |
| O-PER-03 | D03 | 员工 | 以教练、球探、理疗等岗位为俱乐部提供专业能力的人员。 | 岗位；属性；合同；市场状态 | implemented | src-tauri/crates/domain/src/staff.rs:Staff |
| O-PER-04 | D03 | 球员能力档案 | 技术、心理、身体和守门等可用于训练与比赛解析的能力集合。 | 技术属性；心理属性；身体属性；门将属性 | implemented | src-tauri/crates/domain/src/player.rs:PlayerAttributes |
| O-PER-05 | D03 | 经理职业档案 | 经理的任职、比赛、胜负、奖杯和声望演进记录。 | 比赛统计；奖杯；任职历史 | implemented | src-tauri/crates/domain/src/manager.rs:ManagerCareerStats |
| O-PER-06 | D09 | 球员经纪人 | 代表球员参与合同和转会谈判、影响信息与期望的主体。 | 客户名单；佣金偏好；关系；市场声誉 | proposed | 设计提案：现实合同关系所需，当前源码无独立经纪人 |
| O-PER-07 | D14 | 裁判 | 被指派执法比赛并产生判罚事件的比赛官员。 | 资格；判罚倾向；体能；近期表现 | proposed | IFAB Laws of the Game；设计提案：当前比赛引擎无裁判对象 |
| O-PER-08 | D03 | 员工能力档案 | 训练、考察、医疗和管理等专业能力集合。 | 教练能力；考察能力；医疗能力；专长 | implemented | src-tauri/crates/domain/src/staff.rs:StaffAttributes |
| O-CLUB-01 | D04 | 俱乐部 | 拥有球队、人员、财务、设施、身份和治理关系的足球组织。 | 声望；财务；设施；身份；竞技记录 | implemented | src-tauri/crates/domain/src/team.rs:Team 当前兼具俱乐部与球队状态 |
| O-CLUB-02 | D04 | 球队 | 代表俱乐部参加比赛和赛事的竞技单位。 | 阵容；战术；训练；状态；近期战绩 | implemented | src-tauri/crates/domain/src/team.rs:Team |
| O-CLUB-03 | D04 | 董事会 | 设定目标、预算、耐心和经理授权的治理主体。 | 信任；风险容忍；支持意愿；战略偏好 | partial | src-tauri/crates/ofm_core/src/board_objectives.rs；设计提案：独立 Board 对象 |
| O-CLUB-04 | D04 | 董事会目标 | 带类型、目标值、期限和评价结果的治理承诺。 | 目标类型；目标值；进度；达成状态 | implemented | src-tauri/crates/ofm_core/src/game.rs:BoardObjective |
| O-CLUB-05 | D04 | 岗位空缺 | 尚未由经理或员工占据、可以进入招聘市场的岗位。 | 球队；岗位；开放日期；候选状态 | implemented | src-tauri/crates/ofm_core/src/game.rs vacancies；src-tauri/crates/ofm_core/src/job_offers.rs |
| O-CLUB-06 | D10 | 设施 | 训练、青训、医疗或场地等长期能力资产。 | 类型；等级；升级成本；维护状态 | implemented | src-tauri/crates/domain/src/team.rs:Facilities |
| O-CLUB-07 | D11 | 球迷群体 | 具有规模、忠诚、期待和情绪差异的支持者群体。 | 规模；忠诚；期待；情绪；购票倾向 | proposed | 当前仅有 manager.fan_approval；设计提案：利益相关者分群 |
| O-CLUB-08 | D11 | 媒体机构 | 生产报道、传闻和议题并影响可见信息的外部主体。 | 受众；议题偏好；可信度；关系 | proposed | 当前存在 NewsArticle 但无媒体主体；设计提案 |
| O-CLUB-09 | D11 | 赞助商 | 通过商业关系向俱乐部提供收入并要求权益与成绩的组织。 | 品牌目标；预算；关系满意度 | partial | src-tauri/crates/domain/src/team.rs:Sponsorship 当前未独立赞助商 |
| O-CLUB-10 | D04 | 俱乐部身份 | 俱乐部的名称、颜色、媒体资源、地区与足球风格认同。 | 名称；颜色；徽标；主场；风格 | implemented | src-tauri/crates/domain/src/team.rs:TeamMedia,TeamColors；src-tauri/crates/ofm_core/src/football_identity.rs |
| O-COMP-01 | D06 | 赛事定义 | 描述赛事类型、范围、赛制、参赛选择和规则的版本化模板。 | 类型；范围；赛制；参与者选择器；规则 | implemented | src-tauri/crates/ofm_core/src/generator/competition_def.rs:CompetitionDefinition |
| O-COMP-02 | D06 | 赛季赛事实例 | 某赛季实际运行的联赛、杯赛或国际赛事状态。 | 赛季；参赛队；赛程；积分榜；阶段 | implemented | src-tauri/crates/domain/src/league.rs:League |
| O-COMP-03 | D06 | 赛事阶段 | 联赛、分组、淘汰、决赛等赛事内部阶段。 | 类型；顺序；开始/完成状态 | partial | src-tauri/crates/domain/src/league.rs group/knockout state；设计提案：统一 Stage |
| O-COMP-04 | D06 | 分组 | 拥有成员、积分榜和阶段状态的赛事小组。 | 成员；积分榜；完成状态 | implemented | src-tauri/crates/domain/src/league.rs:GroupState |
| O-COMP-05 | D06 | 淘汰轮次 | 包含对阵、回合和晋级状态的淘汰赛轮次。 | 轮次；对阵；回合；晋级者 | implemented | src-tauri/crates/domain/src/league.rs:KnockoutRoundState |
| O-COMP-06 | D06 | 资格名额 | 由一项赛事或排名向另一赛事分配的参赛资格。 | 来源；目标赛事；名次规则；确认状态 | implemented | src-tauri/crates/domain/src/league.rs:Berth |
| O-COMP-07 | D06 | 赛程比赛项 | 赛事日历中主客队、日期和状态确定的一场计划比赛。 | 主客队；日期；赛事；状态；结果 | implemented | src-tauri/crates/domain/src/league.rs:Fixture |
| O-COMP-08 | D06 | 积分榜条目 | 球队在赛事中的场次、胜平负、得失球和积分汇总。 | 排名；积分；得失球；近期变化 | implemented | src-tauri/crates/domain/src/league.rs:StandingEntry |
| O-COMP-09 | D14 | 赛事规则 | 决定比赛、排名、换人、名单和阶段推进的赛事约束。 | 积分规则；换人规则；名单规则；排名规则 | implemented | src-tauri/crates/domain/src/league.rs:CompetitionRules |
| O-COMP-10 | D13 | 赛季奖项 | 按赛季和赛事评选的球员或经理荣誉。 | 奖项类型；候选人；获奖者；依据 | implemented | src-tauri/crates/ofm_core/src/season_awards.rs:SeasonAwards |
| O-MATCH-01 | D05 | 比赛 | 两支球队在规则和时间约束下进行、产生比分和事件的竞技实例。 | 阶段；分钟；比分；控球方；结束状态 | implemented | src-tauri/crates/engine/src/live_match/mod.rs:LiveMatchState |
| O-MATCH-02 | D05 | 比赛配置 | 比赛双方、场地、随机种子和赛事规则的不可变输入。 | 主客队；比赛日期；规则；随机种子 | implemented | src-tauri/crates/engine/src/types.rs:MatchConfig |
| O-MATCH-03 | D05 | 战术计划 | 球队阵型、风格、角色及持球/无球阶段参数。 | 阵型；比赛风格；阶段设置；熟悉度 | implemented | src-tauri/crates/domain/src/team.rs:TacticsPhaseSettings；src-tauri/crates/engine/src/types.rs:TacticsConfig |
| O-MATCH-04 | D05 | 比赛阵容 | 某场比赛的首发、替补、位置和职责集合。 | 首发；替补；位置；可用状态 | implemented | src-tauri/crates/ofm_core/src/live_match_manager/team_builder.rs |
| O-MATCH-05 | D05 | 角色分配 | 球员在比赛计划中的足球角色与职责关系。 | 球员；位置；角色；职责 | implemented | src-tauri/crates/domain/src/team.rs:MatchRoles |
| O-MATCH-06 | D05 | 比赛参与 | 球员在一场比赛中的入选、上场、离场、分钟和位置历史。 | 上场分钟；当前状态；位置；评分 | partial | 现有 MatchReport/PlayerMatchStats 可推导；设计提案：一等参与关系 |
| O-MATCH-07 | D05 | 比赛事件 | 带分钟、区域、参与者、类型和结果的比赛事实。 | 分钟；事件类型；区域；危险度；结果 | implemented | src-tauri/crates/engine/src/event.rs:MatchEvent |
| O-MATCH-08 | D05 | 比赛报告 | 汇总比分、球队统计、球员统计、进球和关键事件的结果对象。 | 比分；球队统计；球员统计；进球详情 | implemented | src-tauri/crates/engine/src/report.rs:MatchReport |
| O-MATCH-09 | D13 | 球员单场统计 | 球员在单场比赛中的动作、贡献、纪律和评分汇总。 | 分钟；传射；对抗；评分 | implemented | src-tauri/crates/engine/src/report.rs:PlayerMatchStats |
| O-MATCH-10 | D13 | 球队单场统计 | 球队在单场比赛中的控球、射门、传球、犯规等汇总。 | 控球；射门；传球；犯规；预期威胁 | implemented | src-tauri/crates/engine/src/report.rs:TeamStats |
| O-MATCH-11 | D05 | 球场区域 | 比赛引擎用于组织攻防推进的五个语义区域。 | 区域类型；控球态势；人数与能力对比 | implemented | src-tauri/crates/engine/src/types.rs:Zone |
| O-MATCH-12 | D05 | 定位球计划 | 点球、任意球、角球等定位球的主罚者和安排。 | 主罚者；类型；优先级 | partial | src-tauri/crates/engine/src/live_match/mod.rs:SetPieceTakers |
| O-MATCH-13 | D05 | 点球大战 | 淘汰赛平局后按顺序执行的点球决胜状态。 | 轮次；主罚顺序；比分；突然死亡 | implemented | src-tauri/crates/engine/src/live_match/mod.rs:PenaltyShootoutSnapshot |
| O-DEV-01 | D07 | 球队训练计划 | 按星期安排训练重点、强度和恢复的团队计划。 | 重点；强度；日程；生效周期 | implemented | src-tauri/crates/domain/src/team.rs:TrainingSchedule；src-tauri/crates/ofm_core/src/training.rs |
| O-DEV-02 | D07 | 训练小组 | 按位置或发展目的组织球员与教练的训练单位。 | 成员；教练；重点 | implemented | src-tauri/crates/domain/src/team.rs:TrainingGroup |
| O-DEV-03 | D07 | 个人训练任务 | 球员在特定周期接受的个人重点、负荷与教练分配。 | 重点；负荷；教练；完成度 | partial | Player.training_focus + Team training；设计提案：显式 Assignment |
| O-DEV-04 | D07 | 伤病事件 | 有类型、严重度、发生日和预期恢复日的球员不可用状态。 | 类型；严重度；恢复日；可用性 | implemented | src-tauri/crates/domain/src/player.rs:Injury |
| O-DEV-05 | D07 | 体能状态 | 条件、比赛体能、疲劳与可承受负荷的动态集合。 | condition；match_fitness；fatigue；可用性 | implemented | src-tauri/crates/domain/src/player.rs:Player |
| O-DEV-06 | D07 | 士气核心 | 由比赛时间、合同、球队表现和关系等来源构成的士气状态。 | 总士气；来源分量；近期记忆 | implemented | src-tauri/crates/domain/src/player.rs:PlayerMoraleCore |
| O-DEV-07 | D07 | 球员议题 | 需要经理回应、可能改变关系和士气的球员问题。 | 类别；严重度；期限；解决状态 | implemented | src-tauri/crates/domain/src/player.rs:PlayerIssue |
| O-DEV-08 | D11 | 球员承诺 | 经理向球员作出的带类型、期限和履行状态的承诺。 | 类型；期限；履行状态；信任影响 | implemented | src-tauri/crates/domain/src/player.rs:PlayerPromise |
| O-DEV-09 | D03 | 球员特质 | 影响具体比赛动作倾向或行为模式的稳定足球特征。 | 特质类型；激活条件 | implemented | src-tauri/crates/domain/src/player.rs:PlayerTrait |
| O-DEV-10 | D07 | 康复计划 | 把伤病、医疗资源、训练限制和复出门槛连接起来的恢复关系。 | 阶段；负荷上限；预计复出；复发风险 | proposed | 当前仅有伤病恢复处理；设计提案：显式康复过程 |
| O-SCT-01 | D08 | 考察任务 | 球探对目标、地区或范围执行的有开始日、进度和状态的工作。 | 球探；目标；进度；状态 | implemented | src-tauri/crates/ofm_core/src/game.rs:ScoutingAssignment |
| O-SCT-02 | D08 | 球探报告 | 对球员能力、潜力、适配和风险的可见观察结果。 | 已知属性；建议；可靠度；更新时间 | implemented | src-tauri/crates/domain/src/message.rs:ScoutReportData |
| O-SCT-03 | D08 | 观察证据 | 报告背后的比赛、训练或背景观察样本及其偏差。 | 来源；样本量；时间；可靠度；偏差 | proposed | 设计提案：区分世界真值与球探证据 |
| O-SCT-04 | D08 | 青训考察任务 | 按地区和目标寻找青少年人才的长期任务。 | 地区；目标；周期；负责人 | implemented | src-tauri/crates/ofm_core/src/game.rs:YouthScoutingAssignment |
| O-SCT-05 | D08 | 青训招募批次 | 在特定日期和俱乐部产生的一批青训球员。 | 球员集合；日期；质量分布 | implemented | src-tauri/crates/ofm_core/src/scouting.rs:YouthRecruitmentEffect |
| O-SCT-06 | D08 | 候选名单 | 围绕明确阵容需求保存候选人、证据、排序和决策状态的集合。 | 需求；候选人；排序依据；状态 | proposed | 设计提案：当前可通过球员页筛选但无一等 Shortlist |
| O-MKT-01 | D09 | 劳动合同 | 球员或员工与俱乐部之间包含工资、期限、角色和义务的关系。 | 工资；开始/到期日；角色；履约状态 | partial | Player/Staff 合同字段；设计提案：统一一等合同对象 |
| O-MKT-02 | D09 | 经理任职关系 | 经理与俱乐部之间包含目标、信任、权限和任期的关系。 | 任期；信任；警告阶段；权限 | partial | Manager.team_id + career_history；设计提案：一等 Appointment |
| O-MKT-03 | D14 | 球员注册 | 球员代表特定球队参加特定赛事的资格关系。 | 赛事；名单；有效期；暂停状态 | proposed | FIFA/赛事注册规则边界；当前源码未独立建模 |
| O-MKT-04 | D09 | 转会报价 | 买方对球员所属方提出的金额和状态明确的交易提案。 | 买方；卖方；金额；状态；期限 | implemented | src-tauri/crates/domain/src/player.rs:TransferOffer |
| O-MKT-05 | D09 | 转会谈判 | 围绕转会价格和条件进行的多轮决策过程。 | 轮次；情绪；最新报价；结果 | implemented | src-tauri/crates/ofm_core/src/transfers/mod.rs:TransferNegotiationOutcome |
| O-MKT-06 | D09 | 已完成转会 | 球员所有权/注册和资金已完成转移的历史事实。 | 球员；两队；费用；日期 | implemented | src-tauri/crates/domain/src/league.rs:CompletedTransfer |
| O-MKT-07 | D09 | 租借报价 | 围绕临时使用球员提出的期限、费用与工资分担方案。 | 使用队；期限；费用；工资分担；状态 | implemented | src-tauri/crates/domain/src/player.rs:LoanOffer |
| O-MKT-08 | D09 | 生效租借关系 | 球员所属俱乐部、使用俱乐部和球员之间的三方临时关系。 | 开始/结束日；工资分担；出场；召回状态 | implemented | src-tauri/crates/domain/src/player.rs:ActiveLoan |
| O-MKT-09 | D09 | 续约会话 | 球员合同续约的轮次、反馈、冷却和最终结果。 | 轮次；状态；反馈；阻塞期；结果 | implemented | src-tauri/crates/domain/src/player.rs:ContractRenewalState |
| O-MKT-10 | D09 | 合同退出意图 | 俱乐部对某球员选择出售、到期或终止的明确计划。 | 意图类型；设置日；执行状态 | implemented | src-tauri/crates/domain/src/player.rs:ContractExitIntent |
| O-MKT-11 | D09 | 工作机会 | 可由经理评估、申请或接受的俱乐部岗位机会。 | 球队；吸引力；开放日；结果 | implemented | src-tauri/crates/ofm_core/src/job_offers.rs:JobOpportunity |
| O-MKT-12 | D09 | 工作申请 | 经理针对职位提交并由俱乐部评估的求职关系。 | 申请人；职位；评估；结果 | partial | src-tauri/crates/ofm_core/src/job_offers.rs:JobApplicationResult；设计提案：持久申请对象 |
| O-FIN-01 | D10 | 俱乐部预算 | 限制转会、工资和设施等资源承诺的管理额度。 | 转会预算；工资预算；已承诺；可用额度 | implemented | src-tauri/crates/domain/src/team.rs:Team finance fields |
| O-FIN-02 | D10 | 财务交易 | 带日期、类型、金额和说明的俱乐部资金变化事实。 | 类型；金额；日期；余额后值 | implemented | src-tauri/crates/domain/src/team.rs:FinancialTransaction |
| O-FIN-03 | D10 | 工资承诺 | 由有效合同产生的当前与未来工资义务。 | 周期金额；到期日；预算占用 | partial | 合同工资字段与 wage policy 可推导；设计提案：显式承诺流 |
| O-FIN-04 | D10 | 赞助协议 | 俱乐部获得基础收入和条件奖金的商业关系。 | 期限；基础金额；奖金条件；生效状态 | implemented | src-tauri/crates/domain/src/team.rs:Sponsorship |
| O-FIN-05 | D10 | 赞助奖金条件 | 成绩或事件满足后触发赞助额外支付的条件。 | 条件类型；目标值；金额；达成状态 | implemented | src-tauri/crates/domain/src/team.rs:SponsorshipBonusCriterion |
| O-FIN-06 | D10 | 营销活动 | 投入现金以影响商业回报和俱乐部关注的短期行动。 | 投入；预计回报；状态；实际结果 | implemented | src-tauri/crates/ofm_core/src/finances.rs:MarketingCampaignPreview/Result |
| O-FIN-07 | D10 | 董事会财务支持 | 在财务压力下向董事会申请并可能获得的额外资金。 | 申请金额；条件；接受状态 | implemented | src-tauri/crates/ofm_core/src/finances.rs:BoardSupportResult |
| O-FIN-08 | D10 | 奖金与赛事收入 | 由比赛、排名、晋级或奖项触发的现金收入。 | 来源赛事；金额；确认日；支付状态 | partial | 财务交易可记录；设计提案：独立 PrizePayment |
| O-FIN-09 | D10 | 分期付款义务 | 转会或设施交易产生的未来分期收付款计划。 | 本金；到期计划；已付；违约 | proposed | 设计提案：当前转会费用主要即时处理 |
| O-FIN-10 | D10 | 会计账户 | 用于双重记账区分现金、应收、负债、收入和费用的账户。 | 账户类型；余额；币种；限制 | proposed | 设计提案：当前为余额+交易流水，不是双重记账 |
| O-FIN-11 | D14 | 俱乐部许可 | 俱乐部参加特定赛事所需的竞技、设施、人员、法律和财务资格。 | 许可等级；审查状态；整改项；有效期 | external-rule | UEFA Club Licensing and Financial Sustainability Regulations 2025 |
| O-NAR-01 | D11 | 收件箱消息 | 向经理呈现事实、风险、截止日和可执行动作的工作项。 | 类别；优先级；已读；截止日；上下文 | implemented | src-tauri/crates/domain/src/message.rs:InboxMessage |
| O-NAR-02 | D11 | 消息动作 | 附着在消息上、带选项和前置条件的玩家回应入口。 | 动作类型；选项；是否已执行 | implemented | src-tauri/crates/domain/src/message.rs:MessageAction |
| O-NAR-03 | D11 | 新闻文章 | 引用比赛、转会、伤病或赛季事实的公共叙事投影。 | 类别；日期；标题；事实上下文 | implemented | src-tauri/crates/domain/src/news.rs:NewsArticle |
| O-NAR-04 | D11 | 转会传闻 | 关于潜在转会目标和兴趣的非确定公开信息。 | 球员；相关球队；可信度；日期 | implemented | src-tauri/crates/domain/src/league.rs:TransferRumour |
| O-NAR-05 | D11 | 媒体议题 | 围绕经理、球员或俱乐部形成、传播并衰减的公共叙事主题。 | 主题；情绪；覆盖；持续度 | proposed | 设计提案：当前新闻为文章列表，无独立议题状态 |
| O-NAT-01 | D12 | 国家队 | 代表国家参加国际比赛和世界赛事的球队。 | 国家；阵容；经理；排名；赛程 | implemented | src-tauri/crates/domain/src/national_team.rs:NationalTeam |
| O-NAT-02 | D12 | 国家队征召 | 国家队在国际窗口内选择球员并临时获得其服务的关系。 | 球员；窗口；状态；俱乐部影响 | partial | src-tauri/crates/ofm_core/src/national_team.rs；设计提案：显式 CallUp |
| O-NAT-03 | D12 | 国际比赛窗口 | 国家队比赛和球员征召被允许发生的时间区间。 | 开始/结束日；赛事；征召状态 | proposed | 现实足球日历边界；设计提案 |
| O-NAT-04 | D12 | 世界杯东道主关系 | 国家在特定届次承担世界赛事主办权的历史关系。 | 届次；国家；确定日 | implemented | src-tauri/crates/domain/src/world_history.rs:WorldCupHostRecord |
| O-HIS-01 | D13 | 世界历史档案 | 保存冠军、东道主、国家排名、奖项和重要历史事实的档案。 | 赛季记录；冠军记录；排名记录；奖项记录 | implemented | src-tauri/crates/domain/src/world_history.rs:WorldHistoryArchive |
| O-HIS-02 | D13 | 球队赛季记录 | 球队在某赛季的赛事、成绩和统计摘要。 | 赛季；赛事；成绩；排名 | implemented | src-tauri/crates/domain/src/team.rs:TeamSeasonRecord |
| O-HIS-03 | D13 | 球员职业条目 | 球员在某俱乐部和赛季的出场、进球和职业阶段记录。 | 赛季；球队；出场；进球 | implemented | src-tauri/crates/domain/src/player.rs:CareerEntry |
| O-HIS-04 | D13 | 球员流动条目 | 球员转会、租借、回归和自由离队的时间线事实。 | 类型；来源队；目标队；日期 | implemented | src-tauri/crates/domain/src/player.rs:PlayerMovementEntry |
| O-HIS-05 | D13 | 世界对抗关系 | 国家或球队之间具有历史强度和交锋记忆的竞争关系。 | 双方；强度；交锋历史 | implemented | src-tauri/crates/domain/src/world_history.rs:WorldRivalry |
| O-HIS-06 | D13 | 国家排名记录 | 国家队在特定日期或周期的世界排名历史。 | 国家；排名；日期；分数 | implemented | src-tauri/crates/domain/src/world_history.rs:NationRankingRecord |
| O-HIS-07 | D13 | 比赛统计仓 | 跨比赛保存球队和球员统计记录的世界状态。 | 球员记录；球队记录；更新日 | implemented | src-tauri/crates/domain/src/stats.rs:StatsState |
| O-AI-01 | D15 | 人工智能经理策略 | 决定 AI 球队战术、训练、市场和用人行为的策略画像。 | 性格；风险偏好；当前目标 | implemented | src-tauri/crates/engine/src/ai.rs:AiProfile；ofm_core AI modules |
| O-AI-02 | D15 | 世界保真范围 | 决定哪些地区、赛事和球队详细模拟或休眠推进的范围。 | 激活地区；激活赛事；激活球队 | implemented | src-tauri/crates/ofm_core/src/game.rs active_regions/active_competition_ids；src-tauri/crates/ofm_core/src/turn/dormant.rs |
| O-AI-03 | D15 | 日推进事务 | 把一天内比赛、训练、合同、财务、市场和叙事按阶段原子编排的运行单位。 | 日期；阶段；阻塞器；提交状态 | implemented | src-tauri/crates/ofm_core/src/turn/mod.rs:process_day |
