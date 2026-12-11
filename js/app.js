(function () {
  const {
    CATEGORIES,
    FORCES,
    PATTERNS,
    MAP_EDGES,
    EXTERNAL_FORCE_TAGS,
    TOURS,
    CBOACR_SCENARIOS
  } = window.CBOACR_DATA;

  const patternMap = new Map(PATTERNS.map(p => [p.id, p]));
  const forceMap = new Map(FORCES.map(f => [f.id, f]));

  const appState = {
    activeSection: "cboacr",
    cboacrScenario: "joe",
    activePillar: "behavior",
    customCombo: {
      customer: "two-way-non-anonymous",
      behavior: "wizard",
      aid: "decision-helper",
      channel: "always-up-service",
      relationship: "trusted-online-brand"
    },
    selectedPatternId: "wizard",
    trail: ["wizard"],
    mapCatFilter: "all",
    mapForceFilter: "all",
    showEdgeForces: true,
    showTemplateLinks: false,
    zoom: 1,
    activeTour: null,
    tourStepIndex: 0,
    catalogCat: "all",
    catalogConf: "all",
    builderForces: new Set(["TIME", "COGN", "TRUST", "COST"])
  };

  // ---------- Helpers ----------
  function esc(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function confLabel(c) {
    if (c === "**") return "** Fact (Established)";
    if (c === "*") return "* Valid (Refining Forces)";
    return "Unrated (Exploratory)";
  }

  function getActiveEdges() {
    return appState.showTemplateLinks
      ? MAP_EDGES
      : MAP_EDGES.filter(e => e.kind === "fig2");
  }

  function getNeighbors(patternId) {
    const out = new Set();
    getActiveEdges().forEach(e => {
      if (e.from === patternId) out.add(e.to);
      if (e.to === patternId) out.add(e.from);
    });
    const pat = patternMap.get(patternId);
    if (pat) pat.relatedPatterns.forEach(r => out.add(r));
    out.delete(patternId);
    return out;
  }

  // ---------- Section Routing ----------
  function switchSection(sec, pushHash = true) {
    appState.activeSection = sec;
    document.querySelectorAll(".page-section").forEach(el => {
      el.classList.toggle("active", el.id === `section-${sec}`);
    });
    document.querySelectorAll(".nav-btn").forEach(btn => {
      btn.classList.toggle("active", btn.dataset.section === sec);
    });
    if (pushHash) {
      const targetHash = sec === "map" && appState.selectedPatternId
        ? `#map/${appState.selectedPatternId}`
        : `#${sec}`;
      if (window.location.hash !== targetHash) {
        history.replaceState(null, "", targetHash);
      }
    }
    if (sec === "map") {
      renderMap();
      renderInspector(appState.selectedPatternId);
    }
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function selectPatternOnMap(patternId, options = {}) {
    const { addToTrail = true, switchToMap = true, tourNote = null } = options;
    if (!patternMap.has(patternId)) return;
    appState.selectedPatternId = patternId;
    if (addToTrail) {
      const last = appState.trail[appState.trail.length - 1];
      if (last !== patternId) {
        appState.trail.push(patternId);
        if (appState.trail.length > 10) appState.trail.shift();
      }
    }
    if (switchToMap && appState.activeSection !== "map") {
      switchSection("map", false);
    }
    history.replaceState(null, "", `#map/${patternId}`);
    renderTrail();
    renderMap();
    renderInspector(patternId, tourNote);
  }

  // ---------- Section 1: CBOACR Explorer ----------
  function renderCboacr() {
    const sentenceEl = document.getElementById("cboacrSentence");
    const pillarsEl = document.getElementById("cboacrPillars");
    const detailEl = document.getElementById("cboacrDetailBox");

    if (appState.cboacrScenario === "custom") {
      const cPat = patternMap.get(appState.customCombo.customer);
      const bPat = patternMap.get(appState.customCombo.behavior);
      const aPat = patternMap.get(appState.customCombo.aid);
      const chPat = patternMap.get(appState.customCombo.channel);
      const rPat = patternMap.get(appState.customCombo.relationship);

      const optsFor = (cat, current) =>
        PATTERNS.filter(p => p.category === cat)
          .map(p => `<option value="${p.id}" ${p.id === current ? "selected" : ""}>${esc(p.name)}</option>`)
          .join("");

      sentenceEl.innerHTML = `
        <div>
          <span class="tok tok-customer" data-pillar="customer">${esc(cPat.name)}</span>
          engages in
          <span class="tok tok-behavior" data-pillar="behavior">${esc(bPat.name)}</span>
          to <span class="tok tok-objective">satisfy self-service objectives</span>
          with <span class="tok tok-aid" data-pillar="aid">${esc(aPat.name)}</span>
          on <span class="tok tok-channel" data-pillar="channel">${esc(chPat.name)}</span>
          to build <span class="tok tok-relationship" data-pillar="relationship">${esc(rPat.name)}</span>.
        </div>
        <div class="custom-sentence-controls">
          <label>Customer <select data-combo="customer">${optsFor("customer", appState.customCombo.customer)}</select></label>
          <label>Behavior <select data-combo="behavior">${optsFor("behavior", appState.customCombo.behavior)}</select></label>
          <label>Aid <select data-combo="aid">${optsFor("aid", appState.customCombo.aid)}</select></label>
          <label>Channel <select data-combo="channel">${optsFor("channel", appState.customCombo.channel)}</select></label>
          <label>Relationship <select data-combo="relationship">${optsFor("relationship", appState.customCombo.relationship)}</select></label>
        </div>
      `;
      sentenceEl.querySelectorAll("[data-combo]").forEach(sel => {
        sel.onchange = () => {
          appState.customCombo[sel.dataset.combo] = sel.value;
          appState.activePillar = sel.dataset.combo;
          renderCboacr();
        };
      });
    } else {
      const sc = CBOACR_SCENARIOS[appState.cboacrScenario];
      sentenceEl.innerHTML = `
        <span class="tok tok-customer" data-pillar="customer">${esc(sc.customer)}</span>
        <span class="tok tok-behavior" data-pillar="behavior">${esc(sc.behavior)}</span>
        <span class="tok tok-objective">${esc(sc.objective)}</span>
        <span class="tok tok-aid" data-pillar="aid">${esc(sc.aid)}</span>
        <span class="tok tok-channel" data-pillar="channel">${esc(sc.channel)}</span>
        <span class="tok tok-relationship" data-pillar="relationship">${esc(sc.relationship)}</span>.
      `;
    }

    sentenceEl.querySelectorAll("[data-pillar]").forEach(tok => {
      tok.onclick = () => {
        appState.activePillar = tok.dataset.pillar;
        renderCboacr();
      };
    });

    const order = ["customer", "behavior", "aid", "channel", "relationship"];
    pillarsEl.innerHTML = order.map(catId => {
      const cat = CATEGORIES[catId];
      const count = PATTERNS.filter(p => p.category === catId).length;
      return `
        <button class="pillar-card ${appState.activePillar === catId ? "active" : ""}" data-cat="${catId}">
          <div class="pillar-head">
            <strong>${cat.short}</strong>
            <span class="pillar-count">${count}</span>
          </div>
          <p>${esc(cat.discipline)}</p>
        </button>
      `;
    }).join("");

    pillarsEl.querySelectorAll(".pillar-card").forEach(card => {
      card.onclick = () => {
        appState.activePillar = card.dataset.cat;
        renderCboacr();
      };
    });

    const activeCat = CATEGORIES[appState.activePillar];
    const catPatterns = PATTERNS.filter(p => p.category === appState.activePillar);
    detailEl.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;">
        <div>
          <span class="cat-badge ${activeCat.id}">${activeCat.name}</span>
          <strong style="margin-left:8px;font-size:0.95rem;">Discipline: ${esc(activeCat.discipline)}</strong>
        </div>
        <button class="btn-xs" id="pillarFilterMapBtn">Highlight on Pattern Map &rarr;</button>
      </div>
      <p style="margin:8px 0 6px;font-size:0.88rem;color:var(--ink-muted);">${esc(activeCat.description)}</p>
      <div class="pillar-pattern-links">
        ${catPatterns.map(p => `<button class="rel-chip" data-open-map="${p.id}">${esc(p.number)} ${esc(p.name)}</button>`).join("")}
      </div>
    `;
    detailEl.querySelector("#pillarFilterMapBtn").onclick = () => {
      appState.mapCatFilter = activeCat.id;
      syncMapFilterChips();
      switchSection("map");
    };
    detailEl.querySelectorAll("[data-open-map]").forEach(btn => {
      btn.onclick = () => selectPatternOnMap(btn.dataset.openMap);
    });
  }

  function renderHomeStories() {
    const el = document.getElementById("homeStoryCards");
    el.innerHTML = TOURS.map(t => `
      <div class="story-card">
        <div>
          <strong>${esc(t.title)}</strong>
          <small>${esc(t.summary)}</small>
        </div>
        <button class="btn-xs primary" data-start-tour="${t.id}">Walk Map &rarr;</button>
      </div>
    `).join("");
    el.querySelectorAll("[data-start-tour]").forEach(btn => {
      btn.onclick = () => startTour(btn.dataset.startTour);
    });
  }

  // ---------- Section 2: Interactive SVG Pattern Map ----------
  function populateMapControls() {
    const forceSel = document.getElementById("mapForceFilter");
    FORCES.forEach(f => {
      const opt = document.createElement("option");
      opt.value = f.id;
      opt.textContent = `${f.id} — ${f.name}`;
      forceSel.appendChild(opt);
    });
    forceSel.onchange = () => {
      appState.mapForceFilter = forceSel.value;
      renderMap();
    };

    const tourSel = document.getElementById("mapTourSelect");
    TOURS.forEach(t => {
      const opt = document.createElement("option");
      opt.value = t.id;
      opt.textContent = t.title;
      tourSel.appendChild(opt);
    });
    tourSel.onchange = () => {
      if (tourSel.value) startTour(tourSel.value);
      else stopTour();
    };
  }

  function syncMapFilterChips() {
    document.querySelectorAll("[data-map-cat]").forEach(btn => {
      btn.classList.toggle("active", btn.dataset.mapCat === appState.mapCatFilter);
    });
  }

  function startTour(tourId) {
    const tour = TOURS.find(t => t.id === tourId);
    if (!tour) return;
    appState.activeTour = tour;
    appState.tourStepIndex = 0;
    appState.trail = [tour.steps[0].patternId];
    document.getElementById("mapTourSelect").value = tourId;
    document.getElementById("tourPrevBtn").classList.remove("hidden");
    document.getElementById("tourNextBtn").classList.remove("hidden");
    switchSection("map", false);
    const step = tour.steps[0];
    selectPatternOnMap(step.patternId, {
      addToTrail: false,
      switchToMap: false,
      tourNote: `Tour Step 1/${tour.steps.length}: ${step.note}`
    });
  }

  function stopTour() {
    appState.activeTour = null;
    appState.tourStepIndex = 0;
    document.getElementById("mapTourSelect").value = "";
    document.getElementById("tourPrevBtn").classList.add("hidden");
    document.getElementById("tourNextBtn").classList.add("hidden");
    renderInspector(appState.selectedPatternId);
    renderMap();
  }

  function stepTour(delta) {
    if (!appState.activeTour) return;
    const nextIdx = appState.tourStepIndex + delta;
    if (nextIdx < 0 || nextIdx >= appState.activeTour.steps.length) return;
    appState.tourStepIndex = nextIdx;
    const step = appState.activeTour.steps[nextIdx];
    selectPatternOnMap(step.patternId, {
      addToTrail: true,
      switchToMap: false,
      tourNote: `Tour Step ${nextIdx + 1}/${appState.activeTour.steps.length}: ${step.note}`
    });
  }

  function renderTrail() {
    const crumbsEl = document.getElementById("traversalCrumbs");
    if (!appState.trail.length) {
      crumbsEl.innerHTML = `<span style="font-size:0.78rem;color:var(--ink-soft);">Empty trail</span>`;
      return;
    }
    crumbsEl.innerHTML = appState.trail.map((id, i) => {
      const p = patternMap.get(id);
      const isCur = i === appState.trail.length - 1;
      return `${i > 0 ? '<span class="crumb-sep">&rarr;</span>' : ""}<button class="crumb-btn ${isCur ? "current" : ""}" data-trail-idx="${i}">${esc(p.name)}</button>`;
    }).join("");
    crumbsEl.querySelectorAll("[data-trail-idx]").forEach(btn => {
      btn.onclick = () => {
        const idx = Number(btn.dataset.trailIdx);
        appState.trail = appState.trail.slice(0, idx + 1);
        selectPatternOnMap(appState.trail[idx], { addToTrail: false, switchToMap: false });
      };
    });
  }

  function nodeShapeSvg(p) {
    const cat = CATEGORIES[p.category];
    const fill = cat.fill;
    const stroke = cat.stroke;
    switch (cat.shape) {
      case "oval":
        return `<ellipse class="node-shape" cx="0" cy="0" rx="60" ry="35" fill="${fill}" stroke="${stroke}" stroke-width="2" />`;
      case "rect":
        return `<rect class="node-shape" x="-56" y="-31" width="112" height="62" rx="7" fill="${fill}" stroke="${stroke}" stroke-width="2" />`;
      case "pentagon":
        return `<polygon class="node-shape" points="0,-42 54,-12 34,38 -34,38 -54,-12" fill="${fill}" stroke="${stroke}" stroke-width="2" />`;
      case "triangle":
        return `<polygon class="node-shape" points="0,-44 58,36 -58,36" fill="${fill}" stroke="${stroke}" stroke-width="2" />`;
      case "star":
        return `<polygon class="node-shape" points="0,-50 18,-20 58,-18 28,9 38,48 0,27 -38,48 -28,9 -58,-18 -18,-20" fill="${fill}" stroke="${stroke}" stroke-width="2" />`;
      default:
        return `<circle class="node-shape" r="36" fill="${fill}" stroke="${stroke}" stroke-width="2" />`;
    }
  }

  function computeEdgePath(edge, p1, p2) {
    if (edge.curve === "topArc") {
      return `M ${p1.x} ${p1.y - 36} C ${p1.x + 80} 14, ${p2.x - 80} 14, ${p2.x} ${p2.y - 36}`;
    }
    if (edge.curve === "bottomArc") {
      return `M ${p1.x} ${p1.y + 34} L ${p1.x} 615 L ${p2.x} 615 L ${p2.x} ${p2.y + 34}`;
    }
    const dx = p2.x - p1.x;
    const dy = p2.y - p1.y;
    const dist = Math.hypot(dx, dy) || 1;
    const pad1 = 42;
    const pad2 = 44;
    const x1 = p1.x + (dx / dist) * pad1;
    const y1 = p1.y + (dy / dist) * pad1;
    const x2 = p2.x - (dx / dist) * pad2;
    const y2 = p2.y - (dy / dist) * pad2;
    return `M ${x1.toFixed(1)} ${y1.toFixed(1)} L ${x2.toFixed(1)} ${y2.toFixed(1)}`;
  }

  function renderMap() {
    const svg = document.getElementById("patternMapSvg");
    const selId = appState.selectedPatternId;
    const neighbors = selId ? getNeighbors(selId) : new Set();
    const edges = getActiveEdges();
    const catFilter = appState.mapCatFilter;
    const forceFilter = appState.mapForceFilter;

    const matchesFilter = (p) => {
      const catOk = catFilter === "all" || p.category === catFilter;
      const forceOk = forceFilter === "all" || p.forces.includes(forceFilter);
      return catOk && forceOk;
    };

    const hasActiveFilter = catFilter !== "all" || forceFilter !== "all";
    const statusNote = document.getElementById("mapStatusNote");
    if (forceFilter !== "all") {
      const cnt = PATTERNS.filter(matchesFilter).length;
      statusNote.textContent = `Showing ${cnt} pattern(s) addressing force ${forceFilter} (${forceMap.get(forceFilter).name})`;
    } else if (catFilter !== "all") {
      statusNote.textContent = `Highlighting ${CATEGORIES[catFilter].name}`;
    } else if (selId) {
      statusNote.textContent = `Selected: ${patternMap.get(selId).name} · Blue links = direct connections`;
    } else {
      statusNote.textContent = "Click any pattern node to inspect & run its interactive demo";
    }

    let html = `
      <defs>
        <marker id="arrowDark" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path d="M 0 1 L 10 5 L 0 9 z" fill="#475569" />
        </marker>
        <marker id="arrowBlue" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto-start-reverse">
          <path d="M 0 1 L 10 5 L 0 9 z" fill="#2563eb" />
        </marker>
        <marker id="arrowForce" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto">
          <path d="M 0 2 L 10 5 L 0 8 z" fill="#64748b" />
        </marker>
      </defs>
    `;

    // External Force Annotations
    if (appState.showEdgeForces) {
      EXTERNAL_FORCE_TAGS.forEach(tag => {
        const p = patternMap.get(tag.target);
        if (!p) return;
        const tx = p.x + tag.dx;
        const ty = p.y + tag.dy;
        const dim = hasActiveFilter && !matchesFilter(p);
        html += `
          <g class="${dim ? "dimmed" : ""}" style="opacity:${dim ? 0.18 : 0.85};">
            <line x1="${tx}" y1="${ty}" x2="${p.x + (tag.dx > 0 ? 34 : tag.dx < -30 ? -34 : 0)}" y2="${p.y + (tag.dy > 20 ? 28 : tag.dy < -20 ? -28 : 0)}" stroke="#94a3b8" stroke-width="1.1" stroke-dasharray="3 3" marker-end="url(#arrowForce)" />
            <text x="${tx}" y="${ty}" text-anchor="middle" font-size="8.8" font-family="ui-monospace, monospace" font-weight="700" fill="#475569">${esc(tag.label)}</text>
          </g>
        `;
      });
    }

    // Edges
    edges.forEach(edge => {
      const p1 = patternMap.get(edge.from);
      const p2 = patternMap.get(edge.to);
      if (!p1 || !p2) return;
      const d = computeEdgePath(edge, p1, p2);
      const isConnected = selId && (edge.from === selId || edge.to === selId);
      const isDim = hasActiveFilter
        ? !(matchesFilter(p1) && matchesFilter(p2))
        : (selId && !isConnected);
      const markerEnd = isConnected ? "url(#arrowBlue)" : "url(#arrowDark)";
      const markerStart = edge.bidir ? (isConnected ? "url(#arrowBlue)" : "url(#arrowDark)") : "";
      const dash = edge.kind === "template" ? 'stroke-dasharray="5 4"' : "";

      html += `<path class="map-edge ${isConnected ? "highlighted" : ""} ${isDim ? "dimmed" : ""}" d="${d}" fill="none" stroke="${edge.kind === "template" ? "#94a3b8" : "#475569"}" stroke-width="1.6" marker-end="${markerEnd}" ${markerStart ? `marker-start="${markerStart}"` : ""} ${dash} />`;

      if (appState.showEdgeForces && edge.forces) {
        const mx = (p1.x + p2.x) / 2 + (edge.labelDx || 0);
        const my = (edge.curve === "bottomArc" ? 609 : (p1.y + p2.y) / 2 - 4) + (edge.labelDy || 0);
        html += `<text class="map-edge-label ${isDim ? "dimmed" : ""}" x="${mx}" y="${my}" text-anchor="middle" stroke="#fcfdff" stroke-width="3" paint-order="stroke">${esc(edge.forces)}</text>`;
      }
    });

    // Tour overlay path if active
    if (appState.activeTour) {
      const steps = appState.activeTour.steps;
      for (let i = 0; i < steps.length - 1; i++) {
        const a = patternMap.get(steps[i].patternId);
        const b = patternMap.get(steps[i + 1].patternId);
        html += `<line x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}" stroke="#f59e0b" stroke-width="3.2" stroke-dasharray="7 4" opacity="0.75" pointer-events="none" />`;
      }
    }

    // Nodes
    PATTERNS.forEach(p => {
      const cat = CATEGORIES[p.category];
      const isSel = p.id === selId;
      const isNbr = neighbors.has(p.id);
      const isDim = hasActiveFilter
        ? !matchesFilter(p)
        : (selId && !isSel && !isNbr && !(appState.activeTour && appState.activeTour.steps.some(s => s.patternId === p.id)));

      const lines = p.shortLabel.split("\n");
      const textYOffset = cat.shape === "triangle" ? 10 : 0;
      const startY = textYOffset - ((lines.length - 1) * 6.5);

      let tourBadge = "";
      if (appState.activeTour) {
        const idx = appState.activeTour.steps.findIndex(s => s.patternId === p.id);
        if (idx !== -1) {
          tourBadge = `<circle cx="42" cy="-30" r="11" fill="#f59e0b" stroke="#fff" stroke-width="2" /><text x="42" y="-26.5" text-anchor="middle" font-size="10" font-weight="800" fill="#fff">${idx + 1}</text>`;
        }
      }

      html += `
        <g class="map-node ${isSel ? "selected" : ""} ${isNbr ? "neighbor" : ""} ${isDim ? "dimmed" : ""}" transform="translate(${p.x}, ${p.y})" data-node-id="${p.id}" tabindex="0" role="button" aria-label="${esc(p.name)} (${cat.short} pattern)">
          ${nodeShapeSvg(p)}
          <text text-anchor="middle" font-size="10.8" font-weight="700" fill="${cat.ink}">
            ${lines.map((ln, idx) => `<tspan x="0" y="${startY + idx * 13}">${esc(ln)}</tspan>`).join("")}
          </text>
          ${tourBadge}
        </g>
      `;
    });

    svg.innerHTML = html;
    svg.style.transform = `scale(${appState.zoom})`;
    document.getElementById("zoomResetBtn").textContent = `${Math.round(appState.zoom * 100)}%`;

    svg.querySelectorAll(".map-node").forEach(node => {
      const activate = () => selectPatternOnMap(node.dataset.nodeId, { switchToMap: false });
      node.onclick = activate;
      node.onkeydown = (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); activate(); } };
    });
  }

  // ---------- Pattern Inspector & Live Demo ----------
  function renderInspector(patternId, tourNote = null) {
    const el = document.getElementById("patternInspector");
    const p = patternMap.get(patternId) || PATTERNS[0];
    const cat = CATEGORIES[p.category];
    const relatedObjs = [...getNeighbors(p.id)].map(id => patternMap.get(id)).filter(Boolean);

    el.innerHTML = `
      ${tourNote ? `<div class="demo-alert warn" style="margin-top:0;margin-bottom:10px;"><strong>${esc(appState.activeTour.title)}</strong><br>${esc(tourNote)}</div>` : ""}
      <div class="inspector-badges">
        <span class="cat-badge ${cat.id}">${esc(p.number)} · ${esc(cat.name)}</span>
        <span class="conf-badge" title="Paper confidence rating">${esc(confLabel(p.confidence))}</span>
      </div>
      <h3 class="inspector-title">${esc(p.name)}</h3>
      <p class="inspector-context"><strong>Context:</strong> ${esc(p.context)}</p>

      <div class="spec-block">
        <h4>Problem</h4>
        <p>${esc(p.problem)}</p>
      </div>

      <div class="spec-block spec-solution">
        <h4>Solution</h4>
        <p>${esc(p.solution)}</p>
      </div>

      <div class="spec-block">
        <h4>Forces Resolved</h4>
        <div class="force-pills">
          ${p.forces.map(fid => {
            const f = forceMap.get(fid);
            return `<button class="force-pill" data-filter-force="${fid}" title="${esc(f ? f.description : fid)}">${esc(fid)}${f ? ` · ${esc(f.name)}` : ""}</button>`;
          }).join("")}
        </div>
      </div>

      <!-- Live Interactive JavaScript Demo -->
      <div class="demo-box" style="margin:14px 0;">
        <div class="demo-box-header">
          <strong>Interactive UI: ${esc(p.demoTitle)}</strong>
          <span class="demo-tag">Live JS</span>
        </div>
        <div id="inspectorDemoMount"></div>
      </div>

      <div class="spec-block">
        <h4>Traverse Connected &amp; Related Patterns</h4>
        <div class="related-chips">
          ${relatedObjs.map(rp => `<button class="rel-chip" data-jump-pat="${rp.id}">&rarr; ${esc(rp.name)} <span style="opacity:0.6;font-size:0.7rem;">(${esc(CATEGORIES[rp.category].short)})</span></button>`).join("")}
        </div>
      </div>

      <details style="margin-top:10px;border-top:1px solid var(--border);padding-top:10px;">
        <summary style="cursor:pointer;font-weight:700;font-size:0.84rem;color:var(--ink-muted);">Full Paper Details (Example, Known Uses &amp; Negative Consequences)</summary>
        <div style="margin-top:10px;">
          <div class="spec-block"><h4>Paper Example</h4><p>${esc(p.example)}</p></div>
          <div class="spec-block"><h4>Solution Example</h4><p>${esc(p.solutionExample)}</p></div>
          <div class="spec-block"><h4>Resulting Context</h4><p>${esc(p.resultingContext)}</p></div>
          <div class="spec-block"><h4>Known Uses</h4><p>${esc(p.knownUses)}</p></div>
          <div class="spec-block spec-callout"><h4>Negative Consequences &amp; Mitigation</h4><p>${esc(p.negativeConsequences)}</p></div>
        </div>
      </details>
    `;

    window.PATTERN_DEMOS.mount(p.id, el.querySelector("#inspectorDemoMount"));

    el.querySelectorAll("[data-jump-pat]").forEach(btn => {
      btn.onclick = () => selectPatternOnMap(btn.dataset.jumpPat, { switchToMap: false });
    });
    el.querySelectorAll("[data-filter-force]").forEach(btn => {
      btn.onclick = () => {
        appState.mapForceFilter = btn.dataset.filterForce;
        document.getElementById("mapForceFilter").value = btn.dataset.filterForce;
        renderMap();
      };
    });
  }

  // ---------- Section 3: Catalog & Modal ----------
  function renderCatalog() {
    const grid = document.getElementById("catalogGrid");
    const items = PATTERNS.filter(p => {
      const catOk = appState.catalogCat === "all" || p.category === appState.catalogCat;
      const confOk = appState.catalogConf === "all" || p.confidence === appState.catalogConf;
      return catOk && confOk;
    });

    grid.innerHTML = items.map(p => {
      const cat = CATEGORIES[p.category];
      return `
        <article class="pattern-card">
          <div class="inspector-badges" style="margin-bottom:0;">
            <span class="cat-badge ${cat.id}">${esc(p.number)} · ${esc(cat.short)}</span>
            <span class="conf-badge">${esc(p.confidence === "unrated" ? "Exploratory" : p.confidence)}</span>
          </div>
          <h3>${esc(p.name)}</h3>
          <p><strong>Problem:</strong> ${esc(p.problem)}</p>
          <p><strong>Demo:</strong> ${esc(p.demoTitle)}</p>
          <div class="force-pills">
            ${p.forces.map(f => `<span class="force-pill" style="cursor:default;">${esc(f)}</span>`).join("")}
          </div>
          <div class="pattern-card-footer">
            <button class="btn-xs primary" data-open-modal="${p.id}">Open Demo &amp; Spec</button>
            <button class="btn-xs" data-open-on-map="${p.id}">Map &rarr;</button>
          </div>
        </article>
      `;
    }).join("");

    grid.querySelectorAll("[data-open-modal]").forEach(btn => {
      btn.onclick = () => openPatternModal(btn.dataset.openModal);
    });
    grid.querySelectorAll("[data-open-on-map]").forEach(btn => {
      btn.onclick = () => selectPatternOnMap(btn.dataset.openOnMap);
    });
  }

  function openPatternModal(patternId) {
    const p = patternMap.get(patternId);
    if (!p) return;
    const cat = CATEGORIES[p.category];
    const modal = document.getElementById("demoModal");
    document.getElementById("modalTitle").textContent = `${p.number} ${p.name} — ${cat.name}`;
    const body = document.getElementById("modalBody");
    body.innerHTML = `
      <p style="margin-top:0;font-size:0.9rem;color:var(--ink-muted);"><strong>Context:</strong> ${esc(p.context)}</p>
      <div class="spec-block"><h4>Problem</h4><p>${esc(p.problem)}</p></div>
      <div class="spec-block spec-solution"><h4>Solution</h4><p>${esc(p.solution)}</p></div>
      <div class="demo-box" style="margin:14px 0;">
        <div class="demo-box-header"><strong>Interactive UI: ${esc(p.demoTitle)}</strong><span class="demo-tag">Live JS</span></div>
        <div id="modalDemoMount"></div>
      </div>
      <div class="spec-block"><h4>Example &amp; Known Uses</h4><p>${esc(p.example)} <em>Known uses:</em> ${esc(p.knownUses)}</p></div>
      <div class="spec-block spec-callout"><h4>Negative Consequences &amp; Mitigation</h4><p>${esc(p.negativeConsequences)}</p></div>
    `;
    window.PATTERN_DEMOS.mount(p.id, body.querySelector("#modalDemoMount"));
    document.getElementById("modalOpenOnMapBtn").onclick = () => {
      closeModal();
      selectPatternOnMap(p.id);
    };
    modal.classList.remove("hidden");
  }

  function closeModal() {
    document.getElementById("demoModal").classList.add("hidden");
  }

  // ---------- Section 4: Forces & Architecture Builder ----------
  function renderForcesAndBuilder() {
    const listEl = document.getElementById("forcesList");
    listEl.innerHTML = FORCES.map(f => {
      const pats = PATTERNS.filter(p => p.forces.includes(f.id));
      return `
        <div class="force-item">
          <div class="force-item-head">
            <strong><code>${esc(f.id)}</code> · ${esc(f.name)}</strong>
            <button class="btn-xs" data-force-map="${f.id}">Filter on Map (${pats.length})</button>
          </div>
          <p>${esc(f.description)} <em>Example: ${esc(f.example)}</em></p>
          <div class="related-chips">
            ${pats.map(p => `<button class="rel-chip" data-jump-pat="${p.id}">${esc(p.name)}</button>`).join("") || `<span style="font-size:0.76rem;color:var(--ink-soft);">Implicit systemic force</span>`}
          </div>
        </div>
      `;
    }).join("");

    listEl.querySelectorAll("[data-force-map]").forEach(btn => {
      btn.onclick = () => {
        appState.mapForceFilter = btn.dataset.forceMap;
        document.getElementById("mapForceFilter").value = btn.dataset.forceMap;
        switchSection("map");
      };
    });
    listEl.querySelectorAll("[data-jump-pat]").forEach(btn => {
      btn.onclick = () => selectPatternOnMap(btn.dataset.jumpPat);
    });

    const picksEl = document.getElementById("builderForcePicks");
    picksEl.innerHTML = FORCES.map(f => `
      <label class="force-check" title="${esc(f.description)}">
        <input type="checkbox" value="${f.id}" ${appState.builderForces.has(f.id) ? "checked" : ""} />
        <span><strong>${f.id}</strong> · ${esc(f.name)}</span>
      </label>
    `).join("");

    picksEl.querySelectorAll("input").forEach(chk => {
      chk.onchange = () => {
        if (chk.checked) appState.builderForces.add(chk.value);
        else appState.builderForces.delete(chk.value);
        renderBuilderOutput();
      };
    });

    renderBuilderOutput();
  }

  function renderBuilderOutput() {
    const out = document.getElementById("builderOutput");
    const chosen = [...appState.builderForces];
    if (!chosen.length) {
      out.innerHTML = `<div class="demo-alert info">Select one or more forces above (or a domain preset) to synthesize your CBOACR architecture stack.</div>`;
      return;
    }

    const scored = PATTERNS.map(p => ({
      pattern: p,
      hits: p.forces.filter(f => appState.builderForces.has(f))
    }))
      .filter(x => x.hits.length > 0)
      .sort((a, b) => b.hits.length - a.hits.length);

    const byCat = ["customer", "behavior", "aid", "channel", "relationship"].map(catId => ({
      cat: CATEGORIES[catId],
      items: scored.filter(s => s.pattern.category === catId)
    })).filter(g => g.items.length > 0);

    out.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:10px;flex-wrap:wrap;">
        <strong>Recommended CBOACR Architecture (${scored.length} matching patterns)</strong>
        <button class="btn-xs primary" id="builderWalkFirst">Inspect Top Pattern on Map &rarr;</button>
      </div>
      ${byCat.map(g => `
        <div class="stack-group">
          <strong style="color:${g.cat.ink}">${g.cat.name}</strong>
          <div class="related-chips">
            ${g.items.map(it => `<button class="rel-chip" data-jump-pat="${it.pattern.id}">${esc(it.pattern.name)} <small style="opacity:0.7;">(${it.hits.join(", ")})</small></button>`).join("")}
          </div>
        </div>
      `).join("")}
    `;

    out.querySelectorAll("[data-jump-pat]").forEach(btn => {
      btn.onclick = () => selectPatternOnMap(btn.dataset.jumpPat);
    });
    const walkBtn = out.querySelector("#builderWalkFirst");
    if (walkBtn && scored[0]) {
      walkBtn.onclick = () => selectPatternOnMap(scored[0].pattern.id);
    }
  }

  // ---------- Global Search ----------
  function setupSearch() {
    const input = document.getElementById("globalSearch");
    const dd = document.getElementById("searchResults");

    const runSearch = () => {
      const q = input.value.trim().toLowerCase();
      if (!q) { dd.classList.add("hidden"); return; }

      const patHits = PATTERNS.filter(p =>
        p.name.toLowerCase().includes(q) ||
        p.problem.toLowerCase().includes(q) ||
        p.example.toLowerCase().includes(q) ||
        p.knownUses.toLowerCase().includes(q) ||
        p.forces.some(f => f.toLowerCase().includes(q))
      ).slice(0, 7);

      const forceHits = FORCES.filter(f =>
        f.id.toLowerCase().includes(q) || f.name.toLowerCase().includes(q)
      ).slice(0, 4);

      if (!patHits.length && !forceHits.length) {
        dd.innerHTML = `<div style="padding:10px;font-size:0.84rem;color:var(--ink-soft);">No matching patterns or forces found.</div>`;
      } else {
        dd.innerHTML =
          patHits.map(p => `
            <button class="search-item" data-sr-pat="${p.id}">
              <div><strong>${esc(p.number)} ${esc(p.name)}</strong><small>${esc(p.problem.slice(0, 72))}...</small></div>
              <span class="cat-badge ${p.category}">${esc(CATEGORIES[p.category].short)}</span>
            </button>
          `).join("") +
          forceHits.map(f => `
            <button class="search-item" data-sr-force="${f.id}">
              <div><strong>Force: ${esc(f.id)} · ${esc(f.name)}</strong><small>${esc(f.description)}</small></div>
              <span class="conf-badge">Force</span>
            </button>
          `).join("");
      }
      dd.classList.remove("hidden");

      dd.querySelectorAll("[data-sr-pat]").forEach(btn => {
        btn.onclick = () => {
          dd.classList.add("hidden");
          input.value = "";
          selectPatternOnMap(btn.dataset.srPat);
        };
      });
      dd.querySelectorAll("[data-sr-force]").forEach(btn => {
        btn.onclick = () => {
          dd.classList.add("hidden");
          input.value = "";
          appState.mapForceFilter = btn.dataset.srForce;
          document.getElementById("mapForceFilter").value = btn.dataset.srForce;
          switchSection("map");
        };
      });
    };

    input.oninput = runSearch;
    input.onfocus = runSearch;
    document.addEventListener("click", (e) => {
      if (!e.target.closest(".search-wrap") && !e.target.closest("#searchResults")) {
        dd.classList.add("hidden");
      }
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "/" && document.activeElement.tagName !== "INPUT" && document.activeElement.tagName !== "TEXTAREA") {
        e.preventDefault();
        input.focus();
      } else if (e.key === "Escape") {
        dd.classList.add("hidden");
        closeModal();
      }
    });
  }

  // ---------- Wire Events & Init ----------
  function init() {
    document.querySelectorAll(".nav-btn").forEach(btn => {
      btn.onclick = () => switchSection(btn.dataset.section);
    });
    document.querySelectorAll("[data-jump-section]").forEach(btn => {
      btn.onclick = () => switchSection(btn.dataset.jumpSection);
    });
    document.querySelector("[data-nav='cboacr']").onclick = (e) => {
      e.preventDefault();
      switchSection("cboacr");
    };

    document.querySelectorAll("[data-cboacr-scenario]").forEach(btn => {
      btn.onclick = () => {
        appState.cboacrScenario = btn.dataset.cboacrScenario;
        document.querySelectorAll("[data-cboacr-scenario]").forEach(b => b.classList.toggle("active", b === btn));
        renderCboacr();
      };
    });

    document.querySelectorAll("[data-map-cat]").forEach(btn => {
      btn.onclick = () => {
        appState.mapCatFilter = btn.dataset.mapCat;
        syncMapFilterChips();
        renderMap();
      };
    });

    document.getElementById("toggleEdgeForces").onchange = (e) => {
      appState.showEdgeForces = e.target.checked;
      renderMap();
    };
    document.getElementById("toggleAllRelated").onchange = (e) => {
      appState.showTemplateLinks = e.target.checked;
      renderMap();
    };
    document.getElementById("zoomInBtn").onclick = () => {
      appState.zoom = Math.min(1.6, +(appState.zoom + 0.15).toFixed(2));
      renderMap();
    };
    document.getElementById("zoomOutBtn").onclick = () => {
      appState.zoom = Math.max(0.7, +(appState.zoom - 0.15).toFixed(2));
      renderMap();
    };
    document.getElementById("zoomResetBtn").onclick = () => {
      appState.zoom = 1;
      renderMap();
    };
    document.getElementById("clearTrailBtn").onclick = () => {
      stopTour();
      appState.trail = appState.selectedPatternId ? [appState.selectedPatternId] : [];
      renderTrail();
    };
    document.getElementById("tourPrevBtn").onclick = () => stepTour(-1);
    document.getElementById("tourNextBtn").onclick = () => stepTour(1);

    // Catalog filters
    document.querySelectorAll("#catalogCatFilters [data-cat]").forEach(btn => {
      btn.onclick = () => {
        appState.catalogCat = btn.dataset.cat;
        document.querySelectorAll("#catalogCatFilters [data-cat]").forEach(b => b.classList.toggle("active", b === btn));
        renderCatalog();
      };
    });
    document.getElementById("catalogConfidenceFilter").onchange = (e) => {
      appState.catalogConf = e.target.value;
      renderCatalog();
    };

    // Architecture presets
    const presets = {
      utility: ["TIME", "COGN", "CPLX", "COMP", "TRUST"],
      banking: ["TRUST", "COST", "TERM", "COGN", "LEARN"],
      ticketing: ["TIME", "AIDS", "HETER", "TERM", "COMP"],
      egov: ["KNOW", "CPLX", "ASYNC", "TRUST", "HETER"]
    };
    document.querySelectorAll("[data-arch-preset]").forEach(btn => {
      btn.onclick = () => {
        appState.builderForces = new Set(presets[btn.dataset.archPreset] || []);
        renderForcesAndBuilder();
      };
    });

    document.getElementById("modalCloseBtn").onclick = closeModal;
    document.getElementById("demoModal").onclick = (e) => {
      if (e.target.id === "demoModal") closeModal();
    };

    populateMapControls();
    renderCboacr();
    renderHomeStories();
    renderTrail();
    renderMap();
    renderInspector(appState.selectedPatternId);
    renderCatalog();
    renderForcesAndBuilder();
    setupSearch();

    // Handle initial URL hash
    const hash = window.location.hash.replace(/^#/, "");
    if (hash.startsWith("map/")) {
      const pid = hash.slice(4);
      if (patternMap.has(pid)) selectPatternOnMap(pid, { addToTrail: true, switchToMap: true });
      else switchSection("map", false);
    } else if (["cboacr", "map", "catalog", "forces"].includes(hash)) {
      switchSection(hash, false);
    }
  }

  document.addEventListener("DOMContentLoaded", init);
})();
