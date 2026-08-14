import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const currentDir = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(currentDir, "..");
const ontologyPath = path.join(rootDir, "ontology.json");

assert.ok(fs.existsSync(ontologyPath), "ontology.json 必须存在");

const ontology = JSON.parse(fs.readFileSync(ontologyPath, "utf8"));
const minimumCounts = {
  journeys: 8,
  objects: 60,
  relations: 80,
  events: 60,
  actions: 50,
  signals: 45,
  statements: 35,
  causalRules: 30,
};

assert.equal(ontology.meta?.schemaVersion, 1, "schemaVersion 必须为 1");
assert.ok(Array.isArray(ontology.domains) && ontology.domains.length >= 12, "至少 12 个对象域");

for (const [collection, minimum] of Object.entries(minimumCounts)) {
  assert.ok(Array.isArray(ontology[collection]), `${collection} 必须是数组`);
  assert.ok(
    ontology[collection].length >= minimum,
    `${collection} 至少 ${minimum} 项，实际 ${ontology[collection].length}`,
  );
}

const allowedStatuses = new Set(["implemented", "partial", "proposed", "external-rule"]);
const allowedLayers = new Set(["L0", "L1", "L2", "L3", "SIGNAL", "RULE"]);
const domainIds = new Set(ontology.domains.map((item) => item.id));

for (const collection of Object.keys(minimumCounts)) {
  const ids = new Set();
  for (const item of ontology[collection]) {
    assert.ok(typeof item.id === "string" && item.id.length >= 4, `${collection} 项缺少稳定 id`);
    assert.ok(!ids.has(item.id), `${collection} 出现重复 id: ${item.id}`);
    ids.add(item.id);
    assert.ok(typeof item.name === "string" && item.name.trim(), `${item.id} 缺少中文名称`);
    assert.ok(allowedLayers.has(item.layer), `${item.id} 的 layer 非法: ${item.layer}`);
    assert.ok(allowedStatuses.has(item.status), `${item.id} 的 status 非法: ${item.status}`);
    assert.ok(domainIds.has(item.domain), `${item.id} 引用了不存在的对象域: ${item.domain}`);
    assert.ok(Array.isArray(item.evidence) && item.evidence.length > 0, `${item.id} 缺少证据或设计标记`);
  }
}

const objectIds = new Set(ontology.objects.map((item) => item.id));
const relationIds = new Set(ontology.relations.map((item) => item.id));
const eventIds = new Set(ontology.events.map((item) => item.id));
const actionIds = new Set(ontology.actions.map((item) => item.id));

for (const relation of ontology.relations) {
  assert.ok(objectIds.has(relation.source), `${relation.id} source 不存在: ${relation.source}`);
  assert.ok(objectIds.has(relation.target), `${relation.id} target 不存在: ${relation.target}`);
  assert.ok(relation.cardinality, `${relation.id} 缺少基数`);
  assert.ok(Array.isArray(relation.lifecycle) && relation.lifecycle.length >= 2, `${relation.id} 缺少关系生命周期`);
}

for (const statement of ontology.statements) {
  assert.ok(objectIds.has(statement.object), `${statement.id} object 不存在`);
  assert.ok(relationIds.has(statement.relation), `${statement.id} relation 不存在`);
  assert.ok(eventIds.has(statement.event), `${statement.id} event 不存在`);
  assert.ok(statement.state && statement.impact, `${statement.id} 必须包含状态和影响`);
}

const allowedSignalClasses = new Set(["Coverage", "Intensity", "Time", "Conversion", "Outcome"]);
for (const signal of ontology.signals) {
  assert.ok(allowedSignalClasses.has(signal.class), `${signal.id} 的信号类别非法: ${signal.class}`);
  assert.ok(["direct", "proxy"].includes(signal.directProxy), `${signal.id} 必须标明 direct/proxy`);
  assert.ok(signal.formula && signal.grain && signal.window, `${signal.id} 缺少公式、粒度或窗口`);
}

for (const rule of ontology.causalRules) {
  for (const actionId of rule.actions ?? []) {
    assert.ok(actionIds.has(actionId), `${rule.id} 引用了不存在的动作 ${actionId}`);
  }
  for (const eventId of rule.events ?? []) {
    assert.ok(eventIds.has(eventId), `${rule.id} 引用了不存在的事件 ${eventId}`);
  }
  assert.ok(rule.formula && rule.explanation, `${rule.id} 缺少公式或解释`);
}

for (const journey of ontology.journeys) {
  assert.ok(Array.isArray(journey.nodes) && journey.nodes.length >= 6, `${journey.id} 节点不足`);
  assert.ok(Array.isArray(journey.edges) && journey.edges.length >= 5, `${journey.id} 边不足`);
  const nodeIds = new Set(journey.nodes.map((node) => node.id));
  for (const edge of journey.edges) {
    assert.ok(nodeIds.has(edge.from), `${journey.id} 边起点不存在: ${edge.from}`);
    assert.ok(nodeIds.has(edge.to), `${journey.id} 边终点不存在: ${edge.to}`);
  }
  assert.ok(journey.nodes.some((node) => node.outcome === "WIN"), `${journey.id} 缺少 WIN`);
  assert.ok(journey.nodes.some((node) => node.outcome === "RETRY"), `${journey.id} 缺少 RETRY`);
  assert.ok(journey.nodes.some((node) => node.outcome === "LOST"), `${journey.id} 缺少 LOST`);
}

const requiredArtifacts = [
  "index.html",
  "assets/styles.css",
  "assets/favicon.svg",
  "assets/data.js",
  "assets/app.js",
  "pages/overview.html",
  "pages/layers.html",
  "pages/l1-map.html",
  "pages/l1-data.html",
  "pages/l2-method.html",
  "pages/l2-factors.html",
  "pages/l2-objects.html",
  "pages/l2-signals.html",
  "pages/l3-actions.html",
  "pages/world-loop.html",
  "pages/simulator.html",
  "catalog/01-L1-JOURNEYS.md",
  "catalog/02-L2-OBJECTS.md",
  "catalog/03-L2-RELATIONS.md",
  "catalog/04-STATES-EVENTS.md",
  "catalog/05-L3-ACTIONS.md",
  "catalog/06-SIGNALS-AND-RULES.md",
  "catalog/07-IMPLEMENTATION-COVERAGE.md",
];

for (const relativePath of requiredArtifacts) {
  assert.ok(fs.existsSync(path.join(rootDir, relativePath)), `缺少交付物: ${relativePath}`);
}

const expectedBrowserData = `window.FOOTBALL_ONTOLOGY = ${JSON.stringify(ontology, null, 2)};\n`;
assert.equal(
  fs.readFileSync(path.join(rootDir, "assets/data.js"), "utf8"),
  expectedBrowserData,
  "assets/data.js 与 ontology.json 不一致，请先运行 node tools/build.mjs",
);

for (const relativePath of requiredArtifacts.filter((item) => item.startsWith("catalog/"))) {
  const content = fs.readFileSync(path.join(rootDir, relativePath), "utf8");
  assert.ok(content.includes("[ontology.json](../ontology.json)"), `${relativePath} 不是由单一事实源生成`);
  assert.ok(content.length > 1000, `${relativePath} 内容异常偏短`);
}

console.log(
  JSON.stringify(
    {
      ok: true,
      domains: ontology.domains.length,
      ...Object.fromEntries(Object.keys(minimumCounts).map((key) => [key, ontology[key].length])),
    },
    null,
    2,
  ),
);
