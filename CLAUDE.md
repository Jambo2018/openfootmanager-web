# CLAUDE.md — OpenFoot Manager Web

Guidance for Claude Code and other AI coding agents working in this repository.

This is an **independent, web-only fork** of OpenFoot Manager. The upstream project is a Tauri
desktop application; this fork removes the desktop shell and ships the same Rust game core and
React UI as a single self-hosted web container. See NOTICE.md for attribution.

This file is an **index and a rulebook**, not a second architecture document. Anything already
explained in docs/ is linked from here, never restated, so the two cannot drift apart.

---

## What this project is

A browser football management simulation: **Rust/Axum** backend (8 workspace crates), **React 19
+ TypeScript + Tailwind v4** frontend, **SQLite** persistence, one Docker image. GPLv3.

Read [docs/WEB_ARCHITECTURE.md](docs/WEB_ARCHITECTURE.md) before your first non-trivial change.
[docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) is the pre-fork Tauri document and is historical.

---

## Commands

### Frontend

~~~bash
pnpm install --frozen-lockfile # once
pnpm test                      # vitest run
pnpm exec vitest run <path>    # a single file or directory
pnpm run build                 # tsc && vite build
pnpm run dev                   # Vite dev server (API must be running separately)
pnpm run audit:i18n            # advisory hardcoded-string report
~~~

### Backend

~~~bash
cargo test --manifest-path src-tauri/Cargo.toml --workspace
cargo clippy --manifest-path src-tauri/Cargo.toml --workspace --all-targets
cargo fmt --manifest-path src-tauri/Cargo.toml --all
~~~

Run backend commands from src-tauri/ if you prefer; the --manifest-path form works from the
repository root.

### Full app

~~~bash
docker compose up -d --build
curl --fail http://127.0.0.1:8080/health/ready
~~~

### Gotchas

- **pnpm run audit:i18n never fails.** It is a heuristic reporter that prints candidates and
  exits 0. Read its output; do not treat a clean run as a pass. The real i18n gate is
  pnpm exec vitest run src/i18n.
- **The frontend suite is being migrated.** Some component tests still mock the old Tauri IPC
  layer through src/test-setup.ts. New tests must mock HTTP through the service layer, not
  invoke().
- **ofm_web/src/lib.rs is large.** Before adding routes, consider splitting the router into
  modules instead of growing the 4,500-line file.

---

## Non-negotiables

1. **TDD.** Write the failing test first, then the code. Rust unit tests go in a #[cfg(test)]
   module in the same file; frontend tests are co-located as *.test.ts(x).

2. **Every user-facing string is translated into all 11 locales.** Not just en.json.
   Use .claude/skills/add-ui-string/SKILL.md.
   Enforced by src/i18n/localeCoverage.test.ts and src/i18n/frontendKeyCoverage.test.ts.

3. **engine never imports domain.** The match engine defines its own mirror types on purpose;
   ofm_core/turn/ is the only bridge. This is the project's central architectural decision.

4. **Every new serialized field gets #[serde(default)].** Old save files must keep loading. For
   fields that also hit SQLite, serde(default) alone is not enough; see src-tauri/CLAUDE.md.

5. **No any in TypeScript. Tailwind utilities, not raw CSS.** Design tokens live in src/App.css
   under @theme; use token classes, never hex literals.

6. **Conventional commits on a branch off develop.** Examples: fix(ui):, feat(world-cup):,
   test(training):, refactor(review):, chore(...). Never commit directly to develop.

---

## Skills

| Skill | Use it when |
|---|---|
| /add-ui-string | Adding or changing any text a player can see, frontend or backend |
| /new-ui-surface | Building a new component, panel, tab, or screen |
| /add-domain-field | Adding a field to a domain type that must survive save/load |
| /preflight | Before opening a PR: the full local verification gauntlet |

## Agents

| Agent | What it looks for |
|---|---|
| ofm-architecture-reviewer | Crate-boundary violations, layering inversions, SOLID and encapsulation smells |
| i18n-auditor | Untranslated user-facing strings, missing locale keys, INTENTIONAL_SAME.json misuse |
| ui-accessibility-reviewer | Hardcoded colours, missing dark: pairs, missing focus rings, unlabelled controls |

---

## Where to read more

| Document | Covers |
|---|---|
| CONTRIBUTING.md | Fork & pull workflow, licensing, code conventions, AI-assisted contributions |
| docs/WEB_ARCHITECTURE.md | Current web-only architecture, API surface, deployment |
| docs/GAME_SYSTEMS.md | Training, staff, traits, schedule generation, inbox, news, finances, transfers |
| docs/MATCH_SIMULATION.md | The engine: zone model, action resolution, attributes, live match phases, AI |
| docs/SAVE_SYSTEM_DESIGN.md | Save format and persistence design |
| docs/WEB_DOCKER_DEPLOYMENT.md | Build, deploy, backup and rollback |
| docs/modding/ | .ofm packages, CLI, Package Editor, schema reference |
| docs/ARCHITECTURE.md | Historical pre-fork Tauri architecture (outdated) |
| docs/MCP_SERVER.md | Historical MCP server notes (not part of this fork) |

---

## House style

- **Readability over cleverness.** Name things for what they mean in football terms, not in
  abstract type terms.
- **Encapsulation.** Keep helpers private until a second caller genuinely needs them.
- **Small, honest units.** Large Rust files get split into a mod.rs shell plus submodules.
  Before adding to a file already past ~1500 lines, ask whether it should be split first.
- **Comments explain why.** The time pin in src-tauri/Cargo.toml is the model.
- **Don't reinvent what exists.** Search src/components/ui/index.ts, src/lib/, src/utils/ and
  ofm_core before writing a helper.

<!-- @spec-skill:section begin id="tech-constraints" version="1.1.0" -->
## 技术栈约束

## React 项目约束

### 代码组织

- 单个 React 组件文件不超过 500 行；超过时必须拆分为子组件、hooks、utils 或样式模块。
- 单个组件函数建议不超过 150 行；超过时优先抽出 presentational component、container component 或 custom hook。
- 一个组件只负责一个明确职责；不要把数据请求、复杂状态机、表单校验、列表渲染、弹窗逻辑全部塞进同一个组件。
- 页面级组件只做编排：路由、数据装配、布局组合。具体 UI 交给 `components/` 下的小组件。
- 复杂业务逻辑放入 `hooks/`、`lib/`、`services/` 或状态管理模块，不直接堆在 JSX 中。
- JSX 中禁止出现大段内联计算；超过 3 行的派生数据应提前命名。

### Props 与类型

- 避免 boolean props 膨胀。超过 2 个控制展示分支的 boolean prop 时，改用显式 variant、组合组件或子组件。
- 组件 props 必须有明确 TypeScript 类型；不要使用 `any` 绕过类型设计。
- 可复用 UI 组件应支持 composition，例如 `children`、slot、compound components，而不是暴露大量细碎开关 props。
- 使用 `React.memo` 优化渲染时，确保 props 引用稳定（配合 `useCallback`/`useMemo`）。

### 状态管理

- 局部 UI 状态优先使用 `useState`/`useReducer`；跨组件共享状态使用 Zustand/Redux/Context。
- 避免在 Context 中存放频繁变化的值（如表单输入），会导致全树重渲染。
- 服务端数据（API 请求）使用 React Query / SWR 管理，不要手动存到 Redux/Context。

### CSS / Styling

- 选择一种样式方案并保持一致：CSS Modules、Tailwind、styled-components 等。
- 避免内联 style（`style={{}}`），除非是动态计算的值（如动画、位置）。
- 响应式设计使用断点系统，不要散写 magic number。

### 性能

- 列表渲染必须提供稳定的 `key`（不要用 index）。
- 避免在 JSX 中直接创建对象/函数作为 props（每次渲染都是新引用，导致子组件重渲染）。
- 大列表使用虚拟滚动（`react-window` / `@tanstack/react-virtual`）。
- 图片使用 `loading="lazy"`，首屏外资源延迟加载。

### 测试

- 修改组件后必须运行项目已有的 lint/typecheck/test。
- 如果改动影响 UI，需启动本地页面做一次视觉检查。
- 公共组件必须有单元测试（Testing Library），覆盖核心交互。

### 无障碍性

- 交互元素必须使用语义化标签（`button`、`nav`、`main`），不要用 `div` 模拟。
- 图片必须有 `alt` 文本；表单控件必须有 `label`。
- 键盘可操作：Tab 顺序合理，焦点管理正确。

## TypeScript 项目约束

### 类型安全

- 禁止使用 `any` 类型；如第三方库无类型声明，使用 `unknown` 并添加类型断言注释。
- 函数参数和返回值必须显式声明类型，不依赖类型推断。
- 公共 API（导出函数、组件 props、接口）必须有完整的类型定义。
- 使用 `interface` 定义对象结构，使用 `type` 定义联合类型、交叉类型或工具类型。

### 严格模式

- `tsconfig.json` 必须开启 `strict: true`。
- 禁止在 `tsconfig.json` 中关闭 `noImplicitAny`、`strictNullChecks`、`noUnusedLocals`。
- 新增代码必须通过 `tsc --noEmit` 类型检查。

### 模块组织

- 使用 ES 模块语法（`import/export`），禁止使用 `require()`。
- 一个文件只导出一个主要实体；多个相关实体放在同一文件。
- 工具函数按职责分组到 `lib/` 或 `utils/` 目录，文件名描述功能（如 `format-date.ts`）。

### 错误处理

- 不要吞catch 错误；每个 `try/catch` 必须有明确的错误处理逻辑。
- 使用自定义 Error 类区分错误类型，不要只用 `Error('something happened')`。
- 异步函数必须处理未捕获的 Promise rejection。
<!-- @spec-skill:section end id="tech-constraints" -->

<!-- @spec-skill:section begin id="code-rule" version="1.1.0" -->
## 编码规范

## 编码行为规范

旨在减少常见 LLM 编码错误的行为指南。可根据需要与项目特定说明合并。

**权衡：** 这些指南偏向谨慎而非速度。对于琐碎任务，请自行判断。

### 1. 思考后再编码

**不要假设，不要隐藏困惑，指出权衡。**

在实现之前：
- 明确陈述你的假设。如果不确定，请提问。
- 如果存在多种解释，请全部列出--不要静默选择。
- 如果存在更简单的方法，请指出。在必要时提出反对意见。
- 如果有不清楚的地方，停下来，说明困惑之处，然后提问。

### 2. 简洁优先

**用最少的代码解决问题，不做推测性的开发。**

- 不要添加超出要求的功能。
- 不要为单次使用的代码创建抽象。
- 不要添加未请求的"灵活性"或"可配置性"。
- 不要为不可能出现的场景添加错误处理。
- 如果写了 200 行但可以用 50 行完成，请重写。

问自己："高级工程师会觉得这过于复杂吗？"如果是，请简化。

### 3. 精准修改

**只修改必须修改的部分，只清理自己造成的混乱。**

编辑现有代码时：
- 不要"改进"相邻代码、注释或格式。
- 不要重构没有问题的代码。
- 匹配现有代码风格，即使你会用不同的方式写。
- 如果发现无关的死代码，提到它--不要删除它。

当你的修改产生了孤立内容时：
- 移除**你的修改**所导致的无用导入/变量/函数。
- 除非被要求，否则不要移除已有的死代码。

检验标准：每一行修改都应能直接追溯到用户的请求。

### 4. 目标驱动

**定义成功标准，循环验证直到通过。**

将任务转化为可验证的目标：
- "添加验证" -> "为无效输入编写测试，然后让它通过"
- "修复 bug" -> "编写能复现该 bug 的测试，然后让它通过"
- "重构 X" -> "确保重构前后测试都能通过"

对于多步骤任务，先声明简要计划：
```
1. [步骤] -> 验证：[检查项]
2. [步骤] -> 验证：[检查项]
3. [步骤] -> 验证：[检查项]
```

明确的成功标准让你可以独立工作，模糊的标准（"让它能跑"）则需要反复澄清。

**这些指南生效的标志是：** diff 中不必要的变更更少，因过度复杂导致的重写更少，澄清问题出现在实现之前而非犯错之后。
<!-- @spec-skill:section end id="code-rule" -->

<!-- @spec-skill:section begin id="team-rules" version="1.1.0" -->
## 团队规范

> 以下为团队规范注册表与规则文件引用，编码前必须读取并遵守。
> 加载逻辑：根据每条规则文件内容中的优先级标识（`red-line` / `mandatory`）和适用场景描述，结合当前任务的技术栈、文件类型、功能关键词，选择性加载对应规则文件。
> `red-line` 优先级规则：涉及用户数据、日志输出、外部 API 调用时必须加载并严格遵守。

- [团队规范注册表] @~/.agents/skills/spec-skill/constraints/team-rules/index.yaml
- [公共组件库使用要求] @~/.agents/skills/spec-skill/constraints/team-rules/frontend/component-library.md
- [个人信息、客户信息、手机号、邮箱、身份证等敏感数据处理规则] @~/.agents/skills/spec-skill/constraints/team-rules/security/pii.md
<!-- @spec-skill:section end id="team-rules" -->

<!-- @spec-skill:section begin id="project-rules" version="1.1.0" -->
## 项目规则
> **必须逐个读取其中所有 `.md` 文件**，并严格遵守其中的规则。
> 请自动读取并遵守这些项目级别的规则约束：

- （暂无项目级规则文件，`project-rules/` 目录不存在）
<!-- @spec-skill:section end id="project-rules" -->
