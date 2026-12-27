# FPGA 与 Verilog · 标准代码库：状态机与消抖（2 套）

> 原站代码库：https://just-solon.github.io/nwafu-study-hub/fpga/ ｜ 总目录：https://just-solon.github.io/nwafu-study-hub/llm/fpga/index.md

每套含模块说明、标准 Verilog-2001 代码（可含 Testbench、真值表/补充说明、考场避坑提示）。

## 15. “1101” 序列检测器（Mealy 4状态 & Moore 5状态双实现）

*分类：状态机与消抖 ｜ 原站编号：seq_1101*

输入 x=11011011101 → 输出 Z=00010000001（不重叠）；完整对比 Mealy 型（输出=f(现态,输入)，快一拍）与 Moore 型（输出=f(现态)，无毛刺）。

### 实现一：Mealy 型状态机（4 状态 s0~s3，三段式，不允许重叠）

```verilog
module seq_1101_mealy (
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
endmodule
```

### 实现二：Moore 型状态机（5 状态 s0~s4，三段式，输出仅取决于现态）

```verilog
module seq_1101_moore (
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
endmodule
```

### 考场避坑 / 易错点

- **Mealy 4 状态误写 `s4`**：Mealy 只需 `S0~S3` 共 4 个状态（位宽 `[1:0]`），原笔记在 `S3` 处写了未定义的 `nst = s4`，且把 `din` 拼成 `bin`、`2'b10` 漏写 `b` 变成 `2'10`。
- **Moore 两大隐蔽错误已修正**：① 状态寄存器原笔记误用阻塞赋值 `cs = nst;`，必须改为 `cs <= nst;`；② `S2`（已收 `11`）遇 `din=1` 时（收到 `111`）末尾仍是两个 1，必须自环保持 `S2`（原笔记错退回 `S1` 会导致 `11101` 漏检！）。
- **重叠 vs 不重叠速查**：题目示例 `1101 101 1101 → 0001 000 0001` 明显是**不允许重叠**（若允许重叠，第 7 位还会再出一次 1）。记住不重叠时 Mealy `S3→S0`、Moore `S4` 遇 1 进 `S1`；允许重叠时 Mealy `S3` 遇 1 进 `S1`、Moore `S4` 遇 1 进 `S2`！

## 16. 按键消抖双方案（10ms Tick 8状态 FSM & 20ms 边沿清零计数器 + Testbench）

*分类：状态机与消抖 ｜ 含 Testbench ｜ 原站编号：key_debounce*

彻底消除机械按键 5~20ms 弹跳抖动：方案一采用 10ms tick + 8 状态 Mealy FSM（与互动填空状态图完全对应）；方案二采用 edge_detect + 20ms 稳定计数器并附仿真代码。

### 方案一：10ms Tick 周期 + 8 状态 Mealy 状态机（key_debounce_fsm.v）

```verilog
module key_debounce_fsm #(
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
endmodule
```

### 方案二：20ms 计数器 + 边沿检测清零（key_debounce_cnt.v，最简洁！）

```verilog
module key_debounce_cnt #(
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
endmodule
```

### 仿真测试平台：key_debounce_tb.v（模拟按下抖动 → 稳定 → 松开抖动）

```verilog
`timescale 1ns/1ps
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
endmodule
```

### 考场避坑 / 易错点

- **高频语法反写 `rst_n!`**：逻辑非运算符 `!` 必须写在变量**前面**（`if (!rst_n)`），原笔记两段代码共出现 5 处 `if (rst_n!)` 全部非法！
- **方案一已修错误**：`tick` 与 `out` 在 `always` 内赋值必须声明为 `reg`；`localparam` 各常量间用逗号而非分号；修正 `zer0 / Zer01 / zer3` 拼写；补齐缺失的 `end / endcase / endmodule`。
- **方案二已修错误**：① `wire edge;` 非法（`edge` 为保留字 → `sw_edge`）；② `if (edge = 1'b1)` 误用赋值号应为 `==`；③ 端口名 `rst` 与块内 `rst_n` 不一致、`a(sw)` 漏点号 → `.a(sw)`；④ `outo <= out;` 笔误 → `out <= out;`。
