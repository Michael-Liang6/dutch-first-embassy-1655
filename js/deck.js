/* ==========================================================================
   THEATRUM HISTORIAE · 主放映控制与多向建筑感归位动效引擎
   ========================================================================== */

(function () {
  let slides = [];
  let N = 0;
  let cur = 0;
  let presenterWin = null;
  let bc = null;

  try {
    bc = new BroadcastChannel("theatrum_dutch_embassy_1655");
  } catch (_) {}

  function fitViewport() {
    const deck = document.getElementById("deck");
    if (!deck) return;
    const s = Math.min((window.innerWidth - 16) / 1600, (window.innerHeight - 16) / 900);
    deck.style.transform = `translate(-50%, -50%) scale(${s.toFixed(4)})`;
  }

  /* 为每一页的版块、器物与图表自动装配多向归位（Homing）轨迹 */
  function assignHomingChoreography() {
    slides.forEach((sl) => {
      const stage = sl.querySelector(".stage-area");
      if (!stage) return;

      // 1. 双翼对向合拢布局（器物左右分栏、双栏对比、左窄右宽、左图右卡、追问五地图大画幅）
      const splitSelectors = ".volvella-wrap, .portolan-wrap, .studiolo-wrap, .horologium-wrap, .ledger-wrap, .palimpsest-wrap, .loci-wrap, .atlas-wrap";
      const splitRoot = stage.matches(".grid-2, .grid-chart-right, .grid-left-narrow")
        ? stage
        : stage.querySelector(splitSelectors + ", .grid-2, .grid-chart-right, .grid-left-narrow");

      if (splitRoot && splitRoot.children.length === 2) {
        const leftWing = splitRoot.children[0];
        const rightWing = splitRoot.children[1];
        leftWing.classList.add("homing-left");
        rightWing.classList.add("homing-right");

        // 若某翼内部由多张子卡片纵向叠合，赋予阶梯归位
        [leftWing, rightWing].forEach((wing) => {
          if (wing.classList.contains("flex-col") || wing.style.display === "grid") {
            Array.from(wing.children).forEach((ch, idx) => {
              if (ch.classList.contains("panel") || ch.tagName === "A") {
                ch.classList.add("homing-rise");
                ch.style.setProperty("--stagger", idx + 1);
              }
            });
          }
        });
      }

      // 2. 三栏 / 四栏 / 2x2 矩阵 / 卷轴并置阵列：依次阶梯上升落槽
      const multiGrids = stage.matches(".grid-3, .grid-4")
        ? [stage]
        : Array.from(stage.querySelectorAll(".grid-3, .grid-4, .kops-quad-grid, .collator-scrolls"));

      multiGrids.forEach((g) => {
        Array.from(g.children).forEach((card, idx) => {
          card.classList.add("homing-rise");
          card.style.setProperty("--stagger", idx);
        });
      });

      // 3. 上下分层舞台（如 P02 顶部四指标 + 底部三视角，P23 上谱系 + 下三影响，P38 上总命题 + 下三柱）
      if (!splitRoot && !stage.classList.contains("panel") && stage.children.length === 2 && !stage.classList.contains("collator-wrap")) {
        stage.children[0].classList.add("homing-drop");
        if (!stage.children[1].matches(".grid-3, .grid-4, .kops-quad-grid")) {
          stage.children[1].classList.add("homing-rise");
          stage.children[1].style.setProperty("--stagger", 2);
        }
      }
      const kopsWrap = stage.querySelector(".kops-sum-wrap");
      if (kopsWrap && kopsWrap.children.length === 2) {
        kopsWrap.children[0].classList.add("homing-drop");
      }

      // 4. 单幅长文本手稿/大表页（如 P11, P24, P29）与校勘书案外壳
      if (stage.classList.contains("panel")) {
        stage.classList.add("homing-rise");
        if (stage.children.length === 2) {
          stage.children[1].classList.add("homing-left");
          stage.children[1].style.setProperty("--stagger", 3);
        }
      }
      const colWrap = stage.querySelector(".collator-wrap");
      if (colWrap && colWrap.children.length >= 3) {
        colWrap.children[0].classList.add("homing-drop");
        colWrap.children[1].classList.add("homing-rise");
        colWrap.children[1].style.setProperty("--stagger", 1);
        colWrap.children[2].classList.add("homing-rise");
        colWrap.children[2].style.setProperty("--stagger", 3);
      }
      const stackWrap = stage.querySelector(".cinema-wrap, .ktree-wrap");
      if (stackWrap && stackWrap.children.length === 2) {
        stackWrap.children[0].classList.add("homing-drop");
        stackWrap.children[1].classList.add("homing-rise");
        stackWrap.children[1].style.setProperty("--stagger", 2);
      }

      // 5. 表格行轻微错落归位
      stage.querySelectorAll("tbody tr").forEach((tr, idx) => {
        tr.classList.add("homing-rise");
        tr.style.setProperty("--stagger", idx + 1);
      });

      // 6. SVG 柱状图与折线自动挂载生长/描边动画（仅针对数据柱，跳过顶部小图例方块）
      stage.querySelectorAll("svg rect").forEach((r) => {
        const h = parseFloat(r.getAttribute("height") || "0");
        const w = parseFloat(r.getAttribute("width") || "0");
        if (h >= 8 && w >= 28 && w <= 80) {
          r.classList.add("bar-grow");
        }
      });
      stage.querySelectorAll("svg polyline:not(#route-shadow):not(#route-active)").forEach((pl) => {
        pl.classList.add("line-draw");
      });
    });
  }

  function broadcastState() {
    const payload = {
      type: "DECK_SYNC",
      slideIndex: cur,
      total: N,
      title: slides[cur] ? (slides[cur].dataset.title || "") : "",
      ts: Date.now()
    };
    if (presenterWin && !presenterWin.closed) {
      try { presenterWin.postMessage(payload, "*"); } catch (_) {}
    }
    if (bc) {
      try { bc.postMessage(payload); } catch (_) {}
    }
    try {
      localStorage.setItem("theatrum_dutch_sync", JSON.stringify(payload));
    } catch (_) {}
  }

  function buildOverview() {
    const ovlList = document.getElementById("ovl-list");
    if (ovlList) {
      ovlList.innerHTML = slides.map((s, i) => {
        const pno = String(i + 1).padStart(2, "0");
        const t = s.dataset.title || `第 ${i + 1} 页`;
        return `<li><a href="#${i + 1}"><b>${pno}</b><span>${t}</span></a></li>`;
      }).join("");
    }
  }

  const warmedUrls = new Set();
  function prewarmSlideAssets(idx) {
    const sl = slides[idx];
    if (!sl) return;
    sl.querySelectorAll(".bg").forEach((el) => {
      const bg = el.style.backgroundImage || "";
      const m = bg.match(/url\(["']?([^"')]+)["']?\)/);
      if (m && m[1] && !warmedUrls.has(m[1])) {
        warmedUrls.add(m[1]);
        const im = new Image();
        im.src = m[1];
      }
    });
    sl.querySelectorAll("img[src]").forEach((img) => {
      const s = img.getAttribute("src");
      if (s && !warmedUrls.has(s)) {
        warmedUrls.add(s);
        const im = new Image();
        im.src = s;
      }
    });
  }

  function show(i, silentSync, isInitial) {
    if (!N) return;
    const target = Math.max(0, Math.min(N - 1, i));
    const changed = target !== cur;
    const dir = target >= cur ? "next" : "prev";

    if (changed && slides[cur]) {
      // 离开当前页时若视频仍在播放则自动暂停，恢复章节 BGM
      if (window.PauseDeckMedia) window.PauseDeckMedia();
      const prevSlide = slides[cur];
      prevSlide.classList.remove("on", "leaving-next", "leaving-prev");
      const leaveCls = dir === "next" ? "leaving-next" : "leaving-prev";
      prevSlide.classList.add(leaveCls);
      setTimeout(() => prevSlide.classList.remove("leaving-next", "leaving-prev"), 520);
    }

    cur = target;
    const sl = slides[cur];
    sl.classList.remove("leaving-next", "leaving-prev");
    sl.classList.add("on");

    // 同步当前章节自适应 BGM 曲风，并按 70% 配比触发切页音效
    if (window.SoundFX) {
      if (!isInitial && changed) window.SoundFX.slide(cur + 1);
      else window.SoundFX.syncSection(cur + 1);
    }

    // 触发当前页交互器物的机械唤醒归位动作
    if (window.InstrumentWake) {
      window.InstrumentWake(cur + 1);
    }

    const pnoEl = sl.querySelector(".pageno");
    if (pnoEl) {
      pnoEl.innerHTML = `<b>${String(cur + 1).padStart(2, "0")}</b> / ${String(N).padStart(2, "0")}`;
    }
    const cnt = document.getElementById("cnt");
    if (cnt) cnt.textContent = `${String(cur + 1).padStart(2, "0")} / ${N}`;
    const prog = document.getElementById("prog");
    if (prog) prog.style.width = `${(((cur + 1) / N) * 100).toFixed(2)}%`;

    document.querySelectorAll("#ovl-list a").forEach((a, idx) => {
      a.classList.toggle("cur", idx === cur);
    });

    if (location.hash !== "#" + (cur + 1)) {
      history.replaceState(null, "", "#" + (cur + 1));
    }
    if (!silentSync) broadcastState();
    setTimeout(() => {
      prewarmSlideAssets(cur + 1);
      prewarmSlideAssets(cur + 2);
    }, 160);
  }

  function next() { if (cur < N - 1) show(cur + 1); }
  function prev() { if (cur > 0) show(cur - 1); }

  function openPresenterConsole() {
    const url = "presenter.html#" + (cur + 1);
    presenterWin = window.open(
      url,
      "TheatrumPresenterConsole",
      "width=1140,height=800,menubar=no,toolbar=no,location=no,status=no,resizable=yes,scrollbars=yes"
    );
    if (presenterWin) {
      presenterWin.focus();
      setTimeout(broadcastState, 350);
      setTimeout(broadcastState, 900);
    }
  }

  window.DeckApp = { go: show, next, prev, openPresenter: openPresenterConsole };

  window.addEventListener("DOMContentLoaded", () => {
    slides = Array.from(document.querySelectorAll(".slide"));
    N = slides.length;
    fitViewport();
    window.addEventListener("resize", fitViewport);
    buildOverview();
    // 延后一帧等待 instruments.js 挂载完毕后绑定多向归位类
    setTimeout(assignHomingChoreography, 0);

    let wakeTimer = null;
    function wakeHud() {
      document.body.classList.add("awake");
      if (wakeTimer) clearTimeout(wakeTimer);
      wakeTimer = setTimeout(() => document.body.classList.remove("awake"), 2400);
    }
    window.addEventListener("mousemove", wakeHud);

    const ovl = document.getElementById("ovl");
    const lb = document.getElementById("lightbox");

    document.addEventListener("keydown", (e) => {
      if (lb && lb.classList.contains("on")) return;
      const fsEl = document.fullscreenElement || document.webkitFullscreenElement;
      const cinRoot = document.getElementById("inst-cinema");
      const inCinemaFs = cinRoot && (fsEl === cinRoot || cinRoot.classList.contains("cinema-pseudo-fs"));
      const k = e.key;
      if (inCinemaFs) {
        if (k === " ") {
          e.preventDefault();
          const v = document.getElementById("cin-video");
          if (v) { if (v.paused) v.play().catch(() => {}); else v.pause(); }
        }
        return; // 视频独立全屏时将 Esc 等按键交由播放器直接退出全屏，避免误翻页
      }
      if (k === "ArrowRight" || k === "ArrowDown" || k === " " || k === "PageDown") {
        e.preventDefault(); next();
      } else if (k === "ArrowLeft" || k === "ArrowUp" || k === "PageUp") {
        e.preventDefault(); prev();
      } else if (k === "Home") {
        e.preventDefault(); show(0);
      } else if (k === "End") {
        e.preventDefault(); show(N - 1);
      } else if (k === "o" || k === "O") {
        e.preventDefault(); if (ovl) ovl.classList.toggle("on");
      } else if (k === "Escape") {
        if (ovl && ovl.classList.contains("on")) ovl.classList.remove("on");
      } else if (k === "f" || k === "F") {
        e.preventDefault();
        if (!document.fullscreenElement) document.documentElement.requestFullscreen().catch(() => {});
        else document.exitFullscreen().catch(() => {});
      } else if (k === "p" || k === "P") {
        e.preventDefault(); openPresenterConsole();
      } else if (k === "m" || k === "M") {
        e.preventDefault(); if (window.SoundFX) window.SoundFX.toggleMute();
      } else if (k === "b" || k === "B") {
        e.preventDefault(); if (window.SoundFX) window.SoundFX.toggleBgm();
      }
    });

    const bPrev = document.getElementById("bprev");
    const bNext = document.getElementById("bnext");
    const bOvl  = document.getElementById("bovl");
    const bPres = document.getElementById("bpres");
    const bBgm  = document.getElementById("bbgm");
    const bBgmPill = document.getElementById("bgm-pill");
    const bSnd  = document.getElementById("bsnd");
    const bFull = document.getElementById("bfull");
    if (bPrev) bPrev.onclick = prev;
    if (bNext) bNext.onclick = next;
    if (bOvl)  bOvl.onclick  = () => ovl && ovl.classList.toggle("on");
    if (bPres) bPres.onclick = openPresenterConsole;
    if (bBgm)  bBgm.onclick  = () => window.SoundFX && window.SoundFX.toggleBgm();
    if (bBgmPill) bBgmPill.onclick = () => window.SoundFX && window.SoundFX.toggleBgm();
    if (bSnd)  bSnd.onclick  = () => window.SoundFX && window.SoundFX.toggleMute();
    if (bFull) bFull.onclick = () => {
      if (!document.fullscreenElement) document.documentElement.requestFullscreen().catch(() => {});
      else document.exitFullscreen().catch(() => {});
    };

    document.addEventListener("click", (e) => {
      const a = e.target.closest("a[href^='#']");
      if (a) {
        e.preventDefault();
        const targetPage = parseInt(a.getAttribute("href").slice(1), 10);
        if (targetPage >= 1 && targetPage <= N) {
          if (ovl) ovl.classList.remove("on");
          show(targetPage - 1);
        }
      }
    });

    function handleRemoteCommand(data) {
      if (!data || typeof data !== "object") return;
      if (data.type === "PRESENTER_CMD") {
        if (data.cmd === "next") next();
        else if (data.cmd === "prev") prev();
        else if (data.cmd === "goto" && typeof data.index === "number") show(data.index);
        else if (data.cmd === "ping") broadcastState();
      }
    }

    window.addEventListener("message", (e) => handleRemoteCommand(e.data));
    if (bc) bc.onmessage = (e) => handleRemoteCommand(e.data);
    window.addEventListener("storage", (e) => {
      if (e.key === "theatrum_presenter_cmd" && e.newValue) {
        try { handleRemoteCommand(JSON.parse(e.newValue)); } catch (_) {}
      }
    });

    window.addEventListener("hashchange", () => {
      const h = parseInt((location.hash || "").slice(1), 10);
      if (h >= 1 && h <= N && h - 1 !== cur) show(h - 1);
    });

    const initHash = parseInt((location.hash || "").slice(1), 10);
    show(initHash >= 1 && initHash <= N ? initHash - 1 : 0, false, true);
  });
})();
