/* ==========================================================================
   Numerical Analysis — ZERO-BLUR 1080P STAGE + DUAL-POSE CHIBI HOVER UI
   Exclusive 9-Scene Yan/Star 1080P Roster + 32 Spotless Chibi Interactions
   ========================================================================== */
(function () {
  const SCENES = [
    /* 3 Exclusive Primary Native 1920x1080 Digital Masterpieces for Numerical Analysis */
    { id: "scene_01", src: "assets/ak/scene_01.webp", title: "炎国雪夜 · 秉烛悟理", code: "YAN // 01", fx: "ink" },
    { id: "scene_02", src: "assets/ak/scene_02.webp", title: "莱茵典籍 · 绿意研学", code: "RHINE // 02", fx: "shutter" },
    { id: "scene_03", src: "assets/ak/scene_03.webp", title: "窗畔对弈 · 蓝图推演", code: "STUDY // 03", fx: "prism" },
    /* 9 Additional Pure Digital 1080P Official Wallpapers for Gallery Collection (3x3) */
    { id: "extra_01", src: "assets/ak/extra_01.webp", title: "银灰 · 石窗沉思构图", code: "KJERAG // 04", fx: "blinds" },
    { id: "extra_02", src: "assets/ak/extra_02.webp", title: "谢拉格 · 雪原远征", code: "KJERAG // 05", fx: "scanline" },
    { id: "extra_03", src: "assets/ak/extra_03.webp", title: "黑钢荒原 · 晨曦远景", code: "BSW // 06", fx: "parallax" },
    { id: "extra_04", src: "assets/ak/extra_04.webp", title: "罗德岛 · 锋芒三联", code: "RHODES // 07", fx: "shutter" },
    { id: "extra_05", src: "assets/ak/extra_05.webp", title: "叙拉古 · 绯红夜幕", code: "SIRACUSA // 08", fx: "ink" },
    { id: "extra_06", src: "assets/ak/extra_06.webp", title: "火山旅梦 · 粉云奇旅", code: "SIESTA // 09", fx: "prism" },
    { id: "extra_07", src: "assets/ak/extra_07.webp", title: "龙门霓虹 · 摩托疾驰", code: "SIGNAL // 10", fx: "scanline" },
    { id: "extra_08", src: "assets/ak/extra_08.webp", title: "暮秋金叶 · 林间辉光", code: "AUTUMN // 11", fx: "parallax" },
    { id: "extra_09", src: "assets/ak/extra_09.webp", title: "珊瑚晴夏 · 双兔幻想", code: "COAST // 12", fx: "blinds" },
  ];
  const PRIMARY_COUNT = 3;

  const FX_LIST = [
    { key: "auto",     label: "轮换6效" },
    { key: "ink",      label: "墨韵扩散" },
    { key: "shutter",  label: "斜切幕帘" },
    { key: "blinds",   label: "几何百叶" },
    { key: "scanline", label: "脉冲扫描" },
    { key: "prism",    label: "菱形棱镜" },
    { key: "parallax", label: "景深切镜" },
  ];
  const AUTO_CYCLE = ["ink", "shutter", "prism", "blinds", "scanline", "parallax"];
  const VIEW_SCENE_MAP = { dashboard: 0, courseware: 1, practice: 2, flashcard: 1, mistakes: 2, gallery: 0 };

  /* Helper: build pure transparent dual-pose Chibi UI element (ZERO box, swaps pose on hover!) */
  function chibiHtml(idleCode, hoverCode, act = "hop", size = "") {
    return `<span class="ak-chibi-pair ak-act-${act} ${size}"><img class="chibi-idle" src="assets/chibi/${idleCode}.webp" alt="" /><img class="chibi-hover" src="assets/chibi/${hoverCode}.webp" alt="" /></span>`;
  }

  /* 1. Inject pure native 1920x1080 digital galleries into window.STUDY_DATA */
  const DATA = window.STUDY_DATA;
  if (DATA) {
    DATA.galleries = [
      {
        id: "ak_yan_primary",
        title: "数值分析 · 本站专属 1080P 原图 (3张)",
        desc: "3 张原生 1920×1080 无损级数字官图（零扫图、零模糊），点击「设为全屏背景」即时触发 6 种转场渲染特效。",
        kind: "kv",
        images: SCENES.slice(0, 3).map((s) => ({ src: s.src, label: `${s.title} (${s.code})`, kvId: s.id })),
      },
      {
        id: "ak_all_digital",
        title: "明日方舟 · 1080P 数字官图典藏 (9张)",
        desc: "其余 9 张原生 1920×1080 超清数字官图（3×3 零空白格），同样支持一键设为整屏背景或全屏灯箱欣赏。",
        kind: "kv",
        images: SCENES.slice(3).map((s) => ({ src: s.src, label: `${s.title} (${s.code})`, kvId: s.id })),
      },
    ];
    if (Array.isArray(DATA.chapters)) {
      DATA.chapters.forEach((ch, idx) => {
        const sc = SCENES[idx % PRIMARY_COUNT];
        ch.artPlate = { src: sc.src, label: `${sc.title} · 点击切全屏` };
      });
    }
  }

  let curIdx = 0;
  let fxMode = localStorage.getItem("ak_num_fx") || "auto";
  let autoStep = 0;
  let isClear = localStorage.getItem("ak_num_clear") === "1";
  let isPure = false;
  let activeLayer = "A";
  let fxTimer = null;
  let speechTimer = null;

  const COMPANION_STATES = [
    { idle: "b06", hover: "b05", act: "study", line: "博士，还不能休息哦！点我切高清壁纸~" },
    { idle: "b08", hover: "b09", act: "hop",   line: "阿米娅在看着你推公式呢 ✨" },
    { idle: "a02", hover: "b03", act: "mofu",  line: "拜松已记好笔记，继续攻克下一章！" },
    { idle: "a07", hover: "a03", act: "punch", line: "槐琥热身完毕，一拳解决数值误差！" },
    { idle: "a00", hover: "a06", act: "mofu",  line: "莫斯提马带来夜宵，边吃边刷题~" },
    { idle: "a05", hover: "b11", act: "shock", line: "咦？这个迭代格式收敛吗？" },
  ];
  let compIdx = 0;

  function setCompanionPose(idle, hover, act, line, autoPop = false) {
    const comp = document.getElementById("akCompanion");
    const wrap = document.getElementById("akCompanionWrap");
    const speech = document.getElementById("akSpeech");
    if (!comp || !wrap) return;
    comp.innerHTML = chibiHtml(idle, hover, act);
    if (speech && line) speech.textContent = line;
    if (autoPop) {
      comp.classList.remove("react-pop");
      void comp.offsetWidth;
      comp.classList.add("react-pop");
      wrap.classList.add("talking");
      clearTimeout(speechTimer);
      speechTimer = setTimeout(() => wrap.classList.remove("talking"), 2800);
    }
  }

  function pickFx(scene) {
    if (fxMode !== "auto") return fxMode;
    const chosen = AUTO_CYCLE[autoStep % AUTO_CYCLE.length] || scene.fx || "ink";
    autoStep++;
    return chosen;
  }

  function spawnFxOverlay(fxKey) {
    const fxEl = document.getElementById("akFxLayer");
    if (!fxEl) return;
    fxEl.innerHTML = "";
    if (fxKey === "shutter") {
      const el = document.createElement("div"); el.className = "ak-fx-blade"; fxEl.appendChild(el);
    } else if (fxKey === "ink") {
      const el = document.createElement("div"); el.className = "ak-fx-ring"; fxEl.appendChild(el);
    } else if (fxKey === "blinds") {
      for (let i = 0; i < 7; i++) {
        const s = document.createElement("div"); s.className = "ak-fx-slat";
        s.style.left = `${(i * 100) / 7 - 2}%`; s.style.width = `${100 / 7 + 4}%`;
        s.style.animationDelay = `${i * 38}ms`; fxEl.appendChild(s);
      }
    } else if (fxKey === "scanline") {
      const el = document.createElement("div"); el.className = "ak-fx-scanbar"; fxEl.appendChild(el);
    } else if (fxKey === "prism") {
      const el = document.createElement("div"); el.className = "ak-fx-diamond"; fxEl.appendChild(el);
    }
    clearTimeout(fxTimer);
    fxTimer = setTimeout(() => { fxEl.innerHTML = ""; }, 1000);
  }

  function applyScene(idx, forcedFx) {
    const nextIdx = ((idx % SCENES.length) + SCENES.length) % SCENES.length;
    const sc = SCENES[nextIdx];
    const layerA = document.getElementById("akLayerA");
    const layerB = document.getElementById("akLayerB");
    if (!layerA || !layerB) return;

    const incoming = activeLayer === "A" ? layerB : layerA;
    const outgoing = activeLayer === "A" ? layerA : layerB;

    if (!outgoing.style.backgroundImage) {
      outgoing.style.backgroundImage = `url('${sc.src}')`;
      outgoing.className = "ak-bg-layer ak-under";
      incoming.className = "ak-bg-layer ak-over";
    } else {
      const fx = forcedFx || pickFx(sc);
      incoming.style.backgroundImage = `url('${sc.src}')`;
      incoming.className = "ak-bg-layer ak-over";
      outgoing.className = "ak-bg-layer ak-under";
      void incoming.offsetWidth;
      incoming.classList.add(`ak-anim-${fx}`);
      spawnFxOverlay(fx);
      activeLayer = activeLayer === "A" ? "B" : "A";
    }

    curIdx = nextIdx;
    const code = document.getElementById("akDockCode");
    const name = document.getElementById("akDockName");
    if (code) code.textContent = sc.code;
    if (name) name.textContent = sc.title;
  }

  /* Replace ALL generic emojis with pure transparent dual-pose Chibi UI figures! */
  function upgradeChibiUI() {
    const logo = document.getElementById("brandLogo");
    if (logo) {
      logo.classList.add("ak-chibi-host");
      logo.innerHTML = chibiHtml("b08", "b05", "hop", "lg");
    }

    const navIcons = {
      dashboard:  ["b08", "b09", "hop"],
      courseware: ["a02", "b06", "study"],
      practice:   ["a07", "a03", "punch"],
      flashcard:  ["a00", "a06", "mofu"],
      mistakes:   ["a09", "b14", "shock"],
      gallery:    ["a01", "b07", "mofu"],
    };
    document.querySelectorAll(".nav-item").forEach((btn) => {
      const v = btn.dataset.view;
      const cfg = navIcons[v];
      if (!cfg) return;
      btn.classList.add("ak-chibi-host");
      const iconEl = btn.querySelector(".nav-icon");
      if (iconEl) iconEl.outerHTML = chibiHtml(cfg[0], cfg[1], cfg[2]);
      if (v === "gallery") {
        const span = btn.querySelector("span:last-child");
        if (span) span.textContent = "高清壁纸与原页";
      }
    });

    // Replace emojis inside Hero CTA buttons with animated transparent Chibis
    const heroMap = [
      ["btnGoCourseware", "a02", "b06", "study", "按章节看知识点"],
      ["btnStartPractice", "a07", "a03", "punch", "开始顺序刷题"],
      ["btnRandomQuiz", "a05", "b00", "shock", "随机测验"],
      ["btnGoFlashcard", "a00", "b03", "mofu", "闪卡背诵"],
    ];
    heroMap.forEach(([id, i1, i2, act, text]) => {
      const el = document.getElementById(id);
      if (el) {
        el.classList.add("ak-chibi-host");
        el.innerHTML = `${chibiHtml(i1, i2, act, "sm")}<span>${text}</span>`;
      }
    });

    // Theme toggle button -> pure transparent chibi swap (sleeping FrostNova <-> excited Amiya!)
    const themeBtn = document.getElementById("themeToggle");
    if (themeBtn) {
      themeBtn.classList.add("ak-chibi-host");
      themeBtn.innerHTML = chibiHtml("a11", "b05", "hop");
      themeBtn.title = "切换靛青夜幕 / 温润宣纸模式";
    }

    // Attach floating corner transparent chibi buddies to the 4 Stat Cards (ZERO blank box!)
    const statBuddies = [
      ["a02", "b06", "study"],
      ["b03", "b09", "hop"],
      ["a00", "b05", "mofu"],
      ["a09", "b00", "shock"],
    ];
    document.querySelectorAll(".stats-grid .stat-card").forEach((card, idx) => {
      if (card.querySelector(".ak-card-buddy")) return;
      card.classList.add("ak-chibi-host");
      const cfg = statBuddies[idx % statBuddies.length];
      const buddy = document.createElement("div");
      buddy.className = "ak-card-buddy";
      buddy.innerHTML = chibiHtml(cfg[0], cfg[1], cfg[2], "lg");
      card.appendChild(buddy);
    });
  }

  function mountStage() {
    if (document.getElementById("akStage")) return;
    if (isClear) document.body.classList.add("ak-clear-panels");

    const stage = document.createElement("div");
    stage.id = "akStage";
    stage.innerHTML = `<div class="ak-bg-layer ak-under" id="akLayerA"></div><div class="ak-bg-layer ak-over" id="akLayerB"></div>`;
    document.body.prepend(stage);

    const fxLayer = document.createElement("div");
    fxLayer.id = "akFxLayer";
    stage.after(fxLayer);

    // Mount Live Interactive Transparent Chibi Companion (NO BOX!)
    const compWrap = document.createElement("div");
    compWrap.id = "akCompanionWrap";
    const c0 = COMPANION_STATES[0];
    compWrap.innerHTML = `
      <div id="akSpeech">${c0.line}</div>
      <button id="akCompanion" class="ak-chibi-host" title="点我切换高清场景与表情！">${chibiHtml(c0.idle, c0.hover, c0.act)}</button>
    `;
    document.body.appendChild(compWrap);

    document.getElementById("akCompanion").addEventListener("click", () => {
      compIdx = (compIdx + 1) % COMPANION_STATES.length;
      const st = COMPANION_STATES[compIdx];
      setCompanionPose(st.idle, st.hover, st.act, st.line, true);
      applyScene(curIdx + 1);
    });

    // Mount Compact Floating Control Dock with transparent Chibi icons
    const dock = document.createElement("div");
    dock.id = "akDock";
    const fxObj = FX_LIST.find((f) => f.key === fxMode) || FX_LIST[0];
    dock.innerHTML = `
      <div class="ak-dock-meta">
        <span class="ak-dock-code" id="akDockCode">${SCENES[0].code}</span>
        <span class="ak-dock-name" id="akDockName">${SCENES[0].title}</span>
      </div>
      <button class="ak-dock-btn ak-chibi-host" id="akPrevBtn" title="上一张高清图">‹</button>
      <button class="ak-dock-btn ak-chibi-host" id="akNextBtn" title="下一张高清图">›</button>
      <button class="ak-dock-btn ak-chibi-host" id="akFxBtn" title="切换6种渲染特效">${chibiHtml("a05", "b05", "shock", "sm")}<span>${fxObj.label}</span></button>
      <button class="ak-dock-btn ak-chibi-host ${isClear ? "active" : ""}" id="akClearBtn" title="调节面板透明度">${isClear ? "超透" : "标准"}</button>
      <button class="ak-dock-btn ak-chibi-host" id="akPureBtn" title="隐藏界面纯享1080P高清原图 (ESC退出)">${chibiHtml("a01", "b07", "mofu", "sm")}<span>赏画</span></button>
    `;
    document.body.appendChild(dock);

    document.getElementById("akPrevBtn").addEventListener("click", () => applyScene(curIdx - 1));
    document.getElementById("akNextBtn").addEventListener("click", () => applyScene(curIdx + 1));

    document.getElementById("akFxBtn").addEventListener("click", (e) => {
      const i = FX_LIST.findIndex((f) => f.key === fxMode);
      const next = FX_LIST[(i + 1) % FX_LIST.length];
      fxMode = next.key;
      localStorage.setItem("ak_num_fx", fxMode);
      const sp = e.currentTarget.querySelector("span:last-child");
      if (sp) sp.textContent = next.label;
      applyScene(curIdx + 1, fxMode === "auto" ? undefined : fxMode);
    });

    document.getElementById("akClearBtn").addEventListener("click", (e) => {
      isClear = !isClear;
      localStorage.setItem("ak_num_clear", isClear ? "1" : "0");
      document.body.classList.toggle("ak-clear-panels", isClear);
      e.currentTarget.classList.toggle("active", isClear);
      e.currentTarget.textContent = isClear ? "超透" : "标准";
    });

    const pureBtn = document.getElementById("akPureBtn");
    pureBtn.addEventListener("click", () => {
      isPure = !isPure;
      document.body.classList.toggle("ak-pure-view", isPure);
      pureBtn.classList.toggle("active", isPure);
      const sp = pureBtn.querySelector("span:last-child");
      if (sp) sp.textContent = isPure ? "返回" : "赏画";
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && isPure) {
        isPure = false;
        document.body.classList.remove("ak-pure-view");
        pureBtn.classList.remove("active");
        const sp = pureBtn.querySelector("span:last-child");
        if (sp) sp.textContent = "赏画";
      }
    });

    // Subtle mouse parallax
    if (window.matchMedia("(pointer: fine)").matches) {
      let raf = 0;
      window.addEventListener("mousemove", (e) => {
        if (raf) return;
        raf = requestAnimationFrame(() => {
          const dx = (e.clientX / window.innerWidth - 0.5) * -10;
          const dy = (e.clientY / window.innerHeight - 0.5) * -8;
          stage.style.setProperty("--ak-px", `${dx.toFixed(1)}px`);
          stage.style.setProperty("--ak-py", `${dy.toFixed(1)}px`);
          raf = 0;
        });
      });
    }

    upgradeChibiUI();
    applyScene(0);

    // Keep themeToggle showing Chibi even after app.js initTheme() overwrites textContent
    setTimeout(upgradeChibiUI, 120);
    const themeBtn = document.getElementById("themeToggle");
    if (themeBtn) {
      themeBtn.addEventListener("click", () => {
        setTimeout(() => {
          themeBtn.innerHTML = document.documentElement.getAttribute("data-theme") === "dark"
            ? chibiHtml("b09", "a00", "hop")
            : chibiHtml("a11", "b05", "hop");
        }, 10);
      });
    }

    // Hook ALL view transitions
    const viewEls = document.querySelectorAll(".view");
    const obs = new MutationObserver(() => {
      const active = document.querySelector(".view.active");
      if (!active) return;
      const key = active.id.replace("view-", "");
      if (key === "practice") {
        const chSel = document.getElementById("filterChapter");
        if (chSel && chSel.value && chSel.value !== "all") {
          const chIdx = (DATA?.chapters || []).findIndex((c) => c.id === chSel.value);
          if (chIdx >= 0) { applyScene(chIdx % PRIMARY_COUNT); return; }
        }
      }
      if (Object.prototype.hasOwnProperty.call(VIEW_SCENE_MAP, key)) {
        const target = VIEW_SCENE_MAP[key];
        if (target !== curIdx) applyScene(target);
      }
    });
    viewEls.forEach((v) => obs.observe(v, { attributes: true, attributeFilter: ["class"] }));

    // Chapter filter dropdown switches scene + triggers mascot line!
    ["filterChapter", "fcChapter"].forEach((id) => {
      const sel = document.getElementById(id);
      if (sel) {
        sel.addEventListener("change", () => {
          if (sel.value === "all") applyScene(VIEW_SCENE_MAP.practice);
          else {
            const chIdx = (DATA?.chapters || []).findIndex((c) => c.id === sel.value);
            if (chIdx >= 0) applyScene(chIdx % PRIMARY_COUNT);
          }
        });
      }
    });

    // Live Study / Quiz Answer Chibi Reactions!
    document.addEventListener("click", (e) => {
      const plate = e.target.closest(".chapter-art-plate");
      if (plate) {
        const card = plate.closest(".chapter-card");
        if (card) {
          const chId = card.id.replace("card-", "");
          const chIdx = (DATA?.chapters || []).findIndex((c) => c.id === chId);
          if (chIdx >= 0) applyScene(chIdx % PRIMARY_COUNT);
        }
      }
      const subtab = e.target.closest("#partTabs .subtab");
      if (subtab) {
        const tabs = [...document.querySelectorAll("#partTabs .subtab")];
        const idx = tabs.indexOf(subtab);
        if (idx >= 0) applyScene(idx % PRIMARY_COUNT);
      }
      // React to quiz options after app.js marks .correct / .wrong
      if (e.target.closest(".option-btn, #btnSubmitMulti")) {
        setTimeout(() => {
          if (document.querySelector(".option-btn.wrong")) {
            setCompanionPose("b00", "b14", "shock", "唔…这题有点坑，快看解析！", true);
          } else if (document.querySelector(".option-btn.correct")) {
            setCompanionPose("b05", "b09", "hop", "答对啦！博士太厉害了 ✨", true);
          }
        }, 60);
      }
      if (e.target.closest("#btnMastered")) {
        setCompanionPose("b09", "b05", "hop", "又掌握一道高频题，继续冲！", true);
      }
    }, true);

    window.AK_THEME = {
      setKeyVisualById(id) {
        const found = SCENES.findIndex((s) => s.id === id);
        if (found >= 0) applyScene(found);
      },
    };
    window.akSetHeroBanner = function (src) {
      const found = SCENES.findIndex((s) => s.src === src);
      if (found >= 0) applyScene(found);
    };

    setTimeout(() => {
      SCENES.slice(1).forEach((s) => { const img = new Image(); img.src = s.src; });
    }, 900);
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", mountStage);
  else mountStage();
})();
