/* ==========================================================================
   FPGA Review Site — ZERO-BLUR 1080P STAGE + DUAL-POSE CHIBI HOVER UI
   Exclusive 9-Scene Rhodes/Siracusa 1080P Roster + 32 Spotless Interactive Chibis
   ========================================================================== */
(function () {
  const SCENES = [
    /* 3 Exclusive Primary Native 1920x1080 Digital Masterpieces for FPGA */
    { id: "scene_01", src: "assets/ak/scene_01.webp", title: "罗德岛 · 锋芒三联", code: "RHODES // 01", fx: "shutter" },
    { id: "scene_02", src: "assets/ak/scene_02.webp", title: "叙拉古 · 绯红夜幕", code: "SIRACUSA // 02", fx: "prism" },
    { id: "scene_03", src: "assets/ak/scene_03.webp", title: "火山旅梦 · 粉云奇旅", code: "SIESTA // 03", fx: "scanline" },
    /* 9 Additional Pure Digital 1080P Official Wallpapers for Gallery Collection (3x3) */
    { id: "extra_01", src: "assets/ak/extra_01.webp", title: "炎国雪夜 · 秉烛悟理", code: "YAN // 04", fx: "ink" },
    { id: "extra_02", src: "assets/ak/extra_02.webp", title: "莱茵典籍 · 绿意研学", code: "RHINE // 05", fx: "blinds" },
    { id: "extra_03", src: "assets/ak/extra_03.webp", title: "窗畔对弈 · 蓝图推演", code: "STUDY // 06", fx: "parallax" },
    { id: "extra_04", src: "assets/ak/extra_04.webp", title: "银灰 · 石窗沉思构图", code: "KJERAG // 07", fx: "blinds" },
    { id: "extra_05", src: "assets/ak/extra_05.webp", title: "谢拉格 · 雪原远征", code: "KJERAG // 08", fx: "shutter" },
    { id: "extra_06", src: "assets/ak/extra_06.webp", title: "黑钢荒原 · 晨曦远景", code: "BSW // 09", fx: "prism" },
    { id: "extra_07", src: "assets/ak/extra_07.webp", title: "龙门霓虹 · 摩托疾驰", code: "SIGNAL // 10", fx: "scanline" },
    { id: "extra_08", src: "assets/ak/extra_08.webp", title: "暮秋金叶 · 林间辉光", code: "AUTUMN // 11", fx: "ink" },
    { id: "extra_09", src: "assets/ak/extra_09.webp", title: "珊瑚晴夏 · 双兔幻想", code: "COAST // 12", fx: "parallax" },
  ];

  const FX_LIST = [
    { key: "auto",     label: "轮换6效" },
    { key: "shutter",  label: "斜切幕帘" },
    { key: "scanline", label: "脉冲扫描" },
    { key: "prism",    label: "菱形棱镜" },
    { key: "blinds",   label: "战术百叶" },
    { key: "ink",      label: "光环扩散" },
    { key: "parallax", label: "景深切镜" },
  ];
  const AUTO_CYCLE = ["shutter", "scanline", "prism", "blinds", "ink", "parallax"];
  const TAB_SCENE_MAP = { questions: 0, knowledge: 1, codelib: 2, glossary: 2, blanks: 1, quiz: 2, artbook: 0 };
  const CHIP_SCENE_MAP = { all: 0, "简答题": 1, "论述题": 2, "分析题": 0, "编程设计题": 1, unmastered: 2, starred: 1 };

  const ALL_CHIBIS = [
    ...Array.from({ length: 16 }, (_, i) => `a${String(i).padStart(2, "0")}`),
    ...Array.from({ length: 16 }, (_, i) => `b${String(i).padStart(2, "0")}`),
  ];

  function chibiHtml(idleCode, hoverCode, act = "hop", size = "") {
    return `<span class="ak-chibi-pair ak-act-${act} ${size}"><img class="chibi-idle" src="assets/chibi/${idleCode}.webp" alt="" /><img class="chibi-hover" src="assets/chibi/${hoverCode}.webp" alt="" /></span>`;
  }

  let curIdx = 0;
  let fxMode = localStorage.getItem("ak_fpga_fx") || "auto";
  let autoStep = 0;
  let isClear = localStorage.getItem("ak_fpga_clear") === "1";
  let isPure = false;
  let activeLayer = "A";
  let fxTimer = null;
  let speechTimer = null;

  const COMPANION_STATES = [
    { idle: "a13", hover: "b00", act: "shock", line: "时序违例警告！快检查建立/保持时间！" },
    { idle: "a03", hover: "b14", act: "punch", line: "Verilog 阻塞与非阻塞赋值千万别混用！" },
    { idle: "b06", hover: "b05", act: "study", line: "博士，状态机三段式写熟练了吗？" },
    { idle: "a14", hover: "b09", act: "hop",   line: "克洛丝加油打气，FPGA 必过 ✨" },
    { idle: "a09", hover: "b15", act: "shock", line: "综合报错？先查查敏感列表和锁存器~" },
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
      comp.classList.remove("react-pop"); void comp.offsetWidth; comp.classList.add("react-pop");
      wrap.classList.add("talking"); clearTimeout(speechTimer);
      speechTimer = setTimeout(() => wrap.classList.remove("talking"), 2800);
    }
  }

  function pickFx(scene) {
    if (fxMode !== "auto") return fxMode;
    const chosen = AUTO_CYCLE[autoStep % AUTO_CYCLE.length] || scene.fx || "shutter";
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

  function openLightbox(src, title, sceneIdx) {
    const lb = document.getElementById("akLightbox");
    const img = document.getElementById("akLbImg");
    const cap = document.getElementById("akLbCap");
    const useBtn = document.getElementById("akLbApply");
    if (!lb || !img) return;
    img.src = src;
    cap.textContent = title;
    if (typeof sceneIdx === "number" && sceneIdx >= 0) {
      useBtn.style.display = "inline-flex";
      useBtn.onclick = () => { applyScene(sceneIdx); lb.classList.remove("open"); };
    } else {
      useBtn.style.display = "none";
    }
    lb.classList.add("open");
  }

  function upgradeChibiUI() {
    const brandIcon = document.querySelector(".brand-icon");
    if (brandIcon) {
      brandIcon.classList.add("ak-chibi-host");
      brandIcon.innerHTML = chibiHtml("a03", "b14", "punch", "lg");
    }

    const tabIcons = {
      questions: ["a07", "a03", "punch", "真题刷题库 (28)"],
      knowledge: ["a02", "b06", "study", "知识点精讲 (16专题)"],
      codelib:   ["a09", "b15", "study", "Verilog 代码库 (16)"],
      glossary:  ["a15", "b11", "shock", "名词解释翻卡 (19)"],
      blanks:    ["a13", "b00", "shock", "互动填空实战"],
      quiz:      ["a14", "b05", "hop",   "考前易错速测 (25题)"],
      artbook:   ["a01", "b07", "mofu",  "1080P 画廊 & Q版图鉴"],
    };
    document.querySelectorAll("#navTabs .nav-tab").forEach((tab) => {
      const cfg = tabIcons[tab.dataset.tab];
      if (!cfg) return;
      tab.classList.add("ak-chibi-host");
      tab.innerHTML = `${chibiHtml(cfg[0], cfg[1], cfg[2], "sm")}<span>${cfg[3]}</span>`;
    });

    const backTop = document.getElementById("backTopBtn") || document.querySelector(".back-top-btn");
    if (backTop) {
      backTop.classList.add("ak-chibi-host");
      backTop.innerHTML = `${chibiHtml("a10", "b09", "rescue", "sm")}<span>回到顶部</span>`;
    }
  }

  function mountGalleryTab() {
    const nav = document.getElementById("navTabs");
    const main = document.querySelector("main.container");
    if (!nav || !main || document.getElementById("tab-artbook")) return;

    const btn = document.createElement("button");
    btn.className = "nav-tab";
    btn.dataset.tab = "artbook";
    btn.textContent = "1080P 画廊";
    nav.appendChild(btn);

    const panel = document.createElement("section");
    panel.className = "tab-panel";
    panel.id = "tab-artbook";
    panel.innerHTML = `
      <div class="card">
        <div class="card-title">罗德岛 / 叙拉古 · 本站专属 1080P 原生高清原画 (3张)</div>
        <div class="ak-gal-grid" id="akSceneGrid"></div>
      </div>
      <div class="card">
        <div class="card-title">明日方舟 · 1080P 数字官图典藏全集 (9张 · 3×3 零空白格)</div>
        <div class="ak-gal-grid" id="akExtraGrid"></div>
      </div>
      <div class="card">
        <div class="card-title">Q 版透明互动角色库 (32位 · 悬停动效 / 点击设为看板娘)</div>
        <div class="ak-chibi-wall" id="akChibiWall"></div>
      </div>
    `;
    main.appendChild(panel);

    const sg = panel.querySelector("#akSceneGrid");
    SCENES.slice(0, 3).forEach((sc, idx) => {
      const card = document.createElement("div");
      card.className = "ak-gal-card";
      card.innerHTML = `<img src="${sc.src}" alt="${sc.title}" loading="lazy" /><div class="ak-gal-cap"><span>${sc.title}</span><button class="ak-gal-apply" type="button">设为背景</button></div>`;
      card.querySelector(".ak-gal-apply").addEventListener("click", (e) => { e.stopPropagation(); applyScene(idx); });
      card.addEventListener("click", () => openLightbox(sc.src, `${sc.title} · ${sc.code}`, idx));
      sg.appendChild(card);
    });

    const eg = panel.querySelector("#akExtraGrid");
    SCENES.slice(3).forEach((sc, i) => {
      const idx = i + 3;
      const card = document.createElement("div");
      card.className = "ak-gal-card";
      card.innerHTML = `<img src="${sc.src}" alt="${sc.title}" loading="lazy" /><div class="ak-gal-cap"><span>${sc.title}</span><button class="ak-gal-apply" type="button">设为背景</button></div>`;
      card.querySelector(".ak-gal-apply").addEventListener("click", (e) => { e.stopPropagation(); applyScene(idx); });
      card.addEventListener("click", () => openLightbox(sc.src, `${sc.title} · ${sc.code}`, idx));
      eg.appendChild(card);
    });

    const cw = panel.querySelector("#akChibiWall");
    ALL_CHIBIS.forEach((code, i) => {
      const pick = document.createElement("button");
      pick.type = "button";
      pick.className = "ak-chibi-pick";
      pick.title = "点击设为右下角常驻互动看板娘";
      pick.innerHTML = `<img src="assets/chibi/${code}.webp" alt="${code}" loading="lazy" />`;
      pick.addEventListener("click", () => {
        const nextCode = ALL_CHIBIS[(i + 5) % ALL_CHIBIS.length];
        setCompanionPose(code, nextCode, "hop", "已切换为你选中的 Q 版看板娘 ✨", true);
      });
      cw.appendChild(pick);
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
    compWrap.innerHTML = `<div id="akSpeech">${c0.line}</div><button id="akCompanion" class="ak-chibi-host" title="点我切换高清场景与表情！">${chibiHtml(c0.idle, c0.hover, c0.act)}</button>`;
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
      <div class="ak-dock-meta"><span class="ak-dock-code" id="akDockCode">${SCENES[0].code}</span><span class="ak-dock-name" id="akDockName">${SCENES[0].title}</span></div>
      <button class="ak-dock-btn" id="akPrevBtn" title="上一张高清图">‹</button>
      <button class="ak-dock-btn" id="akNextBtn" title="下一张高清图">›</button>
      <button class="ak-dock-btn ak-chibi-host" id="akFxBtn" title="切换6种渲染特效">${chibiHtml("a13", "b05", "shock", "sm")}<span>${fxObj.label}</span></button>
      <button class="ak-dock-btn ${isClear ? "active" : ""}" id="akClearBtn">${isClear ? "超透" : "标准"}</button>
      <button class="ak-dock-btn ak-chibi-host" id="akPureBtn" title="纯享1080P高清全屏 (ESC退出)">${chibiHtml("a01", "b07", "mofu", "sm")}<span>赏画</span></button>
    `;
    document.body.appendChild(dock);

    const lb = document.createElement("div");
    lb.id = "akLightbox";
    lb.innerHTML = `<img id="akLbImg" src="" alt="" /><div id="akLbBar"><span id="akLbCap"></span><button class="ak-dock-btn active" id="akLbApply">设为全屏背景</button><button class="ak-dock-btn" id="akLbClose">关闭 (ESC)</button></div>`;
    document.body.appendChild(lb);
    lb.addEventListener("click", (e) => { if (e.target === lb) lb.classList.remove("open"); });
    document.getElementById("akLbClose").addEventListener("click", () => lb.classList.remove("open"));

    document.getElementById("akPrevBtn").addEventListener("click", () => applyScene(curIdx - 1));
    document.getElementById("akNextBtn").addEventListener("click", () => applyScene(curIdx + 1));
    document.getElementById("akFxBtn").addEventListener("click", (e) => {
      const i = FX_LIST.findIndex((f) => f.key === fxMode);
      const next = FX_LIST[(i + 1) % FX_LIST.length];
      fxMode = next.key;
      localStorage.setItem("ak_fpga_fx", fxMode);
      const sp = e.currentTarget.querySelector("span:last-child");
      if (sp) sp.textContent = next.label;
      applyScene(curIdx + 1, fxMode === "auto" ? undefined : fxMode);
    });
    document.getElementById("akClearBtn").addEventListener("click", (e) => {
      isClear = !isClear;
      localStorage.setItem("ak_fpga_clear", isClear ? "1" : "0");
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
      if (e.key === "Escape") {
        lb.classList.remove("open");
        if (isPure) {
          isPure = false;
          document.body.classList.remove("ak-pure-view");
          pureBtn.classList.remove("active");
          const sp = pureBtn.querySelector("span:last-child");
          if (sp) sp.textContent = "赏画";
        }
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

    mountGalleryTab();
    upgradeChibiUI();
    applyScene(0);

    document.addEventListener("click", (e) => {
      const tab = e.target.closest("#navTabs .nav-tab");
      if (tab && tab.dataset.tab && Object.prototype.hasOwnProperty.call(TAB_SCENE_MAP, tab.dataset.tab)) {
        const target = TAB_SCENE_MAP[tab.dataset.tab];
        if (target !== curIdx) applyScene(target);
      }
      const chip = e.target.closest("#typeFilters .chip");
      if (chip && chip.dataset.filter && Object.prototype.hasOwnProperty.call(CHIP_SCENE_MAP, chip.dataset.filter)) {
        const target = CHIP_SCENE_MAP[chip.dataset.filter];
        if (target !== curIdx) applyScene(target);
      }
      if (e.target.closest(".quiz-option")) {
        setTimeout(() => {
          if (e.target.closest(".quiz-option.opt-wrong")) setCompanionPose("b00", "b14", "shock", "Verilog 细节被坑到了！再核对下答案~", true);
          else if (e.target.closest(".quiz-option.opt-correct")) setCompanionPose("b05", "b09", "hop", "稳准狠！硬件大师就是你 ✨", true);
        }, 60);
      }
      if (e.target.closest(".mastered-btn")) {
        setCompanionPose("b09", "a03", "hop", "这道重点已经拿下！继续推进！", true);
      }
    });

    setTimeout(() => {
      SCENES.slice(1).forEach((s) => { const img = new Image(); img.src = s.src; });
    }, 900);
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", mountStage);
  else mountStage();
})();
