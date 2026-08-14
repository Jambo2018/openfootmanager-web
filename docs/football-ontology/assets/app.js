(() => {
  "use strict";

  const ontology = window.FOOTBALL_ONTOLOGY;
  const app = document.getElementById("app");
  if (!ontology || !app) return;

  const domainById = new Map(ontology.domains.map((item) => [item.id, item]));
  const objectById = new Map(ontology.objects.map((item) => [item.id, item]));
  const escapeHtml = (value) => String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
  const formatNumber = (value) => new Intl.NumberFormat("zh-CN").format(value);
  const clamp = (value, min, max) => Math.max(min, Math.min(max, value));

  const pageHead = (number, kicker, title, description) => `
    <header class="section-head">
      <div class="section-num">${escapeHtml(number)}</div>
      <div>
        <div class="section-kicker">${escapeHtml(kicker)}</div>
        <h1>${escapeHtml(title)}</h1>
        <p>${escapeHtml(description)}</p>
      </div>
    </header>`;

  const renderOverview = () => {
    app.innerHTML = `
      ${pageHead("1", "PROJECT LANDSCAPE", "项目全景与建模目标", "不是把足球名词装进一张目录，而是描述足球世界怎样运行：结果如何产生、哪些状态决定分岔、经理能够在哪里施加影响。")} 
      <div class="grid grid-2">
        <article class="card goal-card"><div class="goal-num">01</div><div><h3>世界模型要回答的问题</h3><p>为什么这支球队形成当前成绩？哪个世界状态阻塞了旅程？一次经理动作通过什么路径影响比赛、球员、财务与职业结果？</p></div></article>
        <article class="card goal-card"><div class="goal-num">02</div><div><h3>本轮产物的边界</h3><p>覆盖职业足球经理玩法中的赛季、比赛、人才、合同、市场、经营、治理、国际足球和历史反馈；不把现实法律、医学和税务细节伪装成游戏事实。</p></div></article>
      </div>

      <section class="section-block">
        <h2>五步推导法</h2>
        <p>沿用 Viatris World Model 的核心方法，但把“患者—市场—业务动作”改写为“足球旅程—世界状态—经理动作”。</p>
        <div class="method-flow">
          <article class="card method-card"><div class="card-head"><div class="card-kicker">STEP 1</div><h3>先定义世界</h3></div><div class="card-body">明确足球经理世界的目标、时间尺度和终局。单场输球不是世界终结，长期竞技、财务或治理失衡才可能构成真正失败。</div></article>
          <article class="card method-card"><div class="card-head"><div class="card-kicker">STEP 2</div><h3>再画可观察旅程</h3></div><div class="card-body">把赛季、一次控球、球员生涯、招募、合同、经济、经理职业和赛事流转画成能够正向运行、反向追因的 L1 路径。</div></article>
          <article class="card method-card"><div class="card-head"><div class="card-kicker">STEP 3</div><h3>从分岔口穷举因素</h3></div><div class="card-body">针对每个 L1 父节点到子节点的条件，识别背后的球员、战术、合同、预算、规则、关系和事件，而不是先按数据库表分类。</div></article>
          <article class="card method-card"><div class="card-head"><div class="card-kicker">STEP 4</div><h3>按对象重组关系</h3></div><div class="card-body">将重复因素归并为具有稳定身份的对象；关系不是连线装饰，而是拥有方向、状态和生命周期的世界事实。</div></article>
          <article class="card method-card"><div class="card-head"><div class="card-kicker">STEP 5</div><h3>用动作改变世界</h3></div><div class="card-body">L3 动作改变 L2 状态，L2 改变 L1 分支概率。Signal 负责观测这条传播链，帮助经理定位问题、解释原因和比较方案。</div></article>
        </div>
      </section>

      <section class="section-block">
        <h2>最终希望形成的能力</h2>
        <div class="grid grid-3">
          <article class="card"><div class="card-head"><h3>问题可定位</h3><p>从结果回到路径分岔</p></div><div class="card-body">例如“进球少”先拆成推进、进入进攻三区、形成射门与射门转化，而不是直接归咎于前锋能力。</div></article>
          <article class="card"><div class="card-head"><h3>原因可解释</h3><p>从分岔回到世界状态</p></div><div class="card-body">将球员能力、角色适配、体能、战术、对手、比赛情境和关系状态连接到具体分支。</div></article>
          <article class="card"><div class="card-head"><h3>动作可比较</h3><p>从状态回到经理选择</p></div><div class="card-body">比较换人、变阵、训练、引援、续约、预算调整等动作改变哪些状态，以及可能牺牲什么。</div></article>
        </div>
      </section>`;
  };

  const renderLayers = () => {
    app.innerHTML = `
      ${pageHead("2", "ONTOLOGY LAYERS", "足球经理世界模型分层", "从可观察结果向下追到世界状态，再追到经理动作；反过来，动作必须通过状态变化才能影响旅程。")} 
      <section class="layer-overview">
        <article class="card pyramid-card">
          <div class="pyramid" aria-label="三层足球经理世界模型">
            <div class="pyramid-tier tier-l1"><div><strong>L1 · 可观察旅程</strong><small>赛季、比赛、球员、招募、合同与经营结果</small></div></div>
            <div class="pyramid-tier tier-l2"><div><strong>L2 · 世界状态</strong><small>对象、关系、状态与事件决定路径分岔</small></div></div>
            <div class="pyramid-tier tier-l3"><div><strong>L3 · 经理动作</strong><small>战术、训练、市场、合同、经营与沟通干预</small></div></div>
          </div>
        </article>
        <div class="layer-copy">
          <article class="card layer-row"><h3>L1：可观察旅程层</h3><p>世界中真实发生、能够排成先后顺序的路径。每个分岔口都是一个待解释的条件概率，终点分为局部成功、可恢复回退和路径终止。</p><div class="layer-example">例：获得控球 → 完成后场推进 → 突破中场 → 形成射门 → 进球</div></article>
          <article class="card layer-row"><h3>L2：足球世界状态层</h3><p>支撑 L1 分岔发生的结构性因素，包括球员、球队、赛事、合同、财务等对象，以及它们之间随时间变化的关系、状态和事件。</p><div class="layer-example">例：球员承担角色、球队采用战术、合同处于有效期、赛事允许注册</div></article>
          <article class="card layer-row"><h3>L3：经理动作层</h3><p>经理或人工智能管理者能够执行的干预。动作需要权限、前置条件和成本，并通过改变 L2 间接影响 L1；少数比赛动作会直接触发路径变化。</p><div class="layer-example">例：提交首发、设置压迫、安排恢复、报价、续约、升级设施</div></article>
        </div>
      </section>
      <section class="section-block">
        <h2>完整因果链</h2>
        <div class="causal-rail">
          <div class="causal-node"><strong>L3 动作</strong><small>经理做了什么</small></div><div class="causal-arrow">→</div>
          <div class="causal-node"><strong>L2 状态变化</strong><small>哪些对象与关系被改变</small></div><div class="causal-arrow">→</div>
          <div class="causal-node"><strong>L1 分支变化</strong><small>哪个条件概率改变</small></div><div class="causal-arrow">→</div>
          <div class="causal-node"><strong>结果与 Signal</strong><small>发生了什么、为什么</small></div>
        </div>
      </section>`;
  };

  const journeyOutcomeText = (outcome) => ({ WIN: "WIN", RETRY: "RETRY", LOST: "LOST" }[outcome] ?? "");

  const renderJourneys = () => {
    let viewMode = "full";
    let journeyId = ontology.journeys[0].id;
    let reverse = false;
    let endpointId = "";
    let query = "";
    let fullMapQuery = "";
    let fullMapZoom = 0.8;

    const outcomeLegend = `
      <div class="outcome-legend">
        <div class="outcome-pill outcome-win"><b>WIN · 局部成功</b>旅程完成预期价值，但不代表整个游戏永久胜利。</div>
        <div class="outcome-pill outcome-retry"><b>RETRY · 可恢复回退</b>改变计划、状态或资源后重新进入旅程。</div>
        <div class="outcome-pill outcome-lost"><b>LOST · 路径终止</b>当前旅程失去继续条件；上层世界仍可能提供新路径。</div>
      </div>`;

    const graphForJourney = (journey) => {
      const outgoing = new Map(journey.nodes.map((node) => [node.id, []]));
      const incoming = new Map(journey.nodes.map((node) => [node.id, []]));
      journey.edges.forEach((edge) => {
        outgoing.get(edge.from)?.push({ nodeId: edge.to, condition: edge.condition });
        incoming.get(edge.to)?.push({ nodeId: edge.from, condition: edge.condition });
      });
      return { outgoing, incoming, nodeById: new Map(journey.nodes.map((node) => [node.id, node])) };
    };

    const renderTree = (journey) => {
      const { outgoing, incoming, nodeById } = graphForJourney(journey);
      const rootId = reverse ? endpointId : journey.root;
      const children = reverse ? incoming : outgoing;
      const branch = (nodeId, ancestors, condition = "") => {
        const node = nodeById.get(nodeId);
        if (!node) return "";
        const seen = ancestors.has(nodeId);
        const nextAncestors = new Set(ancestors);
        nextAncestors.add(nodeId);
        const outcomeClass = node.outcome ? node.outcome.toLowerCase() : "";
        const next = seen ? [] : (children.get(nodeId) ?? []);
        const nodeKey = `${journey.id}:${node.id}`;
        return `<li>${condition ? `<span class="tree-branch-label">${escapeHtml(condition)}</span><br>` : ""}<button type="button" class="tree-node ${nodeId === rootId ? "root" : ""} ${outcomeClass} ${seen ? "xref" : ""}" data-node-name="${escapeHtml(node.name.toLowerCase())}" data-node-key="${escapeHtml(nodeKey)}" ${seen ? `data-reference-target="${escapeHtml(nodeKey)}" aria-label="复用节点，定位到${escapeHtml(node.name)}"` : ""}>${escapeHtml(node.name)}${node.outcome ? ` · ${journeyOutcomeText(node.outcome)}` : ""}</button>${next.length ? `<ul>${next.map((item) => branch(item.nodeId, nextAncestors, item.condition)).join("")}</ul>` : ""}</li>`;
      };
      return `<ul class="tree">${branch(rootId, new Set())}</ul>`;
    };

    const renderFullJourneyMap = () => {
      const branchDropFor = (depth, siblingIndex, nodeId) => {
        const phases = [0, 6, 12, 3, 16, 8];
        const seed = [...nodeId].reduce((sum, character) => sum + character.charCodeAt(0), 0);
        return phases[(seed + depth + siblingIndex * 2) % phases.length];
      };

      const renderJourney = (journey, journeyIndex) => {
        const { outgoing, nodeById } = graphForJourney(journey);
        const renderBranch = (nodeId, ancestors, condition = "", depth = 2, siblingIndex = 0) => {
          const node = nodeById.get(nodeId);
          if (!node) return "";
          const isCrossReference = ancestors.has(nodeId);
          const nextAncestors = new Set(ancestors);
          nextAncestors.add(nodeId);
          const children = isCrossReference ? [] : (outgoing.get(nodeId) ?? []);
          const outcomeClass = node.outcome ? node.outcome.toLowerCase() : "";
          const searchableText = `${journey.name} ${node.name} ${condition} ${node.outcome ?? ""}`.toLowerCase();
          const nodeKey = `${journey.id}:${node.id}`;
          const branchDrop = branchDropFor(depth, siblingIndex, node.id);
          return `
            <li class="${isCrossReference ? "cross-reference" : ""} ${children.length ? "collapsed progressive-branch" : ""}" data-depth="${depth}" style="--branch-drop: ${branchDrop}px">
              ${condition ? `<span class="full-map-condition">${escapeHtml(condition)}</span>` : ""}
              <button type="button" class="full-map-node ${outcomeClass} ${children.length ? "has-children" : ""} ${isCrossReference ? "xref" : ""}" data-node-name="${escapeHtml(searchableText)}" data-node-key="${escapeHtml(nodeKey)}" ${isCrossReference ? `data-reference-target="${escapeHtml(nodeKey)}" aria-label="复用节点，定位到${escapeHtml(node.name)}"` : ""} ${children.length ? 'aria-expanded="false"' : ""}>
                <strong>${escapeHtml(node.name)}</strong>
                ${node.outcome ? `<small class="node-outcome">${node.outcome === "WIN" ? "✓" : node.outcome === "RETRY" ? "↻" : "×"} ${journeyOutcomeText(node.outcome)}</small>` : ""}
                ${isCrossReference ? '<small class="node-reference">↪ 复用 · 点击定位</small>' : ""}
              </button>
              ${children.length ? `<ul>${children.map((item, index) => renderBranch(item.nodeId, nextAncestors, item.condition, depth + 1, index)).join("")}</ul>` : ""}
            </li>`;
        };
        const journeyDrop = [0, 14, 4, 18, 8, 2, 16, 6][journeyIndex] ?? 0;
        return `
          <li class="full-map-journey collapsed progressive-branch" data-depth="1" style="--branch-drop: ${journeyDrop}px">
            <button type="button" class="full-map-node journey-node has-children" data-node-name="${escapeHtml(`${journey.id} ${journey.name}`.toLowerCase())}" aria-expanded="false">
              <span>${escapeHtml(journey.id)}</span>
              <strong>${escapeHtml(journey.name)}</strong>
              <small>${journey.nodes.length} 节点 · ${journey.edges.length} 条分岔</small>
            </button>
            <ul>${renderBranch(journey.root, new Set(), "", 2, 0)}</ul>
          </li>`;
      };

      return `
        <ul class="ontology-tree">
          <li data-depth="0">
            <button type="button" class="full-map-node map-root has-children" data-node-name="足球经理 ontology 全链路" aria-expanded="true">
              <span>L1 ONTOLOGY MAP</span>
              <strong>足球经理可观察旅程</strong>
              <small>${ontology.journeys.length} 条旅程的统一阅读入口</small>
            </button>
            <ul>${ontology.journeys.map(renderJourney).join("")}</ul>
          </li>
        </ul>`;
    };

    const bindViewModeButtons = () => {
      document.getElementById("full-map-mode").addEventListener("click", () => { viewMode = "full"; draw(); });
      document.getElementById("journey-mode").addEventListener("click", () => { viewMode = "single"; draw(); });
    };

    const jumpToReferencedNode = (source) => {
      const targetKey = source.dataset.referenceTarget;
      if (!targetKey) return false;
      const target = [...document.querySelectorAll("[data-node-key]")]
        .find((node) => node.dataset.nodeKey === targetKey && !node.classList.contains("xref"));
      if (!target) return false;
      let parent = target.closest("li")?.parentElement?.closest("li");
      while (parent) {
        parent.classList.remove("collapsed");
        parent.querySelector(":scope > .full-map-node, :scope > .tree-node")?.setAttribute("aria-expanded", "true");
        parent = parent.parentElement?.closest("li");
      }
      target.scrollIntoView({ behavior: "smooth", block: "center", inline: "center" });
      target.classList.remove("bounce-target");
      void target.offsetWidth;
      target.classList.add("bounce-target");
      window.setTimeout(() => target.classList.remove("bounce-target"), 1600);
      return true;
    };

    const setFullMapZoom = (nextZoom, preserveCenter = true) => {
      const viewport = document.getElementById("ontology-map-viewport");
      const scene = document.getElementById("ontology-map-scene");
      if (!viewport || !scene) return;
      const previousZoom = fullMapZoom;
      const centerX = (viewport.scrollLeft + viewport.clientWidth / 2) / previousZoom;
      fullMapZoom = clamp(nextZoom, 0.2, 1.6);
      scene.style.setProperty("--map-zoom", String(fullMapZoom));
      document.getElementById("map-zoom-value").textContent = `${Math.round(fullMapZoom * 100)}%`;
      if (preserveCenter) requestAnimationFrame(() => {
        viewport.scrollLeft = centerX * fullMapZoom - viewport.clientWidth / 2;
      });
    };

    const fitFullJourneyMap = () => {
      const viewport = document.getElementById("ontology-map-viewport");
      const scene = document.getElementById("ontology-map-scene");
      if (!viewport || !scene) return;
      const availableWidth = Math.max(320, viewport.clientWidth - 48);
      const fittedZoom = Math.min(1, availableWidth / scene.offsetWidth);
      setFullMapZoom(Math.max(0.2, fittedZoom), false);
      requestAnimationFrame(() => {
        viewport.scrollLeft = Math.max(0, (scene.offsetWidth * fullMapZoom - viewport.clientWidth) / 2);
      });
    };

    const collapseFullMapToJourneyLevel = () => {
      const mapRootItem = document.querySelector(".ontology-tree > li");
      document.querySelectorAll(".ontology-tree li").forEach((item) => {
        if (item === mapRootItem || !item.querySelector(":scope > ul")) return;
        item.classList.add("collapsed");
        item.querySelector(":scope > .full-map-node")?.setAttribute("aria-expanded", "false");
      });
      mapRootItem?.classList.remove("collapsed");
      mapRootItem?.querySelector(":scope > .full-map-node")?.setAttribute("aria-expanded", "true");
    };

    const bindFullMapNodeToggles = () => {
      document.querySelectorAll(".full-map-node.has-children").forEach((button) => button.addEventListener("click", () => {
        const item = button.closest("li");
        if (!item?.querySelector(":scope > ul")) return;
        item.classList.toggle("collapsed");
        button.setAttribute("aria-expanded", String(!item.classList.contains("collapsed")));
      }));
      document.querySelectorAll(".full-map-node.xref").forEach((button) => button.addEventListener("click", () => jumpToReferencedNode(button)));
    };

    const applyFullMapSearch = () => {
      const nodes = [...document.querySelectorAll(".full-map-node")];
      let matches = 0;
      nodes.forEach((node) => {
        const isMatch = Boolean(fullMapQuery) && node.dataset.nodeName.includes(fullMapQuery);
        node.classList.toggle("search-hit", isMatch);
        if (!isMatch) return;
        matches += 1;
        let parent = node.closest("li")?.parentElement?.closest("li");
        while (parent) {
          parent.classList.remove("collapsed");
          parent.querySelector(":scope > .full-map-node")?.setAttribute("aria-expanded", "true");
          parent = parent.parentElement?.closest("li");
        }
      });
      const status = document.getElementById("map-search-status");
      if (status) status.textContent = fullMapQuery ? `${matches} 个匹配节点` : "";
    };

    const drawFullMap = () => {
      const nodeCount = ontology.journeys.reduce((sum, journey) => sum + journey.nodes.length, 0);
      const edgeCount = ontology.journeys.reduce((sum, journey) => sum + journey.edges.length, 0);
      app.innerHTML = `
        ${pageHead("3", "L1 · OBSERVABLE JOURNEYS", "L1 Ontology Map：八条旅程的全链路总览", "将当前全部可观察旅程放进同一张可缩放、可折叠的树中。先看全局，再切换到单条旅程做正向运行或反向追因；循环以交叉引用收口，不被错误展开成无限树。")} 
        <div class="map-view-tabs" role="tablist" aria-label="Ontology Map 查看方式">
          <button id="full-map-mode" class="active" role="tab" aria-selected="true" type="button">全链路 Map</button>
          <button id="journey-mode" role="tab" aria-selected="false" type="button">单条旅程</button>
        </div>
        <section class="map-reference-intro">
          <div class="map-intro-kicker">FORWARD TRACE · 从全局出发</div>
          <h3>足球经理 L1 全链路（${ontology.journeys.length} 条旅程 · ${nodeCount} 个节点 · ${edgeCount} 条分岔）</h3>
          <ol>
            <li><strong>节点：</strong>每个节点都是一个可观察的足球行为、关系变化或阶段结果；点击带“＋”的节点只展开下一层。</li>
            <li><strong>分岔终点：</strong><span class="legend-mark win">[WIN]</span> 表示局部成功；<span class="legend-mark lost">[LOST]</span> 表示当前路径终止；<span class="legend-mark retry">[RETRY]</span> 表示状态改变后可重新进入旅程。</li>
            <li><strong>总根节点：</strong>只用于组织阅读。八条旅程仍使用各自的基础样本和条件概率，不代表同一实体会顺序走完全部旅程。</li>
          </ol>
        </section>
        <div class="toolbar map-toolbar">
          <input id="tree-search" type="search" value="${escapeHtml(fullMapQuery)}" placeholder="搜索全部旅程节点" aria-label="搜索全部旅程节点">
          <output id="map-search-status" class="map-search-status" aria-live="polite"></output>
          <div class="map-zoom-controls" role="group" aria-label="全链路 Map 缩放">
            <button id="map-zoom-out" type="button" aria-label="缩小全链路 Map">−</button>
            <output id="map-zoom-value" aria-live="polite">${Math.round(fullMapZoom * 100)}%</output>
            <button id="map-zoom-in" type="button" aria-label="放大全链路 Map">＋</button>
            <button id="map-zoom-100" type="button">100%</button>
            <button id="map-fit" type="button">适应</button>
          </div>
          <button id="map-expand-all" type="button">全部展开</button>
          <button id="map-collapse-all" type="button">全部折叠</button>
        </div>
        <div id="ontology-map-viewport" class="ontology-map-viewport" role="region" aria-label="足球经理 L1 Ontology 全链路图" tabindex="0">
          <div id="ontology-map-scene" class="ontology-map-scene">${renderFullJourneyMap()}</div>
        </div>`;

      bindViewModeButtons();
      bindFullMapNodeToggles();
      document.getElementById("tree-search").addEventListener("input", (event) => {
        fullMapQuery = event.target.value.trim().toLowerCase();
        applyFullMapSearch();
      });
      document.getElementById("map-zoom-out").addEventListener("click", () => setFullMapZoom(fullMapZoom - 0.1));
      document.getElementById("map-zoom-in").addEventListener("click", () => setFullMapZoom(fullMapZoom + 0.1));
      document.getElementById("map-zoom-100").addEventListener("click", () => setFullMapZoom(1));
      document.getElementById("map-fit").addEventListener("click", fitFullJourneyMap);
      document.getElementById("map-expand-all").addEventListener("click", () => {
        document.querySelectorAll(".ontology-tree li.collapsed").forEach((item) => item.classList.remove("collapsed"));
        document.querySelectorAll(".full-map-node.has-children").forEach((button) => button.setAttribute("aria-expanded", "true"));
      });
      document.getElementById("map-collapse-all").addEventListener("click", () => {
        collapseFullMapToJourneyLevel();
      });
      if (fullMapQuery) applyFullMapSearch();
      requestAnimationFrame(() => {
        const viewport = document.getElementById("ontology-map-viewport");
        const scene = document.getElementById("ontology-map-scene");
        setFullMapZoom(fullMapZoom, false);
        if (!viewport || !scene) return;
        viewport.scrollLeft = Math.max(0, (scene.offsetWidth * fullMapZoom - viewport.clientWidth) / 2);
        viewport.scrollTop = 0;
      });
    };

    const drawSingleJourney = () => {
      const journey = ontology.journeys.find((item) => item.id === journeyId) ?? ontology.journeys[0];
      const endpoints = journey.nodes.filter((node) => node.outcome);
      if (!endpoints.some((node) => node.id === endpointId)) endpointId = endpoints.find((node) => node.outcome === "WIN")?.id ?? endpoints[0]?.id;
      app.innerHTML = `
        ${pageHead("3", "L1 · OBSERVABLE JOURNEYS", "L1 Ontology Map：从接手球队到世界结果", "先按可观察行为的先后顺序画出完整旅程，再从任一结果反向追溯可能前因。循环再次出现时使用交叉引用，避免把反馈系统伪装成无限树。")} 
        <div class="journey-intro">
          <article class="card"><div class="card-head"><h3>${escapeHtml(journey.name)}</h3><p>当前选择的可观察旅程</p></div><div class="card-body">${escapeHtml(journey.description)}</div></article>
          ${outcomeLegend}
        </div>
        <div class="toolbar">
          <div class="map-view-tabs compact" role="tablist" aria-label="Ontology Map 查看方式">
            <button id="full-map-mode" role="tab" aria-selected="false" type="button">全链路 Map</button>
            <button id="journey-mode" class="active" role="tab" aria-selected="true" type="button">单条旅程</button>
          </div>
          <label>选择旅程<select id="journey-select">${ontology.journeys.map((item) => `<option value="${item.id}" ${item.id === journeyId ? "selected" : ""}>${escapeHtml(item.name)}</option>`).join("")}</select></label>
          <button id="forward-tree" class="${reverse ? "" : "active"}" type="button">正向 tree</button>
          <button id="reverse-tree" class="${reverse ? "active" : ""}" type="button">反向 tree</button>
          ${reverse ? `<label>反向终点<select id="endpoint-select">${endpoints.map((node) => `<option value="${node.id}" ${node.id === endpointId ? "selected" : ""}>${node.outcome} · ${escapeHtml(node.name)}</option>`).join("")}</select></label>` : ""}
          <input id="tree-search" type="search" value="${escapeHtml(query)}" placeholder="搜索当前旅程节点" aria-label="搜索当前旅程节点">
          <button id="expand-all" type="button">全部展开</button><button id="collapse-all" type="button">全部折叠</button>
        </div>
        <div class="tree-canvas">${renderTree(journey)}</div>`;

      bindViewModeButtons();
      document.getElementById("journey-select").addEventListener("change", (event) => { journeyId = event.target.value; endpointId = ""; draw(); });
      document.getElementById("forward-tree").addEventListener("click", () => { reverse = false; draw(); });
      document.getElementById("reverse-tree").addEventListener("click", () => { reverse = true; draw(); });
      document.getElementById("endpoint-select")?.addEventListener("change", (event) => { endpointId = event.target.value; draw(); });
      document.getElementById("tree-search").addEventListener("input", (event) => {
        query = event.target.value.trim().toLowerCase();
        document.querySelectorAll(".tree-node").forEach((node) => node.classList.toggle("search-hit", Boolean(query) && node.dataset.nodeName.includes(query)));
      });
      document.getElementById("expand-all").addEventListener("click", () => document.querySelectorAll(".tree li.collapsed").forEach((item) => item.classList.remove("collapsed")));
      document.getElementById("collapse-all").addEventListener("click", () => document.querySelectorAll(".tree li").forEach((item, index) => { if (index > 0 && item.querySelector(":scope > ul")) item.classList.add("collapsed"); }));
      document.querySelectorAll(".tree-node").forEach((button) => button.addEventListener("click", () => {
        if (button.classList.contains("xref")) { jumpToReferencedNode(button); return; }
        button.closest("li")?.classList.toggle("collapsed");
      }));
      if (query) document.getElementById("tree-search").dispatchEvent(new Event("input"));
    };

    const draw = () => viewMode === "full" ? drawFullMap() : drawSingleJourney();
    draw();
  };

  const journeyGrains = {
    "L1-J01": ["俱乐部 × 赛季", "阶段复核", "目标、信任、排名、现金"],
    "L1-J02": ["球队 × 控球", "一次控球", "区域、动作、体能、战术"],
    "L1-J03": ["球员 × 生涯", "周 / 赛季", "能力、角色、合同、贡献"],
    "L1-J04": ["招募需求 × 候选人", "考察 / 谈判节点", "可靠度、适配、成本、风险"],
    "L1-J05": ["合同关系", "合同节点", "期限、工资、公平感、意图"],
    "L1-J06": ["俱乐部 × 财务周期", "周 / 月 / 赛季", "现金、预算、收入、能力"],
    "L1-J07": ["经理 × 任职", "职位 / 赛季节点", "目标、信任、声望、机会"],
    "L1-J08": ["赛事 × 赛季", "比赛日 / 阶段", "赛程、积分、资格、规则"],
  };

  const renderL1Data = () => {
    app.innerHTML = `
      ${pageHead("3", "L1 · DATA STRUCTURE", "L1 数据结构：让世界沿旅程流动", "L1 不是一张静态流程图。它需要同时说明谁在流动、每个分岔如何决定，以及不同对象画像为什么产生不同路径。")} 
      <h2 class="page-title">3.2 L1 数据结构</h2>
      <div class="lede"><strong>把 L1 想象成一组“落球游戏”。</strong> 一次控球、一个球员、一份合同或一家俱乐部都可以是一颗球。球从旅程根节点出发，在分岔口依据 L2 状态进入不同子路径，最终落入 WIN、RETRY 或 LOST。不同旅程不能混用同一种基础粒度。</div>
      <section class="section-block grid grid-3">
        <article class="card signal-concept"><div class="card-head"><div class="card-kicker">SIGNAL 1</div><h3>样本规模：有多少颗球？</h3></div><div class="card-body"><div class="big-word">Population</div><p>回答当前窗口内有多少个基础实体进入旅程。比赛旅程可以是控球次数，招募旅程可以是候选人数量，赛季旅程可以是俱乐部—赛季实例。</p></div></article>
        <article class="card signal-concept"><div class="card-head"><div class="card-kicker">SIGNAL 2</div><h3>条件概率：球向哪里落？</h3></div><div class="card-body"><div class="big-word">Transition</div><p>同一父节点的下游分支构成条件概率分布。概率由 L2 对象、关系、状态与事件共同决定，并可随对手、时间和情境变化。</p></div></article>
        <article class="card signal-concept"><div class="card-head"><div class="card-kicker">SIGNAL 3</div><h3>世界画像：每颗球是什么？</h3></div><div class="card-body"><div class="big-word">Profile</div><p>球携带属性和关系上下文：球员能力与角色、球队战术与体能、合同剩余期限、俱乐部预算、赛事规则等。</p></div></article>
      </section>
      <section class="section-block">
        <h2>八条旅程使用不同的基础粒度</h2>
        <p>这样才能避免把“比赛动作概率”“球员生涯概率”和“俱乐部赛季概率”混成同一个数字。</p>
        <div class="card"><table class="journey-table"><thead><tr><th>可观察旅程</th><th>基础粒度</th><th>观察窗口</th><th>画像上下文</th></tr></thead><tbody>${ontology.journeys.map((journey) => `<tr><td><strong>${escapeHtml(journey.name)}</strong></td>${journeyGrains[journey.id].map((value) => `<td>${escapeHtml(value)}</td>`).join("")}</tr>`).join("")}</tbody></table></div>
      </section>`;
  };

  const makeRandom = (seedValue) => {
    let state = (Number(seedValue) || 1) >>> 0;
    return () => {
      state ^= state << 13;
      state ^= state >>> 17;
      state ^= state << 5;
      return (state >>> 0) / 4294967296;
    };
  };
  const logit = (probability) => Math.log(probability / (1 - probability));
  const logistic = (value) => 1 / (1 + Math.exp(-value));
  const adjustedProbability = (basePercent, modifier) => clamp(logistic(logit(clamp(basePercent / 100, .01, .99)) + modifier), .01, .99);

  const defaultSimSettings = Object.freeze({
    population: 10000, seed: 7728, technical: 64, press: 55, fatigue: 24, cohesion: 62,
    finishing: 60, keeper: 58, setPieceSkill: 52, directness: 50, retryBudget: 2,
    baseBuild: 72, baseMidfield: 60, baseFinalThird: 54, baseShot: 46, baseGoal: 15,
    baseSetPiece: 8, baseRecycle: 42, baseRebound: 18,
  });

  const simulatePossessions = (settings) => {
    const random = makeRandom(settings.seed);
    const effective = {
      build: adjustedProbability(settings.baseBuild, (settings.technical - 50) * .018 + (settings.cohesion - 50) * .011 - (settings.press - 50) * .016 - settings.fatigue * .008 - (settings.directness - 50) * .003),
      midfield: adjustedProbability(settings.baseMidfield, (settings.technical - 50) * .014 + (settings.cohesion - 50) * .012 - (settings.press - 50) * .013 - settings.fatigue * .007),
      finalThird: adjustedProbability(settings.baseFinalThird, (settings.technical - 50) * .011 + (settings.cohesion - 50) * .009 + (settings.directness - 50) * .005 - (settings.press - 50) * .007 - settings.fatigue * .006),
      shot: adjustedProbability(settings.baseShot, (settings.technical - 50) * .007 + (settings.cohesion - 50) * .007 + (settings.directness - 50) * .004 - settings.fatigue * .005),
      goal: adjustedProbability(settings.baseGoal, (settings.finishing - 50) * .018 - (settings.keeper - 50) * .014 - settings.fatigue * .004),
      setPiece: adjustedProbability(settings.baseSetPiece, (settings.setPieceSkill - 50) * .006 + (settings.press - 50) * .004),
      recycle: adjustedProbability(settings.baseRecycle, (settings.setPieceSkill - 50) * .012 + (settings.cohesion - 50) * .007 - settings.fatigue * .004),
      rebound: adjustedProbability(settings.baseRebound, (settings.technical - 50) * .006 + (settings.cohesion - 50) * .004),
    };
    const stages = { possessions: settings.population, build: 0, midfield: 0, finalThird: 0, shots: 0, goals: 0 };
    const outcomes = { goal: 0, buildupTurnover: 0, midfieldTurnover: 0, finalTurnover: 0, noShot: 0, shotEnded: 0, setPieceEnded: 0, retryExhausted: 0 };
    let totalRetries = 0;

    for (let index = 0; index < settings.population; index += 1) {
      const visited = new Set(["possessions"]);
      let zone = "build";
      let budget = settings.retryBudget;
      let finished = false;
      let guard = 0;
      const mark = (stage) => { if (!visited.has(stage)) { visited.add(stage); stages[stage] += 1; } };
      const retryFromSetPiece = (nextZone) => {
        if (budget <= 0) { outcomes.retryExhausted += 1; finished = true; return; }
        budget -= 1;
        totalRetries += 1;
        if (random() < effective.recycle) zone = nextZone;
        else { outcomes.setPieceEnded += 1; finished = true; }
      };

      while (!finished && guard < 12) {
        guard += 1;
        if (zone === "build") {
          if (random() < effective.build) { mark("build"); zone = "midfield"; }
          else { outcomes.buildupTurnover += 1; finished = true; }
        } else if (zone === "midfield") {
          if (random() < effective.midfield) { mark("midfield"); zone = "finalThird"; }
          else if (random() < effective.setPiece) retryFromSetPiece("midfield");
          else { outcomes.midfieldTurnover += 1; finished = true; }
        } else if (zone === "finalThird") {
          if (random() < effective.finalThird) { mark("finalThird"); zone = "box"; }
          else if (random() < effective.setPiece) retryFromSetPiece("finalThird");
          else { outcomes.finalTurnover += 1; finished = true; }
        } else if (zone === "box") {
          if (random() < effective.shot) { mark("shots"); zone = "shot"; }
          else if (random() < effective.setPiece) retryFromSetPiece("finalThird");
          else { outcomes.noShot += 1; finished = true; }
        } else if (zone === "shot") {
          if (random() < effective.goal) { mark("goals"); outcomes.goal += 1; finished = true; }
          else if (random() < effective.rebound && budget > 0) { budget -= 1; totalRetries += 1; zone = "finalThird"; }
          else { outcomes.shotEnded += 1; finished = true; }
        }
      }
      if (!finished) outcomes.retryExhausted += 1;
    }
    return { effective, stages, outcomes, totalRetries, goalRate: outcomes.goal / settings.population };
  };

  const renderSimulator = () => {
    const settings = { ...defaultSimSettings };
    const controls = [
      ["population", "独立控球样本", 1000, 100000, 1000, ""], ["seed", "随机种子", 1, 99999, 1, ""], ["retryBudget", "回退预算", 0, 4, 1, " 次"],
      ["technical", "本队技术能力", 10, 90, 1, ""], ["cohesion", "角色与战术默契", 10, 90, 1, ""], ["finishing", "终结能力", 10, 90, 1, ""], ["setPieceSkill", "定位球组织", 10, 90, 1, ""],
      ["press", "对手压迫强度", 10, 90, 1, ""], ["keeper", "对手门将能力", 10, 90, 1, ""], ["fatigue", "本队疲劳", 0, 80, 1, ""], ["directness", "进攻直接度", 10, 90, 1, ""],
    ];
    const baseControls = [
      ["baseBuild", "后场推进", 20, 90], ["baseMidfield", "中场突破", 20, 90], ["baseFinalThird", "进攻三区推进", 15, 85], ["baseShot", "形成射门", 10, 80], ["baseGoal", "射门转化", 3, 35], ["baseSetPiece", "获得定位球", 1, 25], ["baseRecycle", "定位球继续进攻", 10, 80], ["baseRebound", "二点球再组织", 2, 45],
    ];

    const sensitivityVariables = [
      ["technical", "本队技术能力"], ["cohesion", "角色与战术默契"], ["finishing", "终结能力"], ["setPieceSkill", "定位球组织"], ["press", "对手压迫强度"], ["keeper", "对手门将能力"], ["fatigue", "本队疲劳"],
    ];

    const draw = () => {
      const result = simulatePossessions(settings);
      const p = result.goalRate;
      const margin = 1.96 * Math.sqrt(p * (1 - p) / settings.population);
      const ciLow = Math.max(0, p - margin) * 100;
      const ciHigh = Math.min(1, p + margin) * 100;
      const ended = settings.population - result.outcomes.goal;
      const sensitivities = sensitivityVariables.map(([key, label]) => {
        const next = { ...settings, [key]: clamp(settings[key] + 10, 0, 100) };
        const changed = simulatePossessions(next);
        return { key, label, delta: (changed.goalRate - p) * 100 };
      }).sort((left, right) => Math.abs(right.delta) - Math.abs(left.delta));
      const maxDelta = Math.max(...sensitivities.map((item) => Math.abs(item.delta)), .01);
      const outcomeLabels = {
        goal: ["进球", "WIN · 射门转化"], buildupTurnover: ["后场失去球权", "LOST · 未完成推进"], midfieldTurnover: ["中场失去球权", "LOST · 对抗失败"], finalTurnover: ["进攻三区被阻断", "LOST · 最后推进失败"], noShot: ["进入威胁区但未射门", "LOST · 未创造射门"], shotEnded: ["射门未转化", "LOST · 被扑、封堵或射偏"], setPieceEnded: ["定位球未延续", "RETRY 后终止"], retryExhausted: ["回退预算耗尽", "RETRY 次数已用完"],
      };
      const stageRows = [["获得控球", result.stages.possessions], ["完成后场推进", result.stages.build], ["突破中场", result.stages.midfield], ["进入进攻三区", result.stages.finalThird], ["形成射门", result.stages.shots], ["进球", result.stages.goals]];

      app.innerHTML = `
        ${pageHead("3", "L1 · MONTE CARLO EXAMPLE", "一次控球到进球：路径分布与敏感性", "将控球视为沿 L1 分支流动的样本，通过重复随机抽样观察路径终局，并用同一随机种子比较不同世界状态下的结果。")} 
        <h2 class="page-title">3.3 蒙特卡洛路径模拟</h2>
        <div class="sim-explainer">
          <article class="card sim-model-card"><h3>这是什么：教学型蒙特卡洛模型</h3><p>每个独立控球样本从后场出发，在推进、中场、进攻三区、射门和进球节点按条件概率分流；定位球与二点球可消耗回退预算重新进入路径。相同种子和相同输入必得相同结果。</p></article>
          <article class="card sim-model-card"><h3>这不是什么</h3><ul><li>不是当前 Rust 比赛引擎，也不读取真实存档阵容。</li><li>不是现实比赛预测器，不能用于断言真实胜率。</li><li>置信区间只描述抽样波动，不包含模型设定误差。</li></ul></article>
        </div>
        <div class="model-boundary"><strong>模型边界：</strong>这里保留 World Model 所需的“路径—状态—结果”结构，但主动舍弃真实引擎中的逐分钟情境、球员个体选择、具体角色、犯规牌面、比分策略和换人。它用于理解因果传播，不用于校准正式比赛引擎。</div>

        <section class="sim-layout section-block">
          <aside class="sim-controls">
            <div class="control-group"><h3>模拟规模与回退</h3>${controls.slice(0,3).map(([key,label,min,max,step,unit]) => `<div class="sim-control"><label for="sim-${key.replace(/[A-Z]/g, (char) => `-${char.toLowerCase()}`)}"><span>${label}</span><output id="out-${key}">${settings[key]}${unit}</output></label><input id="sim-${key.replace(/[A-Z]/g, (char) => `-${char.toLowerCase()}`)}" data-key="${key}" data-unit="${unit}" type="range" min="${min}" max="${max}" step="${step}" value="${settings[key]}"></div>`).join("")}</div>
            <div class="control-group"><h3>本队画像</h3>${controls.slice(3,7).map(([key,label,min,max,step,unit]) => `<div class="sim-control"><label for="sim-${key.replace(/[A-Z]/g, (char) => `-${char.toLowerCase()}`)}"><span>${label}</span><output id="out-${key}">${settings[key]}${unit}</output></label><input id="sim-${key.replace(/[A-Z]/g, (char) => `-${char.toLowerCase()}`)}" data-key="${key}" data-unit="${unit}" type="range" min="${min}" max="${max}" step="${step}" value="${settings[key]}"></div>`).join("")}</div>
            <div class="control-group"><h3>对手与比赛情境</h3>${controls.slice(7).map(([key,label,min,max,step,unit]) => `<div class="sim-control"><label for="sim-${key.replace(/[A-Z]/g, (char) => `-${char.toLowerCase()}`)}"><span>${label}</span><output id="out-${key}">${settings[key]}${unit}</output></label><input id="sim-${key.replace(/[A-Z]/g, (char) => `-${char.toLowerCase()}`)}" data-key="${key}" data-unit="${unit}" type="range" min="${min}" max="${max}" step="${step}" value="${settings[key]}"></div>`).join("")}</div>
            <button class="sim-run" id="sim-run" type="button">运行 Simulation</button><button class="sim-reset" id="sim-reset" type="button">恢复默认假设</button>
          </aside>

          <div class="sim-results">
            <div class="sim-kpis">
              <div class="sim-kpi"><strong>${(p * 100).toFixed(2)}%</strong><span>GOAL · 局部 WIN 率</span><div class="confidence">95% 置信区间 ${ciLow.toFixed(2)}%–${ciHigh.toFixed(2)}%</div></div>
              <div class="sim-kpi"><strong>${formatNumber(result.outcomes.goal)}</strong><span>进球控球样本</span></div>
              <div class="sim-kpi"><strong>${formatNumber(ended)}</strong><span>未进球终止样本</span></div>
              <div class="sim-kpi"><strong>${(result.totalRetries / settings.population).toFixed(2)}</strong><span>每次控球平均回退</span></div>
            </div>
            <div class="funnel"><h3>路径人口</h3>${stageRows.map(([label,value]) => `<div class="funnel-row"><span>${label}</span><div class="bar"><span style="width:${(value / settings.population * 100).toFixed(2)}%"></span></div><strong>${formatNumber(value)}</strong></div>`).join("")}</div>
            <section class="sim-section" id="sim-outcome-bags"><h3>终局袋子：球最终落在哪里</h3><p>绝对占比以全部独立控球样本为分母；足球比赛中的 LOST 只代表本次控球结束，不代表整场比赛或经理生涯失败。</p><div class="outcome-bags">${Object.entries(result.outcomes).sort((a,b) => b[1]-a[1]).map(([key,value]) => `<div class="outcome-bag"><strong>${outcomeLabels[key][0]}</strong><b>${(value / settings.population * 100).toFixed(2)}%</b><small>${outcomeLabels[key][1]} · ${formatNumber(value)} 次</small></div>`).join("")}</div></section>
            <section class="sim-section" id="sim-sensitivity"><h3>敏感性分析：把单个输入提高 10 点</h3><p>保持其他输入和随机种子不变，使用共同随机数比较进球率变化。这是局部情景比较，不代表真实因果估计。</p><div class="sensitivity-list">${sensitivities.map((item) => `<div class="sensitivity-row ${item.delta < 0 ? "negative" : ""}"><span>${escapeHtml(item.label)}</span><div class="bar"><span style="width:${Math.abs(item.delta) / maxDelta * 100}%"></span></div><b>${item.delta >= 0 ? "+" : ""}${item.delta.toFixed(2)} pct</b></div>`).join("")}</div></section>
            <section class="sim-section" id="sim-probability-tree"><h3>分岔概率树：编辑基础概率</h3><p>基础概率 p₀ 再经过球队画像和比赛情境修正。修改后重新运行即可观察整条路径如何传播。</p><div class="probability-tree">${baseControls.map(([key,label,min,max]) => `<div class="probability-row"><span>${label}</span><input id="sim-${key.replace(/[A-Z]/g, (char) => `-${char.toLowerCase()}`)}" data-key="${key}" data-unit="%" type="range" min="${min}" max="${max}" step="1" value="${settings[key]}"><output id="out-${key}">${settings[key]}%</output></div>`).join("")}</div></section>
            <details class="sim-section model-details"><summary>模型公式、假设与解释方法</summary><p><strong>概率修正：</strong><code>p = logistic(logit(p₀) + Σ βᵢxᵢ)</code>。这种写法确保概率始终位于 0–1，并允许技术、默契、压迫、疲劳和对手门将以不同方向改变分支。</p><p><strong>抽样假设：</strong>每个控球在给定输入下独立同分布；同一控球内部允许有限次数的定位球或二点球回退。模拟没有比分、分钟、红牌、阵型位置和球员个体状态。</p><p><strong>读数方法：</strong>先看终局袋子定位主要损失位置，再看条件概率和敏感性判断当前假设下的高杠杆输入。不能把局部敏感性直接解释成真实比赛中的因果效应。</p></details>
          </div>
        </section>`;

      document.querySelectorAll(".sim-control input, .probability-row input").forEach((input) => input.addEventListener("input", () => {
        const key = input.dataset.key;
        settings[key] = Number(input.value);
        document.getElementById(`out-${key}`).textContent = `${settings[key]}${input.dataset.unit}`;
      }));
      document.querySelectorAll(".sim-control input, .probability-row input").forEach((input) => input.addEventListener("change", draw));
      document.getElementById("sim-run").addEventListener("click", draw);
      document.getElementById("sim-reset").addEventListener("click", () => { Object.assign(settings, defaultSimSettings); draw(); });
    };
    draw();
  };

  const renderL2Method = () => {
    app.innerHTML = `
      ${pageHead("4", "L2 · WORLD STATE", "L2 产出方法论：从旅程分岔到世界因素", "L2 不从数据库表开始。它从 L1 每一个父节点到子节点的条件出发，追问哪些客观世界事实会让这条路径更容易或更困难。")} 
      <h2 class="page-title">4.1 L2 Ontology Map：产出方法论</h2>
      <div class="grid grid-2">
        <article class="card"><div class="card-head"><h3>L2 描述什么？</h3></div><div class="card-body">描述支撑 L1 行为发生的结构性条件。例如“后场推进成功”建立在传球队员能力、接应关系、角色分工、战术直接度、对手压迫、体能和比赛区域等状态之上。</div></article>
        <article class="card formula-card"><div class="formula-symbol">y</div><div><strong>L1 条件概率由一组 L2 联合状态共同决定</strong><p>y<sub>t</sub> = P(E<sub>t+Δ</sub>=1 | x<sub>t</sub>) = f<sub>θ</sub>(x<sub>t</sub>)</p></div></article>
      </div>
      <section class="section-block">
        <h2>核心关系：如何理解 y=f(x)</h2>
        <p>它不是宣称存在一条固定公式，而是规定问题必须沿“目标概率—联合状态—作用机制”展开。</p>
        <div class="grid grid-3">
          <article class="card"><div class="card-head"><div class="card-kicker">OUTPUT · y</div><h3>先把结果改写成条件概率</h3></div><div class="card-body">y 不是最终比分，也不是已经发生的事实，而是一个明确分岔在指定样本与时间窗口内发生的概率。例如：进入进攻三区后，本次控球形成射门的概率。</div></article>
          <article class="card"><div class="card-head"><div class="card-kicker">STATE · x</div><h3>再构造有结构的联合状态</h3></div><div class="card-body">x 包含个体、关系、战术系统、体能、对手、比赛情境、规则约束与历史轨迹。真正重要的通常不是单个字段，而是角色×阵型、体能×压迫等组合状态。</div></article>
          <article class="card"><div class="card-head"><div class="card-kicker">MECHANISM · f</div><h3>最后描述状态如何共同作用</h3></div><div class="card-body">f 需要容纳主效应、交互作用、阈值、非线性与时间变化。它可以由规则、统计模型和模拟共同实现，但必须能够被校准、解释和更新。</div></article>
        </div>
      </section>
      <section class="section-block">
        <h2>从一个 L1 分岔沉淀方法的六个步骤</h2>
        <p>顺序不能颠倒：先固定 y，再讨论 x；先验证 f，再连接经理动作。</p>
        <div class="grid grid-3">
          <article class="card method-card"><div class="card-head"><div class="card-kicker">STEP 0 · JOURNEY</div><h3>完成 L1 旅程树</h3></div><div class="card-body">先确认基础粒度、节点、分岔条件、回退循环与终局。没有完整 L1，就无法判断 L2 是否遗漏。</div></article>
          <article class="card method-card"><div class="card-head"><div class="card-kicker">STEP 1 · TARGET</div><h3>定义 y 的数据契约</h3></div><div class="card-body">明确父节点条件、目标事件、样本分母、预测时点和观察窗口，避免把比赛动作、赛季结果与球员生涯概率混成一个数字。</div></article>
          <article class="card method-card"><div class="card-head"><div class="card-kicker">STEP 2 · STATE</div><h3>逐边穷举并组织 x</h3></div><div class="card-body">追问预测时点已知的哪些事实会改变该分岔概率，再按对象、关系、状态、事件和有效期归并重复因素。</div></article>
          <article class="card method-card"><div class="card-head"><div class="card-kicker">STEP 3 · MECHANISM</div><h3>提出 f 的作用假设</h3></div><div class="card-body">明确哪些是主效应、哪些可能交互、何处存在阈值和时间滞后；业务故事只是候选假设，不是因果证明。</div></article>
          <article class="card method-card"><div class="card-head"><div class="card-kicker">STEP 4 · VALIDATE</div><h3>验证、校准与压力测试</h3></div><div class="card-body">同时检查排序能力、概率校准、时间外稳定性、不同对手与缺失输入下的稳健性，并排除未来信息泄漏。</div></article>
          <article class="card method-card"><div class="card-head"><div class="card-kicker">STEP 5 · ACTION</div><h3>连接动作与反馈</h3></div><div class="card-body">经理不能直接修改 y，只能改变可控 x。必须记录动作成本、时滞、副作用与真实结果，用于下一轮修正 f。</div></article>
        </div>
      </section>
      <section class="section-block">
        <h2>需要沉淀的四类可复用资产</h2>
        <div class="grid grid-4">
          <article class="card"><div class="card-head"><h3>y 目标台账</h3></div><div class="card-body">事件定义、样本粒度、父节点条件、预测时点、观察窗口与成功口径。</div></article>
          <article class="card"><div class="card-head"><h3>x 状态字典</h3></div><div class="card-body">对象、关系、状态、时间戳、数据来源、可观测性、可控性和缺失处理。</div></article>
          <article class="card"><div class="card-head"><h3>f 机制与交互库</h3></div><div class="card-body">作用假设、交互项、阈值、规则、模型版本、适用情境和失效条件。</div></article>
          <article class="card"><div class="card-head"><h3>验证与反馈基线</h3></div><div class="card-body">校准结果、敏感性、时间外表现、实验记录、行动成本和状态漂移。</div></article>
        </div>
      </section>
      <section class="section-block">
        <h2>方法论可以向哪里拓展</h2>
        <div class="grid grid-2">
          <article class="card goal-card"><div class="goal-num">A</div><div><h3>从静态映射走向动态状态</h3><p>增加 x<sub>t+1</sub> = g(x<sub>t</sub>, a<sub>t</sub>, u<sub>t</sub>)，先描述动作和外部事件如何改变状态，再计算下一时点的 y。</p></div></article>
          <article class="card goal-card"><div class="goal-num">B</div><div><h3>从相关预测走向反事实干预</h3><p>预测“什么更可能发生”不等于证明“改变某项状态会造成结果变化”；需要实验、准实验或可信的反事实比较。</p></div></article>
          <article class="card goal-card"><div class="goal-num">C</div><div><h3>从点估计走向不确定性表达</h3><p>除概率本身，还要说明数据不足、输入缺失、情境超出历史范围和模型设定带来的不确定性。</p></div></article>
          <article class="card goal-card"><div class="goal-num">D</div><div><h3>从单一目标走向多目标复用</h3><p>共享同一套 L2 状态表示，分别学习射门、进球、失球、胜率、伤病与经营风险等不同的 f。</p></div></article>
        </div>
      </section>`;
  };

  const journeyFactorDomains = {
    "L1-J01": ["D04","D05","D06","D07","D09","D10","D11","D14"],
    "L1-J02": ["D03","D05","D07"],
    "L1-J03": ["D03","D07","D08","D09","D13"],
    "L1-J04": ["D03","D08","D09","D10","D14"],
    "L1-J05": ["D03","D04","D09","D10","D11"],
    "L1-J06": ["D04","D05","D06","D09","D10","D11","D14"],
    "L1-J07": ["D03","D04","D06","D11","D13"],
    "L1-J08": ["D01","D04","D05","D06","D12","D13","D14","D15"],
  };

  const factorKeywordMap = {
    D01: ["时间", "日期", "周期", "赛季", "窗口", "比赛日", "冷却"],
    D02: ["地区", "国家", "城市", "场馆", "地域"],
    D03: ["球员", "经理", "员工", "能力", "潜力", "位置", "角色", "声望", "门将", "射门", "传球", "带球", "对抗"],
    D04: ["俱乐部", "董事会", "目标", "信任", "职位", "任职", "授权", "治理"],
    D05: ["战术", "阵容", "比赛", "球权", "控球", "压迫", "进攻", "防守", "推进", "传中", "直塞", "定位球", "进球", "失球", "抢断", "封堵", "扑救"],
    D06: ["赛事", "赛制", "分组", "赛程", "积分", "排名", "淘汰", "晋级", "升级", "降级", "冠军", "资格"],
    D07: ["训练", "恢复", "发展", "伤病", "体能", "疲劳", "康复", "负荷"],
    D08: ["考察", "球探", "招募", "青训", "候选", "观察", "可靠", "证据", "发现"],
    D09: ["合同", "转会", "租借", "报价", "谈判", "签约", "续约", "出售", "工资", "条款", "离队", "解约"],
    D10: ["预算", "现金", "财务", "收入", "成本", "资金", "设施", "商业", "赞助", "投资", "超支"],
    D11: ["球迷", "媒体", "赞助", "支持", "关注", "情绪", "承诺", "公平感"],
    D12: ["国家队", "国际", "国家"],
    D13: ["荣誉", "历史", "奖项", "记录", "职业历史"],
    D14: ["规则", "许可", "纪律", "注册", "名单", "名额", "参赛资格", "窗口"],
    D15: ["世界", "人工智能", "推进一天", "刷新", "全局"],
  };

  const rankFactorDomainsForEdge = (journey, edge, nodeById) => {
    const candidateIds = journeyFactorDomains[journey.id] ?? [journey.domain];
    const edgeText = `${nodeById.get(edge.from)?.name ?? ""} ${nodeById.get(edge.to)?.name ?? ""} ${edge.condition ?? ""}`;
    const ranked = candidateIds.map((id, index) => {
      const matches = (factorKeywordMap[id] ?? []).filter((keyword) => edgeText.includes(keyword));
      const score = matches.length * 3 + (id === journey.domain ? 1 : 0);
      return { id, index, matches, score };
    }).sort((left, right) => right.score - left.score || left.index - right.index);

    const selected = ranked.filter((item) => item.score > 0).slice(0, 5);
    for (const item of ranked) {
      if (selected.length >= 4) break;
      if (!selected.some((selectedItem) => selectedItem.id === item.id)) selected.push(item);
    }
    return selected.map((item) => ({ ...item, domain: domainById.get(item.id) })).filter((item) => item.domain);
  };

  const renderL2Factors = () => {
    let journeyId = ontology.journeys[1].id;
    let edgeIndex = 0;
    const draw = () => {
      const journey = ontology.journeys.find((item) => item.id === journeyId) ?? ontology.journeys[0];
      edgeIndex = clamp(edgeIndex, 0, journey.edges.length - 1);
      const edge = journey.edges[edgeIndex];
      const nodeById = new Map(journey.nodes.map((node) => [node.id, node]));
      const factorDomains = rankFactorDomainsForEdge(journey, edge, nodeById);
      app.innerHTML = `
        ${pageHead("4", "L1 ↔ L2 FACTOR MAP", "从 L1 分岔口出发，穷举背后的足球世界因素", "选择任一旅程和父子分支，观察哪些对象域、对象状态和 Signal 共同支持这条路径。重复因素在下一页按对象归并。")} 
        <h2 class="page-title">4.2 L1 分岔与 L2 因素</h2>
        <div class="toolbar"><label>可观察旅程<select id="factor-journey">${ontology.journeys.map((item) => `<option value="${item.id}" ${item.id === journeyId ? "selected" : ""}>${escapeHtml(item.name)}</option>`).join("")}</select></label><label>父节点 → 子节点<select id="factor-edge">${journey.edges.map((item,index) => `<option value="${index}" ${index === edgeIndex ? "selected" : ""}>${escapeHtml(nodeById.get(item.from)?.name)} → ${escapeHtml(nodeById.get(item.to)?.name)}</option>`).join("")}</select></label></div>
        <section class="factor-map">
          <div class="l1-branch-card"><small>L1 条件分支 · ${escapeHtml(journey.name)}</small><strong>${escapeHtml(nodeById.get(edge.from)?.name)} → ${escapeHtml(nodeById.get(edge.to)?.name)}</strong><p>分支条件：${escapeHtml(edge.condition)}</p></div>
          <div class="factor-connector"></div>
          <p class="factor-explanation">该组合由当前分岔的语义线索筛选，并以所属旅程的核心对象域补足；它表达“应追问哪些世界事实”，不是声称关键词本身就是因果证明。</p>
          <div class="factor-domain-grid">${factorDomains.map(({ domain, matches }) => {
            const objects = ontology.objects.filter((item) => item.domain === domain.id).slice(0, 4);
            const signals = ontology.signals.filter((item) => item.domain === domain.id).slice(0, 2);
            return `<article class="card factor-domain"><div class="card-head"><div class="card-kicker">L2 WORLD FACTOR</div><h3>${escapeHtml(domain.name)}</h3><p>${escapeHtml(domain.description)}</p>${matches.length ? `<div class="factor-hits">分岔线索：${matches.map((item) => escapeHtml(item)).join(" · ")}</div>` : `<div class="factor-hits muted">旅程基础因素</div>`}</div><div class="card-body">${objects.map((object) => `<div class="factor-object"><strong>${escapeHtml(object.name)}</strong><span>${escapeHtml((object.keyStates ?? []).slice(0,3).join(" · "))}</span></div>`).join("")}${signals.length ? `<div class="factor-signal">可观察：${signals.map((item) => escapeHtml(item.name)).join(" · ")}</div>` : ""}</div></article>`;
          }).join("")}</div>
        </section>`;
      document.getElementById("factor-journey").addEventListener("change", (event) => { journeyId = event.target.value; edgeIndex = 0; draw(); });
      document.getElementById("factor-edge").addEventListener("change", (event) => { edgeIndex = Number(event.target.value); draw(); });
    };
    draw();
  };

  const renderL2Objects = () => {
    let domainId = ontology.domains[4].id;
    let objectId = ontology.objects.find((item) => item.domain === domainId)?.id ?? ontology.objects[0].id;
    let query = "";
    const draw = () => {
      const objects = ontology.objects.filter((item) => item.domain === domainId && (!query || `${item.name}${item.definition}${(item.keyStates ?? []).join("")}`.toLowerCase().includes(query)));
      if (!objects.some((item) => item.id === objectId)) objectId = objects[0]?.id ?? ontology.objects.find((item) => item.domain === domainId)?.id;
      const object = objectById.get(objectId);
      const outgoing = ontology.relations.filter((item) => item.source === objectId);
      const incoming = ontology.relations.filter((item) => item.target === objectId);
      const events = ontology.events.filter((item) => item.domain === object?.domain).slice(0, 6);
      app.innerHTML = `
        ${pageHead("4", "OBJECT-CENTRIC ONTOLOGY", "按对象汇总关系：把重复因素还原为世界结构", "从 L1 分岔口得到的因素会重复出现。对象视图把同一实体的状态、进入关系、离开关系和变化事件归并在一起，形成可以跨旅程复用的世界模型。")} 
        <h2 class="page-title">4.3 L2 Ontology Map：按对象汇总</h2>
        <div class="domain-tabs">${ontology.domains.map((domain) => `<button type="button" class="domain-tab ${domain.id === domainId ? "active" : ""}" data-domain="${domain.id}">${escapeHtml(domain.name)}</button>`).join("")}</div>
        <div class="toolbar"><input id="object-search" type="search" value="${escapeHtml(query)}" placeholder="搜索当前对象域" aria-label="搜索当前对象域"></div>
        <section class="object-workbench">
          <aside class="card object-list">${objects.map((item) => `<button type="button" class="object-choice ${item.id === objectId ? "active" : ""}" data-object="${item.id}">${escapeHtml(item.name)}</button>`).join("") || "没有匹配对象"}</aside>
          ${object ? `<div>
            <article class="card object-definition"><div class="card-kicker">OBJECT · ${escapeHtml(domainById.get(object.domain)?.name)}</div><h2>${escapeHtml(object.name)}</h2><p>${escapeHtml(object.definition)}</p><div class="state-chips">${(object.keyStates ?? []).map((state) => `<span class="state-chip">${escapeHtml(state)}</span>`).join("")}</div></article>
            <div class="relation-columns">
              <article class="card card-body relation-column"><h3>该对象指向谁</h3>${outgoing.map((relation) => `<div class="relation-statement"><b>${escapeHtml(relation.name)}</b><span>→ ${escapeHtml(objectById.get(relation.target)?.name)} · ${escapeHtml(relation.lifecycle.join(" → "))}</span></div>`).join("") || "暂无离开关系"}</article>
              <article class="card card-body relation-column"><h3>谁指向该对象</h3>${incoming.map((relation) => `<div class="relation-statement"><b>${escapeHtml(relation.name)}</b><span>${escapeHtml(objectById.get(relation.source)?.name)} → · ${escapeHtml(relation.lifecycle.join(" → "))}</span></div>`).join("") || "暂无进入关系"}</article>
            </div>
            <article class="card card-body relation-column section-block"><h3>同一对象域中的变化事件</h3>${events.map((event) => `<div class="relation-statement"><b>${escapeHtml(event.name)}</b><span>${escapeHtml(event.changes)}</span></div>`).join("")}</article>
          </div>` : "<div class='lede'>没有匹配对象。</div>"}
        </section>`;
      document.querySelectorAll(".domain-tab").forEach((button) => button.addEventListener("click", () => { domainId = button.dataset.domain; query = ""; objectId = ontology.objects.find((item) => item.domain === domainId)?.id; draw(); }));
      document.querySelectorAll(".object-choice").forEach((button) => button.addEventListener("click", () => { objectId = button.dataset.object; draw(); }));
      document.getElementById("object-search").addEventListener("input", (event) => { query = event.target.value.trim().toLowerCase(); draw(); });
      const search = document.getElementById("object-search");
      search.focus(); search.setSelectionRange(search.value.length, search.value.length);
    };
    draw();
  };

  const signalDescriptions = {
    Coverage: ["覆盖", "谁进入了关系？进入多少？"], Intensity: ["强度", "对已进入对象，参与有多深？"], Time: ["时间", "从状态 A 到事件 B 用多久？"], Conversion: ["转化", "从阶段 A 到阶段 B 的成功率？"], Outcome: ["结果", "最终产生什么竞技或经营价值？"],
  };

  const renderL2Signals = () => {
    app.innerHTML = `
      ${pageHead("4", "STATEMENT → SIGNAL", "从对象关系生命周期生发 Signal", "Signal 不是孤立指标。先写出影响 L1 的可观察 Statement，再补齐对象、关系、状态与事件，最后沿关系生命周期生成覆盖、强度、时间、转化和结果信号。")} 
      <h2 class="page-title">4.4 L2 数据结构及 Signal 产出方法</h2>
      <div class="ontology-elements">
        <article class="card ontology-element"><div class="card-head"><div class="card-kicker">01 · OBJECT</div><h3>对象</h3></div><div class="card-body">拥有稳定身份并可跨时间追踪的足球实体。<div class="example-line"><b>例如：</b>俱乐部、球员、经理、赛事、合同、比赛</div></div></article>
        <article class="card ontology-element"><div class="card-head"><div class="card-kicker">02 · RELATION</div><h3>关系</h3></div><div class="card-body">两个对象之间具有方向和生命周期的连接，本身可以承载属性。<div class="example-line"><b>例如：</b>球员效力于俱乐部、经理受聘于俱乐部、球队参加赛事</div></div></article>
        <article class="card ontology-element"><div class="card-head"><div class="card-kicker">03 · STATE</div><h3>状态</h3></div><div class="card-body">对象或关系当前所处、并会随时间改变的事实。<div class="example-line"><b>例如：</b>合同有效、球员受伤、转会窗口开放、董事会信任下降</div></div></article>
        <article class="card ontology-element"><div class="card-head"><div class="card-kicker">04 · EVENT</div><h3>事件</h3></div><div class="card-body">带时间点的状态变化，使历史复盘和事件时滞成为可能。<div class="example-line"><b>例如：</b>合同签署、伤病发生、报价接受、比赛结束、经理解雇</div></div></article>
      </div>
      <section class="section-block">
        <h2>关系生命周期</h2><p>同一关系在不同阶段产生不同问题，也因此产生不同 Signal。</p>
        <div class="lifecycle"><div class="life-stage"><strong>建立</strong><small>报价、任命、注册、加入</small></div><div class="life-arrow">→</div><div class="life-stage"><strong>激活</strong><small>首次出场、首次训练、首次成交</small></div><div class="life-arrow">→</div><div class="life-stage"><strong>加深</strong><small>角色扩大、贡献提升、关系强化</small></div><div class="life-arrow">→</div><div class="life-stage"><strong>维持</strong><small>稳定履约、持续贡献、健康运行</small></div><div class="life-arrow">→</div><div class="life-stage"><strong>衰退 / 退出</strong><small>失去位置、到期、转会、解约</small></div></div>
      </section>
      <section class="section-block">
        <h2>五类 Signal</h2>
        <div class="signal-grid">${Object.entries(signalDescriptions).map(([kind,[name,question]]) => {
          const examples = ontology.signals.filter((signal) => signal.class === kind).slice(0,4);
          return `<article class="card signal-card"><div class="card-head"><div class="card-kicker">${kind}</div><h3>${name}</h3></div><div class="card-body"><div class="question">${question}</div><div class="signal-examples">${examples.map((signal) => `<div class="signal-example">${escapeHtml(signal.name)}</div>`).join("")}</div></div></article>`;
        }).join("")}</div>
      </section>`;
  };

  const renderL3Actions = () => {
    const actionDomains = ontology.domains.filter((domain) => ontology.actions.some((action) => action.domain === domain.id));
    const actionTargetLabel = (targetId) => objectById.get(targetId)?.name ?? targetId;
    let domainId = actionDomains.find((domain) => domain.id === "D05")?.id ?? actionDomains[0].id;
    const draw = () => {
      const domain = domainById.get(domainId);
      const actions = ontology.actions.filter((action) => action.domain === domainId);
      app.innerHTML = `
        ${pageHead("5", "L3 · MANAGER ACTIONS", "L3 经理动作层：干预必须改变世界", "动作不是菜单按钮清单。一个合格动作需要执行者、目标、前置条件、成本和效果，并能说明它改变了哪些 L2 状态、进而影响哪条 L1 路径。")} 
        <h2 class="page-title">5.1 L3 Ontology Map</h2>
        <div class="impact-chain"><div class="impact-node">经理意图</div><div class="impact-arrow">→</div><div class="impact-node">有权限的动作</div><div class="impact-arrow">→</div><div class="impact-node">对象 / 关系状态改变</div><div class="impact-arrow">→</div><div class="impact-node">事件进入世界时间线</div><div class="impact-arrow">→</div><div class="impact-node">L1 分支概率改变</div></div>
        <section class="action-layout section-block">
          <aside class="action-domain-list">${actionDomains.map((item) => `<button type="button" class="action-domain-button ${item.id === domainId ? "active" : ""}" data-domain="${item.id}">${escapeHtml(item.name)}</button>`).join("")}</aside>
          <div><div class="lede"><strong>${escapeHtml(domain.name)}</strong><br>${escapeHtml(domain.description)}</div><div class="action-grid section-block">${actions.map((action) => `<article class="card action-card"><div class="card-body"><div class="card-kicker">MANAGER ACTION</div><h3>${escapeHtml(action.name)}</h3><dl class="action-meta"><dt>执行者</dt><dd>${escapeHtml(action.actor)}</dd><dt>目标</dt><dd>${escapeHtml(action.targets.map(actionTargetLabel).join(" · "))}</dd><dt>前置条件</dt><dd>${escapeHtml(action.preconditions.join(" · "))}</dd><dt>成本</dt><dd>${escapeHtml(action.costs.join(" · "))}</dd><dt>世界效果</dt><dd>${escapeHtml(action.effects.join(" · "))}</dd></dl></div></article>`).join("")}</div></div>
        </section>`;
      document.querySelectorAll(".action-domain-button").forEach((button) => button.addEventListener("click", () => { domainId = button.dataset.domain; draw(); }));
    };
    draw();
  };

  const renderWorldLoop = () => {
    app.innerHTML = `
      ${pageHead("6", "WORLD FEEDBACK LOOP", "世界反馈闭环：足球经理游戏不是线性漏斗", "比赛、人才、合同、经济、治理与经理职业互相反馈。World Model 的价值，是让每次反馈都能沿对象关系和事件时间线解释，而不是只返回一个分数。")} 
      <section class="card world-loop-visual">
        <div class="loop-ring"></div>
        <div class="loop-center"><strong>足球经理世界</strong><small>时间推进 · 多主体竞争 · 有限资源 · 不完全信息</small></div>
        <div class="loop-node"><strong>L3 经理与 AI 动作</strong><small>战术、训练、市场、合同、经营、沟通</small></div>
        <div class="loop-node"><strong>L2 世界状态</strong><small>对象、关系、状态、事件与规则</small></div>
        <div class="loop-node"><strong>L1 可观察旅程</strong><small>赛季、比赛、球员、招募、合同与职业路径</small></div>
        <div class="loop-node"><strong>Signal 与决策</strong><small>定位问题、解释原因、比较方案、再次行动</small></div>
        <div class="loop-arrow loop-a1">➜</div><div class="loop-arrow loop-a2">➜</div><div class="loop-arrow loop-a3">➜</div><div class="loop-arrow loop-a4">➜</div>
      </section>
      <section class="section-block grid grid-3">
        <article class="card"><div class="card-head"><h3>竞技反馈</h3></div><div class="card-body">战术与阵容 → 比赛动作和结果 → 士气、体能与积分 → 董事会和球迷反应 → 下一次选人与战术。</div></article>
        <article class="card"><div class="card-head"><h3>人才反馈</h3></div><div class="card-body">考察与签约 → 训练和出场 → 发展与贡献 → 合同、身价和角色 → 续约、出售、外租或退役。</div></article>
        <article class="card"><div class="card-head"><h3>经济反馈</h3></div><div class="card-body">成绩与身份 → 收入和商业机会 → 阵容、工资和设施投入 → 组织能力 → 下一阶段成绩与生存空间。</div></article>
      </section>`;
  };

  const page = document.body.dataset.page;
  if (page === "overview") renderOverview();
  else if (page === "layers") renderLayers();
  else if (page === "journeys") renderJourneys();
  else if (page === "l1data") renderL1Data();
  else if (page === "simulator") renderSimulator();
  else if (page === "l2method") renderL2Method();
  else if (page === "l2factors") renderL2Factors();
  else if (page === "l2objects") renderL2Objects();
  else if (page === "l2signals") renderL2Signals();
  else if (page === "l3actions") renderL3Actions();
  else if (page === "worldloop") renderWorldLoop();
})();
