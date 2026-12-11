window.PATTERN_DEMOS = (function () {
  function esc(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  // Persistent lightweight demo state across tabs within session
  const state = {
    journeyStep: 1,
    journeySaved: false,
    journeyData: { oldAddr: "14 Oak Street", newAddr: "88 Riverdale Ave", meter: "45820" },
    rememberCard: "Visa •••• 4242",
    rememberView: "Last 3 Months",
    rememberCount: 1,
    cacheEnabled: false,
    cachedBills: null,
    backendCalls: 0,
    backendOnline: true,
    outbox: [],
    notifications: [
      { id: 1, title: "Bill payment ($142.50) processing (~15m)", level: "urgent", time: "2m ago" },
      { id: 2, title: "Password updated successfully", level: "info", time: "5m ago" },
      { id: 3, title: "Green Tariff quote ready to review", level: "info", time: "12m ago" }
    ],
    smartDefaultView: "top10",
    smartClicks: { top10: 2, months3: 0, unpaid: 0, all: 0 }
  };

  const renderers = {
    "bulk-offline-template-service"(el) {
      const sampleCsv = "meter_id,location,reading_kwh\nMTR-101,North Warehouse,14250\nMTR-102,South Depot,9840\nMTR-103,East Office,bad_value\nMTR-104,West Plant,21090";
      el.innerHTML = `
        <p class="demo-caption">Simulate downloading a CSV template, editing readings offline (notice row 3 has an intentional error), validating, and submitting in one batch.</p>
        <div class="demo-row">
          <button class="btn-xs" data-act="dl">Download Sample CSV</button>
          <button class="btn-xs" data-act="fix">Fix Sample Errors</button>
          <button class="btn-xs primary" data-act="validate">Validate &amp; Submit Batch</button>
        </div>
        <textarea class="demo-textarea" rows="5" id="demoCsvInput">${sampleCsv}</textarea>
        <div id="demoCsvOut"></div>
      `;
      const ta = el.querySelector("#demoCsvInput");
      const out = el.querySelector("#demoCsvOut");
      el.querySelector('[data-act="dl"]').onclick = () => {
        out.innerHTML = `<div class="demo-alert info">Template header <code>meter_id,location,reading_kwh</code> prepared for offline spreadsheet editing.</div>`;
      };
      el.querySelector('[data-act="fix"]').onclick = () => {
        ta.value = "meter_id,location,reading_kwh\nMTR-101,North Warehouse,14250\nMTR-102,South Depot,9840\nMTR-103,East Office,11320\nMTR-104,West Plant,21090";
        out.innerHTML = `<div class="demo-alert info">Row 3 corrected to numeric reading <code>11320</code>. Click Validate &amp; Submit Batch.</div>`;
      };
      el.querySelector('[data-act="validate"]').onclick = () => {
        const lines = ta.value.trim().split(/\r?\n/).slice(1);
        const errs = [];
        let valid = 0;
        lines.forEach((line, idx) => {
          const cols = line.split(",");
          if (cols.length !== 3 || !/^MTR-\d+/i.test(cols[0].trim()) || !/^\d+$/.test(cols[2].trim())) {
            errs.push(`Row ${idx + 2}: "${esc(line)}"`);
          } else {
            valid++;
          }
        });
        if (errs.length) {
          out.innerHTML = `<div class="demo-alert err"><strong>Validation blocked batch</strong> (${valid} valid, ${errs.length} invalid):<br>${errs.join("<br>")}</div>`;
        } else {
          out.innerHTML = `<div class="demo-alert ok"><strong>Single-shot batch accepted!</strong> ${valid} meter readings submitted in 1 request instead of ${valid} separate web forms.</div>`;
        }
      };
    },

    "staged-journey"(el) {
      function draw() {
        const s = state.journeyStep;
        const labels = ["1. Old Address", "2. New Address", "3. Meter Read", "4. Confirm"];
        el.innerHTML = `
          <p class="demo-caption">Step through a multi-stage utility move-premises task. Pause mid-way to simulate interruption and resume from saved checkpoint.</p>
          <div class="step-bar">
            ${labels.map((l, i) => `<div class="step-pill ${i + 1 < s ? "done" : i + 1 === s ? "active" : ""}">${l}</div>`).join("")}
          </div>
          <div id="journeyBody" style="background:#fff;border:1px solid var(--border);padding:10px;border-radius:8px;margin-bottom:8px;">
            ${s === 1 ? `<label class="demo-row"><span>Old Address:</span><input class="demo-input" id="jOld" value="${esc(state.journeyData.oldAddr)}"></label>` : ""}
            ${s === 2 ? `<label class="demo-row"><span>New Address:</span><input class="demo-input" id="jNew" value="${esc(state.journeyData.newAddr)}"></label>` : ""}
            ${s === 3 ? `<label class="demo-row"><span>Closing Meter (kWh):</span><input class="demo-input" id="jMeter" value="${esc(state.journeyData.meter)}"></label>` : ""}
            ${s === 4 ? `<div><strong>Ready to submit:</strong> ${esc(state.journeyData.oldAddr)} &rarr; ${esc(state.journeyData.newAddr)} (Meter: ${esc(state.journeyData.meter)} kWh)</div>` : ""}
          </div>
          <div class="demo-row">
            <button class="btn-xs" data-act="prev" ${s === 1 ? "disabled" : ""}>&larr; Back</button>
            <button class="btn-xs primary" data-act="next">${s < 4 ? "Save &amp; Next &rarr;" : "Complete Journey"}</button>
            <button class="btn-xs" data-act="pause">Save &amp; Simulate Interruption</button>
          </div>
          ${state.journeySaved ? `<div class="demo-alert warn">Checkpoint saved at Step ${s}. State persisted—you can return later and resume right here!</div>` : ""}
          <div id="journeyDone"></div>
        `;
        const saveField = () => {
          const oldEl = el.querySelector("#jOld");
          const newEl = el.querySelector("#jNew");
          const mEl = el.querySelector("#jMeter");
          if (oldEl) state.journeyData.oldAddr = oldEl.value;
          if (newEl) state.journeyData.newAddr = newEl.value;
          if (mEl) state.journeyData.meter = mEl.value;
        };
        el.querySelector('[data-act="prev"]').onclick = () => { saveField(); state.journeyStep = Math.max(1, s - 1); state.journeySaved = false; draw(); };
        el.querySelector('[data-act="next"]').onclick = () => {
          saveField();
          state.journeySaved = false;
          if (s < 4) { state.journeyStep++; draw(); }
          else { el.querySelector("#journeyDone").innerHTML = `<div class="demo-alert ok">Journey completed! All 4 checkpoints verified. <button class="btn-xs" id="jReset">Restart</button></div>`; el.querySelector("#jReset").onclick = () => { state.journeyStep = 1; draw(); }; }
        };
        el.querySelector('[data-act="pause"]').onclick = () => { saveField(); state.journeySaved = true; draw(); };
      }
      draw();
    },

    "wizard"(el) {
      el.innerHTML = `
        <p class="demo-caption">Domain-aware Energy Plan Wizard: translates household traits into an optimal tariff and warns against rapid blind clicking.</p>
        <div class="demo-row">
          <label>Home Size: <select class="demo-select" id="wSize"><option value="apt">Apartment (Low)</option><option value="house" selected>Family House (Med)</option><option value="large">Large + EV (High)</option></select></label>
          <label>Priority: <select class="demo-select" id="wGoal"><option value="cost">Lowest Cost</option><option value="green">100% Renewable</option><option value="fixed">Price Stability</option></select></label>
        </div>
        <div class="demo-row">
          <label class="toggle-inline"><input type="checkbox" id="wAutoDetect" checked /> Auto-detect past meter profile (mitigates blind clicks)</label>
          <button class="btn-xs primary" id="wRun">Run Decision Model</button>
        </div>
        <div id="wOut"></div>
      `;
      const run = () => {
        const size = el.querySelector("#wSize").value;
        const goal = el.querySelector("#wGoal").value;
        const auto = el.querySelector("#wAutoDetect").checked;
        let plan = "Standard Saver Dual";
        let est = "$118/mo";
        if (goal === "green" && size === "large") { plan = "Eco EV Night-Charge 100% Wind"; est = "$164/mo (saves 22% off-peak)"; }
        else if (goal === "green") { plan = "Green Home 100% Solar/Wind"; est = "$112/mo"; }
        else if (goal === "fixed") { plan = "24-Month Price Lock Shield"; est = "$124/mo"; }
        else if (size === "apt") { plan = "Compact Urban Flex"; est = "$76/mo"; }
        el.querySelector("#wOut").innerHTML = `
          <div class="demo-alert ok"><strong>Recommended Plan:</strong> ${plan} — Estimated ${est}</div>
          ${!auto ? `<div class="demo-alert warn">Warning: Auto-detection disabled. Please review tariff exit fees before confirming so rapid clicking doesn't select an ill-suited plan.</div>` : ""}
        `;
      };
      el.querySelector("#wRun").onclick = run;
      run();
    },

    "power-users"(el) {
      el.innerHTML = `
        <p class="demo-caption">Compare standard 4-step bill checkout vs. Power User 1-Click bypass (with safety guard for irreversible actions).</p>
        <div class="demo-row">
          <label class="toggle-inline"><input type="checkbox" id="puMode" /> Enable Power User 1-Click Mode</label>
          <label class="toggle-inline"><input type="checkbox" id="puGuard" checked /> Require guard on auto-renew / >$200</label>
        </div>
        <div id="puArea"></div>
      `;
      const puMode = el.querySelector("#puMode");
      const puGuard = el.querySelector("#puGuard");
      const area = el.querySelector("#puArea");
      const renderPu = () => {
        if (puMode.checked) {
          area.innerHTML = `
            <div class="demo-row" style="background:#fff;padding:10px;border:1px solid var(--border);border-radius:8px;">
              <span>Bill #8841 · <strong>$245.00</strong> · Saved Visa •••• 4242</span>
              <button class="btn-xs primary" id="puPay1">Pay Now with 1-Click</button>
            </div>
            <div id="puMsg"></div>
          `;
          area.querySelector("#puPay1").onclick = () => {
            if (puGuard.checked) {
              area.querySelector("#puMsg").innerHTML = `<div class="demo-alert warn">Safeguard triggered (&gt;$200): Confirm 1-Click payment of $245.00? <button class="btn-xs primary" id="puConfirm">Confirm</button></div>`;
              area.querySelector("#puConfirm").onclick = () => {
                area.querySelector("#puMsg").innerHTML = `<div class="demo-alert ok">Paid $245.00 in 1 click after safety check!</div>`;
              };
            } else {
              area.querySelector("#puMsg").innerHTML = `<div class="demo-alert ok">Paid $245.00 instantaneously with 1-Click (0 extra screens).</div>`;
            }
          };
        } else {
          area.innerHTML = `
            <div class="demo-alert info">Standard Flow Active: Step 1 Confirm Amount &rarr; Step 2 Enter Card &rarr; Step 3 Billing Address &rarr; Step 4 Review &amp; Pay. Toggle Power User Mode above to bypass.</div>
          `;
        }
      };
      puMode.onchange = renderPu;
      puGuard.onchange = renderPu;
      renderPu();
    },

    "decision-helper"(el) {
      const plans = [
        { name: "FlexiSaver", monthly: 95, green: 30, exitFee: "$0" },
        { name: "Fixed 12M", monthly: 108, green: 50, exitFee: "$50" },
        { name: "Eco100", monthly: 115, green: 100, exitFee: "$0" }
      ];
      let pickedSeats = new Set(["B3"]);
      const booked = new Set(["A1", "A2", "B5", "C4", "C5"]);
      el.innerHTML = `
        <p class="demo-caption">Multiple decision aids in one place: Plan Comparison Table (weighted by cost vs. green) + Travel/Cinema Seat Map (Figures 4 &amp; 5).</p>
        <div class="demo-row">
          <label>Priority Weight: <select class="demo-select" id="dhWeight"><option value="cost">Minimize Cost</option><option value="green">Maximize Green %</option></select></label>
        </div>
        <table class="demo-table" id="dhTable"></table>
        <div style="margin-top:10px;">
          <strong style="font-size:0.78rem;display:block;margin-bottom:4px;">Interactive Seat Decision Helper (Click available seats):</strong>
          <div class="seat-grid" id="dhSeats"></div>
          <div id="dhSeatOut" style="font-size:0.78rem;margin-top:6px;color:var(--ink-muted);"></div>
        </div>
      `;
      const drawTable = () => {
        const w = el.querySelector("#dhWeight").value;
        const best = w === "cost" ? "FlexiSaver" : "Eco100";
        el.querySelector("#dhTable").innerHTML = `
          <tr><th>Plan</th><th>Est. Cost</th><th>Green Energy</th><th>Exit Fee</th></tr>
          ${plans.map(p => `<tr style="${p.name === best ? "background:#dcfce7;font-weight:700;" : ""}"><td>${p.name} ${p.name === best ? "★ Best" : ""}</td><td>$${p.monthly}/mo</td><td>${p.green}%</td><td>${p.exitFee}</td></tr>`).join("")}
        `;
      };
      const drawSeats = () => {
        const rows = ["A", "B", "C"];
        const grid = el.querySelector("#dhSeats");
        grid.innerHTML = "";
        rows.forEach(r => {
          for (let c = 1; c <= 8; c++) {
            const id = r + c;
            const b = document.createElement("button");
            b.className = "seat-btn" + (booked.has(id) ? " booked" : pickedSeats.has(id) ? " picked" : "");
            b.textContent = id;
            b.disabled = booked.has(id);
            b.onclick = () => {
              if (pickedSeats.has(id)) pickedSeats.delete(id);
              else pickedSeats.add(id);
              drawSeats();
            };
            grid.appendChild(b);
          }
        });
        el.querySelector("#dhSeatOut").textContent = `Selected seats (${pickedSeats.size}): ${[...pickedSeats].join(", ") || "None"} · Total: $${pickedSeats.size * 14}`;
      };
      el.querySelector("#dhWeight").onchange = drawTable;
      drawTable();
      drawSeats();
    },

    "single-window-service"(el) {
      const items = [
        { name: "Pay Current Bill", cat: "Billing" },
        { name: "Download Tax Statement", cat: "Billing" },
        { name: "Submit Meter Read", cat: "Meters" },
        { name: "Compare Smart Tariffs", cat: "Plans" },
        { name: "Move Premises Request", cat: "Account" },
        { name: "Update Auto-Debit Card", cat: "Billing" },
        { name: "Outage & Fault Status", cat: "Support" },
        { name: "Start Live Aid Chat", cat: "Support" }
      ];
      el.innerHTML = `
        <p class="demo-caption">Faceted Single-Window Hub: search or filter dozens of self-service actions in one bookmarkable page without losing context.</p>
        <div class="demo-row">
          <input class="demo-input" id="swFilter" placeholder="Filter actions (e.g. bill, meter)..." style="flex:1;" />
          <select class="demo-select" id="swCat"><option value="All">All Facets</option><option>Billing</option><option>Meters</option><option>Plans</option><option>Account</option><option>Support</option></select>
        </div>
        <div id="swGrid" style="display:grid;grid-template-columns:repeat(2,1fr);gap:6px;"></div>
        <div id="swActive"></div>
      `;
      const draw = () => {
        const q = el.querySelector("#swFilter").value.toLowerCase();
        const cat = el.querySelector("#swCat").value;
        const filtered = items.filter(i => (cat === "All" || i.cat === cat) && i.name.toLowerCase().includes(q));
        const grid = el.querySelector("#swGrid");
        grid.innerHTML = filtered.map(i => `<button class="btn-xs" style="text-align:left;padding:7px 9px;" data-item="${esc(i.name)}"><strong>${esc(i.name)}</strong> <span style="opacity:0.65;">(${i.cat})</span></button>`).join("") || `<em>No matching services.</em>`;
        grid.querySelectorAll("button").forEach(btn => {
          btn.onclick = () => {
            el.querySelector("#swActive").innerHTML = `<div class="demo-alert info">Opened <strong>${esc(btn.dataset.item)}</strong> inline inside the Single Window (no full page reload, URL bookmark preserved).</div>`;
          };
        });
      };
      el.querySelector("#swFilter").oninput = draw;
      el.querySelector("#swCat").onchange = draw;
      draw();
    },

    "smart-pagination"(el) {
      const bills = [
        { id: "B-109", date: "2026-11-01", amt: 142, status: "Unpaid" },
        { id: "B-108", date: "2026-10-01", amt: 129, status: "Paid" },
        { id: "B-107", date: "2026-09-01", amt: 156, status: "Paid" },
        { id: "B-106", date: "2026-08-01", amt: 171, status: "Paid" },
        { id: "B-105", date: "2026-07-01", amt: 118, status: "Unpaid" },
        { id: "B-104", date: "2026-06-01", amt: 109, status: "Paid" }
      ];
      let view = state.smartDefaultView;
      el.innerHTML = `
        <p class="demo-caption">Switch purposeful bill views (Top 3, Last 3 Months, Unpaid, All). Repeated use of a view promotes it to your smart default.</p>
        <div class="demo-row" id="spTabs">
          <button class="btn-xs" data-v="top10">Top Recent (3)</button>
          <button class="btn-xs" data-v="months3">Last 3 Months</button>
          <button class="btn-xs" data-v="unpaid">Unpaid Only</button>
          <button class="btn-xs" data-v="all">All (${bills.length})</button>
        </div>
        <table class="demo-table" id="spTable"></table>
        <div id="spNote" class="demo-alert info"></div>
      `;
      const draw = () => {
        el.querySelectorAll("#spTabs button").forEach(b => b.classList.toggle("primary", b.dataset.v === view));
        let rows = bills;
        if (view === "top10") rows = bills.slice(0, 3);
        else if (view === "months3") rows = bills.filter(b => b.date >= "2026-09-01");
        else if (view === "unpaid") rows = bills.filter(b => b.status === "Unpaid");
        el.querySelector("#spTable").innerHTML = `<tr><th>Bill</th><th>Date</th><th>Amount</th><th>Status</th></tr>` +
          rows.map(r => `<tr><td>${r.id}</td><td>${r.date}</td><td>$${r.amt}</td><td>${r.status}</td></tr>`).join("");
        el.querySelector("#spNote").innerHTML = `Adaptive Default: <strong>${state.smartDefaultView.toUpperCase()}</strong> (Click any preset 3+ times to auto-promote it as your default view).`;
      };
      el.querySelectorAll("#spTabs button").forEach(b => {
        b.onclick = () => {
          view = b.dataset.v;
          state.smartClicks[view] = (state.smartClicks[view] || 0) + 1;
          if (state.smartClicks[view] >= 3) state.smartDefaultView = view;
          draw();
        };
      });
      draw();
    },

    "live-aid"(el) {
      el.innerHTML = `
        <p class="demo-caption">Context-triggered Live Aid: hidden on simple steps to avoid abuse, surfaces on complex steps with wait-time &amp; screen mirror.</p>
        <div class="demo-row">
          <label>Current Flow Step: <select class="demo-select" id="laStep"><option value="simple">Step 1: Confirm Name (Simple)</option><option value="complex" selected>Step 3: Dual-Tariff Split Adjustment (Complex)</option></select></label>
          <label class="toggle-inline"><input type="checkbox" id="laMirror" checked /> Share Screen Mirror</label>
        </div>
        <div id="laWidget"></div>
      `;
      const draw = () => {
        const step = el.querySelector("#laStep").value;
        const mirror = el.querySelector("#laMirror").checked;
        const w = el.querySelector("#laWidget");
        if (step === "simple") {
          w.innerHTML = `<div class="demo-alert info">Simple step: Live Chat stays tucked away so users complete routine fields via self-service (mitigating chat overuse).</div>`;
        } else {
          w.innerHTML = `
            <div style="background:#fff;border:1px solid var(--border-strong);border-radius:8px;padding:10px;">
              <div class="demo-row" style="justify-content:space-between;margin-bottom:6px;">
                <strong>Live Aid Agent · Est. Wait: ~45s</strong>
                <span class="demo-tag">${mirror ? "Screen Mirrored" : "Blind Chat"}</span>
              </div>
              <div id="laLog" style="font-size:0.78rem;background:var(--surface-alt);padding:7px;border-radius:6px;margin-bottom:6px;">
                <em>Agent Priya:</em> ${mirror ? "I can see you are on Step 3 (Dual-Tariff Split). Would you like help allocating peak vs. off-peak %?" : "Hi! What page are you on and what error are you seeing?"}
              </div>
              <div class="demo-row" style="margin-bottom:0;">
                <input class="demo-input" id="laMsg" placeholder="Ask a question..." style="flex:1;" />
                <button class="btn-xs primary" id="laSend">Send</button>
              </div>
            </div>
          `;
          w.querySelector("#laSend").onclick = () => {
            const msg = w.querySelector("#laMsg").value.trim();
            if (!msg) return;
            w.querySelector("#laLog").innerHTML += `<br><strong>You:</strong> ${esc(msg)}<br><em>Agent Priya:</em> Got it! ${mirror ? "I've highlighted the 60/40 preset on your mirrored form." : "Please paste your tariff code so I can look it up."}`;
            w.querySelector("#laMsg").value = "";
          };
        }
      };
      el.querySelector("#laStep").onchange = draw;
      el.querySelector("#laMirror").onchange = draw;
      draw();
    },

    "seamless-long-selfservice"(el) {
      let stage = 1;
      let cancelled = false;
      el.innerHTML = `
        <p class="demo-caption">Multi-day Gas Connection task: advance async backend stages, generate a cross-channel Email/SMS resume link, or cancel mid-flight.</p>
        <div class="demo-row">
          <button class="btn-xs primary" id="slsAdvance">Simulate +2 Days (Next Async Step)</button>
          <button class="btn-xs" id="slsCancel">Cancel Request</button>
          <button class="btn-xs" id="slsReset">Reset</button>
        </div>
        <div id="slsCard"></div>
      `;
      const stages = [
        "Day 1: Application & Address Saved (Token #GAS-904)",
        "Day 3: Credit Vetting Passed — Email/SMS resume link sent",
        "Day 5: Site Pipe Verification Complete — Ready for final e-Sign"
      ];
      const draw = () => {
        const card = el.querySelector("#slsCard");
        if (cancelled) {
          card.innerHTML = `<div class="demo-alert warn">Task #GAS-904 cleanly cancelled per customer request (mitigating changed requirements during multi-day wait).</div>`;
          return;
        }
        card.innerHTML = `
          <div class="demo-alert info">
            <strong>Status:</strong> ${stages[stage - 1]}<br>
            <small>Notification Preview: "Hi Joe, your Gas Move (#GAS-904) is at Stage ${stage}/3. Resume directly: <code>https://portal.example/resume?t=GAS-904</code>"</small>
          </div>
        `;
      };
      el.querySelector("#slsAdvance").onclick = () => { if (!cancelled) { stage = Math.min(3, stage + 1); draw(); } };
      el.querySelector("#slsCancel").onclick = () => { cancelled = true; draw(); };
      el.querySelector("#slsReset").onclick = () => { stage = 1; cancelled = false; draw(); };
      draw();
    },

    "seamless-multitasking"(el) {
      el.innerHTML = `
        <p class="demo-caption">Message Center tracking concurrent background self-service tasks, segregated by urgency with dismiss controls to prevent overload.</p>
        <div class="demo-row">
          <button class="btn-xs primary" id="smAdd">Queue New Task</button>
          <select class="demo-select" id="smFilter"><option value="all">All Messages</option><option value="urgent">Urgent Only</option><option value="info">Info Only</option></select>
        </div>
        <div id="smList" style="display:grid;gap:6px;"></div>
      `;
      const draw = () => {
        const f = el.querySelector("#smFilter").value;
        const list = el.querySelector("#smList");
        const items = state.notifications.filter(n => f === "all" || n.level === f);
        list.innerHTML = items.map(n => `
          <div style="background:#fff;border:1px solid ${n.level === "urgent" ? "#fca5a5" : "var(--border)"};border-radius:6px;padding:7px 10px;display:flex;justify-content:space-between;align-items:center;gap:8px;">
            <div>
              <span class="demo-tag" style="background:${n.level === "urgent" ? "#fee2e2;color:#991b1b" : "#e2e8f0;color:#334155"}">${n.level}</span>
              <span style="font-size:0.8rem;margin-left:6px;">${esc(n.title)}</span>
            </div>
            <button class="btn-xs" data-del="${n.id}">Dismiss</button>
          </div>
        `).join("") || `<div class="demo-alert info">Notification queue clear!</div>`;
        list.querySelectorAll("[data-del]").forEach(btn => {
          btn.onclick = () => {
            state.notifications = state.notifications.filter(x => x.id !== Number(btn.dataset.del));
            draw();
          };
        });
      };
      el.querySelector("#smAdd").onclick = () => {
        const id = Date.now();
        state.notifications.unshift({ id, title: `Statement export #${String(id).slice(-3)} ready`, level: "info", time: "just now" });
        draw();
      };
      el.querySelector("#smFilter").onchange = draw;
      draw();
    },

    "two-way-non-anonymous"(el) {
      el.innerHTML = `
        <p class="demo-caption">Compare Anonymous quick-pay vs. Identified 2-Way Account mode (unlocking personalized tariffs while keeping critical anonymous fallback).</p>
        <div class="demo-row">
          <button class="btn-xs" id="twnAnon">Anonymous Pay</button>
          <button class="btn-xs primary" id="twnAuth">Identified 2-Way Account</button>
        </div>
        <div id="twnView"></div>
      `;
      const setMode = (auth) => {
        el.querySelector("#twnAnon").classList.toggle("primary", !auth);
        el.querySelector("#twnAuth").classList.toggle("primary", auth);
        el.querySelector("#twnView").innerHTML = auth
          ? `<div class="demo-alert ok"><strong>Signed in (joe@example.com · +1-555-0142):</strong> 2-way SMS/Email alerts active. Usage insight: Switching to Off-Peak saves $18/mo. Secured via TLS + password reset + CAPTCHA.</div>`
          : `<div class="demo-alert info"><strong>Anonymous Mode:</strong> Pay bill #8841 by entering Account ID only. No usage recommendations or 2-way alerts available—preserving privacy for critical payments.</div>`;
      };
      el.querySelector("#twnAnon").onclick = () => setMode(false);
      el.querySelector("#twnAuth").onclick = () => setMode(true);
      setMode(true);
    },

    "remember-me"(el) {
      el.innerHTML = `
        <p class="demo-caption">Simulate returning visits with stored card &amp; view preferences, plus easy updating when preferences go stale.</p>
        <div class="demo-row">
          <label>Saved Card: <select class="demo-select" id="rmCard"><option>Visa •••• 4242</option><option>Mastercard •••• 8819</option><option>Direct Debit (Checking)</option></select></label>
          <label>Preferred View: <select class="demo-select" id="rmView"><option>Last 3 Months</option><option>Top 10 Bills</option><option>Unpaid Only</option></select></label>
        </div>
        <div class="demo-row">
          <button class="btn-xs primary" id="rmVisit">Simulate Return Visit</button>
          <button class="btn-xs" id="rmForget">Clear Stale Card</button>
        </div>
        <div id="rmOut"></div>
      `;
      const cardSel = el.querySelector("#rmCard");
      const viewSel = el.querySelector("#rmView");
      cardSel.value = state.rememberCard;
      viewSel.value = state.rememberView;
      const show = (msg) => {
        el.querySelector("#rmOut").innerHTML = `<div class="demo-alert ok"><strong>Visit #${state.rememberCount}:</strong> ${msg}</div>`;
      };
      el.querySelector("#rmVisit").onclick = () => {
        state.rememberCard = cardSel.value;
        state.rememberView = viewSel.value;
        state.rememberCount++;
        show(`Welcome back! Pre-selected <strong>${esc(state.rememberCard)}</strong> and default view <strong>${esc(state.rememberView)}</strong>.`);
      };
      el.querySelector("#rmForget").onclick = () => {
        show(`Outdated payment token cleared—ready to store an updated preference.`);
      };
      show(`Pre-loaded preferences: <strong>${esc(state.rememberCard)}</strong> · <strong>${esc(state.rememberView)}</strong>.`);
    },

    "fast-access-to-data"(el) {
      el.innerHTML = `
        <p class="demo-caption">Compare repeated navigation across 100+ bills with Frontend Cache OFF vs. ON (observing latency &amp; backend call reduction).</p>
        <div class="demo-row">
          <label class="toggle-inline"><input type="checkbox" id="faToggle" ${state.cacheEnabled ? "checked" : ""} /> Enable Frontend Browser Cache</label>
          <button class="btn-xs primary" id="faFetch">View 100 Bills</button>
          <button class="btn-xs" id="faClear">Clear Cache (Security/Space)</button>
        </div>
        <div id="faOut"></div>
      `;
      const drawOut = (msg, cls) => {
        el.querySelector("#faOut").innerHTML = `<div class="demo-alert ${cls}">${msg} <br><small>Total Backend Calls This Session: <strong>${state.backendCalls}</strong> · Cache Status: <strong>${state.cachedBills ? "Warm (100 rows)" : "Empty"}</strong></small></div>`;
      };
      el.querySelector("#faToggle").onchange = (e) => { state.cacheEnabled = e.target.checked; };
      el.querySelector("#faClear").onclick = () => { state.cachedBills = null; drawOut("Local browser cache cleared for shared-device safety.", "info"); };
      el.querySelector("#faFetch").onclick = () => {
        if (state.cacheEnabled && state.cachedBills) {
          drawOut("<strong>0ms Cache Hit!</strong> Loaded 100 bills directly from browser storage with zero backend cost.", "ok");
        } else {
          drawOut("Fetching 100 bills from backend server (simulated 650ms)...", "warn");
          setTimeout(() => {
            state.backendCalls++;
            if (state.cacheEnabled) state.cachedBills = 100;
            if (el.querySelector("#faOut")) {
              drawOut(`<strong>650ms Backend Fetch Complete.</strong> ${state.cacheEnabled ? "Stored in frontend cache for next visit." : "Cache disabled—next view will hit backend again."}`, state.cacheEnabled ? "ok" : "warn");
            }
          }, 450);
        }
      };
      drawOut("Click 'View 100 Bills' twice with cache OFF vs. ON to compare.", "info");
    },

    "multi-device-access"(el) {
      el.innerHTML = `
        <p class="demo-caption">Preview how the same self-service bill portal adapts across Desktop Web, Tablet, and Hybrid Mobile App shells.</p>
        <div class="demo-row">
          <button class="btn-xs primary" data-dev="desktop">Desktop Web</button>
          <button class="btn-xs" data-dev="tablet">Tablet</button>
          <button class="btn-xs" data-dev="mobile">Hybrid Mobile App</button>
        </div>
        <div class="device-frame desktop" id="mdFrame">
          <div style="display:flex;justify-content:space-between;align-items:center;border-bottom:1px solid var(--border);padding-bottom:6px;margin-bottom:6px;">
            <strong style="font-size:0.82rem;">EnergyPortal</strong>
            <span id="mdBadge" class="demo-tag">Full Browser</span>
          </div>
          <div style="font-size:0.78rem;">Balance Due: <strong>$142.50</strong> · <button class="btn-xs primary">Pay</button></div>
        </div>
      `;
      const frame = el.querySelector("#mdFrame");
      const badge = el.querySelector("#mdBadge");
      el.querySelectorAll("[data-dev]").forEach(btn => {
        btn.onclick = () => {
          el.querySelectorAll("[data-dev]").forEach(b => b.classList.remove("primary"));
          btn.classList.add("primary");
          frame.className = "device-frame " + btn.dataset.dev;
          badge.textContent = btn.dataset.dev === "mobile" ? "HTML5 + Native Camera" : btn.dataset.dev === "tablet" ? "Touch Split View" : "Full Browser";
        };
      });
    },

    "always-up-service"(el) {
      el.innerHTML = `
        <p class="demo-caption">Toggle the backend payment service DOWN, submit a bill payment seamlessly into the Outbox Queue, then restore ONLINE to auto-sync.</p>
        <div class="demo-row">
          <button class="btn-xs" id="auToggle"></button>
          <button class="btn-xs primary" id="auPay">Submit $95 Bill Payment</button>
        </div>
        <div id="auOut"></div>
      `;
      const draw = () => {
        const tog = el.querySelector("#auToggle");
        tog.textContent = state.backendOnline ? "Backend: ONLINE (Click to Simulate Outage)" : "Backend: DOWN (Click to Restore)";
        tog.style.background = state.backendOnline ? "#dcfce7" : "#fee2e2";
        el.querySelector("#auOut").innerHTML = `
          <div class="demo-alert ${state.backendOnline ? "ok" : "warn"}">
            <strong>Service Status:</strong> ${state.backendOnline ? "Online & Synced" : "Backend Maintenance Window (Disconnected Mode Active)"}<br>
            <strong>Outbox Queue (${state.outbox.length}):</strong> ${state.outbox.map(o => esc(o)).join(", ") || "Empty"}
          </div>
        `;
      };
      el.querySelector("#auToggle").onclick = () => {
        state.backendOnline = !state.backendOnline;
        if (state.backendOnline && state.outbox.length) {
          const count = state.outbox.length;
          state.outbox = [];
          draw();
          el.querySelector("#auOut").innerHTML += `<div class="demo-alert ok">Reconnected! Auto-committed ${count} queued task(s) with conflict verification.</div>`;
          return;
        }
        draw();
      };
      el.querySelector("#auPay").onclick = () => {
        const tx = `Pay $95 (#${Math.floor(100 + Math.random() * 899)})`;
        if (state.backendOnline) {
          draw();
          el.querySelector("#auOut").innerHTML += `<div class="demo-alert ok">Committed ${tx} immediately to backend.</div>`;
        } else {
          state.outbox.push(tx);
          draw();
        }
      };
      draw();
    },

    "multichannel-conversational"(el) {
      el.innerHTML = `
        <p class="demo-caption">Configure opt-in conversational follow-ups across Email, SMS, and Surveys—with an explicit 1-click Opt-Out so outreach never feels like spam.</p>
        <div class="demo-row">
          <label class="toggle-inline"><input type="checkbox" id="mcEmail" checked /> Email</label>
          <label class="toggle-inline"><input type="checkbox" id="mcSms" checked /> SMS</label>
          <label class="toggle-inline"><input type="checkbox" id="mcOptOut" /> Opt Out of All Marketing</label>
          <button class="btn-xs primary" id="mcPreview">Preview Follow-Up</button>
        </div>
        <div id="mcOut"></div>
      `;
      const draw = () => {
        const optOut = el.querySelector("#mcOptOut").checked;
        const ch = [];
        if (el.querySelector("#mcEmail").checked) ch.push("Email");
        if (el.querySelector("#mcSms").checked) ch.push("SMS");
        el.querySelector("#mcOut").innerHTML = optOut || !ch.length
          ? `<div class="demo-alert info">Customer opted out—zero promotional outreach sent (respecting preference to prevent spam fatigue).</div>`
          : `<div class="demo-alert ok"><strong>Dialogic Follow-Up via ${ch.join(" + ")}:</strong> "Thanks for booking! Based on your route, here's a tailored weekend rail pass. <a href='#optout' onclick='return false;'>Unsubscribe in 1 click</a>"</div>`;
      };
      el.querySelector("#mcPreview").onclick = draw;
      el.querySelector("#mcOptOut").onchange = draw;
      draw();
    },

    "360-degree-view"(el) {
      const events = [
        { silo: "Web Portal", text: "10:02 AM — Viewed E-Bill #8841 (dispute audit logged)" },
        { silo: "Mobile App", text: "10:15 AM — Submitted photo meter read (45,820 kWh)" },
        { silo: "Call Center", text: "11:40 AM — Called regarding tariff rate; agent saw web + app log" },
        { silo: "SMS Alerts", text: "11:45 AM — Received automated balance confirmation SMS" }
      ];
      el.innerHTML = `
        <p class="demo-caption">Toggle departmental silos below to merge isolated touchpoints into one unified 360° Customer Timeline.</p>
        <div class="demo-row" id="v360Toggles">
          ${events.map((ev, i) => `<label class="toggle-inline"><input type="checkbox" data-i="${i}" checked /> ${ev.silo}</label>`).join("")}
        </div>
        <div id="v360Timeline" style="display:grid;gap:5px;"></div>
      `;
      const draw = () => {
        const active = [...el.querySelectorAll("#v360Toggles input:checked")].map(inp => events[Number(inp.dataset.i)]);
        el.querySelector("#v360Timeline").innerHTML = active.map(a =>
          `<div style="background:#fff;border:1px solid var(--border);border-left:3px solid var(--c-relationship);padding:6px 9px;border-radius:6px;font-size:0.79rem;"><strong>${a.silo}:</strong> ${a.text}</div>`
        ).join("") || `<div class="demo-alert warn">All silos disconnected—provider cannot account for customer interactions!</div>`;
      };
      el.querySelectorAll("#v360Toggles input").forEach(i => { i.onchange = draw; });
      draw();
    },

    "trusted-online-brand"(el) {
      el.innerHTML = `
        <p class="demo-caption">Interactive Data Use Policy: observe how transparent privacy guarantees and zero third-party data resale elevate Customer Trust.</p>
        <div class="demo-row" style="flex-direction:column;align-items:flex-start;gap:5px;">
          <label class="toggle-inline"><input type="checkbox" id="tbPolicy" checked /> Publish plain-English Data Use &amp; Cookie Policy</label>
          <label class="toggle-inline"><input type="checkbox" id="tbNoSell" checked /> Guarantee: Never sell customer clickstream/data to 3rd parties</label>
          <label class="toggle-inline"><input type="checkbox" id="tbConsent" checked /> Require explicit opt-in before cross-channel tracking</label>
        </div>
        <div id="tbMeter"></div>
      `;
      const draw = () => {
        const score = [
          el.querySelector("#tbPolicy").checked,
          el.querySelector("#tbNoSell").checked,
          el.querySelector("#tbConsent").checked
        ].filter(Boolean).length;
        const pct = Math.round((score / 3) * 100);
        const cls = score === 3 ? "ok" : score === 2 ? "warn" : "err";
        el.querySelector("#tbMeter").innerHTML = `<div class="demo-alert ${cls}"><strong>Brand Trust Index: ${pct}%</strong> — ${score === 3 ? "Customers confidently save cards and feed the 360° View." : "Privacy gaps make users wary of sharing personal or card details."}</div>`;
      };
      el.querySelectorAll("input").forEach(i => { i.onchange = draw; });
      draw();
    },

    "tiered-service"(el) {
      let timer = null;
      el.innerHTML = `
        <p class="demo-caption">Switch between Free/Standard vs. Loyal Online Tier to see differentiated wait queues and loyalty benefits (with fairness note).</p>
        <div class="demo-row">
          <select class="demo-select" id="tsTier">
            <option value="free">Standard / Free Tier (Occasional User)</option>
            <option value="loyal">Loyal / High-Value Self-Service Tier</option>
          </select>
          <button class="btn-xs primary" id="tsGo">Request Heavy Statement Export</button>
        </div>
        <div id="tsOut"></div>
      `;
      el.querySelector("#tsGo").onclick = () => {
        if (timer) clearInterval(timer);
        const tier = el.querySelector("#tsTier").value;
        const out = el.querySelector("#tsOut");
        if (tier === "loyal") {
          out.innerHTML = `<div class="demo-alert ok"><strong>Priority Lane (0s wait):</strong> Export ready immediately + 5% online-only loyalty rebate applied.</div>`;
        } else {
          let left = 5;
          out.innerHTML = `<div class="demo-alert warn">Standard Queue: Preparing export in <strong>${left}s</strong>... (Tip: Regular self-service earns Priority access)</div>`;
          timer = setInterval(() => {
            left--;
            if (!document.body.contains(out)) { clearInterval(timer); return; }
            if (left <= 0) {
              clearInterval(timer);
              out.innerHTML = `<div class="demo-alert ok">Standard Export Ready! No hidden discrimination—upgrade path clearly communicated.</div>`;
            } else {
              out.innerHTML = `<div class="demo-alert warn">Standard Queue: Preparing export in <strong>${left}s</strong>...</div>`;
            }
          }, 1000);
        }
      };
    }
  };

  function mount(patternId, container) {
    const fn = renderers[patternId];
    if (!fn) {
      container.innerHTML = `<div class="demo-alert info">Interactive demonstration unavailable for this pattern.</div>`;
      return;
    }
    fn(container);
  }

  return { mount };
})();
