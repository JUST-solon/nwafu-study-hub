# 西北农林科技大学 · 计算机专业核心课程复习站集合（NWAFU CS Study Hub）

> 将四门西北农林科技大学计算机相关专业核心课程的期末复习与交互式刷题网站整合到同一仓库中：**纯静态、零构建、开箱即用**，既支持一键开启 **GitHub Pages** 作为四合一门户访问，也支持各子目录独立部署至 **Netlify** 或本地双击直接离线学习。

![Courses](https://img.shields.io/badge/Courses-4%20%E9%97%A8%E6%A0%B8%E5%BF%83%E8%AF%BE%E7%A8%8B-2563eb?style=flat-square)
![Questions](https://img.shields.io/badge/Questions-485%20%E9%81%93%E7%B2%BE%E9%80%89%E8%80%83%E9%A2%98-16a34a?style=flat-square)
![OOAD Diagrams](https://img.shields.io/badge/OOAD%20Diagrams-101%20%E5%BC%A0%E5%B5%8C%E5%85%A5%E5%BC%8F%E8%AF%BE%E4%BB%B6%E5%8E%9F%E5%9B%BE-7c3aed?style=flat-square)
![Verilog Library](https://img.shields.io/badge/Verilog%20Library-16%20%E5%A5%97%E6%A0%87%E5%87%86%E6%A8%A1%E5%9D%97-ea580c?style=flat-square)
![Static](https://img.shields.io/badge/Tech-Pure%20HTML%20%2F%20CSS%20%2F%20JS-0f172a?style=flat-square)

---

## 一、四站点速览与在线访问

- **四合一统一导航门户（GitHub Pages 线上主站）**：https://just-solon.github.io/nwafu-study-hub/
- **GitHub 统一仓库**：https://github.com/JUST-solon/nwafu-study-hub
- **本地离线入口**：打开根目录 [`index.html`](./index.html) 即可进入四合一统一导航门户，或通过下方链接直接进入单科站点：

| 课程网站 | 目录路径 | 线上地址（GitHub Pages） | 核心内容规模 | 特色交互工具 |
| :--- | :--- | :--- | :--- | :--- |
| **1. 数值分析学习站** | [`./numerical/`](./numerical/) | https://just-solon.github.io/nwafu-study-hub/numerical/ | **8 章 · 68 条深度考点 · 194 道高频考题** | KaTeX 数学公式渲染、实习作业全收录、错题本/收藏/随机测验 |
| **2. OOAD 面向对象分析与设计** | [`./ooad/`](./ooad/) | https://just-solon.github.io/nwafu-study-hub/ooad/ | **18 章 · 116 条图文考点 · 101 张课件原图 · 160 道真题** | 图文嵌入式精讲（每图配「结合图解」拆解）、灯箱幻灯片、18 份原版 PDF |
| **3. 计算机硬件编程 / FPGA 与 Verilog** | [`./fpga/`](./fpga/) | https://just-solon.github.io/nwafu-study-hub/fpga/ | **16 大深度考点 · 16 套 Verilog 代码库 · 28 大题 + 25 速测** | 一键复制 Verilog-2001 标准代码与 Testbench、SVG 框图/波形、FSM 12 空填空、名词翻卡 |
| **4. 微机原理与接口技术** | [`./jiekou/`](./jiekou/) | https://just-solon.github.io/nwafu-study-hub/jiekou/ | **16 大深度考点 · 44 道大题与书面作业 + 34 道速测** | 8253 / 8255A / 8251A 实时控制字计算器、控制字互动填空、芯片初始化模板 |

> **总计**：4 门核心课程 · **58 个知识模块** · **485 道精选考题** · **101 张高清课件原图** · **16 套标准 Verilog 模块**。

---

## 二、各课程网站详细介绍

### 1. 数值分析学习站（`numerical/`）
面向《数值分析》期末复习与计算题强化，兼顾概念辨析、误差分析、迭代收敛判定与综合手算推导：
- **8 大章 68 条系统考点**：覆盖绪论与误差分析、插值法（Lagrange / Newton / Hermite / 样条）、函数逼近与最小二乘拟合、数值积分与微分（Newton-Cotes / 复化公式 / Romberg / Gauss 求积）、线性方程组直接法（Gauss 消元 / LU / Cholesky / 追赶法）、迭代法（Jacobi / Gauss-Seidel / SOR 及谱半径收敛判据）、非线性方程求根（二分 / 不动点 / Newton / 弦截法）、矩阵特征值与特征向量（幂法 / 反幂法）。
- **194 道分层题库**：完整收录第 1~6 章实习作业原题，并按相同题型与难度拓展全书 8 章高频考题——含 **73 道单选、11 道多选、23 道判断、50 道填空、20 道综合计算分析题**，全站支持 **KaTeX** 清晰排版数学公式。
- **高效刷题体验**：按章节/题型/未掌握筛选、随机 20 题测验、答题卡跳转、闪卡背题、错题本与本地 `localStorage` 进度自动保存。

### 2. 面向对象分析与设计学习站（`ooad/`）
针对《面向对象分析与设计（OOAD）》**“以图为主、看懂 UML 就能拿高分”**的特点打造，实现真正的**图文嵌入式精讲**：
- **18 章 116 条图文嵌入式知识点**：完整覆盖 OO 基础与三大机制、OOA 五层模型与需求建模（用例图、类图、顺序图、通信图、活动图、状态图、包图）、OOD 五大子系统（问题域、人机交互、控制驱动、数据管理、构件与部署）、SOLID / GRASP 设计原则、GoF 常用设计模式（简单工厂、工厂方法、抽象工厂、对象/类适配器、外观、策略、观察者）、设计质量评价与综合建模答题模板。
- **101 张张凡原版课件高清图解嵌入**：所有课件 UML 图与设计模式类图均直接嵌入对应知识点下方（覆盖 74 个核心图文知识点），桌面端单图采用**左图右讲**、多图采用**双栏对比**排版；每张图均配定制的 **「📌 结合图解」** 精讲，点击即可全屏灯箱放大并按 `← / →` 顺序浏览，同时提供 **18 份原版 PDF 课件**一键查阅。
- **160 道历年真题与拓展练习**：含 **95 道单选、19 道填空、30 道简答、13 道分析、3 道 UML 综合设计题**；刷题页面内置可展开的「对应课件图文精讲抽屉」，做题卡壳时无需跳页即可对照原图与考点。

### 3. 计算机硬件编程 / FPGA 与 Verilog 复习站（`fpga/`）
围绕《计算机硬件编程 / FPGA 与 Verilog》期末笔试与代码手写场景，将**考点精讲 + 标准代码库 + 互动填空 + 真题刷题**融为一体：
- **16 套标准 Verilog-2001 代码库（`verilog-codelib.js`）**：按组合逻辑、时序逻辑、综合外设、有限状态机四大类组织，涵盖 4×1 MUX、数值比较器、3-8 译码器、8-3 普通/优先编码器、7 段共阴极数码管、二进制/模 M 计数器、50MHz 双路定时脉冲、异步复位边沿检测、16 位 LED 流水灯（3 种实现）、PWM 呼吸灯、8 位数码管动态扫描、00.0~99.9 双架构秒表、1101 Mealy/Moore 序列检测器、双方案按键消抖；每个模块均附 **完整 RTL 代码、Testbench 仿真激励、矢量结构框图/时序波形图、考场手写避坑指南**，支持分类筛选、关键词检索与一键复制。
- **16 大深度考点精讲**：系统梳理 FPGA / CPLD / ASIC 架构对比、6 大开发流程、阻塞 `=` 与非阻塞 `<=` 黄金法则、防 Latch 与防多驱动规范、建立/保持时间与跨时钟域亚稳态处理、UART 异步串口通信及考场十大扣分雷区。
- **53 道真题与速测 + 多维互动练习**：包含 **28 道综合编程与简答大题**、**25 道高频易错速测单选**、按键消抖状态转移图 12 空互动填空、代码补全与术语翻卡记忆。

### 4. 微机原理与接口技术复习站（`jiekou/`）
针对《微机原理与接口技术》芯片多、寄存器与控制字易混淆的痛点，内置实时计算与互动强化工具：
- **16 大深度考点精讲**：全面覆盖 8086 BIU/EU 内部结构、标志寄存器 FR、存储器分段与奇偶分体机制、最小/最大模式与 T1~T4 总线时序、寻址方式与核心指令、ROM/RAM 存储器扩展、74LS138 地址译码、8255A（方式 0/1/2 及联络线详表）、8253（6 种工作方式波形与 GATE 对比）、8251A 与 RS-232C 串行通信、8086 中断系统与 8259A（ICW1~ICW4 / OCW1~OCW3 全解与四种中断向量设置法）、考场汇编改错 12 大陷阱及标准初始化模板。
- **芯片控制字实时互动计算器**：可交互选择工作模式与参数，实时生成并解析 **8253 计数初值与控制字**、**8255A 方式控制字**、**8251A 方式/命令字及波特率分频系数**。
- **78 道精选真题、书面作业与易错速测**：包含 **44 道重点真题、接口大题与6次书面作业（附原版硬件电路图）**、**34 道易错速测单选**与控制字互动填空，并支持刷题进度追踪。

---

## 三、全站统一设计特色

- **舒适护眼排版**：全站统一加大字距与行距，正文、代码块与知识点列表清晰疏朗，长时间考前复习不疲劳；支持一键切换浅色/深色模式。
- **明日方舟 1080P 原生无模糊视觉系统**：四个站点各自配备独立的 1080P 原生高清全屏壁纸组合（零 `backdrop-filter: blur` 模糊，保证原图锐度）、6 种 GPU 加速转场切镜特效、32 位透明背景 Q 版角色双态悬停互动与画廊图鉴，并可通过右下角悬浮控制栏自由切换壁纸、特效或进入纯粹阅读模式。
- **零依赖纯静态架构**：无需 Node.js 编译、无需数据库或后端服务器，所有资源均采用相对路径引用，学习记录（掌握状态、错题本、收藏夹、主题偏好）自动保存于浏览器本地 `localStorage`。

---

## 四、仓库目录结构

```text
nwafu-study-hub/
├── README.md                  # 本文件：四站统一总览与详细说明
├── index.html                 # 四合一统一入口门户页（支持本地直接打开 & GitHub Pages）
├── .gitignore
├── numerical/                 # 数值分析学习站（8章68考点 · 194题 · KaTeX）
│   ├── index.html
│   ├── data.js                # 题库与章节知识点数据
│   ├── app.js / styles.css
│   ├── ak-theme.js / ak-theme.css
│   ├── README.md
│   └── assets/                # 专属高清壁纸与 Q 版交互素材
├── ooad/                      # OOAD 面向对象分析与设计学习站（18章 · 101嵌入式图 · 160题）
│   ├── index.html
│   ├── data.js                # 图文嵌入式知识点、看图精讲、160道题与6套图集数据
│   ├── app.js / styles.css
│   ├── ak-theme.js / ak-theme.css
│   ├── README.md
│   └── assets/
│       ├── diagrams/          # 101 张张凡原版课件高清 WebP 图解
│       ├── slides/            # 18 份原版 PDF 课件
│       ├── exam_2021_2022/    # 2021-2022 历年原卷图片
│       ├── exam_2024_2025/    # 2024-2025 历年原卷图片
│       ├── nwafu_ans/         # 历年真题参考图解
│       └── ak/                # 专属高清壁纸与 Q 版交互素材
├── fpga/                      # 计算机硬件编程 / FPGA 与 Verilog 复习站
│   ├── index.html             # 16大考点 + 28大题 + 25速测 + FSM填空 + 名词翻卡
│   ├── verilog-codelib.js     # 16 套标准 Verilog-2001 代码库、Testbench 与波形框图
│   ├── ak-review.js / ak-review.css
│   ├── README.md
│   └── assets/
└── jiekou/                    # 微机原理与接口技术复习站
    ├── index.html             # 16大考点 + 44大题 + 34速测 + 8253/8255A/8251A计算器
    ├── ak-review.js / ak-review.css
    ├── README.md
    └── assets/
```

---

## 五、本地运行与部署指南

### 1. 本地离线预览
- **最简单方式**：克隆或下载仓库后，直接用浏览器打开根目录的 [`index.html`](./index.html)，点击任意课程卡片即可进入对应站点（也可直接打开 `numerical/index.html`、`ooad/index.html`、`fpga/index.html`、`jiekou/index.html`）。
- **本地静态服务器方式**（推荐，体验与线上完全一致）：
  ```bash
  # 方式 A：使用 Node.js
  npx serve .

  # 方式 B：使用 Python 3
  python -m http.server 8080
  ```
  浏览器访问 `http://localhost:8080` 即可打开四合一门户页。

### 2. 一键开启 GitHub Pages（整站托管）
1. 进入 GitHub 仓库的 **Settings → Pages**；
2. **Source** 选择 **Deploy from a branch**，分支选 `main`，目录选 `/ (root)`，点击 **Save**；
3. 等待约 1 分钟后即可通过 `https://<你的用户名>.github.io/<仓库名>/` 访问四合一门户，子站点分别位于 `/numerical/`、`/ooad/`、`/fpga/`、`/jiekou/`。

### 3. Netlify 单站或整站部署
- **整站部署**：将仓库导入 Netlify，Publish directory 留空或填 `.`；
- **单科独立部署**：将 Publish directory 分别设为 `numerical`、`ooad`、`fpga` 或 `jiekou` 即可。

---

## 六、常用快捷键与使用提示

- **刷题模式**：`←` / `→` 切换上一题与下一题；单选题支持键盘 `A / B / C / D` 或 `1 / 2 / 3 / 4` 快速作答。
- **闪卡模式**：`Space` 空格键翻转查看参考答案，`←` / `→` 切换卡片。
- **OOAD 图解灯箱**：点击任意嵌入式课件图放大查看，支持 `←` / `→` 顺序翻页并同步阅读下方「📌 结合图解」拆解，`Esc` 退出全屏。
- **右下角视觉控制台**：支持切换本站点专属 1080P 壁纸、切换 6 种转场特效、隐藏或恢复背景以专注纯文字阅读。

---

## 七、给大模型读的纯文本版（llms.txt）

刷题、看 UML 图、切壁纸仍然用上面的网页；如果想把复习站直接交给大模型当资料，用纯文本版——贴一个链接就能让它读原文，不用上传一堆资料：

- **总索引（推荐先给模型）**：<https://just-solon.github.io/nwafu-study-hub/llms.txt>
- **按需贴章节 URL**：`llms.txt` 列出全部 49 个 Markdown 文件。数值分析、OOAD 每章一个文件（同时包含本章考点和本章题目）；FPGA、微机原理按考点精讲 / 分题型题库 / 易错速测 / Verilog 代码库 / 互动填空答案拆分，单文件最大约 35 KB。
- **同一份内容**：由 `scripts/export-llm.mjs` 直接从各课程现有数据导出（`numerical/data.js`、`ooad/data.js`、`fpga/index.html` + `fpga/verilog-codelib.js`、`jiekou/index.html`），不另维护一套资料。
- **去噪**：不收录壁纸、Q 版角色、动画、脚本与内嵌 SVG 示意图；保留全部正文、表格、公式（LaTeX 源文）、代码、图注与配文。OOAD 的 101 张 UML 图与看图题以图片绝对地址 + 原站「看图要点 / 图解」呈现：纯文本模型读配文，视觉模型可按地址取图。
- **不包含**：交互式作答、控制字计算器、错题本进度（仍在网页端）。

### 重新生成

修改任何课程的数据后，在仓库根目录执行（Node.js 18+，零依赖）：

```shell
node scripts/export-llm.mjs
```

脚本会重写根目录 `llms.txt` 与整个 `llm/` 目录，请将生成结果与数据改动一起提交。仓库根目录已包含 `.nojekyll` 并开启 GitHub Pages，推送到 `main` 后会自动发布更新。
