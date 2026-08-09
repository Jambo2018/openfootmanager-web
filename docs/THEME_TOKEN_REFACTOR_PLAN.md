# OpenFoot Manager 前端主题技术债重构与主题配置架构预留计划

**制定日期：** 2026-08-07
**目标：** 清偿前端主题相关技术债（语义色板缺失、主题状态双轨、hex 字面量失控），并把主题系统改造成「配置驱动」架构，为后续新主题落地预留标准接入点。
**计划性质：** 实施计划。本计划**只做重构与架构预留，不交付新主题**；新主题（配色/字体方向未定）作为后续独立项目，接入点由本计划的阶段 4 定义。
**前置阅读：** 2026-08-07 前端 UI 评测报告（结论：换配色几乎免费，真正的成本在灰色/红黄色未 token 化和主题状态双轨两笔债）。

---

## 1. 背景与问题清单

| # | 问题 | 规模 | 位置 |
|---|------|------|------|
| P1 | 中性色无 token：`gray-*` 实际承担 surface/text/border 语义但未定义 | ~4800 处类引用（`text-gray-400` 978、`text-gray-500` 842 等） | 全部 `src/**/*.tsx` |
| P2 | 危险/警告色无 token：`red-*`/`amber-*` 直用 Tailwind 调色板，而 `Badge`/`ProgressBar` 原语里却已有 `danger` variant —— 原语层抽象了，颜色层没有 | `red-*` ~225、`amber-*` ~57 | 全部 `src/**/*.tsx` |
| P3 | 暗色灰字对比度靠全局类覆盖 hack 修复（`.dark .text-gray-500 { color: #8d99ae }`），是 P1 的症状而非独立问题 | 3 段覆盖 + 高对比度 3 段 | `src/App.css:121-140` |
| P4 | 生产代码 hex 字面量违反 "never hex literals" 规则 | 127 处（扣除 `@theme` 定义 33 处后约 94 处，其中 `chartTheme.ts` 20 处为 Recharts 内联色） | 以 `chartTheme.ts`、`match/*`、`PlayerRatingTrendChart.tsx` 为主 |
| P5 | 主题状态双轨：`ThemeContext`（`ofm-theme`，仅 light/dark）与 `settingsStore`（`ofm-settings`，含 system）靠 `Settings.tsx:83-91` 手动同步，初始加载可 desync | 2 套持久化 key | `src/context/ThemeContext.tsx`、`src/store/settingsStore.ts` |
| P6 | `green-*` 与 `success-*` 并存（~55 处），且部分 green 是「球场草皮」数据色而非语义成功色 | ~55 处 | 散见，需人工甄别 |
| P7 | OVR 评分颜色两套阈值并存（75/55 vs 80/60） | 2 处实现 | `TacticsTab.helpers.ts:445`、`TacticsPlayerList.tsx:132-138` |

**不在本计划范围（明确排除）：**

- 新主题的色板/字体设计（方向未定，后续项目）。
- 设置页的主题切换 UI（新主题落地时才有意义）。
- Modal/Toast/SortHeader 键盘化等交互层债务（评测报告中列出，但属于交互原语主题，另立计划）。
- 间距/圆角/阴影 token 化（换「气质」才需要，本计划不动）。

---

## 2. 总体策略

四个阶段，**严格串行**，每个阶段独立成 PR、独立可回滚：

```
阶段 0  基线与护栏          （0.5 天）
阶段 1  语义色板 token 化    （2–3 天，核心阶段）
阶段 2  主题状态收敛        （1–1.5 天）
阶段 3  hex 字面量清理      （1 天）
阶段 4  主题配置架构预留    （0.5–1 天）
```

原则：

1. **行为保持（behavior-preserving）**：阶段 1/3 是纯重构，任何像素变化都视为事故，除非是该阶段显式声明的修复项。
2. **先护栏后批量**：codemod 之前先有 lint 守卫和基线，防止回潮和误伤。
3. **TDD 适配**：纯机械替换不写新测试，靠全量套件兜底；阶段 2/4 是行为变更，先写失败测试。
4. 遵守仓库既有约定：Conventional Commits、独立 feature 分支、PR 前跑 `/preflight`、diff 过 `ui-accessibility-reviewer` agent。

---

## 3. 阶段 0：基线与护栏（0.5 天）

**目的：** 让后续 5000 处机械替换有自动化的安全网。

### 任务

1. **视觉基线**：用 `pnpm run tauri dev`（或 web 模式）对 7 个路由 + Dashboard 主要 tab + 比赛直播各 stage 截图存档（light/dark × 2），存 `docs/theme-baseline/`（仅作人工比对参考，不入 git 大文件——存链接或压缩包说明即可）。
2. **token 守卫脚本** `scripts/audit-tokens.mjs`：
   - 扫描 `src/**/*.{ts,tsx}` 的 className 中的调色板颜色类；
   - 维护一张「禁用清单」（初始为空，阶段 1 后填入 `gray-*`/`red-*`/`amber-*` 等）；
   - 命中即非零退出。接入 `package.json` 为 `pnpm run audit:tokens`。
   - 注意与 `audit:i18n` 的教训不同：这个脚本必须是**门禁**（fail on hit），不是 advisory。
3. **测试**：为脚本本身写 vitest 单测（fixture 字符串 → 命中/豁免断言），放在 `scripts/audit-tokens.test.mjs` 或纳入现有测试配置可发现的位置。
4. **PoC 验证（关键路径）**：在 `App.css` 验证 Tailwind v4 下「`.dark` 作用域重定义 `--color-*` 变量」对已生成工具类生效（v4 工具类编译为 `var(--color-x)` 引用，作用域覆盖应生效）。**若 PoC 失败，阶段 1 的暗色方案降级为保留 `.dark` 覆盖 hack 的 token 化版本**（见 §4.4 决策点）。

### 验收

- `pnpm run audit:tokens` 存在且有测试；禁用清单为空时通过。
- PoC 结论写入 `docs/memory/2026-08-xx-theme-token-poc.md`。

---

## 4. 阶段 1：语义色板 token 化（2–3 天）

**目的：** 让所有颜色引用都经过 `@theme`，消灭 P1/P2/P3，顺带合并 P7。

### 4.1 新 token 定义（`src/App.css` `@theme` 块）

```css
/* Neutral: 中性 surface/text/border（值 = 现 Tailwind gray，行为保持） */
--color-neutral-50..950: <同 gray 对应值>;

/* Danger: 危险/错误（值 = 现 Tailwind red，与 Badge/ProgressBar 的 danger variant 对齐） */
--color-danger-50..900: <同 red 对应值>;

/* Warning: 警告（值 = 现 Tailwind amber） */
--color-warning-50..900: <同 amber 对应值>;
```

命名决策：`neutral`/`danger`/`warning` 与既有 `primary`/`accent`/`success` 风格一致，且 `danger` 直接对齐原语层已有 variant 名，无需改原语 API。

### 4.2 暗色中性色重映射（消灭 P3）

若阶段 0 PoC 成功，在 `App.css` 增加：

```css
.dark {
  /* 暗色下 neutral 低对比度色阶提亮 —— 取代 .dark .text-gray-500 全局 hack */
  --color-neutral-400: #a0aec0;
  --color-neutral-500: #8d99ae;
}
```

并删除 `App.css:121-140` 的 `.dark .text-gray-400/500` 与 `.high-contrast.dark` 三段覆盖（高对比度模式改为在 `.high-contrast.dark` 下重定义同一组变量，机制统一）。

### 4.3 批量替换（codemod）

映射表（双向唯一、无歧义，可脚本化）：

| 旧 | 新 | 备注 |
|---|---|---|
| `gray-N` | `neutral-N` | 含 `dark:text-gray-400` 等变体前缀形式 |
| `red-N` | `danger-N` | 同上 |
| `amber-N` | `warning-N` | 同上 |
| `text-white` / `bg-white` / `bg-black/50` 等 | **不动** | 主题无关的固定色 |
| `green-N` | **人工甄别** | 语义为「成功」→ `success-N`；语义为「草皮/球场」→ 保留并记入数据色清单（§6.2） |
| `indigo-*`（比赛客队色等） | **人工甄别** | 多数是数据色，保留并记录 |

执行方式：jscodeshift 或 sed 脚本（仅替换字符串中颜色类名 token，不触碰其他标识符），**按目录分批提交**（如 `refactor(theme): neutralize color classes in src/components/match`），每批跑该目录的 vitest。

### 4.4 决策点与回退

- PoC 失败 → 保留 `.dark` 覆盖，但改写为 `.dark .text-neutral-500 { … }` 的 token 化版本，并在守卫脚本中豁免这几行所在的 App.css。
- 任何一批替换后测试红 → 该批单独回滚，排查后再放行。

### 4.5 顺带修复（显式声明的像素变化，仅此一项）

- 合并 OVR 双阈值（P7）：统一为 `getOverallRatingClassName` 的 75/55 阈值，`TacticsPlayerList.tsx:132-138` 改为调用同一 helper。先改 `TacticsPlayerList` 的快照/断言测试为失败态，再改实现。

### 验收

- `pnpm run audit:tokens` 禁用清单生效后全绿。
- 全量 `pnpm test`、`pnpm run build` 绿。
- 与基线截图人工比对无差异（4.5 除外）。
- `ui-accessibility-reviewer` 过 diff。

---

## 5. 阶段 2：主题状态收敛（1–1.5 天）

**目的：** 消灭 P5，单一数据源 = `settingsStore`；`system` 真正生效。

### 设计

1. `settingsStore.settings.theme`（`"dark" | "light" | "system"`）为唯一持久化状态。
2. 新增 `src/hooks/useApplyTheme.ts`（或并入 App.tsx effect）：解析 `system` → `matchMedia("(prefers-color-scheme: dark)")`，挂 `change` 监听；向 `<html>` 写 `.dark` class 和（阶段 4 预留的）`data-theme` 属性。
3. `ThemeContext` 降级为只读派生：`useTheme()` 内部改读 settingsStore + 解析结果，**保留现有 API 形状**（`isDark`/`toggleTheme`），`chartTheme.ts`、`ThemeToggle.tsx` 等消费方零改动。`toggleTheme` 语义改为「在 light/dark 间写 settingsStore」。
4. 旧 key 迁移：首次启动若 `localStorage["ofm-theme"]` 存在且 settings 未显式设置过主题，迁移后删除旧 key。
5. 删除 `Settings.tsx:83-91` 的手动同步逻辑。

### 测试（先写失败测试）

- `settingsStore.test.ts`：theme 更新持久化 + 失败回滚（已有模式，扩展）。
- `useApplyTheme` 单测：system 解析、matchMedia change 跟随、`.dark` class 写入。
- 迁移测试：旧 key 存在时的合并行为。
- `ThemeToggle.test.tsx`：点击后 settingsStore 与 DOM class 一致。

### 验收

- 手动验证：设置页切 theme=system，改 OS 外观，应用跟随；重启后无 desync。
- 全量测试绿。

---

## 6. 阶段 3：hex 字面量清理（1 天）

**目的：** 消灭 P4，并建立「主题色 vs 数据色」的明确边界。

### 6.1 主题色 hex → token（约 30 处）

- `chartTheme.ts`（20 处）：改为运行时从 `getComputedStyle(document.documentElement).getPropertyValue("--color-primary-500")` 读取，带静态兜底值；`useChartTheme` 增加对阶段 2 解析结果的依赖。测试：jsdom 下 stub getComputedStyle。
- `MatchLive.tsx:57-58`、`HalfTimeBreak.tsx:73-74`、`PostMatchScreen.tsx:118-119`、`RoundDigestScreen.tsx:168-169` 的球队色 fallback `#10b981`/`#6366f1` → 提取为 `src/lib/teamColors.ts` 的具名常量（引用 token 值并注释联动关系）。
- `PreMatchLineup.tsx:95-97` 内联 slate 色 → neutral token 类。
- `PlayerRatingTrendChart.tsx:22-25` 阈值色 → token。

### 6.2 数据色 hex → 豁免并登记（约 60 处）

球队主色、国旗、crest/avatar 生成、`positionColors.ts`、`PackageEditor/sampleData.ts` 等属于**数据**而非主题，合法。在守卫脚本中加入按文件/模式的豁免清单 `TOKEN_AUDIT_ALLOWLIST`，每条豁免附一行理由注释。

### 验收

- 守卫脚本扩展 hex 检查（豁免清单外零命中）。
- 图表在 light/dark 切换时颜色跟随主题。

---

## 7. 阶段 4：主题配置架构预留（0.5–1 天）

**目的：** 新主题落地时是「加一个配置文件 + 一份 `@theme` 变体」，而不是再改一轮代码。

### 交付物

1. **`src/theme/themeRegistry.ts`**：主题注册表骨架。
   ```ts
   interface ThemeDefinition {
     id: string;              // "matchday"
     labelKey: string;        // i18n key（新主题落地时才需要进 11 语言）
     mode: "dark" | "light";
   }
   export const THEMES: ThemeDefinition[] = [{ id: "matchday", labelKey: "settings.themes.matchday", mode: "dark" /* 默认 */ }];
   ```
   当前只注册现有 Matchday 一套。
2. **`data-theme` 属性**：阶段 2 的 `useApplyTheme` 同时写 `<html data-theme="matchday">`，CSS 侧定义 `@custom-variant` 或作用域变量的挂载点（此时为空实现）。
3. **新主题接入文档** `docs/THEME_AUTHORING.md`：新增主题的 checklist —— 注册表加条目、`App.css` 加 `[data-theme="xxx"]` 作用域变量组、`chartTheme` 兜底值、对比度双模式核验、截图基线、i18n（用 `/add-ui-string`）。
4. 测试：注册表默认值断言、`data-theme` 属性写入断言。

### 验收

- 架构就位但零用户可见变化；新主题 PR 的改动面被文档明确约束在 3 个文件以内。

---

## 8. 风险与缓解

| 风险 | 等级 | 缓解 |
|---|---|---|
| 5000 处类替换误伤（如字符串拼接、动态 className） | 中 | codemod 仅匹配完整类名 token；分批提交；`frontendKeyCoverage` 式 AST 检查可选 |
| Tailwind v4 作用域变量覆盖不生效 | 中 | 阶段 0 PoC 前置；有降级方案（§4.4） |
| 测试中按 class 断言的用例批量失败 | 低 | 仓库约定按 role/accessible name 查询，预计影响面小；分批跑测试可定位 |
| 与在途分支 `codex/rust-web-docker-migration` 大面积冲突 | **高** | 该分支正在大量改动前端文件。**建议：等其合入后再启动阶段 1**；或阶段 0/2（冲突面小）先行，阶段 1 延后 |
| 暗色 neutral 重映射产生意外对比度变化 | 低 | 重映射值直接取现有 hack 值，行为等价；基线截图比对兜底 |

## 9. 质量门禁（每阶段 PR 前）

1. `pnpm test` 全绿、`pnpm run build` 通过。
2. `pnpm run audit:tokens`（阶段 0 新增）。
3. `pnpm exec vitest run src/i18n`（本计划不新增用户可见字符串，阶段 4 的 `labelKey` 除外——若注册表条目进入 UI 则必须走 `/add-ui-string`）。
4. `ui-accessibility-reviewer` agent 审 diff。
5. `/preflight` 全流程。

## 10. 工作量汇总

| 阶段 | 预估 | 交付 |
|---|---|---|
| 0 基线与护栏 | 0.5 天 | 守卫脚本 + 基线 + PoC 结论 |
| 1 语义 token 化 | 2–3 天 | neutral/danger/warning token + 全量替换 + hack 消除 |
| 2 主题状态收敛 | 1–1.5 天 | settingsStore 单一数据源 + system 生效 + key 迁移 |
| 3 hex 清理 | 1 天 | chartTheme token 化 + 数据色豁免清单 |
| 4 架构预留 | 0.5–1 天 | 注册表 + data-theme 挂载点 + THEME_AUTHORING.md |
| **合计** | **5–7 天** | |

## 11. 后续（不在本计划）

新主题项目启动时，按 `docs/THEME_AUTHORING.md` 执行：确定风格方向 → 设计色板（含 light/dark 双模式对比度核验）→ 注册 + 变量组 → 设置页主题选择 UI（i18n ×11）→ 新基线截图。若届时选择「运行时多主题」，阶段 2 的单一数据源和阶段 4 的注册表即为直接挂载点。
