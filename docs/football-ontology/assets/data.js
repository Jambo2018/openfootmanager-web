window.FOOTBALL_ONTOLOGY = {
  "meta": {
    "schemaVersion": 1,
    "ontologyId": "open-foot-manager-football-ontology",
    "title": "足球经理完整业务本体",
    "version": "2026.08.13",
    "scope": "职业足球经理游戏：世界、赛事、比赛、人员、合同、市场、俱乐部经营、治理、叙事与历史",
    "method": "L0 目标；L1 可观察旅程；L2 对象、关系、状态和事件；L3 可执行动作；Signal 信号；Rule 因果规则",
    "statusLegend": {
      "implemented": "当前源码已有主要对象与行为",
      "partial": "已有部分状态或流程，但生命周期、规则或解释不完整",
      "proposed": "完整本体所需的设计提案，当前未实现",
      "external-rule": "现实足球规则边界，当前实现未完整覆盖"
    },
    "completenessBoundary": "对 OpenFoot Manager 当前及规划中的职业足球经理玩法完整；不声称覆盖足球法律、税务、医学和体育科学的全部现实细节。"
  },
  "domains": [
    {
      "id": "D01",
      "name": "世界与时间",
      "description": "存档世界、日期、赛季、地区、规则版本与数据包"
    },
    {
      "id": "D02",
      "name": "身份与地域",
      "description": "国家、地区、足球身份、名称和稳定标识"
    },
    {
      "id": "D03",
      "name": "人员与生涯",
      "description": "经理、球员、员工、职业记录与能力"
    },
    {
      "id": "D04",
      "name": "俱乐部与治理",
      "description": "俱乐部、球队、董事会、目标、岗位与授权"
    },
    {
      "id": "D05",
      "name": "比赛与战术",
      "description": "比赛、阵容、战术、区域、动作、事件与报告"
    },
    {
      "id": "D06",
      "name": "赛事与资格",
      "description": "赛事定义、赛季实例、阶段、积分、晋级和资格名额"
    },
    {
      "id": "D07",
      "name": "训练、健康与发展",
      "description": "训练计划、负荷、成长、体能、士气、伤病和恢复"
    },
    {
      "id": "D08",
      "name": "考察与青训",
      "description": "考察任务、观察证据、报告、青训搜索与招募"
    },
    {
      "id": "D09",
      "name": "合同、转会与租借",
      "description": "劳动关系、续约、报价、谈判、注册、转会和租借"
    },
    {
      "id": "D10",
      "name": "财务、商业与设施",
      "description": "预算、账本、工资、赞助、营销、奖金和设施"
    },
    {
      "id": "D11",
      "name": "利益相关者与叙事",
      "description": "球迷、媒体、赞助商、消息、新闻、传闻与承诺"
    },
    {
      "id": "D12",
      "name": "国家队与国际足球",
      "description": "国家队、征召、国际赛事、世界排名和东道主"
    },
    {
      "id": "D13",
      "name": "历史、统计与奖项",
      "description": "比赛统计、赛季记录、奖项、冠军和历史档案"
    },
    {
      "id": "D14",
      "name": "规则、许可与纪律",
      "description": "比赛规则、注册规则、纪律、许可和财务可持续性"
    },
    {
      "id": "D15",
      "name": "人工智能与世界运行",
      "description": "AI 经理策略、活跃/休眠保真度、随机流和日推进"
    }
  ],
  "journeys": [
    {
      "id": "L1-J01",
      "layer": "L1",
      "name": "俱乐部赛季成功循环",
      "domain": "D04",
      "status": "implemented",
      "evidence": [
        "src-tauri/crates/ofm_core/src/turn/mod.rs",
        "src-tauri/crates/ofm_core/src/end_of_season.rs",
        "设计：将并行系统组织为反馈旅程"
      ],
      "root": "season-start",
      "description": "从接手赛季目标到竞技、财务与治理结果，再进入下一赛季或经理离任。",
      "nodes": [
        {
          "id": "season-start",
          "name": "进入新赛季：目标、阵容、预算和赛程已知"
        },
        {
          "id": "season-plan",
          "name": "制定阵容、战术、训练和资源计划"
        },
        {
          "id": "season-execute",
          "name": "逐日执行训练、比赛、合同与市场动作"
        },
        {
          "id": "season-review",
          "name": "阶段复核竞技、财务和支持状态"
        },
        {
          "id": "season-adjust",
          "name": "补强、变阵、恢复或目标纠偏",
          "outcome": "RETRY"
        },
        {
          "id": "season-trust",
          "name": "董事会决定继续信任或警告"
        },
        {
          "id": "season-achieve",
          "name": "完成主要赛季目标",
          "outcome": "WIN"
        },
        {
          "id": "season-survive",
          "name": "未完全达标但保住职位并进入下一季",
          "outcome": "RETRY"
        },
        {
          "id": "season-fired",
          "name": "经理被解雇，进入求职旅程",
          "outcome": "RETRY"
        },
        {
          "id": "season-terminal",
          "name": "俱乐部不可持续或经理职业无法继续",
          "outcome": "LOST"
        }
      ],
      "edges": [
        {
          "from": "season-start",
          "to": "season-plan",
          "condition": "必须形成计划"
        },
        {
          "from": "season-plan",
          "to": "season-execute",
          "condition": "资源与权限允许"
        },
        {
          "from": "season-execute",
          "to": "season-review",
          "condition": "到达比赛/复核节点"
        },
        {
          "from": "season-review",
          "to": "season-adjust",
          "condition": "存在可恢复偏差"
        },
        {
          "from": "season-adjust",
          "to": "season-execute",
          "condition": "调整生效"
        },
        {
          "from": "season-review",
          "to": "season-trust",
          "condition": "目标严重偏离或到正式复核"
        },
        {
          "from": "season-trust",
          "to": "season-fired",
          "condition": "信任跌破解雇阈值"
        },
        {
          "from": "season-review",
          "to": "season-achieve",
          "condition": "完成目标且赛季结束"
        },
        {
          "from": "season-review",
          "to": "season-survive",
          "condition": "赛季结束且仍获信任"
        },
        {
          "from": "season-trust",
          "to": "season-terminal",
          "condition": "职业与俱乐部均无恢复路径"
        }
      ]
    },
    {
      "id": "L1-J02",
      "layer": "L1",
      "name": "一次控球到进球/失去球权",
      "domain": "D05",
      "status": "implemented",
      "evidence": [
        "src-tauri/crates/engine/src/engine/mod.rs",
        "src-tauri/crates/engine/src/engine/resolution.rs",
        "docs/MATCH_SIMULATION.md"
      ],
      "root": "possession",
      "description": "以控球为基础粒度，通过五区域与足球动作解析到进球、定位球或攻守转换。",
      "nodes": [
        {
          "id": "possession",
          "name": "球队获得控球"
        },
        {
          "id": "build-up",
          "name": "后场组织与出球"
        },
        {
          "id": "midfield",
          "name": "中场推进与对抗"
        },
        {
          "id": "final-third",
          "name": "进入进攻三区"
        },
        {
          "id": "box-entry",
          "name": "传中、直塞或突破进入禁区"
        },
        {
          "id": "shot",
          "name": "形成射门"
        },
        {
          "id": "goal",
          "name": "射门转化为进球",
          "outcome": "WIN"
        },
        {
          "id": "set-piece",
          "name": "获得定位球，重新组织进攻",
          "outcome": "RETRY"
        },
        {
          "id": "turnover",
          "name": "丢失球权并进入防守转换",
          "outcome": "RETRY"
        },
        {
          "id": "terminal-miss",
          "name": "本回合射偏/被扑且球权终止",
          "outcome": "LOST"
        }
      ],
      "edges": [
        {
          "from": "possession",
          "to": "build-up",
          "condition": "从可控区域开始"
        },
        {
          "from": "build-up",
          "to": "midfield",
          "condition": "传球/带球推进成功"
        },
        {
          "from": "build-up",
          "to": "turnover",
          "condition": "出球失败或被抢断"
        },
        {
          "from": "midfield",
          "to": "final-third",
          "condition": "中场对抗成功"
        },
        {
          "from": "midfield",
          "to": "set-piece",
          "condition": "对手犯规"
        },
        {
          "from": "final-third",
          "to": "box-entry",
          "condition": "最后传递/突破成功"
        },
        {
          "from": "final-third",
          "to": "turnover",
          "condition": "被封堵或选择失败"
        },
        {
          "from": "box-entry",
          "to": "shot",
          "condition": "获得射门窗口"
        },
        {
          "from": "shot",
          "to": "goal",
          "condition": "射门击败门将"
        },
        {
          "from": "shot",
          "to": "terminal-miss",
          "condition": "射偏、封堵或扑救后回合结束"
        },
        {
          "from": "set-piece",
          "to": "final-third",
          "condition": "定位球继续"
        }
      ]
    },
    {
      "id": "L1-J03",
      "layer": "L1",
      "name": "球员职业与价值生命周期",
      "domain": "D03",
      "status": "implemented",
      "evidence": [
        "src-tauri/crates/domain/src/player.rs",
        "src-tauri/crates/ofm_core/src/aging.rs",
        "src-tauri/crates/ofm_core/src/player_rating.rs"
      ],
      "root": "player-emerge",
      "description": "球员从生成/青训出现，经发展、比赛贡献和合同流动，直到退役与历史沉淀。",
      "nodes": [
        {
          "id": "player-emerge",
          "name": "球员进入可观察世界"
        },
        {
          "id": "player-evaluate",
          "name": "能力、潜力、位置与风险被评估"
        },
        {
          "id": "player-register",
          "name": "签约并取得参赛资格"
        },
        {
          "id": "player-develop",
          "name": "训练、比赛与恢复形成发展"
        },
        {
          "id": "player-contribute",
          "name": "在比赛和阵容中产生贡献"
        },
        {
          "id": "player-replan",
          "name": "外租、改角色、改训练或康复",
          "outcome": "RETRY"
        },
        {
          "id": "player-renew-sell",
          "name": "续约、出售或有计划退出"
        },
        {
          "id": "player-value-win",
          "name": "竞技或转会价值超过机会成本",
          "outcome": "WIN"
        },
        {
          "id": "player-loss",
          "name": "高成本低贡献或无偿流失",
          "outcome": "LOST"
        },
        {
          "id": "player-retire",
          "name": "退役并写入职业历史",
          "outcome": "WIN"
        }
      ],
      "edges": [
        {
          "from": "player-emerge",
          "to": "player-evaluate",
          "condition": "进入考察/青训/自由市场"
        },
        {
          "from": "player-evaluate",
          "to": "player-register",
          "condition": "决定引入且规则允许"
        },
        {
          "from": "player-register",
          "to": "player-develop",
          "condition": "加入阵容"
        },
        {
          "from": "player-develop",
          "to": "player-contribute",
          "condition": "获得适当训练与比赛"
        },
        {
          "from": "player-develop",
          "to": "player-replan",
          "condition": "发展停滞、伤病或角色不匹配"
        },
        {
          "from": "player-replan",
          "to": "player-develop",
          "condition": "新路径生效"
        },
        {
          "from": "player-contribute",
          "to": "player-renew-sell",
          "condition": "合同/阵容节点到来"
        },
        {
          "from": "player-renew-sell",
          "to": "player-value-win",
          "condition": "续约或交易价值合理"
        },
        {
          "from": "player-renew-sell",
          "to": "player-loss",
          "condition": "谈判失败或价值崩失"
        },
        {
          "from": "player-contribute",
          "to": "player-retire",
          "condition": "达到退役阶段"
        }
      ]
    },
    {
      "id": "L1-J04",
      "layer": "L1",
      "name": "考察到签约的招募旅程",
      "domain": "D08",
      "status": "implemented",
      "evidence": [
        "src-tauri/crates/ofm_core/src/scouting.rs",
        "src-tauri/crates/ofm_core/src/transfers/mod.rs",
        "src-tauri/crates/domain/src/message.rs"
      ],
      "root": "need",
      "description": "从识别阵容缺口到建立证据、谈判、注册和整合的完整招募漏斗。",
      "nodes": [
        {
          "id": "need",
          "name": "识别位置、角色或年龄结构缺口"
        },
        {
          "id": "search",
          "name": "设定考察范围并发现候选人"
        },
        {
          "id": "evidence",
          "name": "累积观察证据和可靠度"
        },
        {
          "id": "shortlist",
          "name": "按适配、潜力、成本和风险排序"
        },
        {
          "id": "approach",
          "name": "询价、报价并进入谈判"
        },
        {
          "id": "renegotiate",
          "name": "修改结构、换目标或等待窗口",
          "outcome": "RETRY"
        },
        {
          "id": "agreement",
          "name": "俱乐部与球员条款达成一致"
        },
        {
          "id": "registered",
          "name": "完成签约、转会和注册",
          "outcome": "WIN"
        },
        {
          "id": "failed",
          "name": "被拒、预算不足或目标转投他队",
          "outcome": "LOST"
        },
        {
          "id": "bad-fit",
          "name": "签约后发现证据偏差，进入整合/退出",
          "outcome": "RETRY"
        }
      ],
      "edges": [
        {
          "from": "need",
          "to": "search",
          "condition": "创建招募需求"
        },
        {
          "from": "search",
          "to": "evidence",
          "condition": "球探开始观察"
        },
        {
          "from": "evidence",
          "to": "shortlist",
          "condition": "达到最低可靠阈值"
        },
        {
          "from": "shortlist",
          "to": "approach",
          "condition": "获得预算和授权"
        },
        {
          "from": "approach",
          "to": "renegotiate",
          "condition": "对方还价或条款不合适"
        },
        {
          "from": "renegotiate",
          "to": "approach",
          "condition": "提交新方案"
        },
        {
          "from": "approach",
          "to": "agreement",
          "condition": "转会和个人条款接受"
        },
        {
          "from": "agreement",
          "to": "registered",
          "condition": "窗口、名单和规则允许"
        },
        {
          "from": "approach",
          "to": "failed",
          "condition": "谈判终止"
        },
        {
          "from": "registered",
          "to": "bad-fit",
          "condition": "后续实际表现偏离预期"
        }
      ]
    },
    {
      "id": "L1-J05",
      "layer": "L1",
      "name": "合同续约与退出旅程",
      "domain": "D09",
      "status": "implemented",
      "evidence": [
        "src-tauri/crates/ofm_core/src/contracts/renewals.rs",
        "src-tauri/crates/ofm_core/src/contracts/termination.rs",
        "src-tauri/crates/domain/src/player.rs"
      ],
      "root": "contract-monitor",
      "description": "从合同风险监测到续约、委派、终止、到期或自由离队。",
      "nodes": [
        {
          "id": "contract-monitor",
          "name": "监测剩余期限、工资、公平感和角色"
        },
        {
          "id": "contract-intent",
          "name": "俱乐部设置续约、出售或到期意图"
        },
        {
          "id": "contract-offer",
          "name": "提出期限、工资和角色方案"
        },
        {
          "id": "contract-feedback",
          "name": "球员反馈期望、情绪和阻塞原因"
        },
        {
          "id": "contract-retry",
          "name": "冷却后重谈或调整退出路径",
          "outcome": "RETRY"
        },
        {
          "id": "contract-renewed",
          "name": "新合同签署并生效",
          "outcome": "WIN"
        },
        {
          "id": "contract-sale",
          "name": "在价值尚存时出售/外租",
          "outcome": "WIN"
        },
        {
          "id": "contract-expiry",
          "name": "按计划到期离队",
          "outcome": "RETRY"
        },
        {
          "id": "contract-free-loss",
          "name": "无计划自由离队或关系破裂",
          "outcome": "LOST"
        },
        {
          "id": "contract-terminated",
          "name": "支付成本后立即终止",
          "outcome": "RETRY"
        }
      ],
      "edges": [
        {
          "from": "contract-monitor",
          "to": "contract-intent",
          "condition": "进入风险窗口"
        },
        {
          "from": "contract-intent",
          "to": "contract-offer",
          "condition": "选择续约"
        },
        {
          "from": "contract-offer",
          "to": "contract-feedback",
          "condition": "球员评估方案"
        },
        {
          "from": "contract-feedback",
          "to": "contract-retry",
          "condition": "可恢复拒绝"
        },
        {
          "from": "contract-retry",
          "to": "contract-offer",
          "condition": "冷却结束并调整"
        },
        {
          "from": "contract-feedback",
          "to": "contract-renewed",
          "condition": "接受"
        },
        {
          "from": "contract-intent",
          "to": "contract-sale",
          "condition": "选择出售且成交"
        },
        {
          "from": "contract-intent",
          "to": "contract-expiry",
          "condition": "设置到期意图"
        },
        {
          "from": "contract-monitor",
          "to": "contract-free-loss",
          "condition": "到期且无计划"
        },
        {
          "from": "contract-intent",
          "to": "contract-terminated",
          "condition": "立即解约"
        }
      ]
    },
    {
      "id": "L1-J06",
      "layer": "L1",
      "name": "俱乐部经济与能力飞轮",
      "domain": "D10",
      "status": "partial",
      "evidence": [
        "src-tauri/crates/domain/src/team.rs",
        "src-tauri/crates/ofm_core/src/finances.rs",
        "src-tauri/crates/ofm_core/src/club.rs"
      ],
      "root": "economic-base",
      "description": "竞技和身份驱动收入，资源投入再改变球队能力；现金和预算形成生存约束。",
      "nodes": [
        {
          "id": "economic-base",
          "name": "期初现金、预算、工资承诺和设施能力"
        },
        {
          "id": "economic-demand",
          "name": "竞技表现与身份形成关注和商业机会"
        },
        {
          "id": "economic-income",
          "name": "获得比赛日、赞助、奖金与转会收入"
        },
        {
          "id": "economic-allocate",
          "name": "在阵容、工资、员工、设施与营销间分配"
        },
        {
          "id": "economic-capability",
          "name": "组织和竞技能力改变"
        },
        {
          "id": "economic-review",
          "name": "周期性评估现金、预算和财务健康"
        },
        {
          "id": "economic-correct",
          "name": "出售、降薪、求援或延后投资",
          "outcome": "RETRY"
        },
        {
          "id": "economic-sustainable",
          "name": "现金和能力形成正向飞轮",
          "outcome": "WIN"
        },
        {
          "id": "economic-distress",
          "name": "现金紧张但仍可纠偏",
          "outcome": "RETRY"
        },
        {
          "id": "economic-failure",
          "name": "现金断裂、持续超支或许可失败",
          "outcome": "LOST"
        }
      ],
      "edges": [
        {
          "from": "economic-base",
          "to": "economic-demand",
          "condition": "进入经营周期"
        },
        {
          "from": "economic-demand",
          "to": "economic-income",
          "condition": "权益和成绩可变现"
        },
        {
          "from": "economic-income",
          "to": "economic-allocate",
          "condition": "资金可用"
        },
        {
          "from": "economic-allocate",
          "to": "economic-capability",
          "condition": "投入生效"
        },
        {
          "from": "economic-capability",
          "to": "economic-review",
          "condition": "到周/月/赛季复核"
        },
        {
          "from": "economic-review",
          "to": "economic-correct",
          "condition": "偏离目标且可恢复"
        },
        {
          "from": "economic-correct",
          "to": "economic-base",
          "condition": "纠偏完成"
        },
        {
          "from": "economic-review",
          "to": "economic-sustainable",
          "condition": "现金与能力同时健康"
        },
        {
          "from": "economic-review",
          "to": "economic-distress",
          "condition": "现金跑道缩短"
        },
        {
          "from": "economic-distress",
          "to": "economic-failure",
          "condition": "无融资和处置路径"
        }
      ]
    },
    {
      "id": "L1-J07",
      "layer": "L1",
      "name": "经理任职与职业生涯旅程",
      "domain": "D03",
      "status": "implemented",
      "evidence": [
        "src-tauri/crates/domain/src/manager.rs",
        "src-tauri/crates/ofm_core/src/firing.rs",
        "src-tauri/crates/ofm_core/src/job_offers.rs"
      ],
      "root": "career-entry",
      "description": "经理从创建/自由身进入职位，接受目标评估，积累声望并在俱乐部之间流动。",
      "nodes": [
        {
          "id": "career-entry",
          "name": "经理创建或处于自由身"
        },
        {
          "id": "career-opportunity",
          "name": "发现职位空缺或收到邀请"
        },
        {
          "id": "career-evaluate",
          "name": "比较俱乐部、目标、阵容和风险"
        },
        {
          "id": "career-appointed",
          "name": "接受职位并建立任职关系"
        },
        {
          "id": "career-perform",
          "name": "通过赛季循环接受持续评价"
        },
        {
          "id": "career-rebuild",
          "name": "警告后纠偏或主动换工作",
          "outcome": "RETRY"
        },
        {
          "id": "career-success",
          "name": "赢得荣誉、提高声望和选择权",
          "outcome": "WIN"
        },
        {
          "id": "career-fired",
          "name": "被解雇并返回职位市场",
          "outcome": "RETRY"
        },
        {
          "id": "career-rejected",
          "name": "申请失败，继续等待",
          "outcome": "RETRY"
        },
        {
          "id": "career-end",
          "name": "长期无职位或选择结束职业",
          "outcome": "LOST"
        }
      ],
      "edges": [
        {
          "from": "career-entry",
          "to": "career-opportunity",
          "condition": "职位市场刷新"
        },
        {
          "from": "career-opportunity",
          "to": "career-evaluate",
          "condition": "具备申请/接受资格"
        },
        {
          "from": "career-evaluate",
          "to": "career-appointed",
          "condition": "双方接受"
        },
        {
          "from": "career-evaluate",
          "to": "career-rejected",
          "condition": "申请被拒"
        },
        {
          "from": "career-appointed",
          "to": "career-perform",
          "condition": "任职生效"
        },
        {
          "from": "career-perform",
          "to": "career-rebuild",
          "condition": "信任承压"
        },
        {
          "from": "career-rebuild",
          "to": "career-perform",
          "condition": "纠偏生效"
        },
        {
          "from": "career-perform",
          "to": "career-success",
          "condition": "目标与荣誉达成"
        },
        {
          "from": "career-perform",
          "to": "career-fired",
          "condition": "信任跌破阈值"
        },
        {
          "from": "career-fired",
          "to": "career-opportunity",
          "condition": "继续求职"
        },
        {
          "from": "career-rejected",
          "to": "career-end",
          "condition": "无可行机会且职业结束"
        }
      ]
    },
    {
      "id": "L1-J08",
      "layer": "L1",
      "name": "赛事赛季与资格流转旅程",
      "domain": "D06",
      "status": "implemented",
      "evidence": [
        "src-tauri/crates/domain/src/league.rs",
        "src-tauri/crates/ofm_core/src/group_stage.rs",
        "src-tauri/crates/ofm_core/src/promotion.rs",
        "src-tauri/crates/ofm_core/src/end_of_season.rs"
      ],
      "root": "competition-admit",
      "description": "球队通过资格进入赛事，完成阶段、排名、晋级/淘汰与跨赛季资格分配。",
      "nodes": [
        {
          "id": "competition-admit",
          "name": "按名额和规则确定参赛者"
        },
        {
          "id": "competition-schedule",
          "name": "生成赛制、分组、对阵和赛程"
        },
        {
          "id": "competition-play",
          "name": "逐轮完成比赛并记录结果"
        },
        {
          "id": "competition-table",
          "name": "更新积分、排名或淘汰状态"
        },
        {
          "id": "competition-replay",
          "name": "改期、补赛或下一回合继续",
          "outcome": "RETRY"
        },
        {
          "id": "competition-advance",
          "name": "晋级下一阶段"
        },
        {
          "id": "competition-champion",
          "name": "获得冠军、奖金与历史记录",
          "outcome": "WIN"
        },
        {
          "id": "competition-eliminated",
          "name": "本届淘汰，回到其他竞争循环",
          "outcome": "LOST"
        },
        {
          "id": "competition-berth",
          "name": "获得升级、洲际或下季参赛名额",
          "outcome": "WIN"
        },
        {
          "id": "competition-relegated",
          "name": "降级或失去资格，进入重建",
          "outcome": "RETRY"
        }
      ],
      "edges": [
        {
          "from": "competition-admit",
          "to": "competition-schedule",
          "condition": "参赛名单确认"
        },
        {
          "from": "competition-schedule",
          "to": "competition-play",
          "condition": "到比赛日"
        },
        {
          "from": "competition-play",
          "to": "competition-table",
          "condition": "结果提交"
        },
        {
          "from": "competition-table",
          "to": "competition-replay",
          "condition": "阶段未结束或需要改期"
        },
        {
          "from": "competition-replay",
          "to": "competition-play",
          "condition": "下一场可进行"
        },
        {
          "from": "competition-table",
          "to": "competition-advance",
          "condition": "满足晋级规则"
        },
        {
          "from": "competition-advance",
          "to": "competition-play",
          "condition": "生成下一阶段"
        },
        {
          "from": "competition-table",
          "to": "competition-champion",
          "condition": "决赛/联赛第一确认"
        },
        {
          "from": "competition-table",
          "to": "competition-eliminated",
          "condition": "淘汰且无重试"
        },
        {
          "from": "competition-table",
          "to": "competition-berth",
          "condition": "排名获得名额"
        },
        {
          "from": "competition-table",
          "to": "competition-relegated",
          "condition": "满足降级规则"
        }
      ]
    }
  ],
  "objects": [
    {
      "id": "O-WORLD-01",
      "layer": "L2",
      "name": "足球世界",
      "domain": "D01",
      "status": "implemented",
      "definition": "一个可保存、可推进且具有稳定规则版本的完整足球宇宙。",
      "keyStates": [
        "当前日期",
        "激活区域",
        "内容包锁定",
        "世界历史"
      ],
      "evidence": [
        "src-tauri/crates/ofm_core/src/game.rs:Game"
      ]
    },
    {
      "id": "O-WORLD-02",
      "layer": "L2",
      "name": "游戏时钟",
      "domain": "D01",
      "status": "implemented",
      "definition": "世界中所有比赛、合同和周期事件共享的单调日期。",
      "keyStates": [
        "当前 UTC 日期",
        "下一推进边界"
      ],
      "evidence": [
        "src-tauri/crates/ofm_core/src/clock.rs:GameClock"
      ]
    },
    {
      "id": "O-WORLD-03",
      "layer": "L2",
      "name": "赛季上下文",
      "domain": "D01",
      "status": "implemented",
      "definition": "描述当前赛季阶段和转会窗口状态的时间上下文。",
      "keyStates": [
        "赛季阶段",
        "窗口状态",
        "赛季编号"
      ],
      "evidence": [
        "src-tauri/crates/domain/src/season.rs:SeasonContext"
      ]
    },
    {
      "id": "O-WORLD-04",
      "layer": "L2",
      "name": "转会窗口",
      "domain": "D01",
      "status": "implemented",
      "definition": "允许特定转会和注册动作发生的时间区间。",
      "keyStates": [
        "开放",
        "关闭",
        "开始日",
        "结束日"
      ],
      "evidence": [
        "src-tauri/crates/domain/src/season.rs:TransferWindowContext"
      ]
    },
    {
      "id": "O-WORLD-05",
      "layer": "L2",
      "name": "足球地区",
      "domain": "D02",
      "status": "partial",
      "definition": "用于激活范围、洲际赛事和人才环境的地理足球范围。",
      "keyStates": [
        "激活状态",
        "所属洲足联",
        "声望"
      ],
      "evidence": [
        "src-tauri/crates/ofm_core/src/generator/definitions.rs:WorldRegionDefinition"
      ]
    },
    {
      "id": "O-WORLD-06",
      "layer": "L2",
      "name": "国家",
      "domain": "D02",
      "status": "implemented",
      "definition": "球队、人员和国家队身份所依附的国家单位。",
      "keyStates": [
        "国家代码",
        "地区",
        "足球身份"
      ],
      "evidence": [
        "src-tauri/crates/ofm_core/src/generator/package.rs:CountryDef"
      ]
    },
    {
      "id": "O-WORLD-07",
      "layer": "L2",
      "name": "洲际足联",
      "domain": "D12",
      "status": "implemented",
      "definition": "组织洲际赛事和国家资格流的足球治理范围。",
      "keyStates": [
        "成员国",
        "赛事集合"
      ],
      "evidence": [
        "src-tauri/crates/ofm_core/src/generator/package.rs:ConfederationDef"
      ]
    },
    {
      "id": "O-WORLD-08",
      "layer": "L2",
      "name": "世界数据包",
      "domain": "D01",
      "status": "implemented",
      "definition": "定义世界、俱乐部、球员、赛事和资源的可版本化内容包。",
      "keyStates": [
        "包编号",
        "格式版本",
        "依赖",
        "校验状态"
      ],
      "evidence": [
        "src-tauri/crates/ofm_core/src/generator/package.rs:WorldPackage"
      ]
    },
    {
      "id": "O-WORLD-09",
      "layer": "L2",
      "name": "规则集版本",
      "domain": "D14",
      "status": "partial",
      "definition": "决定比赛、赛事、合同和存档语义的一组版本化规则。",
      "keyStates": [
        "规则版本",
        "生效赛季",
        "兼容范围"
      ],
      "evidence": [
        "src-tauri/crates/domain/src/league.rs:CompetitionRules",
        "设计提案：跨系统 RuleSet"
      ]
    },
    {
      "id": "O-WORLD-10",
      "layer": "L2",
      "name": "派生随机流",
      "domain": "D15",
      "status": "partial",
      "definition": "由世界种子、子系统、日期、对象和用途派生的可重放随机序列。",
      "keyStates": [
        "主种子",
        "流用途",
        "抽样索引"
      ],
      "evidence": [
        "当前各系统存在 seeded RNG 路径",
        "设计提案：统一随机用途编号"
      ]
    },
    {
      "id": "O-PER-01",
      "layer": "L2",
      "name": "经理",
      "domain": "D03",
      "status": "implemented",
      "definition": "制定竞技和资源决策并拥有职业生涯的人员。",
      "keyStates": [
        "声望",
        "满意度",
        "球迷认可",
        "当前球队",
        "警告阶段"
      ],
      "evidence": [
        "src-tauri/crates/domain/src/manager.rs:Manager"
      ]
    },
    {
      "id": "O-PER-02",
      "layer": "L2",
      "name": "球员",
      "domain": "D03",
      "status": "implemented",
      "definition": "拥有位置、能力、状态、合同和职业历史的竞技主体。",
      "keyStates": [
        "能力",
        "潜力",
        "体能",
        "士气",
        "伤病",
        "合同",
        "市场状态"
      ],
      "evidence": [
        "src-tauri/crates/domain/src/player.rs:Player"
      ]
    },
    {
      "id": "O-PER-03",
      "layer": "L2",
      "name": "员工",
      "domain": "D03",
      "status": "implemented",
      "definition": "以教练、球探、理疗等岗位为俱乐部提供专业能力的人员。",
      "keyStates": [
        "岗位",
        "属性",
        "合同",
        "市场状态"
      ],
      "evidence": [
        "src-tauri/crates/domain/src/staff.rs:Staff"
      ]
    },
    {
      "id": "O-PER-04",
      "layer": "L2",
      "name": "球员能力档案",
      "domain": "D03",
      "status": "implemented",
      "definition": "技术、心理、身体和守门等可用于训练与比赛解析的能力集合。",
      "keyStates": [
        "技术属性",
        "心理属性",
        "身体属性",
        "门将属性"
      ],
      "evidence": [
        "src-tauri/crates/domain/src/player.rs:PlayerAttributes"
      ]
    },
    {
      "id": "O-PER-05",
      "layer": "L2",
      "name": "经理职业档案",
      "domain": "D03",
      "status": "implemented",
      "definition": "经理的任职、比赛、胜负、奖杯和声望演进记录。",
      "keyStates": [
        "比赛统计",
        "奖杯",
        "任职历史"
      ],
      "evidence": [
        "src-tauri/crates/domain/src/manager.rs:ManagerCareerStats"
      ]
    },
    {
      "id": "O-PER-06",
      "layer": "L2",
      "name": "球员经纪人",
      "domain": "D09",
      "status": "proposed",
      "definition": "代表球员参与合同和转会谈判、影响信息与期望的主体。",
      "keyStates": [
        "客户名单",
        "佣金偏好",
        "关系",
        "市场声誉"
      ],
      "evidence": [
        "设计提案：现实合同关系所需，当前源码无独立经纪人"
      ]
    },
    {
      "id": "O-PER-07",
      "layer": "L2",
      "name": "裁判",
      "domain": "D14",
      "status": "proposed",
      "definition": "被指派执法比赛并产生判罚事件的比赛官员。",
      "keyStates": [
        "资格",
        "判罚倾向",
        "体能",
        "近期表现"
      ],
      "evidence": [
        "IFAB Laws of the Game",
        "设计提案：当前比赛引擎无裁判对象"
      ]
    },
    {
      "id": "O-PER-08",
      "layer": "L2",
      "name": "员工能力档案",
      "domain": "D03",
      "status": "implemented",
      "definition": "训练、考察、医疗和管理等专业能力集合。",
      "keyStates": [
        "教练能力",
        "考察能力",
        "医疗能力",
        "专长"
      ],
      "evidence": [
        "src-tauri/crates/domain/src/staff.rs:StaffAttributes"
      ]
    },
    {
      "id": "O-CLUB-01",
      "layer": "L2",
      "name": "俱乐部",
      "domain": "D04",
      "status": "implemented",
      "definition": "拥有球队、人员、财务、设施、身份和治理关系的足球组织。",
      "keyStates": [
        "声望",
        "财务",
        "设施",
        "身份",
        "竞技记录"
      ],
      "evidence": [
        "src-tauri/crates/domain/src/team.rs:Team 当前兼具俱乐部与球队状态"
      ]
    },
    {
      "id": "O-CLUB-02",
      "layer": "L2",
      "name": "球队",
      "domain": "D04",
      "status": "implemented",
      "definition": "代表俱乐部参加比赛和赛事的竞技单位。",
      "keyStates": [
        "阵容",
        "战术",
        "训练",
        "状态",
        "近期战绩"
      ],
      "evidence": [
        "src-tauri/crates/domain/src/team.rs:Team"
      ]
    },
    {
      "id": "O-CLUB-03",
      "layer": "L2",
      "name": "董事会",
      "domain": "D04",
      "status": "partial",
      "definition": "设定目标、预算、耐心和经理授权的治理主体。",
      "keyStates": [
        "信任",
        "风险容忍",
        "支持意愿",
        "战略偏好"
      ],
      "evidence": [
        "src-tauri/crates/ofm_core/src/board_objectives.rs",
        "设计提案：独立 Board 对象"
      ]
    },
    {
      "id": "O-CLUB-04",
      "layer": "L2",
      "name": "董事会目标",
      "domain": "D04",
      "status": "implemented",
      "definition": "带类型、目标值、期限和评价结果的治理承诺。",
      "keyStates": [
        "目标类型",
        "目标值",
        "进度",
        "达成状态"
      ],
      "evidence": [
        "src-tauri/crates/ofm_core/src/game.rs:BoardObjective"
      ]
    },
    {
      "id": "O-CLUB-05",
      "layer": "L2",
      "name": "岗位空缺",
      "domain": "D04",
      "status": "implemented",
      "definition": "尚未由经理或员工占据、可以进入招聘市场的岗位。",
      "keyStates": [
        "球队",
        "岗位",
        "开放日期",
        "候选状态"
      ],
      "evidence": [
        "src-tauri/crates/ofm_core/src/game.rs vacancies",
        "src-tauri/crates/ofm_core/src/job_offers.rs"
      ]
    },
    {
      "id": "O-CLUB-06",
      "layer": "L2",
      "name": "设施",
      "domain": "D10",
      "status": "implemented",
      "definition": "训练、青训、医疗或场地等长期能力资产。",
      "keyStates": [
        "类型",
        "等级",
        "升级成本",
        "维护状态"
      ],
      "evidence": [
        "src-tauri/crates/domain/src/team.rs:Facilities"
      ]
    },
    {
      "id": "O-CLUB-07",
      "layer": "L2",
      "name": "球迷群体",
      "domain": "D11",
      "status": "proposed",
      "definition": "具有规模、忠诚、期待和情绪差异的支持者群体。",
      "keyStates": [
        "规模",
        "忠诚",
        "期待",
        "情绪",
        "购票倾向"
      ],
      "evidence": [
        "当前仅有 manager.fan_approval",
        "设计提案：利益相关者分群"
      ]
    },
    {
      "id": "O-CLUB-08",
      "layer": "L2",
      "name": "媒体机构",
      "domain": "D11",
      "status": "proposed",
      "definition": "生产报道、传闻和议题并影响可见信息的外部主体。",
      "keyStates": [
        "受众",
        "议题偏好",
        "可信度",
        "关系"
      ],
      "evidence": [
        "当前存在 NewsArticle 但无媒体主体",
        "设计提案"
      ]
    },
    {
      "id": "O-CLUB-09",
      "layer": "L2",
      "name": "赞助商",
      "domain": "D11",
      "status": "partial",
      "definition": "通过商业关系向俱乐部提供收入并要求权益与成绩的组织。",
      "keyStates": [
        "品牌目标",
        "预算",
        "关系满意度"
      ],
      "evidence": [
        "src-tauri/crates/domain/src/team.rs:Sponsorship 当前未独立赞助商"
      ]
    },
    {
      "id": "O-CLUB-10",
      "layer": "L2",
      "name": "俱乐部身份",
      "domain": "D04",
      "status": "implemented",
      "definition": "俱乐部的名称、颜色、媒体资源、地区与足球风格认同。",
      "keyStates": [
        "名称",
        "颜色",
        "徽标",
        "主场",
        "风格"
      ],
      "evidence": [
        "src-tauri/crates/domain/src/team.rs:TeamMedia,TeamColors",
        "src-tauri/crates/ofm_core/src/football_identity.rs"
      ]
    },
    {
      "id": "O-COMP-01",
      "layer": "L2",
      "name": "赛事定义",
      "domain": "D06",
      "status": "implemented",
      "definition": "描述赛事类型、范围、赛制、参赛选择和规则的版本化模板。",
      "keyStates": [
        "类型",
        "范围",
        "赛制",
        "参与者选择器",
        "规则"
      ],
      "evidence": [
        "src-tauri/crates/ofm_core/src/generator/competition_def.rs:CompetitionDefinition"
      ]
    },
    {
      "id": "O-COMP-02",
      "layer": "L2",
      "name": "赛季赛事实例",
      "domain": "D06",
      "status": "implemented",
      "definition": "某赛季实际运行的联赛、杯赛或国际赛事状态。",
      "keyStates": [
        "赛季",
        "参赛队",
        "赛程",
        "积分榜",
        "阶段"
      ],
      "evidence": [
        "src-tauri/crates/domain/src/league.rs:League"
      ]
    },
    {
      "id": "O-COMP-03",
      "layer": "L2",
      "name": "赛事阶段",
      "domain": "D06",
      "status": "partial",
      "definition": "联赛、分组、淘汰、决赛等赛事内部阶段。",
      "keyStates": [
        "类型",
        "顺序",
        "开始/完成状态"
      ],
      "evidence": [
        "src-tauri/crates/domain/src/league.rs group/knockout state",
        "设计提案：统一 Stage"
      ]
    },
    {
      "id": "O-COMP-04",
      "layer": "L2",
      "name": "分组",
      "domain": "D06",
      "status": "implemented",
      "definition": "拥有成员、积分榜和阶段状态的赛事小组。",
      "keyStates": [
        "成员",
        "积分榜",
        "完成状态"
      ],
      "evidence": [
        "src-tauri/crates/domain/src/league.rs:GroupState"
      ]
    },
    {
      "id": "O-COMP-05",
      "layer": "L2",
      "name": "淘汰轮次",
      "domain": "D06",
      "status": "implemented",
      "definition": "包含对阵、回合和晋级状态的淘汰赛轮次。",
      "keyStates": [
        "轮次",
        "对阵",
        "回合",
        "晋级者"
      ],
      "evidence": [
        "src-tauri/crates/domain/src/league.rs:KnockoutRoundState"
      ]
    },
    {
      "id": "O-COMP-06",
      "layer": "L2",
      "name": "资格名额",
      "domain": "D06",
      "status": "implemented",
      "definition": "由一项赛事或排名向另一赛事分配的参赛资格。",
      "keyStates": [
        "来源",
        "目标赛事",
        "名次规则",
        "确认状态"
      ],
      "evidence": [
        "src-tauri/crates/domain/src/league.rs:Berth"
      ]
    },
    {
      "id": "O-COMP-07",
      "layer": "L2",
      "name": "赛程比赛项",
      "domain": "D06",
      "status": "implemented",
      "definition": "赛事日历中主客队、日期和状态确定的一场计划比赛。",
      "keyStates": [
        "主客队",
        "日期",
        "赛事",
        "状态",
        "结果"
      ],
      "evidence": [
        "src-tauri/crates/domain/src/league.rs:Fixture"
      ]
    },
    {
      "id": "O-COMP-08",
      "layer": "L2",
      "name": "积分榜条目",
      "domain": "D06",
      "status": "implemented",
      "definition": "球队在赛事中的场次、胜平负、得失球和积分汇总。",
      "keyStates": [
        "排名",
        "积分",
        "得失球",
        "近期变化"
      ],
      "evidence": [
        "src-tauri/crates/domain/src/league.rs:StandingEntry"
      ]
    },
    {
      "id": "O-COMP-09",
      "layer": "L2",
      "name": "赛事规则",
      "domain": "D14",
      "status": "implemented",
      "definition": "决定比赛、排名、换人、名单和阶段推进的赛事约束。",
      "keyStates": [
        "积分规则",
        "换人规则",
        "名单规则",
        "排名规则"
      ],
      "evidence": [
        "src-tauri/crates/domain/src/league.rs:CompetitionRules"
      ]
    },
    {
      "id": "O-COMP-10",
      "layer": "L2",
      "name": "赛季奖项",
      "domain": "D13",
      "status": "implemented",
      "definition": "按赛季和赛事评选的球员或经理荣誉。",
      "keyStates": [
        "奖项类型",
        "候选人",
        "获奖者",
        "依据"
      ],
      "evidence": [
        "src-tauri/crates/ofm_core/src/season_awards.rs:SeasonAwards"
      ]
    },
    {
      "id": "O-MATCH-01",
      "layer": "L2",
      "name": "比赛",
      "domain": "D05",
      "status": "implemented",
      "definition": "两支球队在规则和时间约束下进行、产生比分和事件的竞技实例。",
      "keyStates": [
        "阶段",
        "分钟",
        "比分",
        "控球方",
        "结束状态"
      ],
      "evidence": [
        "src-tauri/crates/engine/src/live_match/mod.rs:LiveMatchState"
      ]
    },
    {
      "id": "O-MATCH-02",
      "layer": "L2",
      "name": "比赛配置",
      "domain": "D05",
      "status": "implemented",
      "definition": "比赛双方、场地、随机种子和赛事规则的不可变输入。",
      "keyStates": [
        "主客队",
        "比赛日期",
        "规则",
        "随机种子"
      ],
      "evidence": [
        "src-tauri/crates/engine/src/types.rs:MatchConfig"
      ]
    },
    {
      "id": "O-MATCH-03",
      "layer": "L2",
      "name": "战术计划",
      "domain": "D05",
      "status": "implemented",
      "definition": "球队阵型、风格、角色及持球/无球阶段参数。",
      "keyStates": [
        "阵型",
        "比赛风格",
        "阶段设置",
        "熟悉度"
      ],
      "evidence": [
        "src-tauri/crates/domain/src/team.rs:TacticsPhaseSettings",
        "src-tauri/crates/engine/src/types.rs:TacticsConfig"
      ]
    },
    {
      "id": "O-MATCH-04",
      "layer": "L2",
      "name": "比赛阵容",
      "domain": "D05",
      "status": "implemented",
      "definition": "某场比赛的首发、替补、位置和职责集合。",
      "keyStates": [
        "首发",
        "替补",
        "位置",
        "可用状态"
      ],
      "evidence": [
        "src-tauri/crates/ofm_core/src/live_match_manager/team_builder.rs"
      ]
    },
    {
      "id": "O-MATCH-05",
      "layer": "L2",
      "name": "角色分配",
      "domain": "D05",
      "status": "implemented",
      "definition": "球员在比赛计划中的足球角色与职责关系。",
      "keyStates": [
        "球员",
        "位置",
        "角色",
        "职责"
      ],
      "evidence": [
        "src-tauri/crates/domain/src/team.rs:MatchRoles"
      ]
    },
    {
      "id": "O-MATCH-06",
      "layer": "L2",
      "name": "比赛参与",
      "domain": "D05",
      "status": "partial",
      "definition": "球员在一场比赛中的入选、上场、离场、分钟和位置历史。",
      "keyStates": [
        "上场分钟",
        "当前状态",
        "位置",
        "评分"
      ],
      "evidence": [
        "现有 MatchReport/PlayerMatchStats 可推导",
        "设计提案：一等参与关系"
      ]
    },
    {
      "id": "O-MATCH-07",
      "layer": "L2",
      "name": "比赛事件",
      "domain": "D05",
      "status": "implemented",
      "definition": "带分钟、区域、参与者、类型和结果的比赛事实。",
      "keyStates": [
        "分钟",
        "事件类型",
        "区域",
        "危险度",
        "结果"
      ],
      "evidence": [
        "src-tauri/crates/engine/src/event.rs:MatchEvent"
      ]
    },
    {
      "id": "O-MATCH-08",
      "layer": "L2",
      "name": "比赛报告",
      "domain": "D05",
      "status": "implemented",
      "definition": "汇总比分、球队统计、球员统计、进球和关键事件的结果对象。",
      "keyStates": [
        "比分",
        "球队统计",
        "球员统计",
        "进球详情"
      ],
      "evidence": [
        "src-tauri/crates/engine/src/report.rs:MatchReport"
      ]
    },
    {
      "id": "O-MATCH-09",
      "layer": "L2",
      "name": "球员单场统计",
      "domain": "D13",
      "status": "implemented",
      "definition": "球员在单场比赛中的动作、贡献、纪律和评分汇总。",
      "keyStates": [
        "分钟",
        "传射",
        "对抗",
        "评分"
      ],
      "evidence": [
        "src-tauri/crates/engine/src/report.rs:PlayerMatchStats"
      ]
    },
    {
      "id": "O-MATCH-10",
      "layer": "L2",
      "name": "球队单场统计",
      "domain": "D13",
      "status": "implemented",
      "definition": "球队在单场比赛中的控球、射门、传球、犯规等汇总。",
      "keyStates": [
        "控球",
        "射门",
        "传球",
        "犯规",
        "预期威胁"
      ],
      "evidence": [
        "src-tauri/crates/engine/src/report.rs:TeamStats"
      ]
    },
    {
      "id": "O-MATCH-11",
      "layer": "L2",
      "name": "球场区域",
      "domain": "D05",
      "status": "implemented",
      "definition": "比赛引擎用于组织攻防推进的五个语义区域。",
      "keyStates": [
        "区域类型",
        "控球态势",
        "人数与能力对比"
      ],
      "evidence": [
        "src-tauri/crates/engine/src/types.rs:Zone"
      ]
    },
    {
      "id": "O-MATCH-12",
      "layer": "L2",
      "name": "定位球计划",
      "domain": "D05",
      "status": "partial",
      "definition": "点球、任意球、角球等定位球的主罚者和安排。",
      "keyStates": [
        "主罚者",
        "类型",
        "优先级"
      ],
      "evidence": [
        "src-tauri/crates/engine/src/live_match/mod.rs:SetPieceTakers"
      ]
    },
    {
      "id": "O-MATCH-13",
      "layer": "L2",
      "name": "点球大战",
      "domain": "D05",
      "status": "implemented",
      "definition": "淘汰赛平局后按顺序执行的点球决胜状态。",
      "keyStates": [
        "轮次",
        "主罚顺序",
        "比分",
        "突然死亡"
      ],
      "evidence": [
        "src-tauri/crates/engine/src/live_match/mod.rs:PenaltyShootoutSnapshot"
      ]
    },
    {
      "id": "O-DEV-01",
      "layer": "L2",
      "name": "球队训练计划",
      "domain": "D07",
      "status": "implemented",
      "definition": "按星期安排训练重点、强度和恢复的团队计划。",
      "keyStates": [
        "重点",
        "强度",
        "日程",
        "生效周期"
      ],
      "evidence": [
        "src-tauri/crates/domain/src/team.rs:TrainingSchedule",
        "src-tauri/crates/ofm_core/src/training.rs"
      ]
    },
    {
      "id": "O-DEV-02",
      "layer": "L2",
      "name": "训练小组",
      "domain": "D07",
      "status": "implemented",
      "definition": "按位置或发展目的组织球员与教练的训练单位。",
      "keyStates": [
        "成员",
        "教练",
        "重点"
      ],
      "evidence": [
        "src-tauri/crates/domain/src/team.rs:TrainingGroup"
      ]
    },
    {
      "id": "O-DEV-03",
      "layer": "L2",
      "name": "个人训练任务",
      "domain": "D07",
      "status": "partial",
      "definition": "球员在特定周期接受的个人重点、负荷与教练分配。",
      "keyStates": [
        "重点",
        "负荷",
        "教练",
        "完成度"
      ],
      "evidence": [
        "Player.training_focus + Team training",
        "设计提案：显式 Assignment"
      ]
    },
    {
      "id": "O-DEV-04",
      "layer": "L2",
      "name": "伤病事件",
      "domain": "D07",
      "status": "implemented",
      "definition": "有类型、严重度、发生日和预期恢复日的球员不可用状态。",
      "keyStates": [
        "类型",
        "严重度",
        "恢复日",
        "可用性"
      ],
      "evidence": [
        "src-tauri/crates/domain/src/player.rs:Injury"
      ]
    },
    {
      "id": "O-DEV-05",
      "layer": "L2",
      "name": "体能状态",
      "domain": "D07",
      "status": "implemented",
      "definition": "条件、比赛体能、疲劳与可承受负荷的动态集合。",
      "keyStates": [
        "condition",
        "match_fitness",
        "fatigue",
        "可用性"
      ],
      "evidence": [
        "src-tauri/crates/domain/src/player.rs:Player"
      ]
    },
    {
      "id": "O-DEV-06",
      "layer": "L2",
      "name": "士气核心",
      "domain": "D07",
      "status": "implemented",
      "definition": "由比赛时间、合同、球队表现和关系等来源构成的士气状态。",
      "keyStates": [
        "总士气",
        "来源分量",
        "近期记忆"
      ],
      "evidence": [
        "src-tauri/crates/domain/src/player.rs:PlayerMoraleCore"
      ]
    },
    {
      "id": "O-DEV-07",
      "layer": "L2",
      "name": "球员议题",
      "domain": "D07",
      "status": "implemented",
      "definition": "需要经理回应、可能改变关系和士气的球员问题。",
      "keyStates": [
        "类别",
        "严重度",
        "期限",
        "解决状态"
      ],
      "evidence": [
        "src-tauri/crates/domain/src/player.rs:PlayerIssue"
      ]
    },
    {
      "id": "O-DEV-08",
      "layer": "L2",
      "name": "球员承诺",
      "domain": "D11",
      "status": "implemented",
      "definition": "经理向球员作出的带类型、期限和履行状态的承诺。",
      "keyStates": [
        "类型",
        "期限",
        "履行状态",
        "信任影响"
      ],
      "evidence": [
        "src-tauri/crates/domain/src/player.rs:PlayerPromise"
      ]
    },
    {
      "id": "O-DEV-09",
      "layer": "L2",
      "name": "球员特质",
      "domain": "D03",
      "status": "implemented",
      "definition": "影响具体比赛动作倾向或行为模式的稳定足球特征。",
      "keyStates": [
        "特质类型",
        "激活条件"
      ],
      "evidence": [
        "src-tauri/crates/domain/src/player.rs:PlayerTrait"
      ]
    },
    {
      "id": "O-DEV-10",
      "layer": "L2",
      "name": "康复计划",
      "domain": "D07",
      "status": "proposed",
      "definition": "把伤病、医疗资源、训练限制和复出门槛连接起来的恢复关系。",
      "keyStates": [
        "阶段",
        "负荷上限",
        "预计复出",
        "复发风险"
      ],
      "evidence": [
        "当前仅有伤病恢复处理",
        "设计提案：显式康复过程"
      ]
    },
    {
      "id": "O-SCT-01",
      "layer": "L2",
      "name": "考察任务",
      "domain": "D08",
      "status": "implemented",
      "definition": "球探对目标、地区或范围执行的有开始日、进度和状态的工作。",
      "keyStates": [
        "球探",
        "目标",
        "进度",
        "状态"
      ],
      "evidence": [
        "src-tauri/crates/ofm_core/src/game.rs:ScoutingAssignment"
      ]
    },
    {
      "id": "O-SCT-02",
      "layer": "L2",
      "name": "球探报告",
      "domain": "D08",
      "status": "implemented",
      "definition": "对球员能力、潜力、适配和风险的可见观察结果。",
      "keyStates": [
        "已知属性",
        "建议",
        "可靠度",
        "更新时间"
      ],
      "evidence": [
        "src-tauri/crates/domain/src/message.rs:ScoutReportData"
      ]
    },
    {
      "id": "O-SCT-03",
      "layer": "L2",
      "name": "观察证据",
      "domain": "D08",
      "status": "proposed",
      "definition": "报告背后的比赛、训练或背景观察样本及其偏差。",
      "keyStates": [
        "来源",
        "样本量",
        "时间",
        "可靠度",
        "偏差"
      ],
      "evidence": [
        "设计提案：区分世界真值与球探证据"
      ]
    },
    {
      "id": "O-SCT-04",
      "layer": "L2",
      "name": "青训考察任务",
      "domain": "D08",
      "status": "implemented",
      "definition": "按地区和目标寻找青少年人才的长期任务。",
      "keyStates": [
        "地区",
        "目标",
        "周期",
        "负责人"
      ],
      "evidence": [
        "src-tauri/crates/ofm_core/src/game.rs:YouthScoutingAssignment"
      ]
    },
    {
      "id": "O-SCT-05",
      "layer": "L2",
      "name": "青训招募批次",
      "domain": "D08",
      "status": "implemented",
      "definition": "在特定日期和俱乐部产生的一批青训球员。",
      "keyStates": [
        "球员集合",
        "日期",
        "质量分布"
      ],
      "evidence": [
        "src-tauri/crates/ofm_core/src/scouting.rs:YouthRecruitmentEffect"
      ]
    },
    {
      "id": "O-SCT-06",
      "layer": "L2",
      "name": "候选名单",
      "domain": "D08",
      "status": "proposed",
      "definition": "围绕明确阵容需求保存候选人、证据、排序和决策状态的集合。",
      "keyStates": [
        "需求",
        "候选人",
        "排序依据",
        "状态"
      ],
      "evidence": [
        "设计提案：当前可通过球员页筛选但无一等 Shortlist"
      ]
    },
    {
      "id": "O-MKT-01",
      "layer": "L2",
      "name": "劳动合同",
      "domain": "D09",
      "status": "partial",
      "definition": "球员或员工与俱乐部之间包含工资、期限、角色和义务的关系。",
      "keyStates": [
        "工资",
        "开始/到期日",
        "角色",
        "履约状态"
      ],
      "evidence": [
        "Player/Staff 合同字段",
        "设计提案：统一一等合同对象"
      ]
    },
    {
      "id": "O-MKT-02",
      "layer": "L2",
      "name": "经理任职关系",
      "domain": "D09",
      "status": "partial",
      "definition": "经理与俱乐部之间包含目标、信任、权限和任期的关系。",
      "keyStates": [
        "任期",
        "信任",
        "警告阶段",
        "权限"
      ],
      "evidence": [
        "Manager.team_id + career_history",
        "设计提案：一等 Appointment"
      ]
    },
    {
      "id": "O-MKT-03",
      "layer": "L2",
      "name": "球员注册",
      "domain": "D14",
      "status": "proposed",
      "definition": "球员代表特定球队参加特定赛事的资格关系。",
      "keyStates": [
        "赛事",
        "名单",
        "有效期",
        "暂停状态"
      ],
      "evidence": [
        "FIFA/赛事注册规则边界",
        "当前源码未独立建模"
      ]
    },
    {
      "id": "O-MKT-04",
      "layer": "L2",
      "name": "转会报价",
      "domain": "D09",
      "status": "implemented",
      "definition": "买方对球员所属方提出的金额和状态明确的交易提案。",
      "keyStates": [
        "买方",
        "卖方",
        "金额",
        "状态",
        "期限"
      ],
      "evidence": [
        "src-tauri/crates/domain/src/player.rs:TransferOffer"
      ]
    },
    {
      "id": "O-MKT-05",
      "layer": "L2",
      "name": "转会谈判",
      "domain": "D09",
      "status": "implemented",
      "definition": "围绕转会价格和条件进行的多轮决策过程。",
      "keyStates": [
        "轮次",
        "情绪",
        "最新报价",
        "结果"
      ],
      "evidence": [
        "src-tauri/crates/ofm_core/src/transfers/mod.rs:TransferNegotiationOutcome"
      ]
    },
    {
      "id": "O-MKT-06",
      "layer": "L2",
      "name": "已完成转会",
      "domain": "D09",
      "status": "implemented",
      "definition": "球员所有权/注册和资金已完成转移的历史事实。",
      "keyStates": [
        "球员",
        "两队",
        "费用",
        "日期"
      ],
      "evidence": [
        "src-tauri/crates/domain/src/league.rs:CompletedTransfer"
      ]
    },
    {
      "id": "O-MKT-07",
      "layer": "L2",
      "name": "租借报价",
      "domain": "D09",
      "status": "implemented",
      "definition": "围绕临时使用球员提出的期限、费用与工资分担方案。",
      "keyStates": [
        "使用队",
        "期限",
        "费用",
        "工资分担",
        "状态"
      ],
      "evidence": [
        "src-tauri/crates/domain/src/player.rs:LoanOffer"
      ]
    },
    {
      "id": "O-MKT-08",
      "layer": "L2",
      "name": "生效租借关系",
      "domain": "D09",
      "status": "implemented",
      "definition": "球员所属俱乐部、使用俱乐部和球员之间的三方临时关系。",
      "keyStates": [
        "开始/结束日",
        "工资分担",
        "出场",
        "召回状态"
      ],
      "evidence": [
        "src-tauri/crates/domain/src/player.rs:ActiveLoan"
      ]
    },
    {
      "id": "O-MKT-09",
      "layer": "L2",
      "name": "续约会话",
      "domain": "D09",
      "status": "implemented",
      "definition": "球员合同续约的轮次、反馈、冷却和最终结果。",
      "keyStates": [
        "轮次",
        "状态",
        "反馈",
        "阻塞期",
        "结果"
      ],
      "evidence": [
        "src-tauri/crates/domain/src/player.rs:ContractRenewalState"
      ]
    },
    {
      "id": "O-MKT-10",
      "layer": "L2",
      "name": "合同退出意图",
      "domain": "D09",
      "status": "implemented",
      "definition": "俱乐部对某球员选择出售、到期或终止的明确计划。",
      "keyStates": [
        "意图类型",
        "设置日",
        "执行状态"
      ],
      "evidence": [
        "src-tauri/crates/domain/src/player.rs:ContractExitIntent"
      ]
    },
    {
      "id": "O-MKT-11",
      "layer": "L2",
      "name": "工作机会",
      "domain": "D09",
      "status": "implemented",
      "definition": "可由经理评估、申请或接受的俱乐部岗位机会。",
      "keyStates": [
        "球队",
        "吸引力",
        "开放日",
        "结果"
      ],
      "evidence": [
        "src-tauri/crates/ofm_core/src/job_offers.rs:JobOpportunity"
      ]
    },
    {
      "id": "O-MKT-12",
      "layer": "L2",
      "name": "工作申请",
      "domain": "D09",
      "status": "partial",
      "definition": "经理针对职位提交并由俱乐部评估的求职关系。",
      "keyStates": [
        "申请人",
        "职位",
        "评估",
        "结果"
      ],
      "evidence": [
        "src-tauri/crates/ofm_core/src/job_offers.rs:JobApplicationResult",
        "设计提案：持久申请对象"
      ]
    },
    {
      "id": "O-FIN-01",
      "layer": "L2",
      "name": "俱乐部预算",
      "domain": "D10",
      "status": "implemented",
      "definition": "限制转会、工资和设施等资源承诺的管理额度。",
      "keyStates": [
        "转会预算",
        "工资预算",
        "已承诺",
        "可用额度"
      ],
      "evidence": [
        "src-tauri/crates/domain/src/team.rs:Team finance fields"
      ]
    },
    {
      "id": "O-FIN-02",
      "layer": "L2",
      "name": "财务交易",
      "domain": "D10",
      "status": "implemented",
      "definition": "带日期、类型、金额和说明的俱乐部资金变化事实。",
      "keyStates": [
        "类型",
        "金额",
        "日期",
        "余额后值"
      ],
      "evidence": [
        "src-tauri/crates/domain/src/team.rs:FinancialTransaction"
      ]
    },
    {
      "id": "O-FIN-03",
      "layer": "L2",
      "name": "工资承诺",
      "domain": "D10",
      "status": "partial",
      "definition": "由有效合同产生的当前与未来工资义务。",
      "keyStates": [
        "周期金额",
        "到期日",
        "预算占用"
      ],
      "evidence": [
        "合同工资字段与 wage policy 可推导",
        "设计提案：显式承诺流"
      ]
    },
    {
      "id": "O-FIN-04",
      "layer": "L2",
      "name": "赞助协议",
      "domain": "D10",
      "status": "implemented",
      "definition": "俱乐部获得基础收入和条件奖金的商业关系。",
      "keyStates": [
        "期限",
        "基础金额",
        "奖金条件",
        "生效状态"
      ],
      "evidence": [
        "src-tauri/crates/domain/src/team.rs:Sponsorship"
      ]
    },
    {
      "id": "O-FIN-05",
      "layer": "L2",
      "name": "赞助奖金条件",
      "domain": "D10",
      "status": "implemented",
      "definition": "成绩或事件满足后触发赞助额外支付的条件。",
      "keyStates": [
        "条件类型",
        "目标值",
        "金额",
        "达成状态"
      ],
      "evidence": [
        "src-tauri/crates/domain/src/team.rs:SponsorshipBonusCriterion"
      ]
    },
    {
      "id": "O-FIN-06",
      "layer": "L2",
      "name": "营销活动",
      "domain": "D10",
      "status": "implemented",
      "definition": "投入现金以影响商业回报和俱乐部关注的短期行动。",
      "keyStates": [
        "投入",
        "预计回报",
        "状态",
        "实际结果"
      ],
      "evidence": [
        "src-tauri/crates/ofm_core/src/finances.rs:MarketingCampaignPreview/Result"
      ]
    },
    {
      "id": "O-FIN-07",
      "layer": "L2",
      "name": "董事会财务支持",
      "domain": "D10",
      "status": "implemented",
      "definition": "在财务压力下向董事会申请并可能获得的额外资金。",
      "keyStates": [
        "申请金额",
        "条件",
        "接受状态"
      ],
      "evidence": [
        "src-tauri/crates/ofm_core/src/finances.rs:BoardSupportResult"
      ]
    },
    {
      "id": "O-FIN-08",
      "layer": "L2",
      "name": "奖金与赛事收入",
      "domain": "D10",
      "status": "partial",
      "definition": "由比赛、排名、晋级或奖项触发的现金收入。",
      "keyStates": [
        "来源赛事",
        "金额",
        "确认日",
        "支付状态"
      ],
      "evidence": [
        "财务交易可记录",
        "设计提案：独立 PrizePayment"
      ]
    },
    {
      "id": "O-FIN-09",
      "layer": "L2",
      "name": "分期付款义务",
      "domain": "D10",
      "status": "proposed",
      "definition": "转会或设施交易产生的未来分期收付款计划。",
      "keyStates": [
        "本金",
        "到期计划",
        "已付",
        "违约"
      ],
      "evidence": [
        "设计提案：当前转会费用主要即时处理"
      ]
    },
    {
      "id": "O-FIN-10",
      "layer": "L2",
      "name": "会计账户",
      "domain": "D10",
      "status": "proposed",
      "definition": "用于双重记账区分现金、应收、负债、收入和费用的账户。",
      "keyStates": [
        "账户类型",
        "余额",
        "币种",
        "限制"
      ],
      "evidence": [
        "设计提案：当前为余额+交易流水，不是双重记账"
      ]
    },
    {
      "id": "O-FIN-11",
      "layer": "L2",
      "name": "俱乐部许可",
      "domain": "D14",
      "status": "external-rule",
      "definition": "俱乐部参加特定赛事所需的竞技、设施、人员、法律和财务资格。",
      "keyStates": [
        "许可等级",
        "审查状态",
        "整改项",
        "有效期"
      ],
      "evidence": [
        "UEFA Club Licensing and Financial Sustainability Regulations 2025"
      ]
    },
    {
      "id": "O-NAR-01",
      "layer": "L2",
      "name": "收件箱消息",
      "domain": "D11",
      "status": "implemented",
      "definition": "向经理呈现事实、风险、截止日和可执行动作的工作项。",
      "keyStates": [
        "类别",
        "优先级",
        "已读",
        "截止日",
        "上下文"
      ],
      "evidence": [
        "src-tauri/crates/domain/src/message.rs:InboxMessage"
      ]
    },
    {
      "id": "O-NAR-02",
      "layer": "L2",
      "name": "消息动作",
      "domain": "D11",
      "status": "implemented",
      "definition": "附着在消息上、带选项和前置条件的玩家回应入口。",
      "keyStates": [
        "动作类型",
        "选项",
        "是否已执行"
      ],
      "evidence": [
        "src-tauri/crates/domain/src/message.rs:MessageAction"
      ]
    },
    {
      "id": "O-NAR-03",
      "layer": "L2",
      "name": "新闻文章",
      "domain": "D11",
      "status": "implemented",
      "definition": "引用比赛、转会、伤病或赛季事实的公共叙事投影。",
      "keyStates": [
        "类别",
        "日期",
        "标题",
        "事实上下文"
      ],
      "evidence": [
        "src-tauri/crates/domain/src/news.rs:NewsArticle"
      ]
    },
    {
      "id": "O-NAR-04",
      "layer": "L2",
      "name": "转会传闻",
      "domain": "D11",
      "status": "implemented",
      "definition": "关于潜在转会目标和兴趣的非确定公开信息。",
      "keyStates": [
        "球员",
        "相关球队",
        "可信度",
        "日期"
      ],
      "evidence": [
        "src-tauri/crates/domain/src/league.rs:TransferRumour"
      ]
    },
    {
      "id": "O-NAR-05",
      "layer": "L2",
      "name": "媒体议题",
      "domain": "D11",
      "status": "proposed",
      "definition": "围绕经理、球员或俱乐部形成、传播并衰减的公共叙事主题。",
      "keyStates": [
        "主题",
        "情绪",
        "覆盖",
        "持续度"
      ],
      "evidence": [
        "设计提案：当前新闻为文章列表，无独立议题状态"
      ]
    },
    {
      "id": "O-NAT-01",
      "layer": "L2",
      "name": "国家队",
      "domain": "D12",
      "status": "implemented",
      "definition": "代表国家参加国际比赛和世界赛事的球队。",
      "keyStates": [
        "国家",
        "阵容",
        "经理",
        "排名",
        "赛程"
      ],
      "evidence": [
        "src-tauri/crates/domain/src/national_team.rs:NationalTeam"
      ]
    },
    {
      "id": "O-NAT-02",
      "layer": "L2",
      "name": "国家队征召",
      "domain": "D12",
      "status": "partial",
      "definition": "国家队在国际窗口内选择球员并临时获得其服务的关系。",
      "keyStates": [
        "球员",
        "窗口",
        "状态",
        "俱乐部影响"
      ],
      "evidence": [
        "src-tauri/crates/ofm_core/src/national_team.rs",
        "设计提案：显式 CallUp"
      ]
    },
    {
      "id": "O-NAT-03",
      "layer": "L2",
      "name": "国际比赛窗口",
      "domain": "D12",
      "status": "proposed",
      "definition": "国家队比赛和球员征召被允许发生的时间区间。",
      "keyStates": [
        "开始/结束日",
        "赛事",
        "征召状态"
      ],
      "evidence": [
        "现实足球日历边界",
        "设计提案"
      ]
    },
    {
      "id": "O-NAT-04",
      "layer": "L2",
      "name": "世界杯东道主关系",
      "domain": "D12",
      "status": "implemented",
      "definition": "国家在特定届次承担世界赛事主办权的历史关系。",
      "keyStates": [
        "届次",
        "国家",
        "确定日"
      ],
      "evidence": [
        "src-tauri/crates/domain/src/world_history.rs:WorldCupHostRecord"
      ]
    },
    {
      "id": "O-HIS-01",
      "layer": "L2",
      "name": "世界历史档案",
      "domain": "D13",
      "status": "implemented",
      "definition": "保存冠军、东道主、国家排名、奖项和重要历史事实的档案。",
      "keyStates": [
        "赛季记录",
        "冠军记录",
        "排名记录",
        "奖项记录"
      ],
      "evidence": [
        "src-tauri/crates/domain/src/world_history.rs:WorldHistoryArchive"
      ]
    },
    {
      "id": "O-HIS-02",
      "layer": "L2",
      "name": "球队赛季记录",
      "domain": "D13",
      "status": "implemented",
      "definition": "球队在某赛季的赛事、成绩和统计摘要。",
      "keyStates": [
        "赛季",
        "赛事",
        "成绩",
        "排名"
      ],
      "evidence": [
        "src-tauri/crates/domain/src/team.rs:TeamSeasonRecord"
      ]
    },
    {
      "id": "O-HIS-03",
      "layer": "L2",
      "name": "球员职业条目",
      "domain": "D13",
      "status": "implemented",
      "definition": "球员在某俱乐部和赛季的出场、进球和职业阶段记录。",
      "keyStates": [
        "赛季",
        "球队",
        "出场",
        "进球"
      ],
      "evidence": [
        "src-tauri/crates/domain/src/player.rs:CareerEntry"
      ]
    },
    {
      "id": "O-HIS-04",
      "layer": "L2",
      "name": "球员流动条目",
      "domain": "D13",
      "status": "implemented",
      "definition": "球员转会、租借、回归和自由离队的时间线事实。",
      "keyStates": [
        "类型",
        "来源队",
        "目标队",
        "日期"
      ],
      "evidence": [
        "src-tauri/crates/domain/src/player.rs:PlayerMovementEntry"
      ]
    },
    {
      "id": "O-HIS-05",
      "layer": "L2",
      "name": "世界对抗关系",
      "domain": "D13",
      "status": "implemented",
      "definition": "国家或球队之间具有历史强度和交锋记忆的竞争关系。",
      "keyStates": [
        "双方",
        "强度",
        "交锋历史"
      ],
      "evidence": [
        "src-tauri/crates/domain/src/world_history.rs:WorldRivalry"
      ]
    },
    {
      "id": "O-HIS-06",
      "layer": "L2",
      "name": "国家排名记录",
      "domain": "D13",
      "status": "implemented",
      "definition": "国家队在特定日期或周期的世界排名历史。",
      "keyStates": [
        "国家",
        "排名",
        "日期",
        "分数"
      ],
      "evidence": [
        "src-tauri/crates/domain/src/world_history.rs:NationRankingRecord"
      ]
    },
    {
      "id": "O-HIS-07",
      "layer": "L2",
      "name": "比赛统计仓",
      "domain": "D13",
      "status": "implemented",
      "definition": "跨比赛保存球队和球员统计记录的世界状态。",
      "keyStates": [
        "球员记录",
        "球队记录",
        "更新日"
      ],
      "evidence": [
        "src-tauri/crates/domain/src/stats.rs:StatsState"
      ]
    },
    {
      "id": "O-AI-01",
      "layer": "L2",
      "name": "人工智能经理策略",
      "domain": "D15",
      "status": "implemented",
      "definition": "决定 AI 球队战术、训练、市场和用人行为的策略画像。",
      "keyStates": [
        "性格",
        "风险偏好",
        "当前目标"
      ],
      "evidence": [
        "src-tauri/crates/engine/src/ai.rs:AiProfile",
        "ofm_core AI modules"
      ]
    },
    {
      "id": "O-AI-02",
      "layer": "L2",
      "name": "世界保真范围",
      "domain": "D15",
      "status": "implemented",
      "definition": "决定哪些地区、赛事和球队详细模拟或休眠推进的范围。",
      "keyStates": [
        "激活地区",
        "激活赛事",
        "激活球队"
      ],
      "evidence": [
        "src-tauri/crates/ofm_core/src/game.rs active_regions/active_competition_ids",
        "src-tauri/crates/ofm_core/src/turn/dormant.rs"
      ]
    },
    {
      "id": "O-AI-03",
      "layer": "L2",
      "name": "日推进事务",
      "domain": "D15",
      "status": "implemented",
      "definition": "把一天内比赛、训练、合同、财务、市场和叙事按阶段原子编排的运行单位。",
      "keyStates": [
        "日期",
        "阶段",
        "阻塞器",
        "提交状态"
      ],
      "evidence": [
        "src-tauri/crates/ofm_core/src/turn/mod.rs:process_day"
      ]
    }
  ],
  "relations": [
    {
      "id": "R-WORLD-001",
      "layer": "L2",
      "name": "世界由时钟推进",
      "source": "O-WORLD-01",
      "target": "O-WORLD-02",
      "domain": "D01",
      "cardinality": "1:1",
      "status": "implemented",
      "lifecycle": [
        "创建",
        "运行",
        "封存"
      ],
      "evidence": [
        "Game.clock"
      ]
    },
    {
      "id": "R-WORLD-002",
      "layer": "L2",
      "name": "世界处于赛季上下文",
      "source": "O-WORLD-01",
      "target": "O-WORLD-03",
      "domain": "D01",
      "cardinality": "1:1",
      "status": "implemented",
      "lifecycle": [
        "初始化",
        "更新",
        "赛季切换"
      ],
      "evidence": [
        "Game.season_context"
      ]
    },
    {
      "id": "R-WORLD-003",
      "layer": "L2",
      "name": "赛季定义转会窗口",
      "source": "O-WORLD-03",
      "target": "O-WORLD-04",
      "domain": "D01",
      "cardinality": "1:N",
      "status": "implemented",
      "lifecycle": [
        "计划",
        "开放",
        "关闭"
      ],
      "evidence": [
        "SeasonContext.transfer_window"
      ]
    },
    {
      "id": "R-WORLD-004",
      "layer": "L2",
      "name": "国家属于地区",
      "source": "O-WORLD-06",
      "target": "O-WORLD-05",
      "domain": "D02",
      "cardinality": "N:1",
      "status": "implemented",
      "lifecycle": [
        "定义",
        "有效",
        "重映射"
      ],
      "evidence": [
        "country/region definitions"
      ]
    },
    {
      "id": "R-WORLD-005",
      "layer": "L2",
      "name": "国家加入洲际足联",
      "source": "O-WORLD-06",
      "target": "O-WORLD-07",
      "domain": "D12",
      "cardinality": "N:1",
      "status": "implemented",
      "lifecycle": [
        "加入",
        "成员",
        "退出"
      ],
      "evidence": [
        "ConfederationDef.country_codes"
      ]
    },
    {
      "id": "R-WORLD-006",
      "layer": "L2",
      "name": "数据包定义足球世界",
      "source": "O-WORLD-08",
      "target": "O-WORLD-01",
      "domain": "D01",
      "cardinality": "N:1",
      "status": "implemented",
      "lifecycle": [
        "加载",
        "合并",
        "锁定",
        "升级"
      ],
      "evidence": [
        "WorldPackage build/load"
      ]
    },
    {
      "id": "R-WORLD-007",
      "layer": "L2",
      "name": "规则集约束世界",
      "source": "O-WORLD-09",
      "target": "O-WORLD-01",
      "domain": "D14",
      "cardinality": "N:1",
      "status": "partial",
      "lifecycle": [
        "草拟",
        "生效",
        "废止"
      ],
      "evidence": [
        "competition rules + 设计提案"
      ]
    },
    {
      "id": "R-WORLD-008",
      "layer": "L2",
      "name": "随机流服务日推进",
      "source": "O-WORLD-10",
      "target": "O-AI-03",
      "domain": "D15",
      "cardinality": "N:1",
      "status": "partial",
      "lifecycle": [
        "派生",
        "抽样",
        "审计"
      ],
      "evidence": [
        "seeded RNG pathways"
      ]
    },
    {
      "id": "R-WORLD-009",
      "layer": "L2",
      "name": "世界采用保真范围",
      "source": "O-WORLD-01",
      "target": "O-AI-02",
      "domain": "D15",
      "cardinality": "1:1",
      "status": "implemented",
      "lifecycle": [
        "配置",
        "运行",
        "扩展/收缩"
      ],
      "evidence": [
        "Game.active_regions"
      ]
    },
    {
      "id": "R-WORLD-010",
      "layer": "L2",
      "name": "日推进改变世界",
      "source": "O-AI-03",
      "target": "O-WORLD-01",
      "domain": "D15",
      "cardinality": "N:1",
      "status": "implemented",
      "lifecycle": [
        "准备",
        "处理",
        "提交/阻塞"
      ],
      "evidence": [
        "process_day"
      ]
    },
    {
      "id": "R-PER-001",
      "layer": "L2",
      "name": "球员拥有能力档案",
      "source": "O-PER-02",
      "target": "O-PER-04",
      "domain": "D03",
      "cardinality": "1:1",
      "status": "implemented",
      "lifecycle": [
        "生成",
        "发展",
        "冻结于退役"
      ],
      "evidence": [
        "Player.attributes"
      ]
    },
    {
      "id": "R-PER-002",
      "layer": "L2",
      "name": "员工拥有能力档案",
      "source": "O-PER-03",
      "target": "O-PER-08",
      "domain": "D03",
      "cardinality": "1:1",
      "status": "implemented",
      "lifecycle": [
        "生成",
        "发展",
        "离职保留"
      ],
      "evidence": [
        "Staff.attributes"
      ]
    },
    {
      "id": "R-PER-003",
      "layer": "L2",
      "name": "经理拥有职业档案",
      "source": "O-PER-01",
      "target": "O-PER-05",
      "domain": "D03",
      "cardinality": "1:1",
      "status": "implemented",
      "lifecycle": [
        "创建",
        "累计",
        "职业结束"
      ],
      "evidence": [
        "Manager.career_stats/history"
      ]
    },
    {
      "id": "R-PER-004",
      "layer": "L2",
      "name": "经纪人代表球员",
      "source": "O-PER-06",
      "target": "O-PER-02",
      "domain": "D09",
      "cardinality": "1:N",
      "status": "proposed",
      "lifecycle": [
        "接触",
        "签约代理",
        "活跃",
        "终止"
      ],
      "evidence": [
        "设计提案"
      ]
    },
    {
      "id": "R-PER-005",
      "layer": "L2",
      "name": "经理受 AI 策略驱动",
      "source": "O-PER-01",
      "target": "O-AI-01",
      "domain": "D15",
      "cardinality": "1:0..1",
      "status": "implemented",
      "lifecycle": [
        "配置",
        "运行",
        "重评"
      ],
      "evidence": [
        "AI manager logic"
      ]
    },
    {
      "id": "R-CLUB-001",
      "layer": "L2",
      "name": "俱乐部位于国家",
      "source": "O-CLUB-01",
      "target": "O-WORLD-06",
      "domain": "D04",
      "cardinality": "N:1",
      "status": "implemented",
      "lifecycle": [
        "成立",
        "存续",
        "迁移"
      ],
      "evidence": [
        "Team.country"
      ]
    },
    {
      "id": "R-CLUB-002",
      "layer": "L2",
      "name": "俱乐部拥有球队",
      "source": "O-CLUB-01",
      "target": "O-CLUB-02",
      "domain": "D04",
      "cardinality": "1:N",
      "status": "partial",
      "lifecycle": [
        "组建",
        "参赛",
        "重组/解散"
      ],
      "evidence": [
        "当前 Team 同时承担两概念；设计拆分"
      ]
    },
    {
      "id": "R-CLUB-003",
      "layer": "L2",
      "name": "董事会治理俱乐部",
      "source": "O-CLUB-03",
      "target": "O-CLUB-01",
      "domain": "D04",
      "cardinality": "1:1",
      "status": "partial",
      "lifecycle": [
        "组建",
        "授权",
        "复核",
        "改组"
      ],
      "evidence": [
        "board objective/finance support logic"
      ]
    },
    {
      "id": "R-CLUB-004",
      "layer": "L2",
      "name": "董事会向经理下达目标",
      "source": "O-CLUB-03",
      "target": "O-CLUB-04",
      "domain": "D04",
      "cardinality": "1:N",
      "status": "implemented",
      "lifecycle": [
        "草拟",
        "下达",
        "复核",
        "达成/失败"
      ],
      "evidence": [
        "board_objectives.rs"
      ]
    },
    {
      "id": "R-CLUB-005",
      "layer": "L2",
      "name": "目标评价经理",
      "source": "O-CLUB-04",
      "target": "O-PER-01",
      "domain": "D04",
      "cardinality": "N:1",
      "status": "implemented",
      "lifecycle": [
        "下达",
        "跟踪",
        "评价"
      ],
      "evidence": [
        "firing.rs + board objectives"
      ]
    },
    {
      "id": "R-CLUB-006",
      "layer": "L2",
      "name": "岗位空缺属于俱乐部",
      "source": "O-CLUB-05",
      "target": "O-CLUB-01",
      "domain": "D04",
      "cardinality": "N:1",
      "status": "implemented",
      "lifecycle": [
        "创建",
        "开放",
        "填补/取消"
      ],
      "evidence": [
        "Game.vacancies"
      ]
    },
    {
      "id": "R-CLUB-007",
      "layer": "L2",
      "name": "俱乐部拥有设施",
      "source": "O-CLUB-01",
      "target": "O-CLUB-06",
      "domain": "D10",
      "cardinality": "1:N",
      "status": "implemented",
      "lifecycle": [
        "购置",
        "使用",
        "升级",
        "退役"
      ],
      "evidence": [
        "Team.facilities"
      ]
    },
    {
      "id": "R-CLUB-008",
      "layer": "L2",
      "name": "球迷群体支持俱乐部",
      "source": "O-CLUB-07",
      "target": "O-CLUB-01",
      "domain": "D11",
      "cardinality": "N:1",
      "status": "proposed",
      "lifecycle": [
        "认知",
        "支持",
        "活跃",
        "疏离"
      ],
      "evidence": [
        "fan approval + 设计提案"
      ]
    },
    {
      "id": "R-CLUB-009",
      "layer": "L2",
      "name": "媒体机构报道俱乐部",
      "source": "O-CLUB-08",
      "target": "O-CLUB-01",
      "domain": "D11",
      "cardinality": "N:N",
      "status": "proposed",
      "lifecycle": [
        "关注",
        "报道",
        "持续议题",
        "衰减"
      ],
      "evidence": [
        "新闻系统 + 设计提案"
      ]
    },
    {
      "id": "R-CLUB-010",
      "layer": "L2",
      "name": "赞助商赞助俱乐部",
      "source": "O-CLUB-09",
      "target": "O-CLUB-01",
      "domain": "D10",
      "cardinality": "N:N",
      "status": "partial",
      "lifecycle": [
        "接触",
        "签约",
        "激活",
        "履约",
        "续约/终止"
      ],
      "evidence": [
        "Sponsorship"
      ]
    },
    {
      "id": "R-CLUB-011",
      "layer": "L2",
      "name": "俱乐部表达身份",
      "source": "O-CLUB-01",
      "target": "O-CLUB-10",
      "domain": "D04",
      "cardinality": "1:1",
      "status": "implemented",
      "lifecycle": [
        "定义",
        "使用",
        "演化"
      ],
      "evidence": [
        "Team media/colors/identity"
      ]
    },
    {
      "id": "R-CLUB-012",
      "layer": "L2",
      "name": "经理任职于俱乐部",
      "source": "O-MKT-02",
      "target": "O-CLUB-01",
      "domain": "D09",
      "cardinality": "N:1",
      "status": "partial",
      "lifecycle": [
        "接触",
        "谈判",
        "任职",
        "受评估",
        "离任"
      ],
      "evidence": [
        "Manager.team_id + career history"
      ]
    },
    {
      "id": "R-CLUB-013",
      "layer": "L2",
      "name": "经理是任职关系当事人",
      "source": "O-MKT-02",
      "target": "O-PER-01",
      "domain": "D09",
      "cardinality": "N:1",
      "status": "partial",
      "lifecycle": [
        "候选",
        "任职",
        "离任"
      ],
      "evidence": [
        "Manager career"
      ]
    },
    {
      "id": "R-CLUB-014",
      "layer": "L2",
      "name": "俱乐部持有预算",
      "source": "O-CLUB-01",
      "target": "O-FIN-01",
      "domain": "D10",
      "cardinality": "1:1",
      "status": "implemented",
      "lifecycle": [
        "设定",
        "承诺",
        "调整",
        "结转"
      ],
      "evidence": [
        "Team budgets"
      ]
    },
    {
      "id": "R-CLUB-015",
      "layer": "L2",
      "name": "俱乐部接受许可审查",
      "source": "O-CLUB-01",
      "target": "O-FIN-11",
      "domain": "D14",
      "cardinality": "1:N",
      "status": "external-rule",
      "lifecycle": [
        "申请",
        "审查",
        "批准/整改",
        "续期/撤销"
      ],
      "evidence": [
        "UEFA licensing rules"
      ]
    },
    {
      "id": "R-COMP-001",
      "layer": "L2",
      "name": "赛事定义实例化赛季赛事",
      "source": "O-COMP-01",
      "target": "O-COMP-02",
      "domain": "D06",
      "cardinality": "1:N",
      "status": "implemented",
      "lifecycle": [
        "定义",
        "实例化",
        "运行",
        "归档"
      ],
      "evidence": [
        "competition definition builder"
      ]
    },
    {
      "id": "R-COMP-002",
      "layer": "L2",
      "name": "赛季赛事采用规则",
      "source": "O-COMP-02",
      "target": "O-COMP-09",
      "domain": "D14",
      "cardinality": "N:1",
      "status": "implemented",
      "lifecycle": [
        "绑定",
        "生效",
        "赛季结束"
      ],
      "evidence": [
        "League.rules"
      ]
    },
    {
      "id": "R-COMP-003",
      "layer": "L2",
      "name": "赛季赛事包含阶段",
      "source": "O-COMP-02",
      "target": "O-COMP-03",
      "domain": "D06",
      "cardinality": "1:N",
      "status": "partial",
      "lifecycle": [
        "生成",
        "开放",
        "完成"
      ],
      "evidence": [
        "group/knockout state"
      ]
    },
    {
      "id": "R-COMP-004",
      "layer": "L2",
      "name": "阶段包含分组",
      "source": "O-COMP-03",
      "target": "O-COMP-04",
      "domain": "D06",
      "cardinality": "1:N",
      "status": "implemented",
      "lifecycle": [
        "抽签",
        "比赛中",
        "完成"
      ],
      "evidence": [
        "GroupState"
      ]
    },
    {
      "id": "R-COMP-005",
      "layer": "L2",
      "name": "阶段包含淘汰轮次",
      "source": "O-COMP-03",
      "target": "O-COMP-05",
      "domain": "D06",
      "cardinality": "1:N",
      "status": "implemented",
      "lifecycle": [
        "生成",
        "进行",
        "完成"
      ],
      "evidence": [
        "KnockoutRoundState"
      ]
    },
    {
      "id": "R-COMP-006",
      "layer": "L2",
      "name": "赛季赛事安排赛程项",
      "source": "O-COMP-02",
      "target": "O-COMP-07",
      "domain": "D06",
      "cardinality": "1:N",
      "status": "implemented",
      "lifecycle": [
        "排定",
        "待赛",
        "进行",
        "完成/改期"
      ],
      "evidence": [
        "League.fixtures"
      ]
    },
    {
      "id": "R-COMP-007",
      "layer": "L2",
      "name": "球队参加赛季赛事",
      "source": "O-CLUB-02",
      "target": "O-COMP-02",
      "domain": "D06",
      "cardinality": "N:N",
      "status": "implemented",
      "lifecycle": [
        "取得资格",
        "报名",
        "参赛",
        "结束"
      ],
      "evidence": [
        "League.team_ids"
      ]
    },
    {
      "id": "R-COMP-008",
      "layer": "L2",
      "name": "赛季赛事维护积分榜",
      "source": "O-COMP-02",
      "target": "O-COMP-08",
      "domain": "D06",
      "cardinality": "1:N",
      "status": "implemented",
      "lifecycle": [
        "初始化",
        "逐场更新",
        "最终确认"
      ],
      "evidence": [
        "League.table"
      ]
    },
    {
      "id": "R-COMP-009",
      "layer": "L2",
      "name": "积分榜条目评价球队",
      "source": "O-COMP-08",
      "target": "O-CLUB-02",
      "domain": "D06",
      "cardinality": "N:1",
      "status": "implemented",
      "lifecycle": [
        "创建",
        "更新",
        "锁定"
      ],
      "evidence": [
        "StandingEntry.team_id"
      ]
    },
    {
      "id": "R-COMP-010",
      "layer": "L2",
      "name": "赛事产生资格名额",
      "source": "O-COMP-02",
      "target": "O-COMP-06",
      "domain": "D06",
      "cardinality": "1:N",
      "status": "implemented",
      "lifecycle": [
        "配置",
        "暂定",
        "确认",
        "分配"
      ],
      "evidence": [
        "League.berths"
      ]
    },
    {
      "id": "R-COMP-011",
      "layer": "L2",
      "name": "资格名额授予球队",
      "source": "O-COMP-06",
      "target": "O-CLUB-02",
      "domain": "D06",
      "cardinality": "N:1",
      "status": "implemented",
      "lifecycle": [
        "候选",
        "确认",
        "使用/放弃"
      ],
      "evidence": [
        "berth resolution"
      ]
    },
    {
      "id": "R-COMP-012",
      "layer": "L2",
      "name": "赛事评选赛季奖项",
      "source": "O-COMP-02",
      "target": "O-COMP-10",
      "domain": "D13",
      "cardinality": "1:N",
      "status": "implemented",
      "lifecycle": [
        "候选",
        "计算",
        "颁发",
        "归档"
      ],
      "evidence": [
        "season_awards.rs"
      ]
    },
    {
      "id": "R-COMP-013",
      "layer": "L2",
      "name": "国家队参加赛季赛事",
      "source": "O-NAT-01",
      "target": "O-COMP-02",
      "domain": "D12",
      "cardinality": "N:N",
      "status": "implemented",
      "lifecycle": [
        "资格",
        "报名",
        "参赛",
        "结束"
      ],
      "evidence": [
        "world_cup/national_team modules"
      ]
    },
    {
      "id": "R-COMP-014",
      "layer": "L2",
      "name": "东道主关系指向国家",
      "source": "O-NAT-04",
      "target": "O-WORLD-06",
      "domain": "D12",
      "cardinality": "N:1",
      "status": "implemented",
      "lifecycle": [
        "候选",
        "确定",
        "主办",
        "归档"
      ],
      "evidence": [
        "WorldCupHostRecord"
      ]
    },
    {
      "id": "R-COMP-015",
      "layer": "L2",
      "name": "东道主关系对应赛事",
      "source": "O-NAT-04",
      "target": "O-COMP-02",
      "domain": "D12",
      "cardinality": "1:1",
      "status": "partial",
      "lifecycle": [
        "确定",
        "筹备",
        "主办",
        "完成"
      ],
      "evidence": [
        "world cup history + 设计关联"
      ]
    },
    {
      "id": "R-MATCH-001",
      "layer": "L2",
      "name": "赛程项兑现为比赛",
      "source": "O-COMP-07",
      "target": "O-MATCH-01",
      "domain": "D05",
      "cardinality": "1:0..1",
      "status": "implemented",
      "lifecycle": [
        "待赛",
        "初始化",
        "进行",
        "结束"
      ],
      "evidence": [
        "live match manager"
      ]
    },
    {
      "id": "R-MATCH-002",
      "layer": "L2",
      "name": "比赛使用配置",
      "source": "O-MATCH-01",
      "target": "O-MATCH-02",
      "domain": "D05",
      "cardinality": "1:1",
      "status": "implemented",
      "lifecycle": [
        "构建",
        "冻结",
        "归档"
      ],
      "evidence": [
        "MatchConfig"
      ]
    },
    {
      "id": "R-MATCH-003",
      "layer": "L2",
      "name": "球队提交战术计划",
      "source": "O-CLUB-02",
      "target": "O-MATCH-03",
      "domain": "D05",
      "cardinality": "1:N",
      "status": "implemented",
      "lifecycle": [
        "草拟",
        "启用",
        "调整",
        "替换"
      ],
      "evidence": [
        "Team tactics"
      ]
    },
    {
      "id": "R-MATCH-004",
      "layer": "L2",
      "name": "球队提交比赛阵容",
      "source": "O-CLUB-02",
      "target": "O-MATCH-04",
      "domain": "D05",
      "cardinality": "1:N",
      "status": "implemented",
      "lifecycle": [
        "选择",
        "校验",
        "提交",
        "比赛后归档"
      ],
      "evidence": [
        "team_builder"
      ]
    },
    {
      "id": "R-MATCH-005",
      "layer": "L2",
      "name": "阵容采用战术计划",
      "source": "O-MATCH-04",
      "target": "O-MATCH-03",
      "domain": "D05",
      "cardinality": "N:1",
      "status": "implemented",
      "lifecycle": [
        "绑定",
        "比赛中调整",
        "结束"
      ],
      "evidence": [
        "Match team data"
      ]
    },
    {
      "id": "R-MATCH-006",
      "layer": "L2",
      "name": "阵容包含角色分配",
      "source": "O-MATCH-04",
      "target": "O-MATCH-05",
      "domain": "D05",
      "cardinality": "1:N",
      "status": "implemented",
      "lifecycle": [
        "分配",
        "调整",
        "解除"
      ],
      "evidence": [
        "MatchRoles"
      ]
    },
    {
      "id": "R-MATCH-007",
      "layer": "L2",
      "name": "角色分配指向球员",
      "source": "O-MATCH-05",
      "target": "O-PER-02",
      "domain": "D05",
      "cardinality": "N:1",
      "status": "implemented",
      "lifecycle": [
        "分配",
        "上场",
        "换位/解除"
      ],
      "evidence": [
        "role mapping"
      ]
    },
    {
      "id": "R-MATCH-008",
      "layer": "L2",
      "name": "球员通过参与关系参加比赛",
      "source": "O-PER-02",
      "target": "O-MATCH-06",
      "domain": "D05",
      "cardinality": "1:N",
      "status": "partial",
      "lifecycle": [
        "入选",
        "替补/首发",
        "上场",
        "离场",
        "归档"
      ],
      "evidence": [
        "stats/report + 设计提案"
      ]
    },
    {
      "id": "R-MATCH-009",
      "layer": "L2",
      "name": "参与关系属于比赛",
      "source": "O-MATCH-06",
      "target": "O-MATCH-01",
      "domain": "D05",
      "cardinality": "N:1",
      "status": "partial",
      "lifecycle": [
        "注册",
        "活跃",
        "完成"
      ],
      "evidence": [
        "match stats + 设计提案"
      ]
    },
    {
      "id": "R-MATCH-010",
      "layer": "L2",
      "name": "比赛发生事件",
      "source": "O-MATCH-01",
      "target": "O-MATCH-07",
      "domain": "D05",
      "cardinality": "1:N",
      "status": "implemented",
      "lifecycle": [
        "产生",
        "确认",
        "写入报告"
      ],
      "evidence": [
        "MatchEvent"
      ]
    },
    {
      "id": "R-MATCH-011",
      "layer": "L2",
      "name": "事件发生在区域",
      "source": "O-MATCH-07",
      "target": "O-MATCH-11",
      "domain": "D05",
      "cardinality": "N:1",
      "status": "implemented",
      "lifecycle": [
        "定位",
        "解析",
        "归档"
      ],
      "evidence": [
        "Event zone"
      ]
    },
    {
      "id": "R-MATCH-012",
      "layer": "L2",
      "name": "球员参与比赛事件",
      "source": "O-PER-02",
      "target": "O-MATCH-07",
      "domain": "D05",
      "cardinality": "N:N",
      "status": "implemented",
      "lifecycle": [
        "发起/防守",
        "解析",
        "统计"
      ],
      "evidence": [
        "event participant ids"
      ]
    },
    {
      "id": "R-MATCH-013",
      "layer": "L2",
      "name": "比赛生成报告",
      "source": "O-MATCH-01",
      "target": "O-MATCH-08",
      "domain": "D05",
      "cardinality": "1:1",
      "status": "implemented",
      "lifecycle": [
        "累积",
        "终场生成",
        "提交"
      ],
      "evidence": [
        "MatchReport"
      ]
    },
    {
      "id": "R-MATCH-014",
      "layer": "L2",
      "name": "报告包含球员统计",
      "source": "O-MATCH-08",
      "target": "O-MATCH-09",
      "domain": "D13",
      "cardinality": "1:N",
      "status": "implemented",
      "lifecycle": [
        "累积",
        "汇总",
        "归档"
      ],
      "evidence": [
        "MatchReport.player_stats"
      ]
    },
    {
      "id": "R-MATCH-015",
      "layer": "L2",
      "name": "报告包含球队统计",
      "source": "O-MATCH-08",
      "target": "O-MATCH-10",
      "domain": "D13",
      "cardinality": "1:2",
      "status": "implemented",
      "lifecycle": [
        "累积",
        "汇总",
        "归档"
      ],
      "evidence": [
        "MatchReport home/away stats"
      ]
    },
    {
      "id": "R-MATCH-016",
      "layer": "L2",
      "name": "定位球计划服务比赛",
      "source": "O-MATCH-12",
      "target": "O-MATCH-01",
      "domain": "D05",
      "cardinality": "N:1",
      "status": "partial",
      "lifecycle": [
        "指定",
        "触发",
        "执行/替换"
      ],
      "evidence": [
        "SetPieceTakers"
      ]
    },
    {
      "id": "R-MATCH-017",
      "layer": "L2",
      "name": "比赛进入点球大战",
      "source": "O-MATCH-01",
      "target": "O-MATCH-13",
      "domain": "D05",
      "cardinality": "1:0..1",
      "status": "implemented",
      "lifecycle": [
        "触发",
        "进行",
        "决胜"
      ],
      "evidence": [
        "penalty shootout"
      ]
    },
    {
      "id": "R-MATCH-018",
      "layer": "L2",
      "name": "裁判执法比赛",
      "source": "O-PER-07",
      "target": "O-MATCH-01",
      "domain": "D14",
      "cardinality": "1:N",
      "status": "proposed",
      "lifecycle": [
        "指派",
        "执法",
        "评价"
      ],
      "evidence": [
        "IFAB rules + 设计提案"
      ]
    },
    {
      "id": "R-MATCH-019",
      "layer": "L2",
      "name": "比赛结果更新赛程项",
      "source": "O-MATCH-08",
      "target": "O-COMP-07",
      "domain": "D06",
      "cardinality": "1:1",
      "status": "implemented",
      "lifecycle": [
        "提交",
        "校验",
        "锁定"
      ],
      "evidence": [
        "apply_match_report"
      ]
    },
    {
      "id": "R-MATCH-020",
      "layer": "L2",
      "name": "比赛结果更新积分榜",
      "source": "O-MATCH-08",
      "target": "O-COMP-08",
      "domain": "D06",
      "cardinality": "1:N",
      "status": "implemented",
      "lifecycle": [
        "读取结果",
        "应用",
        "重排"
      ],
      "evidence": [
        "league standings update"
      ]
    },
    {
      "id": "R-DEV-001",
      "layer": "L2",
      "name": "球队执行训练计划",
      "source": "O-CLUB-02",
      "target": "O-DEV-01",
      "domain": "D07",
      "cardinality": "1:N",
      "status": "implemented",
      "lifecycle": [
        "制定",
        "启用",
        "执行",
        "替换"
      ],
      "evidence": [
        "training.rs"
      ]
    },
    {
      "id": "R-DEV-002",
      "layer": "L2",
      "name": "训练计划包含小组",
      "source": "O-DEV-01",
      "target": "O-DEV-02",
      "domain": "D07",
      "cardinality": "1:N",
      "status": "implemented",
      "lifecycle": [
        "组建",
        "训练",
        "调整"
      ],
      "evidence": [
        "TrainingGroup"
      ]
    },
    {
      "id": "R-DEV-003",
      "layer": "L2",
      "name": "球员加入训练小组",
      "source": "O-PER-02",
      "target": "O-DEV-02",
      "domain": "D07",
      "cardinality": "N:N",
      "status": "implemented",
      "lifecycle": [
        "分配",
        "参与",
        "调组"
      ],
      "evidence": [
        "TrainingGroup.player_ids"
      ]
    },
    {
      "id": "R-DEV-004",
      "layer": "L2",
      "name": "球员接受个人训练任务",
      "source": "O-PER-02",
      "target": "O-DEV-03",
      "domain": "D07",
      "cardinality": "1:N",
      "status": "partial",
      "lifecycle": [
        "分配",
        "执行",
        "复核",
        "完成/变更"
      ],
      "evidence": [
        "training_focus + 设计提案"
      ]
    },
    {
      "id": "R-DEV-005",
      "layer": "L2",
      "name": "员工指导训练小组",
      "source": "O-PER-03",
      "target": "O-DEV-02",
      "domain": "D07",
      "cardinality": "N:N",
      "status": "implemented",
      "lifecycle": [
        "指派",
        "执教",
        "调整"
      ],
      "evidence": [
        "training coaching bonus"
      ]
    },
    {
      "id": "R-DEV-006",
      "layer": "L2",
      "name": "球员遭受伤病",
      "source": "O-PER-02",
      "target": "O-DEV-04",
      "domain": "D07",
      "cardinality": "1:N",
      "status": "implemented",
      "lifecycle": [
        "发生",
        "诊断",
        "恢复",
        "结束"
      ],
      "evidence": [
        "Player.injury"
      ]
    },
    {
      "id": "R-DEV-007",
      "layer": "L2",
      "name": "球员拥有体能状态",
      "source": "O-PER-02",
      "target": "O-DEV-05",
      "domain": "D07",
      "cardinality": "1:1",
      "status": "implemented",
      "lifecycle": [
        "初始化",
        "消耗/恢复",
        "退役冻结"
      ],
      "evidence": [
        "condition/fitness/fatigue"
      ]
    },
    {
      "id": "R-DEV-008",
      "layer": "L2",
      "name": "球员拥有士气核心",
      "source": "O-PER-02",
      "target": "O-DEV-06",
      "domain": "D07",
      "cardinality": "1:1",
      "status": "implemented",
      "lifecycle": [
        "初始化",
        "受事件更新",
        "衰减/恢复"
      ],
      "evidence": [
        "PlayerMoraleCore"
      ]
    },
    {
      "id": "R-DEV-009",
      "layer": "L2",
      "name": "球员提出议题",
      "source": "O-PER-02",
      "target": "O-DEV-07",
      "domain": "D07",
      "cardinality": "1:N",
      "status": "implemented",
      "lifecycle": [
        "触发",
        "待回应",
        "解决/恶化",
        "关闭"
      ],
      "evidence": [
        "PlayerIssue"
      ]
    },
    {
      "id": "R-DEV-010",
      "layer": "L2",
      "name": "经理向球员作出承诺",
      "source": "O-PER-01",
      "target": "O-DEV-08",
      "domain": "D11",
      "cardinality": "1:N",
      "status": "implemented",
      "lifecycle": [
        "提出",
        "有效",
        "履行/违背",
        "归档"
      ],
      "evidence": [
        "PlayerPromise"
      ]
    },
    {
      "id": "R-DEV-011",
      "layer": "L2",
      "name": "承诺面向球员",
      "source": "O-DEV-08",
      "target": "O-PER-02",
      "domain": "D11",
      "cardinality": "N:1",
      "status": "implemented",
      "lifecycle": [
        "生效",
        "等待",
        "结算"
      ],
      "evidence": [
        "promise belongs to player"
      ]
    },
    {
      "id": "R-DEV-012",
      "layer": "L2",
      "name": "球员表现出特质",
      "source": "O-PER-02",
      "target": "O-DEV-09",
      "domain": "D03",
      "cardinality": "N:N",
      "status": "implemented",
      "lifecycle": [
        "获得",
        "激活",
        "保留/淡化"
      ],
      "evidence": [
        "Player.traits"
      ]
    },
    {
      "id": "R-DEV-013",
      "layer": "L2",
      "name": "伤病进入康复计划",
      "source": "O-DEV-04",
      "target": "O-DEV-10",
      "domain": "D07",
      "cardinality": "1:0..1",
      "status": "proposed",
      "lifecycle": [
        "诊断",
        "计划",
        "分阶段恢复",
        "复出"
      ],
      "evidence": [
        "设计提案"
      ]
    },
    {
      "id": "R-DEV-014",
      "layer": "L2",
      "name": "设施支持训练计划",
      "source": "O-CLUB-06",
      "target": "O-DEV-01",
      "domain": "D07",
      "cardinality": "N:N",
      "status": "implemented",
      "lifecycle": [
        "可用",
        "使用",
        "升级影响"
      ],
      "evidence": [
        "facility effects"
      ]
    },
    {
      "id": "R-SCT-001",
      "layer": "L2",
      "name": "俱乐部发起考察任务",
      "source": "O-CLUB-01",
      "target": "O-SCT-01",
      "domain": "D08",
      "cardinality": "1:N",
      "status": "implemented",
      "lifecycle": [
        "创建",
        "执行",
        "完成/取消"
      ],
      "evidence": [
        "scouting assignments"
      ]
    },
    {
      "id": "R-SCT-002",
      "layer": "L2",
      "name": "员工执行考察任务",
      "source": "O-PER-03",
      "target": "O-SCT-01",
      "domain": "D08",
      "cardinality": "1:N",
      "status": "implemented",
      "lifecycle": [
        "指派",
        "观察",
        "报告",
        "完成"
      ],
      "evidence": [
        "assignment.staff_id"
      ]
    },
    {
      "id": "R-SCT-003",
      "layer": "L2",
      "name": "考察任务观察球员",
      "source": "O-SCT-01",
      "target": "O-PER-02",
      "domain": "D08",
      "cardinality": "N:N",
      "status": "implemented",
      "lifecycle": [
        "发现",
        "跟踪",
        "完成/丢失"
      ],
      "evidence": [
        "assignment target"
      ]
    },
    {
      "id": "R-SCT-004",
      "layer": "L2",
      "name": "考察任务产生报告",
      "source": "O-SCT-01",
      "target": "O-SCT-02",
      "domain": "D08",
      "cardinality": "1:N",
      "status": "implemented",
      "lifecycle": [
        "草稿",
        "更新",
        "发布",
        "过期"
      ],
      "evidence": [
        "scout report message"
      ]
    },
    {
      "id": "R-SCT-005",
      "layer": "L2",
      "name": "报告基于观察证据",
      "source": "O-SCT-02",
      "target": "O-SCT-03",
      "domain": "D08",
      "cardinality": "1:N",
      "status": "proposed",
      "lifecycle": [
        "采集",
        "加权",
        "引用",
        "过期"
      ],
      "evidence": [
        "设计提案"
      ]
    },
    {
      "id": "R-SCT-006",
      "layer": "L2",
      "name": "青训任务搜索地区",
      "source": "O-SCT-04",
      "target": "O-WORLD-05",
      "domain": "D08",
      "cardinality": "N:1",
      "status": "implemented",
      "lifecycle": [
        "选择",
        "搜索",
        "完成"
      ],
      "evidence": [
        "YouthScoutingRegion"
      ]
    },
    {
      "id": "R-SCT-007",
      "layer": "L2",
      "name": "青训任务产生招募批次",
      "source": "O-SCT-04",
      "target": "O-SCT-05",
      "domain": "D08",
      "cardinality": "1:N",
      "status": "implemented",
      "lifecycle": [
        "搜索",
        "发现",
        "招募"
      ],
      "evidence": [
        "youth recruitment"
      ]
    },
    {
      "id": "R-SCT-008",
      "layer": "L2",
      "name": "候选名单包含球员",
      "source": "O-SCT-06",
      "target": "O-PER-02",
      "domain": "D08",
      "cardinality": "N:N",
      "status": "proposed",
      "lifecycle": [
        "加入",
        "排序",
        "接触/移除"
      ],
      "evidence": [
        "设计提案"
      ]
    },
    {
      "id": "R-MKT-001",
      "layer": "L2",
      "name": "球员以合同服务俱乐部",
      "source": "O-MKT-01",
      "target": "O-PER-02",
      "domain": "D09",
      "cardinality": "N:1",
      "status": "partial",
      "lifecycle": [
        "报价",
        "签署",
        "生效",
        "履约",
        "续约/到期/终止"
      ],
      "evidence": [
        "Player contract fields"
      ]
    },
    {
      "id": "R-MKT-002",
      "layer": "L2",
      "name": "合同约束俱乐部",
      "source": "O-MKT-01",
      "target": "O-CLUB-01",
      "domain": "D09",
      "cardinality": "N:1",
      "status": "partial",
      "lifecycle": [
        "签署",
        "履约",
        "结束"
      ],
      "evidence": [
        "team/player contract"
      ]
    },
    {
      "id": "R-MKT-003",
      "layer": "L2",
      "name": "球员注册于球队",
      "source": "O-MKT-03",
      "target": "O-CLUB-02",
      "domain": "D14",
      "cardinality": "N:1",
      "status": "proposed",
      "lifecycle": [
        "申请",
        "批准",
        "有效",
        "暂停/失效"
      ],
      "evidence": [
        "设计提案"
      ]
    },
    {
      "id": "R-MKT-004",
      "layer": "L2",
      "name": "注册资格面向球员",
      "source": "O-MKT-03",
      "target": "O-PER-02",
      "domain": "D14",
      "cardinality": "N:1",
      "status": "proposed",
      "lifecycle": [
        "申请",
        "有效",
        "失效"
      ],
      "evidence": [
        "设计提案"
      ]
    },
    {
      "id": "R-MKT-005",
      "layer": "L2",
      "name": "注册资格限定赛事",
      "source": "O-MKT-03",
      "target": "O-COMP-02",
      "domain": "D14",
      "cardinality": "N:1",
      "status": "proposed",
      "lifecycle": [
        "申请",
        "赛事有效期",
        "终止"
      ],
      "evidence": [
        "设计提案"
      ]
    },
    {
      "id": "R-MKT-006",
      "layer": "L2",
      "name": "转会报价指向球员",
      "source": "O-MKT-04",
      "target": "O-PER-02",
      "domain": "D09",
      "cardinality": "N:1",
      "status": "implemented",
      "lifecycle": [
        "草拟",
        "提交",
        "接受/拒绝/撤回"
      ],
      "evidence": [
        "TransferOffer.player_id"
      ]
    },
    {
      "id": "R-MKT-007",
      "layer": "L2",
      "name": "转会谈判处理报价",
      "source": "O-MKT-05",
      "target": "O-MKT-04",
      "domain": "D09",
      "cardinality": "1:N",
      "status": "implemented",
      "lifecycle": [
        "开启",
        "多轮还价",
        "达成/失败"
      ],
      "evidence": [
        "transfer negotiation"
      ]
    },
    {
      "id": "R-MKT-008",
      "layer": "L2",
      "name": "完成转会源于谈判",
      "source": "O-MKT-06",
      "target": "O-MKT-05",
      "domain": "D09",
      "cardinality": "1:1",
      "status": "implemented",
      "lifecycle": [
        "达成",
        "执行",
        "归档"
      ],
      "evidence": [
        "transfer execution"
      ]
    },
    {
      "id": "R-MKT-009",
      "layer": "L2",
      "name": "租借报价指向球员",
      "source": "O-MKT-07",
      "target": "O-PER-02",
      "domain": "D09",
      "cardinality": "N:1",
      "status": "implemented",
      "lifecycle": [
        "提交",
        "接受/拒绝",
        "过期"
      ],
      "evidence": [
        "LoanOffer"
      ]
    },
    {
      "id": "R-MKT-010",
      "layer": "L2",
      "name": "租借报价转为生效租借",
      "source": "O-MKT-07",
      "target": "O-MKT-08",
      "domain": "D09",
      "cardinality": "1:0..1",
      "status": "implemented",
      "lifecycle": [
        "接受",
        "生效",
        "召回/到期"
      ],
      "evidence": [
        "loan execution"
      ]
    },
    {
      "id": "R-MKT-011",
      "layer": "L2",
      "name": "租借关系使用球员",
      "source": "O-MKT-08",
      "target": "O-PER-02",
      "domain": "D09",
      "cardinality": "N:1",
      "status": "implemented",
      "lifecycle": [
        "加入",
        "效力",
        "返回"
      ],
      "evidence": [
        "ActiveLoan.player"
      ]
    },
    {
      "id": "R-MKT-012",
      "layer": "L2",
      "name": "续约会话更新合同",
      "source": "O-MKT-09",
      "target": "O-MKT-01",
      "domain": "D09",
      "cardinality": "N:1",
      "status": "implemented",
      "lifecycle": [
        "开启",
        "谈判",
        "签署/失败"
      ],
      "evidence": [
        "renewals.rs"
      ]
    },
    {
      "id": "R-MKT-013",
      "layer": "L2",
      "name": "退出意图作用于合同",
      "source": "O-MKT-10",
      "target": "O-MKT-01",
      "domain": "D09",
      "cardinality": "N:1",
      "status": "implemented",
      "lifecycle": [
        "设置",
        "等待执行",
        "清除/完成"
      ],
      "evidence": [
        "termination.rs"
      ]
    },
    {
      "id": "R-MKT-014",
      "layer": "L2",
      "name": "工作机会来自岗位空缺",
      "source": "O-MKT-11",
      "target": "O-CLUB-05",
      "domain": "D09",
      "cardinality": "N:1",
      "status": "implemented",
      "lifecycle": [
        "发现",
        "开放",
        "填补/关闭"
      ],
      "evidence": [
        "job offers"
      ]
    },
    {
      "id": "R-MKT-015",
      "layer": "L2",
      "name": "经理申请工作机会",
      "source": "O-MKT-12",
      "target": "O-MKT-11",
      "domain": "D09",
      "cardinality": "N:1",
      "status": "partial",
      "lifecycle": [
        "提交",
        "评估",
        "接受/拒绝/撤回"
      ],
      "evidence": [
        "JobApplicationResult"
      ]
    },
    {
      "id": "R-MKT-016",
      "layer": "L2",
      "name": "工作申请来自经理",
      "source": "O-MKT-12",
      "target": "O-PER-01",
      "domain": "D09",
      "cardinality": "N:1",
      "status": "partial",
      "lifecycle": [
        "提交",
        "等待",
        "结算"
      ],
      "evidence": [
        "job application"
      ]
    },
    {
      "id": "R-FIN-001",
      "layer": "L2",
      "name": "合同产生工资承诺",
      "source": "O-MKT-01",
      "target": "O-FIN-03",
      "domain": "D10",
      "cardinality": "1:N",
      "status": "partial",
      "lifecycle": [
        "签署",
        "周期到期",
        "支付",
        "结束"
      ],
      "evidence": [
        "wage policy"
      ]
    },
    {
      "id": "R-FIN-002",
      "layer": "L2",
      "name": "财务交易改变预算和余额",
      "source": "O-FIN-02",
      "target": "O-FIN-01",
      "domain": "D10",
      "cardinality": "N:1",
      "status": "implemented",
      "lifecycle": [
        "计划",
        "发生",
        "过账"
      ],
      "evidence": [
        "FinancialTransaction"
      ]
    },
    {
      "id": "R-FIN-003",
      "layer": "L2",
      "name": "赞助协议连接赞助商",
      "source": "O-FIN-04",
      "target": "O-CLUB-09",
      "domain": "D10",
      "cardinality": "N:1",
      "status": "partial",
      "lifecycle": [
        "谈判",
        "签署",
        "履约",
        "结束"
      ],
      "evidence": [
        "Sponsorship"
      ]
    },
    {
      "id": "R-FIN-004",
      "layer": "L2",
      "name": "赞助协议连接俱乐部",
      "source": "O-FIN-04",
      "target": "O-CLUB-01",
      "domain": "D10",
      "cardinality": "N:1",
      "status": "implemented",
      "lifecycle": [
        "签署",
        "生效",
        "续约/终止"
      ],
      "evidence": [
        "Team.sponsorships"
      ]
    },
    {
      "id": "R-FIN-005",
      "layer": "L2",
      "name": "赞助协议包含奖金条件",
      "source": "O-FIN-04",
      "target": "O-FIN-05",
      "domain": "D10",
      "cardinality": "1:N",
      "status": "implemented",
      "lifecycle": [
        "定义",
        "跟踪",
        "触发/过期"
      ],
      "evidence": [
        "Sponsorship bonuses"
      ]
    },
    {
      "id": "R-FIN-006",
      "layer": "L2",
      "name": "俱乐部发起营销活动",
      "source": "O-CLUB-01",
      "target": "O-FIN-06",
      "domain": "D10",
      "cardinality": "1:N",
      "status": "implemented",
      "lifecycle": [
        "预览",
        "批准",
        "执行",
        "结算"
      ],
      "evidence": [
        "marketing campaign"
      ]
    },
    {
      "id": "R-FIN-007",
      "layer": "L2",
      "name": "董事会向俱乐部提供支持",
      "source": "O-FIN-07",
      "target": "O-CLUB-01",
      "domain": "D10",
      "cardinality": "N:1",
      "status": "implemented",
      "lifecycle": [
        "申请",
        "评估",
        "支付/拒绝"
      ],
      "evidence": [
        "board support"
      ]
    },
    {
      "id": "R-FIN-008",
      "layer": "L2",
      "name": "赛事产生奖金收入",
      "source": "O-COMP-02",
      "target": "O-FIN-08",
      "domain": "D10",
      "cardinality": "1:N",
      "status": "partial",
      "lifecycle": [
        "满足条件",
        "确认",
        "支付"
      ],
      "evidence": [
        "financial transaction + 设计提案"
      ]
    },
    {
      "id": "R-FIN-009",
      "layer": "L2",
      "name": "转会产生分期义务",
      "source": "O-MKT-06",
      "target": "O-FIN-09",
      "domain": "D10",
      "cardinality": "1:N",
      "status": "proposed",
      "lifecycle": [
        "约定",
        "到期",
        "支付/违约"
      ],
      "evidence": [
        "设计提案"
      ]
    },
    {
      "id": "R-FIN-010",
      "layer": "L2",
      "name": "财务交易过账到账户",
      "source": "O-FIN-02",
      "target": "O-FIN-10",
      "domain": "D10",
      "cardinality": "N:N",
      "status": "proposed",
      "lifecycle": [
        "生成分录",
        "过账",
        "冲销/更正"
      ],
      "evidence": [
        "设计提案：双重记账"
      ]
    },
    {
      "id": "R-FIN-011",
      "layer": "L2",
      "name": "设施消耗俱乐部预算",
      "source": "O-CLUB-06",
      "target": "O-FIN-01",
      "domain": "D10",
      "cardinality": "N:1",
      "status": "implemented",
      "lifecycle": [
        "预览",
        "批准",
        "扣款",
        "升级"
      ],
      "evidence": [
        "club upgrade facility"
      ]
    },
    {
      "id": "R-NAR-001",
      "layer": "L2",
      "name": "消息附带玩家动作",
      "source": "O-NAR-01",
      "target": "O-NAR-02",
      "domain": "D11",
      "cardinality": "1:0..N",
      "status": "implemented",
      "lifecycle": [
        "生成",
        "可执行",
        "执行/过期"
      ],
      "evidence": [
        "InboxMessage.action"
      ]
    },
    {
      "id": "R-NAR-002",
      "layer": "L2",
      "name": "消息送达经理",
      "source": "O-NAR-01",
      "target": "O-PER-01",
      "domain": "D11",
      "cardinality": "N:1",
      "status": "implemented",
      "lifecycle": [
        "生成",
        "未读",
        "已读/处理"
      ],
      "evidence": [
        "inbox"
      ]
    },
    {
      "id": "R-NAR-003",
      "layer": "L2",
      "name": "新闻引用比赛报告",
      "source": "O-NAR-03",
      "target": "O-MATCH-08",
      "domain": "D11",
      "cardinality": "N:0..1",
      "status": "implemented",
      "lifecycle": [
        "生成",
        "发布",
        "归档"
      ],
      "evidence": [
        "news/match_report.rs"
      ]
    },
    {
      "id": "R-NAR-004",
      "layer": "L2",
      "name": "传闻指向球员",
      "source": "O-NAR-04",
      "target": "O-PER-02",
      "domain": "D11",
      "cardinality": "N:1",
      "status": "implemented",
      "lifecycle": [
        "出现",
        "传播",
        "证实/消散"
      ],
      "evidence": [
        "TransferRumour.player_id"
      ]
    },
    {
      "id": "R-NAR-005",
      "layer": "L2",
      "name": "新闻推动媒体议题",
      "source": "O-NAR-03",
      "target": "O-NAR-05",
      "domain": "D11",
      "cardinality": "N:N",
      "status": "proposed",
      "lifecycle": [
        "触发",
        "强化",
        "转向",
        "衰减"
      ],
      "evidence": [
        "设计提案"
      ]
    },
    {
      "id": "R-NAR-006",
      "layer": "L2",
      "name": "媒体议题影响球迷群体",
      "source": "O-NAR-05",
      "target": "O-CLUB-07",
      "domain": "D11",
      "cardinality": "N:N",
      "status": "proposed",
      "lifecycle": [
        "曝光",
        "解释",
        "情绪变化",
        "衰减"
      ],
      "evidence": [
        "设计提案"
      ]
    },
    {
      "id": "R-NAT-001",
      "layer": "L2",
      "name": "国家队代表国家",
      "source": "O-NAT-01",
      "target": "O-WORLD-06",
      "domain": "D12",
      "cardinality": "1:1",
      "status": "implemented",
      "lifecycle": [
        "建立",
        "参赛",
        "历史延续"
      ],
      "evidence": [
        "NationalTeam.country_code"
      ]
    },
    {
      "id": "R-NAT-002",
      "layer": "L2",
      "name": "国家队征召球员",
      "source": "O-NAT-02",
      "target": "O-PER-02",
      "domain": "D12",
      "cardinality": "N:1",
      "status": "partial",
      "lifecycle": [
        "预选",
        "征召",
        "报到",
        "释放"
      ],
      "evidence": [
        "national team squad logic"
      ]
    },
    {
      "id": "R-NAT-003",
      "layer": "L2",
      "name": "征召属于国家队",
      "source": "O-NAT-02",
      "target": "O-NAT-01",
      "domain": "D12",
      "cardinality": "N:1",
      "status": "partial",
      "lifecycle": [
        "选择",
        "生效",
        "结束"
      ],
      "evidence": [
        "national team module"
      ]
    },
    {
      "id": "R-NAT-004",
      "layer": "L2",
      "name": "征召发生于国际窗口",
      "source": "O-NAT-02",
      "target": "O-NAT-03",
      "domain": "D12",
      "cardinality": "N:1",
      "status": "proposed",
      "lifecycle": [
        "窗口开放",
        "征召有效",
        "释放"
      ],
      "evidence": [
        "设计提案"
      ]
    },
    {
      "id": "R-HIS-001",
      "layer": "L2",
      "name": "世界维护历史档案",
      "source": "O-WORLD-01",
      "target": "O-HIS-01",
      "domain": "D13",
      "cardinality": "1:1",
      "status": "implemented",
      "lifecycle": [
        "初始化",
        "追加",
        "封存"
      ],
      "evidence": [
        "Game.world_history"
      ]
    },
    {
      "id": "R-HIS-002",
      "layer": "L2",
      "name": "球队写入赛季记录",
      "source": "O-CLUB-02",
      "target": "O-HIS-02",
      "domain": "D13",
      "cardinality": "1:N",
      "status": "implemented",
      "lifecycle": [
        "赛季开始",
        "累计",
        "赛季封存"
      ],
      "evidence": [
        "TeamSeasonRecord"
      ]
    },
    {
      "id": "R-HIS-003",
      "layer": "L2",
      "name": "球员拥有职业条目",
      "source": "O-PER-02",
      "target": "O-HIS-03",
      "domain": "D13",
      "cardinality": "1:N",
      "status": "implemented",
      "lifecycle": [
        "开始赛季",
        "累计",
        "封存"
      ],
      "evidence": [
        "CareerEntry"
      ]
    },
    {
      "id": "R-HIS-004",
      "layer": "L2",
      "name": "球员拥有流动历史",
      "source": "O-PER-02",
      "target": "O-HIS-04",
      "domain": "D13",
      "cardinality": "1:N",
      "status": "implemented",
      "lifecycle": [
        "事件发生",
        "记录",
        "永久保留"
      ],
      "evidence": [
        "movement_history"
      ]
    },
    {
      "id": "R-HIS-005",
      "layer": "L2",
      "name": "对抗关系连接球队",
      "source": "O-HIS-05",
      "target": "O-CLUB-02",
      "domain": "D13",
      "cardinality": "N:N",
      "status": "partial",
      "lifecycle": [
        "形成",
        "强化",
        "维持",
        "衰减"
      ],
      "evidence": [
        "WorldRivalry 主要面向国家；设计扩展球队"
      ]
    },
    {
      "id": "R-HIS-006",
      "layer": "L2",
      "name": "国家拥有排名记录",
      "source": "O-WORLD-06",
      "target": "O-HIS-06",
      "domain": "D13",
      "cardinality": "1:N",
      "status": "implemented",
      "lifecycle": [
        "计算",
        "发布",
        "历史保留"
      ],
      "evidence": [
        "NationRankingRecord"
      ]
    },
    {
      "id": "R-HIS-007",
      "layer": "L2",
      "name": "比赛报告写入统计仓",
      "source": "O-MATCH-08",
      "target": "O-HIS-07",
      "domain": "D13",
      "cardinality": "N:1",
      "status": "implemented",
      "lifecycle": [
        "生成",
        "写入",
        "查询"
      ],
      "evidence": [
        "StatsState"
      ]
    }
  ],
  "events": [
    {
      "id": "E-WORLD-001",
      "layer": "L2",
      "name": "足球世界创建",
      "domain": "D01",
      "status": "implemented",
      "changes": [
        "生成对象和稳定编号",
        "设置日期、种子和激活范围"
      ],
      "evidence": [
        "Game::new / world generator"
      ]
    },
    {
      "id": "E-WORLD-002",
      "layer": "L2",
      "name": "一天推进开始",
      "domain": "D15",
      "status": "implemented",
      "changes": [
        "冻结今日上下文",
        "启动日处理阶段"
      ],
      "evidence": [
        "process_day_with_capture"
      ]
    },
    {
      "id": "E-WORLD-003",
      "layer": "L2",
      "name": "一天推进提交",
      "domain": "D15",
      "status": "implemented",
      "changes": [
        "世界日期增加",
        "消息和状态可见"
      ],
      "evidence": [
        "GameClock.advance_days"
      ]
    },
    {
      "id": "E-WORLD-004",
      "layer": "L2",
      "name": "转会窗口开放",
      "domain": "D01",
      "status": "implemented",
      "changes": [
        "允许窗口内交易和部分注册动作"
      ],
      "evidence": [
        "SeasonContext transfer window"
      ]
    },
    {
      "id": "E-WORLD-005",
      "layer": "L2",
      "name": "转会窗口关闭",
      "domain": "D01",
      "status": "implemented",
      "changes": [
        "阻止新的窗口内交易执行"
      ],
      "evidence": [
        "season context"
      ]
    },
    {
      "id": "E-WORLD-006",
      "layer": "L2",
      "name": "赛季开始",
      "domain": "D01",
      "status": "implemented",
      "changes": [
        "更新赛季阶段",
        "生成/激活赛事与目标"
      ],
      "evidence": [
        "season_context/end_of_season"
      ]
    },
    {
      "id": "E-WORLD-007",
      "layer": "L2",
      "name": "赛季结束",
      "domain": "D01",
      "status": "implemented",
      "changes": [
        "结算赛事、奖项、升降级与历史"
      ],
      "evidence": [
        "end_of_season.rs"
      ]
    },
    {
      "id": "E-WORLD-008",
      "layer": "L2",
      "name": "内容包加载",
      "domain": "D01",
      "status": "implemented",
      "changes": [
        "合并世界定义",
        "锁定包版本和哈希"
      ],
      "evidence": [
        "generator/package.rs"
      ]
    },
    {
      "id": "E-WORLD-009",
      "layer": "L2",
      "name": "规则版本生效",
      "domain": "D14",
      "status": "proposed",
      "changes": [
        "后续事件采用新规则",
        "旧存档保持规则引用"
      ],
      "evidence": [
        "设计提案"
      ]
    },
    {
      "id": "E-WORLD-010",
      "layer": "L2",
      "name": "保真范围改变",
      "domain": "D15",
      "status": "partial",
      "changes": [
        "地区/赛事进入详细或休眠模拟"
      ],
      "evidence": [
        "active scope fields + 设计提案：显式事件"
      ]
    },
    {
      "id": "E-CLUB-001",
      "layer": "L2",
      "name": "经理上任",
      "domain": "D04",
      "status": "implemented",
      "changes": [
        "建立任职关系",
        "写入职业记录",
        "关闭岗位空缺"
      ],
      "evidence": [
        "manager appointment/job offers"
      ]
    },
    {
      "id": "E-CLUB-002",
      "layer": "L2",
      "name": "经理收到警告",
      "domain": "D04",
      "status": "implemented",
      "changes": [
        "警告阶段升高",
        "解雇风险增加"
      ],
      "evidence": [
        "firing.rs"
      ]
    },
    {
      "id": "E-CLUB-003",
      "layer": "L2",
      "name": "经理被解雇",
      "domain": "D04",
      "status": "implemented",
      "changes": [
        "结束任职",
        "产生岗位空缺",
        "经理回到工作市场"
      ],
      "evidence": [
        "firing.rs"
      ]
    },
    {
      "id": "E-CLUB-004",
      "layer": "L2",
      "name": "经理辞职",
      "domain": "D04",
      "status": "implemented",
      "changes": [
        "结束任职",
        "产生岗位空缺"
      ],
      "evidence": [
        "manager career flow"
      ]
    },
    {
      "id": "E-CLUB-005",
      "layer": "L2",
      "name": "董事会目标下达",
      "domain": "D04",
      "status": "implemented",
      "changes": [
        "建立目标和评价窗口"
      ],
      "evidence": [
        "board_objectives.rs"
      ]
    },
    {
      "id": "E-CLUB-006",
      "layer": "L2",
      "name": "董事会目标复核",
      "domain": "D04",
      "status": "implemented",
      "changes": [
        "更新完成度、信任和警告"
      ],
      "evidence": [
        "board objective evaluation"
      ]
    },
    {
      "id": "E-CLUB-007",
      "layer": "L2",
      "name": "岗位空缺开放",
      "domain": "D04",
      "status": "implemented",
      "changes": [
        "职位进入经理/员工市场"
      ],
      "evidence": [
        "Game.vacancies"
      ]
    },
    {
      "id": "E-CLUB-008",
      "layer": "L2",
      "name": "岗位空缺填补",
      "domain": "D04",
      "status": "implemented",
      "changes": [
        "关闭空缺",
        "建立任职或劳动关系"
      ],
      "evidence": [
        "ai_hiring/job_offers"
      ]
    },
    {
      "id": "E-CLUB-009",
      "layer": "L2",
      "name": "设施升级完成",
      "domain": "D10",
      "status": "implemented",
      "changes": [
        "扣除资金",
        "提高设施等级和长期能力"
      ],
      "evidence": [
        "club.rs:upgrade_facility"
      ]
    },
    {
      "id": "E-CLUB-010",
      "layer": "L2",
      "name": "球迷抗议或抵制",
      "domain": "D11",
      "status": "proposed",
      "changes": [
        "支持度、收入和治理压力改变"
      ],
      "evidence": [
        "设计提案"
      ]
    },
    {
      "id": "E-CLUB-011",
      "layer": "L2",
      "name": "俱乐部许可批准",
      "domain": "D14",
      "status": "external-rule",
      "changes": [
        "获得赛事参赛资格"
      ],
      "evidence": [
        "UEFA licensing rules"
      ]
    },
    {
      "id": "E-CLUB-012",
      "layer": "L2",
      "name": "俱乐部许可拒绝/撤销",
      "domain": "D14",
      "status": "external-rule",
      "changes": [
        "失去参赛资格并触发治理危机"
      ],
      "evidence": [
        "UEFA licensing rules"
      ]
    },
    {
      "id": "E-COMP-001",
      "layer": "L2",
      "name": "球队取得赛事资格",
      "domain": "D06",
      "status": "implemented",
      "changes": [
        "加入参赛者集合"
      ],
      "evidence": [
        "berth/promotion resolution"
      ]
    },
    {
      "id": "E-COMP-002",
      "layer": "L2",
      "name": "赛事抽签或分组",
      "domain": "D06",
      "status": "implemented",
      "changes": [
        "确定小组或淘汰对阵"
      ],
      "evidence": [
        "group_stage.rs"
      ]
    },
    {
      "id": "E-COMP-003",
      "layer": "L2",
      "name": "赛程项排定",
      "domain": "D06",
      "status": "implemented",
      "changes": [
        "确定双方、日期和赛事归属"
      ],
      "evidence": [
        "schedule.rs"
      ]
    },
    {
      "id": "E-COMP-004",
      "layer": "L2",
      "name": "赛程项改期",
      "domain": "D06",
      "status": "partial",
      "changes": [
        "改变比赛日期并重新评估冲突"
      ],
      "evidence": [
        "fixture status/date fields",
        "设计提案：显式改期事件"
      ]
    },
    {
      "id": "E-COMP-005",
      "layer": "L2",
      "name": "积分榜更新",
      "domain": "D06",
      "status": "implemented",
      "changes": [
        "更新胜平负、得失球、积分和排名"
      ],
      "evidence": [
        "standing update"
      ]
    },
    {
      "id": "E-COMP-006",
      "layer": "L2",
      "name": "赛事阶段完成",
      "domain": "D06",
      "status": "implemented",
      "changes": [
        "确认晋级者或淘汰者"
      ],
      "evidence": [
        "group_stage.rs"
      ]
    },
    {
      "id": "E-COMP-007",
      "layer": "L2",
      "name": "球队晋级",
      "domain": "D06",
      "status": "implemented",
      "changes": [
        "进入下一阶段"
      ],
      "evidence": [
        "knockout/group progression"
      ]
    },
    {
      "id": "E-COMP-008",
      "layer": "L2",
      "name": "球队淘汰",
      "domain": "D06",
      "status": "implemented",
      "changes": [
        "结束本届赛事参与"
      ],
      "evidence": [
        "competition state"
      ]
    },
    {
      "id": "E-COMP-009",
      "layer": "L2",
      "name": "球队夺冠",
      "domain": "D06",
      "status": "implemented",
      "changes": [
        "写入冠军、奖杯、声望与奖金"
      ],
      "evidence": [
        "end_of_season/world_history"
      ]
    },
    {
      "id": "E-COMP-010",
      "layer": "L2",
      "name": "球队升级",
      "domain": "D06",
      "status": "implemented",
      "changes": [
        "下季进入更高等级赛事"
      ],
      "evidence": [
        "promotion.rs"
      ]
    },
    {
      "id": "E-COMP-011",
      "layer": "L2",
      "name": "球队降级",
      "domain": "D06",
      "status": "implemented",
      "changes": [
        "下季进入更低等级赛事"
      ],
      "evidence": [
        "promotion.rs"
      ]
    },
    {
      "id": "E-COMP-012",
      "layer": "L2",
      "name": "资格名额确认",
      "domain": "D06",
      "status": "implemented",
      "changes": [
        "球队获得目标赛事资格"
      ],
      "evidence": [
        "berth resolution"
      ]
    },
    {
      "id": "E-COMP-013",
      "layer": "L2",
      "name": "赛季奖项颁发",
      "domain": "D13",
      "status": "implemented",
      "changes": [
        "写入获奖者和历史"
      ],
      "evidence": [
        "season_awards.rs"
      ]
    },
    {
      "id": "E-MATCH-001",
      "layer": "L2",
      "name": "比赛初始化",
      "domain": "D05",
      "status": "implemented",
      "changes": [
        "冻结阵容、战术、配置和随机状态"
      ],
      "evidence": [
        "live_match_manager"
      ]
    },
    {
      "id": "E-MATCH-002",
      "layer": "L2",
      "name": "比赛开球",
      "domain": "D05",
      "status": "implemented",
      "changes": [
        "比赛阶段进入上半场",
        "设置初始控球"
      ],
      "evidence": [
        "LiveMatchState"
      ]
    },
    {
      "id": "E-MATCH-003",
      "layer": "L2",
      "name": "控球权改变",
      "domain": "D05",
      "status": "implemented",
      "changes": [
        "切换进攻与防守方",
        "进入转换"
      ],
      "evidence": [
        "match engine"
      ]
    },
    {
      "id": "E-MATCH-004",
      "layer": "L2",
      "name": "传球尝试",
      "domain": "D05",
      "status": "implemented",
      "changes": [
        "推进区域、维持或失去球权",
        "累计统计"
      ],
      "evidence": [
        "EventType pass / resolution"
      ]
    },
    {
      "id": "E-MATCH-005",
      "layer": "L2",
      "name": "盘带尝试",
      "domain": "D05",
      "status": "implemented",
      "changes": [
        "突破、被抢断或制造犯规"
      ],
      "evidence": [
        "EventType dribble"
      ]
    },
    {
      "id": "E-MATCH-006",
      "layer": "L2",
      "name": "传中尝试",
      "domain": "D05",
      "status": "implemented",
      "changes": [
        "形成禁区对抗、射门或解围"
      ],
      "evidence": [
        "EventType cross"
      ]
    },
    {
      "id": "E-MATCH-007",
      "layer": "L2",
      "name": "射门发生",
      "domain": "D05",
      "status": "implemented",
      "changes": [
        "产生进球、扑救、封堵或射偏结果"
      ],
      "evidence": [
        "EventType shot"
      ]
    },
    {
      "id": "E-MATCH-008",
      "layer": "L2",
      "name": "进球确认",
      "domain": "D05",
      "status": "implemented",
      "changes": [
        "改变比分、球员统计和比赛态势"
      ],
      "evidence": [
        "GoalDetail/GoalEvent"
      ]
    },
    {
      "id": "E-MATCH-009",
      "layer": "L2",
      "name": "犯规发生",
      "domain": "D05",
      "status": "implemented",
      "changes": [
        "停止开放比赛并产生定位球/纪律结果"
      ],
      "evidence": [
        "engine/fouls.rs"
      ]
    },
    {
      "id": "E-MATCH-010",
      "layer": "L2",
      "name": "出示纪律牌",
      "domain": "D14",
      "status": "implemented",
      "changes": [
        "累计黄牌或罚下球员"
      ],
      "evidence": [
        "EventType card"
      ]
    },
    {
      "id": "E-MATCH-011",
      "layer": "L2",
      "name": "比赛中受伤",
      "domain": "D07",
      "status": "implemented",
      "changes": [
        "降低可用性并可能强制换人"
      ],
      "evidence": [
        "player_wear.rs"
      ]
    },
    {
      "id": "E-MATCH-012",
      "layer": "L2",
      "name": "换人执行",
      "domain": "D05",
      "status": "implemented",
      "changes": [
        "一名球员离场、一名球员上场",
        "更新角色"
      ],
      "evidence": [
        "live_match/substitution.rs"
      ]
    },
    {
      "id": "E-MATCH-013",
      "layer": "L2",
      "name": "比赛中战术调整",
      "domain": "D05",
      "status": "implemented",
      "changes": [
        "替换后续动作解析参数"
      ],
      "evidence": [
        "MatchCommand tactics"
      ]
    },
    {
      "id": "E-MATCH-014",
      "layer": "L2",
      "name": "半场结束",
      "domain": "D05",
      "status": "implemented",
      "changes": [
        "进入中场阶段并允许调整"
      ],
      "evidence": [
        "MatchPhase"
      ]
    },
    {
      "id": "E-MATCH-015",
      "layer": "L2",
      "name": "比赛终场",
      "domain": "D05",
      "status": "implemented",
      "changes": [
        "冻结比分并生成完整报告"
      ],
      "evidence": [
        "LiveMatchState finish"
      ]
    },
    {
      "id": "E-MATCH-016",
      "layer": "L2",
      "name": "比赛报告提交世界",
      "domain": "D05",
      "status": "implemented",
      "changes": [
        "更新赛程、积分、球员状态、统计、消息与新闻"
      ],
      "evidence": [
        "turn/post_match.rs"
      ]
    },
    {
      "id": "E-MATCH-017",
      "layer": "L2",
      "name": "点球大战开始",
      "domain": "D05",
      "status": "implemented",
      "changes": [
        "进入点球轮次并确定主罚顺序"
      ],
      "evidence": [
        "live_match/penalty.rs"
      ]
    },
    {
      "id": "E-MATCH-018",
      "layer": "L2",
      "name": "点球大战决胜",
      "domain": "D05",
      "status": "implemented",
      "changes": [
        "确定淘汰赛胜者"
      ],
      "evidence": [
        "PenaltyShootoutSnapshot"
      ]
    },
    {
      "id": "E-DEV-001",
      "layer": "L2",
      "name": "训练日完成",
      "domain": "D07",
      "status": "implemented",
      "changes": [
        "更新球员能力、体能、疲劳和伤病风险"
      ],
      "evidence": [
        "training.rs"
      ]
    },
    {
      "id": "E-DEV-002",
      "layer": "L2",
      "name": "球员能力成长",
      "domain": "D07",
      "status": "implemented",
      "changes": [
        "一个或多个能力属性提高"
      ],
      "evidence": [
        "training/player rating"
      ]
    },
    {
      "id": "E-DEV-003",
      "layer": "L2",
      "name": "球员能力衰退",
      "domain": "D07",
      "status": "implemented",
      "changes": [
        "年龄或长期状态导致属性下降"
      ],
      "evidence": [
        "aging.rs"
      ]
    },
    {
      "id": "E-DEV-004",
      "layer": "L2",
      "name": "疲劳累积",
      "domain": "D07",
      "status": "implemented",
      "changes": [
        "降低 condition 并提高伤病风险"
      ],
      "evidence": [
        "player_wear.rs"
      ]
    },
    {
      "id": "E-DEV-005",
      "layer": "L2",
      "name": "体能恢复",
      "domain": "D07",
      "status": "implemented",
      "changes": [
        "提高 condition/fitness 或降低疲劳"
      ],
      "evidence": [
        "daily recovery"
      ]
    },
    {
      "id": "E-DEV-006",
      "layer": "L2",
      "name": "伤病诊断",
      "domain": "D07",
      "status": "implemented",
      "changes": [
        "设置伤病类型和恢复日期"
      ],
      "evidence": [
        "Injury"
      ]
    },
    {
      "id": "E-DEV-007",
      "layer": "L2",
      "name": "伤病康复",
      "domain": "D07",
      "status": "implemented",
      "changes": [
        "移除伤病并恢复可用性"
      ],
      "evidence": [
        "injury recovery"
      ]
    },
    {
      "id": "E-DEV-008",
      "layer": "L2",
      "name": "球员议题提出",
      "domain": "D07",
      "status": "implemented",
      "changes": [
        "创建待回应议题和消息"
      ],
      "evidence": [
        "player_events"
      ]
    },
    {
      "id": "E-DEV-009",
      "layer": "L2",
      "name": "经理回应球员",
      "domain": "D07",
      "status": "implemented",
      "changes": [
        "改变士气、信任、承诺或议题状态"
      ],
      "evidence": [
        "player_events/responses.rs"
      ]
    },
    {
      "id": "E-DEV-010",
      "layer": "L2",
      "name": "球员承诺建立",
      "domain": "D11",
      "status": "implemented",
      "changes": [
        "记录承诺类型与期限"
      ],
      "evidence": [
        "PlayerPromise"
      ]
    },
    {
      "id": "E-DEV-011",
      "layer": "L2",
      "name": "球员承诺履行",
      "domain": "D11",
      "status": "implemented",
      "changes": [
        "改善关系并关闭承诺"
      ],
      "evidence": [
        "promise resolution"
      ]
    },
    {
      "id": "E-DEV-012",
      "layer": "L2",
      "name": "球员承诺违背",
      "domain": "D11",
      "status": "implemented",
      "changes": [
        "降低士气/信任并产生新议题"
      ],
      "evidence": [
        "promise resolution"
      ]
    },
    {
      "id": "E-DEV-013",
      "layer": "L2",
      "name": "球员退役",
      "domain": "D03",
      "status": "implemented",
      "changes": [
        "移出可用市场和阵容",
        "封存职业历史"
      ],
      "evidence": [
        "aging.rs"
      ]
    },
    {
      "id": "E-SCT-001",
      "layer": "L2",
      "name": "考察任务创建",
      "domain": "D08",
      "status": "implemented",
      "changes": [
        "分配球探、目标和周期"
      ],
      "evidence": [
        "scouting.rs"
      ]
    },
    {
      "id": "E-SCT-002",
      "layer": "L2",
      "name": "观察证据记录",
      "domain": "D08",
      "status": "proposed",
      "changes": [
        "增加报告样本和可靠度"
      ],
      "evidence": [
        "设计提案"
      ]
    },
    {
      "id": "E-SCT-003",
      "layer": "L2",
      "name": "球探报告更新",
      "domain": "D08",
      "status": "implemented",
      "changes": [
        "扩大已知属性并更新建议"
      ],
      "evidence": [
        "scouting progress/report"
      ]
    },
    {
      "id": "E-SCT-004",
      "layer": "L2",
      "name": "考察任务完成",
      "domain": "D08",
      "status": "implemented",
      "changes": [
        "冻结任务并发送最终报告"
      ],
      "evidence": [
        "scouting.rs"
      ]
    },
    {
      "id": "E-SCT-005",
      "layer": "L2",
      "name": "青训招募完成",
      "domain": "D08",
      "status": "implemented",
      "changes": [
        "新球员加入青训/一线世界"
      ],
      "evidence": [
        "YouthRecruitmentEffect"
      ]
    },
    {
      "id": "E-MKT-001",
      "layer": "L2",
      "name": "转会报价提交",
      "domain": "D09",
      "status": "implemented",
      "changes": [
        "创建待决策报价"
      ],
      "evidence": [
        "transfer offer"
      ]
    },
    {
      "id": "E-MKT-002",
      "layer": "L2",
      "name": "转会报价还价",
      "domain": "D09",
      "status": "implemented",
      "changes": [
        "提高谈判轮次并更新金额"
      ],
      "evidence": [
        "transfer negotiation"
      ]
    },
    {
      "id": "E-MKT-003",
      "layer": "L2",
      "name": "转会报价接受",
      "domain": "D09",
      "status": "implemented",
      "changes": [
        "允许进入执行/个人条款阶段"
      ],
      "evidence": [
        "transfer decision"
      ]
    },
    {
      "id": "E-MKT-004",
      "layer": "L2",
      "name": "转会报价拒绝",
      "domain": "D09",
      "status": "implemented",
      "changes": [
        "结束或冷却谈判"
      ],
      "evidence": [
        "transfer decision"
      ]
    },
    {
      "id": "E-MKT-005",
      "layer": "L2",
      "name": "转会完成",
      "domain": "D09",
      "status": "implemented",
      "changes": [
        "改变球队归属、预算、历史和市场状态"
      ],
      "evidence": [
        "transfers/execution.rs"
      ]
    },
    {
      "id": "E-MKT-006",
      "layer": "L2",
      "name": "租借报价提交",
      "domain": "D09",
      "status": "implemented",
      "changes": [
        "创建三方待决策方案"
      ],
      "evidence": [
        "LoanOffer"
      ]
    },
    {
      "id": "E-MKT-007",
      "layer": "L2",
      "name": "租借生效",
      "domain": "D09",
      "status": "implemented",
      "changes": [
        "改变临时球队归属和工资分担"
      ],
      "evidence": [
        "ActiveLoan"
      ]
    },
    {
      "id": "E-MKT-008",
      "layer": "L2",
      "name": "租借召回",
      "domain": "D09",
      "status": "implemented",
      "changes": [
        "提前结束使用关系并返回所属队"
      ],
      "evidence": [
        "loan recall"
      ]
    },
    {
      "id": "E-MKT-009",
      "layer": "L2",
      "name": "租借到期返回",
      "domain": "D09",
      "status": "implemented",
      "changes": [
        "结束租借并恢复所属队状态"
      ],
      "evidence": [
        "loan returns"
      ]
    },
    {
      "id": "E-MKT-010",
      "layer": "L2",
      "name": "续约会话开始",
      "domain": "D09",
      "status": "implemented",
      "changes": [
        "记录第一轮报价和期望"
      ],
      "evidence": [
        "propose_renewal"
      ]
    },
    {
      "id": "E-MKT-011",
      "layer": "L2",
      "name": "续约接受",
      "domain": "D09",
      "status": "implemented",
      "changes": [
        "更新合同期限、工资和角色"
      ],
      "evidence": [
        "renewals.rs"
      ]
    },
    {
      "id": "E-MKT-012",
      "layer": "L2",
      "name": "续约拒绝/阻塞",
      "domain": "D09",
      "status": "implemented",
      "changes": [
        "更新情绪、轮次和下次可谈日期"
      ],
      "evidence": [
        "renewal feedback"
      ]
    },
    {
      "id": "E-MKT-013",
      "layer": "L2",
      "name": "合同自然到期",
      "domain": "D09",
      "status": "implemented",
      "changes": [
        "结束劳动关系并成为自由身/离队"
      ],
      "evidence": [
        "contracts/expiry.rs"
      ]
    },
    {
      "id": "E-MKT-014",
      "layer": "L2",
      "name": "合同立即终止",
      "domain": "D09",
      "status": "implemented",
      "changes": [
        "支付解约成本并结束关系"
      ],
      "evidence": [
        "contracts/termination.rs"
      ]
    },
    {
      "id": "E-MKT-015",
      "layer": "L2",
      "name": "自由球员签约",
      "domain": "D09",
      "status": "implemented",
      "changes": [
        "建立新合同和球队归属"
      ],
      "evidence": [
        "contracts/free_agent.rs"
      ]
    },
    {
      "id": "E-MKT-016",
      "layer": "L2",
      "name": "工作机会生成",
      "domain": "D09",
      "status": "implemented",
      "changes": [
        "经理获得可评估职位"
      ],
      "evidence": [
        "job_offers.rs"
      ]
    },
    {
      "id": "E-MKT-017",
      "layer": "L2",
      "name": "工作申请接受",
      "domain": "D09",
      "status": "implemented",
      "changes": [
        "建立经理任职"
      ],
      "evidence": [
        "JobApplicationResult"
      ]
    },
    {
      "id": "E-MKT-018",
      "layer": "L2",
      "name": "工作申请拒绝",
      "domain": "D09",
      "status": "implemented",
      "changes": [
        "机会关闭或进入冷却"
      ],
      "evidence": [
        "JobApplicationResult"
      ]
    },
    {
      "id": "E-FIN-001",
      "layer": "L2",
      "name": "周期工资支付",
      "domain": "D10",
      "status": "implemented",
      "changes": [
        "扣除现金并写入工资交易"
      ],
      "evidence": [
        "finances.rs weekly finances"
      ]
    },
    {
      "id": "E-FIN-002",
      "layer": "L2",
      "name": "赞助协议签署",
      "domain": "D10",
      "status": "implemented",
      "changes": [
        "建立期限、基础收入和奖金条件"
      ],
      "evidence": [
        "SponsorPitchResult"
      ]
    },
    {
      "id": "E-FIN-003",
      "layer": "L2",
      "name": "赞助基础款支付",
      "domain": "D10",
      "status": "implemented",
      "changes": [
        "增加现金并记录交易"
      ],
      "evidence": [
        "finances.rs"
      ]
    },
    {
      "id": "E-FIN-004",
      "layer": "L2",
      "name": "赞助奖金触发",
      "domain": "D10",
      "status": "implemented",
      "changes": [
        "按成绩条件增加收入"
      ],
      "evidence": [
        "SponsorshipBonusCriterion"
      ]
    },
    {
      "id": "E-FIN-005",
      "layer": "L2",
      "name": "营销活动执行",
      "domain": "D10",
      "status": "implemented",
      "changes": [
        "扣除成本并产生商业回报"
      ],
      "evidence": [
        "MarketingCampaignResult"
      ]
    },
    {
      "id": "E-FIN-006",
      "layer": "L2",
      "name": "董事会支持批准",
      "domain": "D10",
      "status": "implemented",
      "changes": [
        "增加俱乐部资金并记录治理动作"
      ],
      "evidence": [
        "BoardSupportResult"
      ]
    },
    {
      "id": "E-FIN-007",
      "layer": "L2",
      "name": "财务健康降级",
      "domain": "D10",
      "status": "implemented",
      "changes": [
        "触发警告、限制或纠偏需求"
      ],
      "evidence": [
        "FinanceHealthLevel"
      ]
    },
    {
      "id": "E-FIN-008",
      "layer": "L2",
      "name": "分期款到期",
      "domain": "D10",
      "status": "proposed",
      "changes": [
        "产生应付/应收和现金压力"
      ],
      "evidence": [
        "设计提案"
      ]
    },
    {
      "id": "E-FIN-009",
      "layer": "L2",
      "name": "俱乐部许可财务审查",
      "domain": "D14",
      "status": "external-rule",
      "changes": [
        "评价可持续性和逾期债务"
      ],
      "evidence": [
        "UEFA 2025 financial sustainability rules"
      ]
    },
    {
      "id": "E-NAR-001",
      "layer": "L2",
      "name": "收件箱消息生成",
      "domain": "D11",
      "status": "implemented",
      "changes": [
        "向经理暴露事实和待办"
      ],
      "evidence": [
        "messages modules"
      ]
    },
    {
      "id": "E-NAR-002",
      "layer": "L2",
      "name": "消息动作执行",
      "domain": "D11",
      "status": "implemented",
      "changes": [
        "调用对应领域动作并关闭/更新消息"
      ],
      "evidence": [
        "message action handlers"
      ]
    },
    {
      "id": "E-NAR-003",
      "layer": "L2",
      "name": "新闻发布",
      "domain": "D11",
      "status": "implemented",
      "changes": [
        "公共事实进入新闻时间线"
      ],
      "evidence": [
        "news.rs"
      ]
    },
    {
      "id": "E-NAR-004",
      "layer": "L2",
      "name": "转会传闻出现",
      "domain": "D11",
      "status": "implemented",
      "changes": [
        "增加市场可见信息和关注"
      ],
      "evidence": [
        "TransferRumour"
      ]
    },
    {
      "id": "E-NAR-005",
      "layer": "L2",
      "name": "媒体议题衰减",
      "domain": "D11",
      "status": "proposed",
      "changes": [
        "降低关注和情绪影响"
      ],
      "evidence": [
        "设计提案"
      ]
    },
    {
      "id": "E-NAT-001",
      "layer": "L2",
      "name": "国家队征召发布",
      "domain": "D12",
      "status": "partial",
      "changes": [
        "球员进入国家队阵容并影响俱乐部可用性"
      ],
      "evidence": [
        "national_team.rs"
      ]
    },
    {
      "id": "E-NAT-002",
      "layer": "L2",
      "name": "国家队球员释放",
      "domain": "D12",
      "status": "partial",
      "changes": [
        "球员返回俱乐部并保留疲劳/伤病"
      ],
      "evidence": [
        "national team schedule"
      ]
    },
    {
      "id": "E-NAT-003",
      "layer": "L2",
      "name": "国家排名更新",
      "domain": "D13",
      "status": "implemented",
      "changes": [
        "写入新的国家排名记录"
      ],
      "evidence": [
        "NationRankingRecord"
      ]
    },
    {
      "id": "E-NAT-004",
      "layer": "L2",
      "name": "世界杯东道主确定",
      "domain": "D12",
      "status": "implemented",
      "changes": [
        "写入东道主历史和赛事配置"
      ],
      "evidence": [
        "world_cup.rs"
      ]
    }
  ],
  "actions": [
    {
      "id": "A-TIME-001",
      "layer": "L3",
      "name": "推进一天",
      "domain": "D15",
      "status": "implemented",
      "actor": "经理/系统",
      "targets": [
        "O-WORLD-01"
      ],
      "preconditions": [
        "不存在必须处理的阻塞器"
      ],
      "costs": [
        "时间前进且部分机会不可逆"
      ],
      "effects": [
        "执行完整日推进"
      ],
      "evidence": [
        "process_day"
      ]
    },
    {
      "id": "A-TIME-002",
      "layer": "L3",
      "name": "推进到下一关键事件",
      "domain": "D15",
      "status": "implemented",
      "actor": "经理",
      "targets": [
        "O-WORLD-02"
      ],
      "preconditions": [
        "世界可推进"
      ],
      "costs": [
        "跨越多个日周期"
      ],
      "effects": [
        "在比赛或待处理消息前停止"
      ],
      "evidence": [
        "advance/catchup flow"
      ]
    },
    {
      "id": "A-TIME-003",
      "layer": "L3",
      "name": "保存世界",
      "domain": "D01",
      "status": "implemented",
      "actor": "经理/系统",
      "targets": [
        "O-WORLD-01"
      ],
      "preconditions": [
        "无未提交事务"
      ],
      "costs": [
        "存储与短暂等待"
      ],
      "effects": [
        "写入原子快照和版本信息"
      ],
      "evidence": [
        "save system"
      ]
    },
    {
      "id": "A-TAC-001",
      "layer": "L3",
      "name": "选择阵型",
      "domain": "D05",
      "status": "implemented",
      "actor": "经理/AI 经理",
      "targets": [
        "O-MATCH-03"
      ],
      "preconditions": [
        "拥有球队战术权限"
      ],
      "costs": [
        "熟悉度与位置适配代价"
      ],
      "effects": [
        "改变区域人数与动作选择"
      ],
      "evidence": [
        "team tactics services"
      ]
    },
    {
      "id": "A-TAC-002",
      "layer": "L3",
      "name": "设置持球阶段战术",
      "domain": "D05",
      "status": "implemented",
      "actor": "经理/AI 经理",
      "targets": [
        "O-MATCH-03"
      ],
      "preconditions": [
        "拥有战术权限"
      ],
      "costs": [
        "复杂度与体能消耗"
      ],
      "effects": [
        "改变组织、宽度、节奏和推进"
      ],
      "evidence": [
        "TacticsPhaseSettings"
      ]
    },
    {
      "id": "A-TAC-003",
      "layer": "L3",
      "name": "设置无球阶段战术",
      "domain": "D05",
      "status": "implemented",
      "actor": "经理/AI 经理",
      "targets": [
        "O-MATCH-03"
      ],
      "preconditions": [
        "拥有战术权限"
      ],
      "costs": [
        "压迫体能和空间风险"
      ],
      "effects": [
        "改变防线、压迫、盯人和形状"
      ],
      "evidence": [
        "TacticsPhaseSettings"
      ]
    },
    {
      "id": "A-TAC-004",
      "layer": "L3",
      "name": "分配球员角色",
      "domain": "D05",
      "status": "implemented",
      "actor": "经理/AI 经理",
      "targets": [
        "O-MATCH-05"
      ],
      "preconditions": [
        "球员在球队且位置合法"
      ],
      "costs": [
        "不熟悉角色的执行损失"
      ],
      "effects": [
        "改变比赛动作倾向"
      ],
      "evidence": [
        "MatchRoles"
      ]
    },
    {
      "id": "A-TAC-005",
      "layer": "L3",
      "name": "提交首发与替补",
      "domain": "D05",
      "status": "implemented",
      "actor": "经理/AI 经理",
      "targets": [
        "O-MATCH-04"
      ],
      "preconditions": [
        "比赛待开始且阵容满足安全规则"
      ],
      "costs": [
        "球员疲劳与其他球员满意度"
      ],
      "effects": [
        "确定比赛参与者"
      ],
      "evidence": [
        "live match team builder"
      ]
    },
    {
      "id": "A-TAC-006",
      "layer": "L3",
      "name": "设置定位球主罚者",
      "domain": "D05",
      "status": "implemented",
      "actor": "经理",
      "targets": [
        "O-MATCH-12"
      ],
      "preconditions": [
        "主罚者在阵容中"
      ],
      "costs": [
        "机会分配"
      ],
      "effects": [
        "改变定位球参与者"
      ],
      "evidence": [
        "SetPieceTakers"
      ]
    },
    {
      "id": "A-TAC-007",
      "layer": "L3",
      "name": "现场执行换人",
      "domain": "D05",
      "status": "implemented",
      "actor": "经理/AI 经理",
      "targets": [
        "O-MATCH-06"
      ],
      "preconditions": [
        "比赛进行中、替补可用、名额允许"
      ],
      "costs": [
        "换人名额"
      ],
      "effects": [
        "改变场上人员、体能和角色"
      ],
      "evidence": [
        "MatchCommand::Substitute"
      ]
    },
    {
      "id": "A-TAC-008",
      "layer": "L3",
      "name": "现场调整战术",
      "domain": "D05",
      "status": "implemented",
      "actor": "经理/AI 经理",
      "targets": [
        "O-MATCH-03"
      ],
      "preconditions": [
        "比赛进行中"
      ],
      "costs": [
        "即时理解与结构转换风险"
      ],
      "effects": [
        "后续分钟采用新战术"
      ],
      "evidence": [
        "MatchCommand tactics"
      ]
    },
    {
      "id": "A-TAC-009",
      "layer": "L3",
      "name": "切换比赛模式",
      "domain": "D05",
      "status": "implemented",
      "actor": "经理",
      "targets": [
        "O-MATCH-01"
      ],
      "preconditions": [
        "比赛尚未结束"
      ],
      "costs": [
        "不同观察粒度"
      ],
      "effects": [
        "即时或现场模拟"
      ],
      "evidence": [
        "MatchMode"
      ]
    },
    {
      "id": "A-TRN-001",
      "layer": "L3",
      "name": "设置团队训练重点",
      "domain": "D07",
      "status": "implemented",
      "actor": "经理/教练",
      "targets": [
        "O-DEV-01"
      ],
      "preconditions": [
        "拥有训练权限"
      ],
      "costs": [
        "其他能力发展的机会成本"
      ],
      "effects": [
        "改变训练收益分布"
      ],
      "evidence": [
        "TrainingFocus"
      ]
    },
    {
      "id": "A-TRN-002",
      "layer": "L3",
      "name": "设置训练强度",
      "domain": "D07",
      "status": "implemented",
      "actor": "经理/教练",
      "targets": [
        "O-DEV-01"
      ],
      "preconditions": [
        "拥有训练权限"
      ],
      "costs": [
        "疲劳与伤病风险"
      ],
      "effects": [
        "改变成长和恢复"
      ],
      "evidence": [
        "TrainingIntensity"
      ]
    },
    {
      "id": "A-TRN-003",
      "layer": "L3",
      "name": "设置每周训练日程",
      "domain": "D07",
      "status": "implemented",
      "actor": "经理/教练",
      "targets": [
        "O-DEV-01"
      ],
      "preconditions": [
        "赛程上下文可见"
      ],
      "costs": [
        "训练与休息时间互斥"
      ],
      "effects": [
        "确定每日训练/恢复"
      ],
      "evidence": [
        "TrainingSchedule"
      ]
    },
    {
      "id": "A-TRN-004",
      "layer": "L3",
      "name": "组建训练小组",
      "domain": "D07",
      "status": "implemented",
      "actor": "经理/教练",
      "targets": [
        "O-DEV-02"
      ],
      "preconditions": [
        "球员和教练可用"
      ],
      "costs": [
        "教练容量"
      ],
      "effects": [
        "改变教练加成与发展重点"
      ],
      "evidence": [
        "TrainingGroup"
      ]
    },
    {
      "id": "A-TRN-005",
      "layer": "L3",
      "name": "设置个人训练重点",
      "domain": "D07",
      "status": "implemented",
      "actor": "经理/教练",
      "targets": [
        "O-DEV-03"
      ],
      "preconditions": [
        "球员可训练"
      ],
      "costs": [
        "个人负荷和其他属性机会成本"
      ],
      "effects": [
        "改变目标属性成长权重"
      ],
      "evidence": [
        "Player.training_focus"
      ]
    },
    {
      "id": "A-TRN-006",
      "layer": "L3",
      "name": "安排恢复/轮休",
      "domain": "D07",
      "status": "partial",
      "actor": "经理/教练",
      "targets": [
        "O-DEV-05",
        "O-DEV-10"
      ],
      "preconditions": [
        "球员可用或康复中"
      ],
      "costs": [
        "减少训练或比赛贡献"
      ],
      "effects": [
        "降低疲劳和复发风险"
      ],
      "evidence": [
        "training recovery + 设计提案"
      ]
    },
    {
      "id": "A-TRN-007",
      "layer": "L3",
      "name": "委派训练",
      "domain": "D07",
      "status": "implemented",
      "actor": "经理",
      "targets": [
        "O-PER-03",
        "O-DEV-01"
      ],
      "preconditions": [
        "有合格员工"
      ],
      "costs": [
        "放弃逐项控制"
      ],
      "effects": [
        "AI 教练按能力和政策执行"
      ],
      "evidence": [
        "ai_training.rs"
      ]
    },
    {
      "id": "A-SCT-001",
      "layer": "L3",
      "name": "创建球员考察任务",
      "domain": "D08",
      "status": "implemented",
      "actor": "经理/首席球探",
      "targets": [
        "O-SCT-01"
      ],
      "preconditions": [
        "球探可用、目标合法"
      ],
      "costs": [
        "球探时间"
      ],
      "effects": [
        "开始累积信息"
      ],
      "evidence": [
        "scouting services"
      ]
    },
    {
      "id": "A-SCT-002",
      "layer": "L3",
      "name": "取消考察任务",
      "domain": "D08",
      "status": "implemented",
      "actor": "经理/首席球探",
      "targets": [
        "O-SCT-01"
      ],
      "preconditions": [
        "任务未完成"
      ],
      "costs": [
        "已有时间沉没"
      ],
      "effects": [
        "释放球探容量"
      ],
      "evidence": [
        "scouting assignment control"
      ]
    },
    {
      "id": "A-SCT-003",
      "layer": "L3",
      "name": "定义招募需求",
      "domain": "D08",
      "status": "proposed",
      "actor": "经理/体育总监",
      "targets": [
        "O-SCT-06"
      ],
      "preconditions": [
        "明确位置、角色或年龄缺口"
      ],
      "costs": [
        "组织注意力"
      ],
      "effects": [
        "候选人围绕同一需求排序"
      ],
      "evidence": [
        "设计提案"
      ]
    },
    {
      "id": "A-SCT-004",
      "layer": "L3",
      "name": "加入/移出候选名单",
      "domain": "D08",
      "status": "proposed",
      "actor": "经理/球探",
      "targets": [
        "O-SCT-06"
      ],
      "preconditions": [
        "球员已被发现"
      ],
      "costs": [
        "无直接现金成本"
      ],
      "effects": [
        "改变后续跟踪集合"
      ],
      "evidence": [
        "设计提案"
      ]
    },
    {
      "id": "A-SCT-005",
      "layer": "L3",
      "name": "创建青训考察任务",
      "domain": "D08",
      "status": "implemented",
      "actor": "经理/青训主管",
      "targets": [
        "O-SCT-04"
      ],
      "preconditions": [
        "地区和目标有效"
      ],
      "costs": [
        "员工和时间"
      ],
      "effects": [
        "未来产生青训招募"
      ],
      "evidence": [
        "YouthScoutingAssignment"
      ]
    },
    {
      "id": "A-SCT-006",
      "layer": "L3",
      "name": "签入青训球员",
      "domain": "D08",
      "status": "implemented",
      "actor": "经理/青训主管",
      "targets": [
        "O-SCT-05",
        "O-PER-02"
      ],
      "preconditions": [
        "招募批次可用、阵容允许"
      ],
      "costs": [
        "名额与培养资源"
      ],
      "effects": [
        "球员进入俱乐部"
      ],
      "evidence": [
        "youth recruitment"
      ]
    },
    {
      "id": "A-CTR-001",
      "layer": "L3",
      "name": "提交球员转会报价",
      "domain": "D09",
      "status": "implemented",
      "actor": "经理/体育总监",
      "targets": [
        "O-MKT-04"
      ],
      "preconditions": [
        "目标可转会、窗口和预算允许"
      ],
      "costs": [
        "潜在转会费和谈判时间"
      ],
      "effects": [
        "开启/推进谈判"
      ],
      "evidence": [
        "transfers/mod.rs"
      ]
    },
    {
      "id": "A-CTR-002",
      "layer": "L3",
      "name": "接受转会报价",
      "domain": "D09",
      "status": "implemented",
      "actor": "卖方经理/AI",
      "targets": [
        "O-MKT-04"
      ],
      "preconditions": [
        "报价有效"
      ],
      "costs": [
        "失去球员"
      ],
      "effects": [
        "进入交易执行"
      ],
      "evidence": [
        "TransferNegotiationDecision"
      ]
    },
    {
      "id": "A-CTR-003",
      "layer": "L3",
      "name": "拒绝转会报价",
      "domain": "D09",
      "status": "implemented",
      "actor": "卖方经理/AI",
      "targets": [
        "O-MKT-04"
      ],
      "preconditions": [
        "报价有效"
      ],
      "costs": [
        "可能影响球员和市场关系"
      ],
      "effects": [
        "结束或等待新报价"
      ],
      "evidence": [
        "TransferNegotiationDecision"
      ]
    },
    {
      "id": "A-CTR-004",
      "layer": "L3",
      "name": "提出转会还价",
      "domain": "D09",
      "status": "implemented",
      "actor": "卖方经理/AI",
      "targets": [
        "O-MKT-05"
      ],
      "preconditions": [
        "谈判仍可继续"
      ],
      "costs": [
        "谈判轮次和失败风险"
      ],
      "effects": [
        "更新要价"
      ],
      "evidence": [
        "transfer negotiation"
      ]
    },
    {
      "id": "A-CTR-005",
      "layer": "L3",
      "name": "出售球员",
      "domain": "D09",
      "status": "implemented",
      "actor": "经理/体育总监",
      "targets": [
        "O-MKT-06",
        "O-PER-02"
      ],
      "preconditions": [
        "报价接受、合同与窗口允许"
      ],
      "costs": [
        "阵容深度"
      ],
      "effects": [
        "获得转会收入并改变归属"
      ],
      "evidence": [
        "transfers/execution.rs"
      ]
    },
    {
      "id": "A-CTR-006",
      "layer": "L3",
      "name": "提交租借报价",
      "domain": "D09",
      "status": "implemented",
      "actor": "经理/体育总监",
      "targets": [
        "O-MKT-07"
      ],
      "preconditions": [
        "球员可外租、窗口允许"
      ],
      "costs": [
        "费用、工资分担和谈判时间"
      ],
      "effects": [
        "开启租借决策"
      ],
      "evidence": [
        "loan offer"
      ]
    },
    {
      "id": "A-CTR-007",
      "layer": "L3",
      "name": "接受租借报价",
      "domain": "D09",
      "status": "implemented",
      "actor": "所属队经理/AI",
      "targets": [
        "O-MKT-07"
      ],
      "preconditions": [
        "报价有效且安全检查通过"
      ],
      "costs": [
        "暂时失去球员"
      ],
      "effects": [
        "创建生效租借"
      ],
      "evidence": [
        "LoanOfferDecision"
      ]
    },
    {
      "id": "A-CTR-008",
      "layer": "L3",
      "name": "召回外租球员",
      "domain": "D09",
      "status": "implemented",
      "actor": "所属队经理",
      "targets": [
        "O-MKT-08"
      ],
      "preconditions": [
        "合同允许召回"
      ],
      "costs": [
        "关系和使用队计划"
      ],
      "effects": [
        "提前结束租借"
      ],
      "evidence": [
        "loan recall"
      ]
    },
    {
      "id": "A-CTR-009",
      "layer": "L3",
      "name": "向自由球员报价",
      "domain": "D09",
      "status": "implemented",
      "actor": "经理/体育总监",
      "targets": [
        "O-MKT-01",
        "O-PER-02"
      ],
      "preconditions": [
        "球员自由且预算允许"
      ],
      "costs": [
        "工资和阵容名额"
      ],
      "effects": [
        "可能建立新合同"
      ],
      "evidence": [
        "free_agent.rs"
      ]
    },
    {
      "id": "A-CTR-010",
      "layer": "L3",
      "name": "提出合同续约",
      "domain": "D09",
      "status": "implemented",
      "actor": "经理/体育总监",
      "targets": [
        "O-MKT-09"
      ],
      "preconditions": [
        "球员属于俱乐部且不在阻塞期"
      ],
      "costs": [
        "未来工资承诺"
      ],
      "effects": [
        "开启或推进续约"
      ],
      "evidence": [
        "renewals.rs"
      ]
    },
    {
      "id": "A-CTR-011",
      "layer": "L3",
      "name": "委派批量续约",
      "domain": "D09",
      "status": "implemented",
      "actor": "经理",
      "targets": [
        "O-MKT-09",
        "O-PER-03"
      ],
      "preconditions": [
        "设置委派选项"
      ],
      "costs": [
        "放弃逐案控制"
      ],
      "effects": [
        "员工按工资政策处理"
      ],
      "evidence": [
        "delegated_renewals.rs"
      ]
    },
    {
      "id": "A-CTR-012",
      "layer": "L3",
      "name": "设置合同退出意图",
      "domain": "D09",
      "status": "implemented",
      "actor": "经理",
      "targets": [
        "O-MKT-10"
      ],
      "preconditions": [
        "球员有有效合同"
      ],
      "costs": [
        "球员关系与阵容计划影响"
      ],
      "effects": [
        "进入出售/到期/终止路径"
      ],
      "evidence": [
        "contracts/termination.rs"
      ]
    },
    {
      "id": "A-CTR-013",
      "layer": "L3",
      "name": "立即终止球员合同",
      "domain": "D09",
      "status": "implemented",
      "actor": "经理",
      "targets": [
        "O-MKT-01"
      ],
      "preconditions": [
        "支付解约成本且安全检查通过"
      ],
      "costs": [
        "解约金和阵容损失"
      ],
      "effects": [
        "球员立即离队"
      ],
      "evidence": [
        "terminate_contract_now"
      ]
    },
    {
      "id": "A-CTR-014",
      "layer": "L3",
      "name": "注册球员参加赛事",
      "domain": "D14",
      "status": "proposed",
      "actor": "经理/行政员工",
      "targets": [
        "O-MKT-03"
      ],
      "preconditions": [
        "合同有效、窗口和名单规则允许"
      ],
      "costs": [
        "注册名额"
      ],
      "effects": [
        "球员获得参赛资格"
      ],
      "evidence": [
        "设计提案"
      ]
    },
    {
      "id": "A-STF-001",
      "layer": "L3",
      "name": "招聘员工",
      "domain": "D03",
      "status": "implemented",
      "actor": "经理",
      "targets": [
        "O-PER-03",
        "O-MKT-01"
      ],
      "preconditions": [
        "岗位、工资预算和候选人允许"
      ],
      "costs": [
        "工资和岗位名额"
      ],
      "effects": [
        "增加组织能力"
      ],
      "evidence": [
        "staff hiring"
      ]
    },
    {
      "id": "A-STF-002",
      "layer": "L3",
      "name": "解雇/解约员工",
      "domain": "D03",
      "status": "implemented",
      "actor": "经理",
      "targets": [
        "O-PER-03",
        "O-MKT-01"
      ],
      "preconditions": [
        "拥有权限并承担成本"
      ],
      "costs": [
        "解约成本和能力损失"
      ],
      "effects": [
        "员工离开俱乐部"
      ],
      "evidence": [
        "staff services"
      ]
    },
    {
      "id": "A-STF-003",
      "layer": "L3",
      "name": "调整员工职责",
      "domain": "D03",
      "status": "partial",
      "actor": "经理",
      "targets": [
        "O-PER-03",
        "O-DEV-02",
        "O-SCT-01"
      ],
      "preconditions": [
        "员工能力与岗位允许"
      ],
      "costs": [
        "容量分配"
      ],
      "effects": [
        "改变训练、考察或医疗效率"
      ],
      "evidence": [
        "staff role + 设计提案：细粒度职责"
      ]
    },
    {
      "id": "A-FIN-001",
      "layer": "L3",
      "name": "查看财务健康与动作预览",
      "domain": "D10",
      "status": "implemented",
      "actor": "经理",
      "targets": [
        "O-FIN-01",
        "O-FIN-02"
      ],
      "preconditions": [
        "俱乐部可查询"
      ],
      "costs": [
        "无直接成本"
      ],
      "effects": [
        "获得预算、工资和行动影响信息"
      ],
      "evidence": [
        "FinanceActionPreviews"
      ]
    },
    {
      "id": "A-FIN-002",
      "layer": "L3",
      "name": "申请董事会财务支持",
      "domain": "D10",
      "status": "implemented",
      "actor": "经理",
      "targets": [
        "O-FIN-07"
      ],
      "preconditions": [
        "财务压力与申请冷却允许"
      ],
      "costs": [
        "董事会信任或未来约束"
      ],
      "effects": [
        "可能增加资金"
      ],
      "evidence": [
        "BoardSupportResult"
      ]
    },
    {
      "id": "A-FIN-003",
      "layer": "L3",
      "name": "发起赞助提案",
      "domain": "D10",
      "status": "implemented",
      "actor": "经理/商业员工",
      "targets": [
        "O-FIN-04"
      ],
      "preconditions": [
        "赞助机会可用"
      ],
      "costs": [
        "谈判时间和权益承诺"
      ],
      "effects": [
        "可能建立新赞助"
      ],
      "evidence": [
        "SponsorPitchPreview/Result"
      ]
    },
    {
      "id": "A-FIN-004",
      "layer": "L3",
      "name": "执行营销活动",
      "domain": "D10",
      "status": "implemented",
      "actor": "经理/商业员工",
      "targets": [
        "O-FIN-06"
      ],
      "preconditions": [
        "预算足够"
      ],
      "costs": [
        "现金"
      ],
      "effects": [
        "产生商业回报和关注"
      ],
      "evidence": [
        "MarketingCampaignResult"
      ]
    },
    {
      "id": "A-FIN-005",
      "layer": "L3",
      "name": "升级俱乐部设施",
      "domain": "D10",
      "status": "implemented",
      "actor": "经理/董事会",
      "targets": [
        "O-CLUB-06"
      ],
      "preconditions": [
        "资金足够且未达上限"
      ],
      "costs": [
        "现金与长期回收期"
      ],
      "effects": [
        "提高设施等级"
      ],
      "evidence": [
        "upgrade_facility"
      ]
    },
    {
      "id": "A-FIN-006",
      "layer": "L3",
      "name": "设置工资政策",
      "domain": "D10",
      "status": "partial",
      "actor": "经理/董事会",
      "targets": [
        "O-FIN-01",
        "O-FIN-03"
      ],
      "preconditions": [
        "拥有预算权限"
      ],
      "costs": [
        "限制签约灵活性"
      ],
      "effects": [
        "约束续约和新签合同"
      ],
      "evidence": [
        "contract_wage_policy.rs + 设计提案：玩家政策"
      ]
    },
    {
      "id": "A-GOV-001",
      "layer": "L3",
      "name": "回应董事会目标",
      "domain": "D04",
      "status": "partial",
      "actor": "经理",
      "targets": [
        "O-CLUB-04"
      ],
      "preconditions": [
        "目标处于可回应阶段"
      ],
      "costs": [
        "信誉承诺"
      ],
      "effects": [
        "改变期望或支持"
      ],
      "evidence": [
        "board objectives + 设计提案：交互回应"
      ]
    },
    {
      "id": "A-GOV-002",
      "layer": "L3",
      "name": "申请经理职位",
      "domain": "D09",
      "status": "implemented",
      "actor": "经理",
      "targets": [
        "O-MKT-12"
      ],
      "preconditions": [
        "职位开放且声望资格允许"
      ],
      "costs": [
        "机会与声誉"
      ],
      "effects": [
        "进入俱乐部评估"
      ],
      "evidence": [
        "job application"
      ]
    },
    {
      "id": "A-GOV-003",
      "layer": "L3",
      "name": "接受工作机会",
      "domain": "D09",
      "status": "implemented",
      "actor": "经理",
      "targets": [
        "O-MKT-11",
        "O-MKT-02"
      ],
      "preconditions": [
        "机会有效"
      ],
      "costs": [
        "结束原任职或改变职业路径"
      ],
      "effects": [
        "建立新任职"
      ],
      "evidence": [
        "job offer response"
      ]
    },
    {
      "id": "A-GOV-004",
      "layer": "L3",
      "name": "拒绝工作机会",
      "domain": "D09",
      "status": "implemented",
      "actor": "经理",
      "targets": [
        "O-MKT-11"
      ],
      "preconditions": [
        "机会有效"
      ],
      "costs": [
        "失去当前机会"
      ],
      "effects": [
        "关闭机会"
      ],
      "evidence": [
        "job offer response"
      ]
    },
    {
      "id": "A-GOV-005",
      "layer": "L3",
      "name": "辞去经理职位",
      "domain": "D04",
      "status": "implemented",
      "actor": "经理",
      "targets": [
        "O-MKT-02"
      ],
      "preconditions": [
        "当前在职"
      ],
      "costs": [
        "收入、声望和项目连续性"
      ],
      "effects": [
        "结束任职并进入自由身"
      ],
      "evidence": [
        "career flow"
      ]
    },
    {
      "id": "A-MSG-001",
      "layer": "L3",
      "name": "回应球员议题",
      "domain": "D11",
      "status": "implemented",
      "actor": "经理",
      "targets": [
        "O-DEV-07",
        "O-NAR-02"
      ],
      "preconditions": [
        "消息未过期且选项有效"
      ],
      "costs": [
        "承诺或关系影响"
      ],
      "effects": [
        "改变议题、士气和承诺"
      ],
      "evidence": [
        "player_events/responses.rs"
      ]
    },
    {
      "id": "A-MSG-002",
      "layer": "L3",
      "name": "回应随机经营事件",
      "domain": "D11",
      "status": "implemented",
      "actor": "经理",
      "targets": [
        "O-NAR-01",
        "O-NAR-02"
      ],
      "preconditions": [
        "事件等待回应"
      ],
      "costs": [
        "取决于选项"
      ],
      "effects": [
        "改变财务、关系或球员状态"
      ],
      "evidence": [
        "random_events/responses.rs"
      ]
    },
    {
      "id": "A-MSG-003",
      "layer": "L3",
      "name": "标记消息已读/归档",
      "domain": "D11",
      "status": "implemented",
      "actor": "经理",
      "targets": [
        "O-NAR-01"
      ],
      "preconditions": [
        "消息存在"
      ],
      "costs": [
        "无直接成本"
      ],
      "effects": [
        "改变工作队列可见状态"
      ],
      "evidence": [
        "inbox services"
      ]
    },
    {
      "id": "A-MED-001",
      "layer": "L3",
      "name": "设置伤员复出门槛",
      "domain": "D07",
      "status": "proposed",
      "actor": "经理/医疗员工",
      "targets": [
        "O-DEV-10"
      ],
      "preconditions": [
        "球员处于康复计划"
      ],
      "costs": [
        "复出速度与复发风险取舍"
      ],
      "effects": [
        "改变可上场日期和风险"
      ],
      "evidence": [
        "设计提案"
      ]
    },
    {
      "id": "A-MEDIA-001",
      "layer": "L3",
      "name": "公开回应媒体议题",
      "domain": "D11",
      "status": "proposed",
      "actor": "经理/俱乐部",
      "targets": [
        "O-NAR-05"
      ],
      "preconditions": [
        "议题活跃"
      ],
      "costs": [
        "信誉承诺和二次传播风险"
      ],
      "effects": [
        "改变议题解释和球迷情绪"
      ],
      "evidence": [
        "设计提案"
      ]
    }
  ],
  "signals": [
    {
      "id": "SIG-COV-001",
      "layer": "SIGNAL",
      "name": "阵容位置覆盖率",
      "domain": "D04",
      "status": "implemented",
      "class": "Coverage",
      "formula": "有至少一名可用合格球员的位置数 / 战术所需位置数",
      "grain": "球队-位置-日",
      "window": "当前",
      "measure": "状态成员关系",
      "numerator": "有合格可用球员的位置",
      "denominator": "战术要求的位置",
      "aggregation": [
        "球队",
        "位置组"
      ],
      "directProxy": "direct",
      "evidence": [
        "squad_safety.rs + roster data"
      ]
    },
    {
      "id": "SIG-COV-002",
      "layer": "SIGNAL",
      "name": "关键位置替补覆盖率",
      "domain": "D04",
      "status": "partial",
      "class": "Coverage",
      "formula": "有两名及以上可用球员的关键位置 / 全部关键位置",
      "grain": "球队-位置-日",
      "window": "当前",
      "measure": "状态成员关系",
      "numerator": "存在合格替补的位置",
      "denominator": "关键位置",
      "aggregation": [
        "球队"
      ],
      "directProxy": "direct",
      "evidence": [
        "squad safety 可推导"
      ]
    },
    {
      "id": "SIG-COV-003",
      "layer": "SIGNAL",
      "name": "可靠考察覆盖率",
      "domain": "D08",
      "status": "partial",
      "class": "Coverage",
      "formula": "报告可靠度达到阈值的候选人 / 目标候选人",
      "grain": "候选人-需求-日",
      "window": "30 天",
      "measure": "质量/评分",
      "numerator": "可靠候选人",
      "denominator": "目标候选人",
      "aggregation": [
        "位置",
        "地区",
        "球探"
      ],
      "directProxy": "proxy",
      "evidence": [
        "scouting progress + 设计可靠度"
      ]
    },
    {
      "id": "SIG-COV-004",
      "layer": "SIGNAL",
      "name": "合同风险覆盖率",
      "domain": "D09",
      "status": "implemented",
      "class": "Coverage",
      "formula": "已有续约/出售/到期意图的风险合同 / 未来 12 个月到期合同",
      "grain": "合同-日",
      "window": "未来 12 个月",
      "measure": "状态成员关系",
      "numerator": "有明确意图的风险合同",
      "denominator": "风险合同",
      "aggregation": [
        "球队",
        "角色",
        "年龄组"
      ],
      "directProxy": "direct",
      "evidence": [
        "ContractExitIntent/renewal state"
      ]
    },
    {
      "id": "SIG-COV-005",
      "layer": "SIGNAL",
      "name": "训练计划覆盖率",
      "domain": "D07",
      "status": "implemented",
      "class": "Coverage",
      "formula": "具有有效团队和个人计划的可训练球员 / 可训练球员",
      "grain": "球员-训练日",
      "window": "7 天",
      "measure": "状态成员关系",
      "numerator": "有计划球员",
      "denominator": "可训练球员",
      "aggregation": [
        "训练组",
        "位置"
      ],
      "directProxy": "direct",
      "evidence": [
        "training groups/focus"
      ]
    },
    {
      "id": "SIG-COV-006",
      "layer": "SIGNAL",
      "name": "可用员工岗位覆盖率",
      "domain": "D03",
      "status": "implemented",
      "class": "Coverage",
      "formula": "有在职合格员工的必需岗位 / 全部必需岗位",
      "grain": "球队-员工岗位-日",
      "window": "当前",
      "measure": "状态成员关系",
      "numerator": "已填补必需岗位",
      "denominator": "必需岗位",
      "aggregation": [
        "球队",
        "岗位"
      ],
      "directProxy": "direct",
      "evidence": [
        "StaffRole/roster"
      ]
    },
    {
      "id": "SIG-COV-007",
      "layer": "SIGNAL",
      "name": "赛事注册覆盖率",
      "domain": "D14",
      "status": "proposed",
      "class": "Coverage",
      "formula": "已注册且可出场球员 / 计划参赛阵容球员",
      "grain": "球员-赛事-注册窗",
      "window": "注册窗口",
      "measure": "状态成员关系",
      "numerator": "有效注册球员",
      "denominator": "计划球员",
      "aggregation": [
        "球队",
        "赛事"
      ],
      "directProxy": "direct",
      "evidence": [
        "设计提案：PlayerRegistration"
      ]
    },
    {
      "id": "SIG-COV-008",
      "layer": "SIGNAL",
      "name": "青训地区覆盖率",
      "domain": "D08",
      "status": "implemented",
      "class": "Coverage",
      "formula": "有活跃青训任务的目标地区 / 全部目标地区",
      "grain": "俱乐部-地区-周期",
      "window": "当前招募周期",
      "measure": "状态成员关系",
      "numerator": "活跃搜索地区",
      "denominator": "目标地区",
      "aggregation": [
        "俱乐部",
        "洲"
      ],
      "directProxy": "direct",
      "evidence": [
        "YouthScoutingAssignment"
      ]
    },
    {
      "id": "SIG-COV-009",
      "layer": "SIGNAL",
      "name": "比赛数据覆盖率",
      "domain": "D13",
      "status": "implemented",
      "class": "Coverage",
      "formula": "已写入完整报告的完成比赛 / 全部完成比赛",
      "grain": "比赛",
      "window": "赛季至今",
      "measure": "事件发生",
      "numerator": "完整报告比赛",
      "denominator": "完成比赛",
      "aggregation": [
        "赛事",
        "球队"
      ],
      "directProxy": "direct",
      "evidence": [
        "MatchReport/StatsState"
      ]
    },
    {
      "id": "SIG-COV-010",
      "layer": "SIGNAL",
      "name": "董事会目标可观测覆盖率",
      "domain": "D04",
      "status": "partial",
      "class": "Coverage",
      "formula": "具有当前值和解释链的目标 / 全部有效目标",
      "grain": "目标-复核日",
      "window": "当前复核周期",
      "measure": "状态成员关系",
      "numerator": "可计算目标",
      "denominator": "有效目标",
      "aggregation": [
        "球队",
        "目标类型"
      ],
      "directProxy": "direct",
      "evidence": [
        "board objectives + 设计解释链"
      ]
    },
    {
      "id": "SIG-INT-001",
      "layer": "SIGNAL",
      "name": "训练负荷强度",
      "domain": "D07",
      "status": "implemented",
      "class": "Intensity",
      "formula": "训练分钟 × 强度权重 × 个体负荷修正",
      "grain": "球员-训练日",
      "window": "7 天",
      "measure": "行为强度",
      "numerator": "加权训练负荷",
      "denominator": "无",
      "aggregation": [
        "球员",
        "训练组",
        "球队"
      ],
      "directProxy": "direct",
      "evidence": [
        "TrainingIntensity"
      ]
    },
    {
      "id": "SIG-INT-002",
      "layer": "SIGNAL",
      "name": "赛程密度",
      "domain": "D06",
      "status": "implemented",
      "class": "Intensity",
      "formula": "观察窗口内正式比赛数 / 窗口天数 × 7",
      "grain": "球队-日",
      "window": "14/28 天",
      "measure": "行为强度",
      "numerator": "比赛场次",
      "denominator": "天数",
      "aggregation": [
        "球队",
        "赛事"
      ],
      "directProxy": "direct",
      "evidence": [
        "schedule"
      ]
    },
    {
      "id": "SIG-INT-003",
      "layer": "SIGNAL",
      "name": "压迫负荷",
      "domain": "D05",
      "status": "implemented",
      "class": "Intensity",
      "formula": "高压迫分钟 × 压迫强度权重 × 无球行动量",
      "grain": "球队-比赛",
      "window": "1 场/5 场",
      "measure": "行为强度",
      "numerator": "加权压迫分钟",
      "denominator": "比赛分钟",
      "aggregation": [
        "球队",
        "阶段"
      ],
      "directProxy": "proxy",
      "evidence": [
        "PressingIntensity + match events"
      ]
    },
    {
      "id": "SIG-INT-004",
      "layer": "SIGNAL",
      "name": "工资预算占用率",
      "domain": "D10",
      "status": "implemented",
      "class": "Intensity",
      "formula": "有效合同周期工资总额 / 工资预算",
      "grain": "合同-球队-日",
      "window": "当前",
      "measure": "资源强度",
      "numerator": "工资承诺",
      "denominator": "工资预算",
      "aggregation": [
        "球队",
        "角色",
        "年龄组"
      ],
      "directProxy": "direct",
      "evidence": [
        "wage policy"
      ]
    },
    {
      "id": "SIG-INT-005",
      "layer": "SIGNAL",
      "name": "转会预算承诺率",
      "domain": "D10",
      "status": "implemented",
      "class": "Intensity",
      "formula": "已完成和已接受待执行支出 / 转会预算",
      "grain": "交易-球队-窗口",
      "window": "当前窗口",
      "measure": "资源强度",
      "numerator": "转会承诺",
      "denominator": "转会预算",
      "aggregation": [
        "球队"
      ],
      "directProxy": "direct",
      "evidence": [
        "transfer financial projection"
      ]
    },
    {
      "id": "SIG-INT-006",
      "layer": "SIGNAL",
      "name": "球探任务负载率",
      "domain": "D08",
      "status": "implemented",
      "class": "Intensity",
      "formula": "活跃考察任务 / 球探可并行任务容量",
      "grain": "球探-日",
      "window": "当前",
      "measure": "资源强度",
      "numerator": "活跃任务",
      "denominator": "任务容量",
      "aggregation": [
        "球探",
        "俱乐部"
      ],
      "directProxy": "direct",
      "evidence": [
        "scouting assignments"
      ]
    },
    {
      "id": "SIG-INT-007",
      "layer": "SIGNAL",
      "name": "关键球员使用强度",
      "domain": "D05",
      "status": "implemented",
      "class": "Intensity",
      "formula": "最近窗口出场分钟 / 可用比赛分钟",
      "grain": "球员-比赛",
      "window": "最近 28 天",
      "measure": "行为强度",
      "numerator": "出场分钟",
      "denominator": "可用比赛分钟",
      "aggregation": [
        "球员",
        "位置"
      ],
      "directProxy": "direct",
      "evidence": [
        "player match stats"
      ]
    },
    {
      "id": "SIG-INT-008",
      "layer": "SIGNAL",
      "name": "阵容轮换强度",
      "domain": "D05",
      "status": "implemented",
      "class": "Intensity",
      "formula": "相邻比赛首发变化人数 / 11",
      "grain": "球队-相邻比赛",
      "window": "最近 5 场",
      "measure": "事件强度",
      "numerator": "首发变化",
      "denominator": "11",
      "aggregation": [
        "球队",
        "赛事"
      ],
      "directProxy": "direct",
      "evidence": [
        "lineups/report 可推导"
      ]
    },
    {
      "id": "SIG-INT-009",
      "layer": "SIGNAL",
      "name": "营销投入强度",
      "domain": "D10",
      "status": "implemented",
      "class": "Intensity",
      "formula": "营销支出 / 期初可用现金或经营收入",
      "grain": "活动-球队",
      "window": "30 天",
      "measure": "资源强度",
      "numerator": "营销支出",
      "denominator": "现金或收入基准",
      "aggregation": [
        "球队",
        "活动"
      ],
      "directProxy": "direct",
      "evidence": [
        "MarketingCampaign"
      ]
    },
    {
      "id": "SIG-INT-010",
      "layer": "SIGNAL",
      "name": "媒体关注强度",
      "domain": "D11",
      "status": "partial",
      "class": "Intensity",
      "formula": "相关文章与传闻的衰减加权数量",
      "grain": "议题-日",
      "window": "14 天",
      "measure": "行为强度",
      "numerator": "加权曝光",
      "denominator": "无",
      "aggregation": [
        "俱乐部",
        "经理",
        "球员",
        "议题"
      ],
      "directProxy": "proxy",
      "evidence": [
        "news/rumours + 设计议题"
      ]
    },
    {
      "id": "SIG-TIM-001",
      "layer": "SIGNAL",
      "name": "平均伤病缺阵天数",
      "domain": "D07",
      "status": "implemented",
      "class": "Time",
      "formula": "Σ(恢复日-受伤日) / 伤病数",
      "grain": "伤病事件",
      "window": "赛季至今",
      "measure": "事件间隔",
      "numerator": "缺阵天数",
      "denominator": "伤病数",
      "aggregation": [
        "球员",
        "球队",
        "伤病类型"
      ],
      "directProxy": "direct",
      "evidence": [
        "Injury dates"
      ]
    },
    {
      "id": "SIG-TIM-002",
      "layer": "SIGNAL",
      "name": "比赛间恢复天数",
      "domain": "D07",
      "status": "implemented",
      "class": "Time",
      "formula": "本场日期 - 上次出场日期",
      "grain": "球员-比赛",
      "window": "逐场",
      "measure": "事件间隔",
      "numerator": "间隔天数",
      "denominator": "无",
      "aggregation": [
        "球员",
        "球队"
      ],
      "directProxy": "direct",
      "evidence": [
        "schedule/stats"
      ]
    },
    {
      "id": "SIG-TIM-003",
      "layer": "SIGNAL",
      "name": "转会谈判周期",
      "domain": "D09",
      "status": "partial",
      "class": "Time",
      "formula": "谈判结束时间 - 首次报价时间",
      "grain": "谈判",
      "window": "转会窗口",
      "measure": "事件间隔",
      "numerator": "经过时间",
      "denominator": "无",
      "aggregation": [
        "俱乐部",
        "目标类型",
        "结果"
      ],
      "directProxy": "direct",
      "evidence": [
        "offer dates + 设计完整时间线"
      ]
    },
    {
      "id": "SIG-TIM-004",
      "layer": "SIGNAL",
      "name": "续约决策周期",
      "domain": "D09",
      "status": "implemented",
      "class": "Time",
      "formula": "接受/失败/终止日 - 首轮续约日",
      "grain": "续约会话",
      "window": "单会话",
      "measure": "事件间隔",
      "numerator": "经过天数",
      "denominator": "无",
      "aggregation": [
        "球员",
        "结果"
      ],
      "directProxy": "direct",
      "evidence": [
        "ContractRenewalState"
      ]
    },
    {
      "id": "SIG-TIM-005",
      "layer": "SIGNAL",
      "name": "考察完成周期",
      "domain": "D08",
      "status": "implemented",
      "class": "Time",
      "formula": "任务完成日 - 任务开始日",
      "grain": "考察任务",
      "window": "单任务",
      "measure": "事件间隔",
      "numerator": "经过天数",
      "denominator": "无",
      "aggregation": [
        "球探",
        "地区",
        "目标"
      ],
      "directProxy": "direct",
      "evidence": [
        "ScoutingAssignment"
      ]
    },
    {
      "id": "SIG-TIM-006",
      "layer": "SIGNAL",
      "name": "岗位空缺持续时间",
      "domain": "D04",
      "status": "implemented",
      "class": "Time",
      "formula": "填补/当前日 - 空缺开放日",
      "grain": "岗位空缺",
      "window": "单空缺",
      "measure": "状态持续",
      "numerator": "空缺天数",
      "denominator": "无",
      "aggregation": [
        "岗位",
        "球队"
      ],
      "directProxy": "direct",
      "evidence": [
        "vacancies/job offers"
      ]
    },
    {
      "id": "SIG-TIM-007",
      "layer": "SIGNAL",
      "name": "经理平均任期",
      "domain": "D03",
      "status": "implemented",
      "class": "Time",
      "formula": "Σ任职天数 / 已结束任职数",
      "grain": "经理任职",
      "window": "职业至今",
      "measure": "状态持续",
      "numerator": "任职天数",
      "denominator": "任职数",
      "aggregation": [
        "经理",
        "联赛级别"
      ],
      "directProxy": "direct",
      "evidence": [
        "career history"
      ]
    },
    {
      "id": "SIG-TIM-008",
      "layer": "SIGNAL",
      "name": "领先/落后持续分钟",
      "domain": "D05",
      "status": "partial",
      "class": "Time",
      "formula": "比赛中处于领先或落后的分钟数",
      "grain": "球队-比赛分钟",
      "window": "1 场/5 场",
      "measure": "状态持续",
      "numerator": "状态分钟",
      "denominator": "比赛分钟",
      "aggregation": [
        "球队",
        "赛事"
      ],
      "directProxy": "direct",
      "evidence": [
        "goal event timeline 可推导"
      ]
    },
    {
      "id": "SIG-TIM-009",
      "layer": "SIGNAL",
      "name": "消息待处理时长",
      "domain": "D11",
      "status": "implemented",
      "class": "Time",
      "formula": "处理/当前时间 - 生成时间",
      "grain": "消息",
      "window": "当前工作队列",
      "measure": "状态持续",
      "numerator": "等待时间",
      "denominator": "无",
      "aggregation": [
        "优先级",
        "类别"
      ],
      "directProxy": "direct",
      "evidence": [
        "InboxMessage dates/status"
      ]
    },
    {
      "id": "SIG-TIM-010",
      "layer": "SIGNAL",
      "name": "设施投资回收观察期",
      "domain": "D10",
      "status": "proposed",
      "class": "Time",
      "formula": "累计可归因增量价值达到升级成本所需时间",
      "grain": "设施升级-周期",
      "window": "升级后多个赛季",
      "measure": "事件间隔",
      "numerator": "回收时间",
      "denominator": "无",
      "aggregation": [
        "设施类型",
        "俱乐部"
      ],
      "directProxy": "proxy",
      "evidence": [
        "设计提案：需要因果归因"
      ]
    },
    {
      "id": "SIG-CON-001",
      "layer": "SIGNAL",
      "name": "后场推进成功率",
      "domain": "D05",
      "status": "implemented",
      "class": "Conversion",
      "formula": "成功进入中场区域的后场控球 / 后场控球",
      "grain": "控球回合",
      "window": "1 场/5 场",
      "measure": "事件转化",
      "numerator": "成功推进回合",
      "denominator": "后场控球回合",
      "aggregation": [
        "球队",
        "战术",
        "对手"
      ],
      "directProxy": "direct",
      "evidence": [
        "zone/action events"
      ]
    },
    {
      "id": "SIG-CON-002",
      "layer": "SIGNAL",
      "name": "进攻三区进入禁区率",
      "domain": "D05",
      "status": "implemented",
      "class": "Conversion",
      "formula": "进入禁区回合 / 进入进攻三区回合",
      "grain": "控球回合",
      "window": "1 场/5 场",
      "measure": "事件转化",
      "numerator": "禁区回合",
      "denominator": "进攻三区回合",
      "aggregation": [
        "球队",
        "侧翼/中路"
      ],
      "directProxy": "direct",
      "evidence": [
        "zone events"
      ]
    },
    {
      "id": "SIG-CON-003",
      "layer": "SIGNAL",
      "name": "射门转化率",
      "domain": "D05",
      "status": "implemented",
      "class": "Conversion",
      "formula": "进球 / 射门",
      "grain": "射门",
      "window": "1 场/赛季",
      "measure": "事件转化",
      "numerator": "进球",
      "denominator": "射门",
      "aggregation": [
        "球员",
        "球队",
        "区域",
        "射门类型"
      ],
      "directProxy": "direct",
      "evidence": [
        "MatchReport"
      ]
    },
    {
      "id": "SIG-CON-004",
      "layer": "SIGNAL",
      "name": "射正率",
      "domain": "D05",
      "status": "implemented",
      "class": "Conversion",
      "formula": "射正 / 射门",
      "grain": "射门",
      "window": "1 场/赛季",
      "measure": "事件转化",
      "numerator": "射正",
      "denominator": "射门",
      "aggregation": [
        "球员",
        "球队",
        "区域"
      ],
      "directProxy": "direct",
      "evidence": [
        "team/player stats"
      ]
    },
    {
      "id": "SIG-CON-005",
      "layer": "SIGNAL",
      "name": "考察到正式接触转化率",
      "domain": "D08",
      "status": "partial",
      "class": "Conversion",
      "formula": "进入正式报价的候选人 / 达到可靠阈值候选人",
      "grain": "候选人-需求",
      "window": "转会窗口",
      "measure": "事件转化",
      "numerator": "正式接触候选人",
      "denominator": "可靠候选人",
      "aggregation": [
        "位置",
        "球探",
        "俱乐部"
      ],
      "directProxy": "direct",
      "evidence": [
        "scouting + transfer linkage 需完善"
      ]
    },
    {
      "id": "SIG-CON-006",
      "layer": "SIGNAL",
      "name": "转会报价接受率",
      "domain": "D09",
      "status": "implemented",
      "class": "Conversion",
      "formula": "接受报价 / 已结算报价",
      "grain": "转会报价",
      "window": "转会窗口",
      "measure": "事件转化",
      "numerator": "接受报价",
      "denominator": "已接受+拒绝报价",
      "aggregation": [
        "买方",
        "卖方",
        "价格区间"
      ],
      "directProxy": "direct",
      "evidence": [
        "TransferOfferStatus"
      ]
    },
    {
      "id": "SIG-CON-007",
      "layer": "SIGNAL",
      "name": "续约成功率",
      "domain": "D09",
      "status": "implemented",
      "class": "Conversion",
      "formula": "成功续约会话 / 已结算续约会话",
      "grain": "续约会话",
      "window": "赛季/12 个月",
      "measure": "事件转化",
      "numerator": "续约成功",
      "denominator": "已结算会话",
      "aggregation": [
        "球队",
        "角色",
        "轮次"
      ],
      "directProxy": "direct",
      "evidence": [
        "RenewalSessionOutcome"
      ]
    },
    {
      "id": "SIG-CON-008",
      "layer": "SIGNAL",
      "name": "青训招募入队率",
      "domain": "D08",
      "status": "implemented",
      "class": "Conversion",
      "formula": "签入青训球员 / 发现球员",
      "grain": "青训招募批次",
      "window": "招募周期",
      "measure": "事件转化",
      "numerator": "签入人数",
      "denominator": "发现人数",
      "aggregation": [
        "地区",
        "目标",
        "俱乐部"
      ],
      "directProxy": "direct",
      "evidence": [
        "YouthRecruitmentEffect"
      ]
    },
    {
      "id": "SIG-CON-009",
      "layer": "SIGNAL",
      "name": "工作申请成功率",
      "domain": "D09",
      "status": "implemented",
      "class": "Conversion",
      "formula": "接受申请 / 已结算申请",
      "grain": "工作申请",
      "window": "经理职业/赛季",
      "measure": "事件转化",
      "numerator": "接受申请",
      "denominator": "已结算申请",
      "aggregation": [
        "经理声望带",
        "俱乐部级别"
      ],
      "directProxy": "direct",
      "evidence": [
        "JobApplicationResult"
      ]
    },
    {
      "id": "SIG-CON-010",
      "layer": "SIGNAL",
      "name": "领先转胜率",
      "domain": "D05",
      "status": "implemented",
      "class": "Conversion",
      "formula": "领先后最终获胜比赛 / 曾经领先比赛",
      "grain": "球队-比赛",
      "window": "赛季",
      "measure": "状态到结果转化",
      "numerator": "领先后获胜",
      "denominator": "曾领先比赛",
      "aggregation": [
        "球队",
        "赛事",
        "主客场"
      ],
      "directProxy": "direct",
      "evidence": [
        "goal timeline + results"
      ]
    },
    {
      "id": "SIG-OUT-001",
      "layer": "SIGNAL",
      "name": "每场积分",
      "domain": "D06",
      "status": "implemented",
      "class": "Outcome",
      "formula": "积分 / 已赛场次",
      "grain": "球队-赛季赛事",
      "window": "赛季至今",
      "measure": "结果",
      "numerator": "积分",
      "denominator": "场次",
      "aggregation": [
        "球队",
        "赛事"
      ],
      "directProxy": "direct",
      "evidence": [
        "StandingEntry"
      ]
    },
    {
      "id": "SIG-OUT-002",
      "layer": "SIGNAL",
      "name": "目标加权完成度",
      "domain": "D04",
      "status": "implemented",
      "class": "Outcome",
      "formula": "Σ目标完成度×权重 / Σ权重",
      "grain": "董事会目标-复核期",
      "window": "复核周期",
      "measure": "质量/评分",
      "numerator": "加权完成度",
      "denominator": "权重总和",
      "aggregation": [
        "球队",
        "目标类型"
      ],
      "directProxy": "direct",
      "evidence": [
        "board objective targets"
      ]
    },
    {
      "id": "SIG-OUT-003",
      "layer": "SIGNAL",
      "name": "经理职位安全指数",
      "domain": "D04",
      "status": "implemented",
      "class": "Outcome",
      "formula": "目标、近期结果、声望和警告阶段的规则化评分",
      "grain": "经理-日",
      "window": "滚动比赛与复核周期",
      "measure": "风险/评分",
      "numerator": "规则分量",
      "denominator": "标准化区间",
      "aggregation": [
        "经理",
        "球队"
      ],
      "directProxy": "proxy",
      "evidence": [
        "firing.rs"
      ]
    },
    {
      "id": "SIG-OUT-004",
      "layer": "SIGNAL",
      "name": "经营净现金变化",
      "domain": "D10",
      "status": "implemented",
      "class": "Outcome",
      "formula": "期末现金 - 期初现金（排除明确资本支持时另列）",
      "grain": "财务交易",
      "window": "周/月/赛季",
      "measure": "结果",
      "numerator": "现金变化",
      "denominator": "无",
      "aggregation": [
        "球队",
        "交易类型"
      ],
      "directProxy": "direct",
      "evidence": [
        "FinancialTransaction"
      ]
    },
    {
      "id": "SIG-OUT-005",
      "layer": "SIGNAL",
      "name": "财务健康等级",
      "domain": "D10",
      "status": "implemented",
      "class": "Outcome",
      "formula": "按余额、预算占用和压力阈值分类",
      "grain": "球队-日",
      "window": "当前与近期趋势",
      "measure": "风险/异常",
      "numerator": "规则输入",
      "denominator": "阈值",
      "aggregation": [
        "球队"
      ],
      "directProxy": "proxy",
      "evidence": [
        "FinanceHealthLevel"
      ]
    },
    {
      "id": "SIG-OUT-006",
      "layer": "SIGNAL",
      "name": "球员价值实现率",
      "domain": "D03",
      "status": "partial",
      "class": "Outcome",
      "formula": "竞技贡献估值 + 实际转会回收 - 工资与获取成本 / 总投入",
      "grain": "球员-俱乐部任期",
      "window": "任期/职业",
      "measure": "结果",
      "numerator": "实现价值净额",
      "denominator": "总投入",
      "aggregation": [
        "球员",
        "位置",
        "年龄组"
      ],
      "directProxy": "proxy",
      "evidence": [
        "stats/transfer/wage 可推导但缺完整成本"
      ]
    },
    {
      "id": "SIG-OUT-007",
      "layer": "SIGNAL",
      "name": "伤病负担",
      "domain": "D07",
      "status": "implemented",
      "class": "Outcome",
      "formula": "伤病缺阵球员日 / 全体球员可用日",
      "grain": "球员-日",
      "window": "30 天/赛季",
      "measure": "风险/结果",
      "numerator": "伤病缺阵日",
      "denominator": "可用球员日",
      "aggregation": [
        "球队",
        "位置",
        "伤病类型"
      ],
      "directProxy": "direct",
      "evidence": [
        "Injury"
      ]
    },
    {
      "id": "SIG-OUT-008",
      "layer": "SIGNAL",
      "name": "承诺履行率",
      "domain": "D11",
      "status": "implemented",
      "class": "Outcome",
      "formula": "已履行承诺 / 已到期承诺",
      "grain": "承诺",
      "window": "赛季/经理任期",
      "measure": "事件结果",
      "numerator": "履行承诺",
      "denominator": "已到期承诺",
      "aggregation": [
        "经理",
        "承诺类型"
      ],
      "directProxy": "direct",
      "evidence": [
        "PlayerPromise"
      ]
    },
    {
      "id": "SIG-OUT-009",
      "layer": "SIGNAL",
      "name": "奖杯与资格产出",
      "domain": "D13",
      "status": "implemented",
      "class": "Outcome",
      "formula": "按赛事级别加权的冠军、升级和资格名额",
      "grain": "球队-赛季",
      "window": "赛季/历史",
      "measure": "结果",
      "numerator": "加权荣誉",
      "denominator": "赛季或投入（可选）",
      "aggregation": [
        "球队",
        "经理",
        "赛事"
      ],
      "directProxy": "direct",
      "evidence": [
        "world history/berths"
      ]
    },
    {
      "id": "SIG-OUT-010",
      "layer": "SIGNAL",
      "name": "球迷支持变化",
      "domain": "D11",
      "status": "partial",
      "class": "Outcome",
      "formula": "期末球迷认可 - 期初球迷认可，并按事件贡献分解",
      "grain": "经理/俱乐部-日",
      "window": "30 天/赛季",
      "measure": "状态变化",
      "numerator": "认可变化",
      "denominator": "无",
      "aggregation": [
        "俱乐部",
        "经理",
        "事件类型"
      ],
      "directProxy": "proxy",
      "evidence": [
        "manager.fan_approval + 设计分群"
      ]
    }
  ],
  "statements": [
    {
      "id": "S-MATCH-001",
      "layer": "L2",
      "name": "疲劳球员连续出场",
      "domain": "D05",
      "status": "implemented",
      "object": "O-PER-02",
      "relation": "R-MATCH-008",
      "state": "condition 低、fatigue 高且近期分钟多",
      "event": "E-MATCH-002",
      "impact": "降低后续对抗/动作成功率，提高比赛中受伤概率",
      "observability": "阵容页、体能警告、比赛报告",
      "evidence": [
        "player_wear.rs",
        "engine PlayerData"
      ]
    },
    {
      "id": "S-MATCH-002",
      "layer": "L2",
      "name": "战术角色与球员能力匹配",
      "domain": "D05",
      "status": "implemented",
      "object": "O-MATCH-05",
      "relation": "R-MATCH-007",
      "state": "角色所需属性与球员优势一致或冲突",
      "event": "E-MATCH-001",
      "impact": "改变具体传球、盘带、射门和防守动作的选择与解析",
      "observability": "战术页、球员属性、比赛事件",
      "evidence": [
        "engine roles/resolution"
      ]
    },
    {
      "id": "S-MATCH-003",
      "layer": "L2",
      "name": "高压迫形成夺回球权与疲劳",
      "domain": "D05",
      "status": "implemented",
      "object": "O-MATCH-03",
      "relation": "R-MATCH-005",
      "state": "无球压迫强度高",
      "event": "E-MATCH-003",
      "impact": "提高部分区域夺回球权概率，同时加快体能消耗",
      "observability": "战术设置、比赛事件、体能",
      "evidence": [
        "PressingIntensity"
      ]
    },
    {
      "id": "S-MATCH-004",
      "layer": "L2",
      "name": "区域优势推动进攻前进",
      "domain": "D05",
      "status": "implemented",
      "object": "O-MATCH-11",
      "relation": "R-MATCH-011",
      "state": "进攻方在区域的人员、能力与战术合成占优",
      "event": "E-MATCH-004",
      "impact": "提高进入下一进攻区域的条件概率",
      "observability": "事件区域、球队/球员统计",
      "evidence": [
        "zone_resolution.rs"
      ]
    },
    {
      "id": "S-MATCH-005",
      "layer": "L2",
      "name": "射门质量与门将能力共同决定结果",
      "domain": "D05",
      "status": "implemented",
      "object": "O-MATCH-07",
      "relation": "R-MATCH-012",
      "state": "射门位置、球员终结、门将扑救和防守压力已确定",
      "event": "E-MATCH-007",
      "impact": "分支为进球、扑救、封堵或射偏",
      "observability": "射门事件、危险度、比赛报告",
      "evidence": [
        "engine resolution/event details"
      ]
    },
    {
      "id": "S-MATCH-006",
      "layer": "L2",
      "name": "换人改变场上结构",
      "domain": "D05",
      "status": "implemented",
      "object": "O-MATCH-06",
      "relation": "R-MATCH-009",
      "state": "替补可用且换人名额允许",
      "event": "E-MATCH-012",
      "impact": "改变后续球员能力、体能、角色和战术适配",
      "observability": "现场比赛、换人记录",
      "evidence": [
        "live_match/substitution.rs"
      ]
    },
    {
      "id": "S-MATCH-007",
      "layer": "L2",
      "name": "终场报告传播到世界",
      "domain": "D05",
      "status": "implemented",
      "object": "O-MATCH-08",
      "relation": "R-MATCH-019",
      "state": "比分和事件已冻结",
      "event": "E-MATCH-016",
      "impact": "同时改变积分榜、统计、体能、士气、新闻和治理评价",
      "observability": "赛程、积分榜、收件箱、新闻",
      "evidence": [
        "turn/post_match.rs"
      ]
    },
    {
      "id": "S-DEV-001",
      "layer": "L2",
      "name": "训练负荷匹配恢复能力",
      "domain": "D07",
      "status": "implemented",
      "object": "O-DEV-01",
      "relation": "R-DEV-001",
      "state": "训练强度、球员体能与赛程间隔形成组合",
      "event": "E-DEV-001",
      "impact": "决定能力成长、疲劳和伤病风险的方向与幅度",
      "observability": "训练页、体能、成长变化",
      "evidence": [
        "training.rs"
      ]
    },
    {
      "id": "S-DEV-002",
      "layer": "L2",
      "name": "年龄改变成长与衰退曲线",
      "domain": "D07",
      "status": "implemented",
      "object": "O-PER-02",
      "relation": "R-PER-001",
      "state": "年龄、潜力和当前能力处于特定区间",
      "event": "E-DEV-003",
      "impact": "改变长期能力分布和市场价值",
      "observability": "球员属性与历史",
      "evidence": [
        "aging.rs"
      ]
    },
    {
      "id": "S-DEV-003",
      "layer": "L2",
      "name": "伤病使球员不可用",
      "domain": "D07",
      "status": "implemented",
      "object": "O-DEV-04",
      "relation": "R-DEV-006",
      "state": "伤病处于活跃且恢复日未到",
      "event": "E-DEV-006",
      "impact": "阻止训练/比赛选择并制造阵容缺口",
      "observability": "球员状态、阵容警告",
      "evidence": [
        "Injury"
      ]
    },
    {
      "id": "S-DEV-004",
      "layer": "L2",
      "name": "经理回应改变球员关系",
      "domain": "D07",
      "status": "implemented",
      "object": "O-DEV-07",
      "relation": "R-DEV-009",
      "state": "球员议题待回应且具有严重度/期望",
      "event": "E-DEV-009",
      "impact": "改变士气、满意度、承诺与合同谈判环境",
      "observability": "消息结果、球员士气",
      "evidence": [
        "player_events/responses.rs"
      ]
    },
    {
      "id": "S-DEV-005",
      "layer": "L2",
      "name": "承诺履行建立信任",
      "domain": "D11",
      "status": "implemented",
      "object": "O-DEV-08",
      "relation": "R-DEV-011",
      "state": "承诺在期限内满足条件",
      "event": "E-DEV-011",
      "impact": "改善士气和未来沟通/续约关系",
      "observability": "承诺状态、士气变化",
      "evidence": [
        "PlayerPromise"
      ]
    },
    {
      "id": "S-DEV-006",
      "layer": "L2",
      "name": "承诺违背制造关系压力",
      "domain": "D11",
      "status": "implemented",
      "object": "O-DEV-08",
      "relation": "R-DEV-011",
      "state": "承诺到期但条件未满足",
      "event": "E-DEV-012",
      "impact": "降低士气、提高议题和离队风险",
      "observability": "承诺消息、士气核心",
      "evidence": [
        "promise resolution"
      ]
    },
    {
      "id": "S-SCT-001",
      "layer": "L2",
      "name": "考察进度扩大已知信息",
      "domain": "D08",
      "status": "implemented",
      "object": "O-SCT-01",
      "relation": "R-SCT-004",
      "state": "球探能力、距离、目标和已投入时间已知",
      "event": "E-SCT-003",
      "impact": "降低招募决策的不确定性，但不改变球员真值",
      "observability": "球探报告",
      "evidence": [
        "scouting.rs"
      ]
    },
    {
      "id": "S-SCT-002",
      "layer": "L2",
      "name": "观察证据会过期和偏差",
      "domain": "D08",
      "status": "proposed",
      "object": "O-SCT-03",
      "relation": "R-SCT-005",
      "state": "证据样本小、过期或来自单一情境",
      "event": "E-SCT-002",
      "impact": "报告可能高估/低估能力、适配和风险",
      "observability": "报告来源、样本和置信度",
      "evidence": [
        "设计提案"
      ]
    },
    {
      "id": "S-SCT-003",
      "layer": "L2",
      "name": "青训搜索环境影响招募质量",
      "domain": "D08",
      "status": "implemented",
      "object": "O-SCT-04",
      "relation": "R-SCT-006",
      "state": "地区、目标、员工能力和设施等级形成搜索环境",
      "event": "E-SCT-005",
      "impact": "改变新球员数量、位置和潜力分布",
      "observability": "青训结果与任务设置",
      "evidence": [
        "scouting.rs youth recruitment"
      ]
    },
    {
      "id": "S-CTR-001",
      "layer": "L2",
      "name": "剩余合同期影响转会议价",
      "domain": "D09",
      "status": "implemented",
      "object": "O-MKT-01",
      "relation": "R-MKT-001",
      "state": "剩余期限短、球员意愿和俱乐部意图已知",
      "event": "E-MKT-001",
      "impact": "改变卖方接受阈值和自由离队风险",
      "observability": "合同页、报价反馈",
      "evidence": [
        "transfer/contract helpers"
      ]
    },
    {
      "id": "S-CTR-002",
      "layer": "L2",
      "name": "报价与估值差距影响接受",
      "domain": "D09",
      "status": "implemented",
      "object": "O-MKT-04",
      "relation": "R-MKT-006",
      "state": "报价、球员价值、卖方需求和阵容安全形成差距",
      "event": "E-MKT-003",
      "impact": "决定接受、还价或拒绝分支",
      "observability": "谈判反馈和财务预览",
      "evidence": [
        "transfer negotiation"
      ]
    },
    {
      "id": "S-CTR-003",
      "layer": "L2",
      "name": "租借承诺与实际出场偏离",
      "domain": "D09",
      "status": "partial",
      "object": "O-MKT-08",
      "relation": "R-MKT-011",
      "state": "承诺角色/出场与累计分钟不一致",
      "event": "E-MKT-008",
      "impact": "影响发展、关系和召回选择",
      "observability": "租借报告、出场统计",
      "evidence": [
        "loan reports + 设计显式承诺"
      ]
    },
    {
      "id": "S-CTR-004",
      "layer": "L2",
      "name": "续约报价公平性影响反馈",
      "domain": "D09",
      "status": "implemented",
      "object": "O-MKT-09",
      "relation": "R-MKT-012",
      "state": "工资、期限、角色与球员期望和队内参照比较",
      "event": "E-MKT-012",
      "impact": "改变接受、拒绝、情绪和阻塞期",
      "observability": "续约反馈",
      "evidence": [
        "contracts/renewals.rs"
      ]
    },
    {
      "id": "S-CTR-005",
      "layer": "L2",
      "name": "退出意图改变合同终局",
      "domain": "D09",
      "status": "implemented",
      "object": "O-MKT-10",
      "relation": "R-MKT-013",
      "state": "出售、到期或立即终止意图已设置",
      "event": "E-MKT-013",
      "impact": "决定到期处理、市场动作和阵容安全检查",
      "observability": "合同意图和消息",
      "evidence": [
        "contracts/termination.rs"
      ]
    },
    {
      "id": "S-CTR-006",
      "layer": "L2",
      "name": "注册资格独立于劳动合同",
      "domain": "D14",
      "status": "proposed",
      "object": "O-MKT-03",
      "relation": "R-MKT-005",
      "state": "球员有合同但未在赛事有效名单中",
      "event": "E-COMP-003",
      "impact": "可以训练和领薪但不能代表球队参赛",
      "observability": "注册名单和阵容校验",
      "evidence": [
        "现实规则 + 设计提案"
      ]
    },
    {
      "id": "S-FIN-001",
      "layer": "L2",
      "name": "工资承诺挤压交易空间",
      "domain": "D10",
      "status": "implemented",
      "object": "O-FIN-03",
      "relation": "R-FIN-001",
      "state": "当前和拟议工资接近或超过预算",
      "event": "E-MKT-011",
      "impact": "阻止新合同或要求出售/降薪",
      "observability": "工资预算占用和财务投影",
      "evidence": [
        "contract_wage_policy.rs"
      ]
    },
    {
      "id": "S-FIN-002",
      "layer": "L2",
      "name": "设施升级以现金换长期能力",
      "domain": "D10",
      "status": "implemented",
      "object": "O-CLUB-06",
      "relation": "R-FIN-011",
      "state": "设施未达上限且现金足够",
      "event": "E-CLUB-009",
      "impact": "短期现金下降，长期训练/青训/医疗效果提高",
      "observability": "升级预览、财务交易、设施等级",
      "evidence": [
        "club.rs"
      ]
    },
    {
      "id": "S-FIN-003",
      "layer": "L2",
      "name": "赞助成绩条件产生奖金",
      "domain": "D10",
      "status": "implemented",
      "object": "O-FIN-05",
      "relation": "R-FIN-005",
      "state": "赛事结果达到合同条件",
      "event": "E-FIN-004",
      "impact": "增加现金并提高协议实际价值",
      "observability": "赞助详情和财务交易",
      "evidence": [
        "SponsorshipBonusCriterion"
      ]
    },
    {
      "id": "S-FIN-004",
      "layer": "L2",
      "name": "财务健康影响董事会支持",
      "domain": "D10",
      "status": "implemented",
      "object": "O-FIN-01",
      "relation": "R-FIN-007",
      "state": "现金/预算压力与历史支持状态已知",
      "event": "E-FIN-006",
      "impact": "决定额外资金是否批准及其规模",
      "observability": "财务健康、支持结果",
      "evidence": [
        "finances.rs"
      ]
    },
    {
      "id": "S-FIN-005",
      "layer": "L2",
      "name": "分期义务制造未来现金压力",
      "domain": "D10",
      "status": "proposed",
      "object": "O-FIN-09",
      "relation": "R-FIN-009",
      "state": "未来到期付款超过预计可用现金",
      "event": "E-FIN-008",
      "impact": "限制后续签约并可能触发违约/出售",
      "observability": "未来付款日历和现金预测",
      "evidence": [
        "设计提案"
      ]
    },
    {
      "id": "S-FIN-006",
      "layer": "L2",
      "name": "许可审查连接财务与参赛资格",
      "domain": "D14",
      "status": "external-rule",
      "object": "O-FIN-11",
      "relation": "R-CLUB-015",
      "state": "逾期债务、可持续指标或证据不满足规则",
      "event": "E-CLUB-012",
      "impact": "俱乐部失去目标赛事资格",
      "observability": "许可审查和整改项",
      "evidence": [
        "UEFA rules"
      ]
    },
    {
      "id": "S-GOV-001",
      "layer": "L2",
      "name": "目标偏离改变职位安全",
      "domain": "D04",
      "status": "implemented",
      "object": "O-CLUB-04",
      "relation": "R-CLUB-005",
      "state": "加权目标完成度低于容忍区间且近期走势差",
      "event": "E-CLUB-006",
      "impact": "提高警告阶段或触发解雇",
      "observability": "董事会目标与警告",
      "evidence": [
        "board_objectives/firing"
      ]
    },
    {
      "id": "S-GOV-002",
      "layer": "L2",
      "name": "经理声望改变求职机会",
      "domain": "D03",
      "status": "implemented",
      "object": "O-PER-01",
      "relation": "R-MKT-016",
      "state": "经理声望与目标俱乐部级别存在匹配差距",
      "event": "E-MKT-017",
      "impact": "改变工作申请接受概率",
      "observability": "经理档案与申请结果",
      "evidence": [
        "job_offers.rs"
      ]
    },
    {
      "id": "S-GOV-003",
      "layer": "L2",
      "name": "解雇产生岗位市场连锁",
      "domain": "D04",
      "status": "implemented",
      "object": "O-MKT-02",
      "relation": "R-CLUB-012",
      "state": "经理任职被终止",
      "event": "E-CLUB-003",
      "impact": "俱乐部出现空缺、经理进入市场、AI 招聘启动",
      "observability": "新闻、职位、经理档案",
      "evidence": [
        "firing/job offers/ai hiring"
      ]
    },
    {
      "id": "S-COMP-001",
      "layer": "L2",
      "name": "比赛结果确定积分榜变化",
      "domain": "D06",
      "status": "implemented",
      "object": "O-COMP-08",
      "relation": "R-MATCH-020",
      "state": "终场比分和赛事积分规则已确定",
      "event": "E-COMP-005",
      "impact": "改变排名、目标、资格和赛季叙事",
      "observability": "积分榜和轮次摘要",
      "evidence": [
        "standings update"
      ]
    },
    {
      "id": "S-COMP-002",
      "layer": "L2",
      "name": "排名规则确定资格名额",
      "domain": "D06",
      "status": "implemented",
      "object": "O-COMP-06",
      "relation": "R-COMP-011",
      "state": "最终排名满足名额规则",
      "event": "E-COMP-012",
      "impact": "球队进入下季或洲际赛事",
      "observability": "赛事资格和赛季总结",
      "evidence": [
        "BerthRule"
      ]
    },
    {
      "id": "S-COMP-003",
      "layer": "L2",
      "name": "降级改变俱乐部资源环境",
      "domain": "D06",
      "status": "implemented",
      "object": "O-COMP-02",
      "relation": "R-COMP-007",
      "state": "球队位于降级区且赛季结束",
      "event": "E-COMP-011",
      "impact": "改变下季赛事、声望、目标和经济条件",
      "observability": "赛季总结、新闻、预算",
      "evidence": [
        "promotion/end_of_season"
      ]
    },
    {
      "id": "S-COMP-004",
      "layer": "L2",
      "name": "冠军写入世界历史",
      "domain": "D13",
      "status": "implemented",
      "object": "O-HIS-01",
      "relation": "R-HIS-001",
      "state": "赛事冠军已确认",
      "event": "E-COMP-009",
      "impact": "增加俱乐部/经理声望、奖金和历史记录",
      "observability": "历史、奖项、新闻",
      "evidence": [
        "world_history/end_of_season"
      ]
    },
    {
      "id": "S-NAR-001",
      "layer": "L2",
      "name": "消息是领域事实的行动投影",
      "domain": "D11",
      "status": "implemented",
      "object": "O-NAR-01",
      "relation": "R-NAR-001",
      "state": "存在需要经理知晓或处理的领域事件",
      "event": "E-NAR-001",
      "impact": "让玩家获得信息并执行有权限的动作",
      "observability": "收件箱",
      "evidence": [
        "messages modules"
      ]
    },
    {
      "id": "S-NAR-002",
      "layer": "L2",
      "name": "新闻不得成为唯一事实源",
      "domain": "D11",
      "status": "partial",
      "object": "O-NAR-03",
      "relation": "R-NAR-003",
      "state": "文章引用已发生比赛/转会/伤病事实",
      "event": "E-NAR-003",
      "impact": "提供叙事而不改变原始事实",
      "observability": "新闻文章及上下文",
      "evidence": [
        "news builders + 设计因果引用"
      ]
    },
    {
      "id": "S-NAR-003",
      "layer": "L2",
      "name": "传闻提供不确定市场信息",
      "domain": "D11",
      "status": "implemented",
      "object": "O-NAR-04",
      "relation": "R-NAR-004",
      "state": "存在兴趣但交易尚未确认",
      "event": "E-NAR-004",
      "impact": "影响玩家关注和潜在竞争，但不改变球员归属",
      "observability": "转会新闻/传闻",
      "evidence": [
        "TransferRumour"
      ]
    },
    {
      "id": "S-NAT-001",
      "layer": "L2",
      "name": "国家队征召转移短期可用性",
      "domain": "D12",
      "status": "partial",
      "object": "O-NAT-02",
      "relation": "R-NAT-002",
      "state": "球员被征召且处于国际窗口",
      "event": "E-NAT-001",
      "impact": "俱乐部短期不可使用球员，疲劳和伤病可返回俱乐部",
      "observability": "国家队消息和赛程",
      "evidence": [
        "national_team.rs + 设计显式征召"
      ]
    },
    {
      "id": "S-HIS-001",
      "layer": "L2",
      "name": "历史表现影响当前声望",
      "domain": "D13",
      "status": "partial",
      "object": "O-HIS-02",
      "relation": "R-HIS-002",
      "state": "球队拥有连续赛季成绩和荣誉记录",
      "event": "E-WORLD-007",
      "impact": "影响目标期望、工作机会和商业价值",
      "observability": "俱乐部历史与声望",
      "evidence": [
        "reputation/history modules"
      ]
    }
  ],
  "causalRules": [
    {
      "id": "CR-MATCH-001",
      "layer": "RULE",
      "name": "后场推进条件概率",
      "domain": "D05",
      "status": "implemented",
      "formula": "P(进入中场)=clamp(base + 出球技术 + 接应结构 + 战术适配 - 对手压迫 - 疲劳 + seeded_noise)",
      "explanation": "同一阵型不会保证推进；参与球员、战术、对手和体能共同决定本次控球能否前进。",
      "actions": [
        "A-TAC-001",
        "A-TAC-002",
        "A-TAC-004",
        "A-TAC-005"
      ],
      "events": [
        "E-MATCH-004",
        "E-MATCH-003"
      ],
      "evidence": [
        "engine/resolution.rs",
        "zone_resolution.rs"
      ]
    },
    {
      "id": "CR-MATCH-002",
      "layer": "RULE",
      "name": "高压迫的收益与成本",
      "domain": "D05",
      "status": "implemented",
      "formula": "夺回增益=f(压迫强度,协同性,球员防守能力); 体能成本=g(强度,分钟,体能)",
      "explanation": "压迫只在具体夺回球权分支增加优势，同时把成本写入球员体能，不能成为无成本全局加成。",
      "actions": [
        "A-TAC-003",
        "A-TAC-008"
      ],
      "events": [
        "E-MATCH-003",
        "E-DEV-004"
      ],
      "evidence": [
        "PressingIntensity",
        "player wear"
      ]
    },
    {
      "id": "CR-MATCH-003",
      "layer": "RULE",
      "name": "射门结果解析",
      "domain": "D05",
      "status": "implemented",
      "formula": "P(进球)=sigmoid(射门者终结+机会质量+情境 - 门将扑救 - 防守压力)",
      "explanation": "先决定能否形成射门，再决定射门结果，避免直接从控球掷骰到进球。",
      "actions": [
        "A-TAC-002",
        "A-TAC-004"
      ],
      "events": [
        "E-MATCH-007",
        "E-MATCH-008"
      ],
      "evidence": [
        "engine shot resolution"
      ]
    },
    {
      "id": "CR-MATCH-004",
      "layer": "RULE",
      "name": "换人即时效果",
      "domain": "D05",
      "status": "implemented",
      "formula": "后续球队状态=旧场上状态-离场球员贡献+上场球员贡献+角色/熟悉度变化",
      "explanation": "换人只改变执行后的分钟，不回写此前事件；名额和阵容合法性必须满足。",
      "actions": [
        "A-TAC-007"
      ],
      "events": [
        "E-MATCH-012"
      ],
      "evidence": [
        "live_match/substitution.rs"
      ]
    },
    {
      "id": "CR-MATCH-005",
      "layer": "RULE",
      "name": "终场后统一提交",
      "domain": "D05",
      "status": "implemented",
      "formula": "世界差异=apply(冻结比赛报告, 赛程规则, 球员磨损规则, 消息/新闻规则)",
      "explanation": "隔离比赛引擎不直接修改领域世界，由桥接层在终场统一提交。",
      "actions": [
        "A-TAC-009"
      ],
      "events": [
        "E-MATCH-015",
        "E-MATCH-016"
      ],
      "evidence": [
        "ofm_core/turn/post_match.rs",
        "engine isolation"
      ]
    },
    {
      "id": "CR-DEV-001",
      "layer": "RULE",
      "name": "训练成长",
      "domain": "D07",
      "status": "implemented",
      "formula": "成长量=f(训练重点,强度,教练加成,年龄,潜力空间,体能,seeded_noise)",
      "explanation": "成长受潜力空间和恢复能力约束，训练越重并不总是越好。",
      "actions": [
        "A-TRN-001",
        "A-TRN-002",
        "A-TRN-004",
        "A-TRN-005"
      ],
      "events": [
        "E-DEV-001",
        "E-DEV-002"
      ],
      "evidence": [
        "training.rs"
      ]
    },
    {
      "id": "CR-DEV-002",
      "layer": "RULE",
      "name": "比赛磨损与伤病",
      "domain": "D07",
      "status": "implemented",
      "formula": "condition_loss=f(分钟,强度,球员体能); P(伤病)=base×疲劳修正×分钟修正×脆弱性",
      "explanation": "连续使用通过累积疲劳提高风险，伤病不是与比赛历史无关的弹窗。",
      "actions": [
        "A-TAC-005",
        "A-TAC-007",
        "A-TRN-006"
      ],
      "events": [
        "E-DEV-004",
        "E-MATCH-011",
        "E-DEV-006"
      ],
      "evidence": [
        "player_wear.rs"
      ]
    },
    {
      "id": "CR-DEV-003",
      "layer": "RULE",
      "name": "每日恢复",
      "domain": "D07",
      "status": "implemented",
      "formula": "恢复量=f(休息天数,设施,伤病状态,年龄)-当日训练负荷",
      "explanation": "训练、比赛和休息共享同一体能存量，不能各自无视其他系统。",
      "actions": [
        "A-TRN-003",
        "A-TRN-006"
      ],
      "events": [
        "E-DEV-005",
        "E-WORLD-003"
      ],
      "evidence": [
        "daily recovery/training"
      ]
    },
    {
      "id": "CR-DEV-004",
      "layer": "RULE",
      "name": "年龄与退役",
      "domain": "D03",
      "status": "implemented",
      "formula": "衰退概率/幅度=f(年龄,位置,能力,seed); 退役意愿=f(年龄,状态,职业阶段)",
      "explanation": "不同位置和球员在不同年龄进入衰退，退役后保留历史但退出可用市场。",
      "actions": [],
      "events": [
        "E-DEV-003",
        "E-DEV-013"
      ],
      "evidence": [
        "aging.rs"
      ]
    },
    {
      "id": "CR-DEV-005",
      "layer": "RULE",
      "name": "球员回应结果",
      "domain": "D07",
      "status": "implemented",
      "formula": "回应结果带=weighted_choice(回应选项,经理声望,球员性格/状态,关系记忆,seed)",
      "explanation": "同一句回应对不同球员可能产生不同结果，但所有权重与随机抽样必须可审计。",
      "actions": [
        "A-MSG-001"
      ],
      "events": [
        "E-DEV-009"
      ],
      "evidence": [
        "player_events/responses.rs"
      ]
    },
    {
      "id": "CR-DEV-006",
      "layer": "RULE",
      "name": "承诺结算",
      "domain": "D11",
      "status": "implemented",
      "formula": "若截止日条件满足→履行；否则→违背；影响按承诺类型和重要度进入士气核心",
      "explanation": "承诺不是文本装饰，而是带期限的关系义务。",
      "actions": [
        "A-MSG-001"
      ],
      "events": [
        "E-DEV-010",
        "E-DEV-011",
        "E-DEV-012"
      ],
      "evidence": [
        "PlayerPromise"
      ]
    },
    {
      "id": "CR-SCT-001",
      "layer": "RULE",
      "name": "考察进度与信息增益",
      "domain": "D08",
      "status": "implemented",
      "formula": "信息增益=f(球探能力,任务天数,目标难度,地区熟悉度); 已知属性单调扩展或更新",
      "explanation": "考察改变玩家知识而非球员真实能力；未观察部分保持不确定。",
      "actions": [
        "A-SCT-001",
        "A-SCT-002"
      ],
      "events": [
        "E-SCT-001",
        "E-SCT-003",
        "E-SCT-004"
      ],
      "evidence": [
        "scouting.rs"
      ]
    },
    {
      "id": "CR-SCT-002",
      "layer": "RULE",
      "name": "报告可靠度",
      "domain": "D08",
      "status": "proposed",
      "formula": "reliability=1-exp(-有效样本×球探判断/目标不确定性)×时效衰减",
      "explanation": "显示置信度和来源，避免报告把隐藏真值无成本复制给玩家。",
      "actions": [
        "A-SCT-001",
        "A-SCT-003"
      ],
      "events": [
        "E-SCT-002",
        "E-SCT-003"
      ],
      "evidence": [
        "设计提案"
      ]
    },
    {
      "id": "CR-SCT-003",
      "layer": "RULE",
      "name": "青训招募分布",
      "domain": "D08",
      "status": "implemented",
      "formula": "招募质量分布=f(地区人才环境,设施,员工能力,搜索目标,seed)",
      "explanation": "高投入提高分布而不是保证出现天才，目标会改变位置和特征构成。",
      "actions": [
        "A-SCT-005",
        "A-SCT-006",
        "A-FIN-005"
      ],
      "events": [
        "E-SCT-005"
      ],
      "evidence": [
        "scouting/generator"
      ]
    },
    {
      "id": "CR-CTR-001",
      "layer": "RULE",
      "name": "转会卖方决策",
      "domain": "D09",
      "status": "implemented",
      "formula": "接受阈值=f(球员估值,合同期,阵容重要度,替代成本,卖方财务,市场竞争)",
      "explanation": "卖方不是只按身价百分比决定，阵容安全和合同风险同样进入谈判。",
      "actions": [
        "A-CTR-001",
        "A-CTR-002",
        "A-CTR-003",
        "A-CTR-004"
      ],
      "events": [
        "E-MKT-001",
        "E-MKT-002",
        "E-MKT-003",
        "E-MKT-004"
      ],
      "evidence": [
        "transfers/mod.rs",
        "squad_safety.rs"
      ]
    },
    {
      "id": "CR-CTR-002",
      "layer": "RULE",
      "name": "转会执行守恒",
      "domain": "D09",
      "status": "implemented",
      "formula": "买方现金-=费用; 卖方现金+=费用; 球员归属=买方; 历史追加一次流动",
      "explanation": "归属、资金、报价状态和历史必须在同一执行边界提交。",
      "actions": [
        "A-CTR-005"
      ],
      "events": [
        "E-MKT-005"
      ],
      "evidence": [
        "transfers/execution.rs"
      ]
    },
    {
      "id": "CR-CTR-003",
      "layer": "RULE",
      "name": "租借发展价值",
      "domain": "D09",
      "status": "partial",
      "formula": "租借净价值=实际比赛分钟×环境质量+训练收益-关系/工资/召回成本",
      "explanation": "外租的目的不是自动成长；实际出场和环境必须决定结果。",
      "actions": [
        "A-CTR-006",
        "A-CTR-007",
        "A-CTR-008"
      ],
      "events": [
        "E-MKT-007",
        "E-MKT-008",
        "E-MKT-009"
      ],
      "evidence": [
        "loan reports + 设计显式承诺"
      ]
    },
    {
      "id": "CR-CTR-004",
      "layer": "RULE",
      "name": "续约接受与关系阻塞",
      "domain": "D09",
      "status": "implemented",
      "formula": "接受=f(工资相对期望,期限,角色,球队声望,关系); 侮辱性报价→情绪压力与冷却",
      "explanation": "连续低报价会恶化关系，玩家不能无成本穷举对方底价。",
      "actions": [
        "A-CTR-010",
        "A-CTR-011"
      ],
      "events": [
        "E-MKT-010",
        "E-MKT-011",
        "E-MKT-012"
      ],
      "evidence": [
        "contracts/renewals.rs",
        "helpers.rs"
      ]
    },
    {
      "id": "CR-CTR-005",
      "layer": "RULE",
      "name": "阵容退出安全门",
      "domain": "D09",
      "status": "implemented",
      "formula": "若退出后关键位置/人数低于安全阈值，则阻止或警告出售、租借、终止",
      "explanation": "市场动作必须先检查竞技可生存性，避免无意形成非法或不可比赛阵容。",
      "actions": [
        "A-CTR-005",
        "A-CTR-007",
        "A-CTR-013"
      ],
      "events": [
        "E-MKT-005",
        "E-MKT-007",
        "E-MKT-014"
      ],
      "evidence": [
        "squad_safety.rs"
      ]
    },
    {
      "id": "CR-CTR-006",
      "layer": "RULE",
      "name": "赛事注册门",
      "domain": "D14",
      "status": "proposed",
      "formula": "eligible=有效劳动合同∧窗口开放∧名单名额∧本土/年龄/赛事规则满足∧无禁赛",
      "explanation": "把合同、球队归属和赛事参赛资格分开，支持真实名单管理。",
      "actions": [
        "A-CTR-014"
      ],
      "events": [
        "E-WORLD-004",
        "E-WORLD-005"
      ],
      "evidence": [
        "设计提案 + 外部赛事规则"
      ]
    },
    {
      "id": "CR-FIN-001",
      "layer": "RULE",
      "name": "工资政策门",
      "domain": "D10",
      "status": "implemented",
      "formula": "允许签约⇔拟议工资账单≤工资预算×容忍系数 且财务健康未触发硬限制",
      "explanation": "所有自由签约和续约使用同一财务投影，避免不同入口绕过预算。",
      "actions": [
        "A-CTR-009",
        "A-CTR-010",
        "A-FIN-006"
      ],
      "events": [
        "E-MKT-011",
        "E-MKT-015"
      ],
      "evidence": [
        "contract_wage_policy.rs"
      ]
    },
    {
      "id": "CR-FIN-002",
      "layer": "RULE",
      "name": "周期财务结算",
      "domain": "D10",
      "status": "implemented",
      "formula": "期末余额=期初余额+收入交易-支出交易；按周触发工资和经营成本",
      "explanation": "当前实现是余额与交易流水；文档不把它误称为双重记账。",
      "actions": [
        "A-TIME-001"
      ],
      "events": [
        "E-FIN-001",
        "E-FIN-003",
        "E-WORLD-003"
      ],
      "evidence": [
        "finances.rs"
      ]
    },
    {
      "id": "CR-FIN-003",
      "layer": "RULE",
      "name": "赞助现金流",
      "domain": "D10",
      "status": "implemented",
      "formula": "赞助收入=基础付款+Σ已满足且未支付的奖金条件",
      "explanation": "商业结果连接赞助协议和竞技事件，不能只在赛季随机加钱。",
      "actions": [
        "A-FIN-003"
      ],
      "events": [
        "E-FIN-002",
        "E-FIN-003",
        "E-FIN-004"
      ],
      "evidence": [
        "Sponsorship"
      ]
    },
    {
      "id": "CR-FIN-004",
      "layer": "RULE",
      "name": "设施投资规则",
      "domain": "D10",
      "status": "implemented",
      "formula": "若现金≥升级成本且等级<上限，则现金-=成本、等级+=1；收益在后续训练/青训规则体现",
      "explanation": "升级不直接发放一次性能力点，而是改变未来过程效率。",
      "actions": [
        "A-FIN-005"
      ],
      "events": [
        "E-CLUB-009"
      ],
      "evidence": [
        "club.rs"
      ]
    },
    {
      "id": "CR-FIN-005",
      "layer": "RULE",
      "name": "财务压力到董事会支持",
      "domain": "D10",
      "status": "implemented",
      "formula": "支持概率/金额=f(财务健康,俱乐部声望,近期支持,经理关系,需求缺口,seed)",
      "explanation": "董事会支持是带条件的治理选择，不是无限提款。",
      "actions": [
        "A-FIN-002"
      ],
      "events": [
        "E-FIN-006",
        "E-FIN-007"
      ],
      "evidence": [
        "finances.rs"
      ]
    },
    {
      "id": "CR-GOV-001",
      "layer": "RULE",
      "name": "董事会目标评价",
      "domain": "D04",
      "status": "implemented",
      "formula": "评价=Σ目标完成度×权重 + 近期走势修正 + 财务纪律修正",
      "explanation": "不同目标共同决定信任，单场失利通常不应直接等于解雇。",
      "actions": [
        "A-GOV-001"
      ],
      "events": [
        "E-CLUB-005",
        "E-CLUB-006"
      ],
      "evidence": [
        "board_objectives.rs"
      ]
    },
    {
      "id": "CR-GOV-002",
      "layer": "RULE",
      "name": "经理解雇门",
      "domain": "D04",
      "status": "implemented",
      "formula": "若目标/结果信号连续跌破阈值→警告阶段升级；最终阶段仍未恢复→解雇",
      "explanation": "使用阶段状态提供可恢复路径和提前信号。",
      "actions": [
        "A-TAC-001",
        "A-CTR-005",
        "A-GOV-005"
      ],
      "events": [
        "E-CLUB-002",
        "E-CLUB-003"
      ],
      "evidence": [
        "firing.rs"
      ]
    },
    {
      "id": "CR-GOV-003",
      "layer": "RULE",
      "name": "工作申请匹配",
      "domain": "D09",
      "status": "implemented",
      "formula": "接受=f(经理声望,职业成绩,俱乐部级别,竞争候选人,职位紧迫度,seed)",
      "explanation": "高声望增加机会但不保证接受，职位市场和对手候选共同影响。",
      "actions": [
        "A-GOV-002",
        "A-GOV-003",
        "A-GOV-004"
      ],
      "events": [
        "E-MKT-016",
        "E-MKT-017",
        "E-MKT-018"
      ],
      "evidence": [
        "job_offers.rs"
      ]
    },
    {
      "id": "CR-COMP-001",
      "layer": "RULE",
      "name": "积分榜更新守恒",
      "domain": "D06",
      "status": "implemented",
      "formula": "完成一场比赛后双方场次各+1，胜平负互补，进失球互为镜像，积分按规则增加",
      "explanation": "积分榜由比赛结果确定性推导，任何不守恒都应阻止提交。",
      "actions": [],
      "events": [
        "E-COMP-005",
        "E-MATCH-016"
      ],
      "evidence": [
        "league standings"
      ]
    },
    {
      "id": "CR-COMP-002",
      "layer": "RULE",
      "name": "升降级与资格分配",
      "domain": "D06",
      "status": "implemented",
      "formula": "赛季最终排名→按 BerthRule/升降级规则映射到下季赛事",
      "explanation": "资格名额是一等关系，连接不同赛事和赛季。",
      "actions": [],
      "events": [
        "E-COMP-010",
        "E-COMP-011",
        "E-COMP-012"
      ],
      "evidence": [
        "promotion.rs",
        "BerthRule"
      ]
    },
    {
      "id": "CR-COMP-003",
      "layer": "RULE",
      "name": "赛事阶段推进",
      "domain": "D06",
      "status": "implemented",
      "formula": "当阶段所有必需赛程完成→按排名/对阵规则选择晋级者并生成下一阶段",
      "explanation": "阶段完成依赖赛程事实，不能由日历直接跳过未完成比赛。",
      "actions": [],
      "events": [
        "E-COMP-006",
        "E-COMP-007",
        "E-COMP-008"
      ],
      "evidence": [
        "group_stage.rs"
      ]
    },
    {
      "id": "CR-WORLD-001",
      "layer": "RULE",
      "name": "日处理阶段顺序",
      "domain": "D15",
      "status": "implemented",
      "formula": "租借→比赛/训练→休眠赛事→国家队→合同→财务→目标→球员事件→考察/市场→新闻→解雇/职位→时钟",
      "explanation": "阶段顺序是世界语义的一部分；同日系统不能依赖无意的容器遍历顺序。",
      "actions": [
        "A-TIME-001"
      ],
      "events": [
        "E-WORLD-002",
        "E-WORLD-003"
      ],
      "evidence": [
        "turn/mod.rs:process_day"
      ]
    },
    {
      "id": "CR-WORLD-002",
      "layer": "RULE",
      "name": "活跃与休眠赛事保真",
      "domain": "D15",
      "status": "implemented",
      "formula": "激活范围→详细模拟；范围外→休眠推进，但赛果、排名和资格总量保持一致",
      "explanation": "性能分层不能凭空产生或丢失赛事结果，升级为详细层时保留历史。",
      "actions": [
        "A-TIME-002"
      ],
      "events": [
        "E-WORLD-010",
        "E-COMP-005"
      ],
      "evidence": [
        "turn/dormant.rs"
      ]
    },
    {
      "id": "CR-WORLD-003",
      "layer": "RULE",
      "name": "确定性随机派生",
      "domain": "D15",
      "status": "partial",
      "formula": "subseed=Hash(world_seed, subsystem, date/event, entity, purpose)",
      "explanation": "查询、日志或无关对象顺序变化不应改变比赛、转会或青训结果；当前需进一步统一。",
      "actions": [
        "A-TIME-001"
      ],
      "events": [
        "E-WORLD-001",
        "E-WORLD-002"
      ],
      "evidence": [
        "seeded simulation paths + 设计统一随机流"
      ]
    },
    {
      "id": "CR-NAT-001",
      "layer": "RULE",
      "name": "国家队征召与俱乐部状态传播",
      "domain": "D12",
      "status": "partial",
      "formula": "征召期间球员进入国家队可用集合；比赛分钟/伤病在释放时回写俱乐部世界",
      "explanation": "同一球员不能被复制为两个无关状态，国际比赛负荷要回到俱乐部。",
      "actions": [
        "A-TIME-001"
      ],
      "events": [
        "E-NAT-001",
        "E-NAT-002",
        "E-MATCH-016"
      ],
      "evidence": [
        "national_team.rs + 设计显式征召关系"
      ]
    },
    {
      "id": "CR-NAR-001",
      "layer": "RULE",
      "name": "叙事引用事实",
      "domain": "D11",
      "status": "partial",
      "formula": "文章/消息=render(template_key, fact_refs, locale, visibility); 不允许反向改写原始事实",
      "explanation": "收件箱和新闻是事实投影；长期目标是每条叙事都保存因果和对象引用。",
      "actions": [
        "A-MSG-001",
        "A-MSG-002"
      ],
      "events": [
        "E-NAR-001",
        "E-NAR-003"
      ],
      "evidence": [
        "message/news builders + 设计因果引用"
      ]
    },
    {
      "id": "CR-HIS-001",
      "layer": "RULE",
      "name": "赛季历史归档",
      "domain": "D13",
      "status": "implemented",
      "formula": "赛季结束→冻结冠军、球队记录、球员/经理奖项、升降级和国家记录的不可变条目",
      "explanation": "当前状态可以继续变化，但已结束赛季的历史事实只允许显式更正。",
      "actions": [
        "A-TIME-002"
      ],
      "events": [
        "E-WORLD-007",
        "E-COMP-009",
        "E-COMP-013"
      ],
      "evidence": [
        "world_history/end_of_season"
      ]
    }
  ]
};
