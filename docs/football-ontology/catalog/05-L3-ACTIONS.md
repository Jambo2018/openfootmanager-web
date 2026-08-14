# L3 可执行动作目录

动作表达有权限的干预，必须写清执行者、目标、前置条件、成本和效果。

> 生成源：[ontology.json](../ontology.json)。请修改机器可读源后运行 `node tools/build.mjs`，不要手工改生成目录。

| 编码 | 对象域 | 动作 | 执行者 | 目标 | 前置条件 | 成本 | 效果 | 实现状态 | 证据 |
|---|---|---|---|---|---|---|---|---|---|
| A-TIME-001 | D15 | 推进一天 | 经理/系统 | O-WORLD-01 | 不存在必须处理的阻塞器 | 时间前进且部分机会不可逆 | 执行完整日推进 | implemented | process_day |
| A-TIME-002 | D15 | 推进到下一关键事件 | 经理 | O-WORLD-02 | 世界可推进 | 跨越多个日周期 | 在比赛或待处理消息前停止 | implemented | advance/catchup flow |
| A-TIME-003 | D01 | 保存世界 | 经理/系统 | O-WORLD-01 | 无未提交事务 | 存储与短暂等待 | 写入原子快照和版本信息 | implemented | save system |
| A-TAC-001 | D05 | 选择阵型 | 经理/AI 经理 | O-MATCH-03 | 拥有球队战术权限 | 熟悉度与位置适配代价 | 改变区域人数与动作选择 | implemented | team tactics services |
| A-TAC-002 | D05 | 设置持球阶段战术 | 经理/AI 经理 | O-MATCH-03 | 拥有战术权限 | 复杂度与体能消耗 | 改变组织、宽度、节奏和推进 | implemented | TacticsPhaseSettings |
| A-TAC-003 | D05 | 设置无球阶段战术 | 经理/AI 经理 | O-MATCH-03 | 拥有战术权限 | 压迫体能和空间风险 | 改变防线、压迫、盯人和形状 | implemented | TacticsPhaseSettings |
| A-TAC-004 | D05 | 分配球员角色 | 经理/AI 经理 | O-MATCH-05 | 球员在球队且位置合法 | 不熟悉角色的执行损失 | 改变比赛动作倾向 | implemented | MatchRoles |
| A-TAC-005 | D05 | 提交首发与替补 | 经理/AI 经理 | O-MATCH-04 | 比赛待开始且阵容满足安全规则 | 球员疲劳与其他球员满意度 | 确定比赛参与者 | implemented | live match team builder |
| A-TAC-006 | D05 | 设置定位球主罚者 | 经理 | O-MATCH-12 | 主罚者在阵容中 | 机会分配 | 改变定位球参与者 | implemented | SetPieceTakers |
| A-TAC-007 | D05 | 现场执行换人 | 经理/AI 经理 | O-MATCH-06 | 比赛进行中、替补可用、名额允许 | 换人名额 | 改变场上人员、体能和角色 | implemented | MatchCommand::Substitute |
| A-TAC-008 | D05 | 现场调整战术 | 经理/AI 经理 | O-MATCH-03 | 比赛进行中 | 即时理解与结构转换风险 | 后续分钟采用新战术 | implemented | MatchCommand tactics |
| A-TAC-009 | D05 | 切换比赛模式 | 经理 | O-MATCH-01 | 比赛尚未结束 | 不同观察粒度 | 即时或现场模拟 | implemented | MatchMode |
| A-TRN-001 | D07 | 设置团队训练重点 | 经理/教练 | O-DEV-01 | 拥有训练权限 | 其他能力发展的机会成本 | 改变训练收益分布 | implemented | TrainingFocus |
| A-TRN-002 | D07 | 设置训练强度 | 经理/教练 | O-DEV-01 | 拥有训练权限 | 疲劳与伤病风险 | 改变成长和恢复 | implemented | TrainingIntensity |
| A-TRN-003 | D07 | 设置每周训练日程 | 经理/教练 | O-DEV-01 | 赛程上下文可见 | 训练与休息时间互斥 | 确定每日训练/恢复 | implemented | TrainingSchedule |
| A-TRN-004 | D07 | 组建训练小组 | 经理/教练 | O-DEV-02 | 球员和教练可用 | 教练容量 | 改变教练加成与发展重点 | implemented | TrainingGroup |
| A-TRN-005 | D07 | 设置个人训练重点 | 经理/教练 | O-DEV-03 | 球员可训练 | 个人负荷和其他属性机会成本 | 改变目标属性成长权重 | implemented | Player.training_focus |
| A-TRN-006 | D07 | 安排恢复/轮休 | 经理/教练 | O-DEV-05；O-DEV-10 | 球员可用或康复中 | 减少训练或比赛贡献 | 降低疲劳和复发风险 | partial | training recovery + 设计提案 |
| A-TRN-007 | D07 | 委派训练 | 经理 | O-PER-03；O-DEV-01 | 有合格员工 | 放弃逐项控制 | AI 教练按能力和政策执行 | implemented | ai_training.rs |
| A-SCT-001 | D08 | 创建球员考察任务 | 经理/首席球探 | O-SCT-01 | 球探可用、目标合法 | 球探时间 | 开始累积信息 | implemented | scouting services |
| A-SCT-002 | D08 | 取消考察任务 | 经理/首席球探 | O-SCT-01 | 任务未完成 | 已有时间沉没 | 释放球探容量 | implemented | scouting assignment control |
| A-SCT-003 | D08 | 定义招募需求 | 经理/体育总监 | O-SCT-06 | 明确位置、角色或年龄缺口 | 组织注意力 | 候选人围绕同一需求排序 | proposed | 设计提案 |
| A-SCT-004 | D08 | 加入/移出候选名单 | 经理/球探 | O-SCT-06 | 球员已被发现 | 无直接现金成本 | 改变后续跟踪集合 | proposed | 设计提案 |
| A-SCT-005 | D08 | 创建青训考察任务 | 经理/青训主管 | O-SCT-04 | 地区和目标有效 | 员工和时间 | 未来产生青训招募 | implemented | YouthScoutingAssignment |
| A-SCT-006 | D08 | 签入青训球员 | 经理/青训主管 | O-SCT-05；O-PER-02 | 招募批次可用、阵容允许 | 名额与培养资源 | 球员进入俱乐部 | implemented | youth recruitment |
| A-CTR-001 | D09 | 提交球员转会报价 | 经理/体育总监 | O-MKT-04 | 目标可转会、窗口和预算允许 | 潜在转会费和谈判时间 | 开启/推进谈判 | implemented | transfers/mod.rs |
| A-CTR-002 | D09 | 接受转会报价 | 卖方经理/AI | O-MKT-04 | 报价有效 | 失去球员 | 进入交易执行 | implemented | TransferNegotiationDecision |
| A-CTR-003 | D09 | 拒绝转会报价 | 卖方经理/AI | O-MKT-04 | 报价有效 | 可能影响球员和市场关系 | 结束或等待新报价 | implemented | TransferNegotiationDecision |
| A-CTR-004 | D09 | 提出转会还价 | 卖方经理/AI | O-MKT-05 | 谈判仍可继续 | 谈判轮次和失败风险 | 更新要价 | implemented | transfer negotiation |
| A-CTR-005 | D09 | 出售球员 | 经理/体育总监 | O-MKT-06；O-PER-02 | 报价接受、合同与窗口允许 | 阵容深度 | 获得转会收入并改变归属 | implemented | transfers/execution.rs |
| A-CTR-006 | D09 | 提交租借报价 | 经理/体育总监 | O-MKT-07 | 球员可外租、窗口允许 | 费用、工资分担和谈判时间 | 开启租借决策 | implemented | loan offer |
| A-CTR-007 | D09 | 接受租借报价 | 所属队经理/AI | O-MKT-07 | 报价有效且安全检查通过 | 暂时失去球员 | 创建生效租借 | implemented | LoanOfferDecision |
| A-CTR-008 | D09 | 召回外租球员 | 所属队经理 | O-MKT-08 | 合同允许召回 | 关系和使用队计划 | 提前结束租借 | implemented | loan recall |
| A-CTR-009 | D09 | 向自由球员报价 | 经理/体育总监 | O-MKT-01；O-PER-02 | 球员自由且预算允许 | 工资和阵容名额 | 可能建立新合同 | implemented | free_agent.rs |
| A-CTR-010 | D09 | 提出合同续约 | 经理/体育总监 | O-MKT-09 | 球员属于俱乐部且不在阻塞期 | 未来工资承诺 | 开启或推进续约 | implemented | renewals.rs |
| A-CTR-011 | D09 | 委派批量续约 | 经理 | O-MKT-09；O-PER-03 | 设置委派选项 | 放弃逐案控制 | 员工按工资政策处理 | implemented | delegated_renewals.rs |
| A-CTR-012 | D09 | 设置合同退出意图 | 经理 | O-MKT-10 | 球员有有效合同 | 球员关系与阵容计划影响 | 进入出售/到期/终止路径 | implemented | contracts/termination.rs |
| A-CTR-013 | D09 | 立即终止球员合同 | 经理 | O-MKT-01 | 支付解约成本且安全检查通过 | 解约金和阵容损失 | 球员立即离队 | implemented | terminate_contract_now |
| A-CTR-014 | D14 | 注册球员参加赛事 | 经理/行政员工 | O-MKT-03 | 合同有效、窗口和名单规则允许 | 注册名额 | 球员获得参赛资格 | proposed | 设计提案 |
| A-STF-001 | D03 | 招聘员工 | 经理 | O-PER-03；O-MKT-01 | 岗位、工资预算和候选人允许 | 工资和岗位名额 | 增加组织能力 | implemented | staff hiring |
| A-STF-002 | D03 | 解雇/解约员工 | 经理 | O-PER-03；O-MKT-01 | 拥有权限并承担成本 | 解约成本和能力损失 | 员工离开俱乐部 | implemented | staff services |
| A-STF-003 | D03 | 调整员工职责 | 经理 | O-PER-03；O-DEV-02；O-SCT-01 | 员工能力与岗位允许 | 容量分配 | 改变训练、考察或医疗效率 | partial | staff role + 设计提案：细粒度职责 |
| A-FIN-001 | D10 | 查看财务健康与动作预览 | 经理 | O-FIN-01；O-FIN-02 | 俱乐部可查询 | 无直接成本 | 获得预算、工资和行动影响信息 | implemented | FinanceActionPreviews |
| A-FIN-002 | D10 | 申请董事会财务支持 | 经理 | O-FIN-07 | 财务压力与申请冷却允许 | 董事会信任或未来约束 | 可能增加资金 | implemented | BoardSupportResult |
| A-FIN-003 | D10 | 发起赞助提案 | 经理/商业员工 | O-FIN-04 | 赞助机会可用 | 谈判时间和权益承诺 | 可能建立新赞助 | implemented | SponsorPitchPreview/Result |
| A-FIN-004 | D10 | 执行营销活动 | 经理/商业员工 | O-FIN-06 | 预算足够 | 现金 | 产生商业回报和关注 | implemented | MarketingCampaignResult |
| A-FIN-005 | D10 | 升级俱乐部设施 | 经理/董事会 | O-CLUB-06 | 资金足够且未达上限 | 现金与长期回收期 | 提高设施等级 | implemented | upgrade_facility |
| A-FIN-006 | D10 | 设置工资政策 | 经理/董事会 | O-FIN-01；O-FIN-03 | 拥有预算权限 | 限制签约灵活性 | 约束续约和新签合同 | partial | contract_wage_policy.rs + 设计提案：玩家政策 |
| A-GOV-001 | D04 | 回应董事会目标 | 经理 | O-CLUB-04 | 目标处于可回应阶段 | 信誉承诺 | 改变期望或支持 | partial | board objectives + 设计提案：交互回应 |
| A-GOV-002 | D09 | 申请经理职位 | 经理 | O-MKT-12 | 职位开放且声望资格允许 | 机会与声誉 | 进入俱乐部评估 | implemented | job application |
| A-GOV-003 | D09 | 接受工作机会 | 经理 | O-MKT-11；O-MKT-02 | 机会有效 | 结束原任职或改变职业路径 | 建立新任职 | implemented | job offer response |
| A-GOV-004 | D09 | 拒绝工作机会 | 经理 | O-MKT-11 | 机会有效 | 失去当前机会 | 关闭机会 | implemented | job offer response |
| A-GOV-005 | D04 | 辞去经理职位 | 经理 | O-MKT-02 | 当前在职 | 收入、声望和项目连续性 | 结束任职并进入自由身 | implemented | career flow |
| A-MSG-001 | D11 | 回应球员议题 | 经理 | O-DEV-07；O-NAR-02 | 消息未过期且选项有效 | 承诺或关系影响 | 改变议题、士气和承诺 | implemented | player_events/responses.rs |
| A-MSG-002 | D11 | 回应随机经营事件 | 经理 | O-NAR-01；O-NAR-02 | 事件等待回应 | 取决于选项 | 改变财务、关系或球员状态 | implemented | random_events/responses.rs |
| A-MSG-003 | D11 | 标记消息已读/归档 | 经理 | O-NAR-01 | 消息存在 | 无直接成本 | 改变工作队列可见状态 | implemented | inbox services |
| A-MED-001 | D07 | 设置伤员复出门槛 | 经理/医疗员工 | O-DEV-10 | 球员处于康复计划 | 复出速度与复发风险取舍 | 改变可上场日期和风险 | proposed | 设计提案 |
| A-MEDIA-001 | D11 | 公开回应媒体议题 | 经理/俱乐部 | O-NAR-05 | 议题活跃 | 信誉承诺和二次传播风险 | 改变议题解释和球迷情绪 | proposed | 设计提案 |
