/* ==========================================================================
   THEATRUM HISTORIAE · 八大文艺复兴交互器物（投影大字精修 & 归位动效版）
   ========================================================================== */

(function () {
  const D = window.DECK_DATA;
  const wakeHandlers = {};

  function playFX(kind) {
    if (window.SoundFX) window.SoundFX.play(kind);
  }

  function triggerMicroDock(el) {
    if (!el) return;
    el.classList.remove("micro-dock");
    void el.offsetWidth;
    el.classList.add("micro-dock");
  }

  /* ---------------- 1. 天文转盘 Volvella (P04) ---------------- */
  function initVolvella() {
    const root = document.getElementById("inst-volvella");
    if (!root) return;
    const items = D.volvella;
    let idx = 0;

    const sectorsSvg = items.map((it, i) => {
      const a0 = (i * 60 - 90 - 30) * Math.PI / 180;
      const a1 = (i * 60 - 90 + 30) * Math.PI / 180;
      const am = (i * 60 - 90) * Math.PI / 180;
      const rOut = 218, rIn = 96;
      const x1 = 260 + rOut * Math.cos(a0), y1 = 260 + rOut * Math.sin(a0);
      const x2 = 260 + rOut * Math.cos(a1), y2 = 260 + rOut * Math.sin(a1);
      const x3 = 260 + rIn * Math.cos(a1),  y3 = 260 + rIn * Math.sin(a1);
      const x4 = 260 + rIn * Math.cos(a0),  y4 = 260 + rIn * Math.sin(a0);
      const tx = 260 + 165 * Math.cos(am),  ty = 260 + 165 * Math.sin(am);
      const nx = 260 + 124 * Math.cos(am),  ny = 260 + 124 * Math.sin(am);
      const shortName = it.title.split("·")[0].trim();
      return `
        <g class="volvella-sector" data-v-idx="${i}">
          <path class="v-wed" d="M${x1.toFixed(1)},${y1.toFixed(1)} A${rOut},${rOut} 0 0,1 ${x2.toFixed(1)},${y2.toFixed(1)} L${x3.toFixed(1)},${y3.toFixed(1)} A${rIn},${rIn} 0 0,0 ${x4.toFixed(1)},${y4.toFixed(1)} Z"
                fill="rgba(28,21,15,0.84)" stroke="#846A33" stroke-width="1.3"/>
          <text x="${nx.toFixed(1)}" y="${ny.toFixed(1)}" text-anchor="middle" dominant-baseline="central"
                fill="#E8CB82" font-family="Palatino,Georgia,serif" font-size="21" font-weight="700">${it.roman}</text>
          <text x="${tx.toFixed(1)}" y="${ty.toFixed(1)}" text-anchor="middle" dominant-baseline="central"
                fill="#FBF6EA" font-size="16" font-weight="600">${shortName}</text>
        </g>`;
    }).join("");

    let ticks = "";
    for (let d = 0; d < 360; d += 6) {
      const rad = d * Math.PI / 180;
      const r1 = d % 30 === 0 ? 222 : 229;
      const r2 = 236;
      ticks += `<line x1="${(260 + r1 * Math.cos(rad)).toFixed(1)}" y1="${(260 + r1 * Math.sin(rad)).toFixed(1)}"
                      x2="${(260 + r2 * Math.cos(rad)).toFixed(1)}" y2="${(260 + r2 * Math.sin(rad)).toFixed(1)}"
                      stroke="#C9A44C" stroke-width="${d % 30 === 0 ? 1.8 : 0.8}" opacity="${d % 30 === 0 ? 0.92 : 0.45}"/>`;
    }

    root.innerHTML = `
      <div class="volvella-wrap">
        <div class="volvella-dial-box">
          <svg viewBox="0 0 520 520" width="500" height="500" aria-label="六章天文转盘">
            <defs>
              <radialGradient id="brassGlow" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stop-color="#E8CB82"/>
                <stop offset="55%" stop-color="#C9A44C"/>
                <stop offset="100%" stop-color="#6B5322"/>
              </radialGradient>
            </defs>
            <circle cx="260" cy="260" r="245" fill="none" stroke="#846A33" stroke-width="1.5"/>
            <circle cx="260" cy="260" r="236" fill="rgba(16,12,8,0.78)" stroke="#C9A44C" stroke-width="1.8"/>
            ${ticks}
            <g id="volvella-ring">${sectorsSvg}</g>
            <circle cx="260" cy="260" r="94" fill="#140F0A" stroke="#C9A44C" stroke-width="1.8"/>
            <g id="volvella-needle">
              <line x1="260" y1="312" x2="260" y2="52" stroke="#E8CB82" stroke-width="3"/>
              <polygon points="260,36 252,62 268,62" fill="#B23A22" stroke="#E8CB82" stroke-width="1.3"/>
              <circle cx="260" cy="312" r="7" fill="none" stroke="#C9A44C" stroke-width="1.8"/>
            </g>
            <circle cx="260" cy="260" r="18" fill="url(#brassGlow)" stroke="#140F0A" stroke-width="2"/>
            <text x="260" y="295" text-anchor="middle" fill="#CFC0A3" font-family="Palatino,serif" font-size="14" letter-spacing="2">VOLVELLA · 1655</text>
          </svg>
        </div>
        <div class="panel acc-top flex-col" style="justify-content:space-between;padding:28px 32px">
          <div id="vol-card-body" style="flex:1;display:flex;flex-direction:column;justify-content:space-between;padding-bottom:18px">
            <div>
              <div style="display:flex;gap:8px;margin-bottom:20px;flex-wrap:wrap">
                ${items.map((it, i) => `<button type="button" class="btn-renaissance" data-v-btn="${i}">${it.roman} · ${it.title.split("·")[0].trim()}</button>`).join("")}
              </div>
              <span class="kicker" style="font-size:16px" id="vol-latin"></span>
              <h3 class="h-card" style="font-size:34px;margin:8px 0 18px" id="vol-title"></h3>
            </div>
            <blockquote class="hist-quote verm" style="margin:0;padding:18px 22px">
              <div style="font-size:16px;color:var(--gold-l);letter-spacing:.12em;margin-bottom:8px;font-weight:600">核心问题意识</div>
              <div id="vol-q" style="font-size:22.5px;line-height:1.58"></div>
            </blockquote>
            <p class="body-text" style="font-size:21.5px;line-height:1.68" id="vol-focus"></p>
          </div>
          <div style="display:flex;justify-content:space-between;align-items:center;border-top:1px solid rgba(132,106,51,0.42);padding-top:16px">
            <span class="cite-inline" style="margin:0" id="vol-cite"></span>
            <button type="button" class="btn-renaissance active" style="padding:10px 22px;font-size:17px" id="vol-jump">进入该篇章 →</button>
          </div>
        </div>
      </div>`;

    function render(i, animateBody) {
      idx = i;
      const it = items[i];
      const needle = root.querySelector("#volvella-needle");
      if (needle) needle.style.transform = `rotate(${i * 60}deg)`;
      root.querySelectorAll(".volvella-sector .v-wed").forEach((el, k) => {
        el.setAttribute("fill", k === i ? "rgba(178,58,34,0.42)" : "rgba(28,21,15,0.84)");
        el.setAttribute("stroke", k === i ? "#E8CB82" : "#846A33");
      });
      root.querySelectorAll("[data-v-btn]").forEach((b, k) => b.classList.toggle("active", k === i));
      root.querySelector("#vol-latin").textContent = it.latin;
      root.querySelector("#vol-title").textContent = it.title;
      root.querySelector("#vol-q").textContent = it.question;
      root.querySelector("#vol-focus").textContent = it.focus;
      root.querySelector("#vol-cite").textContent = it.cite;
      root.querySelector("#vol-jump").onclick = () => window.DeckApp && window.DeckApp.go(it.targetSlide - 1);
      if (animateBody) triggerMicroDock(root.querySelector("#vol-card-body"));
    }

    root.addEventListener("click", (e) => {
      const s = e.target.closest("[data-v-idx]");
      if (s) { playFX("brassTick"); render(+s.dataset.vIdx, true); }
      const b = e.target.closest("[data-v-btn]");
      if (b) { playFX("brassTick"); render(+b.dataset.vBtn, true); }
    });
    render(0, false);

    wakeHandlers[4] = () => {
      const needle = root.querySelector("#volvella-needle");
      if (!needle) return;
      needle.style.transition = "none";
      needle.style.transform = `rotate(${idx * 60 - 110}deg)`;
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          needle.style.transition = "";
          needle.style.transform = `rotate(${idx * 60}deg)`;
        });
      });
    };
  }

  /* ---------------- 2. 航路海图 Portolanum (P06) ---------------- */
  function initPortolan() {
    const root = document.getElementById("inst-portolan");
    if (!root) return;
    const pts = D.portolan;
    let cur = 0;
    let mode = "out";

    const polyPoints = pts.map(p => `${p.x},${p.y}`).join(" ");
    const revPoints = [...pts].reverse().map(p => `${p.x},${p.y}`).join(" ");

    const nodesSvg = pts.map((p, i) => {
      const labelRight = [0, 3, 4, 5, 8].includes(i);
      const lx = labelRight ? p.x + 18 : p.x - 18;
      const anchor = labelRight ? "start" : "end";
      return `
        <g class="map-node" data-m-idx="${i}">
          <circle class="pulse" cx="${p.x}" cy="${p.y}" r="15" fill="none" stroke="#E8CB82" stroke-width="2.2" style="display:none"/>
          <circle class="dot" cx="${p.x}" cy="${p.y}" r="9.5" fill="#B23A22" stroke="#FBF6EA" stroke-width="2.2"/>
          <rect x="${labelRight ? p.x + 12 : p.x - 166}" y="${p.y - 14}" width="154" height="28" rx="2"
                fill="rgba(16,12,8,0.88)" stroke="#846A33" stroke-width="1.1"/>
          <text x="${lx}" y="${p.y + 5}" text-anchor="${anchor}" fill="#FBF6EA" font-size="15.5" font-weight="700">${p.no} ${p.name.split("（")[0]}</text>
        </g>`;
    }).join("");

    root.innerHTML = `
      <div class="portolan-wrap">
        <div class="portolan-map-box">
          <svg viewBox="0 0 1100 928" preserveAspectRatio="xMidYMid slice">
            <image href="assets/plates/map1665.jpg" x="0" y="0" width="1100" height="928" style="filter:brightness(0.84) contrast(1.06)"/>
            <rect x="0" y="0" width="1100" height="928" fill="rgba(12,9,6,0.18)"/>
            <polyline points="${polyPoints}" fill="none" stroke="rgba(10,8,6,0.78)" stroke-width="9.5" stroke-linecap="round" stroke-linejoin="round"/>
            <polyline id="route-active" class="route-line-anim" points="${polyPoints}" fill="none" stroke="#DF5C40" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>
            ${nodesSvg}
          </svg>
          <div style="position:absolute;left:12px;bottom:10px;background:rgba(12,9,6,0.88);border:1px solid var(--gold-d);padding:5px 12px;font-size:15px;color:var(--parch-d)">
            1665 荷文初版《使团中国行程图》
          </div>
        </div>
        <div class="flex-col" style="justify-content:space-between;gap:14px">
          <div class="panel acc-top" style="padding:18px 22px;flex:1;display:flex;flex-direction:column;justify-content:space-between">
            <div id="m-card-body">
              <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;margin-bottom:12px">
                <div style="display:flex;gap:8px">
                  <button type="button" class="btn-renaissance active" data-m-mode="out">去程 · 粤道北上</button>
                  <button type="button" class="btn-renaissance" data-m-mode="ret">返程 · 严冬南撤</button>
                </div>
                <span style="font-size:16px;color:var(--gold-l);font-weight:600" id="m-seg"></span>
              </div>
              <div style="display:grid;grid-template-columns:repeat(5,1fr);gap:6px;margin-bottom:14px">
                ${pts.map((p, i) => `<button type="button" class="btn-renaissance" style="padding:5px 6px;font-size:15px;text-align:center" data-m-pill="${i}">${p.no} ${p.name.slice(0, 2)}</button>`).join("")}
              </div>
              <div style="display:flex;justify-content:space-between;align-items:baseline;border-bottom:1px solid rgba(132,106,51,0.42);padding-bottom:8px;margin-bottom:12px">
                <div>
                  <h3 class="h-card" style="margin:0;font-size:26px" id="m-name"></h3>
                  <div style="font-size:16px;color:var(--gold);font-family:var(--serif-la);font-style:italic" id="m-dutch"></div>
                </div>
                <div style="text-align:right;font-size:16px;color:var(--gold-l);font-family:var(--serif-la);font-weight:600" id="m-date"></div>
              </div>
              <p class="body-text" style="font-size:19.5px;line-height:1.58" id="m-desc"></p>
            </div>
            <div class="cite-inline" id="m-cite"></div>
          </div>
          <div class="plate-frame" style="height:186px">
            <img id="m-img" src="" alt=""/>
            <div class="plate-cap"><span id="m-img-cap"></span><span>馆藏原图</span></div>
          </div>
        </div>
      </div>`;

    function replayRoute() {
      const line = root.querySelector("#route-active");
      if (!line) return;
      line.classList.remove("route-line-anim");
      void line.offsetWidth;
      line.classList.add("route-line-anim");
    }

    function update(animateBody) {
      const p = pts[cur];
      const line = root.querySelector("#route-active");
      line.setAttribute("points", mode === "out" ? polyPoints : revPoints);
      line.setAttribute("stroke", mode === "out" ? "#DF5C40" : "#89ABD8");

      root.querySelectorAll("[data-m-mode]").forEach(b => b.classList.toggle("active", b.dataset.mMode === mode));
      root.querySelectorAll("[data-m-pill]").forEach((b, i) => b.classList.toggle("active", i === cur));
      root.querySelectorAll(".map-node").forEach((g, i) => {
        const dot = g.querySelector(".dot");
        const pulse = g.querySelector(".pulse");
        dot.setAttribute("r", i === cur ? "12.5" : "9");
        dot.setAttribute("fill", i === cur ? "#E8CB82" : (mode === "out" ? "#B23A22" : "#4A6E9B"));
        pulse.style.display = i === cur ? "block" : "none";
      });

      root.querySelector("#m-seg").textContent = p.segment;
      root.querySelector("#m-name").textContent = `${p.no} · ${p.name}`;
      root.querySelector("#m-dutch").textContent = `古地图拼写：${p.dutch}`;
      root.querySelector("#m-date").textContent = mode === "out" ? p.outDate : p.retDate;
      root.querySelector("#m-desc").textContent = mode === "out" ? p.outbound : p.returnInfo;
      root.querySelector("#m-cite").textContent = p.cite;
      root.querySelector("#m-img").src = p.imgReal || p.img;
      root.querySelector("#m-img-cap").textContent = p.imgCap;
      if (animateBody) triggerMicroDock(root.querySelector("#m-card-body"));
    }

    root.addEventListener("click", (e) => {
      const n = e.target.closest("[data-m-idx]");
      if (n) { playFX("softSlide"); cur = +n.dataset.mIdx; update(true); return; }
      const pill = e.target.closest("[data-m-pill]");
      if (pill) { playFX("softSlide"); cur = +pill.dataset.mPill; update(true); return; }
      const mb = e.target.closest("[data-m-mode]");
      if (mb) { playFX("softSlide"); mode = mb.dataset.mMode; replayRoute(); update(true); }
    });
    update(false);
    wakeHandlers[6] = replayRoute;
  }

  /* ---------------- 3. 镶嵌木柜 Studiolo (P07) ---------------- */
  function initStudiolo() {
    const root = document.getElementById("inst-studiolo");
    if (!root) return;
    const actors = D.studiolo;

    root.innerHTML = `
      <div class="studiolo-wrap">
        <div class="studiolo-grid">
          ${actors.map((a, i) => `
            <div class="niche-card" data-s-idx="${i}">
              <img src="${a.imgReal || a.img}" alt="${a.name}"/>
              <span class="n-camp">${a.camp}</span>
              <div class="n-name">${a.name}</div>
              <div class="n-role">${(a.sub.split("·")[1] || a.sub).trim()}</div>
            </div>
          `).join("")}
        </div>
        <div class="panel acc-top flex-col" style="justify-content:space-between;padding:26px 30px">
          <div id="st-card-body" style="flex:1;display:flex;flex-direction:column;justify-content:space-between;padding-bottom:16px">
            <div style="display:flex;gap:22px;align-items:center;border-bottom:1px solid rgba(132,106,51,0.42);padding-bottom:18px">
              <div class="plate-frame" style="width:162px;height:192px;flex-shrink:0;padding:5px;grid-template-rows:minmax(0,1fr)">
                <img id="st-img" src="" alt="" style="object-position:center 18%"/>
              </div>
              <div>
                <span class="kicker" id="st-camp"></span>
                <h3 class="h-card" style="font-size:32px;margin:4px 0 8px" id="st-name"></h3>
                <div style="font-size:18.5px;color:var(--gold-l);font-family:var(--serif-la);margin-bottom:12px" id="st-sub"></div>
                <div style="font-size:16.5px;color:var(--parch);background:rgba(28,21,15,0.88);border:1px solid var(--gold-d);padding:6px 14px;display:inline-block" id="st-alias"></div>
              </div>
            </div>
            <div>
              <div class="kicker">身份履历与真实筹码</div>
              <p class="body-text" style="font-size:21.5px;line-height:1.62" id="st-sum"></p>
            </div>
            <div style="background:rgba(178,58,34,0.15);border-left:3.5px solid var(--verm);padding:16px 20px">
              <div class="kicker verm" style="margin-bottom:6px">关键历史作用</div>
              <p class="body-text" style="font-size:21px;line-height:1.60" id="st-imp"></p>
            </div>
          </div>
          <div class="cite-inline" id="st-cite"></div>
        </div>
      </div>`;

    function render(i, animateBody) {
      const a = actors[i];
      root.querySelectorAll(".niche-card").forEach((c, k) => c.classList.toggle("active", k === i));
      root.querySelector("#st-img").src = a.imgReal || a.img;
      root.querySelector("#st-camp").textContent = `权力阵营 · ${a.camp}`;
      root.querySelector("#st-name").textContent = a.name;
      root.querySelector("#st-sub").textContent = a.sub;
      root.querySelector("#st-alias").textContent = a.alias;
      root.querySelector("#st-sum").textContent = a.summary;
      root.querySelector("#st-imp").textContent = a.impact;
      root.querySelector("#st-cite").textContent = a.cite;
      if (animateBody) triggerMicroDock(root.querySelector("#st-card-body"));
    }

    root.addEventListener("click", (e) => {
      const card = e.target.closest("[data-s-idx]");
      if (card) { playFX("woodTap"); render(+card.dataset.sIdx, true); }
    });
    render(0, false);
  }

  /* ---------------- 4. 机械时钟 Horologium (P08) ---------------- */
  function initHorologium() {
    const root = document.getElementById("inst-horologium");
    if (!root) return;
    const nodes = D.horologium;
    let cur = 0;

    const markers = nodes.map((n, i) => {
      const rad = (n.angle - 90) * Math.PI / 180;
      const cx = 260 + 186 * Math.cos(rad);
      const cy = 250 + 186 * Math.sin(rad);
      const tx = 260 + 142 * Math.cos(rad);
      const ty = 250 + 142 * Math.sin(rad);
      return `
        <g class="clock-node" data-c-idx="${i}" style="cursor:pointer">
          <circle class="c-ring" cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="19" fill="#18120C" stroke="#C9A44C" stroke-width="1.8"/>
          <text x="${cx.toFixed(1)}" y="${cy.toFixed(1)}" text-anchor="middle" dominant-baseline="central"
                fill="#FBF6EA" font-family="Palatino,serif" font-size="15.5" font-weight="700">0${i + 1}</text>
          <text x="${tx.toFixed(1)}" y="${ty.toFixed(1)}" text-anchor="middle" dominant-baseline="central"
                fill="#CFC0A3" font-size="14" font-family="Palatino,serif">${n.date.slice(0, 7)}</text>
        </g>`;
    }).join("");

    let gearTeeth = "";
    for (let k = 0; k < 24; k++) {
      gearTeeth += `<rect x="256" y="132" width="8" height="12" fill="#846A33" transform="rotate(${k * 15} 260 250)"/>`;
    }

    root.innerHTML = `
      <div class="horologium-wrap">
        <div class="volvella-dial-box" style="padding:10px">
          <svg viewBox="0 0 520 500" width="495" height="475" aria-label="使团二十个月时间张力机械钟">
            <circle cx="260" cy="250" r="228" fill="rgba(16,12,8,0.86)" stroke="#C9A44C" stroke-width="2"/>
            <circle cx="260" cy="250" r="186" fill="none" stroke="rgba(201,164,76,0.26)" stroke-width="22"/>
            <g id="clock-gear-inner">
              ${gearTeeth}
              <circle cx="260" cy="250" r="110" fill="#140E09" stroke="#C9A44C" stroke-width="1.6"/>
              <circle cx="260" cy="250" r="80" fill="none" stroke="#846A33" stroke-dasharray="5 4"/>
            </g>
            ${markers}
            <g id="clock-hand">
              <line x1="260" y1="286" x2="260" y2="74" stroke="#E8CB82" stroke-width="3.2"/>
              <polygon points="260,58 251,84 269,84" fill="#B23A22" stroke="#E8CB82" stroke-width="1.3"/>
            </g>
            <circle cx="260" cy="250" r="14" fill="#C9A44C" stroke="#100C08" stroke-width="2.5"/>
            <text x="260" y="294" text-anchor="middle" fill="#CFC0A3" font-family="Palatino,serif" font-size="14" letter-spacing="2">XX MENSES</text>
          </svg>
        </div>
        <div class="panel acc-top flex-col" style="justify-content:space-between;padding:26px 30px">
          <div id="ck-card-body" style="flex:1;display:flex;flex-direction:column;justify-content:space-between;padding-bottom:16px">
            <div>
              <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin-bottom:20px">
                ${nodes.map((n, i) => `<button type="button" class="btn-renaissance" style="padding:8px 8px;font-size:16px" data-c-btn="${i}">0${i + 1} · ${n.span.split("·")[0].trim()}</button>`).join("")}
              </div>
              <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px">
                <span class="kicker" style="font-size:17.5px;margin:0" id="ck-date"></span>
                <span style="background:var(--verm-bg);border:1px solid var(--verm);color:#FFA692;padding:5px 16px;font-size:16.5px;font-weight:700" id="ck-span"></span>
              </div>
              <h3 class="h-card" style="font-size:32px;margin:8px 0 16px" id="ck-title"></h3>
              <p class="body-text" style="font-size:22px;line-height:1.68" id="ck-event"></p>
            </div>
            <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:12px;background:rgba(28,21,15,0.82);border:1px solid rgba(132,106,51,0.42);padding:16px 18px">
              <div><div class="stat-num" style="font-size:32px">6 个月</div><div class="muted-text" style="font-size:16.5px;margin-top:4px">广州怀远驿候旨</div></div>
              <div><div class="stat-num" style="font-size:32px">4 个月</div><div class="muted-text" style="font-size:16.5px;margin-top:4px">粤道拉纤北上</div></div>
              <div><div class="stat-num" style="font-size:32px">3 个月</div><div class="muted-text" style="font-size:16.5px;margin-top:4px">会同馆重兵软禁</div></div>
              <div><div class="stat-num verm" style="font-size:32px">2 小时</div><div class="muted-text" style="font-size:16.5px;margin-top:4px">领敕后限令逐出</div></div>
            </div>
          </div>
          <div class="cite-inline" id="ck-cite"></div>
        </div>
      </div>`;

    function render(i, animateBody) {
      cur = i;
      const n = nodes[i];
      root.querySelector("#clock-hand").style.transform = `rotate(${n.angle}deg)`;
      root.querySelector("#clock-gear-inner").style.transform = `rotate(${-i * 25}deg)`;
      root.querySelectorAll(".clock-node .c-ring").forEach((c, k) => {
        c.setAttribute("fill", k === i ? "#B23A22" : "#18120C");
        c.setAttribute("stroke", k === i ? "#FBF6EA" : "#C9A44C");
      });
      root.querySelectorAll("[data-c-btn]").forEach((b, k) => b.classList.toggle("active", k === i));
      root.querySelector("#ck-date").textContent = n.date;
      root.querySelector("#ck-span").textContent = n.span;
      root.querySelector("#ck-title").textContent = n.title;
      root.querySelector("#ck-event").textContent = n.event;
      root.querySelector("#ck-cite").textContent = n.cite;
      if (animateBody) triggerMicroDock(root.querySelector("#ck-card-body"));
    }

    root.addEventListener("click", (e) => {
      const g = e.target.closest("[data-c-idx]");
      if (g) { playFX("brassTick"); render(+g.dataset.cIdx, true); }
      const b = e.target.closest("[data-c-btn]");
      if (b) { playFX("brassTick"); render(+b.dataset.cBtn, true); }
    });
    render(0, false);

    wakeHandlers[8] = () => {
      const hand = root.querySelector("#clock-hand");
      if (!hand) return;
      hand.style.transition = "none";
      hand.style.transform = `rotate(${nodes[cur].angle - 105}deg)`;
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          hand.style.transition = "";
          hand.style.transform = `rotate(${nodes[cur].angle}deg)`;
        });
      });
    };
  }

  /* ---------------- 5. 校勘书案 Collator's Desk (P15) ---------------- */
  function initCollator() {
    const root = document.getElementById("inst-collator");
    if (!root) return;
    const dims = D.collator;

    root.innerHTML = `
      <div class="collator-wrap">
        <div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap">
          ${dims.map((d, i) => `<button type="button" class="btn-renaissance" style="padding:8px 16px;font-size:16px" data-col-btn="${i}">0${i + 1} · ${d.dim}</button>`).join("")}
        </div>
        <div class="collator-scrolls" id="col-scrolls"></div>
        <div class="panel acc-left verm" style="padding:14px 22px">
          <span class="kicker verm" style="margin-bottom:3px">校勘推论 · CRITICA TEXTUALIS</span>
          <p class="body-text" style="font-size:18.5px" id="col-verdict"></p>
        </div>
      </div>`;

    function render(i, animateBody) {
      const d = dims[i];
      root.querySelectorAll("[data-col-btn]").forEach((b, k) => b.classList.toggle("active", k === i));
      const cols = [d.v1, d.v2, d.v3];
      const accents = ["border-top-color:#B23A22", "border-top-color:#C9A44C", "border-top-color:#89ABD8"];
      const box = root.querySelector("#col-scrolls");
      box.innerHTML = cols.map((v, idxV) => `
        <div class="scroll-sheet" style="${accents[idxV]}">
          <div>
            <div class="kicker" style="margin-bottom:6px;font-size:15.5px">${v.locus}</div>
            <h4 class="h-card" style="font-size:26px;margin-bottom:18px">${v.source}</h4>
            <blockquote class="hist-quote" style="font-size:21.5px;line-height:1.65;padding:18px 20px;margin:0">${v.quote}</blockquote>
          </div>
          <p class="muted-text" style="font-size:19.5px;line-height:1.60;color:var(--parch);border-top:1px solid rgba(132,106,51,0.40);padding-top:16px">${v.note}</p>
        </div>
      `).join("");
      root.querySelector("#col-verdict").textContent = d.verdict;
      if (animateBody) triggerMicroDock(box);
    }

    root.addEventListener("click", (e) => {
      const b = e.target.closest("[data-col-btn]");
      if (b) { playFX("parchmentShort"); render(+b.dataset.colBtn, true); }
    });
    render(0, false);
  }

  /* ---------------- 6. 商人账簿 Libro Mastro (P21) ---------------- */
  function initLedger() {
    const root = document.getElementById("inst-ledger");
    if (!root) return;
    const rows = D.ledger;

    root.innerHTML = `
      <div class="ledger-wrap">
        <div class="panel acc-top flex-col" style="padding:18px 22px;justify-content:space-between">
          <div>
            <div style="display:flex;justify-content:space-between;align-items:baseline;border-bottom:1.5px solid var(--gold);padding-bottom:8px;margin-bottom:6px">
              <span class="kicker" style="margin:0;font-size:15.5px">LIBRO MASTRO · 访华经济复式总账</span>
              <span style="font-size:15px;color:var(--parch-dd)">1 两白银 ≈ 3.5 荷兰盾</span>
            </div>
            <div id="ledger-list">
              ${rows.map((r, i) => `
                <div class="ledger-row" data-l-idx="${i}">
                  <span style="font-family:var(--serif-la);color:var(--gold);font-weight:700;font-size:16.5px">${r.code}</span>
                  <div>
                    <div style="font-size:18.5px;font-weight:700;color:var(--bone)">${r.tag}</div>
                    <div style="font-size:15px;color:var(--parch-d)">${r.party}</div>
                  </div>
                  <div style="text-align:right">
                    <div style="font-family:var(--serif-la);font-size:18px;font-weight:700;color:${r.amount.startsWith("+") ? "#95D8AE" : (r.amount.startsWith("-") ? "#F28268" : "var(--gold-l)")}">${r.amount}</div>
                    <div style="font-size:14.5px;color:var(--parch-dd)">${r.tael}</div>
                  </div>
                </div>
              `).join("")}
            </div>
          </div>
          <div class="plate-frame row-thumb" style="height:98px">
            <img src="assets/plates/presents_1669.jpg" alt="1669礼品单"/>
            <div style="font-size:16px;color:var(--parch-d);line-height:1.45">
              <b style="color:var(--bone);display:block;font-size:17.5px">1669 Ogilby p.14 顺治正贡原单</b>
              28 项西洋贡物与《粤海关志》卷 22 记载完全吻合
            </div>
          </div>
        </div>

        <div class="panel acc-top acc-verm flex-col" style="padding:26px 28px;justify-content:space-between">
          <div id="lg-card-body" style="flex:1;display:flex;flex-direction:column;justify-content:space-between;padding-bottom:16px">
            <div>
              <div style="display:flex;justify-content:space-between;align-items:baseline;margin-bottom:8px">
                <span class="kicker verm" style="font-size:16.5px" id="lg-code"></span>
                <span style="font-family:var(--serif-la);font-size:27px;font-weight:700;color:var(--gold-l)" id="lg-amt"></span>
              </div>
              <h3 class="h-card" style="font-size:31px;margin-bottom:0" id="lg-title"></h3>
            </div>
            <div>
              <div class="kicker">交易主体与标的</div>
              <p class="body-text" style="font-size:20.5px;line-height:1.62" id="lg-goods"></p>
            </div>
            <div style="background:rgba(28,21,15,0.88);border-left:3.5px solid var(--gold);padding:16px 20px">
              <div class="kicker" style="margin-bottom:5px">盈亏核算与财务拆解</div>
              <p class="body-text" style="font-size:20.5px;line-height:1.60" id="lg-pnl"></p>
            </div>
            <div>
              <div class="kicker slate">政治与贸易史影响</div>
              <p class="muted-text" style="font-size:19.5px;line-height:1.58;color:var(--parch)" id="lg-imp"></p>
            </div>
          </div>
          <div class="cite-inline" id="lg-cite"></div>
        </div>
      </div>`;

    function render(i, animateBody) {
      const r = rows[i];
      root.querySelectorAll(".ledger-row").forEach((el, k) => el.classList.toggle("active", k === i));
      root.querySelector("#lg-code").textContent = `${r.code} · ${r.tael}`;
      root.querySelector("#lg-amt").textContent = r.amount;
      root.querySelector("#lg-title").textContent = r.tag;
      root.querySelector("#lg-goods").textContent = `${r.party}：${r.goods}`;
      root.querySelector("#lg-pnl").textContent = r.pnl;
      root.querySelector("#lg-imp").textContent = r.impact;
      root.querySelector("#lg-cite").textContent = r.cite;
      if (animateBody) triggerMicroDock(root.querySelector("#lg-card-body"));
    }

    root.addEventListener("click", (e) => {
      const row = e.target.closest("[data-l-idx]");
      if (row) { playFX("woodTap"); render(+row.dataset.lIdx, true); }
    });
    render(0, false);
  }

  /* ---------------- 7. 透光叠页 Palimpsestum (P22) ---------------- */
  function initPalimpsest() {
    const root = document.getElementById("inst-palimpsest");
    if (!root) return;
    const diffs = D.palimpsest;
    let cur = 0;

    root.innerHTML = `
      <div class="palimpsest-wrap">
        <div class="palimpsest-stage" id="pal-stage">
          <div class="palimpsest-layer">
            <img src="assets/plates/p385.jpg" alt="1665阿姆斯特丹铜版画"/>
          </div>
          <div class="palimpsest-layer" id="pal-left-clip" style="clip-path:inset(0 48% 0 0)">
            <img src="assets/plates/sketch_pagode.jpg" alt="荷兰国博尼霍夫写生真迹"/>
          </div>
          <div class="palimpsest-divider" id="pal-div" style="left:52%">
            <div class="palimpsest-handle">⇄</div>
          </div>
          ${diffs.map((d, i) => `
            <button type="button" class="diff-pin" data-p-idx="${i}" style="left:${d.x}%;top:${d.y}%">${d.no}</button>
          `).join("")}
          <div style="position:absolute;left:12px;top:10px;background:rgba(16,12,8,0.88);border:1px solid var(--gold);padding:4px 12px;font-size:15px;color:var(--gold-l);z-index:7;pointer-events:none">
            左：国博写生真迹（RP-T-00-208）
          </div>
          <div style="position:absolute;right:12px;top:10px;background:rgba(16,12,8,0.88);border:1px solid var(--slate);padding:4px 12px;font-size:15px;color:var(--slate);z-index:7;pointer-events:none">
            右：1665 铜版印本（PAGODE）
          </div>
        </div>
        <div class="panel acc-top flex-col" style="justify-content:space-between;padding:24px 28px">
          <div id="pal-card-body" style="flex:1;display:flex;flex-direction:column;justify-content:space-between;padding-bottom:16px">
            <div>
              <div style="display:flex;gap:7px;margin-bottom:16px;flex-wrap:wrap">
                ${diffs.map((d, i) => `<button type="button" class="btn-renaissance" style="padding:7px 13px;font-size:16px" data-p-btn="${i}">0${d.no}</button>`).join("")}
                <button type="button" class="btn-renaissance" style="padding:7px 13px;font-size:15.5px" data-p-sweep="sketch">全幅真迹</button>
                <button type="button" class="btn-renaissance" style="padding:7px 13px;font-size:15.5px" data-p-sweep="print">全幅印本</button>
              </div>
              <span class="kicker verm" id="pal-kicker"></span>
              <h3 class="h-card" style="font-size:28px;margin-bottom:0" id="pal-title"></h3>
            </div>
            <div style="background:rgba(28,21,15,0.88);border-left:3.5px solid var(--gold);padding:14px 18px">
              <div class="kicker" style="margin-bottom:4px">实地写生原貌</div>
              <p class="body-text" style="font-size:20px;line-height:1.58" id="pal-sketch"></p>
            </div>
            <div style="background:rgba(137,171,216,0.12);border-left:3.5px solid var(--slate);padding:14px 18px">
              <div class="kicker slate" style="margin-bottom:4px">1665 作坊雕版改绘</div>
              <p class="body-text" style="font-size:20px;line-height:1.58" id="pal-print"></p>
            </div>
            <div>
              <div class="kicker verm" style="margin-bottom:4px">“中国风”视觉编码意义</div>
              <p class="muted-text" style="font-size:19.5px;line-height:1.58;color:var(--parch)" id="pal-mean"></p>
            </div>
          </div>
          <div class="cite-inline" id="pal-cite"></div>
        </div>
      </div>`;

    const stage = root.querySelector("#pal-stage");
    const clip = root.querySelector("#pal-left-clip");
    const div = root.querySelector("#pal-div");

    function setSplit(pct) {
      const s = Math.max(4, Math.min(96, pct));
      clip.style.clipPath = `inset(0 ${(100 - s).toFixed(1)}% 0 0)`;
      div.style.left = `${s.toFixed(1)}%`;
    }

    function render(i, animateBody) {
      cur = i;
      const d = diffs[i];
      root.querySelectorAll(".diff-pin").forEach((p, k) => p.classList.toggle("active", k === i));
      root.querySelectorAll("[data-p-btn]").forEach((b, k) => b.classList.toggle("active", k === i));
      root.querySelector("#pal-kicker").textContent = `图像对勘铁证 · 第 0${d.no} 处改绘`;
      root.querySelector("#pal-title").textContent = d.title;
      root.querySelector("#pal-sketch").textContent = d.sketch;
      root.querySelector("#pal-print").textContent = d.print;
      root.querySelector("#pal-mean").textContent = d.meaning;
      root.querySelector("#pal-cite").textContent = d.cite;
      if (animateBody) triggerMicroDock(root.querySelector("#pal-card-body"));
    }

    let dragging = false;
    stage.addEventListener("pointerdown", (e) => {
      if (e.target.closest(".diff-pin")) return;
      dragging = true;
      stage.classList.add("dragging");
      stage.setPointerCapture(e.pointerId);
      const rect = stage.getBoundingClientRect();
      setSplit(((e.clientX - rect.left) / rect.width) * 100);
    });
    stage.addEventListener("pointermove", (e) => {
      if (!dragging) return;
      const rect = stage.getBoundingClientRect();
      setSplit(((e.clientX - rect.left) / rect.width) * 100);
    });
    const endDrag = () => { dragging = false; stage.classList.remove("dragging"); };
    stage.addEventListener("pointerup", endDrag);
    stage.addEventListener("pointercancel", endDrag);

    root.addEventListener("click", (e) => {
      const pin = e.target.closest("[data-p-idx]");
      if (pin) { playFX("lensSnap"); const idxP = +pin.dataset.pIdx; render(idxP, true); setSplit(diffs[idxP].x); return; }
      const btn = e.target.closest("[data-p-btn]");
      if (btn) { playFX("lensSnap"); const idxB = +btn.dataset.pBtn; render(idxB, true); setSplit(diffs[idxB].x); return; }
      const sw = e.target.closest("[data-p-sweep]");
      if (sw) setSplit(sw.dataset.pSweep === "sketch" ? 96 : 4);
    });

    render(0, false);
    setSplit(54);

    wakeHandlers[23] = () => {
      setSplit(74);
      setTimeout(() => setSplit(54), 260);
    };
  }

  /* ---------------- 8. 记忆剧场 Loci Memoriae XV (P30) ---------------- */
  function initLociMemoriae() {
    const root = document.getElementById("inst-loci");
    if (!root) return;
    const qs = D.q15;
    let cur = 0;
    let filter = "全部";
    const cats = ["全部", "制度与东亚格局", "央地与教派博弈", "旅途与物质现场", "十年回响与学术史"];

    root.innerHTML = `
      <div class="loci-wrap">
        <div class="flex-col" style="justify-content:space-between;gap:12px">
          <div style="display:flex;gap:7px;flex-wrap:wrap">
            ${cats.map(c => `<button type="button" class="btn-renaissance ${c === "全部" ? "active" : ""}" style="padding:6px 11px;font-size:15px" data-q-cat="${c}">${c}</button>`).join("")}
          </div>
          <div class="loci-arches" style="flex:1">
            ${qs.map((item, i) => `
              <div class="arch-cell" data-q-idx="${i}" data-cat="${item.cat}">
                <div class="q-no">${item.no}</div>
                <div class="q-short">${item.short}</div>
              </div>
            `).join("")}
          </div>
        </div>
        <div class="panel acc-top flex-col" style="justify-content:space-between;padding:26px 30px">
          <div id="lq-card-body" style="flex:1;display:flex;flex-direction:column;justify-content:space-between;padding-bottom:18px">
            <div>
              <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px">
                <span class="kicker" style="font-size:16px;margin:0" id="lq-cat"></span>
                <span style="font-family:var(--serif-la);font-size:23px;color:var(--gold-l);font-weight:700" id="lq-no"></span>
              </div>
              <h3 class="h-card" style="font-size:29px;line-height:1.36;margin-bottom:0" id="lq-q"></h3>
            </div>
            <div style="background:rgba(28,21,15,0.88);border-left:3.5px solid var(--gold);padding:18px 22px">
              <div class="kicker" style="margin-bottom:6px">核心考证与历史判断</div>
              <p class="body-text" style="font-size:21.5px;line-height:1.66" id="lq-ans"></p>
            </div>
            <div style="background:rgba(178,58,34,0.15);border-left:3.5px solid var(--verm);padding:16px 22px">
              <div class="kicker verm" style="margin-bottom:6px">历史后续与百年回响</div>
              <p class="body-text" style="font-size:20.5px;line-height:1.62" id="lq-after"></p>
            </div>
          </div>
          <div class="cite-inline" id="lq-cite"></div>
        </div>
      </div>`;

    function render(i, animateBody) {
      cur = i;
      const item = qs[i];
      root.querySelectorAll(".arch-cell").forEach((el, k) => {
        el.classList.toggle("active", k === i);
        const match = filter === "全部" || el.dataset.cat === filter;
        el.style.opacity = match ? "1" : "0.26";
      });
      root.querySelector("#lq-cat").textContent = `LOCI MEMORIAE · ${item.cat}`;
      root.querySelector("#lq-no").textContent = `${item.no} / Q15`;
      root.querySelector("#lq-q").textContent = item.q;
      root.querySelector("#lq-ans").textContent = item.ans;
      root.querySelector("#lq-after").textContent = item.aftermath;
      root.querySelector("#lq-cite").textContent = `据 ${item.cite}`;
      if (animateBody) triggerMicroDock(root.querySelector("#lq-card-body"));
    }

    root.addEventListener("click", (e) => {
      const cell = e.target.closest("[data-q-idx]");
      if (cell) { playFX("woodTap"); render(+cell.dataset.qIdx, true); return; }
      const cb = e.target.closest("[data-q-cat]");
      if (cb) {
        // 分类筛选作为约 30% 次级交互保持静默，避免连续点击听觉疲劳
        filter = cb.dataset.qCat;
        root.querySelectorAll("[data-q-cat]").forEach(b => b.classList.toggle("active", b === cb));
        const firstIdx = qs.findIndex(x => filter === "全部" || x.cat === filter);
        render(firstIdx >= 0 ? firstIdx : cur, true);
      }
    });
    render(0, false);
  }

  /* ---------------- 9. 封面与结语点评动画页星盘光影粒子 ---------------- */
  function initCanvasEffects() {
    const coverCanvas = document.getElementById("canvas-cover");
    const closingCanvas = document.getElementById("canvas-closing");
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    function createMotes(canvas, withRings) {
      if (!canvas) return;
      const ctx = canvas.getContext("2d");
      const W = canvas.width = 1600;
      const H = canvas.height = 900;
      const motes = Array.from({ length: 48 }, () => ({
        x: Math.random() * W,
        y: Math.random() * H,
        r: 0.8 + Math.random() * 2.2,
        vx: -0.15 + Math.random() * 0.3,
        vy: -0.26 - Math.random() * 0.25,
        a: 0.16 + Math.random() * 0.56
      }));
      let t = 0;

      function frame() {
        const slide = canvas.closest(".slide");
        if (slide && slide.classList.contains("on")) {
          t += 0.004;
          ctx.clearRect(0, 0, W, H);

          if (withRings) {
            const cx = 1196, cy = 446;
            ctx.save();
            ctx.beginPath();
            ctx.rect(52, 36, 1496, 824);
            ctx.clip();
            ctx.translate(cx, cy);
            [288, 232, 174, 116].forEach((rad, idx) => {
              ctx.save();
              ctx.rotate(t * (idx % 2 === 0 ? 1 : -1.3) * (0.36 + idx * 0.12));
              ctx.strokeStyle = idx === 1 ? "rgba(232,203,130,0.38)" : "rgba(132,106,51,0.30)";
              ctx.lineWidth = idx === 1 ? 1.8 : 1.1;
              if (idx % 2 === 1) ctx.setLineDash([6, 8]);
              ctx.beginPath();
              ctx.arc(0, 0, rad, 0, Math.PI * 2);
              ctx.stroke();
              ctx.fillStyle = "#E8CB82";
              ctx.beginPath();
              ctx.arc(rad, 0, 3.8, 0, Math.PI * 2);
              ctx.fill();
              ctx.restore();
            });
            ctx.strokeStyle = "rgba(201,164,76,0.16)";
            ctx.beginPath();
            ctx.moveTo(-330, 0); ctx.lineTo(330, 0);
            ctx.moveTo(0, -330); ctx.lineTo(0, 330);
            ctx.stroke();
            ctx.restore();
          }

          for (const m of motes) {
            m.x += m.vx; m.y += m.vy;
            if (m.y < -10) { m.y = H + 10; m.x = Math.random() * W; }
            if (m.x < -10) m.x = W + 10;
            if (m.x > W + 10) m.x = -10;
            const flicker = m.a * (0.65 + 0.35 * Math.sin(t * 8 + m.x));
            ctx.fillStyle = `rgba(232, 203, 130, ${flicker.toFixed(3)})`;
            ctx.beginPath();
            ctx.arc(m.x, m.y, m.r, 0, Math.PI * 2);
            ctx.fill();
          }
        }
        requestAnimationFrame(frame);
      }
      requestAnimationFrame(frame);
    }

    createMotes(coverCanvas, false);
    createMotes(closingCanvas, true);
  }

  /* ---------------- 10. 追问五 · 亚太商贸外交大图局部放大镜与热点定焦 ---------------- */
  function initAtlasViewers() {
    document.querySelectorAll(".atlas-wrap").forEach((wrap) => {
      const vp = wrap.querySelector(".atlas-viewport");
      const cv = wrap.querySelector(".atlas-canvas");
      const img = wrap.querySelector(".atlas-canvas img");
      const loupe = wrap.querySelector(".atlas-loupe");
      const badge = wrap.querySelector(".atlas-zoom-badge");
      if (!vp || !cv || !img || !loupe) return;

      const src = img.getAttribute("src");
      loupe.style.backgroundImage = `url(${src})`;

      let scale = 1;
      let tx = 0;
      let ty = 0;
      let dragging = false;
      let startX = 0, startY = 0, baseTx = 0, baseTy = 0;

      function clampPan(nx, ny, s) {
        const w = vp.offsetWidth || 1012;
        const h = vp.offsetHeight || 584;
        const minX = w * (1 - s);
        const minY = h * (1 - s);
        return [
          Math.min(0, Math.max(minX, nx)),
          Math.min(0, Math.max(minY, ny))
        ];
      }

      function applyZoom(s, nx, ny) {
        scale = Math.max(1, Math.min(4, s));
        if (scale <= 1.01) {
          scale = 1; tx = 0; ty = 0;
          vp.classList.remove("zoomed");
        } else {
          [tx, ty] = clampPan(nx, ny, scale);
          vp.classList.add("zoomed");
          loupe.classList.remove("on");
        }
        cv.style.transform = `translate3d(${tx.toFixed(1)}px, ${ty.toFixed(1)}px, 0) scale(${scale.toFixed(3)})`;
        if (badge) badge.textContent = `${scale.toFixed(1)}×`;
      }

      function zoomToPercent(cxPct, cyPct, targetScale) {
        const w = vp.offsetWidth || 1012;
        const h = vp.offsetHeight || 584;
        if (targetScale <= 1.01) {
          applyZoom(1, 0, 0);
          return;
        }
        const px = (cxPct / 100) * w;
        const py = (cyPct / 100) * h;
        const nx = w * 0.5 - px * targetScale;
        const ny = h * 0.5 - py * targetScale;
        applyZoom(targetScale, nx, ny);
      }

      // 悬停黄铜放大镜（在 1× 全图态下跟随鼠标提供 2.65× 高清局部放大，静默无噪）
      vp.addEventListener("pointermove", (e) => {
        const rect = vp.getBoundingClientRect();
        if (!rect.width || !rect.height) return;

        if (dragging) {
          const factor = (vp.offsetWidth || 1012) / rect.width;
          const dx = (e.clientX - startX) * factor;
          const dy = (e.clientY - startY) * factor;
          applyZoom(scale, baseTx + dx, baseTy + dy);
          return;
        }

        if (scale > 1.02) {
          loupe.classList.remove("on");
          return;
        }

        const rx = (e.clientX - rect.left) / rect.width;
        const ry = (e.clientY - rect.top) / rect.height;
        if (rx < 0 || rx > 1 || ry < 0 || ry > 1) {
          loupe.classList.remove("on");
          return;
        }
        const w = vp.offsetWidth || 1012;
        const h = vp.offsetHeight || 584;
        const mag = 2.65;
        const lx = rx * w;
        const ly = ry * h;
        loupe.style.left = `${lx.toFixed(1)}px`;
        loupe.style.top = `${ly.toFixed(1)}px`;
        loupe.style.backgroundSize = `${(w * mag).toFixed(0)}px ${(h * mag).toFixed(0)}px`;
        loupe.style.backgroundPosition = `${(118 - lx * mag).toFixed(1)}px ${(118 - ly * mag).toFixed(1)}px`;
        loupe.classList.add("on");
      });

      vp.addEventListener("pointerleave", () => {
        loupe.classList.remove("on");
      });

      // 拖拽漫游（在局部放大态下自由平移细节）
      vp.addEventListener("pointerdown", (e) => {
        if (scale <= 1.02) return;
        dragging = true;
        vp.classList.add("dragging");
        vp.setPointerCapture(e.pointerId);
        startX = e.clientX;
        startY = e.clientY;
        baseTx = tx;
        baseTy = ty;
      });
      const stopDrag = () => { dragging = false; vp.classList.remove("dragging"); };
      vp.addEventListener("pointerup", stopDrag);
      vp.addEventListener("pointercancel", stopDrag);

      // 双击任意局部点一键放大 / 还原
      vp.addEventListener("dblclick", (e) => {
        const rect = vp.getBoundingClientRect();
        const rx = ((e.clientX - rect.left) / rect.width) * 100;
        const ry = ((e.clientY - rect.top) / rect.height) * 100;
        playFX("lensSnap");
        wrap.querySelectorAll("[data-z-preset]").forEach((b, k) => b.classList.toggle("active", scale > 1.05 && k === 0));
        if (scale > 1.05) zoomToPercent(50, 50, 1);
        else zoomToPercent(rx, ry, 2.5);
      });

      // 滚轮局部变焦
      vp.addEventListener("wheel", (e) => {
        e.preventDefault();
        const rect = vp.getBoundingClientRect();
        const w = vp.offsetWidth || 1012;
        const h = vp.offsetHeight || 584;
        const mx = ((e.clientX - rect.left) / rect.width) * w;
        const my = ((e.clientY - rect.top) / rect.height) * h;
        const nextS = Math.max(1, Math.min(4, scale * (e.deltaY < 0 ? 1.18 : 0.85)));
        const ratio = nextS / scale;
        applyZoom(nextS, mx - (mx - tx) * ratio, my - (my - ty) * ratio);
      }, { passive: false });

      // 顶部预设局部热点与 +/- 按钮
      wrap.addEventListener("click", (e) => {
        const pb = e.target.closest("[data-z-preset]");
        if (pb) {
          playFX("lensSnap");
          wrap.querySelectorAll("[data-z-preset]").forEach((b) => b.classList.toggle("active", b === pb));
          const [cx, cy, sc] = pb.dataset.zPreset.split(",").map(Number);
          zoomToPercent(cx, cy, sc);
          return;
        }
        const sb = e.target.closest("[data-z-step]");
        if (sb) {
          playFX("lensSnap");
          const dir = +sb.dataset.zStep;
          const w = vp.offsetWidth || 1012;
          const h = vp.offsetHeight || 584;
          const nextS = dir === 0 ? 1 : Math.max(1, Math.min(4, scale + dir * 0.6));
          const ratio = nextS / scale;
          applyZoom(nextS, w * 0.5 - (w * 0.5 - tx) * ratio, h * 0.5 - (h * 0.5 - ty) * ratio);
        }
      });
    });
  }

  /* ---------------- 11. P10 · 第二部分小结 21:9 往返全纪配音视频播控器 ---------------- */
  function initCinemaPlayer() {
    const root = document.getElementById("inst-cinema");
    if (!root) return;

    root.innerHTML = `
      <div class="cinema-wrap">
        <div class="cinema-stage" id="cin-stage">
          <video id="cin-video" src="assets/media/embassy-journey-21x9.mp4" poster="assets/media/embassy-journey-poster.jpg" preload="metadata" playsinline></video>
          <div class="cinema-badge">21:9 全景配音解说影像 · 荷使初访中国往返全纪（1655–1657）</div>
          <button type="button" class="cinema-big-play" id="cin-big-play" aria-label="播放视频">▶</button>
        </div>
        <div class="cinema-controls">
          <button type="button" class="btn-renaissance active" style="min-width:96px;font-weight:700" id="cin-play">▶ 播放</button>
          <button type="button" class="btn-renaissance" id="cin-stop">■ 停止</button>
          <button type="button" class="btn-renaissance" style="padding:6px 10px" id="cin-back">−10s</button>
          <button type="button" class="btn-renaissance" style="padding:6px 10px" id="cin-fwd">+10s</button>

          <div class="cinema-seek-wrap">
            <input type="range" class="cinema-seek" id="cin-seek" min="0" max="1000" value="0">
            <span class="cinema-time" id="cin-time">00:00 / 03:00</span>
          </div>

          <button type="button" class="btn-renaissance" style="padding:6px 11px;font-family:var(--serif-la)" id="cin-rate">1.0×</button>
          <button type="button" class="btn-renaissance" style="padding:6px 10px" id="cin-mute">音量</button>
          <input type="range" class="cinema-vol" id="cin-vol" min="0" max="100" value="90">
          <button type="button" class="btn-renaissance" style="border-color:var(--gold-l);color:var(--gold-l)" id="cin-full">⛶ 全屏播放</button>
        </div>
      </div>`;

    const stage = root.querySelector("#cin-stage");
    const vid = root.querySelector("#cin-video");
    const bigPlay = root.querySelector("#cin-big-play");
    const btnPlay = root.querySelector("#cin-play");
    const btnStop = root.querySelector("#cin-stop");
    const btnBack = root.querySelector("#cin-back");
    const btnFwd  = root.querySelector("#cin-fwd");
    const seek    = root.querySelector("#cin-seek");
    const timeEl  = root.querySelector("#cin-time");
    const btnRate = root.querySelector("#cin-rate");
    const btnMute = root.querySelector("#cin-mute");
    const vol     = root.querySelector("#cin-vol");
    const btnFull = root.querySelector("#cin-full");
    const controlsBar = root.querySelector(".cinema-controls");

    const rates = [1.0, 1.25, 1.5];
    let rateIdx = 0;
    vid.volume = 0.9;

    function fmt(sec) {
      if (!isFinite(sec) || sec < 0) return "00:00";
      const m = Math.floor(sec / 60);
      const s = Math.floor(sec % 60);
      return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
    }

    function syncTimeUI() {
      const dur = vid.duration || 180;
      const cur = vid.currentTime || 0;
      timeEl.textContent = `${fmt(cur)} / ${fmt(dur)}`;
      if (!seek.matches(":active")) {
        seek.value = Math.round((cur / dur) * 1000) || 0;
      }
    }

    function togglePlay() {
      playFX("brassTick");
      if (vid.paused || vid.ended) {
        vid.play().catch(() => {});
      } else {
        vid.pause();
      }
    }

    function stopAndReset() {
      playFX("woodTap");
      vid.pause();
      try { vid.currentTime = 0.15; } catch (_) {}
      seek.value = 0;
      stage.classList.remove("playing");
      btnPlay.textContent = "▶ 播放";
      timeEl.textContent = `00:00 / ${fmt(vid.duration || 180)}`;
      if (window.SoundFX) window.SoundFX.setVideoDuck(false);
    }

    let fsHideTimer = null;
    let fsEnteredAt = 0;
    let pointerInUiZone = false;
    let draggingControl = false;

    function isRootFullscreen() {
      const fsEl = document.fullscreenElement || document.webkitFullscreenElement;
      return fsEl === root || root.classList.contains("cinema-pseudo-fs");
    }

    function clearFsHideTimer() {
      if (fsHideTimer) {
        clearTimeout(fsHideTimer);
        fsHideTimer = null;
      }
    }

    function scheduleFsHide(delayMs) {
      clearFsHideTimer();
      fsHideTimer = setTimeout(() => {
        if (isRootFullscreen() && !pointerInUiZone && !draggingControl) {
          root.classList.add("fs-ui-hidden");
        }
      }, typeof delayMs === "number" ? delayMs : 1000);
    }

    function isPointerOverUiPosition(clientX, clientY) {
      const rootRect = root.getBoundingClientRect();
      if (controlsBar) {
        const cr = controlsBar.getBoundingClientRect();
        // 当 UI 隐藏时带有 translateY(16px)，此处还原真实位置并延伸至屏幕底边方便鼠标移入唤醒
        const shiftY = root.classList.contains("fs-ui-hidden") ? 16 : 0;
        const uiTop = (cr.top - shiftY) - 10;
        const uiBottom = Math.max(cr.bottom - shiftY + 12, rootRect.bottom);
        const uiLeft = cr.left - 10;
        const uiRight = cr.right + 10;
        return clientX >= uiLeft && clientX <= uiRight && clientY >= uiTop && clientY <= uiBottom;
      }
      const vh = rootRect.height || window.innerHeight;
      const localY = clientY - rootRect.top;
      return localY >= (vh - 96) && localY <= vh;
    }

    function onFsStateChanged() {
      const isFs = isRootFullscreen();
      btnFull.textContent = isFs ? "✕ 退出全屏" : "⛶ 全屏播放";
      clearFsHideTimer();
      pointerInUiZone = false;
      root.classList.remove("fs-ui-hidden");
      if (isFs) {
        fsEnteredAt = performance.now();
        // 进入全屏后若尚未播放则自动继续/开始播放，并在 1s 后自动隐藏播放器 UI
        scheduleFsHide(1000);
      }
    }

    function exitCinemaFullscreen() {
      const fsEl = document.fullscreenElement || document.webkitFullscreenElement;
      if (fsEl === root) {
        if (document.exitFullscreen) document.exitFullscreen().catch(() => {});
        else if (document.webkitExitFullscreen) document.webkitExitFullscreen();
      }
      if (root.classList.contains("cinema-pseudo-fs")) {
        root.classList.remove("cinema-pseudo-fs");
        onFsStateChanged();
      }
    }

    function toggleFullscreen() {
      playFX("lensSnap");
      if (!isRootFullscreen()) {
        if (root.requestFullscreen) {
          root.requestFullscreen().catch(() => {
            root.classList.add("cinema-pseudo-fs");
            onFsStateChanged();
          });
        } else if (root.webkitRequestFullscreen) {
          root.webkitRequestFullscreen();
        } else {
          root.classList.add("cinema-pseudo-fs");
          onFsStateChanged();
        }
      } else {
        exitCinemaFullscreen();
      }
    }

    vid.addEventListener("loadedmetadata", () => {
      if (vid.currentTime === 0) {
        try { vid.currentTime = 0.15; } catch (_) {}
      }
      syncTimeUI();
    });
    vid.addEventListener("timeupdate", syncTimeUI);
    vid.addEventListener("play", () => {
      stage.classList.add("playing");
      btnPlay.textContent = "❚❚ 暂停";
      if (window.SoundFX) window.SoundFX.setVideoDuck(true);
    });
    vid.addEventListener("pause", () => {
      stage.classList.remove("playing");
      btnPlay.textContent = "▶ 播放";
      if (window.SoundFX) window.SoundFX.setVideoDuck(false);
    });
    vid.addEventListener("ended", () => {
      stage.classList.remove("playing");
      btnPlay.textContent = "▶ 重播";
      if (window.SoundFX) window.SoundFX.setVideoDuck(false);
    });

    vid.addEventListener("click", togglePlay);
    vid.addEventListener("dblclick", toggleFullscreen);
    bigPlay.addEventListener("click", (e) => { e.stopPropagation(); togglePlay(); });
    btnPlay.addEventListener("click", togglePlay);
    btnStop.addEventListener("click", stopAndReset);
    btnBack.addEventListener("click", () => { playFX("brassTick"); vid.currentTime = Math.max(0, (vid.currentTime || 0) - 10); });
    btnFwd.addEventListener("click", () => { playFX("brassTick"); vid.currentTime = Math.min(vid.duration || 180, (vid.currentTime || 0) + 10); });

    seek.addEventListener("input", () => {
      const dur = vid.duration || 180;
      vid.currentTime = (seek.value / 1000) * dur;
      syncTimeUI();
    });

    btnRate.addEventListener("click", () => {
      playFX("brassTick");
      rateIdx = (rateIdx + 1) % rates.length;
      vid.playbackRate = rates[rateIdx];
      btnRate.textContent = `${rates[rateIdx].toFixed(2).replace(/\.00$/, ".0").replace(/0$/, "")}×`;
    });

    btnMute.addEventListener("click", () => {
      playFX("brassTick");
      vid.muted = !vid.muted;
      btnMute.textContent = vid.muted ? "静音" : "音量";
    });
    vol.addEventListener("input", () => {
      vid.volume = vol.value / 100;
      if (vid.volume > 0 && vid.muted) {
        vid.muted = false;
        btnMute.textContent = "音量";
      }
    });

    [seek, vol].forEach((slider) => {
      slider.addEventListener("pointerdown", () => { draggingControl = true; clearFsHideTimer(); });
    });
    window.addEventListener("pointerup", () => {
      if (draggingControl) {
        draggingControl = false;
        if (isRootFullscreen() && !pointerInUiZone) scheduleFsHide(1000);
      }
    });

    // 全屏下仅当鼠标移动到播放器底部 UI 位置时才重新浮现，移开 UI 位置 1s 后再次隐去
    window.addEventListener("mousemove", (e) => {
      if (!isRootFullscreen()) return;
      if (performance.now() - fsEnteredAt < 120) return;
      const overUi = isPointerOverUiPosition(e.clientX, e.clientY) ||
        (!root.classList.contains("fs-ui-hidden") && controlsBar && controlsBar.matches(":hover"));
      if (overUi) {
        pointerInUiZone = true;
        clearFsHideTimer();
        root.classList.remove("fs-ui-hidden");
      } else if (pointerInUiZone) {
        pointerInUiZone = false;
        if (!draggingControl) scheduleFsHide(1000);
      }
    });

    // 保留 Esc 键位直接退出全屏功能（兼容原生 Fullscreen API 与无边框窗口/自动化环境）
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && isRootFullscreen()) {
        exitCinemaFullscreen();
      }
    });

    btnFull.addEventListener("click", toggleFullscreen);
    document.addEventListener("fullscreenchange", onFsStateChanged);
    document.addEventListener("webkitfullscreenchange", onFsStateChanged);

    // 切离 P10 时自动退出全屏、暂停视频并恢复章节背景音乐
    window.PauseDeckMedia = function () {
      if (isRootFullscreen()) {
        exitCinemaFullscreen();
      }
      if (!vid.paused) {
        vid.pause();
      }
      if (window.SoundFX) window.SoundFX.setVideoDuck(false);
    };
  }

  /* ---------------- 12. P41 · 全篇知识梳理树状示意图与模块联络网 ---------------- */
  function initKnowledgeTree() {
    const root = document.getElementById("inst-ktree");
    if (!root) return;

    const trunks = [
      { id: "T2", title: "II · 历史时空现场", sub: "P05–P10 · 空间与群像底座", y: 54,  page: 5,  color: "#C9A44C",
        leaves: [
          { text: "粤道 2,400km 七段与寒冬返程", chain: "B" },
          { text: "三方九组行动者（老手/藩王/汤氏）", chain: "B" },
          { text: "方志盲区：商镇吴城与大报恩寺塔", chain: "C" }
        ]
      },
      { id: "T3", title: "III · Kops 选文精读", sub: "P11–P19 · 五幕翻案与批判", y: 162, page: 11, color: "#DF5C40",
        leaves: [
          { text: "表1：日银占比暴跌与郑氏封锁", chain: "A" },
          { text: "联清剿郑密令与紫禁城四方暗战", chain: "B" },
          { text: "表2：离岸联军兑现与双盲区批判", chain: "A" }
        ]
      },
      { id: "T4", title: "IV · 四维史料考证", sub: "P20–P25 · 原档账簿与改绘", y: 270, page: 20, color: "#C9A44C",
        leaves: [
          { text: "四方一手原档（VOC/清档/密报/印本）", chain: "B" },
          { text: "六笔复式损益账与藩王胡椒盘剥", chain: "A" },
          { text: "国博素描五处改绘与“中国风”母本", chain: "C" }
        ]
      },
      { id: "T5", title: "V · 历史追问与五国网", sub: "P26–P36 · 十五问与亚太坐标", y: 378, page: 26, color: "#89ABD8",
        leaves: [
          { text: "双语圣旨“结构性合谋”与八月海禁", chain: "B" },
          { text: "看不见的君主（紫禁城 vs 江户参府）", chain: "C" },
          { text: "六次荷使终局与葡西荷英法亚太网", chain: "A" }
        ]
      },
      { id: "T6", title: "VI · 镜像与选文总评", sub: "P37–P42 · Kops总评与余韵", y: 486, page: 37, color: "#78AC92",
        leaves: [
          { text: "纸面朝贡禁令 vs 台面下离岸潜流", chain: "A" },
          { text: "Kops 四维总评：结构·立场·双局限", chain: "B" },
          { text: "商业账本失意 vs 东西双向文化镜像", chain: "C" }
        ]
      }
    ];

    const hubs = [
      { chain: "A", y: 105, color: "#E8CB82", stroke: "#C9A44C", bg: "rgba(201,164,76,0.14)",
        kicker: "LINKAGE I · 经济动力联络线", title: "全球生丝—白银驱动环",
        desc: "串联 III表1/表2 ⇄ IV复式账 ⇄ V五国亚太网：生丝换银危机倒逼叩关，在藩王寻租下达成“有条件成功”。" },
      { chain: "B", y: 274, color: "#FFA692", stroke: "#DF5C40", bg: "rgba(178,58,34,0.17)",
        kicker: "LINKAGE II · 制度博弈联络线", title: "央地安全—翻译缓冲环",
        desc: "串联 II三方群像 ⇄ III密令/汤氏 ⇄ V海禁/圣旨：海禁防郑锁死设馆，通事双向改译维系公司与皇权体面。" },
      { chain: "C", y: 443, color: "#A9C7EE", stroke: "#89ABD8", bg: "rgba(137,171,216,0.15)",
        kicker: "LINKAGE III · 视觉文明联络线", title: "现场写生—欧洲中国风环",
        desc: "串联 II吴城/琉璃塔 ⇄ IV素描改绘 ⇄ VI双向镜像：工坊欧化转译将外交受挫逆转为百余年欧洲视觉母本。" }
    ];

    const chainColor = { A: "#E8CB82", B: "#DF5C40", C: "#89ABD8" };

    // 构建 SVG 树干分支与跨模块联络曲线
    let edgesSvg = "";
    let arcsSvg = "";
    let nodesSvg = "";

    // 1. 总根卡片 (x=14..254, y=196..344)
    const rootX = 14, rootW = 242, rootY = 196, rootH = 148, rootCY = 270;
    nodesSvg += `
      <g class="ktree-node" data-jump-page="1">
        <rect x="${rootX}" y="${rootY}" width="${rootW}" height="${rootH}" rx="3" fill="#1E160F" stroke="#E8CB82" stroke-width="2"/>
        <rect x="${rootX}" y="${rootY}" width="5" height="${rootH}" fill="#B23A22"/>
        <text x="${rootX + 16}" y="${rootY + 28}" fill="#C9A44C" font-size="13.5" font-family="Palatino,serif" letter-spacing="1.5" font-weight="700">RADIX · 核心总枢轴</text>
        <text x="${rootX + 16}" y="${rootY + 58}" fill="#FBF6EA" font-size="18.5" font-weight="700">1655–1657 荷兰首次访华</text>
        <text x="${rootX + 16}" y="${rootY + 86}" fill="#E8CB82" font-size="15.5">“公司—国家” × 定鼎清廷</text>
        <line x1="${rootX + 16}" y1="${rootY + 102}" x2="${rootX + rootW - 16}" y2="${rootY + 102}" stroke="rgba(201,164,76,0.4)"/>
        <text x="${rootX + 16}" y="${rootY + 126}" fill="#CFC0A3" font-size="15">空间 · 制度 · 观看 三重错位</text>
      </g>`;

    // 2. 五大主干与十五个子模块节点
    const trunkX = 304, trunkW = 220, trunkH = 74;
    const leafX = 574, leafW = 396, leafH = 29;
    const hubX = 1058, hubW = 378, hubH = 138;

    trunks.forEach((tr) => {
      const ty = tr.y - trunkH / 2;
      // Root -> Trunk 三次贝塞尔树枝
      edgesSvg += `<path class="ktree-branch-edge" d="M${rootX + rootW},${rootCY} C${rootX + rootW + 28},${rootCY} ${trunkX - 28},${tr.y} ${trunkX},${tr.y}"/>`;

      nodesSvg += `
        <g class="ktree-node" data-jump-page="${tr.page}">
          <rect x="${trunkX}" y="${ty}" width="${trunkW}" height="${trunkH}" rx="2" fill="#18120C" stroke="${tr.color}" stroke-width="1.6"/>
          <rect x="${trunkX}" y="${ty}" width="4" height="${trunkH}" fill="${tr.color}"/>
          <text x="${trunkX + 14}" y="${ty + 30}" fill="#FBF6EA" font-size="18" font-weight="700">${tr.title}</text>
          <text x="${trunkX + 14}" y="${ty + 54}" fill="#CFC0A3" font-size="14.5">${tr.sub}</text>
        </g>`;

      tr.leaves.forEach((lf, li) => {
        const lyCenter = tr.y + (li - 1) * 33;
        const ly = lyCenter - leafH / 2;
        const cc = chainColor[lf.chain];

        // Trunk -> Leaf 分叉线
        edgesSvg += `<path class="ktree-branch-edge" data-chain="${lf.chain}" d="M${trunkX + trunkW},${tr.y} C${trunkX + trunkW + 26},${tr.y} ${leafX - 24},${lyCenter} ${leafX},${lyCenter}"/>`;

        // Leaf -> Corresponding Synthesis Hub 跨模块联络虚线弧
        const targetHub = hubs.find((h) => h.chain === lf.chain);
        if (targetHub) {
          arcsSvg += `<path class="ktree-link-arc" data-chain="${lf.chain}" stroke="${cc}" opacity="0.58"
                            d="M${leafX + leafW},${lyCenter} C${leafX + leafW + 46},${lyCenter} ${hubX - 46},${targetHub.y} ${hubX},${targetHub.y}"/>`;
        }

        nodesSvg += `
          <g class="ktree-node ktree-leaf" data-chain="${lf.chain}" data-filter-trigger="${lf.chain}">
            <rect x="${leafX}" y="${ly}" width="${leafW}" height="${leafH}" rx="2" fill="rgba(26,19,13,0.92)" stroke="rgba(132,106,51,0.58)" stroke-width="1.1"/>
            <circle cx="${leafX + 15}" cy="${lyCenter}" r="4.5" fill="${cc}"/>
            <text x="${leafX + 28}" y="${lyCenter + 5.5}" fill="#F2E7D1" font-size="15.5">${lf.text}</text>
          </g>`;
      });
    });

    // 3. 右侧三大跨模块合成枢纽卡
    hubs.forEach((hb) => {
      const hy = hb.y - hubH / 2;
      const lines = [hb.desc.slice(0, 23), hb.desc.slice(23, 46), hb.desc.slice(46)];
      nodesSvg += `
        <g class="ktree-node ktree-hub" data-chain="${hb.chain}" data-filter-trigger="${hb.chain}">
          <rect x="${hubX}" y="${hy}" width="${hubW}" height="${hubH}" rx="3" fill="#17110B" stroke="${hb.stroke}" stroke-width="1.8"/>
          <rect x="${hubX}" y="${hy}" width="${hubW}" height="4" fill="${hb.stroke}"/>
          <text x="${hubX + 16}" y="${hy + 25}" fill="${hb.color}" font-size="13.5" font-family="Palatino,serif" letter-spacing="1.2" font-weight="700">${hb.kicker}</text>
          <text x="${hubX + 16}" y="${hy + 52}" fill="#FBF6EA" font-size="19.5" font-weight="700">${hb.title}</text>
          <text x="${hubX + 16}" y="${hy + 80}" fill="#E6D9C0" font-size="15">${lines[0]}</text>
          <text x="${hubX + 16}" y="${hy + 102}" fill="#E6D9C0" font-size="15">${lines[1]}</text>
          ${lines[2] ? `<text x="${hubX + 16}" y="${hy + 124}" fill="#E6D9C0" font-size="15">${lines[2]}</text>` : ""}
        </g>`;
    });

    root.innerHTML = `
      <div class="ktree-wrap">
        <div class="ktree-bar">
          <div style="display:flex;gap:8px;align-items:center;flex-wrap:nowrap">
            <button type="button" class="btn-renaissance active" style="white-space:nowrap" data-kt-filter="ALL">全部树状结构与联络</button>
            <button type="button" class="btn-renaissance" style="white-space:nowrap" data-kt-filter="A">① 银丝经济环（金线）</button>
            <button type="button" class="btn-renaissance" style="white-space:nowrap" data-kt-filter="B">② 央地制度环（朱线）</button>
            <button type="button" class="btn-renaissance" style="white-space:nowrap" data-kt-filter="C">③ 视觉镜像环（蓝线）</button>
          </div>
          <span style="font-size:15px;color:var(--parch-d);white-space:nowrap">四级脉络：总枢轴 → 五大篇章 → 十五节点 → 三大跨章联络环</span>
        </div>
        <div class="ktree-stage">
          <svg viewBox="0 0 1452 544" preserveAspectRatio="xMidYMid meet" aria-label="全篇知识梳理树状与模块联络示意图">
            <g id="kt-edges">${edgesSvg}</g>
            <g id="kt-arcs">${arcsSvg}</g>
            <g id="kt-nodes">${nodesSvg}</g>
          </svg>
        </div>
      </div>`;

    let curFilter = "ALL";
    function applyFilter(chain) {
      curFilter = chain;
      root.querySelectorAll("[data-kt-filter]").forEach((b) => b.classList.toggle("active", b.dataset.ktFilter === chain));
      root.querySelectorAll(".ktree-leaf, .ktree-hub").forEach((el) => {
        const match = chain === "ALL" || el.dataset.chain === chain;
        el.classList.toggle("ktree-dimmed", !match);
      });
      root.querySelectorAll(".ktree-link-arc").forEach((arc) => {
        const match = chain === "ALL" || arc.dataset.chain === chain;
        arc.classList.toggle("ktree-dimmed", !match);
        arc.classList.toggle("ktree-hi", chain !== "ALL" && match);
      });
    }

    root.addEventListener("click", (e) => {
      const fb = e.target.closest("[data-kt-filter]");
      if (fb) {
        playFX("woodTap");
        applyFilter(fb.dataset.ktFilter);
        return;
      }
      const trig = e.target.closest("[data-filter-trigger]");
      if (trig) {
        playFX("woodTap");
        const ch = trig.dataset.filterTrigger;
        applyFilter(curFilter === ch ? "ALL" : ch);
        return;
      }
      const jp = e.target.closest("[data-jump-page]");
      if (jp && window.DeckApp) {
        playFX("softSlide");
        window.DeckApp.go(+jp.dataset.jumpPage - 1);
      }
    });
  }

  /* ---------------- 13. 古籍图版高清放大灯箱 ---------------- */
  function initLightbox() {
    const lb = document.getElementById("lightbox");
    const lbImg = document.getElementById("lightbox-img");
    const lbCap = document.getElementById("lightbox-cap");
    if (!lb) return;

    document.addEventListener("click", (e) => {
      if (lb.classList.contains("on")) { lb.classList.remove("on"); return; }
      const pf = e.target.closest(".plate-frame");
      if (!pf) return;
      const img = pf.querySelector("img");
      if (!img || !img.getAttribute("src")) return;
      e.stopPropagation();
      lbImg.src = img.src;
      const capEl = pf.querySelector(".plate-cap span");
      lbCap.textContent = capEl ? capEl.textContent : (img.alt || "馆藏历史图版原件");
      lb.classList.add("on");
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && lb.classList.contains("on")) {
        e.stopPropagation(); lb.classList.remove("on");
      }
    });
  }

  window.InstrumentWake = function (pageNo) {
    if (wakeHandlers[pageNo]) wakeHandlers[pageNo]();
  };

  window.addEventListener("DOMContentLoaded", () => {
    initVolvella();
    initPortolan();
    initStudiolo();
    initHorologium();
    initCollator();
    initLedger();
    initPalimpsest();
    initLociMemoriae();
    initAtlasViewers();
    initCinemaPlayer();
    initKnowledgeTree();
    initCanvasEffects();
    initLightbox();
  });
})();
