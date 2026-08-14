# 信号与因果规则目录

信号负责观测，规则负责传播；预测和替代指标不能伪装成直接事实。

> 生成源：[ontology.json](../ontology.json)。请修改机器可读源后运行 `node tools/build.mjs`，不要手工改生成目录。

## 信号目录

| 编码 | 类别 | 信号 | 公式 | 基础粒度 | 窗口 | 分子 | 分母 | 聚合维度 | 直接/替代 | 状态 |
|---|---|---|---|---|---|---|---|---|---|---|
| SIG-COV-001 | Coverage | 阵容位置覆盖率 | 有至少一名可用合格球员的位置数 / 战术所需位置数 | 球队-位置-日 | 当前 | 有合格可用球员的位置 | 战术要求的位置 | 球队；位置组 | direct | implemented |
| SIG-COV-002 | Coverage | 关键位置替补覆盖率 | 有两名及以上可用球员的关键位置 / 全部关键位置 | 球队-位置-日 | 当前 | 存在合格替补的位置 | 关键位置 | 球队 | direct | partial |
| SIG-COV-003 | Coverage | 可靠考察覆盖率 | 报告可靠度达到阈值的候选人 / 目标候选人 | 候选人-需求-日 | 30 天 | 可靠候选人 | 目标候选人 | 位置；地区；球探 | proxy | partial |
| SIG-COV-004 | Coverage | 合同风险覆盖率 | 已有续约/出售/到期意图的风险合同 / 未来 12 个月到期合同 | 合同-日 | 未来 12 个月 | 有明确意图的风险合同 | 风险合同 | 球队；角色；年龄组 | direct | implemented |
| SIG-COV-005 | Coverage | 训练计划覆盖率 | 具有有效团队和个人计划的可训练球员 / 可训练球员 | 球员-训练日 | 7 天 | 有计划球员 | 可训练球员 | 训练组；位置 | direct | implemented |
| SIG-COV-006 | Coverage | 可用员工岗位覆盖率 | 有在职合格员工的必需岗位 / 全部必需岗位 | 球队-员工岗位-日 | 当前 | 已填补必需岗位 | 必需岗位 | 球队；岗位 | direct | implemented |
| SIG-COV-007 | Coverage | 赛事注册覆盖率 | 已注册且可出场球员 / 计划参赛阵容球员 | 球员-赛事-注册窗 | 注册窗口 | 有效注册球员 | 计划球员 | 球队；赛事 | direct | proposed |
| SIG-COV-008 | Coverage | 青训地区覆盖率 | 有活跃青训任务的目标地区 / 全部目标地区 | 俱乐部-地区-周期 | 当前招募周期 | 活跃搜索地区 | 目标地区 | 俱乐部；洲 | direct | implemented |
| SIG-COV-009 | Coverage | 比赛数据覆盖率 | 已写入完整报告的完成比赛 / 全部完成比赛 | 比赛 | 赛季至今 | 完整报告比赛 | 完成比赛 | 赛事；球队 | direct | implemented |
| SIG-COV-010 | Coverage | 董事会目标可观测覆盖率 | 具有当前值和解释链的目标 / 全部有效目标 | 目标-复核日 | 当前复核周期 | 可计算目标 | 有效目标 | 球队；目标类型 | direct | partial |
| SIG-INT-001 | Intensity | 训练负荷强度 | 训练分钟 × 强度权重 × 个体负荷修正 | 球员-训练日 | 7 天 | 加权训练负荷 | 无 | 球员；训练组；球队 | direct | implemented |
| SIG-INT-002 | Intensity | 赛程密度 | 观察窗口内正式比赛数 / 窗口天数 × 7 | 球队-日 | 14/28 天 | 比赛场次 | 天数 | 球队；赛事 | direct | implemented |
| SIG-INT-003 | Intensity | 压迫负荷 | 高压迫分钟 × 压迫强度权重 × 无球行动量 | 球队-比赛 | 1 场/5 场 | 加权压迫分钟 | 比赛分钟 | 球队；阶段 | proxy | implemented |
| SIG-INT-004 | Intensity | 工资预算占用率 | 有效合同周期工资总额 / 工资预算 | 合同-球队-日 | 当前 | 工资承诺 | 工资预算 | 球队；角色；年龄组 | direct | implemented |
| SIG-INT-005 | Intensity | 转会预算承诺率 | 已完成和已接受待执行支出 / 转会预算 | 交易-球队-窗口 | 当前窗口 | 转会承诺 | 转会预算 | 球队 | direct | implemented |
| SIG-INT-006 | Intensity | 球探任务负载率 | 活跃考察任务 / 球探可并行任务容量 | 球探-日 | 当前 | 活跃任务 | 任务容量 | 球探；俱乐部 | direct | implemented |
| SIG-INT-007 | Intensity | 关键球员使用强度 | 最近窗口出场分钟 / 可用比赛分钟 | 球员-比赛 | 最近 28 天 | 出场分钟 | 可用比赛分钟 | 球员；位置 | direct | implemented |
| SIG-INT-008 | Intensity | 阵容轮换强度 | 相邻比赛首发变化人数 / 11 | 球队-相邻比赛 | 最近 5 场 | 首发变化 | 11 | 球队；赛事 | direct | implemented |
| SIG-INT-009 | Intensity | 营销投入强度 | 营销支出 / 期初可用现金或经营收入 | 活动-球队 | 30 天 | 营销支出 | 现金或收入基准 | 球队；活动 | direct | implemented |
| SIG-INT-010 | Intensity | 媒体关注强度 | 相关文章与传闻的衰减加权数量 | 议题-日 | 14 天 | 加权曝光 | 无 | 俱乐部；经理；球员；议题 | proxy | partial |
| SIG-TIM-001 | Time | 平均伤病缺阵天数 | Σ(恢复日-受伤日) / 伤病数 | 伤病事件 | 赛季至今 | 缺阵天数 | 伤病数 | 球员；球队；伤病类型 | direct | implemented |
| SIG-TIM-002 | Time | 比赛间恢复天数 | 本场日期 - 上次出场日期 | 球员-比赛 | 逐场 | 间隔天数 | 无 | 球员；球队 | direct | implemented |
| SIG-TIM-003 | Time | 转会谈判周期 | 谈判结束时间 - 首次报价时间 | 谈判 | 转会窗口 | 经过时间 | 无 | 俱乐部；目标类型；结果 | direct | partial |
| SIG-TIM-004 | Time | 续约决策周期 | 接受/失败/终止日 - 首轮续约日 | 续约会话 | 单会话 | 经过天数 | 无 | 球员；结果 | direct | implemented |
| SIG-TIM-005 | Time | 考察完成周期 | 任务完成日 - 任务开始日 | 考察任务 | 单任务 | 经过天数 | 无 | 球探；地区；目标 | direct | implemented |
| SIG-TIM-006 | Time | 岗位空缺持续时间 | 填补/当前日 - 空缺开放日 | 岗位空缺 | 单空缺 | 空缺天数 | 无 | 岗位；球队 | direct | implemented |
| SIG-TIM-007 | Time | 经理平均任期 | Σ任职天数 / 已结束任职数 | 经理任职 | 职业至今 | 任职天数 | 任职数 | 经理；联赛级别 | direct | implemented |
| SIG-TIM-008 | Time | 领先/落后持续分钟 | 比赛中处于领先或落后的分钟数 | 球队-比赛分钟 | 1 场/5 场 | 状态分钟 | 比赛分钟 | 球队；赛事 | direct | partial |
| SIG-TIM-009 | Time | 消息待处理时长 | 处理/当前时间 - 生成时间 | 消息 | 当前工作队列 | 等待时间 | 无 | 优先级；类别 | direct | implemented |
| SIG-TIM-010 | Time | 设施投资回收观察期 | 累计可归因增量价值达到升级成本所需时间 | 设施升级-周期 | 升级后多个赛季 | 回收时间 | 无 | 设施类型；俱乐部 | proxy | proposed |
| SIG-CON-001 | Conversion | 后场推进成功率 | 成功进入中场区域的后场控球 / 后场控球 | 控球回合 | 1 场/5 场 | 成功推进回合 | 后场控球回合 | 球队；战术；对手 | direct | implemented |
| SIG-CON-002 | Conversion | 进攻三区进入禁区率 | 进入禁区回合 / 进入进攻三区回合 | 控球回合 | 1 场/5 场 | 禁区回合 | 进攻三区回合 | 球队；侧翼/中路 | direct | implemented |
| SIG-CON-003 | Conversion | 射门转化率 | 进球 / 射门 | 射门 | 1 场/赛季 | 进球 | 射门 | 球员；球队；区域；射门类型 | direct | implemented |
| SIG-CON-004 | Conversion | 射正率 | 射正 / 射门 | 射门 | 1 场/赛季 | 射正 | 射门 | 球员；球队；区域 | direct | implemented |
| SIG-CON-005 | Conversion | 考察到正式接触转化率 | 进入正式报价的候选人 / 达到可靠阈值候选人 | 候选人-需求 | 转会窗口 | 正式接触候选人 | 可靠候选人 | 位置；球探；俱乐部 | direct | partial |
| SIG-CON-006 | Conversion | 转会报价接受率 | 接受报价 / 已结算报价 | 转会报价 | 转会窗口 | 接受报价 | 已接受+拒绝报价 | 买方；卖方；价格区间 | direct | implemented |
| SIG-CON-007 | Conversion | 续约成功率 | 成功续约会话 / 已结算续约会话 | 续约会话 | 赛季/12 个月 | 续约成功 | 已结算会话 | 球队；角色；轮次 | direct | implemented |
| SIG-CON-008 | Conversion | 青训招募入队率 | 签入青训球员 / 发现球员 | 青训招募批次 | 招募周期 | 签入人数 | 发现人数 | 地区；目标；俱乐部 | direct | implemented |
| SIG-CON-009 | Conversion | 工作申请成功率 | 接受申请 / 已结算申请 | 工作申请 | 经理职业/赛季 | 接受申请 | 已结算申请 | 经理声望带；俱乐部级别 | direct | implemented |
| SIG-CON-010 | Conversion | 领先转胜率 | 领先后最终获胜比赛 / 曾经领先比赛 | 球队-比赛 | 赛季 | 领先后获胜 | 曾领先比赛 | 球队；赛事；主客场 | direct | implemented |
| SIG-OUT-001 | Outcome | 每场积分 | 积分 / 已赛场次 | 球队-赛季赛事 | 赛季至今 | 积分 | 场次 | 球队；赛事 | direct | implemented |
| SIG-OUT-002 | Outcome | 目标加权完成度 | Σ目标完成度×权重 / Σ权重 | 董事会目标-复核期 | 复核周期 | 加权完成度 | 权重总和 | 球队；目标类型 | direct | implemented |
| SIG-OUT-003 | Outcome | 经理职位安全指数 | 目标、近期结果、声望和警告阶段的规则化评分 | 经理-日 | 滚动比赛与复核周期 | 规则分量 | 标准化区间 | 经理；球队 | proxy | implemented |
| SIG-OUT-004 | Outcome | 经营净现金变化 | 期末现金 - 期初现金（排除明确资本支持时另列） | 财务交易 | 周/月/赛季 | 现金变化 | 无 | 球队；交易类型 | direct | implemented |
| SIG-OUT-005 | Outcome | 财务健康等级 | 按余额、预算占用和压力阈值分类 | 球队-日 | 当前与近期趋势 | 规则输入 | 阈值 | 球队 | proxy | implemented |
| SIG-OUT-006 | Outcome | 球员价值实现率 | 竞技贡献估值 + 实际转会回收 - 工资与获取成本 / 总投入 | 球员-俱乐部任期 | 任期/职业 | 实现价值净额 | 总投入 | 球员；位置；年龄组 | proxy | partial |
| SIG-OUT-007 | Outcome | 伤病负担 | 伤病缺阵球员日 / 全体球员可用日 | 球员-日 | 30 天/赛季 | 伤病缺阵日 | 可用球员日 | 球队；位置；伤病类型 | direct | implemented |
| SIG-OUT-008 | Outcome | 承诺履行率 | 已履行承诺 / 已到期承诺 | 承诺 | 赛季/经理任期 | 履行承诺 | 已到期承诺 | 经理；承诺类型 | direct | implemented |
| SIG-OUT-009 | Outcome | 奖杯与资格产出 | 按赛事级别加权的冠军、升级和资格名额 | 球队-赛季 | 赛季/历史 | 加权荣誉 | 赛季或投入（可选） | 球队；经理；赛事 | direct | implemented |
| SIG-OUT-010 | Outcome | 球迷支持变化 | 期末球迷认可 - 期初球迷认可，并按事件贡献分解 | 经理/俱乐部-日 | 30 天/赛季 | 认可变化 | 无 | 俱乐部；经理；事件类型 | proxy | partial |

## 因果规则

| 编码 | 对象域 | 规则 | 公式 | 解释 | 动作 | 事件 | 状态 | 证据 |
|---|---|---|---|---|---|---|---|---|
| CR-MATCH-001 | D05 | 后场推进条件概率 | P(进入中场)=clamp(base + 出球技术 + 接应结构 + 战术适配 - 对手压迫 - 疲劳 + seeded_noise) | 同一阵型不会保证推进；参与球员、战术、对手和体能共同决定本次控球能否前进。 | A-TAC-001；A-TAC-002；A-TAC-004；A-TAC-005 | E-MATCH-004；E-MATCH-003 | implemented | engine/resolution.rs；zone_resolution.rs |
| CR-MATCH-002 | D05 | 高压迫的收益与成本 | 夺回增益=f(压迫强度,协同性,球员防守能力); 体能成本=g(强度,分钟,体能) | 压迫只在具体夺回球权分支增加优势，同时把成本写入球员体能，不能成为无成本全局加成。 | A-TAC-003；A-TAC-008 | E-MATCH-003；E-DEV-004 | implemented | PressingIntensity；player wear |
| CR-MATCH-003 | D05 | 射门结果解析 | P(进球)=sigmoid(射门者终结+机会质量+情境 - 门将扑救 - 防守压力) | 先决定能否形成射门，再决定射门结果，避免直接从控球掷骰到进球。 | A-TAC-002；A-TAC-004 | E-MATCH-007；E-MATCH-008 | implemented | engine shot resolution |
| CR-MATCH-004 | D05 | 换人即时效果 | 后续球队状态=旧场上状态-离场球员贡献+上场球员贡献+角色/熟悉度变化 | 换人只改变执行后的分钟，不回写此前事件；名额和阵容合法性必须满足。 | A-TAC-007 | E-MATCH-012 | implemented | live_match/substitution.rs |
| CR-MATCH-005 | D05 | 终场后统一提交 | 世界差异=apply(冻结比赛报告, 赛程规则, 球员磨损规则, 消息/新闻规则) | 隔离比赛引擎不直接修改领域世界，由桥接层在终场统一提交。 | A-TAC-009 | E-MATCH-015；E-MATCH-016 | implemented | ofm_core/turn/post_match.rs；engine isolation |
| CR-DEV-001 | D07 | 训练成长 | 成长量=f(训练重点,强度,教练加成,年龄,潜力空间,体能,seeded_noise) | 成长受潜力空间和恢复能力约束，训练越重并不总是越好。 | A-TRN-001；A-TRN-002；A-TRN-004；A-TRN-005 | E-DEV-001；E-DEV-002 | implemented | training.rs |
| CR-DEV-002 | D07 | 比赛磨损与伤病 | condition_loss=f(分钟,强度,球员体能); P(伤病)=base×疲劳修正×分钟修正×脆弱性 | 连续使用通过累积疲劳提高风险，伤病不是与比赛历史无关的弹窗。 | A-TAC-005；A-TAC-007；A-TRN-006 | E-DEV-004；E-MATCH-011；E-DEV-006 | implemented | player_wear.rs |
| CR-DEV-003 | D07 | 每日恢复 | 恢复量=f(休息天数,设施,伤病状态,年龄)-当日训练负荷 | 训练、比赛和休息共享同一体能存量，不能各自无视其他系统。 | A-TRN-003；A-TRN-006 | E-DEV-005；E-WORLD-003 | implemented | daily recovery/training |
| CR-DEV-004 | D03 | 年龄与退役 | 衰退概率/幅度=f(年龄,位置,能力,seed); 退役意愿=f(年龄,状态,职业阶段) | 不同位置和球员在不同年龄进入衰退，退役后保留历史但退出可用市场。 |  | E-DEV-003；E-DEV-013 | implemented | aging.rs |
| CR-DEV-005 | D07 | 球员回应结果 | 回应结果带=weighted_choice(回应选项,经理声望,球员性格/状态,关系记忆,seed) | 同一句回应对不同球员可能产生不同结果，但所有权重与随机抽样必须可审计。 | A-MSG-001 | E-DEV-009 | implemented | player_events/responses.rs |
| CR-DEV-006 | D11 | 承诺结算 | 若截止日条件满足→履行；否则→违背；影响按承诺类型和重要度进入士气核心 | 承诺不是文本装饰，而是带期限的关系义务。 | A-MSG-001 | E-DEV-010；E-DEV-011；E-DEV-012 | implemented | PlayerPromise |
| CR-SCT-001 | D08 | 考察进度与信息增益 | 信息增益=f(球探能力,任务天数,目标难度,地区熟悉度); 已知属性单调扩展或更新 | 考察改变玩家知识而非球员真实能力；未观察部分保持不确定。 | A-SCT-001；A-SCT-002 | E-SCT-001；E-SCT-003；E-SCT-004 | implemented | scouting.rs |
| CR-SCT-002 | D08 | 报告可靠度 | reliability=1-exp(-有效样本×球探判断/目标不确定性)×时效衰减 | 显示置信度和来源，避免报告把隐藏真值无成本复制给玩家。 | A-SCT-001；A-SCT-003 | E-SCT-002；E-SCT-003 | proposed | 设计提案 |
| CR-SCT-003 | D08 | 青训招募分布 | 招募质量分布=f(地区人才环境,设施,员工能力,搜索目标,seed) | 高投入提高分布而不是保证出现天才，目标会改变位置和特征构成。 | A-SCT-005；A-SCT-006；A-FIN-005 | E-SCT-005 | implemented | scouting/generator |
| CR-CTR-001 | D09 | 转会卖方决策 | 接受阈值=f(球员估值,合同期,阵容重要度,替代成本,卖方财务,市场竞争) | 卖方不是只按身价百分比决定，阵容安全和合同风险同样进入谈判。 | A-CTR-001；A-CTR-002；A-CTR-003；A-CTR-004 | E-MKT-001；E-MKT-002；E-MKT-003；E-MKT-004 | implemented | transfers/mod.rs；squad_safety.rs |
| CR-CTR-002 | D09 | 转会执行守恒 | 买方现金-=费用; 卖方现金+=费用; 球员归属=买方; 历史追加一次流动 | 归属、资金、报价状态和历史必须在同一执行边界提交。 | A-CTR-005 | E-MKT-005 | implemented | transfers/execution.rs |
| CR-CTR-003 | D09 | 租借发展价值 | 租借净价值=实际比赛分钟×环境质量+训练收益-关系/工资/召回成本 | 外租的目的不是自动成长；实际出场和环境必须决定结果。 | A-CTR-006；A-CTR-007；A-CTR-008 | E-MKT-007；E-MKT-008；E-MKT-009 | partial | loan reports + 设计显式承诺 |
| CR-CTR-004 | D09 | 续约接受与关系阻塞 | 接受=f(工资相对期望,期限,角色,球队声望,关系); 侮辱性报价→情绪压力与冷却 | 连续低报价会恶化关系，玩家不能无成本穷举对方底价。 | A-CTR-010；A-CTR-011 | E-MKT-010；E-MKT-011；E-MKT-012 | implemented | contracts/renewals.rs；helpers.rs |
| CR-CTR-005 | D09 | 阵容退出安全门 | 若退出后关键位置/人数低于安全阈值，则阻止或警告出售、租借、终止 | 市场动作必须先检查竞技可生存性，避免无意形成非法或不可比赛阵容。 | A-CTR-005；A-CTR-007；A-CTR-013 | E-MKT-005；E-MKT-007；E-MKT-014 | implemented | squad_safety.rs |
| CR-CTR-006 | D14 | 赛事注册门 | eligible=有效劳动合同∧窗口开放∧名单名额∧本土/年龄/赛事规则满足∧无禁赛 | 把合同、球队归属和赛事参赛资格分开，支持真实名单管理。 | A-CTR-014 | E-WORLD-004；E-WORLD-005 | proposed | 设计提案 + 外部赛事规则 |
| CR-FIN-001 | D10 | 工资政策门 | 允许签约⇔拟议工资账单≤工资预算×容忍系数 且财务健康未触发硬限制 | 所有自由签约和续约使用同一财务投影，避免不同入口绕过预算。 | A-CTR-009；A-CTR-010；A-FIN-006 | E-MKT-011；E-MKT-015 | implemented | contract_wage_policy.rs |
| CR-FIN-002 | D10 | 周期财务结算 | 期末余额=期初余额+收入交易-支出交易；按周触发工资和经营成本 | 当前实现是余额与交易流水；文档不把它误称为双重记账。 | A-TIME-001 | E-FIN-001；E-FIN-003；E-WORLD-003 | implemented | finances.rs |
| CR-FIN-003 | D10 | 赞助现金流 | 赞助收入=基础付款+Σ已满足且未支付的奖金条件 | 商业结果连接赞助协议和竞技事件，不能只在赛季随机加钱。 | A-FIN-003 | E-FIN-002；E-FIN-003；E-FIN-004 | implemented | Sponsorship |
| CR-FIN-004 | D10 | 设施投资规则 | 若现金≥升级成本且等级<上限，则现金-=成本、等级+=1；收益在后续训练/青训规则体现 | 升级不直接发放一次性能力点，而是改变未来过程效率。 | A-FIN-005 | E-CLUB-009 | implemented | club.rs |
| CR-FIN-005 | D10 | 财务压力到董事会支持 | 支持概率/金额=f(财务健康,俱乐部声望,近期支持,经理关系,需求缺口,seed) | 董事会支持是带条件的治理选择，不是无限提款。 | A-FIN-002 | E-FIN-006；E-FIN-007 | implemented | finances.rs |
| CR-GOV-001 | D04 | 董事会目标评价 | 评价=Σ目标完成度×权重 + 近期走势修正 + 财务纪律修正 | 不同目标共同决定信任，单场失利通常不应直接等于解雇。 | A-GOV-001 | E-CLUB-005；E-CLUB-006 | implemented | board_objectives.rs |
| CR-GOV-002 | D04 | 经理解雇门 | 若目标/结果信号连续跌破阈值→警告阶段升级；最终阶段仍未恢复→解雇 | 使用阶段状态提供可恢复路径和提前信号。 | A-TAC-001；A-CTR-005；A-GOV-005 | E-CLUB-002；E-CLUB-003 | implemented | firing.rs |
| CR-GOV-003 | D09 | 工作申请匹配 | 接受=f(经理声望,职业成绩,俱乐部级别,竞争候选人,职位紧迫度,seed) | 高声望增加机会但不保证接受，职位市场和对手候选共同影响。 | A-GOV-002；A-GOV-003；A-GOV-004 | E-MKT-016；E-MKT-017；E-MKT-018 | implemented | job_offers.rs |
| CR-COMP-001 | D06 | 积分榜更新守恒 | 完成一场比赛后双方场次各+1，胜平负互补，进失球互为镜像，积分按规则增加 | 积分榜由比赛结果确定性推导，任何不守恒都应阻止提交。 |  | E-COMP-005；E-MATCH-016 | implemented | league standings |
| CR-COMP-002 | D06 | 升降级与资格分配 | 赛季最终排名→按 BerthRule/升降级规则映射到下季赛事 | 资格名额是一等关系，连接不同赛事和赛季。 |  | E-COMP-010；E-COMP-011；E-COMP-012 | implemented | promotion.rs；BerthRule |
| CR-COMP-003 | D06 | 赛事阶段推进 | 当阶段所有必需赛程完成→按排名/对阵规则选择晋级者并生成下一阶段 | 阶段完成依赖赛程事实，不能由日历直接跳过未完成比赛。 |  | E-COMP-006；E-COMP-007；E-COMP-008 | implemented | group_stage.rs |
| CR-WORLD-001 | D15 | 日处理阶段顺序 | 租借→比赛/训练→休眠赛事→国家队→合同→财务→目标→球员事件→考察/市场→新闻→解雇/职位→时钟 | 阶段顺序是世界语义的一部分；同日系统不能依赖无意的容器遍历顺序。 | A-TIME-001 | E-WORLD-002；E-WORLD-003 | implemented | turn/mod.rs:process_day |
| CR-WORLD-002 | D15 | 活跃与休眠赛事保真 | 激活范围→详细模拟；范围外→休眠推进，但赛果、排名和资格总量保持一致 | 性能分层不能凭空产生或丢失赛事结果，升级为详细层时保留历史。 | A-TIME-002 | E-WORLD-010；E-COMP-005 | implemented | turn/dormant.rs |
| CR-WORLD-003 | D15 | 确定性随机派生 | subseed=Hash(world_seed, subsystem, date/event, entity, purpose) | 查询、日志或无关对象顺序变化不应改变比赛、转会或青训结果；当前需进一步统一。 | A-TIME-001 | E-WORLD-001；E-WORLD-002 | partial | seeded simulation paths + 设计统一随机流 |
| CR-NAT-001 | D12 | 国家队征召与俱乐部状态传播 | 征召期间球员进入国家队可用集合；比赛分钟/伤病在释放时回写俱乐部世界 | 同一球员不能被复制为两个无关状态，国际比赛负荷要回到俱乐部。 | A-TIME-001 | E-NAT-001；E-NAT-002；E-MATCH-016 | partial | national_team.rs + 设计显式征召关系 |
| CR-NAR-001 | D11 | 叙事引用事实 | 文章/消息=render(template_key, fact_refs, locale, visibility); 不允许反向改写原始事实 | 收件箱和新闻是事实投影；长期目标是每条叙事都保存因果和对象引用。 | A-MSG-001；A-MSG-002 | E-NAR-001；E-NAR-003 | partial | message/news builders + 设计因果引用 |
| CR-HIS-001 | D13 | 赛季历史归档 | 赛季结束→冻结冠军、球队记录、球员/经理奖项、升降级和国家记录的不可变条目 | 当前状态可以继续变化，但已结束赛季的历史事实只允许显式更正。 | A-TIME-002 | E-WORLD-007；E-COMP-009；E-COMP-013 | implemented | world_history/end_of_season |
