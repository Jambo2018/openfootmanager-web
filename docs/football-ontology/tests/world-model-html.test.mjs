import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const currentDir = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(currentDir, "..");
const read = (relativePath) => fs.readFileSync(path.join(rootDir, relativePath), "utf8");

const index = read("index.html");
const app = read("assets/app.js");
const styles = read("assets/styles.css");

const narrativePages = [
  ["项目全景与建模目标", "pages/overview.html", "overview"],
  ["足球经理世界模型分层", "pages/layers.html", "layers"],
  ["L1 Ontology Map", "pages/l1-map.html", "journeys"],
  ["L1 数据结构", "pages/l1-data.html", "l1data"],
  ["蒙特卡洛路径模拟", "pages/simulator.html", "simulator"],
  ["L2 产出方法论", "pages/l2-method.html", "l2method"],
  ["L1 分岔与 L2 因素", "pages/l2-factors.html", "l2factors"],
  ["按对象汇总关系", "pages/l2-objects.html", "l2objects"],
  ["Signal 产出方法", "pages/l2-signals.html", "l2signals"],
  ["L3 经理动作层", "pages/l3-actions.html", "l3actions"],
  ["世界反馈闭环", "pages/world-loop.html", "worldloop"],
];

for (const [label, relativePath, pageType] of narrativePages) {
  assert.ok(index.includes(label), `主导航缺少叙事页面：${label}`);
  assert.ok(index.includes(relativePath), `主导航没有指向：${relativePath}`);
  const page = read(relativePath);
  assert.ok(page.includes(`data-page="${pageType}"`), `${relativePath} 的 data-page 不正确`);
}

for (const legacyPage of ["pages/catalog.html", "pages/l2-map.html"]) {
  assert.ok(!fs.existsSync(path.join(rootDir, legacyPage)), `不应继续交付旧式目录页面：${legacyPage}`);
}

for (const forbidden of ["源码覆盖矩阵", "机器可读 ontology.json", "落地证据", "EVIDENCE", "实现状态"]) {
  assert.ok(!index.includes(forbidden), `主 HTML 不应出现技术落地内容：${forbidden}`);
  assert.ok(!app.includes(forbidden), `叙事渲染代码不应出现技术落地内容：${forbidden}`);
}

assert.equal(index.match(/y=f\(x\)/g)?.length, 1, "y=f(x) 应只在 L2 方法论导航中点题，不应成为所有章节的标题");

for (const required of [
  "全链路 Map",
  "单条旅程",
  "renderFullJourneyMap",
  "ontology-map-viewport",
  "ontology-map-scene",
  "map-zoom-out",
  "map-zoom-in",
  "map-zoom-100",
  "map-fit",
  "map-expand-all",
  "map-collapse-all",
  "FORWARD TRACE · 从全局出发",
  "jumpToReferencedNode",
  "collapseFullMapToJourneyLevel",
  "data-depth",
  "--branch-drop",
]) {
  assert.ok(app.includes(required), `L1 Ontology 全链路 Map 缺少：${required}`);
}

assert.ok(index.includes("world-page-shell"), "主页面应保留单一内容容器");
assert.match(styles, /\.world-page-shell\s*\{[^}]*overflow:\s*hidden/s, "外层页面容器不应再形成额外纵向滚动轴");
for (const required of [
  "--map-control-height: 32px",
  "--map-tree-step: 10px",
  "overflow-x: auto",
  "overflow-y: hidden",
  "--branch-drop",
  ".ontology-tree li.collapsed > ul",
]) {
  assert.ok(styles.includes(required), `L1 Ontology 紧凑渐进布局缺少样式：${required}`);
}
assert.ok(index.includes("dense-map-mode"), "L1 Ontology 页面应启用紧凑外层布局");
assert.ok(styles.includes('.content-page[data-page="journeys"] .page-stage'), "L1 Ontology 正文应有独立的紧凑版式");

for (const required of [
  "核心关系：如何理解 y=f(x)",
  "先把结果改写成条件概率",
  "再构造有结构的联合状态",
  "最后描述状态如何共同作用",
  "从一个 L1 分岔沉淀方法的六个步骤",
  "需要沉淀的四类可复用资产",
  "方法论可以向哪里拓展",
  "y<sub>t</sub> = P(E<sub>t+Δ</sub>=1 | x<sub>t</sub>) = f<sub>θ</sub>(x<sub>t</sub>)",
]) {
  assert.ok(app.includes(required), `L2 产出方法论缺少：${required}`);
}

for (const required of [
  "教学型蒙特卡洛模型",
  "不是当前 Rust 比赛引擎",
  "相同种子和相同输入必得相同结果",
  "独立控球样本",
  "敏感性分析",
  "95% 置信区间",
  '["population", "独立控球样本"',
  '["seed", "随机种子"',
  '["technical", "本队技术能力"',
  '["press", "对手压迫强度"',
  '["fatigue", "本队疲劳"',
  '["cohesion", "角色与战术默契"',
  '["retryBudget", "回退预算"',
  "sim-outcome-bags",
  "sim-sensitivity",
  "sim-probability-tree",
]) {
  assert.ok(app.includes(required), `蒙特卡洛模拟器缺少：${required}`);
}

for (const required of [
  "factorKeywordMap",
  "rankFactorDomainsForEdge",
  "该组合由当前分岔的语义线索筛选",
  "actionTargetLabel",
]) {
  assert.ok(app.includes(required), `L1 分岔到 L2 因素的逐边推导缺少：${required}`);
}

for (const renderer of [
  "renderOverview",
  "renderLayers",
  "renderJourneys",
  "renderL1Data",
  "renderSimulator",
  "renderL2Method",
  "renderL2Factors",
  "renderL2Objects",
  "renderL2Signals",
  "renderL3Actions",
  "renderWorldLoop",
]) {
  assert.ok(app.includes(`const ${renderer}`), `缺少页面渲染器：${renderer}`);
}

console.log(JSON.stringify({ ok: true, narrativePages: narrativePages.length }, null, 2));
