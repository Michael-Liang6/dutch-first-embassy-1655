/* ==========================================================================
   THEATRUM HISTORIAE · 演示声学与六章独立采样室内乐 BGM 播控引擎
   1. 切页与页内音效（SoundFX）：严格维持约 70% 配比（30 / 42 页 = 71.4%），余 30% 静默留白
   2. 背景配乐（BGM）：加载由 SWAM 3 物理建模独奏弦乐/木管、Logic Pro 多层真实采样乐器库、
      Roland SOUND Canvas VA 古乐器与 ValhallaRoom 室内混响独立渲染母带化的 6 首 .m4a 音轨，
      随六大篇章在“舒缓沉思”与“轻快行旅”间平滑交叉淡入淡出（Crossfade），并在播放 P10
      配音解说视频时自动柔和闪避静音（Auto-Ducking）。
   ========================================================================== */

(function () {
  let ctx = null;
  let noiseBuf = null;
  let sfxMuted = false;

  // ---------------- 一、42 页中精选 30 页配置切页音效（30 / 42 = 71.4% ≈ 70%） ----------------
  const SLIDE_SOUND_MAP = {
    1:  "chime",     // P01 封面
    2:  "breeze",    // P02 历史悬念
    // P03 静默（汇报路径）
    4:  "breeze",    // P04 天文转盘
    5:  "chime",     // P05 章节 II 历史时空
    6:  "parchment", // P06 航路海图
    7:  "breeze",    // P07 镶嵌木柜
    8:  "breeze",    // P08 机械时钟
    9:  "parchment", // P09 吴城镇与琉璃塔原画
    10: "chime",     // P10 第二部分小结：21x9 往返全纪配音解说视频
    11: "chime",     // P11 章节 III 选文精读
    // P12 静默（五幕表格）
    13: "breeze",    // P13 表1量化图
    // P14 静默（秘密训令）
    // P15 静默（四方矩阵）
    16: "parchment", // P16 校勘书案
    17: "breeze",    // P17 表2翻案曲线
    // P18 静默（双盲区批判）
    // P19 静默（勘误卡）
    20: "chime",     // P20 章节 IV 史料考证
    // P21 静默（四方文本）
    22: "breeze",    // P22 商人账簿
    23: "parchment", // P23 透光叠页
    // P24 静默（手稿谱系）
    // P25 静默（名家表格）
    26: "chime",     // P26 章节 V 历史追问
    27: "breeze",    // P27 追问一
    // P28 静默（追问二）
    // P29 静默（追问三）
    30: "breeze",    // P30 追问四（六次荷使）
    31: "parchment", // P31 追问五 (1/5) 葡萄牙地图
    32: "parchment", // P32 追问五 (2/5) 西班牙地图
    33: "parchment", // P33 追问五 (3/5) 荷兰 VOC 地图
    34: "parchment", // P34 追问五 (4/5) 英国地图
    35: "parchment", // P35 追问五 (5/5) 法国地图
    36: "breeze",    // P36 十五问记忆剧场
    37: "chime",     // P37 章节 VI 结语致谢
    38: "breeze",    // P38 双向文化镜像升华
    39: "parchment", // P39 Kops (2002) 基准选文四维总结页
    // P40 静默（参考文献清单）
    41: "breeze",    // P41 全篇知识梳理树状联络图
    42: "chime"      // P42 敬请批评指正（终页）
  };

  function ensureContext() {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    if (!ctx) {
      ctx = new AC();
      const len = Math.floor(ctx.sampleRate * 1.2);
      noiseBuf = ctx.createBuffer(1, len, ctx.sampleRate);
      const data = noiseBuf.getChannelData(0);
      let b0 = 0, b1 = 0, b2 = 0;
      for (let i = 0; i < len; i++) {
        const w = Math.random() * 2 - 1;
        b0 = 0.99765 * b0 + w * 0.099046;
        b1 = 0.96300 * b1 + w * 0.296516;
        b2 = 0.57000 * b2 + w * 1.052691;
        data[i] = (b0 + b1 + b2 + w * 0.1848) * 0.18;
      }
    }
    if (ctx.state === "suspended") {
      ctx.resume().catch(() => {});
    }
    return ctx;
  }

  /* ---------------- 二、PPT 切页与文艺复兴器物微拟音 ---------------- */
  function playBreeze(ac, t) {
    const src = ac.createBufferSource();
    src.buffer = noiseBuf;
    const bp = ac.createBiquadFilter();
    bp.type = "bandpass";
    bp.Q.setValueAtTime(1.6, t);
    bp.frequency.setValueAtTime(210, t);
    bp.frequency.exponentialRampToValueAtTime(640, t + 0.11);
    bp.frequency.exponentialRampToValueAtTime(190, t + 0.28);

    const g = ac.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(0.22, t + 0.065);
    g.gain.exponentialRampToValueAtTime(0.0008, t + 0.29);

    const sub = ac.createOscillator();
    sub.type = "sine";
    sub.frequency.setValueAtTime(148, t);
    sub.frequency.exponentialRampToValueAtTime(92, t + 0.22);
    const sg = ac.createGain();
    sg.gain.setValueAtTime(0.0001, t);
    sg.gain.linearRampToValueAtTime(0.04, t + 0.04);
    sg.gain.exponentialRampToValueAtTime(0.0005, t + 0.24);

    src.connect(bp); bp.connect(g); g.connect(ac.destination);
    sub.connect(sg); sg.connect(ac.destination);
    src.start(t); src.stop(t + 0.31);
    sub.start(t); sub.stop(t + 0.25);
  }

  function playChime(ac, t) {
    playBreeze(ac, t);
    [587.33, 880.0].forEach((freq, i) => {
      const osc = ac.createOscillator();
      osc.type = i === 0 ? "triangle" : "sine";
      const start = t + i * 0.045;
      osc.frequency.setValueAtTime(freq, start);
      const lp = ac.createBiquadFilter();
      lp.type = "lowpass";
      lp.frequency.setValueAtTime(2200, start);
      const g = ac.createGain();
      g.gain.setValueAtTime(0.0001, start);
      g.gain.linearRampToValueAtTime(i === 0 ? 0.07 : 0.045, start + 0.018);
      g.gain.exponentialRampToValueAtTime(0.0006, start + 0.62);
      osc.connect(lp); lp.connect(g); g.connect(ac.destination);
      osc.start(start); osc.stop(start + 0.65);
    });
  }

  function playParchment(ac, t, shortMode) {
    const dur = shortMode ? 0.14 : 0.24;
    const src = ac.createBufferSource();
    src.buffer = noiseBuf;
    const hp = ac.createBiquadFilter();
    hp.type = "highpass";
    hp.frequency.setValueAtTime(620, t);
    const bp = ac.createBiquadFilter();
    bp.type = "bandpass";
    bp.Q.setValueAtTime(2.1, t);
    bp.frequency.setValueAtTime(1650, t);
    bp.frequency.exponentialRampToValueAtTime(920, t + dur);
    const g = ac.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(shortMode ? 0.12 : 0.18, t + 0.03);
    g.gain.exponentialRampToValueAtTime(0.0008, t + dur);
    src.connect(hp); hp.connect(bp); bp.connect(g); g.connect(ac.destination);
    src.start(t); src.stop(t + dur + 0.02);
  }

  function playBrassTick(ac, t) {
    const osc = ac.createOscillator();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(1480, t);
    osc.frequency.exponentialRampToValueAtTime(520, t + 0.045);
    const g = ac.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(0.08, t + 0.004);
    g.gain.exponentialRampToValueAtTime(0.0008, t + 0.055);
    osc.connect(g); g.connect(ac.destination);
    osc.start(t); osc.stop(t + 0.06);
  }

  function playWoodTap(ac, t) {
    const osc = ac.createOscillator();
    osc.type = "sine";
    osc.frequency.setValueAtTime(340, t);
    osc.frequency.exponentialRampToValueAtTime(128, t + 0.065);
    const g = ac.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(0.10, t + 0.005);
    g.gain.exponentialRampToValueAtTime(0.0008, t + 0.075);
    osc.connect(g); g.connect(ac.destination);
    osc.start(t); osc.stop(t + 0.08);
  }

  function playSoftSlide(ac, t) {
    const src = ac.createBufferSource();
    src.buffer = noiseBuf;
    const bp = ac.createBiquadFilter();
    bp.type = "bandpass";
    bp.Q.setValueAtTime(2.4, t);
    bp.frequency.setValueAtTime(360, t);
    bp.frequency.exponentialRampToValueAtTime(720, t + 0.10);
    const g = ac.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(0.11, t + 0.025);
    g.gain.exponentialRampToValueAtTime(0.0008, t + 0.12);
    src.connect(bp); bp.connect(g); g.connect(ac.destination);
    src.start(t); src.stop(t + 0.13);
  }

  function playLensSnap(ac, t) {
    playBrassTick(ac, t);
    playSoftSlide(ac, t + 0.015);
  }

  function triggerSFX(kind) {
    if (sfxMuted || !kind) return;
    const ac = ensureContext();
    if (!ac) return;
    const run = () => {
      const t = ac.currentTime + 0.005;
      switch (kind) {
        case "breeze":         playBreeze(ac, t); break;
        case "chime":          playChime(ac, t); break;
        case "parchment":      playParchment(ac, t, false); break;
        case "parchmentShort": playParchment(ac, t, true); break;
        case "brassTick":      playBrassTick(ac, t); break;
        case "woodTap":        playWoodTap(ac, t); break;
        case "softSlide":      playSoftSlide(ac, t); break;
        case "lensSnap":       playLensSnap(ac, t); break;
      }
    };
    if (ac.state === "suspended") ac.resume().then(run).catch(() => {});
    else run();
  }

  /* ==========================================================================
     三、六章独立制作真实采样室内乐 BGM 交叉淡入淡出引擎
     ========================================================================== */
  const BGM_TRACKS = {
    I:   { name: "古卷启封 · 舒缓", src: "assets/bgm/bgm-01-prologus.m4a",  vol: 0.28 },
    II:  { name: "粤道帆影 · 轻快", src: "assets/bgm/bgm-02-portolan.m4a",  vol: 0.26 },
    III: { name: "史海钩沉 · 律动", src: "assets/bgm/bgm-03-lectio.m4a",    vol: 0.27 },
    IV:  { name: "墨迹流光 · 舒缓", src: "assets/bgm/bgm-04-fontes.m4a",    vol: 0.26 },
    V:   { name: "沧海纵横 · 轻快", src: "assets/bgm/bgm-05-atlantes.m4a",  vol: 0.26 },
    VI:  { name: "双向镜像 · 舒缓", src: "assets/bgm/bgm-06-conclusio.m4a", vol: 0.28 }
  };

  function sectionForPage(p) {
    if (p <= 4)  return "I";
    if (p <= 10) return "II";
    if (p <= 19) return "III";
    if (p <= 25) return "IV";
    if (p <= 36) return "V";
    return "VI";
  }

  let bgmEnabled = true;
  let videoDucked = false;
  let currentSec = "I";
  let fadeTimer = null;
  let fadeDurationMs = 950;
  const audioPool = {};

  // 用户音量（0–100，默认 60 = 原母带基准音量；最高约 1.67 倍），并记忆在本地
  let userVol = 60;
  try {
    const saved = parseInt(localStorage.getItem("theatrum-bgm-vol"), 10);
    if (!isNaN(saved) && saved >= 0 && saved <= 100) userVol = saved;
  } catch (_) {}
  function volMult() { return userVol / 60; }
  function trackTarget(sec) { return Math.min(1, BGM_TRACKS[sec].vol * volMult()); }

  function getOrCreateAudio(sec) {
    if (audioPool[sec]) return audioPool[sec];
    const meta = BGM_TRACKS[sec];
    if (!meta) return null;
    const el = new Audio(meta.src);
    el.loop = true;
    el.preload = "auto";
    el.volume = 0;
    audioPool[sec] = el;
    return el;
  }

  function preloadAllTracks() {
    Object.keys(BGM_TRACKS).forEach((sec) => {
      getOrCreateAudio(sec);
    });
  }

  function ensureActiveTrackPlaying() {
    if (!bgmEnabled || videoDucked) return;
    const active = getOrCreateAudio(currentSec);
    if (!active) return;
    if (active.paused) {
      active.play().then(() => {
        scheduleFade(fadeDurationMs);
        refreshBgmUI();
      }).catch(() => {
        // 浏览器尚未解锁自动播放时静默等待首次交互
      });
    }
  }

  function scheduleFade(durationMs) {
    fadeDurationMs = Math.max(180, durationMs || 900);
    if (fadeTimer) return;
    const tickMs = 40;
    fadeTimer = setInterval(() => {
      let anyMoving = false;
      const step = tickMs / fadeDurationMs;

      Object.keys(BGM_TRACKS).forEach((sec) => {
        const el = audioPool[sec];
        if (!el) return;
        const shouldPlay = bgmEnabled && !videoDucked && sec === currentSec;
        const target = shouldPlay ? trackTarget(sec) : 0;
        const cur = el.volume;

        if (Math.abs(cur - target) <= 0.004) {
          el.volume = target;
          if (target === 0 && !el.paused) {
            el.pause();
          }
        } else {
          anyMoving = true;
          if (target > cur) {
            el.volume = Math.min(target, cur + step * Math.max(0.05, target) * 1.15);
          } else {
            el.volume = Math.max(target, cur - step * 0.35);
            if (target === 0 && el.volume <= 0.003 && !el.paused) {
              el.volume = 0;
              el.pause();
            }
          }
        }
      });

      if (!anyMoving) {
        clearInterval(fadeTimer);
        fadeTimer = null;
      }
    }, tickMs);
  }

  function setSectionByPage(pageOneBased) {
    const nextSec = sectionForPage(pageOneBased);
    if (nextSec !== currentSec) {
      currentSec = nextSec;
      ensureActiveTrackPlaying();
      scheduleFade(1100);
      refreshBgmUI();
    } else {
      ensureActiveTrackPlaying();
      scheduleFade(650);
    }
  }

  function setVideoDuck(active) {
    videoDucked = !!active;
    if (!videoDucked) {
      ensureActiveTrackPlaying();
      scheduleFade(950);
    } else {
      scheduleFade(320);
    }
    refreshBgmUI();
  }

  function refreshBgmUI() {
    const theme = BGM_TRACKS[currentSec] || BGM_TRACKS.I;
    const activeEl = audioPool[currentSec];
    const actuallyRunning = bgmEnabled && !videoDucked && activeEl && !activeEl.paused;
    const pill = document.getElementById("bgm-pill");
    const pillTxt = document.getElementById("bgm-pill-txt");
    const hudBtn = document.getElementById("bbgm");

    if (pill) {
      pill.classList.toggle("playing", !!(bgmEnabled && !videoDucked));
      pill.classList.toggle("off", !bgmEnabled);
      pill.dataset.playing = actuallyRunning ? "1" : "0";
    }
    if (pillTxt) {
      if (!bgmEnabled) pillTxt.textContent = "配乐: 关";
      else if (videoDucked) pillTxt.textContent = "配乐: 视频解说避让中";
      else pillTxt.textContent = `配乐: ${theme.name}`;
    }
    if (hudBtn) {
      hudBtn.textContent = bgmEnabled ? "音乐: 开" : "音乐: 关";
      hudBtn.style.opacity = bgmEnabled ? "1" : "0.6";
    }
  }

  function toggleBgm() {
    bgmEnabled = !bgmEnabled;
    if (bgmEnabled) {
      ensureActiveTrackPlaying();
      scheduleFade(450);
    } else {
      scheduleFade(300);
    }
    refreshBgmUI();
    return bgmEnabled;
  }

  function setBgmVolume(v) {
    userVol = Math.max(0, Math.min(100, Math.round(v)));
    try { localStorage.setItem("theatrum-bgm-vol", String(userVol)); } catch (_) {}
    // 拖动时即时生效（不走长淡变），音量 > 0 时确保当前曲目在播
    const el = audioPool[currentSec];
    if (el && bgmEnabled && !videoDucked) {
      if (userVol > 0) {
        if (el.paused) ensureActiveTrackPlaying();
        el.volume = trackTarget(currentSec);
      } else {
        scheduleFade(200);
      }
    }
    syncVolUI();
  }

  function syncVolUI() {
    const slider = document.getElementById("bgm-vol");
    const val = document.getElementById("bgm-vol-val");
    const dock = document.getElementById("bgm-dock");
    if (slider) {
      if (Number(slider.value) !== userVol) slider.value = userVol;
      slider.style.setProperty("--fill", userVol + "%");
    }
    if (val) val.textContent = String(userVol);
    if (dock) dock.classList.toggle("muted-vol", userVol === 0);
  }

  function bindVolUI() {
    const slider = document.getElementById("bgm-vol");
    const wrap = document.getElementById("bgm-vol-wrap");
    if (!slider) return;
    slider.addEventListener("input", () => setBgmVolume(Number(slider.value)));
    // 防止方向键/空格同时触发翻页
    slider.addEventListener("keydown", (e) => e.stopPropagation());
    slider.addEventListener("pointerdown", () => wrap && wrap.classList.add("dragging"));
    window.addEventListener("pointerup", () => wrap && wrap.classList.remove("dragging"));
    // 在胶囊上滚动滚轮也可微调音量
    const dock = document.getElementById("bgm-dock");
    if (dock) {
      dock.addEventListener("wheel", (e) => {
        e.preventDefault();
        setBgmVolume(userVol + (e.deltaY < 0 ? 5 : -5));
      }, { passive: false });
    }
    syncVolUI();
  }

  function toggleSfxMute() {
    sfxMuted = !sfxMuted;
    const btn = document.getElementById("bsnd");
    if (btn) {
      btn.textContent = sfxMuted ? "音效: 关" : "音效: 开";
      btn.style.opacity = sfxMuted ? "0.6" : "1";
    }
    if (!sfxMuted) triggerSFX("brassTick");
    return sfxMuted;
  }

  function onSlideShow(pageOneBased, playTransitionSfx) {
    setSectionByPage(pageOneBased);
    if (playTransitionSfx) {
      const kind = SLIDE_SOUND_MAP[pageOneBased];
      if (kind) triggerSFX(kind);
    }
    refreshBgmUI();
  }

  function unlockAll() {
    ensureContext();
    if (bgmEnabled && !videoDucked) {
      ensureActiveTrackPlaying();
      scheduleFade(750);
    }
  }

  ["pointerdown", "keydown"].forEach((ev) => {
    window.addEventListener(ev, unlockAll, { passive: true });
  });

  window.addEventListener("DOMContentLoaded", () => {
    preloadAllTracks();
    bindVolUI();
    refreshBgmUI();
    // 尝试乐观自动起播（若浏览器允许则直接柔和淡入，否则在首次点击/按键时无缝启动）
    ensureActiveTrackPlaying();
  });

  window.SoundFX = {
    play: triggerSFX,
    slide: (pageNo) => onSlideShow(pageNo, true),
    syncSection: (pageNo) => onSlideShow(pageNo, false),
    toggleMute: toggleSfxMute,
    toggleBgm,
    setVideoDuck,
    setBgmVolume,
    getBgmVolume: () => userVol,
    isMuted: () => sfxMuted,
    isBgmOn: () => bgmEnabled,
    getBgmState: () => {
      const el = getOrCreateAudio(currentSec);
      return {
        enabled: bgmEnabled,
        ducked: videoDucked,
        currentSec,
        title: BGM_TRACKS[currentSec].name,
        src: BGM_TRACKS[currentSec].src,
        paused: el ? el.paused : true,
        volume: el ? Number(el.volume.toFixed(3)) : 0,
        duration: el ? Number((el.duration || 0).toFixed(2)) : 0,
        readyState: el ? el.readyState : 0
      };
    },
    coverageInfo: { soundedSlides: Object.keys(SLIDE_SOUND_MAP).length, totalSlides: 42 }
  };
})();
