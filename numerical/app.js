(function () {
  const DATA = window.STUDY_DATA || { chapters: [], questions: [], galleries: [] };
  const CHAPTERS = DATA.chapters || [];
  const CHAPTER_MAP = Object.fromEntries(CHAPTERS.map((c) => [c.id, c]));
  const ALL_QS = DATA.questions || [];
  const GALLERIES = DATA.galleries || [];

  const TYPE_LABELS = {
    mcq: "单项选择题",
    multi: "多项选择题",
    tf: "判断题",
    fill: "填空 / 短计算题",
    short: "简答 / 概念题",
    analysis: "综合计算 / 分析题",
    design: "综合设计 / 编程题",
  };

  const STORAGE_KEY = DATA.storageKey || "study_site_state_v1";
  let state = loadState();

  let currentView = "dashboard";
  let previousView = null;
  let practiceList = [...ALL_QS];
  let practiceIdx = 0;
  let searchKeyword = "";
  let revealedIds = new Set();
  let openKpIds = new Set();
  let sessionAnswers = {};
  let multiDrafts = {};

  let activePart = "all";
  let highlightChapterId = null;
  let returnChapterId = null;
  let returnPart = "all";

  let fcList = [];
  let fcIdx = 0;
  let activeMistakeSubtab = "mistakes";
  let activeGalleryId = GALLERIES[0]?.id || "";
  let lbImages = [];
  let lbIdx = 0;

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        return {
          mastered: parsed.mastered || [],
          mistakes: parsed.mistakes || [],
          bookmarks: parsed.bookmarks || [],
          mcqStats: parsed.mcqStats || { correct: 0, total: 0, answered: {} },
          theme: parsed.theme || "light",
        };
      }
    } catch (_) {}
    return {
      mastered: [],
      mistakes: [],
      bookmarks: [],
      mcqStats: { correct: 0, total: 0, answered: {} },
      theme: "light",
    };
  }

  function saveState() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    updateGlobalCounters();
  }

  function renderMathIfAvailable(el) {
    if (window.renderMathInElement && el) {
      try {
        window.renderMathInElement(el, {
          delimiters: [
            { left: "$$", right: "$$", display: true },
            { left: "$", right: "$", display: false },
          ],
          throwOnError: false,
        });
      } catch (_) {}
    }
  }

  function formatInline(str) {
    return str
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
      .replace(/`([^`]+)`/g, '<code style="background:rgba(99,102,241,0.12);padding:1px 5px;border-radius:4px;font-family:Consolas,monospace;font-size:0.92em;">$1</code>');
  }

  function formatRichText(text) {
    if (!text) return "";
    // 1. Extract fenced code blocks first
    const blocks = [];
    let replaced = text.replace(/```(\w*)\n([\s\S]*?)```/g, (_, lang, code) => {
      const idx = blocks.length;
      const escCode = code.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
      blocks.push(`<pre class="code-block">${escCode}</pre>`);
      return `__RICH_BLOCK_${idx}__`;
    });

    // 2. Convert Markdown pipe tables line-by-line into compact HTML tables
    const lines = replaced.split("\n");
    const outLines = [];
    let i = 0;
    while (i < lines.length) {
      if (/^\s*\|.+\|\s*$/.test(lines[i])) {
        const tblLines = [];
        while (i < lines.length && /^\s*\|.+\|\s*$/.test(lines[i])) {
          tblLines.push(lines[i].trim());
          i++;
        }
        if (tblLines.length >= 2) {
          const parsedRows = tblLines
            .filter((ln) => !/^\|[\s:|-]+\|$/.test(ln))
            .map((ln) => ln.slice(1, -1).split("|").map((c) => formatInline(c.trim())));
          if (parsedRows.length >= 1) {
            const headHtml = `<thead><tr>${parsedRows[0].map((c) => `<th>${c}</th>`).join("")}</tr></thead>`;
            const bodyHtml = parsedRows.length > 1
              ? `<tbody>${parsedRows.slice(1).map((r) => `<tr>${r.map((c) => `<td>${c}</td>`).join("")}</tr>`).join("")}</tbody>`
              : "";
            const idx = blocks.length;
            blocks.push(`<div class="table-wrap"><table class="md-table">${headHtml}${bodyHtml}</table></div>`);
            outLines.push(`__RICH_BLOCK_${idx}__`);
            continue;
          }
        }
        tblLines.forEach((ln) => outLines.push(formatInline(ln)));
      } else {
        outLines.push(formatInline(lines[i]));
        i++;
      }
    }

    let html = outLines.join("\n");
    blocks.forEach((blk, idx) => {
      html = html.replace(`__RICH_BLOCK_${idx}__`, blk);
    });
    return html;
  }

  function initMeta() {
    if (DATA.siteTitle) document.title = `${DATA.siteTitle} · 交互式学习站`;
    const brandLogo = document.getElementById("brandLogo");
    if (brandLogo && !brandLogo.querySelector("img")) brandLogo.textContent = DATA.logo || "ST";
    document.getElementById("brandTitle").textContent = DATA.siteTitle || "学习站";
    document.getElementById("brandSub").textContent = DATA.siteSub || "知识点 × 刷题";
    document.getElementById("heroTag").textContent = DATA.heroTag || "";
    document.getElementById("heroTitle").textContent = DATA.heroTitle || "";
    document.getElementById("heroDesc").textContent = DATA.heroDesc || "";
    if (!GALLERIES.length) {
      const btn = document.getElementById("navGalleryBtn");
      if (btn) btn.style.display = "none";
    }
  }

  function initTheme() {
    document.documentElement.setAttribute("data-theme", state.theme);
    document.getElementById("themeToggle").textContent = state.theme === "dark" ? "☀️" : "🌙";
  }

  function populateSelects() {
    const papers = [...new Set(ALL_QS.map((q) => q.paper))];
    ["filterPaper", "fcPaper"].forEach((id) => {
      const sel = document.getElementById(id);
      sel.innerHTML = `<option value="all">全部来源 (${ALL_QS.length})</option>`;
      papers.forEach((p) => {
        const cnt = ALL_QS.filter((q) => q.paper === p).length;
        const opt = document.createElement("option");
        opt.value = p;
        opt.textContent = `${p} (${cnt})`;
        sel.appendChild(opt);
      });
    });

    ["filterChapter", "fcChapter"].forEach((id) => {
      const sel = document.getElementById(id);
      sel.innerHTML = `<option value="all">全部章节 (${CHAPTERS.length}章)</option>`;
      CHAPTERS.forEach((ch) => {
        const cnt = ALL_QS.filter((q) => q.chapterId === ch.id).length;
        const opt = document.createElement("option");
        opt.value = ch.id;
        opt.textContent = `${ch.code} ${ch.title} (${cnt}题)`;
        sel.appendChild(opt);
      });
    });
  }

  function updateGlobalCounters() {
    const total = ALL_QS.length;
    const masteredCnt = state.mastered.length;
    const pct = total ? Math.round((masteredCnt / total) * 100) : 0;

    document.getElementById("navChapterBadge").textContent = CHAPTERS.length;
    document.getElementById("navTotalBadge").textContent = total;
    document.getElementById("navMistakeBadge").textContent = state.mistakes.length;
    document.getElementById("sidebarProgressText").textContent = `${pct}%`;
    document.getElementById("sidebarProgressFill").style.width = `${pct}%`;

    document.getElementById("statTotal").textContent = `${CHAPTERS.length} / ${total}`;
    document.getElementById("statMastered").textContent = masteredCnt;
    document.getElementById("statMasteredPct").textContent = `完成度 ${pct}%`;

    const ansMap = state.mcqStats.answered || {};
    const doneIds = Object.keys(ansMap);
    const correctCnt = doneIds.filter((id) => ansMap[id]).length;
    document.getElementById("statAccuracy").textContent = doneIds.length
      ? `${Math.round((correctCnt / doneIds.length) * 100)}%`
      : "--";
    document.getElementById("statMcqDone").textContent = `已做 ${doneIds.length} 道客观题`;

    document.getElementById("statMistakes").textContent = state.mistakes.length;
    document.getElementById("statBookmarks").textContent = `已收藏 ${state.bookmarks.length} 题`;
    document.getElementById("subtabMistakeCount").textContent = state.mistakes.length;
    document.getElementById("subtabBookmarkCount").textContent = state.bookmarks.length;
  }

  function renderDashboard() {
    const papers = [...new Set(ALL_QS.map((q) => q.paper))];
    const paperGrid = document.getElementById("paperGrid");
    paperGrid.innerHTML = "";
    papers.forEach((paper) => {
      const qs = ALL_QS.filter((q) => q.paper === paper);
      const mCnt = qs.filter((q) => state.mastered.includes(q.id)).length;
      const pct = qs.length ? Math.round((mCnt / qs.length) * 100) : 0;
      const card = document.createElement("div");
      card.className = "paper-card";
      card.innerHTML = `
        <div class="paper-title">${paper}</div>
        <div class="paper-meta">共 ${qs.length} 题 · 已掌握 ${mCnt} 题 (${pct}%)</div>
        <div class="progress-bar"><div class="progress-fill" style="width:${pct}%"></div></div>
      `;
      card.addEventListener("click", () => {
        document.getElementById("filterChapter").value = "all";
        document.getElementById("filterPaper").value = paper;
        document.getElementById("filterType").value = "all";
        document.getElementById("filterUnmastered").checked = false;
        applyPracticeFilter();
        switchView("practice");
      });
      paperGrid.appendChild(card);
    });

    const typeGrid = document.getElementById("typeGrid");
    typeGrid.innerHTML = "";
    Object.entries(TYPE_LABELS).forEach(([tKey, tName]) => {
      const cnt = ALL_QS.filter((q) => q.type === tKey).length;
      if (!cnt) return;
      const card = document.createElement("div");
      card.className = "type-card";
      card.innerHTML = `<span class="type-name">${tName}</span><span class="type-cnt">${cnt} 题</span>`;
      card.addEventListener("click", () => {
        document.getElementById("filterChapter").value = "all";
        document.getElementById("filterPaper").value = "all";
        document.getElementById("filterType").value = tKey;
        document.getElementById("filterUnmastered").checked = false;
        applyPracticeFilter();
        switchView("practice");
      });
      typeGrid.appendChild(card);
    });
  }

  function renderCourseware() {
    const parts = ["all", ...new Set(CHAPTERS.map((c) => c.part))];
    const tabsEl = document.getElementById("partTabs");
    tabsEl.innerHTML = "";
    parts.forEach((p) => {
      const btn = document.createElement("button");
      btn.className = `subtab ${p === activePart ? "active" : ""}`;
      btn.textContent = p === "all" ? `全部章节 (${CHAPTERS.length})` : p;
      btn.addEventListener("click", () => {
        activePart = p;
        highlightChapterId = null;
        renderCourseware();
      });
      tabsEl.appendChild(btn);
    });

    const listEl = document.getElementById("chapterList");
    listEl.innerHTML = "";
    const filtered = activePart === "all" ? CHAPTERS : CHAPTERS.filter((c) => c.part === activePart);

    filtered.forEach((ch) => {
      const chQs = ALL_QS.filter((q) => q.chapterId === ch.id);
      const mCnt = chQs.filter((q) => state.mastered.includes(q.id)).length;
      const pct = chQs.length ? Math.round((mCnt / chQs.length) * 100) : 0;

      const card = document.createElement("div");
      card.className = `chapter-card ${highlightChapterId === ch.id ? "highlight" : ""}`;
      card.id = `card-${ch.id}`;
      card.innerHTML = `
        <div class="chapter-head-wrap">
          <div class="chapter-head-main">
            <div class="chapter-top">
              <div>
                <div class="chapter-part">${ch.part}</div>
                <div class="chapter-title">${ch.code} · ${ch.title}</div>
              </div>
              <div class="badges">
                <span class="badge paper">配套 ${chQs.length} 题</span>
              </div>
            </div>
            <div class="chapter-summary">${formatRichText(ch.summary)}</div>
          </div>
          ${ch.artPlate ? `
            <div class="chapter-art-plate" data-act="art" title="点击欣赏设定集原图：${ch.artPlate.label}">
              <img src="${ch.artPlate.src}" alt="${ch.artPlate.label}" loading="lazy" />
              <div class="chapter-art-cap">${ch.artPlate.label.split("·").pop().trim()}</div>
            </div>
          ` : ""}
        </div>
        <div class="kp-box">
          <ul class="kp-list">
            ${ch.points.map((pt) => `<li>${formatRichText(pt)}</li>`).join("")}
          </ul>
        </div>
        <div class="chapter-actions">
          <button class="btn-primary sm" data-act="practice" ${chQs.length === 0 ? "disabled" : ""}>
            ✏️ 刷本章配套题 (${chQs.length})
          </button>
          <button class="btn-outline" style="padding:7px 14px;font-size:13px;" data-act="flashcard" ${chQs.length === 0 ? "disabled" : ""}>
            🗂️ 本章闪卡
          </button>
          ${ch.pdfAsset ? `<a class="pdf-link-btn" href="${ch.pdfAsset}" target="_blank" rel="noopener">📄 打开原版 PDF</a>` : ""}
          <div class="chapter-prog">
            <span>掌握 ${mCnt}/${chQs.length}</span>
            <div class="progress-bar"><div class="progress-fill" style="width:${pct}%"></div></div>
          </div>
        </div>
      `;

      const artBtn = card.querySelector('[data-act="art"]');
      if (artBtn && ch.artPlate) {
        artBtn.addEventListener("click", () => {
          openLightbox([ch.artPlate], 0);
        });
      }

      const pBtn = card.querySelector('[data-act="practice"]');
      if (pBtn && chQs.length > 0) {
        pBtn.addEventListener("click", () => {
          returnChapterId = ch.id;
          returnPart = activePart;
          try {
            window.history.replaceState({ view: "courseware", activePart, highlightChapterId: ch.id }, "", "#courseware");
          } catch (_) {}
          document.getElementById("filterChapter").value = ch.id;
          document.getElementById("filterPaper").value = "all";
          document.getElementById("filterType").value = "all";
          document.getElementById("filterUnmastered").checked = false;
          applyPracticeFilter();
          switchView("practice");
        });
      }

      const fBtn = card.querySelector('[data-act="flashcard"]');
      if (fBtn && chQs.length > 0) {
        fBtn.addEventListener("click", () => {
          returnChapterId = ch.id;
          returnPart = activePart;
          try {
            window.history.replaceState({ view: "courseware", activePart, highlightChapterId: ch.id }, "", "#courseware");
          } catch (_) {}
          document.getElementById("fcChapter").value = ch.id;
          document.getElementById("fcPaper").value = "all";
          document.getElementById("fcType").value = "all";
          switchView("flashcard");
        });
      }

      listEl.appendChild(card);
    });

    renderMathIfAvailable(listEl);

    if (highlightChapterId) {
      const target = document.getElementById(`card-${highlightChapterId}`);
      if (target) setTimeout(() => target.scrollIntoView({ behavior: "smooth", block: "center" }), 60);
    }
  }

  function jumpToChapter(chapterId, keepPart = false) {
    if (!keepPart || (activePart !== "all" && CHAPTER_MAP[chapterId]?.part !== activePart)) {
      activePart = "all";
    }
    highlightChapterId = chapterId || null;
    switchView("courseware");
  }

  function goBackToChapter(preferredChapterId = null) {
    const filterCh = document.getElementById("filterChapter")?.value;
    const fcCh = document.getElementById("fcChapter")?.value;
    const chId =
      preferredChapterId ||
      (currentView === "practice" && filterCh && filterCh !== "all" ? filterCh : null) ||
      (currentView === "flashcard" && fcCh && fcCh !== "all" ? fcCh : null) ||
      returnChapterId;
    if (returnPart && chId && (returnPart === "all" || CHAPTER_MAP[chId]?.part === returnPart)) {
      activePart = returnPart;
    } else {
      activePart = "all";
    }
    highlightChapterId = chId || null;
    switchView("courseware");
  }

  function updateBackButtons() {
    const topBtn = document.getElementById("topbarBackBtn");
    if (topBtn) {
      if (currentView === "dashboard") {
        topBtn.style.display = "none";
      } else {
        topBtn.style.display = "inline-flex";
        const filterCh = document.getElementById("filterChapter")?.value;
        const fcCh = document.getElementById("fcChapter")?.value;
        if (currentView === "practice" || currentView === "flashcard") {
          const activeCh = currentView === "practice" ? filterCh : fcCh;
          if (previousView === "courseware" || (activeCh && activeCh !== "all")) {
            topBtn.textContent = "← 返回章节";
          } else {
            topBtn.textContent = "← 返回";
          }
        } else {
          topBtn.textContent = "← 返回总览";
        }
      }
    }

    const pBackBtn = document.getElementById("btnBackToChapters");
    if (pBackBtn) {
      const curCh = document.getElementById("filterChapter")?.value;
      const ch = curCh && curCh !== "all" ? CHAPTER_MAP[curCh] : (returnChapterId ? CHAPTER_MAP[returnChapterId] : null);
      pBackBtn.textContent = ch ? `← 返回 ${ch.code} 知识点` : "← 返回章节列表";
    }

    const fBackBtn = document.getElementById("btnFcBackToChapters");
    if (fBackBtn) {
      const curCh = document.getElementById("fcChapter")?.value;
      const ch = curCh && curCh !== "all" ? CHAPTER_MAP[curCh] : (returnChapterId ? CHAPTER_MAP[returnChapterId] : null);
      fBackBtn.textContent = ch ? `← 返回 ${ch.code} 知识点` : "← 返回章节列表";
    }
  }

  function switchView(viewName, opts = {}) {
    const { pushHistory = true } = opts;
    if (viewName !== currentView) {
      previousView = currentView;
    }
    currentView = viewName;
    document.querySelectorAll(".view").forEach((v) => v.classList.remove("active"));
    document.getElementById(`view-${viewName}`).classList.add("active");

    document.querySelectorAll(".nav-item").forEach((b) => {
      b.classList.toggle("active", b.dataset.view === viewName);
    });

    const titles = {
      dashboard: "学习总览",
      courseware: "课件与知识点精讲",
      practice: "刷题练习",
      flashcard: "闪卡背题",
      mistakes: "错题与收藏",
      gallery: "明日方舟设定集画廊",
    };
    document.getElementById("pageHeading").textContent = titles[viewName] || "学习站";
    document.getElementById("sidebar").classList.remove("open");
    document.getElementById("sidebarBackdrop")?.classList.remove("open");

    if (pushHistory && window.history && window.history.pushState) {
      try {
        window.history.pushState(
          {
            view: viewName,
            activePart,
            highlightChapterId,
            returnChapterId,
            returnPart,
            filterChapter: document.getElementById("filterChapter")?.value || "all",
            fcChapter: document.getElementById("fcChapter")?.value || "all",
          },
          "",
          `#${viewName}`
        );
      } catch (_) {}
    }

    if (viewName === "dashboard") renderDashboard();
    if (viewName === "courseware") renderCourseware();
    if (viewName === "practice") renderPractice();
    if (viewName === "flashcard") applyFlashcardFilter();
    if (viewName === "mistakes") renderMistakesView();
    if (viewName === "gallery") renderGallery();

    updateBackButtons();
    if (!(viewName === "courseware" && highlightChapterId)) {
      window.scrollTo(0, 0);
    }
  }

  function applyPracticeFilter(customList = null) {
    if (customList) {
      practiceList = customList;
    } else {
      const chapter = document.getElementById("filterChapter").value;
      const paper = document.getElementById("filterPaper").value;
      const type = document.getElementById("filterType").value;
      const unmasteredOnly = document.getElementById("filterUnmastered").checked;
      const kw = searchKeyword.trim().toLowerCase();

      practiceList = ALL_QS.filter((q) => {
        if (chapter !== "all" && q.chapterId !== chapter) return false;
        if (paper !== "all" && q.paper !== paper) return false;
        if (type !== "all" && q.type !== type) return false;
        if (unmasteredOnly && state.mastered.includes(q.id)) return false;
        if (kw) {
          const ch = CHAPTER_MAP[q.chapterId];
          const chTxt = ch ? `${ch.code} ${ch.title} ${ch.summary}` : "";
          const hay = `${q.question} ${q.answer} ${q.topic} ${q.paper} ${chTxt} ${(q.options || []).join(" ")}`.toLowerCase();
          if (!hay.includes(kw)) return false;
        }
        return true;
      });
    }
    practiceIdx = 0;
    renderPractice();
  }

  function markMastered(id) {
    if (!state.mastered.includes(id)) state.mastered.push(id);
    state.mistakes = state.mistakes.filter((x) => x !== id);
    saveState();
  }

  function markMistake(id) {
    if (!state.mistakes.includes(id)) state.mistakes.push(id);
    state.mastered = state.mastered.filter((x) => x !== id);
    saveState();
  }

  function toggleBookmark(id) {
    if (state.bookmarks.includes(id)) {
      state.bookmarks = state.bookmarks.filter((x) => x !== id);
    } else {
      state.bookmarks.push(id);
    }
    saveState();
  }

  function renderPractice() {
    const stage = document.getElementById("questionStage");
    const navGrid = document.getElementById("questionNavGrid");
    document.getElementById("practiceCount").textContent = `共 ${practiceList.length} 题`;
    updateBackButtons();

    if (!practiceList.length) {
      stage.innerHTML = `<div class="empty-state">当前筛选条件下暂无题目，试试切换章节或清空搜索词。</div>`;
      navGrid.innerHTML = "";
      return;
    }

    if (practiceIdx >= practiceList.length) practiceIdx = 0;
    const q = practiceList[practiceIdx];
    const ch = CHAPTER_MAP[q.chapterId];
    const isBookmarked = state.bookmarks.includes(q.id);
    const isMastered = state.mastered.includes(q.id);
    const isMistake = state.mistakes.includes(q.id);
    const chosen = sessionAnswers[q.id];
    const isRevealed = revealedIds.has(q.id);
    const isKpOpen = openKpIds.has(q.id);

    let bodyHtml = "";
    if (q.image) {
      bodyHtml += `
        <div class="q-img-wrap" id="qImgClick">
          <img src="${q.image}" alt="题目配图" />
          <div class="q-img-tip">🔍 点击放大查看原图</div>
        </div>
      `;
    }

    if (q.type === "mcq") {
      const letters = ["A", "B", "C", "D", "E", "F"];
      bodyHtml += `<div class="options-list">`;
      q.options.forEach((opt, i) => {
        const letter = letters[i];
        let cls = "opt-btn";
        if (chosen) {
          if (letter === q.answer) cls += " correct";
          else if (letter === chosen && chosen !== q.answer) cls += " wrong";
        }
        bodyHtml += `<button class="${cls}" data-opt="${letter}" ${chosen ? "disabled" : ""}>${formatRichText(opt)}</button>`;
      });
      bodyHtml += `</div>`;

      if (chosen) {
        const ok = chosen === q.answer;
        bodyHtml += `
          <div class="answer-box ${ok ? "ok" : "err"}">
            <div class="answer-title">${ok ? "✅ 回答正确！" : `❌ 回答错误，正确答案是 ${q.answer}`}</div>
            <div>${formatRichText(q.explanation || `正确答案：${q.answer}`)}</div>
          </div>
        `;
      }
    } else if (q.type === "multi") {
      const letters = ["A", "B", "C", "D", "E", "F"];
      const ansArr = Array.isArray(q.answer) ? q.answer : String(q.answer).split("").filter((c) => /[A-F]/.test(c));
      const draftSet = new Set(multiDrafts[q.id] || []);
      const pickedArr = chosen || null;
      bodyHtml += `<div class="multi-hint">💡 本题为多项选择题，可勾选多个选项后点击提交（快捷键 A~F 勾选，Enter 提交）</div>`;
      bodyHtml += `<div class="options-list">`;
      q.options.forEach((opt, i) => {
        const letter = letters[i];
        let cls = "opt-btn";
        if (pickedArr) {
          const inAns = ansArr.includes(letter);
          const inPick = pickedArr.includes(letter);
          if (inAns && inPick) cls += " correct";
          else if (!inAns && inPick) cls += " wrong";
          else if (inAns && !inPick) cls += " missed";
        } else if (draftSet.has(letter)) {
          cls += " selected";
        }
        const prefix = pickedArr ? "" : (draftSet.has(letter) ? "☑ " : "☐ ");
        bodyHtml += `<button class="${cls}" data-multi-opt="${letter}" ${pickedArr ? "disabled" : ""}>${prefix}${formatRichText(opt)}</button>`;
      });
      bodyHtml += `</div>`;

      if (!pickedArr) {
        bodyHtml += `<div class="multi-submit-wrap"><button class="btn-primary" id="btnSubmitMulti" ${draftSet.size === 0 ? "disabled" : ""}>✅ 提交多选答案（已选 ${draftSet.size} 项）</button></div>`;
      } else {
        const ok = pickedArr.length === ansArr.length && ansArr.every((a) => pickedArr.includes(a));
        bodyHtml += `
          <div class="answer-box ${ok ? "ok" : "err"}">
            <div class="answer-title">${ok ? "✅ 全部选对！" : `❌ 回答不完全正确，正确答案是 ${ansArr.join("、")}`}</div>
            <div>${formatRichText(q.explanation || `正确答案：${ansArr.join("、")}`)}</div>
          </div>
        `;
      }
    } else if (q.type === "tf") {
      const tfOpts = [
        { val: "正确", label: "✓ 正确" },
        { val: "错误", label: "✕ 错误" },
      ];
      bodyHtml += `<div class="tf-options">`;
      tfOpts.forEach((o) => {
        let cls = "opt-btn";
        if (chosen) {
          if (o.val === q.answer) cls += " correct";
          else if (o.val === chosen && chosen !== q.answer) cls += " wrong";
        }
        bodyHtml += `<button class="${cls}" data-tf-opt="${o.val}" ${chosen ? "disabled" : ""}>${o.label}</button>`;
      });
      bodyHtml += `</div>`;

      if (chosen) {
        const ok = chosen === q.answer;
        bodyHtml += `
          <div class="answer-box ${ok ? "ok" : "err"}">
            <div class="answer-title">${ok ? "✅ 判断正确！" : `❌ 判断错误，正确答案是：${q.answer}`}</div>
            <div>${formatRichText(q.explanation || `正确答案：${q.answer}`)}</div>
          </div>
        `;
      }
    } else {
      if (q.type === "fill") {
        bodyHtml += `<input class="fill-input" id="fillInput" placeholder="可在此输入你的答案进行自测，或直接点击下方查看参考答案与详细步骤..." />`;
      }
      if (!isRevealed) {
        bodyHtml += `<button class="btn-primary" id="btnRevealAns">👁️ 显示参考答案与解析</button>`;
      } else {
        const fullAns = q.explanation ? `**参考答案**：${q.answer}\n\n**解析与步骤**：\n${q.explanation}` : q.answer;
        bodyHtml += `
          <div class="answer-box ok">
            <div class="answer-title">📖 参考答案与解析</div>
            <div>${formatRichText(fullAns)}</div>
          </div>
        `;
      }
    }

    let kpHtml = "";
    if (ch) {
      kpHtml = `
        <div style="margin-top:14px;">
          <button class="btn-ghost-sm" id="btnToggleKp">
            ${isKpOpen ? "🔼 收起对应课件知识点" : `💡 查看对应知识点（${ch.code} ${ch.title}）`}
          </button>
        </div>
      `;
      if (isKpOpen) {
        kpHtml += `
          <div class="kp-drawer">
            <div class="kp-drawer-head">
              <div class="kp-drawer-title">📚 ${ch.code} · ${ch.title}</div>
              <div class="kp-drawer-links">
                <button class="pdf-link-btn" id="btnJumpChapter">前往本章精讲</button>
                ${ch.pdfAsset ? `<a class="pdf-link-btn" href="${ch.pdfAsset}" target="_blank" rel="noopener">📄 打开原版 PDF</a>` : ""}
              </div>
            </div>
            <ul class="kp-list">
              ${ch.points.map((pt) => `<li>${formatRichText(pt)}</li>`).join("")}
            </ul>
          </div>
        `;
      }
    }

    stage.innerHTML = `
      <div class="q-card">
        <div class="q-head">
          <div class="badges">
            <span class="badge paper">${q.paper}</span>
            <span class="badge type">${TYPE_LABELS[q.type] || q.type}</span>
            ${ch ? `<span class="badge chapter-link" id="badgeChapterLink" title="点击返回本章知识点">📚 ${ch.code} ${ch.title} ↩</span>` : ""}
            <span style="font-size:12px;color:var(--text-muted);font-weight:600;">第 ${practiceIdx + 1} / ${practiceList.length} 题</span>
          </div>
          <button class="star-btn ${isBookmarked ? "active" : ""}" id="btnBookmark">
            ${isBookmarked ? "★ 已收藏" : "☆ 收藏"}
          </button>
        </div>

        <div class="q-stem">${formatRichText(q.question)}</div>
        ${bodyHtml}
        ${kpHtml}

        <div class="q-footer">
          <button class="btn-outline" id="btnPrevQ" ${practiceIdx === 0 ? "disabled" : ""}>← 上一题</button>
          <div class="q-footer-mid">
            <button class="btn-warn" id="btnMarkMistake">${isMistake ? "已在错题本" : "加入错题本"}</button>
            <button class="btn-success" id="btnMarkMastered">${isMastered ? "已掌握 ✓" : "标记已掌握"}</button>
          </div>
          <button class="btn-primary" id="btnNextQ" ${practiceIdx === practiceList.length - 1 ? "disabled" : ""}>下一题 →</button>
        </div>
      </div>
    `;

    renderMathIfAvailable(stage);

    const imgClick = document.getElementById("qImgClick");
    if (imgClick) {
      imgClick.addEventListener("click", () => {
        openLightbox([{ src: q.image, label: `${q.paper} · 题目配图` }], 0);
      });
    }

    const chBadge = document.getElementById("badgeChapterLink");
    if (chBadge && ch) chBadge.addEventListener("click", () => jumpToChapter(ch.id));

    const toggleKpBtn = document.getElementById("btnToggleKp");
    if (toggleKpBtn) {
      toggleKpBtn.addEventListener("click", () => {
        if (openKpIds.has(q.id)) openKpIds.delete(q.id);
        else openKpIds.add(q.id);
        renderPractice();
      });
    }

    const jumpChBtn = document.getElementById("btnJumpChapter");
    if (jumpChBtn && ch) jumpChBtn.addEventListener("click", () => jumpToChapter(ch.id));

    stage.querySelectorAll("[data-opt]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const picked = btn.dataset.opt;
        sessionAnswers[q.id] = picked;
        const ok = picked === q.answer;
        state.mcqStats.answered[q.id] = ok;
        if (ok) markMastered(q.id);
        else markMistake(q.id);
        renderPractice();
      });
    });

    stage.querySelectorAll("[data-multi-opt]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const letter = btn.dataset.multiOpt;
        const set = new Set(multiDrafts[q.id] || []);
        if (set.has(letter)) set.delete(letter);
        else set.add(letter);
        multiDrafts[q.id] = [...set].sort();
        renderPractice();
      });
    });

    const submitMultiBtn = document.getElementById("btnSubmitMulti");
    if (submitMultiBtn) {
      submitMultiBtn.addEventListener("click", () => {
        const pickedArr = [...(multiDrafts[q.id] || [])].sort();
        if (!pickedArr.length) return;
        const ansArr = (Array.isArray(q.answer) ? q.answer : String(q.answer).split("").filter((c) => /[A-F]/.test(c))).sort();
        sessionAnswers[q.id] = pickedArr;
        const ok = pickedArr.length === ansArr.length && ansArr.every((a, idx) => pickedArr[idx] === a);
        state.mcqStats.answered[q.id] = ok;
        if (ok) markMastered(q.id);
        else markMistake(q.id);
        renderPractice();
      });
    }

    stage.querySelectorAll("[data-tf-opt]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const picked = btn.dataset.tfOpt;
        sessionAnswers[q.id] = picked;
        const ok = picked === q.answer;
        state.mcqStats.answered[q.id] = ok;
        if (ok) markMastered(q.id);
        else markMistake(q.id);
        renderPractice();
      });
    });

    const revealBtn = document.getElementById("btnRevealAns");
    if (revealBtn) {
      revealBtn.addEventListener("click", () => {
        revealedIds.add(q.id);
        renderPractice();
      });
    }

    document.getElementById("btnBookmark").addEventListener("click", () => {
      toggleBookmark(q.id);
      renderPractice();
    });
    document.getElementById("btnMarkMastered").addEventListener("click", () => {
      markMastered(q.id);
      renderPractice();
    });
    document.getElementById("btnMarkMistake").addEventListener("click", () => {
      markMistake(q.id);
      renderPractice();
    });
    document.getElementById("btnPrevQ").addEventListener("click", () => {
      if (practiceIdx > 0) { practiceIdx--; renderPractice(); }
    });
    document.getElementById("btnNextQ").addEventListener("click", () => {
      if (practiceIdx < practiceList.length - 1) { practiceIdx++; renderPractice(); }
    });

    navGrid.innerHTML = "";
    practiceList.forEach((item, idx) => {
      const cell = document.createElement("button");
      let cls = "nav-cell";
      if (idx === practiceIdx) cls += " current";
      if (state.mastered.includes(item.id)) cls += " mastered";
      else if (state.mistakes.includes(item.id)) cls += " mistake";
      cell.className = cls;
      cell.textContent = idx + 1;
      cell.addEventListener("click", () => {
        practiceIdx = idx;
        renderPractice();
      });
      navGrid.appendChild(cell);
    });
  }

  function applyFlashcardFilter() {
    const chapter = document.getElementById("fcChapter").value;
    const paper = document.getElementById("fcPaper").value;
    const type = document.getElementById("fcType").value;
    fcList = ALL_QS.filter((q) => {
      if (chapter !== "all" && q.chapterId !== chapter) return false;
      if (paper !== "all" && q.paper !== paper) return false;
      if (type === "subjective" && ["mcq", "multi", "tf"].includes(q.type)) return false;
      if (type !== "all" && type !== "subjective" && q.type !== type) return false;
      return true;
    });
    fcIdx = 0;
    renderFlashcard();
  }

  function renderFlashcard() {
    const card = document.getElementById("flashcardEl");
    const front = document.getElementById("fcFront");
    const back = document.getElementById("fcBack");
    card.classList.remove("flipped");
    updateBackButtons();

    if (!fcList.length) {
      document.getElementById("fcProgress").textContent = "0 / 0";
      front.innerHTML = `<div class="empty-state">当前条件下暂无闪卡。</div>`;
      back.innerHTML = "";
      return;
    }

    if (fcIdx >= fcList.length) fcIdx = 0;
    const q = fcList[fcIdx];
    const ch = CHAPTER_MAP[q.chapterId];
    document.getElementById("fcProgress").textContent = `${fcIdx + 1} / ${fcList.length}`;

    let optsPreview = "";
    if ((q.type === "mcq" || q.type === "multi") && q.options) {
      optsPreview = `<div style="margin-top:12px;font-size:14px;color:var(--text-muted);">${q.options.map((o) => formatRichText(o)).join("<br>")}</div>`;
    } else if (q.type === "tf") {
      optsPreview = `<div style="margin-top:12px;font-size:14px;color:var(--text-muted);">判断：正确 / 错误</div>`;
    }

    front.innerHTML = `
      <div class="badges" style="margin-bottom:14px;">
        <span class="badge paper">${q.paper}</span>
        <span class="badge type">${TYPE_LABELS[q.type]}</span>
        ${ch ? `<span class="badge chapter-link" id="fcBadgeChapterLink" title="点击返回本章知识点">📚 ${ch.code} ${ch.title} ↩</span>` : ""}
      </div>
      <div style="font-size:18px;font-weight:700;line-height:1.7;">${formatRichText(q.question)}</div>
      ${optsPreview}
    `;

    const fcChBadge = document.getElementById("fcBadgeChapterLink");
    if (fcChBadge && ch) {
      fcChBadge.addEventListener("click", (e) => {
        e.stopPropagation();
        goBackToChapter(ch.id);
      });
    }

    const ansDisplay = Array.isArray(q.answer) ? q.answer.join("、") : q.answer;
    const ansText = ["mcq", "multi", "tf"].includes(q.type)
      ? `**正确答案：${ansDisplay}**\n${q.explanation || ""}`
      : (q.explanation ? `**参考答案**：${ansDisplay}\n\n${q.explanation}` : ansDisplay);
    back.innerHTML = `
      <div class="answer-title" style="margin-bottom:10px;">📖 参考答案</div>
      <div style="font-size:15px;white-space:pre-line;line-height:1.75;">${formatRichText(ansText)}</div>
    `;
    renderMathIfAvailable(card);
  }

  function renderMistakesView() {
    const container = document.getElementById("mistakesList");
    const idSet = activeMistakeSubtab === "mistakes" ? state.mistakes : state.bookmarks;
    const list = ALL_QS.filter((q) => idSet.includes(q.id));

    document.querySelectorAll("#view-mistakes .subtab").forEach((b) => {
      b.classList.toggle("active", b.dataset.subtab === activeMistakeSubtab);
    });

    if (!list.length) {
      container.innerHTML = `<div class="empty-state">${activeMistakeSubtab === "mistakes" ? "太棒了！错题本目前为空。" : "还没有收藏任何题目。"}</div>`;
      return;
    }

    container.innerHTML = "";
    list.forEach((q) => {
      const ch = CHAPTER_MAP[q.chapterId];
      const div = document.createElement("div");
      div.className = "mini-q-card";
      const ansDisplay = Array.isArray(q.answer) ? q.answer.join("、") : q.answer;
      const ansText = ["mcq", "multi", "tf"].includes(q.type)
        ? `正确答案：${ansDisplay}\n${q.explanation || ""}`
        : (q.explanation ? `参考答案：${ansDisplay}\n${q.explanation}` : ansDisplay);
      div.innerHTML = `
        <div class="badges">
          <span class="badge paper">${q.paper}</span>
          <span class="badge type">${TYPE_LABELS[q.type]}</span>
          ${ch ? `<span class="badge chapter-link" data-act="chapter">📚 ${ch.code} ${ch.title}</span>` : ""}
        </div>
        <div class="mini-q-stem">${formatRichText(q.question)}</div>
        <div class="mini-q-ans">${formatRichText(ansText)}</div>
        <div class="mini-q-actions">
          <button class="btn-ghost-sm" data-act="goto">去练习此题</button>
          <button class="btn-ghost-sm" data-act="remove">${activeMistakeSubtab === "mistakes" ? "移出错题本" : "取消收藏"}</button>
        </div>
      `;
      const chBtn = div.querySelector('[data-act="chapter"]');
      if (chBtn && ch) chBtn.addEventListener("click", () => jumpToChapter(ch.id));
      div.querySelector('[data-act="goto"]').addEventListener("click", () => {
        applyPracticeFilter([q]);
        switchView("practice");
      });
      div.querySelector('[data-act="remove"]').addEventListener("click", () => {
        if (activeMistakeSubtab === "mistakes") state.mistakes = state.mistakes.filter((x) => x !== q.id);
        else state.bookmarks = state.bookmarks.filter((x) => x !== q.id);
        saveState();
        renderMistakesView();
      });
      container.appendChild(div);
    });
    renderMathIfAvailable(container);
  }

  function renderGallery() {
    if (!GALLERIES.length) return;
    const tabs = document.getElementById("galleryTabs");
    tabs.innerHTML = "";
    GALLERIES.forEach((g) => {
      const btn = document.createElement("button");
      btn.className = `subtab ${g.id === activeGalleryId ? "active" : ""}`;
      btn.textContent = `${g.title} (${g.images.length})`;
      btn.addEventListener("click", () => {
        activeGalleryId = g.id;
        renderGallery();
      });
      tabs.appendChild(btn);
    });

    const active = GALLERIES.find((g) => g.id === activeGalleryId) || GALLERIES[0];
    if (!active) return;
    document.getElementById("galleryDesc").textContent = active.desc;

    const grid = document.getElementById("galleryGrid");
    grid.innerHTML = "";
    active.images.forEach((img, idx) => {
      const item = document.createElement("div");
      const kindCls = active.kind === "artbook" ? " is-artbook" : (active.kind === "kv" ? " is-kv" : "");
      item.className = "gallery-item" + kindCls;
      item.innerHTML = `
        <img src="${img.src}" alt="${img.label}" loading="lazy" />
        ${img.kvId ? `<button class="gallery-set-bg" data-kv="${img.kvId}" title="切换为整页全屏人物背景">设为全屏背景</button>` : ""}
        <div class="gallery-item-label">${img.label}</div>
      `;
      const setBtn = item.querySelector(".gallery-set-bg");
      if (setBtn) {
        setBtn.addEventListener("click", (e) => {
          e.stopPropagation();
          if (window.AK_THEME) {
            window.AK_THEME.setKeyVisualById(img.kvId);
            setBtn.textContent = "已应用全屏 ✓";
            setTimeout(() => { setBtn.textContent = "设为全屏背景"; }, 1400);
          }
        });
      }
      item.addEventListener("click", () => openLightbox(active.images, idx));
      grid.appendChild(item);
    });
  }

  function openLightbox(images, idx) {
    lbImages = images;
    lbIdx = idx;
    updateLightbox();
    document.getElementById("lightbox").classList.add("open");
  }
  window.openStudyLightbox = openLightbox;

  function updateLightbox() {
    if (!lbImages.length) return;
    const item = lbImages[lbIdx];
    document.getElementById("lbImg").src = item.src;
    document.getElementById("lbCaption").textContent = `${item.label} (${lbIdx + 1} / ${lbImages.length})`;
    document.getElementById("lbPrev").style.display = lbImages.length > 1 ? "block" : "none";
    document.getElementById("lbNext").style.display = lbImages.length > 1 ? "block" : "none";
  }

  function bindEvents() {
    document.querySelectorAll(".nav-item").forEach((btn) => {
      btn.addEventListener("click", () => switchView(btn.dataset.view));
    });
    document.getElementById("menuToggle").addEventListener("click", () => {
      document.getElementById("sidebar").classList.toggle("open");
      document.getElementById("sidebarBackdrop")?.classList.toggle("open");
    });
    document.getElementById("sidebarBackdrop")?.addEventListener("click", () => {
      document.getElementById("sidebar").classList.remove("open");
      document.getElementById("sidebarBackdrop").classList.remove("open");
    });
    document.getElementById("topbarBackBtn")?.addEventListener("click", () => {
      const filterCh = document.getElementById("filterChapter")?.value;
      const fcCh = document.getElementById("fcChapter")?.value;
      if (currentView === "practice" && (previousView === "courseware" || (filterCh && filterCh !== "all"))) {
        goBackToChapter();
      } else if (currentView === "flashcard" && (previousView === "courseware" || (fcCh && fcCh !== "all"))) {
        goBackToChapter();
      } else if ((currentView === "practice" || currentView === "flashcard") && previousView && previousView !== currentView) {
        switchView(previousView);
      } else {
        switchView("dashboard");
      }
    });
    document.getElementById("btnBackToChapters")?.addEventListener("click", () => goBackToChapter());
    document.getElementById("btnFcBackToChapters")?.addEventListener("click", () => goBackToChapter());

    window.addEventListener("popstate", (e) => {
      const st = e.state;
      if (st && st.view) {
        activePart = st.activePart || "all";
        highlightChapterId = st.highlightChapterId || null;
        if (st.returnChapterId !== undefined) returnChapterId = st.returnChapterId;
        if (st.returnPart !== undefined) returnPart = st.returnPart;
        if (st.filterChapter && document.getElementById("filterChapter")) {
          document.getElementById("filterChapter").value = st.filterChapter;
        }
        if (st.fcChapter && document.getElementById("fcChapter")) {
          document.getElementById("fcChapter").value = st.fcChapter;
        }
        if (st.view === "practice") applyPracticeFilter();
        switchView(st.view, { pushHistory: false });
      } else {
        switchView("dashboard", { pushHistory: false });
      }
    });
    document.getElementById("themeToggle").addEventListener("click", () => {
      state.theme = state.theme === "dark" ? "light" : "dark";
      initTheme();
      saveState();
    });
    document.getElementById("globalSearch").addEventListener("input", (e) => {
      searchKeyword = e.target.value;
      if (currentView !== "practice" && searchKeyword.trim()) switchView("practice");
      applyPracticeFilter();
    });
    document.getElementById("btnGoCourseware").addEventListener("click", () => {
      activePart = "all";
      highlightChapterId = null;
      switchView("courseware");
    });
    document.getElementById("btnStartPractice").addEventListener("click", () => {
      document.getElementById("filterChapter").value = "all";
      document.getElementById("filterPaper").value = "all";
      document.getElementById("filterType").value = "all";
      document.getElementById("filterUnmastered").checked = false;
      applyPracticeFilter();
      switchView("practice");
    });
    document.getElementById("btnRandomQuiz").addEventListener("click", () => {
      const shuffled = [...ALL_QS].sort(() => Math.random() - 0.5).slice(0, Math.min(20, ALL_QS.length));
      sessionAnswers = {};
      multiDrafts = {};
      revealedIds.clear();
      openKpIds.clear();
      applyPracticeFilter(shuffled);
      switchView("practice");
    });
    document.getElementById("btnGoFlashcard").addEventListener("click", () => {
      document.getElementById("fcChapter").value = "all";
      document.getElementById("fcPaper").value = "all";
      document.getElementById("fcType").value = "subjective";
      switchView("flashcard");
    });

    ["filterChapter", "filterPaper", "filterType", "filterUnmastered"].forEach((id) => {
      document.getElementById(id).addEventListener("change", () => applyPracticeFilter());
    });
    document.getElementById("btnShuffle").addEventListener("click", () => {
      practiceList = [...practiceList].sort(() => Math.random() - 0.5);
      practiceIdx = 0;
      renderPractice();
    });

    ["fcChapter", "fcPaper", "fcType"].forEach((id) => {
      document.getElementById(id).addEventListener("change", applyFlashcardFilter);
    });
    document.getElementById("flashcardEl").addEventListener("click", () => {
      document.getElementById("flashcardEl").classList.toggle("flipped");
    });
    document.getElementById("fcPrev").addEventListener("click", () => {
      if (fcIdx > 0) { fcIdx--; renderFlashcard(); }
    });
    document.getElementById("fcNext").addEventListener("click", () => {
      if (fcIdx < fcList.length - 1) { fcIdx++; renderFlashcard(); }
    });
    document.getElementById("fcMastered").addEventListener("click", () => {
      if (!fcList.length) return;
      markMastered(fcList[fcIdx].id);
      if (fcIdx < fcList.length - 1) fcIdx++;
      renderFlashcard();
    });
    document.getElementById("fcNeedReview").addEventListener("click", () => {
      if (!fcList.length) return;
      markMistake(fcList[fcIdx].id);
      if (fcIdx < fcList.length - 1) fcIdx++;
      renderFlashcard();
    });

    document.querySelectorAll("#view-mistakes .subtab").forEach((btn) => {
      btn.addEventListener("click", () => {
        activeMistakeSubtab = btn.dataset.subtab;
        renderMistakesView();
      });
    });
    document.getElementById("btnPracticeMistakes").addEventListener("click", () => {
      const idSet = activeMistakeSubtab === "mistakes" ? state.mistakes : state.bookmarks;
      const list = ALL_QS.filter((q) => idSet.includes(q.id));
      if (!list.length) return;
      sessionAnswers = {};
      multiDrafts = {};
      revealedIds.clear();
      openKpIds.clear();
      applyPracticeFilter(list);
      switchView("practice");
    });

    document.getElementById("resetProgressBtn").addEventListener("click", () => {
      if (confirm("确定要清空所有刷题进度、错题本和收藏吗？")) {
        state = { mastered: [], mistakes: [], bookmarks: [], mcqStats: { correct: 0, total: 0, answered: {} }, theme: state.theme };
        sessionAnswers = {};
        multiDrafts = {};
        revealedIds.clear();
        openKpIds.clear();
        saveState();
        switchView(currentView);
      }
    });

    document.getElementById("lbClose").addEventListener("click", () => {
      document.getElementById("lightbox").classList.remove("open");
    });
    document.getElementById("lightbox").addEventListener("click", (e) => {
      if (e.target.id === "lightbox") document.getElementById("lightbox").classList.remove("open");
    });
    document.getElementById("lbPrev").addEventListener("click", () => {
      lbIdx = (lbIdx - 1 + lbImages.length) % lbImages.length;
      updateLightbox();
    });
    document.getElementById("lbNext").addEventListener("click", () => {
      lbIdx = (lbIdx + 1) % lbImages.length;
      updateLightbox();
    });

    document.addEventListener("keydown", (e) => {
      if (e.target.tagName === "INPUT" || e.target.tagName === "TEXTAREA") return;
      const lbOpen = document.getElementById("lightbox").classList.contains("open");
      if (lbOpen) {
        if (e.key === "Escape") document.getElementById("lightbox").classList.remove("open");
        if (e.key === "ArrowLeft") { lbIdx = (lbIdx - 1 + lbImages.length) % lbImages.length; updateLightbox(); }
        if (e.key === "ArrowRight") { lbIdx = (lbIdx + 1) % lbImages.length; updateLightbox(); }
        return;
      }
      if (currentView === "practice" && practiceList.length) {
        if (e.key === "ArrowLeft" && practiceIdx > 0) { practiceIdx--; renderPractice(); }
        if (e.key === "ArrowRight" && practiceIdx < practiceList.length - 1) { practiceIdx++; renderPractice(); }
        const keyMap = { a: "A", b: "B", c: "C", d: "D", e: "E", f: "F", "1": "A", "2": "B", "3": "C", "4": "D", "5": "E", "6": "F" };
        const letter = keyMap[e.key.toLowerCase()];
        const q = practiceList[practiceIdx];
        if (!sessionAnswers[q.id]) {
          if (q.type === "mcq" && letter) {
            const btn = document.querySelector(`[data-opt="${letter}"]`);
            if (btn) btn.click();
          } else if (q.type === "multi") {
            if (letter) {
              const btn = document.querySelector(`[data-multi-opt="${letter}"]`);
              if (btn) btn.click();
            } else if (e.key === "Enter") {
              const sBtn = document.getElementById("btnSubmitMulti");
              if (sBtn && !sBtn.disabled) sBtn.click();
            }
          } else if (q.type === "tf") {
            if (e.key === "1" || e.key.toLowerCase() === "t") document.querySelector('[data-tf-opt="正确"]')?.click();
            if (e.key === "2" || e.key.toLowerCase() === "f") document.querySelector('[data-tf-opt="错误"]')?.click();
          }
        }
      } else if (currentView === "flashcard" && fcList.length) {
        if (e.code === "Space") { e.preventDefault(); document.getElementById("flashcardEl").classList.toggle("flipped"); }
        if (e.key === "ArrowLeft" && fcIdx > 0) { fcIdx--; renderFlashcard(); }
        if (e.key === "ArrowRight" && fcIdx < fcList.length - 1) { fcIdx++; renderFlashcard(); }
      }
    });
  }

  initMeta();
  initTheme();
  populateSelects();
  updateGlobalCounters();
  renderDashboard();
  bindEvents();
  updateBackButtons();
  try {
    window.history.replaceState({ view: "dashboard", activePart: "all", highlightChapterId: null }, "", "#dashboard");
  } catch (_) {}
})();
