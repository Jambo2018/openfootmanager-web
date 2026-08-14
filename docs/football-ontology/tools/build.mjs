import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const toolDir = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(toolDir, "..");
const ontology = JSON.parse(fs.readFileSync(path.join(rootDir, "ontology.json"), "utf8"));
const catalogDir = path.join(rootDir, "catalog");
fs.mkdirSync(catalogDir, { recursive: true });

const cell = (value) => {
  const normalized = Array.isArray(value) ? value.join("；") : String(value ?? "");
  return normalized.replaceAll("|", "\\|").replaceAll("\n", " ");
};
const header = (title, description) => `# ${title}\n\n${description}\n\n> 生成源：[ontology.json](../ontology.json)。请修改机器可读源后运行 \`node tools/build.mjs\`，不要手工改生成目录。\n\n`;
const write = (name, content) => fs.writeFileSync(path.join(catalogDir, name), content);

fs.writeFileSync(
  path.join(rootDir, "assets/data.js"),
  `window.FOOTBALL_ONTOLOGY = ${JSON.stringify(ontology, null, 2)};\n`,
);

let journeys = header("L1 可观察旅程目录", "八条旅程将足球经理世界的并行反馈拆成可正向运行、可反向追因的路径。");
for (const journey of ontology.journeys) {
  journeys += `## ${journey.id} · ${journey.name}\n\n${journey.description}\n\n- 状态：${journey.status}\n- 根节点：${journey.root}\n- 证据：${journey.evidence.join("；")}\n\n`;
  journeys += "| 节点 | 名称 | 终局 |\n|---|---|---|\n";
  journeys += journey.nodes.map((node) => `| ${cell(node.id)} | ${cell(node.name)} | ${cell(node.outcome ?? "—")} |`).join("\n");
  journeys += "\n\n| 起点 | 条件 | 终点 |\n|---|---|---|\n";
  journeys += journey.edges.map((edge) => `| ${cell(edge.from)} | ${cell(edge.condition)} | ${cell(edge.to)} |`).join("\n");
  journeys += "\n\n";
}
write("01-L1-JOURNEYS.md", journeys);

let objects = header("L2 对象目录", "对象具有稳定身份；状态可随时间变化；每个对象都标注实现状态和证据。");
objects += "| 编码 | 对象域 | 对象 | 定义 | 关键状态 | 实现状态 | 证据 |\n|---|---|---|---|---|---|---|\n";
objects += ontology.objects.map((item) => `| ${cell(item.id)} | ${cell(item.domain)} | ${cell(item.name)} | ${cell(item.definition)} | ${cell(item.keyStates)} | ${cell(item.status)} | ${cell(item.evidence)} |`).join("\n");
objects += "\n";
write("02-L2-OBJECTS.md", objects);

let relations = header("L2 关系目录", "关系拥有方向、基数、实现状态和生命周期；不能退化为两个对象编号之间的一条无状态连线。");
relations += "| 编码 | 对象域 | 关系 | 起点 | 终点 | 基数 | 生命周期 | 实现状态 | 证据 |\n|---|---|---|---|---|---|---|---|---|\n";
relations += ontology.relations.map((item) => `| ${cell(item.id)} | ${cell(item.domain)} | ${cell(item.name)} | ${cell(item.source)} | ${cell(item.target)} | ${cell(item.cardinality)} | ${cell(item.lifecycle)} | ${cell(item.status)} | ${cell(item.evidence)} |`).join("\n");
relations += "\n";
write("03-L2-RELATIONS.md", relations);

let stateEvents = header("L2 状态、事件与本体语句", "事件在时间点改变状态；语句把对象、关系、状态、事件和对 L1 的影响连接起来。");
stateEvents += "## 事件目录\n\n| 编码 | 对象域 | 事件 | 状态变化 | 实现状态 | 证据 |\n|---|---|---|---|---|---|\n";
stateEvents += ontology.events.map((item) => `| ${cell(item.id)} | ${cell(item.domain)} | ${cell(item.name)} | ${cell(item.changes)} | ${cell(item.status)} | ${cell(item.evidence)} |`).join("\n");
stateEvents += "\n\n## 本体语句\n\n| 编码 | 对象 | 关系 | 状态 | 事件 | 影响 | 可观察入口 | 状态 |\n|---|---|---|---|---|---|---|---|\n";
stateEvents += ontology.statements.map((item) => `| ${cell(item.id)} | ${cell(item.object)} | ${cell(item.relation)} | ${cell(item.state)} | ${cell(item.event)} | ${cell(item.impact)} | ${cell(item.observability)} | ${cell(item.status)} |`).join("\n");
stateEvents += "\n";
write("04-STATES-EVENTS.md", stateEvents);

let actions = header("L3 可执行动作目录", "动作表达有权限的干预，必须写清执行者、目标、前置条件、成本和效果。");
actions += "| 编码 | 对象域 | 动作 | 执行者 | 目标 | 前置条件 | 成本 | 效果 | 实现状态 | 证据 |\n|---|---|---|---|---|---|---|---|---|---|\n";
actions += ontology.actions.map((item) => `| ${cell(item.id)} | ${cell(item.domain)} | ${cell(item.name)} | ${cell(item.actor)} | ${cell(item.targets)} | ${cell(item.preconditions)} | ${cell(item.costs)} | ${cell(item.effects)} | ${cell(item.status)} | ${cell(item.evidence)} |`).join("\n");
actions += "\n";
write("05-L3-ACTIONS.md", actions);

let signals = header("信号与因果规则目录", "信号负责观测，规则负责传播；预测和替代指标不能伪装成直接事实。");
signals += "## 信号目录\n\n| 编码 | 类别 | 信号 | 公式 | 基础粒度 | 窗口 | 分子 | 分母 | 聚合维度 | 直接/替代 | 状态 |\n|---|---|---|---|---|---|---|---|---|---|---|\n";
signals += ontology.signals.map((item) => `| ${cell(item.id)} | ${cell(item.class)} | ${cell(item.name)} | ${cell(item.formula)} | ${cell(item.grain)} | ${cell(item.window)} | ${cell(item.numerator)} | ${cell(item.denominator)} | ${cell(item.aggregation)} | ${cell(item.directProxy)} | ${cell(item.status)} |`).join("\n");
signals += "\n\n## 因果规则\n\n| 编码 | 对象域 | 规则 | 公式 | 解释 | 动作 | 事件 | 状态 | 证据 |\n|---|---|---|---|---|---|---|---|---|\n";
signals += ontology.causalRules.map((item) => `| ${cell(item.id)} | ${cell(item.domain)} | ${cell(item.name)} | ${cell(item.formula)} | ${cell(item.explanation)} | ${cell(item.actions)} | ${cell(item.events)} | ${cell(item.status)} | ${cell(item.evidence)} |`).join("\n");
signals += "\n";
write("06-SIGNALS-AND-RULES.md", signals);

const collections = [
  ["对象", ontology.objects],
  ["关系", ontology.relations],
  ["事件", ontology.events],
  ["动作", ontology.actions],
  ["信号", ontology.signals],
  ["语句", ontology.statements],
  ["规则", ontology.causalRules],
];
const statusCount = (items, status) => items.filter((item) => item.status === status).length;
let coverage = header("实现覆盖矩阵", "此处统计本体目录项，不是代码百分比。完整内容必须同时保留现有、部分、提案与外部规则边界。");
coverage += "| 对象域 | 类型 | 总数 | 现有 | 部分 | 提案 | 外部规则 |\n|---|---|---:|---:|---:|---:|---:|\n";
for (const domain of ontology.domains) {
  for (const [label, items] of collections) {
    const scoped = items.filter((item) => item.domain === domain.id);
    coverage += `| ${cell(`${domain.id} · ${domain.name}`)} | ${label} | ${scoped.length} | ${statusCount(scoped, "implemented")} | ${statusCount(scoped, "partial")} | ${statusCount(scoped, "proposed")} | ${statusCount(scoped, "external-rule")} |\n`;
  }
}
write("07-IMPLEMENTATION-COVERAGE.md", coverage);

console.log(JSON.stringify({
  generated: ["assets/data.js", ...fs.readdirSync(catalogDir).map((name) => `catalog/${name}`)],
  counts: Object.fromEntries(["journeys", "objects", "relations", "events", "actions", "signals", "statements", "causalRules"].map((key) => [key, ontology[key].length])),
}, null, 2));

