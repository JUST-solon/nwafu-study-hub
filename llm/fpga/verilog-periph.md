# FPGA 与 Verilog · 标准代码库：综合外设（3 套）

> 原站代码库：https://just-solon.github.io/nwafu-study-hub/fpga/ ｜ 总目录：https://just-solon.github.io/nwafu-study-hub/llm/fpga/index.md

每套含模块说明、标准 Verilog-2001 代码（可含 Testbench、真值表/补充说明、考场避坑提示）。

## 12. PWM 呼吸灯（breath_led，三级级联计数器 + 双原理图）

*分类：综合外设 ｜ 原站编号：breath_led*

固定 2ms PWM 周期下，通过 2us → 2ms → 2s 三级计数器让占空比从 0%→100% 渐亮再 100%→0% 渐暗，周期 4 秒完整呼吸。

### 设计模块：breath_led.v（50MHz 系统时钟，完整可综合）

```verilog
module breath_led #(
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
endmodule
```

### 考场避坑 / 易错点

- **原笔记致命逻辑错误已修复**：LED 输出块的 `else` 分支原笔记错写成了 `else inc_flag = inc_dec_flag;`（既拼错变量名，又没把 `led` 清零，会导致 LED 常亮且构成多驱动！），正确必须写 `else led <= 1'b0;`。
- 原笔记多处笔误已修正：`incC_dec_flag` / `inc_flag` → `inc_dec_flag`；`output led` → `output reg led`；`[n1-1]` 补全 `:0`；时序块内 `=` 全部改为非阻塞 `<=`；`&` 改为 `&&` 并加括号防优先级出错。

## 13. 8位数码管动态扫描电路（sseg_scan_hex）

*分类：综合外设 ｜ 原站编号：sseg_scan_hex*

复用 1 组 7 段段选线 sseg[6:0] + 8 位片选线 an[7:0]，取计数器高 3 位高速轮询 8 位数码管，配合 sseg_select 掩码关闭无需显示的位。

### 设计模块：sseg_scan_hex.v（完整 8 位扫描 + 0~F 译码）

```verilog
module sseg_scan_hex #(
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
endmodule
```

### 考场避坑 / 易错点

- 原笔记位切片写成了 `cnt[N-1, n-3]`（逗号非法且大小写不一致），正确必须用冒号：`cnt[N-1:N-3]`。
- 原笔记端口多处错误：`ho` → `h0`；`[7:0}` 花括号错；输出小数点 `dp` 每次仅输出当前选通位的 1 bit，应为 `output reg dp`（而非 8 位）；段码 `sseg` 为 7 位不能赋 8 位值 `8'b1111_1110`。
- `an` 与 `sseg_select` 极性说明：常用开发板位选 `an` 低有效，故选中位为 `0`（如 `8'b1111_1110`），与 `sseg_select`（如只用低 3 位时填 `8'b1111_1000`）按位或 `|` 即可把高 5 位强制拉高关闭！

## 14. 00.0 ~ 99.9 秒表（双方案：单模块级联进位 & 多模块参数化例化）

*分类：综合外设 ｜ 原站编号：stopwatch*

同步清零 rst_n 返回 00.0，拨码开关 go 控制开始/暂停；完整对比考试 15 分论述大题要求的两种硬件架构并接 8 位数码管显示。

### 方案一（推荐）：单模块同步级联进位（watch + watch_top）

```verilog
module watch #(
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
endmodule
```

### 方案二：多模块参数化独立例化（watch_unit + sseg_scan_top）

```verilog
// 通用 1 位 BCD 计数子模块（通过参数 M 决定本位每计数 1 次所需时钟拍数）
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
endmodule
```

### 考场避坑 / 易错点

- **方案一原笔记 4 大严重 Bug 已全修**：① 写了两个独立的 `always` 同时给 `d0` 赋值（构成**多驱动不可综合**！）；② `d0` 第二个块漏掉 `cnt==M-1` 会每个时钟都加 1；③ `d1&&9` 漏写等号、`d1+!` 笔误；④ `d2` 块把目标寄存器写成了 `d1 <= d2 + 1` 且漏掉 `d0==9` 条件！
- **方案二原笔记 Bug 已修**：例化 `u_watch2 / u_watch3` 时漏接了 `.go(go)` 会导致按下暂停后秒位还在走；端口连接 `.sseg(.sseg)` 多了点号；且**顶层输出若直接连子模块输出端口，必须声明为 `output wire`，绝不能写 `output reg`**！
- **架构对比（15 分论述必背）**：方案一仅需 1 个计数器、硬件资源最省且三位严格同拍进位；方案二结构模块化清晰，但每个单元都要独立做超大位宽计数器（多消耗触发器资源）。
