/* ==========================================================================
   FPGA Review Site — Complete Verilog-2001 Classic Hardware Code Library
   16 Classic Circuits (Combinational, Sequential, Peripherals, FSM & Debounce)
   Includes Testbenches, Crisp Vector SVG Diagrams, Copy Buttons & Bug-Fix Notes
   ========================================================================== */
(function () {
  const SVG_MUX41 = `
    <svg viewBox="0 0 460 220" width="430" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="4选1多路选择器原理框图">
      <defs>
        <marker id="arrMux" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path d="M 0 1 L 10 5 L 0 9 z" fill="#1e293b"/>
        </marker>
      </defs>
      <rect x="165" y="24" width="120" height="128" rx="8" fill="#eff6ff" stroke="#1d4ed8" stroke-width="2.5"/>
      <text x="225" y="76" text-anchor="middle" font-size="20" font-weight="800" fill="#1e3a8a">4 × 1</text>
      <text x="225" y="106" text-anchor="middle" font-size="18" font-weight="800" fill="#1d4ed8">MUX</text>
      <text x="225" y="132" text-anchor="middle" font-size="11.5" fill="#475569">组合逻辑</text>
      <!-- Left Inputs -->
      <line x1="78" y1="45" x2="162" y2="45" stroke="#1e293b" stroke-width="2" marker-end="url(#arrMux)"/>
      <text x="68" y="50" text-anchor="end" font-size="14" font-family="Consolas,monospace" font-weight="700" fill="#0f172a">in0</text>
      <line x1="78" y1="74" x2="162" y2="74" stroke="#1e293b" stroke-width="2" marker-end="url(#arrMux)"/>
      <text x="68" y="79" text-anchor="end" font-size="14" font-family="Consolas,monospace" font-weight="700" fill="#0f172a">in1</text>
      <line x1="78" y1="103" x2="162" y2="103" stroke="#1e293b" stroke-width="2" marker-end="url(#arrMux)"/>
      <text x="68" y="108" text-anchor="end" font-size="14" font-family="Consolas,monospace" font-weight="700" fill="#0f172a">in2</text>
      <line x1="78" y1="132" x2="162" y2="132" stroke="#1e293b" stroke-width="2" marker-end="url(#arrMux)"/>
      <text x="68" y="137" text-anchor="end" font-size="14" font-family="Consolas,monospace" font-weight="700" fill="#0f172a">in3</text>
      <!-- Output -->
      <line x1="285" y1="88" x2="375" y2="88" stroke="#1e293b" stroke-width="2.2" marker-end="url(#arrMux)"/>
      <text x="385" y="93" text-anchor="start" font-size="15" font-family="Consolas,monospace" font-weight="700" fill="#b91c1c">out</text>
      <!-- Select lines -->
      <line x1="202" y1="196" x2="202" y2="155" stroke="#1e293b" stroke-width="2" marker-end="url(#arrMux)"/>
      <text x="202" y="213" text-anchor="middle" font-size="13.5" font-family="Consolas,monospace" font-weight="700" fill="#0f766e">s[1]</text>
      <line x1="248" y1="196" x2="248" y2="155" stroke="#1e293b" stroke-width="2" marker-end="url(#arrMux)"/>
      <text x="248" y="213" text-anchor="middle" font-size="13.5" font-family="Consolas,monospace" font-weight="700" fill="#0f766e">s[0]</text>
    </svg>
    <div class="diagram-caption">4×1 多路选择器端口框图：2 位选择端 s[1:0] 从 4 路输入 in0~in3 中选通 1 路输出至 out</div>
  `;

  const SVG_PWM_WAVE = (() => {
    const startX = 92;
    const step = 12;
    const totalClks = 46;
    let clkPath = `M ${startX} 38`;
    for (let i = 0; i < totalClks; i++) {
      const x0 = startX + i * step;
      clkPath += ` L ${x0} 20 L ${x0 + step / 2} 20 L ${x0 + step / 2} 38 L ${x0 + step} 38`;
    }
    const duties = [1, 2, 3, 4, 5, 4, 3, 2, 1];
    const periodClks = 5;
    let ledPath = `M ${startX} 138 L ${startX + step} 138`;
    let dividers = "";
    let labels = "";
    const pStart0 = startX + step;
    for (let p = 0; p < duties.length; p++) {
      const px = pStart0 + p * periodClks * step;
      const pw = periodClks * step;
      const hw = duties[p] * step - (duties[p] === 5 ? 6 : 0);
      dividers += `<line x1="${px}" y1="12" x2="${px}" y2="154" stroke="#dc2626" stroke-width="1.2" stroke-dasharray="4,3"/>`;
      ledPath += ` L ${px} 112 L ${px + hw} 112 L ${px + hw} 138 L ${px + pw} 138`;
      const pct = Math.round((duties[p] / 5) * 100);
      labels += `<text x="${px + pw / 2}" y="168" text-anchor="middle" font-size="10.5" font-weight="700" fill="${p < 5 ? '#15803d' : '#b91c1c'}">${pct}%</text>`;
    }
    const endX = pStart0 + duties.length * periodClks * step;
    dividers += `<line x1="${endX}" y1="12" x2="${endX}" y2="154" stroke="#dc2626" stroke-width="1.2" stroke-dasharray="4,3"/>`;
    return `
      <svg viewBox="0 0 675 185" width="660" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="呼吸灯 PWM 占空比波形示意图">
        <text x="82" y="34" text-anchor="end" font-size="13.5" font-family="Consolas,monospace" font-weight="700" fill="#15803d">sys_clk</text>
        <text x="82" y="84" text-anchor="end" font-size="13.5" font-family="Consolas,monospace" font-weight="700" fill="#15803d">sys_rst_n</text>
        <text x="82" y="134" text-anchor="end" font-size="13.5" font-family="Consolas,monospace" font-weight="700" fill="#dc2626">led (PWM)</text>
        ${dividers}
        <path d="${clkPath}" fill="none" stroke="#334155" stroke-width="1.5"/>
        <path d="M ${startX} 92 L ${pStart0} 92 L ${pStart0} 68 L ${endX + 10} 68" fill="none" stroke="#1d4ed8" stroke-width="2"/>
        <path d="${ledPath}" fill="none" stroke="#dc2626" stroke-width="2.2"/>
        ${labels}
        <text x="252" y="182" text-anchor="middle" font-size="11" font-weight="700" fill="#15803d">▲ 占空比 0%→100%（渐亮：inc_dec_flag = 0）</text>
        <text x="520" y="182" text-anchor="middle" font-size="11" font-weight="700" fill="#b91c1c">▼ 占空比 100%→0%（渐暗：inc_dec_flag = 1）</text>
      </svg>
      <div class="diagram-caption">呼吸灯 PWM 占空比调节示意图：每个固定周期（红虚线间隔 = 2ms）内高电平宽度先递增后递减</div>
    `;
  })();

  const SVG_BREATH_ARCH = `
    <svg viewBox="0 0 680 250" width="650" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="breath_led 三级计数器硬件结构框图">
      <defs>
        <marker id="arrBr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path d="M 0 1 L 10 5 L 0 9 z" fill="#0f172a"/>
        </marker>
      </defs>
      <!-- Outer module box -->
      <rect x="118" y="14" width="465" height="222" rx="10" fill="#ecfdf5" stroke="#0f766e" stroke-width="2.4"/>
      <text x="350" y="38" text-anchor="middle" font-size="17" font-family="Consolas,monospace" font-weight="800" fill="#0f766e">breath_led（三级级联计数 + PWM 比较）</text>
      <!-- Input arrows -->
      <line x1="16" y1="92" x2="115" y2="92" stroke="#0f172a" stroke-width="2" marker-end="url(#arrBr)"/>
      <text x="64" y="84" text-anchor="middle" font-size="13.5" font-family="Consolas,monospace" font-weight="700" fill="#0f172a">sys_clk</text>
      <line x1="16" y1="140" x2="115" y2="140" stroke="#0f172a" stroke-width="2" marker-end="url(#arrBr)"/>
      <text x="64" y="132" text-anchor="middle" font-size="13.5" font-family="Consolas,monospace" font-weight="700" fill="#0f172a">sys_rst_n</text>
      <!-- 2us counter -->
      <rect x="140" y="156" width="122" height="62" rx="7" fill="#dbeafe" stroke="#2563eb" stroke-width="1.8"/>
      <text x="201" y="184" text-anchor="middle" font-size="14" font-weight="700" fill="#1e3a8a">2us 计数器</text>
      <text x="201" y="204" text-anchor="middle" font-size="11.5" font-family="Consolas,monospace" fill="#334155">cnt1: 0~99</text>
      <!-- 2ms counter -->
      <rect x="140" y="58" width="122" height="62" rx="7" fill="#dbeafe" stroke="#2563eb" stroke-width="1.8"/>
      <text x="201" y="86" text-anchor="middle" font-size="14" font-weight="700" fill="#1e3a8a">2ms 计数器</text>
      <text x="201" y="106" text-anchor="middle" font-size="11.5" font-family="Consolas,monospace" fill="#334155">cnt2: 0~999</text>
      <!-- 2s counter -->
      <rect x="294" y="58" width="122" height="62" rx="7" fill="#dbeafe" stroke="#2563eb" stroke-width="1.8"/>
      <text x="355" y="86" text-anchor="middle" font-size="14" font-weight="700" fill="#1e3a8a">2s 计数器</text>
      <text x="355" y="106" text-anchor="middle" font-size="11.5" font-family="Consolas,monospace" fill="#334155">cnt3: 0~999</text>
      <!-- inc_dec_flag -->
      <rect x="448" y="58" width="118" height="62" rx="7" fill="#fef3c7" stroke="#d97706" stroke-width="1.8"/>
      <text x="507" y="85" text-anchor="middle" font-size="13.5" font-weight="700" fill="#92400e">“呼吸”切换</text>
      <text x="507" y="105" text-anchor="middle" font-size="11.5" font-family="Consolas,monospace" fill="#92400e">inc_dec_flag</text>
      <!-- Output LED comparator -->
      <rect x="448" y="156" width="118" height="62" rx="7" fill="#fee2e2" stroke="#dc2626" stroke-width="1.8"/>
      <text x="507" y="183" text-anchor="middle" font-size="13.5" font-weight="700" fill="#991b1b">输出 led 比较</text>
      <text x="507" y="203" text-anchor="middle" font-size="11.5" font-family="Consolas,monospace" fill="#991b1b">cnt2 vs cnt3</text>
      <!-- Arrows between blocks -->
      <line x1="201" y1="156" x2="201" y2="124" stroke="#0f172a" stroke-width="2" marker-end="url(#arrBr)"/>
      <line x1="262" y1="89" x2="290" y2="89" stroke="#0f172a" stroke-width="2" marker-end="url(#arrBr)"/>
      <line x1="416" y1="89" x2="444" y2="89" stroke="#0f172a" stroke-width="2" marker-end="url(#arrBr)"/>
      <line x1="507" y1="120" x2="507" y2="152" stroke="#0f172a" stroke-width="2" marker-end="url(#arrBr)"/>
      <!-- Output arrow -->
      <line x1="583" y1="187" x2="664" y2="187" stroke="#dc2626" stroke-width="2.4" marker-end="url(#arrBr)"/>
      <text x="625" y="177" text-anchor="middle" font-size="15" font-family="Consolas,monospace" font-weight="800" fill="#dc2626">led</text>
    </svg>
    <div class="diagram-caption">breath_led 硬件级联框图（50MHz 时钟：2us → 2ms PWM 周期 → 2s 呼吸半周期，共 4s 一完整呼吸）</div>
  `;

  const CODE_LIB = [
    /* ===================== 一、组合逻辑电路 (6) ===================== */
    {
      id: "mux_4_1",
      cat: "comb",
      catLabel: "组合逻辑",
      badge: "badge-blue",
      hasTb: true,
      title: "1. 4选1多路选择器（mux_4_1）+ Testbench",
      summary: "2 位选择端 s[1:0] 从 4 路输入 in0~in3 选通 1 路输出；附真值表、硬件框图、完整 Testbench 与防锁存器规范。",
      diagram: SVG_MUX41,
      extraHtml: `
        <table class="data-table">
          <thead><tr><th>s[1]</th><th>s[0]</th><th>输出 out</th><th>说明</th></tr></thead>
          <tbody>
            <tr><td>0</td><td>0</td><td><code>in0</code></td><td class="left">选通第 0 路输入</td></tr>
            <tr><td>0</td><td>1</td><td><code>in1</code></td><td class="left">选通第 1 路输入</td></tr>
            <tr><td>1</td><td>0</td><td><code>in2</code></td><td class="left">选通第 2 路输入</td></tr>
            <tr><td>1</td><td>1</td><td><code>in3</code></td><td class="left">default 兜底选通第 3 路，彻底杜绝 Latch</td></tr>
          </tbody>
        </table>`,
      blocks: [
        {
          label: "设计模块：mux_4_1.v（标准 Verilog-2001）",
          code: `module mux_4_1 (
    input  wire [1:0] s,
    input  wire       in0, in1, in2, in3,
    output reg        out
);
    // 组合逻辑统一使用 always @* 与阻塞赋值 "="
    // 强调：每一种输入组合下输出变量都必须有明确赋值（或先赋初值），防止综合出锁存器(Latch)
    always @* begin
        case (s)
            2'b00:   out = in0;
            2'b01:   out = in1;
            2'b10:   out = in2;
            default: out = in3;
        endcase
    end
endmodule`
        },
        {
          label: "仿真测试平台：mux_4_1_tb.v",
          code: `\`timescale 1ns/1ps
module mux_4_1_tb;
    reg  [1:0] s;
    reg        in0, in1, in2, in3;
    wire       out;

    // 命名端口例化待测模块 (DUT)
    mux_4_1 u_mux (
        .s   (s),
        .in0 (in0),
        .in1 (in1),
        .in2 (in2),
        .in3 (in3),
        .out (out)
    );

    initial begin
        s   = 2'b00;
        in0 = 1'b0; in1 = 1'b1; in2 = 1'b0; in3 = 1'b1;
        #10 s = 2'b01;
        #10 s = 2'b10;
        #10 s = 2'b11;
        #20 s = 2'b00;
        #100 $finish;
    end
endmodule`
        }
      ],
      pitfalls: [
        "模块名<strong>不能以数字开头</strong>（原笔记 <code>4_1_MUX</code> 语法非法，应改为 <code>mux_4_1</code>）。",
        "Verilog 严格区分大小写：<code>input / output / reg / wire / initial</code> 必须全部小写，且单引号必须为半角 <code>'</code>（不能用中文弯引号）。",
        "原笔记笔误已修正：<code>ino</code> → <code>in0</code>，<code>edncase</code> → <code>endcase</code>，<code>s'b10</code> → <code>2'b10</code>。",
        "<strong>防锁存器铁律</strong>：组合逻辑 <code>always @*</code> 中，必须保证所有输入分支都给输出赋了值（写全分支 + <code>default</code> 或在块首赋默认初值）。"
      ]
    },
    {
      id: "comparator",
      cat: "comb",
      catLabel: "组合逻辑",
      badge: "badge-blue",
      hasTb: false,
      title: "2. 3位数值比较器（comparator）",
      summary: "输入两个等宽无符号数 in1、in2，输出大于（gt）、等于（eq）、小于（lt）三路互斥标志信号，演示“块首赋初值防 Latch”技巧。",
      blocks: [
        {
          label: "设计模块：comparator.v（支持参数化扩展）",
          code: `module comparator #(
    parameter WIDTH = 3
)(
    input  wire [WIDTH-1:0] in1,
    input  wire [WIDTH-1:0] in2,
    output reg              gt,
    output reg              eq,
    output reg              lt
);
    always @* begin
        // 关键：在分支判断前对所有输出先赋默认值 0，彻底避免生成锁存器
        gt = 1'b0;
        eq = 1'b0;
        lt = 1'b0;

        if (in1 > in2)
            gt = 1'b1;
        else if (in1 < in2)
            lt = 1'b1;
        else
            eq = 1'b1;
    end
endmodule`
        }
      ],
      pitfalls: [
        "关键字 <code>output</code> 中间不能断空格（原笔记误写为 <code>out put</code>）。",
        "多输出组合逻辑最容易犯的错：在 <code>if (in1 > in2)</code> 里只给 <code>gt=1</code> 而忘了给 <code>eq/lt</code> 赋值！解决办法是在 <code>always @*</code> 最开头把 <code>gt/eq/lt</code> 全部清零，后面只需把命中的那 1 路置 <code>1'b1</code>。"
      ]
    },
    {
      id: "decoder_3_8",
      cat: "comb",
      catLabel: "组合逻辑",
      badge: "badge-blue",
      hasTb: false,
      title: "3. 3-8 译码器（decoder_3_8）",
      summary: "将 3 位二进制编码 in[2:0] 翻译为 8 位独热码（One-Hot）输出 y[7:0]，每次仅对应 1 位为高电平。",
      blocks: [
        {
          label: "设计模块：decoder_3_8.v",
          code: `module decoder_3_8 (
    input  wire [2:0] in,
    output reg  [7:0] y
);
    always @* begin
        case (in)
            3'b000:  y = 8'b0000_0001;
            3'b001:  y = 8'b0000_0010;
            3'b010:  y = 8'b0000_0100;
            3'b011:  y = 8'b0000_1000;
            3'b100:  y = 8'b0001_0000;
            3'b101:  y = 8'b0010_0000;
            3'b110:  y = 8'b0100_0000;
            default: y = 8'b1000_0000; // 3'b111
        endcase
    end
endmodule`
        }
      ],
      pitfalls: [
        "原笔记拼写修正：<code>iput</code> → <code>input</code>，<code>output eg</code> → <code>output reg</code>。",
        "用下划线 <code>_</code> 对长二进制数每 4 位分组（如 <code>8'b0000_0001</code>）综合器会自动忽略，大幅降低考场手写少写一位 0 的概率。",
        "等效精简写法（选学）：连续赋值 <code>assign y = 8'b0000_0001 &lt;&lt; in;</code> 综合结果与 <code>case</code> 完全相同。"
      ]
    },
    {
      id: "encoder_8_3",
      cat: "comb",
      catLabel: "组合逻辑",
      badge: "badge-blue",
      hasTb: false,
      title: "4. 8-3 普通编码器（encoder_8_3，带有效标志 valid）",
      summary: "仅当 8 位输入 in[7:0] 恰好有 1 位为 1（独热合法输入）时输出 3 位二进制码并置 valid=1，否则判非法输出 valid=0。",
      blocks: [
        {
          label: "设计模块：encoder_8_3.v",
          code: `module encoder_8_3 (
    input  wire [7:0] in,
    output reg  [2:0] y,
    output reg        valid   // 有效标志：1 表示合法独热输入，0 表示全0或多位同时为1
);
    always @* begin
        y     = 3'b000;
        valid = 1'b1;         // 先假定输入合法，default 分支拉低表示非法

        case (in)
            8'b0000_0001: y = 3'b000;
            8'b0000_0010: y = 3'b001;
            8'b0000_0100: y = 3'b010;
            8'b0000_1000: y = 3'b011;
            8'b0001_0000: y = 3'b100;
            8'b0010_0000: y = 3'b101;
            8'b0100_0000: y = 3'b110;
            8'b1000_0000: y = 3'b111;
            default: begin
                valid = 1'b0;
                y     = 3'b000;
            end
        endcase
    end
endmodule`
        }
      ],
      pitfalls: [
        "原笔记端口漏掉了 <code>output reg valid</code>，且模块名误写为 <code>decoder</code>。",
        "原笔记第 4 个分支把冒号写成 <code>8'b0000_1000;</code>（分号非法），并且中间 5 个分支未写完、末尾缺少 <code>endcase</code>，现已完整补全 8 路。",
        "<strong>高频致命笔误</strong>：<code>default</code> 中原笔记写成了 <code>y == 3'b000;</code>，双等号 <code>==</code> 是逻辑比较，赋值必须用单等号 <code>=</code>！"
      ]
    },
    {
      id: "priority_encoder_8_3",
      cat: "comb",
      catLabel: "组合逻辑",
      badge: "badge-blue",
      hasTb: false,
      title: "5. 8-3 优先编码器（priority_encoder_8_3，casex 高位优先）",
      summary: "允许输入多位同时有效，利用 casex 与无关项 ? 按从高到低优先级顺序匹配，只对最高有效位编码。",
      blocks: [
        {
          label: "设计模块：priority_encoder_8_3.v",
          code: `module priority_encoder_8_3 (
    input  wire [7:0] in,
    output reg  [2:0] y,
    output reg        valid   // 全 0 输入时 valid=0，其余至少有 1 位有效则 valid=1
);
    always @* begin
        y     = 3'b000;
        valid = 1'b1;

        // casex 将 '?'、'x'、'z' 视为无关项(Don't Care)，从高位到低位匹配自然实现高位优先
        casex (in)
            8'b1???_????: y = 3'b111; // in[7] 优先级最高
            8'b01??_????: y = 3'b110; // in[6]
            8'b001?_????: y = 3'b101; // in[5]
            8'b0001_????: y = 3'b100; // in[4]
            8'b0000_1???: y = 3'b011; // in[3]
            8'b0000_01??: y = 3'b010; // in[2]
            8'b0000_001?: y = 3'b001; // in[1]
            8'b0000_0001: y = 3'b000; // in[0] 优先级最低
            default: begin
                y     = 3'b000;
                valid = 1'b0;         // 8'b0000_0000 无有效请求
            end
        endcase
    end
endmodule`
        }
      ],
      pitfalls: [
        "原笔记中存在多处<strong>位宽多写 1 位</strong>的笔误（如 <code>8'b001??_????</code>、<code>8'b0000_1????</code>、<code>8'b0000_00001</code> 均为 9 位），且次高位编码误标为 <code>3'b000 / 3'b001</code>——高位优先必须严格从 <code>3'b111</code> 逐级递减到 <code>3'b000</code>！",
        "工程实践补充：综合推荐尽量用 <code>casez</code> 代替 <code>casex</code>，因为 <code>casex</code> 会把仿真中暴露 bug 的不定态 <code>x</code> 也当成无关项吞掉；考试按课件/题目要求写即可。"
      ]
    },
    {
      id: "hex_to_sseg",
      cat: "comb",
      catLabel: "组合逻辑",
      badge: "badge-blue",
      hasTb: false,
      title: "6. 7段共阴极数码管译码器（hex_to_sseg，完整 0~F）",
      summary: "将 4 位十六进制数 in[3:0]（0~F）译码为 7 位共阴极段码 sseg[6:0]（高电平点亮，对应顺序 a~g），熄灭小数点 dp。",
      blocks: [
        {
          label: "设计模块：hex_to_sseg.v（共阴极：1 亮 0 灭，位序 {a,b,c,d,e,f,g}）",
          code: `module hex_to_sseg (
    input  wire [3:0] in,
    output wire [1:0] led_select,
    output wire       dp,
    output reg  [6:0] sseg    // {a, b, c, d, e, f, g}，共阴极 1 点亮
);
    assign led_select = 2'b01;
    assign dp         = 1'b0; // 共阴极：dp=0 熄灭小数点

    always @* begin
        case (in)
            4'h0:    sseg = 7'b111_1110; // 0
            4'h1:    sseg = 7'b011_0000; // 1
            4'h2:    sseg = 7'b110_1101; // 2
            4'h3:    sseg = 7'b111_1001; // 3
            4'h4:    sseg = 7'b011_0011; // 4
            4'h5:    sseg = 7'b101_1011; // 5
            4'h6:    sseg = 7'b101_1111; // 6
            4'h7:    sseg = 7'b111_0000; // 7
            4'h8:    sseg = 7'b111_1111; // 8
            4'h9:    sseg = 7'b111_1011; // 9
            4'hA:    sseg = 7'b111_0111; // A
            4'hB:    sseg = 7'b001_1111; // b
            4'hC:    sseg = 7'b100_1110; // C
            4'hD:    sseg = 7'b011_1101; // d
            4'hE:    sseg = 7'b100_1111; // E
            4'hF:    sseg = 7'b100_0111; // F
            default: sseg = 7'b000_0000; // 异常全灭
        endcase
    end
endmodule`
        }
      ],
      pitfalls: [
        "模块标识符不允许包含减号 <code>-</code>（原笔记 <code>hex-seg</code> 会被编译器当成减法报错，改为 <code>hex_to_sseg</code>）。",
        "端口列表内各端口只能用<strong>逗号 <code>,</code></strong> 分隔，不能写分号（原笔记 <code>output dp;</code> 非法）。",
        "原笔记拼写纠正：<code>asssign</code> → <code>assign</code>；<code>default</code> 语句结尾误写成冒号 <code>:</code> 应改为分号 <code>;</code>。",
        "<strong>共阴极 vs 共阳极速记</strong>：共阴极（如本例）高电平 <code>1</code> 点亮；若是共阳极开发板（如部分 Nexys4/Basys3），将上述段码按位取反 <code>~sseg</code> 即可！"
      ]
    },

    /* ===================== 二、时序逻辑电路 (5) ===================== */
    {
      id: "bin_counter",
      cat: "seq",
      catLabel: "时序逻辑",
      badge: "badge-purple",
      hasTb: false,
      title: "7. N位二进制计数器（bin_counter）",
      summary: "同步复位 N 位自然溢出二进制计数器，每计满 2^N 个周期（cnt == 2^N - 1）输出 1 个时钟宽度的进位脉冲 count。",
      blocks: [
        {
          label: "设计模块：bin_counter.v",
          code: `module bin_counter #(
    parameter N = 4           // 计数器位宽，计满周期数 = 2^N
)(
    input  wire clk,
    input  wire rst,          // 同步高电平复位
    output wire count         // 计满脉冲输出
);
    reg [N-1:0] cnt;

    always @(posedge clk) begin
        if (rst)
            cnt <= {N{1'b0}};
        else
            cnt <= cnt + 1'b1; // 计满 2**N - 1 后自动回绕为 0
    end

    // 计满最后一个周期输出高脉冲
    assign count = (cnt == (2**N - 1)) ? 1'b1 : 1'b0;
endmodule`
        }
      ],
      pitfalls: [
        "声明多比特向量必须写完整上下界 <code>reg [N-1:0] cnt;</code>（原笔记漏掉 <code>:0</code> 写成了 <code>reg [N-1]</code>，语法报错！）。",
        "原笔记笔误修正：<code>assgin</code> → <code>assign</code>，补全了 <code>parameter N</code> 声明、<code>always</code> 块的 <code>end</code> 与模块结尾 <code>endmodule</code>。"
      ]
    },
    {
      id: "mod_m_counter",
      cat: "seq",
      catLabel: "时序逻辑",
      badge: "badge-purple",
      hasTb: false,
      title: "8. 模M参数化计数器（mod_m_counter）",
      summary: "可自由配置计数模值 M 与位宽 N（需满足 2^N ≥ M），计数范围 0 ~ M-1，计满归零并产生单拍满值标志 count。",
      blocks: [
        {
          label: "设计模块：mod_m_counter.v",
          code: `module mod_m_counter #(
    parameter M = 10,         // 计数模值（计数 0 ~ M-1 共 M 个时钟周期）
    parameter N = 4           // 计数器位宽，需满足 2^N >= M
)(
    input  wire clk,
    input  wire rst,          // 同步高电平复位
    output wire count         // 计满标志（单时钟周期高脉冲）
);
    reg [N-1:0] cnt;

    always @(posedge clk) begin
        if (rst)
            cnt <= {N{1'b0}};
        else if (cnt == M - 1)
            cnt <= {N{1'b0}};
        else
            cnt <= cnt + 1'b1;
    end

    assign count = (cnt == M - 1) ? 1'b1 : 1'b0;
endmodule`
        }
      ],
      pitfalls: [
        "原笔记拼写纠正：<code>cllk</code> → <code>clk</code>，<code>pararmeter</code> → <code>parameter</code>，<code>[n-1:0]</code> → <code>[N-1:0]</code>（大小写必须严格一致）。",
        "<code>assign</code> 是独立的连续赋值语句，后面不能跟 <code>end</code>；且 <code>endmodule</code> 后面<strong>严禁加分号</strong>！"
      ]
    },
    {
      id: "timer_50mhz",
      cat: "seq",
      catLabel: "时序逻辑",
      badge: "badge-purple",
      hasTb: true,
      title: "9. 50MHz 双路定时脉冲发生器（timer_50mhz）+ Testbench",
      summary: "50MHz 输入下：① 每隔 1s（M1=50,000,000）输出 0.1s（M2=5,000,000）高电平脉冲 cout；② 同时生成 1MHz（M3=50）方波 fq。给出时序输出与组合输出双版本及 Testbench。",
      blocks: [
        {
          label: "推荐版本（时序寄存器输出，无组合毛刺）：timer_50mhz.v",
          code: `module timer_50mhz #(
    parameter M1 = 50_000_000, // 1s 低电平间隔 = 50MHz × 1s
    parameter M2 =  5_000_000, // 0.1s 高电平脉宽 = 50MHz × 0.1s（总周期 1.1s = M1+M2）
    parameter N1 = 26,         // 2^26 = 67,108,864 >= 55,000,000
    parameter M3 = 50,         // 1MHz 周期 = 50MHz / 1MHz = 50 拍
    parameter N3 = 6           // 2^6 = 64 >= 50
)(
    input  wire clk,           // 50MHz 系统时钟
    input  wire rst,           // 同步高电平复位
    output reg  cout,          // 每 1s 产生 0.1s 高脉冲
    output reg  fq             // 1MHz、50% 占空比方波
);
    reg [N1-1:0] cnt1;
    reg [N3-1:0] cnt2;

    // 1) 定时脉冲计数器：0 ~ M1+M2-1
    always @(posedge clk) begin
        if (rst)
            cnt1 <= {N1{1'b0}};
        else if (cnt1 == M1 + M2 - 1)
            cnt1 <= {N1{1'b0}};
        else
            cnt1 <= cnt1 + 1'b1;
    end

    // 2) 1MHz 分频计数器：0 ~ M3-1
    always @(posedge clk) begin
        if (rst)
            cnt2 <= {N3{1'b0}};
        else if (cnt2 == M3 - 1)
            cnt2 <= {N3{1'b0}};
        else
            cnt2 <= cnt2 + 1'b1;
    end

    // 3) 时序逻辑输出 cout（0 ~ M1-1 为低，M1 ~ M1+M2-1 共 M2 拍为高）
    always @(posedge clk) begin
        if (rst)
            cout <= 1'b0;
        else if ((cnt1 >= M1 - 1) && (cnt1 < M1 + M2 - 1))
            cout <= 1'b1;
        else
            cout <= 1'b0;
    end

    // 4) 时序逻辑输出 1MHz 方波 fq（前 25 拍为低，后 25 拍为高）
    always @(posedge clk) begin
        if (rst)
            fq <= 1'b0;
        else if ((cnt2 >= M3/2 - 1) && (cnt2 < M3 - 1))
            fq <= 1'b1;
        else
            fq <= 1'b0;
    end
endmodule`
        },
        {
          label: "对比写法（组合逻辑 assign 直接译码输出）",
          code: `// 若改用 assign 输出，端口必须声明为 output wire cout, fq（不可写 output reg！）
assign cout = (cnt1 >= M1)     ? 1'b1 : 1'b0; // M1 ~ M1+M2-1 共 M2 拍高电平
assign fq   = (cnt2 >= M3 / 2) ? 1'b1 : 1'b0; // 25 ~ 49 共 25 拍高电平（50% 占空比）`
        },
        {
          label: "仿真测试平台：timer_50mhz_tb.v（缩小参数便于快速观察波形）",
          code: `\`timescale 1ns/1ps
module timer_50mhz_tb;
    reg  clk, rst;
    wire cout, fq;

    // 仿真时通过参数重映射大幅缩小计数值，几百 ns 即可看清多个完整周期
    timer_50mhz #(
        .M1 (20), .M2 (4), .N1 (5),
        .M3 (6),  .N3 (3)
    ) u_timer (
        .clk  (clk),
        .rst  (rst),
        .cout (cout),
        .fq   (fq)
    );

    initial begin
        clk = 1'b0;
        rst = 1'b1;
        #10 rst = 1'b0;
        #600 $finish;
    end

    always #2 clk = ~clk; // 周期 4ns
endmodule`
        }
      ],
      pitfalls: [
        "<strong>数值算错坑</strong>：原笔记 <code>M1 = 5*10*7</code> 算出来是 <code>350</code>！乘方是 <code>**</code>（<code>5*10**7</code>），更推荐直接写清晰下划线常量 <code>50_000_000</code>。",
        "<strong>变量名混用坑</strong>：原笔记声明 <code>cnt1</code> 却在块里写 <code>cnt</code>；在 <code>cnt2</code> 块里 <code>else if(cnt2==M3-1)</code> 却清零了 <code>cnt</code>；组合输出把 <code>fq</code> 拼成了 <code>fg</code>。",
        "<strong>运算符优先级坑</strong>：逻辑与必须用双符号 <code>&&</code>（原笔记单 <code>&</code> 优先级高于 <code>>=</code> 会导致条件判断错乱）；三目运算符必须是 <code>? 1'b1 : 1'b0</code>（原笔记写成了 <code>:1:0</code>）。",
        "<strong>组合 vs 时序端口坑</strong>：用 <code>assign</code> 驱动时端口必须是 <code>wire</code>，用 <code>always @(posedge clk)</code> 驱动时端口必须是 <code>reg</code>，不可在同一模块里对同一信号既 <code>assign</code> 又 <code>always</code>（否则多驱动不可综合！）。"
      ]
    },
    {
      id: "edge_detect",
      cat: "seq",
      catLabel: "时序逻辑",
      badge: "badge-purple",
      hasTb: false,
      title: "10. 异步复位边沿检测电路（edge_detect）",
      summary: "高频复用基础子模块：利用触发器将输入信号 a 延迟一拍得到 a_dly，单周期精准检测上升沿、下降沿与双边沿。",
      blocks: [
        {
          label: "设计模块：edge_detect.v",
          code: `module edge_detect (
    input  wire clk,
    input  wire rst_n,        // 异步低电平复位
    input  wire a,            // 待检测输入信号
    output wire a_posedge,    // 上升沿（0 -> 1）单拍高脉冲
    output wire a_negedge,    // 下降沿（1 -> 0）单拍高脉冲
    output wire a_edge        // 双边沿（任意跳变）单拍高脉冲
);
    reg a_dly;

    // 异步低电平复位打一拍
    always @(posedge clk or negedge rst_n) begin
        if (!rst_n)
            a_dly <= 1'b0;
        else
            a_dly <= a;
    end

    assign a_posedge =  a & ~a_dly; // 现 1 前 0
    assign a_negedge = ~a &  a_dly; // 现 0 前 1
    assign a_edge    =  a ^  a_dly; // 前后不同
endmodule`
        }
      ],
      pitfalls: [
        "原笔记拼写纠正：端口 <code>a_nedege</code> → <code>a_negedge</code>，<code>assgin</code> → <code>assign</code>，<code>If</code> → <code>if</code>。",
        "异步低电平复位口诀：只要复位叫 <code>rst_n</code> 且题干说是异步复位，敏感列表必须写 <code>always @(posedge clk or negedge rst_n)</code>，判断写 <code>if (!rst_n)</code>。",
        "实际工程中，若 <code>a</code> 来自板外异步机械按键，建议先用两级触发器打两拍同步（<code>a_d0 &lt;= a; a_d1 &lt;= a_d0; a_d2 &lt;= a_d1;</code>）再对 <code>a_d1</code> 与 <code>a_d2</code> 做边沿检测以消除亚稳态！"
      ]
    },
    {
      id: "led_flow",
      cat: "seq",
      catLabel: "时序逻辑",
      badge: "badge-purple",
      hasTb: true,
      title: "11. 16位LED流水灯（0.5s 间隔，含按键暂停/继续 3 版本 + Testbench）",
      summary: "完整收录全部 3 种写法：① 基础 0.5s 右→左循环流水灯；② 内联边沿检测实现按键暂停/继续；③ 例化 edge_detect 子模块 + 仿真 Testbench。",
      blocks: [
        {
          label: "版本 A：基础 16 位流水灯（led_flow.v，50MHz 下 0.5s 间隔）",
          code: `module led_flow #(
    parameter M = 25_000_000, // 50MHz × 0.5s = 25,000,000（若 100MHz 则设为 50_000_000）
    parameter N = 26
)(
    input  wire        clk,
    input  wire        rst_n, // 异步低电平复位
    output reg  [15:0] led    // 低电平点亮：复位 16'hFFFE 点亮最右侧 LED[0]
);
    reg [N-1:0] cnt;

    // 0.5s 定时器
    always @(posedge clk or negedge rst_n) begin
        if (!rst_n)
            cnt <= {N{1'b0}};
        else if (cnt == M - 1)
            cnt <= {N{1'b0}};
        else
            cnt <= cnt + 1'b1;
    end

    // 每 0.5s 循环左移 1 位（视觉效果：从右向左依次流水）
    always @(posedge clk or negedge rst_n) begin
        if (!rst_n)
            led <= 16'hFFFE;               // 1111_1111_1111_1110
        else if (cnt == M - 1)
            led <= {led[14:0], led[15]};   // 拼接实现循环左移
        else
            led <= led;
    end
endmodule`
        },
        {
          label: "版本 B：内联按键边沿检测暂停/继续（led_flow_ctrl.v）",
          code: `module led_flow_ctrl #(
    parameter M = 25_000_000,
    parameter N = 26
)(
    input  wire        clk,
    input  wire        rst_n,
    input  wire        ctrl,  // 控制按键（按下为低电平，检测下降沿切换暂停/继续）
    output reg  [15:0] led
);
    reg          ctrl_dly;
    reg          cnt_ctrl;    // 1: 正常运行；0: 暂停
    reg  [N-1:0] cnt;
    wire         ctrl_negedge;

    // 1) 按键打一拍 + 下降沿检测
    always @(posedge clk or negedge rst_n) begin
        if (!rst_n)
            ctrl_dly <= 1'b1;
        else
            ctrl_dly <= ctrl;
    end
    assign ctrl_negedge = ~ctrl & ctrl_dly;

    // 2) 每检测到一次按键按下（下降沿），翻转运行/暂停标志
    always @(posedge clk or negedge rst_n) begin
        if (!rst_n)
            cnt_ctrl <= 1'b1; // 复位默认开始流水
        else if (ctrl_negedge)
            cnt_ctrl <= ~cnt_ctrl;
        else
            cnt_ctrl <= cnt_ctrl;
    end

    // 3) 受 cnt_ctrl 门控的 0.5s 计数器（暂停时保持当前计数值）
    always @(posedge clk or negedge rst_n) begin
        if (!rst_n)
            cnt <= {N{1'b0}};
        else if (!cnt_ctrl)
            cnt <= cnt;
        else if (cnt == M - 1)
            cnt <= {N{1'b0}};
        else
            cnt <= cnt + 1'b1;
    end

    // 4) LED 移位输出（仅在运行状态且计满 0.5s 时移位）
    always @(posedge clk or negedge rst_n) begin
        if (!rst_n)
            led <= 16'hFFFE;
        else if (cnt_ctrl && (cnt == M - 1))
            led <= {led[14:0], led[15]};
        else
            led <= led;
    end
endmodule`
        },
        {
          label: "版本 C：模块化例化 edge_detect（edge_led.v）+ 仿真 Testbench",
          code: `module edge_led #(
    parameter M = 25_000_000,
    parameter N = 26
)(
    input  wire        clk,
    input  wire        rst_n,
    input  wire        ctrl,
    output reg  [15:0] led
);
    reg  [N-1:0] cnt;
    reg          cnt_ctrl;
    wire         ctrl_negedge;

    // 例化边沿检测子模块（注意：实例名严禁使用保留字 edge！）
    edge_detect u_edge (
        .clk       (clk),
        .rst_n     (rst_n),
        .a         (ctrl),
        .a_posedge (),
        .a_negedge (ctrl_negedge),
        .a_edge    ()
    );

    always @(posedge clk or negedge rst_n) begin
        if (!rst_n)
            cnt_ctrl <= 1'b1;
        else if (ctrl_negedge)
            cnt_ctrl <= ~cnt_ctrl;
    end

    always @(posedge clk or negedge rst_n) begin
        if (!rst_n)
            cnt <= {N{1'b0}};
        else if (!cnt_ctrl)
            cnt <= cnt;
        else if (cnt == M - 1)
            cnt <= {N{1'b0}};
        else
            cnt <= cnt + 1'b1;
    end

    always @(posedge clk or negedge rst_n) begin
        if (!rst_n)
            led <= 16'hFFFE;
        else if (cnt_ctrl && (cnt == M - 1))
            led <= {led[14:0], led[15]};
    end
endmodule

// ======================== Testbench ========================
\`timescale 1ns/1ns
module edge_led_tb;
    reg         clk, rst_n, ctrl;
    wire [15:0] led;

    // 仿真时把 M 缩小为 5，快速验证移位与暂停/继续逻辑
    edge_led #(.N(4), .M(5)) u_led (
        .clk   (clk),
        .rst_n (rst_n),
        .ctrl  (ctrl),
        .led   (led)
    );

    initial begin
        clk   = 1'b0;
        rst_n = 1'b0;
        ctrl  = 1'b1;
        #10 rst_n = 1'b1;      // 释放复位，开始流水
        #120 ctrl = 1'b0;      // 按下按键 -> 暂停流水
        #15  ctrl = 1'b1;      // 松开按键
        #80  ctrl = 1'b0;      // 再次按下 -> 继续流水
        #15  ctrl = 1'b1;
        #200 $finish;
    end

    always #3 clk = ~clk;      // 时钟周期 6ns
endmodule`
        }
      ],
      pitfalls: [
        "<strong>超级巨坑 <code>10^7</code></strong>：在 Verilog 中 <code>^</code> 是<strong>按位异或（XOR）</strong>不是乘方！<code>10^7 = 4'b1010 ^ 4'b0111 = 13</code>！写 50MHz 下 0.5s 必须写 <code>25_000_000</code>（或 <code>25 * 10**6</code>）。",
        "<strong>保留字雷区</strong>：<code>edge</code> 是 Verilog 语法关键字，绝不能写成 <code>edge_detect edge(...)</code>，必须改为 <code>u_edge</code>；且模块名/实例名不能含连字符（<code>edge-led</code> / <code>u-led</code> 非法）。",
        "<strong>暂停边界细节</strong>：若暂停瞬间恰好停在 <code>cnt == M - 1</code>，LED 移位条件必须加 <code>cnt_ctrl && (cnt == M - 1)</code>，否则暂停期间 LED 会一直飞转！",
        "其他已修笔误：<code>output [15:0] LED</code> 缺 <code>reg</code>；<code>LED = 16'hFFFE</code> 阻塞改非阻塞 <code>&lt;=</code>；统一修正 <code>ctl_dly / cnt_crl / a_negedge / .rst(rst_n)</code> 拼写与端口名。"
      ]
    },

    /* ===================== 三、综合外设与经典案例 (3) ===================== */
    {
      id: "breath_led",
      cat: "periph",
      catLabel: "综合外设",
      badge: "badge-amber",
      hasTb: false,
      title: "12. PWM 呼吸灯（breath_led，三级级联计数器 + 双原理图）",
      summary: "固定 2ms PWM 周期下，通过 2us → 2ms → 2s 三级计数器让占空比从 0%→100% 渐亮再 100%→0% 渐暗，周期 4 秒完整呼吸。",
      diagram: SVG_PWM_WAVE + `<div style="height:12px;"></div>` + SVG_BREATH_ARCH,
      blocks: [
        {
          label: "设计模块：breath_led.v（50MHz 系统时钟，完整可综合）",
          code: `module breath_led #(
    parameter M1 = 100,       // 2us 计数：50MHz × 2us = 100 (0~99)
    parameter N1 = 7,
    parameter M2 = 1000,      // 2ms 计数：1000 × 2us = 2ms (0~999)，即固定 PWM 周期
    parameter N2 = 10,
    parameter M3 = 1000,      // 2s  计数：1000 × 2ms = 2s  (0~999)，单程呼吸时长
    parameter N3 = 10
)(
    input  wire clk,          // 50MHz
    input  wire rst_n,        // 异步低电平复位
    output reg  led           // PWM 呼吸灯输出
);
    reg [N1-1:0] cnt1;        // 2us 计数器
    reg [N2-1:0] cnt2;        // 2ms 计数器（当前 PWM 周期内的相位）
    reg [N3-1:0] cnt3;        // 2s  计数器（当前期望占空比阈值）
    reg          inc_dec_flag;// 0: 占空比递增（渐亮）；1: 占空比递减（渐暗）

    // 1) 2us 基础计数器
    always @(posedge clk or negedge rst_n) begin
        if (!rst_n)
            cnt1 <= {N1{1'b0}};
        else if (cnt1 == M1 - 1)
            cnt1 <= {N1{1'b0}};
        else
            cnt1 <= cnt1 + 1'b1;
    end

    // 2) 2ms 计数器（每满 2us 加 1）
    always @(posedge clk or negedge rst_n) begin
        if (!rst_n)
            cnt2 <= {N2{1'b0}};
        else if ((cnt1 == M1 - 1) && (cnt2 == M2 - 1))
            cnt2 <= {N2{1'b0}};
        else if (cnt1 == M1 - 1)
            cnt2 <= cnt2 + 1'b1;
    end

    // 3) 2s 计数器（每满 2ms 加 1）
    always @(posedge clk or negedge rst_n) begin
        if (!rst_n)
            cnt3 <= {N3{1'b0}};
        else if ((cnt1 == M1 - 1) && (cnt2 == M2 - 1) && (cnt3 == M3 - 1))
            cnt3 <= {N3{1'b0}};
        else if ((cnt1 == M1 - 1) && (cnt2 == M2 - 1))
            cnt3 <= cnt3 + 1'b1;
    end

    // 4) 呼吸方向切换标志（每满 2s 翻转一次）
    always @(posedge clk or negedge rst_n) begin
        if (!rst_n)
            inc_dec_flag <= 1'b0; // 初始渐亮
        else if ((cnt1 == M1 - 1) && (cnt2 == M2 - 1) && (cnt3 == M3 - 1))
            inc_dec_flag <= ~inc_dec_flag;
    end

    // 5) PWM 占空比比较输出 LED
    //    渐亮(flag=0): cnt2 <= cnt3 时亮，随 cnt3 增大高电平越来越宽（0% -> 100%）
    //    渐暗(flag=1): cnt2 >= cnt3 时亮，随 cnt3 增大高电平越来越窄（100% -> 0%）
    always @(posedge clk or negedge rst_n) begin
        if (!rst_n)
            led <= 1'b0;
        else if (((inc_dec_flag == 1'b0) && (cnt2 <= cnt3)) ||
                 ((inc_dec_flag == 1'b1) && (cnt2 >= cnt3)))
            led <= 1'b1;
        else
            led <= 1'b0;
    end
endmodule`
        }
      ],
      pitfalls: [
        "<strong>原笔记致命逻辑错误已修复</strong>：LED 输出块的 <code>else</code> 分支原笔记错写成了 <code>else inc_flag = inc_dec_flag;</code>（既拼错变量名，又没把 <code>led</code> 清零，会导致 LED 常亮且构成多驱动！），正确必须写 <code>else led &lt;= 1'b0;</code>。",
        "原笔记多处笔误已修正：<code>incC_dec_flag</code> / <code>inc_flag</code> → <code>inc_dec_flag</code>；<code>output led</code> → <code>output reg led</code>；<code>[n1-1]</code> 补全 <code>:0</code>；时序块内 <code>=</code> 全部改为非阻塞 <code>&lt;=</code>；<code>&amp;</code> 改为 <code>&amp;&amp;</code> 并加括号防优先级出错。"
      ]
    },
    {
      id: "sseg_scan_hex",
      cat: "periph",
      catLabel: "综合外设",
      badge: "badge-amber",
      hasTb: false,
      title: "13. 8位数码管动态扫描电路（sseg_scan_hex）",
      summary: "复用 1 组 7 段段选线 sseg[6:0] + 8 位片选线 an[7:0]，取计数器高 3 位高速轮询 8 位数码管，配合 sseg_select 掩码关闭无需显示的位。",
      blocks: [
        {
          label: "设计模块：sseg_scan_hex.v（完整 8 位扫描 + 0~F 译码）",
          code: `module sseg_scan_hex #(
    parameter N = 18          // 50MHz / 2^15 ≈ 1.5kHz，高 3 位每秒刷新整屏约 190Hz（无闪烁）
)(
    input  wire       clk,
    input  wire       rst_n,
    input  wire [3:0] h0, h1, h2, h3, h4, h5, h6, h7, // 8 个 4 位十六进制数
    input  wire [7:0] dp_in,       // 8 位小数点控制（1 点亮，若共阳极取反即可）
    input  wire [7:0] sseg_select, // 屏蔽掩码：某位为 1 表示关闭对应数码管（低有效 an）
    output reg  [6:0] sseg,        // 7 段段码 {a,b,c,d,e,f,g}
    output reg  [7:0] an,          // 8 位位选信号（低电平选中对应位）
    output reg        dp           // 当前扫描位的小数点输出（1 位）
);
    reg [N-1:0] cnt;               // 高 3 位 cnt[N-1:N-3] 作为 0~7 扫描索引
    reg [3:0]   hex_in;            // 当前选中的 4 位十六进制数字

    // 1) 自由运行二进制扫描计数器
    always @(posedge clk or negedge rst_n) begin
        if (!rst_n)
            cnt <= {N{1'b0}};
        else
            cnt <= cnt + 1'b1;
    end

    // 2) 8 选 1 位选与数据/小数点选择电路（低电平选中某位，与 sseg_select 相或可关闭多余位）
    always @* begin
        case (cnt[N-1:N-3])
            3'b000: begin an = 8'b1111_1110 | sseg_select; hex_in = h0; dp = dp_in[0]; end
            3'b001: begin an = 8'b1111_1101 | sseg_select; hex_in = h1; dp = dp_in[1]; end
            3'b010: begin an = 8'b1111_1011 | sseg_select; hex_in = h2; dp = dp_in[2]; end
            3'b011: begin an = 8'b1111_0111 | sseg_select; hex_in = h3; dp = dp_in[3]; end
            3'b100: begin an = 8'b1110_1111 | sseg_select; hex_in = h4; dp = dp_in[4]; end
            3'b101: begin an = 8'b1101_1111 | sseg_select; hex_in = h5; dp = dp_in[5]; end
            3'b110: begin an = 8'b1011_1111 | sseg_select; hex_in = h6; dp = dp_in[6]; end
            default:begin an = 8'b0111_1111 | sseg_select; hex_in = h7; dp = dp_in[7]; end
        endcase
    end

    // 3) 4 位十六进制 -> 7 段数码管译码（共阴极 1 亮；若共阳极将各位取反）
    always @* begin
        case (hex_in)
            4'h0:    sseg = 7'b111_1110;
            4'h1:    sseg = 7'b011_0000;
            4'h2:    sseg = 7'b110_1101;
            4'h3:    sseg = 7'b111_1001;
            4'h4:    sseg = 7'b011_0011;
            4'h5:    sseg = 7'b101_1011;
            4'h6:    sseg = 7'b101_1111;
            4'h7:    sseg = 7'b111_0000;
            4'h8:    sseg = 7'b111_1111;
            4'h9:    sseg = 7'b111_1011;
            4'hA:    sseg = 7'b111_0111;
            4'hB:    sseg = 7'b001_1111;
            4'hC:    sseg = 7'b100_1110;
            4'hD:    sseg = 7'b011_1101;
            4'hE:    sseg = 7'b100_1111;
            4'hF:    sseg = 7'b100_0111;
            default: sseg = 7'b000_0000;
        endcase
    end
endmodule`
        }
      ],
      pitfalls: [
        "原笔记位切片写成了 <code>cnt[N-1, n-3]</code>（逗号非法且大小写不一致），正确必须用冒号：<code>cnt[N-1:N-3]</code>。",
        "原笔记端口多处错误：<code>ho</code> → <code>h0</code>；<code>[7:0}</code> 花括号错；输出小数点 <code>dp</code> 每次仅输出当前选通位的 1 bit，应为 <code>output reg dp</code>（而非 8 位）；段码 <code>sseg</code> 为 7 位不能赋 8 位值 <code>8'b1111_1110</code>。",
        "<code>an</code> 与 <code>sseg_select</code> 极性说明：常用开发板位选 <code>an</code> 低有效，故选中位为 <code>0</code>（如 <code>8'b1111_1110</code>），与 <code>sseg_select</code>（如只用低 3 位时填 <code>8'b1111_1000</code>）按位或 <code>|</code> 即可把高 5 位强制拉高关闭！"
      ]
    },
    {
      id: "stopwatch",
      cat: "periph",
      catLabel: "综合外设",
      badge: "badge-amber",
      hasTb: false,
      title: "14. 00.0 ~ 99.9 秒表（双方案：单模块级联进位 & 多模块参数化例化）",
      summary: "同步清零 rst_n 返回 00.0，拨码开关 go 控制开始/暂停；完整对比考试 15 分论述大题要求的两种硬件架构并接 8 位数码管显示。",
      blocks: [
        {
          label: "方案一（推荐）：单模块同步级联进位（watch + watch_top）",
          code: `module watch #(
    parameter M = 5_000_000,  // 50MHz × 0.1s = 5,000,000（若 100MHz 则设为 10_000_000）
    parameter N = 24
)(
    input  wire       clk,
    input  wire       rst_n,  // 同步低电平清零（归 00.0）
    input  wire       go,     // 1: 运行；0: 暂停
    output reg  [3:0] d0,     // 0.1s 位（0~9）
    output reg  [3:0] d1,     // 1s   位（0~9）
    output reg  [3:0] d2      // 10s  位（0~9）
);
    reg  [N-1:0] cnt;
    wire         tick_01s = go && (cnt == M - 1); // 0.1s 单拍使能脉冲

    // 1) 0.1s 基准计数器（同步清零 + 暂停保持）
    always @(posedge clk) begin
        if (!rst_n)
            cnt <= {N{1'b0}};
        else if (!go)
            cnt <= cnt;
        else if (cnt == M - 1)
            cnt <= {N{1'b0}};
        else
            cnt <= cnt + 1'b1;
    end

    // 2) d0：0.1 秒位（0~9）
    always @(posedge clk) begin
        if (!rst_n)
            d0 <= 4'd0;
        else if (tick_01s) begin
            if (d0 == 4'd9) d0 <= 4'd0;
            else            d0 <= d0 + 4'd1;
        end
    end

    // 3) d1：1 秒位（d0=9 且来 0.1s 节拍时进位）
    always @(posedge clk) begin
        if (!rst_n)
            d1 <= 4'd0;
        else if (tick_01s && (d0 == 4'd9)) begin
            if (d1 == 4'd9) d1 <= 4'd0;
            else            d1 <= d1 + 4'd1;
        end
    end

    // 4) d2：10 秒位（d0=9 且 d1=9 且来 0.1s 节拍时进位）
    always @(posedge clk) begin
        if (!rst_n)
            d2 <= 4'd0;
        else if (tick_01s && (d0 == 4'd9) && (d1 == 4'd9)) begin
            if (d2 == 4'd9) d2 <= 4'd0;
            else            d2 <= d2 + 4'd1;
        end
    end
endmodule

// 顶层：秒表核心 + 数码管动态扫描（仅点亮低 3 位，在 d1 后点亮小数点）
module watch_top (
    input  wire       clk,
    input  wire       rst_n,
    input  wire       go,
    output wire [7:0] an,     // 注意：连接子模块输出必须用 wire，不可写 output reg！
    output wire [6:0] sseg,
    output wire       dp
);
    wire [3:0] d0, d1, d2;

    watch u_watch (
        .clk   (clk),
        .rst_n (rst_n),
        .go    (go),
        .d0    (d0),
        .d1    (d1),
        .d2    (d2)
    );

    sseg_scan_hex u_led (
        .clk         (clk),
        .rst_n       (rst_n),
        .h0          (d0), .h1 (d1), .h2 (d2),
        .h3          (4'd0), .h4 (4'd0), .h5 (4'd0), .h6 (4'd0), .h7 (4'd0),
        .sseg_select (8'b1111_1000), // 屏蔽高 5 位，只亮 h2/h1/h0
        .dp_in       (8'b0000_0010), // 仅点亮第 1 位（d1）小数点，显示 XX.X
        .an          (an),
        .dp          (dp),
        .sseg        (sseg)
    );
endmodule`
        },
        {
          label: "方案二：多模块参数化独立例化（watch_unit + sseg_scan_top）",
          code: `// 通用 1 位 BCD 计数子模块（通过参数 M 决定本位每计数 1 次所需时钟拍数）
module watch_unit #(
    parameter M = 5_000_000,
    parameter N = 30          // 需足够容纳最大 M（10s 位在 50MHz 下为 500,000,000 < 2^29）
)(
    input  wire       clk,
    input  wire       rst_n,
    input  wire       go,
    output reg  [3:0] d
);
    reg [N-1:0] cnt;

    always @(posedge clk) begin
        if (!rst_n)
            cnt <= {N{1'b0}};
        else if (!go)
            cnt <= cnt;
        else if (cnt == M - 1)
            cnt <= {N{1'b0}};
        else
            cnt <= cnt + 1'b1;
    end

    always @(posedge clk) begin
        if (!rst_n)
            d <= 4'd0;
        else if (go && (cnt == M - 1)) begin
            if (d == 4'd9) d <= 4'd0;
            else           d <= d + 4'd1;
        end
    end
endmodule

// 顶层：分别以 M、10*M、100*M 例化 3 个独立计数单元
module sseg_scan_top (
    input  wire       clk,
    input  wire       rst_n,
    input  wire       go,
    output wire [6:0] sseg,
    output wire [7:0] an,
    output wire       dp
);
    wire [3:0] d0, d1, d2;

    watch_unit #(.M(  5_000_000), .N(24)) u_watch0 (.clk(clk), .rst_n(rst_n), .go(go), .d(d0)); // 0.1s
    watch_unit #(.M( 50_000_000), .N(27)) u_watch1 (.clk(clk), .rst_n(rst_n), .go(go), .d(d1)); // 1s
    watch_unit #(.M(500_000_000), .N(30)) u_watch2 (.clk(clk), .rst_n(rst_n), .go(go), .d(d2)); // 10s

    sseg_scan_hex u_scan (
        .clk         (clk),
        .rst_n       (rst_n),
        .h0          (d0), .h1 (d1), .h2 (d2),
        .h3          (4'd0), .h4 (4'd0), .h5 (4'd0), .h6 (4'd0), .h7 (4'd0),
        .dp_in       (8'b0000_0010),
        .sseg_select (8'b1111_1000),
        .an          (an),
        .sseg        (sseg),
        .dp          (dp)
    );
endmodule`
        }
      ],
      pitfalls: [
        "<strong>方案一原笔记 4 大严重 Bug 已全修</strong>：① 写了两个独立的 <code>always</code> 同时给 <code>d0</code> 赋值（构成<strong>多驱动不可综合</strong>！）；② <code>d0</code> 第二个块漏掉 <code>cnt==M-1</code> 会每个时钟都加 1；③ <code>d1&&9</code> 漏写等号、<code>d1+!</code> 笔误；④ <code>d2</code> 块把目标寄存器写成了 <code>d1 &lt;= d2 + 1</code> 且漏掉 <code>d0==9</code> 条件！",
        "<strong>方案二原笔记 Bug 已修</strong>：例化 <code>u_watch2 / u_watch3</code> 时漏接了 <code>.go(go)</code> 会导致按下暂停后秒位还在走；端口连接 <code>.sseg(.sseg)</code> 多了点号；且<strong>顶层输出若直接连子模块输出端口，必须声明为 <code>output wire</code>，绝不能写 <code>output reg</code></strong>！",
        "<strong>架构对比（15 分论述必背）</strong>：方案一仅需 1 个计数器、硬件资源最省且三位严格同拍进位；方案二结构模块化清晰，但每个单元都要独立做超大位宽计数器（多消耗触发器资源）。"
      ]
    },

    /* ===================== 四、有限状态机与按键消抖 (2 大专题 / 4 套实现) ===================== */
    {
      id: "seq_1101",
      cat: "fsm",
      catLabel: "状态机与消抖",
      badge: "badge-red",
      hasTb: false,
      title: "15. “1101” 序列检测器（Mealy 4状态 & Moore 5状态双实现）",
      summary: "输入 x=11011011101 → 输出 Z=00010000001（不重叠）；完整对比 Mealy 型（输出=f(现态,输入)，快一拍）与 Moore 型（输出=f(现态)，无毛刺）。",
      blocks: [
        {
          label: "实现一：Mealy 型状态机（4 状态 s0~s3，三段式，不允许重叠）",
          code: `module seq_1101_mealy (
    input  wire clk,
    input  wire rst_n,        // 同步低电平复位（若需异步加 or negedge rst_n）
    input  wire din,          // 串行输入比特流 x
    output wire y             // 检测到 "1101" 当拍立即拉高
);
    // Mealy 型只需 4 个状态（2 位宽）：
    // s0: 初始态  s1: 已收 "1"  s2: 已收 "11"  s3: 已收 "110"
    localparam [1:0] S0 = 2'b00,
                     S1 = 2'b01,
                     S2 = 2'b10,
                     S3 = 2'b11;

    reg [1:0] cs, nst;

    // 第一段：状态寄存器（时序逻辑，非阻塞赋值 <=）
    always @(posedge clk) begin
        if (!rst_n)
            cs <= S0;
        else
            cs <= nst;
    end

    // 第二段：次态组合逻辑（always @*，阻塞赋值 =）
    always @* begin
        nst = cs;
        case (cs)
            S0:      nst = din ? S1 : S0;
            S1:      nst = din ? S2 : S0;
            S2:      nst = din ? S2 : S3; // 收到 111 末尾仍是 11 -> 留在 S2！
            S3:      nst = S0;            // 【不允许重叠】：收到 1101 后回 S0 重新检测
                                          // 【若允许重叠】：改为 nst = din ? S1 : S0;
            default: nst = S0;
        endcase
    end

    // 第三段：Mealy 输出逻辑（取决于现态 cs 与当前输入 din）
    assign y = (cs == S3) && (din == 1'b1);
endmodule`
        },
        {
          label: "实现二：Moore 型状态机（5 状态 s0~s4，三段式，输出仅取决于现态）",
          code: `module seq_1101_moore (
    input  wire clk,
    input  wire rst_n,
    input  wire din,
    output wire y             // 检测到 "1101" 后在下一拍进入 S4 输出高电平（无毛刺）
);
    // Moore 型需要 5 个状态（3 位宽）：S4 表示已完整检测到 "1101"
    localparam [2:0] S0 = 3'b000,
                     S1 = 3'b001,
                     S2 = 3'b010,
                     S3 = 3'b011,
                     S4 = 3'b100;

    reg [2:0] cs, nst;

    // 第一段：状态寄存器（必须用非阻塞 <=！）
    always @(posedge clk) begin
        if (!rst_n)
            cs <= S0;
        else
            cs <= nst;
    end

    // 第二段：次态组合逻辑
    always @* begin
        nst = cs;
        case (cs)
            S0:      nst = din ? S1 : S0;
            S1:      nst = din ? S2 : S0;
            S2:      nst = din ? S2 : S3; // 修正原笔记：已收 11 再来 1 仍是 11，应留 S2！
            S3:      nst = din ? S4 : S0;
            S4:      nst = din ? S1 : S0; // 【不允许重叠】：S4 结束本次检测，新输入 1 作为新起点 S1
                                          // 【若允许重叠】：S4 末尾已有 "1"，再来 1 构成 "11" -> nst = din ? S2 : S0;
            default: nst = S0;
        endcase
    end

    // 第三段：Moore 输出逻辑（仅取决于现态 cs，与 din 无关！）
    assign y = (cs == S4);
endmodule`
        }
      ],
      pitfalls: [
        "<strong>Mealy 4 状态误写 <code>s4</code></strong>：Mealy 只需 <code>S0~S3</code> 共 4 个状态（位宽 <code>[1:0]</code>），原笔记在 <code>S3</code> 处写了未定义的 <code>nst = s4</code>，且把 <code>din</code> 拼成 <code>bin</code>、<code>2'b10</code> 漏写 <code>b</code> 变成 <code>2'10</code>。",
        "<strong>Moore 两大隐蔽错误已修正</strong>：① 状态寄存器原笔记误用阻塞赋值 <code>cs = nst;</code>，必须改为 <code>cs &lt;= nst;</code>；② <code>S2</code>（已收 <code>11</code>）遇 <code>din=1</code> 时（收到 <code>111</code>）末尾仍是两个 1，必须自环保持 <code>S2</code>（原笔记错退回 <code>S1</code> 会导致 <code>11101</code> 漏检！）。",
        "<strong>重叠 vs 不重叠速查</strong>：题目示例 <code>1101 101 1101 → 0001 000 0001</code> 明显是<strong>不允许重叠</strong>（若允许重叠，第 7 位还会再出一次 1）。记住不重叠时 Mealy <code>S3→S0</code>、Moore <code>S4</code> 遇 1 进 <code>S1</code>；允许重叠时 Mealy <code>S3</code> 遇 1 进 <code>S1</code>、Moore <code>S4</code> 遇 1 进 <code>S2</code>！"
      ]
    },
    {
      id: "key_debounce",
      cat: "fsm",
      catLabel: "状态机与消抖",
      badge: "badge-red",
      hasTb: true,
      title: "16. 按键消抖双方案（10ms Tick 8状态 FSM & 20ms 边沿清零计数器 + Testbench）",
      summary: "彻底消除机械按键 5~20ms 弹跳抖动：方案一采用 10ms tick + 8 状态 Mealy FSM（与互动填空状态图完全对应）；方案二采用 edge_detect + 20ms 稳定计数器并附仿真代码。",
      blocks: [
        {
          label: "方案一：10ms Tick 周期 + 8 状态 Mealy 状态机（key_debounce_fsm.v）",
          code: `module key_debounce_fsm #(
    parameter M = 500_000,    // 50MHz × 10ms = 500,000（若 100MHz 设为 1_000_000）
    parameter N = 20
)(
    input  wire clk,
    input  wire rst_n,        // 同步低电平复位
    input  wire sw,           // 原始抖动按键输入
    output reg  out           // 消抖后稳定输出
);
    // 8 个状态：对应互动填空题中的 zero / wait1_1~3 / one / wait0_1~3
    localparam [2:0] ZERO  = 3'b000,
                     ZERO1 = 3'b001,
                     ZERO2 = 3'b010,
                     ZERO3 = 3'b011,
                     ONE   = 3'b100,
                     ONE1  = 3'b101,
                     ONE2  = 3'b110,
                     ONE3  = 3'b111;

    reg [2:0]   cs, nst;
    reg [N-1:0] cnt;
    reg         tick;         // 每 10ms 产生 1 个时钟宽度的滴答使能脉冲

    // 1) 10ms 计数器
    always @(posedge clk) begin
        if (!rst_n)
            cnt <= {N{1'b0}};
        else if (cnt == M - 1)
            cnt <= {N{1'b0}};
        else
            cnt <= cnt + 1'b1;
    end

    // 2) 10ms 单拍 tick 脉冲
    always @(posedge clk) begin
        if (!rst_n)
            tick <= 1'b0;
        else if (cnt == M - 1)
            tick <= 1'b1;
        else
            tick <= 1'b0;
    end

    // 3) 状态寄存器
    always @(posedge clk) begin
        if (!rst_n)
            cs <= ZERO;
        else
            cs <= nst;
    end

    // 4) 次态组合逻辑：连续 3 个 10ms tick 保持稳定（必超过 20ms）才翻转确认
    always @* begin
        nst = cs;
        case (cs)
            ZERO:  if (sw)       nst = ZERO1;
            ZERO1: if (!sw)      nst = ZERO;
                   else if (tick) nst = ZERO2;
            ZERO2: if (!sw)      nst = ZERO;
                   else if (tick) nst = ZERO3;
            ZERO3: if (!sw)      nst = ZERO;
                   else if (tick) nst = ONE;
            ONE:   if (!sw)      nst = ONE1;
            ONE1:  if (sw)       nst = ONE;
                   else if (tick) nst = ONE2;
            ONE2:  if (sw)       nst = ONE;
                   else if (tick) nst = ONE3;
            ONE3:  if (sw)       nst = ONE;
                   else if (tick) nst = ZERO;
            default:             nst = ZERO;
        endcase
    end

    // 5) Mealy 输出逻辑（在 ZERO3/ONE3 第 3 个 tick 到来当拍即刻翻转）
    always @* begin
        out = 1'b0;
        case (cs)
            ONE, ONE1, ONE2: out = 1'b1;
            ONE3:  out = (!sw && tick) ? 1'b0 : 1'b1;
            ZERO3: out = ( sw && tick) ? 1'b1 : 1'b0;
            default: out = 1'b0;
        endcase
    end
endmodule`
        },
        {
          label: "方案二：20ms 计数器 + 边沿检测清零（key_debounce_cnt.v，最简洁！）",
          code: `module key_debounce_cnt #(
    parameter M = 1_000_000,  // 50MHz × 20ms = 1,000,000（若 100MHz 设为 2_000_000）
    parameter N = 21
)(
    input  wire clk,
    input  wire rst_n,        // 低电平复位
    input  wire sw,           // 原始按键输入
    output reg  out           // 消抖后稳定输出
);
    reg  [N-1:0] cnt;
    wire         sw_edge;     // 注意：不能用关键字 edge 命名！

    // 例化双边沿检测模块：只要按键电平有任何跳变抖动，sw_edge 即拉高 1 拍
    edge_detect u_edge (
        .clk       (clk),
        .rst_n     (rst_n),
        .a         (sw),
        .a_posedge (),
        .a_negedge (),
        .a_edge    (sw_edge)
    );

    // 只要检测到按键抖动跳变就立刻清零重新计时 20ms
    always @(posedge clk or negedge rst_n) begin
        if (!rst_n)
            cnt <= {N{1'b0}};
        else if (sw_edge)
            cnt <= {N{1'b0}};
        else if (cnt == M - 1)
            cnt <= cnt;       // 稳定满 20ms 后保持，避免重复翻转
        else
            cnt <= cnt + 1'b1;
    end

    // 只有持续 20ms 无任何边沿变化，才把当前稳定的 sw 锁存输出
    always @(posedge clk or negedge rst_n) begin
        if (!rst_n)
            out <= 1'b0;
        else if (cnt == M - 1)
            out <= sw;
        else
            out <= out;
    end
endmodule`
        },
        {
          label: "仿真测试平台：key_debounce_tb.v（模拟按下抖动 → 稳定 → 松开抖动）",
          code: `\`timescale 1ns/1ps
module key_debounce_tb;
    reg  clk, rst_n, sw;
    wire out_cnt;

    // 仿真时将 20ms 计数值缩小为 10 个时钟周期（200ns）以便快速验证
    key_debounce_cnt #(.M(10), .N(4)) u_deb (
        .clk   (clk),
        .rst_n (rst_n),
        .sw    (sw),
        .out   (out_cnt)
    );

    always #10 clk = ~clk;    // 50MHz（周期 20ns）

    initial begin
        clk = 1'b0; rst_n = 1'b0; sw = 1'b0;
        #30 rst_n = 1'b1;

        // 模拟按下前机械抖动（每次跳变间隔 < 10 拍，out_cnt 应保持 0 不误触）
        #40 sw = 1'b1; #30 sw = 1'b0; #40 sw = 1'b1; #20 sw = 1'b0;
        // 稳定按下超过 10 拍 -> out_cnt 应变为 1
        #30 sw = 1'b1;
        #320;

        // 模拟松开时机械抖动（out_cnt 应保持 1 不误触）
        sw = 1'b0; #30 sw = 1'b1; #40 sw = 1'b0; #20 sw = 1'b1;
        // 稳定松开超过 10 拍 -> out_cnt 应回到 0
        #30 sw = 1'b0;
        #320 $finish;
    end
endmodule`
        }
      ],
      pitfalls: [
        "<strong>高频语法反写 <code>rst_n!</code></strong>：逻辑非运算符 <code>!</code> 必须写在变量<strong>前面</strong>（<code>if (!rst_n)</code>），原笔记两段代码共出现 5 处 <code>if (rst_n!)</code> 全部非法！",
        "<strong>方案一已修错误</strong>：<code>tick</code> 与 <code>out</code> 在 <code>always</code> 内赋值必须声明为 <code>reg</code>；<code>localparam</code> 各常量间用逗号而非分号；修正 <code>zer0 / Zer01 / zer3</code> 拼写；补齐缺失的 <code>end / endcase / endmodule</code>。",
        "<strong>方案二已修错误</strong>：① <code>wire edge;</code> 非法（<code>edge</code> 为保留字 → <code>sw_edge</code>）；② <code>if (edge = 1'b1)</code> 误用赋值号应为 <code>==</code>；③ 端口名 <code>rst</code> 与块内 <code>rst_n</code> 不一致、<code>a(sw)</code> 漏点号 → <code>.a(sw)</code>；④ <code>outo &lt;= out;</code> 笔误 → <code>out &lt;= out;</code>。"
      ]
    }
  ];

  let curCat = "all";

  function escapeHtml(str) {
    return str
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;");
  }

  window.copyVerilogBlock = function (btn, idxStr) {
    const pre = document.getElementById("vcl_code_" + idxStr);
    if (!pre) return;
    const text = pre.textContent;
    const done = () => {
      const old = btn.textContent;
      btn.textContent = "✓ 已复制";
      btn.classList.add("copied");
      setTimeout(() => {
        btn.textContent = old;
        btn.classList.remove("copied");
      }, 1500);
    };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(done).catch(() => fallbackCopy(text, done));
    } else {
      fallbackCopy(text, done);
    }
  };

  function fallbackCopy(text, cb) {
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    try { document.execCommand("copy"); } catch (_) {}
    document.body.removeChild(ta);
    cb();
  }

  window.renderCodeLib = function () {
    const container = document.getElementById("codelibList");
    if (!container) return;
    const searchEl = document.getElementById("globalSearch");
    const kw = (searchEl ? searchEl.value : "").trim().toLowerCase();

    const filtered = CODE_LIB.filter((item) => {
      if (curCat === "tb" && !item.hasTb) return false;
      if (!["all", "tb"].includes(curCat) && item.cat !== curCat) return false;
      if (kw) {
        const hay = (
          item.title + " " + item.summary + " " + item.catLabel + " " +
          item.blocks.map((b) => b.label + " " + b.code).join(" ") + " " +
          item.pitfalls.join(" ")
        ).toLowerCase();
        return hay.includes(kw);
      }
      return true;
    });

    if (!filtered.length) {
      container.innerHTML = `<div class="empty-state">没有匹配的 Verilog 模块，请切换分类或清空搜索关键词。</div>`;
      return;
    }

    container.innerHTML = filtered.map((item) => {
      const blocksHtml = item.blocks.map((b, bi) => {
        const uid = `${item.id}_${bi}`;
        return `
          <div class="vcl-code-wrap">
            <div class="vcl-code-bar">
              <span class="vcl-code-label">${b.label}</span>
              <button type="button" class="btn btn-sm vcl-copy-btn" onclick="copyVerilogBlock(this, '${uid}')">📋 复制代码</button>
            </div>
            <pre><code id="vcl_code_${uid}">${escapeHtml(b.code)}</code></pre>
          </div>
        `;
      }).join("");

      const pitfallsHtml = item.pitfalls && item.pitfalls.length
        ? `<div class="tip-box vcl-pitfall-box">
             <strong>🛠️ 原笔记手写排坑 &amp; 考场必避雷区：</strong>
             <ul class="clean-list" style="margin-top:6px;">
               ${item.pitfalls.map((p) => `<li>${p}</li>`).join("")}
             </ul>
           </div>`
        : "";

      return `
        <article class="card vcl-card">
          <div class="card-header">
            <div class="card-title">
              <span class="badge ${item.badge}">${item.catLabel}</span>
              ${item.hasTb ? `<span class="badge badge-green">含 Testbench</span>` : ""}
              <span>${item.title}</span>
            </div>
          </div>
          <p class="kp-desc">${item.summary}</p>
          ${item.diagram ? `<div class="diagram-box">${item.diagram}</div>` : ""}
          ${item.extraHtml || ""}
          ${blocksHtml}
          ${pitfallsHtml}
        </article>
      `;
    }).join("");
  };

  function initCodeLib() {
    const filterEl = document.getElementById("codelibFilters");
    if (filterEl) {
      filterEl.addEventListener("click", (e) => {
        const chip = e.target.closest(".chip");
        if (!chip) return;
        filterEl.querySelectorAll(".chip").forEach((c) => c.classList.remove("active"));
        chip.classList.add("active");
        curCat = chip.dataset.cat || "all";
        window.renderCodeLib();
      });
    }
    window.renderCodeLib();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initCodeLib);
  } else {
    initCodeLib();
  }
})();
