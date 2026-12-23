/* ==========================================================================
   OOAD Study Site — ZERO-BLUR 1080P STAGE + DUAL-POSE CHIBI HOVER UI
   Exclusive 9-Scene Kjerag/Sami/Victoria 1080P Roster + 32 Spotless Chibis
   ========================================================================== */
(function () {
  const SCENES = [
    /* 3 Exclusive Primary Native 1920x1080 Digital Masterpieces for OOAD */
    { id: "scene_01", src: "assets/ak/scene_01.webp", title: "银灰 · 石窗沉思构图", code: "KJERAG // 01", fx: "blinds" },
    { id: "scene_02", src: "assets/ak/scene_02.webp", title: "谢拉格 · 雪原远征", code: "KJERAG // 02", fx: "shutter" },
    { id: "scene_03", src: "assets/ak/scene_03.webp", title: "黑钢荒原 · 晨曦远景", code: "BSW // 03", fx: "prism" },
    /* 9 Additional Pure Digital 1080P Official Wallpapers for Gallery Collection (3x3) */
    { id: "extra_01", src: "assets/ak/extra_01.webp", title: "炎国雪夜 · 秉烛悟理", code: "YAN // 04", fx: "ink" },
    { id: "extra_02", src: "assets/ak/extra_02.webp", title: "莱茵典籍 · 绿意研学", code: "RHINE // 05", fx: "scanline" },
    { id: "extra_03", src: "assets/ak/extra_03.webp", title: "窗畔对弈 · 蓝图推演", code: "STUDY // 06", fx: "parallax" },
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
    { key: "blinds",   label: "霜晶百叶" },
    { key: "shutter",  label: "斜切幕帘" },
    { key: "prism",    label: "菱形棱镜" },
    { key: "ink",      label: "雪雾扩散" },
    { key: "scanline", label: "蓝图扫描" },
    { key: "parallax", label: "景深切镜" },
  ];
  const AUTO_CYCLE = ["blinds", "prism", "shutter", "parallax", "scanline", "ink"];
  const VIEW_SCENE_MAP = { dashboard: 0, courseware: 1, practice: 2, flashcard: 1, mistakes: 2, gallery: 0 };

  function chibiHtml(idleCode, hoverCode, act = "hop", size = "") {
    return `<span class="ak-chibi-pair ak-act-${act} ${size}"><img class="chibi-idle" src="assets/chibi/${idleCode}.webp" alt="" /><img class="chibi-hover" src="assets/chibi/${hoverCode}.webp" alt="" /></span>`;
  }

  /* Append pure native 1920x1080 digital galleries while preserving existing UML exam paper galleries */
  const DATA = window.OOAD_DATA;
  if (DATA) {
    DATA.galleries = [
      ...(DATA.galleries || []),
      {
        id: "ak_kjerag_primary",
        title: "OOAD · 本站专属 1080P 原图 (3张)",
        desc: "3 张原生 1920×1080 无损级数字官图（零扫图、零模糊），点击「设为全屏背景」即时触发转场渲染特效。",
        kind: "kv",
        images: SCENES.slice(0, 3).map((s) => ({ src: s.src, label: `${s.title} (${s.code})`, kvId: s.id })),
      },
      {
        id: "ak_all_digital",
        title: "明日方舟 · 1080P 数字官图典藏 (9张)",
        desc: "其余 9 张原生 1920×1080 超清数字官图（3×3 零空白格），支持一键切换整屏背景。",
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
  let fxMode = localStorage.getItem("ak_ooad_fx") || "auto";
  let autoStep = 0;
  let isClear = localStorage.getItem("ak_ooad_clear") === "1";
  let isPure = false;
  let activeLayer = "A";
  let fxTimer = null;
  let speechTimer = null;

  const COMPANION_STATES = [
    { idle: "a01", hover: "b07", act: "mofu",   line: "UML 建模思路清晰！点我换高清场景~" },
    { idle: "b03", hover: "b09", act: "hop",    line: "设计模式记牢了，考试稳稳拿下！" },
    { idle: "a12", hover: "b05", act: "study",  line: "小羊也在翻看类图与顺序图呢~" },
    { idle: "a10", hover: "b08", act: "rescue", line: "维娜拉博士起来继续复习啦！" },
    { idle: "a15", hover: "b11", act: "shock",  line: "聚合和组合的区别还记得吗？" },
    { idle: "a11", hover: "b06", act: "study",  line: "别打瞌睡呀，再来一道 GRASP 题！" },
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
    const chosen = AUTO_CYCLE[autoStep % AUTO_CYCLE.length] || scene.fx || "blinds";
    autoStep++;
    return chosen;
  }

  function spawnFxOverlay(fxKey) {
    const fxEl = document.getElementById("akFxLayer");
    if (!fxEl) return;
    fxEl.innerHTML = "";
    if (fxKey === "shutter") { const el = document.createElement("div"); el.className = "ak-fx-blade"; fxEl.appendChild(el); }
    else if (fxKey === "ink") { const el = document.createElement("div"); el.className = "ak-fx-ring"; fxEl.appendChild(el); }
    else if (fxKey === "blinds") {
      for (let i = 0; i < 7; i++) {
        const s = document.createElement("div"); s.className = "ak-fx-slat";
        s.style.left = `${(i * 100) / 7 - 2}%`; s.style.width = `${100 / 7 + 4}%`;
        s.style.animationDelay = `${i * 38}ms`; fxEl.appendChild(s);
      }
    } else if (fxKey === "scanline") { const el = document.createElement("div"); el.className = "ak-fx-scanbar"; fxEl.appendChild(el); }
    else if (fxKey === "prism") { const el = document.createElement("div"); el.className = "ak-fx-diamond"; fxEl.appendChild(el); }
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

  function upgradeChibiUI() {
    const logo = document.querySelector(".brand-logo");
    if (logo) {
      logo.classList.add("ak-chibi-host");
      logo.innerHTML = chibiHtml("a01", "b07", "mofu", "lg");
    }

    const navIcons = {
      dashboard:  ["b03", "b09", "hop"],
      courseware: ["a12", "b06", "study"],
      practice:   ["a10", "b05", "rescue"],
      flashcard:  ["a15", "b11", "shock"],
      mistakes:   ["b01", "b10", "shock"],
      gallery:    ["a01", "b07", "mofu"],
    };
    document.querySelectorAll(".nav-item").forEach((btn) => {
      const v = btn.dataset.view;
      const cfg = navIcons[v];
      if (!cfg) return;
      btn.classList.add("ak-chibi-host");
      const iconEl = btn.querySelector(".nav-icon");
      if (iconEl) iconEl.outerHTML = chibiHtml(cfg[0], cfg[1], cfg[2]);
    });

    const heroMap = [
      ["btnGoCourseware", "a12", "b06", "study", "按课件章节学习"],
      ["btnStartPractice", "a10", "b05", "rescue", "开始顺序刷题"],
      ["btnRandomQuiz", "a15", "b00", "shock", "随机 20 题测验"],
      ["btnGoFlashcard", "b03", "b09", "hop", "考前简答闪卡"],
    ];
    heroMap.forEach(([id, i1, i2, act, text]) => {
      const el = document.getElementById(id);
      if (el) {
        el.classList.add("ak-chibi-host");
        el.innerHTML = `${chibiHtml(i1, i2, act, "sm")}<span>${text}</span>`;
      }
    });

    const themeBtn = document.getElementById("themeToggle");
    if (themeBtn) {
      themeBtn.classList.add("ak-chibi-host");
      themeBtn.innerHTML = chibiHtml("a11", "b09", "hop");
    }

    const statBuddies = [
      ["a12", "b06", "study"],
      ["b03", "b09", "hop"],
      ["a01", "b07", "mofu"],
      ["b12", "b00", "shock"],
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
      <button class="ak-dock-btn ak-chibi-host" id="akFxBtn" title="切换6种渲染特效">${chibiHtml("b03", "b05", "hop", "sm")}<span>${fxObj.label}</span></button>
      <button class="ak-dock-btn ak-chibi-host ${isClear ? "active" : ""}" id="akClearBtn">${isClear ? "超透" : "标准"}</button>
      <button class="ak-dock-btn ak-chibi-host" id="akPureBtn" title="全屏赏画 (ESC退出)">${chibiHtml("a01", "b07", "mofu", "sm")}<span>赏画</span></button>
    `;
    document.body.appendChild(dock);

    document.getElementById("akPrevBtn").addEventListener("click", () => applyScene(curIdx - 1));
    document.getElementById("akNextBtn").addEventListener("click", () => applyScene(curIdx + 1));

    document.getElementById("akFxBtn").addEventListener("click", (e) => {
      const i = FX_LIST.findIndex((f) => f.key === fxMode);
      const next = FX_LIST[(i + 1) % FX_LIST.length];
      fxMode = next.key;
      localStorage.setItem("ak_ooad_fx", fxMode);
      const sp = e.currentTarget.querySelector("span:last-child");
      if (sp) sp.textContent = next.label;
      applyScene(curIdx + 1, fxMode === "auto" ? undefined : fxMode);
    });

    document.getElementById("akClearBtn").addEventListener("click", (e) => {
      isClear = !isClear;
      localStorage.setItem("ak_ooad_clear", isClear ? "1" : "0");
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

    setTimeout(upgradeChibiUI, 120);
    const themeBtn = document.getElementById("themeToggle");
    if (themeBtn) {
      themeBtn.addEventListener("click", () => {
        setTimeout(() => {
          themeBtn.innerHTML = document.documentElement.getAttribute("data-theme") === "dark"
            ? chibiHtml("b09", "b05", "hop")
            : chibiHtml("a11", "b09", "hop");
        }, 10);
      });
    }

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
      if (e.target.closest(".option-btn")) {
        setTimeout(() => {
          if (document.querySelector(".option-btn.wrong")) {
            setCompanionPose("b01", "b10", "shock", "哎呀选偏了一点，快看看 UML 解析~", true);
          } else if (document.querySelector(".option-btn.correct")) {
            setCompanionPose("b05", "b09", "hop", "完全正确！架构师天赋拉满 ✨", true);
          }
        }, 60);
      }
      if (e.target.closest("#btnMastered")) {
        setCompanionPose("b09", "b07", "hop", "太稳了！又收服一道 OOAD 考点~", true);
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
