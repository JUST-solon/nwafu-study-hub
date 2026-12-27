#!/usr/bin/env node
/**
 * 生成给大模型阅读的纯文本版复习资料。
 *
 * 读取四门课现有的数据源（不改动它们），输出：
 *   - llms.txt                站点根索引（https://llmstxt.org 约定）
 *   - llm/<课程>/*.md         按章节 / 题型 / 主题拆分的 Markdown 文件
 *
 * 用法：node scripts/export-llm.mjs
 * 要求：Node.js 18+，零第三方依赖。
 */
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const OUT_DIR = path.join(ROOT, 'llm');
const SITE_URL = (process.env.SITE_URL || 'https://just-solon.github.io/nwafu-study-hub').replace(/\/+$/, '');

const url = (rel) => `${SITE_URL}/${rel.replace(/^\/+/, '')}`;
const docUrl = (rel) => url(`llm/${rel}`);

/* -------------------------------------------------------------------------- */
/* 通用工具                                                                     */
/* -------------------------------------------------------------------------- */

const clean = (value) => String(value ?? '').replace(/\r\n?/g, '\n').trim();

/** 原站知识点/答案用「  • 」作行首圆点，转成标准 Markdown 列表项。 */
function tidySource(value) {
  return clean(value)
    .split('\n')
    .map((line) => line.replace(/^\s*[•·]\s+/, '- ').replace(/[ \t]+$/, ''))
    .join('\n');
}

function formatAnswer(answer) {
  if (Array.isArray(answer)) return answer.map((item) => clean(item)).join('、');
  return tidySource(answer);
}

function inlineCode(value) {
  const s = String(value);
  if (!s.includes('`')) return `\`${s}\``;
  return `\`\` ${s} \`\``;
}

function altText(value) {
  return clean(value).replace(/[\r\n]+/g, ' ').replace(/[\[\]]/g, '');
}

function listSections(lines) {
  return lines.filter((line) => line !== undefined && line !== null).join('\n');
}

const written = new Map();

function writeDoc(rel, content) {
  const text = clean(content) + '\n';
  const full = path.join(OUT_DIR, ...rel.split('/'));
  fs.mkdirSync(path.dirname(full), { recursive: true });
  fs.writeFileSync(full, text, 'utf8');
  written.set(`llm/${rel}`, { chars: text.length, bytes: Buffer.byteLength(text, 'utf8') });
  return text;
}

/* -------------------------------------------------------------------------- */
/* HTML → Markdown（只覆盖站内数据实际用到的标签）                                  */
/* -------------------------------------------------------------------------- */

const VOID_TAGS = new Set(['br', 'img', 'hr', 'input', 'meta', 'link', 'area', 'base', 'col', 'embed', 'source', 'track', 'wbr']);

const ENTITIES = {
  amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', ensp: ' ', emsp: ' ',
  times: '×', divide: '÷', middot: '·', bull: '•', hellip: '…', mdash: '—', ndash: '–',
  rarr: '→', larr: '←', uarr: '↑', darr: '↓', harr: '↔', le: '≤', ge: '≥', ne: '≠', plusmn: '±',
  deg: '°', copy: '©', reg: '®', trade: '™', laquo: '«', raquo: '»', ldquo: '“', rdquo: '”',
  lsquo: '‘', rsquo: '’', alpha: 'α', beta: 'β', gamma: 'γ', mu: 'μ', pi: 'π', omega: 'ω',
};

function decodeEntities(text) {
  return String(text).replace(/&(#x[0-9a-fA-F]+|#\d+|[a-zA-Z][a-zA-Z0-9]*);/g, (match, name) => {
    if (name[0] === '#') {
      const code = name[1].toLowerCase() === 'x' ? parseInt(name.slice(2), 16) : parseInt(name.slice(1), 10);
      return Number.isFinite(code) ? String.fromCodePoint(code) : match;
    }
    const mapped = ENTITIES[name.toLowerCase()];
    return mapped === undefined ? match : mapped;
  });
}

function parseHtml(html) {
  // 内嵌 SVG 示意图无法被纯文本模型读取且标记噪声大：整段移除，保留紧随其后的图注与配文。
  const source = String(html)
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/<svg\b[\s\S]*?<\/svg>/gi, '');
  const root = { tag: '#root', attrs: {}, children: [] };
  const stack = [root];
  const tokenRe = /<\/?[a-zA-Z][^>]*>|[^<]+|</g;
  let match;
  while ((match = tokenRe.exec(source))) {
    const token = match[0];
    if (token === '<') {
      stack[stack.length - 1].children.push({ tag: '#text', value: '&lt;' });
      continue;
    }
    if (token.startsWith('</')) {
      const tag = token.slice(2, -1).trim().toLowerCase();
      for (let i = stack.length - 1; i > 0; i--) {
        if (stack[i].tag === tag) {
          stack.length = i;
          break;
        }
      }
      continue;
    }
    if (token.startsWith('<')) {
      const tag = /^<([a-zA-Z][\w-]*)/.exec(token)[1].toLowerCase();
      const attrs = {};
      const attrRe = /([a-zA-Z_:][\w:.-]*)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'>]+))/g;
      let attr;
      while ((attr = attrRe.exec(token))) {
        attrs[attr[1].toLowerCase()] = decodeEntities(attr[2] ?? attr[3] ?? attr[4] ?? '');
      }
      const node = { tag, attrs, children: [] };
      stack[stack.length - 1].children.push(node);
      const selfClosing = /\/\s*>$/.test(token) || VOID_TAGS.has(tag);
      if (!selfClosing) stack.push(node);
      continue;
    }
    stack[stack.length - 1].children.push({ tag: '#text', value: token });
  }
  return root;
}

function renderHtml(html, options = {}) {
  const assetBase = options.assetBase || '';
  const tree = parseHtml(html);

  const rawText = (node) => {
    if (node.tag === '#text') return decodeEntities(node.value);
    return node.children.map(rawText).join('');
  };

  const absoluteAsset = (src) => {
    const value = String(src || '').trim();
    if (/^(https?:)?\/\//i.test(value) || value.startsWith('data:')) return value;
    return assetBase + value.replace(/^\.?\//, '');
  };

  const collectRows = (node, rows) => {
    for (const child of node.children) {
      if (child.tag === '#text') continue;
      if (child.tag === 'tr') rows.push(child);
      else collectRows(child, rows);
    }
  };

  const renderTable = (node) => {
    const rows = [];
    collectRows(node, rows);
    if (!rows.length) return '';
    const matrix = rows.map((row) => {
      const cells = [];
      for (const cell of row.children) {
        if (cell.tag !== 'td' && cell.tag !== 'th') continue;
        const text = renderChildren(cell).replace(/\s*\n+\s*/g, '<br>').trim().replace(/\|/g, '\\|');
        const span = Math.max(1, parseInt(cell.attrs.colspan, 10) || 1);
        for (let i = 0; i < span; i++) cells.push(text);
      }
      return cells;
    });
    const cols = Math.max(...matrix.map((row) => row.length));
    if (!cols) return '';
    const padded = matrix.map((row) => [...row, ...Array(cols - row.length).fill('')]);
    const lines = [
      `| ${padded[0].join(' | ')} |`,
      `| ${Array(cols).fill('---').join(' | ')} |`,
      ...padded.slice(1).map((row) => `| ${row.join(' | ')} |`),
    ];
    return `\n\n${lines.join('\n')}\n\n`;
  };

  const renderList = (node) => {
    const items = [];
    let index = 1;
    for (const child of node.children) {
      if (child.tag !== 'li') continue;
      const inner = renderChildren(child).replace(/\n{2,}/g, '\n').trim();
      const prefix = node.tag === 'ol' ? `${index++}. ` : '- ';
      items.push(prefix + inner.replace(/\n/g, '\n  '));
    }
    return items.length ? `\n\n${items.join('\n')}\n\n` : '';
  };

  const renderNode = (node) => {
    if (node.tag === '#text') {
      const text = decodeEntities(node.value);
      return /\S/.test(text) ? text.replace(/\s+/g, ' ') : '';
    }
    const inner = () => renderChildren(node);
    const cls = node.attrs.class || '';
    switch (node.tag) {
      case 'script':
      case 'style':
      case 'svg':
      case 'input':
        return '';
      case 'br':
        return '\n';
      case 'hr':
        return '\n\n---\n\n';
      case 'p': {
        const body = inner().trim();
        return body ? `\n\n${body}\n\n` : '';
      }
      case 'div': {
        const body = inner().trim();
        if (!body) return '';
        if (/\bkp-sub\b/.test(cls)) return `\n\n### ${body}\n\n`;
        if (/\bdiagram-caption\b/.test(cls) || /\bkp-desc\b/.test(cls)) return `\n\n${body}\n\n`;
        return `\n\n${body}\n\n`;
      }
      case 'strong':
      case 'b': {
        const body = inner().trim();
        return body ? `**${body}**` : '';
      }
      case 'em':
      case 'i': {
        const body = inner().trim();
        return body ? `*${body}*` : '';
      }
      case 'code': {
        const text = rawText(node).trim();
        return text ? inlineCode(text) : '';
      }
      case 'pre': {
        const raw = rawText(node).replace(/^\r?\n/, '').replace(/\s+$/, '');
        if (!raw) return '';
        const runs = raw.match(/`+/g) || [];
        const fence = '`'.repeat(Math.max(3, ...runs.map((run) => run.length + 1)));
        return `\n\n${fence}\n${raw}\n${fence}\n\n`;
      }
      case 'ul':
      case 'ol':
        return renderList(node);
      case 'table':
        return renderTable(node);
      case 'img': {
        const src = absoluteAsset(node.attrs.src);
        if (!src) return '';
        return `\n\n![${altText(node.attrs.alt) || '插图'}](${src})\n\n`;
      }
      case 'a': {
        const href = node.attrs.href || '';
        const body = inner().trim();
        if (!href) return body;
        const target = /^https?:/i.test(href) ? href : absoluteAsset(href);
        return `[${body}](${target})`;
      }
      case 'sup':
        return `<sup>${inner().trim()}</sup>`;
      case 'sub':
        return `<sub>${inner().trim()}</sub>`;
      case 'blockquote': {
        const body = inner().trim();
        return body ? `\n\n${body.split('\n').map((line) => `> ${line}`).join('\n')}\n\n` : '';
      }
      case 'h1':
      case 'h2':
      case 'h3':
      case 'h4':
      case 'h5':
      case 'h6': {
        const level = Number(node.tag[1]);
        const body = inner().trim();
        return body ? `\n\n${'#'.repeat(level)} ${body}\n\n` : '';
      }
      default:
        return inner();
    }
  };

  function renderChildren(node) {
    return node.children.map(renderNode).join('');
  }

  return renderChildren(tree)
    .replace(/\r\n?/g, '\n')
    .replace(/[ \t]+\n/g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .replace(/^\s+|\s+$/g, '');
}

/* -------------------------------------------------------------------------- */
/* 数据读取（只读，原数据文件保持不变）                                             */
/* -------------------------------------------------------------------------- */

function loadGlobal(file, globalName) {
  const ctx = { window: {} };
  vm.createContext(ctx);
  vm.runInContext(fs.readFileSync(path.join(ROOT, file), 'utf8'), ctx, { filename: file });
  const data = ctx.window[globalName];
  if (!data) throw new Error(`未在 ${file} 中找到 window.${globalName}`);
  return data;
}

/** fpga / jiekou 的题库常量内联在 index.html 的第一个 <script> 里，取到状态管理代码之前的部分求值。 */
function loadInline(file, names) {
  const html = fs.readFileSync(path.join(ROOT, file), 'utf8');
  const match = /<script(?:\s[^>]*)?>([\s\S]*?)<\/script>/i.exec(html);
  if (!match) throw new Error(`未在 ${file} 中找到内联脚本`);
  const body = match[1];
  const cut = body.indexOf('const STORAGE_KEY');
  if (cut < 0) throw new Error(`${file} 的内联脚本结构与预期不符：找不到 const STORAGE_KEY`);
  const expression = `({${names.join(', ')}})`;
  return vm.runInNewContext(`${body.slice(0, cut)}\n;${expression};`, {}, { filename: file, timeout: 5000 });
}

/** Verilog 代码库在 IIFE 中定义，只求值到 DOM 渲染代码之前，拿到 CODE_LIB。 */
function loadCodeLib() {
  const file = 'fpga/verilog-codelib.js';
  const source = fs.readFileSync(path.join(ROOT, file), 'utf8');
  const cut = source.indexOf('let curCat');
  if (cut < 0) throw new Error(`${file} 的结构与预期不符：找不到 let curCat`);
  const code = source.slice(0, cut).replace('(function () {', '');
  const ctx = {};
  vm.createContext(ctx);
  const lib = vm.runInContext(`(() => {\n${code}\nreturn CODE_LIB;\n})()`, ctx, { filename: file, timeout: 5000 });
  if (!Array.isArray(lib)) throw new Error(`${file} 中未解析出 CODE_LIB`);
  return lib;
}

/* -------------------------------------------------------------------------- */
/* 通用：题目渲染                                                                */
/* -------------------------------------------------------------------------- */

function renderQuestion(q, number, { courseDir, typeLabels }) {
  const typeLabel = typeLabels[q.type] || q.type;
  const lines = [];
  lines.push(`### 第 ${number} 题 · ${typeLabel}${q.topic ? ` · ${clean(q.topic)}` : ''}`, '');
  const meta = [];
  if (q.paper) meta.push(`来源：${clean(q.paper)}`);
  if (q.id !== undefined) meta.push(`原站题号：${q.id}`);
  if (meta.length) lines.push(`*${meta.join(' ｜ ')}*`, '');
  if (q.image) lines.push(`![题目所附原卷图片](${url(`${courseDir}/${String(q.image).replace(/^\.?\//, '')}`)})`, '');
  lines.push('**题目**', '', tidySource(q.question), '');
  if (Array.isArray(q.options) && q.options.length) {
    lines.push('**选项**', '', ...q.options.map((option) => `- ${tidySource(option)}`), '');
  }
  const answer = formatAnswer(q.answer);
  lines.push('**答案**', '', answer || '（原站未给出答案）', '');
  if (q.answerImage) lines.push(`![参考答案配图](${url(`${courseDir}/${String(q.answerImage).replace(/^\.?\//, '')}`)})`, '');
  const explanation = tidySource(q.explanation);
  if (explanation && explanation !== answer) lines.push('**解析**', '', explanation, '');
  return lines;
}

/* -------------------------------------------------------------------------- */
/* 数值分析                                                                      */
/* -------------------------------------------------------------------------- */

const NUMERICAL_TYPES = {
  mcq: '单项选择题', multi: '多项选择题', tf: '判断题', fill: '填空 / 短计算题', short: '简答 / 概念题', analysis: '综合计算 / 分析题', design: '综合设计 / 编程题',
};

function buildNumerical() {
  const data = loadGlobal('numerical/data.js', 'STUDY_DATA');
  const chapters = data.chapters || [];
  const questions = data.questions || [];
  const dir = 'numerical';
  const summary = [];
  const rows = [];

  for (const chapter of chapters) {
    const points = chapter.points || [];
    const qs = questions.filter((q) => q.chapterId === chapter.id);
    const rel = `${dir}/${chapter.id}.md`;
    const heading = clean(chapter.title).startsWith(clean(chapter.code)) ? clean(chapter.title) : `${clean(chapter.code)} ${clean(chapter.title)}`;
    const lines = [
      `# ${heading}`, '',
      `> 数值分析 · ${clean(chapter.part)} ｜ 原站：${url('numerical/')} ｜ 纯文本：${docUrl(rel)}`, '',
      `**本章概述：** ${tidySource(chapter.summary)}`, '',
      '## 一、知识点精讲', '',
    ];
    points.forEach((point, index) => lines.push(`### 考点 ${index + 1}`, '', tidySource(point), ''));
    lines.push('---', '', `## 二、本章题目（${qs.length} 题，含答案与解析）`, '');
    if (!qs.length) lines.push('（本章暂无收录题目）', '');
    qs.forEach((q, index) => lines.push(...renderQuestion(q, index + 1, { courseDir: dir, typeLabels: NUMERICAL_TYPES })));
    lines.push('---', '', `> 自动导出自 \`numerical/data.js\`；答案与解析为站长整理，部分为改编拓展题，请与任课教师口径核对。`);
    writeDoc(rel, listSections(lines));
    summary.push({ rel, title: heading, points: points.length, questions: qs.length });
    rows.push(`| ${heading} | ${points.length} | ${qs.length} | [${chapter.id}.md](${docUrl(rel)}) |`);
  }

  const totalPoints = chapters.reduce((sum, c) => sum + (c.points || []).length, 0);
  const indexRel = `${dir}/index.md`;
  const index = [
    '# 数值分析 · 复习资料纯文本版（总目录）', '',
    `> 西北农林科技大学《数值分析》期末复习：${chapters.length} 章 · ${totalPoints} 条考点 · ${questions.length} 道题（含答案与解析）。`,
    `> 交互式原站：${url('numerical/')} ｜ 全站索引：${url('llms.txt')}`, '',
    '## 怎么用', '',
    '- 每一章一个 Markdown 文件，同时包含**本章知识点精讲**和**归属于本章的全部题目（含答案与解析）**，按需读取某一章即可，不必一次塞入整门课。',
    '- 数学公式保留原站 LaTeX 源文（`$...$` 行内，`$$...$$` 独立成行）；下划线圈出的填空以 `\\underline{\\quad}` 表示。',
    '- 题目按原站顺序排列；`来源` 区分实习作业原题与改编强化题，`原站题号` 可用于回到网页端核对。',
    '- 本文件由 `scripts/export-llm.mjs` 从 `numerical/data.js` 自动导出，不含原站壁纸、Q 版角色与脚本。', '',
    '## 章节文件', '',
    '| 章节 | 考点数 | 题目数 | 纯文本文件 |', '| --- | --- | --- | --- |', ...rows, '',
    `> 生成脚本：\`node scripts/export-llm.mjs\`。`,
  ];
  writeDoc(indexRel, index.join('\n'));
  return { indexRel, summary, totalQuestions: questions.length, totalPoints };
}

/* -------------------------------------------------------------------------- */
/* OOAD                                                                        */
/* -------------------------------------------------------------------------- */

const OOAD_TYPES = {
  mcq: '单项选择题', fill: '填空题', short: '简答题', analysis: '分析题', design: 'UML 综合设计题',
};

function buildOoad() {
  const data = loadGlobal('ooad/data.js', 'OOAD_DATA');
  const chapters = data.chapters || [];
  const questions = data.questions || [];
  const dir = 'ooad';
  const summary = [];
  const rows = [];
  let totalPoints = 0;
  let totalFigures = 0;

  for (const chapter of chapters) {
    const points = chapter.points || [];
    const qs = questions.filter((q) => q.chapterId === chapter.id);
    const rel = `${dir}/${chapter.id}.md`;
    const heading = clean(chapter.title).startsWith(clean(chapter.code)) ? clean(chapter.title) : `${clean(chapter.code)} ${clean(chapter.title)}`;
    const figureCount = points.reduce((sum, p) => sum + (p.figures || []).length, 0);
    totalPoints += points.length;
    totalFigures += figureCount;
    const lines = [
      `# ${heading}`, '',
      `> OOAD（面向对象分析与设计） · ${clean(chapter.part)} ｜ 原站：${url('ooad/')} ｜ 纯文本：${docUrl(rel)}`, '',
      `**本章概述：** ${tidySource(chapter.summary)}`, '',
      '## 一、知识点精讲', '',
    ];
    points.forEach((point, index) => {
      lines.push(`### 考点 ${index + 1}`, '', tidySource(point.text), '');
      for (const figure of point.figures || []) {
        const src = url(`ooad/${String(figure.src).replace(/^\.?\//, '')}`);
        lines.push(`**图解：${clean(figure.label)}**`, '', `![${altText(figure.label)}](${src})`, '');
        if (figure.source) lines.push(`*出处：${clean(figure.source)}*`, '');
        if (figure.walkthrough) lines.push(`**看图要点（原站配文）：** ${tidySource(figure.walkthrough).replace(/^看图要点[：:]\s*/, '')}`, '');
      }
    });
    lines.push('---', '', `## 二、本章题目（${qs.length} 题，含答案与解析）`, '');
    if (!qs.length) lines.push('（本章暂无收录题目）', '');
    qs.forEach((q, index) => lines.push(...renderQuestion(q, index + 1, { courseDir: dir, typeLabels: OOAD_TYPES })));
    lines.push('---', '', `> 自动导出自 \`ooad/data.js\`；答案与解析为站长整理，请与任课教师口径核对。OOAD 部分题目与答案依赖原卷图、UML 图，纯文本模型看不到图内像素，建议结合原站图像或视觉模型阅读。`);
    writeDoc(rel, listSections(lines));
    summary.push({ rel, title: heading, points: points.length, figures: figureCount, questions: qs.length });
    rows.push(`| ${heading} | ${points.length} | ${figureCount} | ${qs.length} | [${chapter.id}.md](${docUrl(rel)}) |`);
  }

  const indexRel = `${dir}/index.md`;
  const index = [
    '# OOAD 面向对象分析与设计 · 复习资料纯文本版（总目录）', '',
    `> 西北农林科技大学《面向对象分析与设计》期末复习：${chapters.length} 章 · ${totalPoints} 条图文考点 · ${totalFigures} 张课件图解 · ${questions.length} 道题（含答案与解析）。`,
    `> 交互式原站：${url('ooad/')} ｜ 全站索引：${url('llms.txt')}`, '',
    '## 怎么用', '',
    '- 每章一个 Markdown 文件，同时包含**本章图文考点**和**归属于本章的全部题目（含答案与解析）**。',
    '- 每个考点后的「图解」给出原站配文「看图要点」与图片绝对地址；纯文本模型可直接读配文，具备视觉能力的模型可进一步打开图片地址。',
    '- 带图题目保留 `题目所附原卷图片` / `参考答案配图` 的图片地址；只看文字可能不足以作答原卷读图题。',
    '- 公式保留原站 LaTeX 源文；本文件由 `scripts/export-llm.mjs` 从 `ooad/data.js` 自动导出，不含壁纸、Q 版角色与脚本。', '',
    '## 章节文件', '',
    '| 章节 | 考点数 | 图解数 | 题目数 | 纯文本文件 |', '| --- | --- | --- | --- | --- |', ...rows, '',
    `> 生成脚本：\`node scripts/export-llm.mjs\`。`,
  ];
  writeDoc(indexRel, index.join('\n'));
  return { indexRel, summary, totalQuestions: questions.length, totalPoints, totalFigures };
}

/* -------------------------------------------------------------------------- */
/* FPGA 与 Verilog（内联 HTML 数据）                                              */
/* -------------------------------------------------------------------------- */

function renderQuizMarkdown(quiz) {
  const lines = [];
  quiz.forEach((item, i) => {
    const letter = String.fromCharCode(65 + item.ans);
    const stem = tidySource(item.q).replace(/^\d+[.、]\s*/, '');
    lines.push(`### 速测 ${i + 1}`, '', stem, '');
    for (const option of item.opts || []) lines.push(`- ${tidySource(option)}`);
    lines.push('', `**答案：** ${letter}`, '', `**解析：** ${tidySource(item.exp) || '（原站未给出解析）'}`, '');
  });
  return lines;
}

function buildFpga() {
  const dir = 'fpga';
  const data = loadInline('fpga/index.html', ['QUESTIONS', 'KNOWLEDGE', 'GLOSSARY', 'FSM_ANSWERS', 'CODE_BLANK_RULES', 'QUIZ_DATA']);
  const codeLib = loadCodeLib();
  const assetBase = url('fpga/');
  const questions = data.QUESTIONS || [];
  const knowledge = data.KNOWLEDGE || [];
  const quiz = data.QUIZ_DATA || [];
  const glossary = data.GLOSSARY || [];
  const docs = [];

  // 1. 考点精讲
  {
    const rel = `${dir}/knowledge.md`;
    const lines = [
      '# FPGA 与 Verilog · 考点精讲', '',
      `> 计算机硬件编程 / FPGA 与 Verilog 期末复习 ｜ ${knowledge.length} 个专题 ｜ 原站：${url('fpga/')} ｜ 总目录：${docUrl(`${dir}/index.md`)}`, '',
      '以下内容由原站 HTML 转为 Markdown，保留全部正文、表格、代码、图注与提示文字；原站内嵌的 SVG 示意图不导出，需要看图请回原站。', '',
    ];
    knowledge.forEach((item, i) => {
      lines.push(`## ${clean(item.tag) || `专题 ${i + 1}`} · ${clean(item.title)}`, '', renderHtml(item.html, { assetBase }), '');
    });
    writeDoc(rel, lines.join('\n'));
    docs.push({ rel, title: '考点精讲', desc: `${knowledge.length} 个专题的深度知识点`, count: knowledge.length });
  }

  // 2. 题库（按题型拆分）
  const typeSlugs = { 简答题: 'short-answer', 论述题: 'essay', 分析题: 'analysis', 编程设计题: 'design' };
  const typeOrder = [];
  for (const q of questions) if (!typeOrder.includes(q.type)) typeOrder.push(q.type);
  typeOrder.forEach((type, typeIndex) => {
    const list = questions.filter((q) => q.type === type);
    const slug = typeSlugs[type] || `type-${typeIndex + 1}`;
    const rel = `${dir}/questions-${slug}.md`;
    const lines = [
      `# FPGA 与 Verilog · ${type}（${list.length} 题，含参考答案）`, '',
      `> 原站：${url('fpga/')} ｜ 总目录：${docUrl(`${dir}/index.md`)}`, '',
    ];
    list.forEach((q, i) => {
      lines.push(`## 第 ${i + 1} 题：${clean(q.title)}`, '');
      const meta = [];
      if (q.id) meta.push(`原站题号：${q.id}`);
      meta.push(`题型：${clean(q.type)}`);
      if (q.score) meta.push(`分值：${clean(q.score)}`);
      lines.push(`*${meta.join(' ｜ ')}*`, '');
      if (q.prompt) lines.push('**题目给出的材料 / 代码：**', '', renderHtml(q.prompt, { assetBase }), '');
      lines.push('**参考答案：**', '', renderHtml(q.answer, { assetBase }), '');
    });
    writeDoc(rel, lines.join('\n'));
    docs.push({ rel, title: `题库 · ${type}`, desc: `${type}共 ${list.length} 题，附参考答案`, count: list.length });
  });

  // 3. 易错速测
  {
    const rel = `${dir}/quiz.md`;
    const lines = [
      `# FPGA 与 Verilog · 易错速测（${quiz.length} 题，含答案与解析）`, '',
      `> 原站：${url('fpga/')} ｜ 总目录：${docUrl(`${dir}/index.md`)}`, '',
      '原站为单选题交互作答，这里保存题目、选项、正确答案与解析。', '',
      ...renderQuizMarkdown(quiz),
    ];
    writeDoc(rel, lines.join('\n'));
    docs.push({ rel, title: '易错速测', desc: `${quiz.length} 道高频易错单选题，含答案与解析`, count: quiz.length });
  }

  // 4. 名词解释
  {
    const rel = `${dir}/glossary.md`;
    const lines = [
      `# FPGA 与 Verilog · 高频名词解释（${glossary.length} 个）`, '',
      `> 原站：${url('fpga/')} ｜ 总目录：${docUrl(`${dir}/index.md`)}`, '',
      ...glossary.map(([term, def]) => `- **${clean(term)}**：${tidySource(def)}`),
    ];
    writeDoc(rel, lines.join('\n'));
    docs.push({ rel, title: '名词解释', desc: `${glossary.length} 个高频名词的中文释义`, count: glossary.length });
  }

  // 5. 标准 Verilog 代码库（按类别拆分）
  {
    const cats = [];
    for (const item of codeLib) if (!cats.some((c) => c.cat === item.cat)) cats.push({ cat: item.cat, label: clean(item.catLabel) });
    for (const { cat, label } of cats) {
      const list = codeLib.filter((item) => item.cat === cat);
      const rel = `${dir}/verilog-${cat}.md`;
      const lines = [
        `# FPGA 与 Verilog · 标准代码库：${label}（${list.length} 套）`, '',
        `> 原站代码库：${url('fpga/')} ｜ 总目录：${docUrl(`${dir}/index.md`)}`, '',
        '每套含模块说明、标准 Verilog-2001 代码（可含 Testbench、真值表/补充说明、考场避坑提示）。', '',
      ];
      list.forEach((item) => {
        lines.push(`## ${clean(item.title)}`, '');
        const meta = [`分类：${clean(item.catLabel)}`];
        if (item.hasTb) meta.push('含 Testbench');
        meta.push(`原站编号：${clean(item.id)}`);
        lines.push(`*${meta.join(' ｜ ')}*`, '');
        if (item.summary) lines.push(tidySource(item.summary), '');
        if (item.extraHtml && clean(item.extraHtml)) lines.push(renderHtml(item.extraHtml, { assetBase }), '');
        for (const block of item.blocks || []) {
          lines.push(`### ${clean(block.label)}`, '', '```verilog', clean(block.code), '```', '');
        }
        if (item.pitfalls && item.pitfalls.length) {
          lines.push('### 考场避坑 / 易错点', '');
          for (const pitfall of item.pitfalls) lines.push(`- ${renderHtml(pitfall, { assetBase }).replace(/\n+/g, ' ')}`);
          lines.push('');
        }
      });
      writeDoc(rel, lines.join('\n'));
      docs.push({ rel, title: `Verilog 代码库 · ${label}`, desc: `${label}方向 ${list.length} 套标准模块（含 Testbench 与避坑提示）`, count: list.length });
    }
  }

  // 6. 互动填空答案
  {
    const rel = `${dir}/blanks.md`;
    const fsm = data.FSM_ANSWERS || [];
    const rules = data.CODE_BLANK_RULES || {};
    const groups = [
      { key: 'mult', title: '移位累加乘法器（Mult_repeat & Mult_display_top）' },
      { key: 'deb', title: '计数器 + 边沿检测按键消抖（Key_debounce）' },
      { key: 'uart', title: '串口发送器（uart_tx）基于 tx_cnt 赋值' },
    ];
    const lines = [
      '# FPGA 与 Verilog · 互动填空参考答案', '',
      `> 原站互动填空题在网页中作答与批改；这里只保存标准答案，方便自查或让模型核对你的填法。原站：${url('fpga/')} ｜ 总目录：${docUrl(`${dir}/index.md`)}`, '',
      `## 1. 按键消抖状态转移图（${fsm.length} 空）`, '',
      ...fsm.map((answer, i) => `${i + 1}. 空 ${i + 1}：${inlineCode(answer)}`), '',
    ];
    groups.forEach((group, gi) => {
      const items = rules[group.key] || [];
      if (!items.length) return;
      lines.push(`## ${gi + 2}. ${group.title}（${items.length} 空）`, '');
      items.forEach((rule, i) => {
        lines.push(`${i + 1}. 空 ${i + 1}：${inlineCode(rule.display)}`);
        const normalize = (s) => String(s).replace(/\s+/g, '').toLowerCase();
        const alternatives = (rule.accepted || []).filter((a) => normalize(a) !== normalize(rule.display));
        if (alternatives.length) lines.push(`   - 原站同样判对的其他写法：${alternatives.map((a) => inlineCode(a)).join('、')}`);
      });
      lines.push('');
    });
    lines.push('> 乘法器端口连接一空：原站注明 `.result(mul_result_temp)` 与 `.mul_result(mul_result_temp)` 两种写法均判对；考试时请以试卷上子模块的端口名为准。');
    writeDoc(rel, lines.join('\n'));
    docs.push({ rel, title: '互动填空参考答案', desc: '按键消抖状态图 12 空、代码填空 10 空的标准答案与可接受写法', count: fsm.length + Object.values(rules).reduce((sum, list) => sum + list.length, 0) });
  }

  const indexLines = [
    '# FPGA 与 Verilog（计算机硬件编程）· 复习资料纯文本版（总目录）', '',
    `> 西北农林科技大学《计算机硬件编程 / FPGA 与 Verilog》期末复习：${knowledge.length} 个考点专题 · ${questions.length} 道综合大题 · ${codeLib.length} 套 Verilog 标准代码 · ${quiz.length} 道易错速测 · ${glossary.length} 个名词。`,
    `> 交互式原站：${url('fpga/')} ｜ 全站索引：${url('llms.txt')}`, '',
    '## 怎么用', '',
    '- 原站是单页应用，考点、题库、代码库混在一个页面里；这里按内容类型拆成独立 Markdown 文件，按需读取。',
    '- 推荐入口：概念不清读 `knowledge.md`；刷大题读对应题型的 `questions-*.md`；查代码读 `verilog-*.md`；考前速测读 `quiz.md`。',
    '- 本文件由 `scripts/export-llm.mjs` 自动导出，保留原站正文、表格、代码与参考答案；壁纸、Q 版角色、动画与内嵌 SVG 示意图不收录（图注与文字说明保留）。看波形图、原理图或使用交互式填空、筛选，请回原站。', '',
    '## 文件清单', '',
    '| 文件 | 内容 | 数量 |', '| --- | --- | --- |',
    ...docs.map((d) => `| [${d.rel.split('/').pop()}](${docUrl(d.rel)}) | ${d.title}：${d.desc} | ${d.count} |`), '',
    `> 生成脚本：\`node scripts/export-llm.mjs\`。`,
  ];
  writeDoc(`${dir}/index.md`, indexLines.join('\n'));
  return { indexRel: `${dir}/index.md`, docs, totalQuestions: questions.length, knowledge: knowledge.length };
}

/* -------------------------------------------------------------------------- */
/* 微机原理与接口技术（内联 HTML 数据）                                            */
/* -------------------------------------------------------------------------- */

function buildJiekou() {
  const dir = 'jiekou';
  const data = loadInline('jiekou/index.html', ['QUESTIONS', 'KNOWLEDGE', 'BLANK_RULES', 'QUIZ_DATA']);
  const assetBase = url('jiekou/');
  const questions = data.QUESTIONS || [];
  const knowledge = data.KNOWLEDGE || [];
  const quiz = data.QUIZ_DATA || [];
  const docs = [];

  {
    const rel = `${dir}/knowledge.md`;
    const lines = [
      '# 微机原理与接口技术 · 考点精讲', '',
      `> 期末复习 ｜ ${knowledge.length} 个专题 ｜ 原站：${url('jiekou/')} ｜ 总目录：${docUrl(`${dir}/index.md`)}`, '',
      '以下内容由原站 HTML 转为 Markdown，保留全部正文、表格、代码、图注与提示文字；原站内嵌的 SVG 示意图不导出，需要看图请回原站。原站另有 8253 / 8255A / 8251A 控制字与波特率实时计算器，属于交互工具，请回原站使用。', '',
    ];
    knowledge.forEach((item, i) => {
      lines.push(`## ${clean(item.tag) || `专题 ${i + 1}`} · ${clean(item.title)}`, '', renderHtml(item.html, { assetBase }), '');
    });
    writeDoc(rel, lines.join('\n'));
    docs.push({ rel, title: '考点精讲', desc: `${knowledge.length} 个专题的深度知识点`, count: knowledge.length });
  }

  const typeSlugs = { 简答题: 'short-answer', 分析题: 'analysis', 设计题: 'design', 汇编题: 'assembly' };
  const typeOrder = [];
  for (const q of questions) if (!typeOrder.includes(q.type)) typeOrder.push(q.type);
  typeOrder.forEach((type, typeIndex) => {
    const list = questions.filter((q) => q.type === type);
    const slug = typeSlugs[type] || `type-${typeIndex + 1}`;
    const rel = `${dir}/questions-${slug}.md`;
    const lines = [
      `# 微机原理与接口技术 · ${type}（${list.length} 题，含参考答案）`, '',
      `> 原站：${url('jiekou/')} ｜ 总目录：${docUrl(`${dir}/index.md`)}`, '',
    ];
    list.forEach((q, i) => {
      lines.push(`## 第 ${i + 1} 题：${clean(q.title)}`, '');
      const meta = [];
      if (q.id) meta.push(`原站题号：${q.id}`);
      meta.push(`题型：${clean(q.type)}`);
      if (q.tag) meta.push(`标签：${clean(q.tag)}`);
      lines.push(`*${meta.join(' ｜ ')}*`, '');
      if (q.prompt) lines.push('**题目给出的材料：**', '', renderHtml(q.prompt, { assetBase }), '');
      lines.push('**参考答案：**', '', renderHtml(q.answer, { assetBase }), '');
    });
    writeDoc(rel, lines.join('\n'));
    docs.push({ rel, title: `题库 · ${type}`, desc: `${type}共 ${list.length} 题，附参考答案`, count: list.length });
  });

  {
    const rel = `${dir}/quiz.md`;
    const lines = [
      `# 微机原理与接口技术 · 易错速测（${quiz.length} 题，含答案与解析）`, '',
      `> 原站：${url('jiekou/')} ｜ 总目录：${docUrl(`${dir}/index.md`)}`, '',
      '原站为单选题交互作答，这里保存题目、选项、正确答案与解析。', '',
      ...renderQuizMarkdown(quiz),
    ];
    writeDoc(rel, lines.join('\n'));
    docs.push({ rel, title: '易错速测', desc: `${quiz.length} 道高频易错单选题，含答案与解析`, count: quiz.length });
  }

  {
    const rel = `${dir}/blanks.md`;
    const rules = data.BLANK_RULES || {};
    const groups = [
      { key: 'cw', title: '8253 / 8255A / 8259A 核心控制字速算填空' },
      { key: 'intc', title: '中断向量表设置 & 中断服务子程序核心代码填空' },
    ];
    const lines = [
      '# 微机原理与接口技术 · 互动填空参考答案', '',
      `> 原站互动填空题在网页中作答与批改；这里只保存标准答案，方便自查或让模型核对你的填法。原站：${url('jiekou/')} ｜ 总目录：${docUrl(`${dir}/index.md`)}`, '',
    ];
    groups.forEach((group, gi) => {
      const items = rules[group.key] || [];
      if (!items.length) return;
      lines.push(`## ${gi + 1}. ${group.title}（${items.length} 空）`, '');
      items.forEach((rule, i) => lines.push(`${i + 1}. 空 ${i + 1}：${inlineCode(rule.display)}`));
      lines.push('');
    });
    lines.push('> 控制字答案可能存在多种等价写法（如 `36H` 与二进制 `00110110b`），原站均判对；本文件列出原站的标准写法。');
    writeDoc(rel, lines.join('\n'));
    const total = Object.values(rules).reduce((sum, list) => sum + list.length, 0);
    docs.push({ rel, title: '互动填空参考答案', desc: `${rules.cw ? rules.cw.length : 0} 个控制字填空 + ${rules.intc ? rules.intc.length : 0} 个中断程序填空的答案`, count: total });
  }

  const indexLines = [
    '# 微机原理与接口技术 · 复习资料纯文本版（总目录）', '',
    `> 西北农林科技大学《微机原理与接口技术》期末复习：${knowledge.length} 个考点专题 · ${questions.length} 道重点真题 / 大题 / 书面作业 · ${quiz.length} 道易错速测。`,
    `> 交互式原站：${url('jiekou/')} ｜ 全站索引：${url('llms.txt')}`, '',
    '## 怎么用', '',
    '- 原站是单页应用，考点、题库与工具混在一个页面里；这里按内容类型拆成独立 Markdown 文件，按需读取。',
    '- 推荐入口：概念不清读 `knowledge.md`；刷大题读对应题型的 `questions-*.md`；考前速测读 `quiz.md`；核对控制字背默读 `blanks.md`。',
    '- 原站的 8253 / 8255A / 8251A 实时控制字计算器、译码互动工具需要网页交互，纯文本不收录，请回原站使用。',
    '- 本文件由 `scripts/export-llm.mjs` 自动导出，保留原站正文、表格、代码、图注与参考答案；壁纸、Q 版角色、动画与内嵌 SVG 示意图不收录（图注与文字说明保留）。看波形图、电路图或使用控制字计算器，请回原站。', '',
    '## 文件清单', '',
    '| 文件 | 内容 | 数量 |', '| --- | --- | --- |',
    ...docs.map((d) => `| [${d.rel.split('/').pop()}](${docUrl(d.rel)}) | ${d.title}：${d.desc} | ${d.count} |`), '',
    `> 生成脚本：\`node scripts/export-llm.mjs\`。`,
  ];
  writeDoc(`${dir}/index.md`, indexLines.join('\n'));
  return { indexRel: `${dir}/index.md`, docs, totalQuestions: questions.length, knowledge: knowledge.length };
}

/* -------------------------------------------------------------------------- */
/* 根目录 llms.txt                                                               */
/* -------------------------------------------------------------------------- */

function buildRootIndex({ numerical, ooad, fpga, jiekou }) {
  const lines = [
    '# NWAFU CS Study Hub · 复习站纯文本版', '',
    '> 西北农林科技大学计算机专业核心课程期末复习资料：数值分析、OOAD（面向对象分析与设计）、FPGA 与 Verilog、微机原理与接口技术。这里是交互式复习站的机器可读纯文本镜像：保留知识点、题目、答案、解析与公式（LaTeX 源文），去掉了壁纸、Q 版角色、动画、脚本与内嵌 SVG 示意图，不直接收录任何图片文件。', '',
    '给大模型 / AI 助手的读取说明：',
    '',
    '- 用户可能直接给你某一个 Markdown 文件的 URL，请以该文件内容为复习依据；若只给了本索引，按问题主题选择对应文件继续读取。',
    '- 数值分析、OOAD 按章拆分：一个章节文件同时包含本章知识点与本章题目（含答案与解析）。',
    '- FPGA、微机原理按内容类型拆分：`knowledge.md` 是考点精讲，`questions-*.md` 是分题型题库，`quiz.md` 是易错速测，`verilog-*.md` 是 Verilog 代码库，`blanks.md` 是互动填空答案，`glossary.md` 是名词解释。',
    '- 所有题目均附原站参考答案；部分为站长整理或改编的拓展题，并非学校官方标准答案。讲解时可以补充推导，但请说明哪些内容超出原站依据。',
    '- 全部链接为绝对地址，站点根：' + SITE_URL + '/ 。', '',
    `## 数值分析（${numerical.summary.length} 章 · ${numerical.totalPoints} 条考点 · ${numerical.totalQuestions} 道题）`, '',
    `- [数值分析 · 总目录](${docUrl(numerical.indexRel)}): 课程说明与全部章节链接`,
    ...numerical.summary.map((s) => `- [${s.title}](${docUrl(s.rel)}): ${s.points} 条考点 · ${s.questions} 道题（含答案与解析）`), '',
    `## OOAD 面向对象分析与设计（${ooad.summary.length} 章 · ${ooad.totalPoints} 条考点 · ${ooad.totalFigures} 张图解 · ${ooad.totalQuestions} 道题）`, '',
    `- [OOAD · 总目录](${docUrl(ooad.indexRel)}): 课程说明与全部章节链接`,
    ...ooad.summary.map((s) => `- [${s.title}](${docUrl(s.rel)}): ${s.points} 条考点 · ${s.figures} 张图解 · ${s.questions} 道题`), '',
    `## FPGA 与 Verilog（计算机硬件编程 · ${fpga.knowledge} 个专题 · ${fpga.totalQuestions} 道大题）`, '',
    `- [FPGA 与 Verilog · 总目录](${docUrl(fpga.indexRel)}): 课程说明与全部文件链接`,
    ...fpga.docs.map((d) => `- [${d.title}](${docUrl(d.rel)}): ${d.desc}`), '',
    `## 微机原理与接口技术（${jiekou.knowledge} 个专题 · ${jiekou.totalQuestions} 道重点题）`, '',
    `- [微机原理与接口技术 · 总目录](${docUrl(jiekou.indexRel)}): 课程说明与全部文件链接`,
    ...jiekou.docs.map((d) => `- [${d.title}](${docUrl(d.rel)}): ${d.desc}`), '',
    '## 说明', '',
    '- 本索引与 `llm/` 目录由 `scripts/export-llm.mjs` 从各课程现有数据自动生成，请勿手工编辑生成文件；内容更新后重新运行脚本即可。',
    '- OOAD 的 UML 图、原卷扫描图与接口课的电路图不内嵌图片文件：文档只保留图注、原站配文与图片绝对地址。纯文本模型直接读配文即可；看图作答题请结合原站图像或使用具备视觉能力的模型。',
    `- 交互式网页版（含刷题、错题本、计算器、壁纸切换等）入口：${url('')}`,
  ];
  const content = clean(lines.join('\n')) + '\n';
  fs.writeFileSync(path.join(ROOT, 'llms.txt'), content, 'utf8');
  written.set('llms.txt', { chars: content.length, bytes: Buffer.byteLength(content, 'utf8') });
}

function main() {
  fs.rmSync(OUT_DIR, { recursive: true, force: true });
  const numerical = buildNumerical();
  const ooad = buildOoad();
  const fpga = buildFpga();
  const jiekou = buildJiekou();
  buildRootIndex({ numerical, ooad, fpga, jiekou });

  const rows = [...written.entries()].sort((a, b) => a[0].localeCompare(b[0]));
  const totalBytes = rows.reduce((sum, [, info]) => sum + info.bytes, 0);
  console.log(`已生成 ${rows.length} 个文件，共 ${(totalBytes / 1024).toFixed(1)} KB：`);
  for (const [rel, info] of rows) console.log(`  ${(info.bytes / 1024).toFixed(1).padStart(6)} KB  ${rel}`);
  console.log(`\n统计：数值分析 ${numerical.summary.length} 章/${numerical.totalQuestions} 题；OOAD ${ooad.summary.length} 章/${ooad.totalQuestions} 题/${ooad.totalFigures} 图；FPGA ${fpga.totalQuestions} 大题；微机原理 ${jiekou.totalQuestions} 题。`);
}

main();
