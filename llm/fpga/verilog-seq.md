# FPGA 与 Verilog · 标准代码库：时序逻辑（5 套）

> 原站代码库：https://just-solon.github.io/nwafu-study-hub/fpga/ ｜ 总目录：https://just-solon.github.io/nwafu-study-hub/llm/fpga/index.md

每套含模块说明、标准 Verilog-2001 代码（可含 Testbench、真值表/补充说明、考场避坑提示）。

## 7. N位二进制计数器（bin_counter）

*分类：时序逻辑 ｜ 原站编号：bin_counter*

同步复位 N 位自然溢出二进制计数器，每计满 2^N 个周期（cnt == 2^N - 1）输出 1 个时钟宽度的进位脉冲 count。

### 设计模块：bin_counter.v

```verilog
module bin_counter #(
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
endmodule
```

### 考场避坑 / 易错点

- 声明多比特向量必须写完整上下界 `reg [N-1:0] cnt;`（原笔记漏掉 `:0` 写成了 `reg [N-1]`，语法报错！）。
- 原笔记笔误修正：`assgin` → `assign`，补全了 `parameter N` 声明、`always` 块的 `end` 与模块结尾 `endmodule`。

## 8. 模M参数化计数器（mod_m_counter）

*分类：时序逻辑 ｜ 原站编号：mod_m_counter*

可自由配置计数模值 M 与位宽 N（需满足 2^N ≥ M），计数范围 0 ~ M-1，计满归零并产生单拍满值标志 count。

### 设计模块：mod_m_counter.v

```verilog
module mod_m_counter #(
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
endmodule
```

### 考场避坑 / 易错点

- 原笔记拼写纠正：`cllk` → `clk`，`pararmeter` → `parameter`，`[n-1:0]` → `[N-1:0]`（大小写必须严格一致）。
- `assign` 是独立的连续赋值语句，后面不能跟 `end`；且 `endmodule` 后面**严禁加分号**！

## 9. 50MHz 双路定时脉冲发生器（timer_50mhz）+ Testbench

*分类：时序逻辑 ｜ 含 Testbench ｜ 原站编号：timer_50mhz*

50MHz 输入下：① 每隔 1s（M1=50,000,000）输出 0.1s（M2=5,000,000）高电平脉冲 cout；② 同时生成 1MHz（M3=50）方波 fq。给出时序输出与组合输出双版本及 Testbench。

### 推荐版本（时序寄存器输出，无组合毛刺）：timer_50mhz.v

```verilog
module timer_50mhz #(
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
endmodule
```

### 对比写法（组合逻辑 assign 直接译码输出）

```verilog
// 若改用 assign 输出，端口必须声明为 output wire cout, fq（不可写 output reg！）
assign cout = (cnt1 >= M1)     ? 1'b1 : 1'b0; // M1 ~ M1+M2-1 共 M2 拍高电平
assign fq   = (cnt2 >= M3 / 2) ? 1'b1 : 1'b0; // 25 ~ 49 共 25 拍高电平（50% 占空比）
```

### 仿真测试平台：timer_50mhz_tb.v（缩小参数便于快速观察波形）

```verilog
`timescale 1ns/1ps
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
endmodule
```

### 考场避坑 / 易错点

- **数值算错坑**：原笔记 `M1 = 5*10*7` 算出来是 `350`！乘方是 `**`（`5*10**7`），更推荐直接写清晰下划线常量 `50_000_000`。
- **变量名混用坑**：原笔记声明 `cnt1` 却在块里写 `cnt`；在 `cnt2` 块里 `else if(cnt2==M3-1)` 却清零了 `cnt`；组合输出把 `fq` 拼成了 `fg`。
- **运算符优先级坑**：逻辑与必须用双符号 `&&`（原笔记单 `&` 优先级高于 `>=` 会导致条件判断错乱）；三目运算符必须是 `? 1'b1 : 1'b0`（原笔记写成了 `:1:0`）。
- **组合 vs 时序端口坑**：用 `assign` 驱动时端口必须是 `wire`，用 `always @(posedge clk)` 驱动时端口必须是 `reg`，不可在同一模块里对同一信号既 `assign` 又 `always`（否则多驱动不可综合！）。

## 10. 异步复位边沿检测电路（edge_detect）

*分类：时序逻辑 ｜ 原站编号：edge_detect*

高频复用基础子模块：利用触发器将输入信号 a 延迟一拍得到 a_dly，单周期精准检测上升沿、下降沿与双边沿。

### 设计模块：edge_detect.v

```verilog
module edge_detect (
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
endmodule
```

### 考场避坑 / 易错点

- 原笔记拼写纠正：端口 `a_nedege` → `a_negedge`，`assgin` → `assign`，`If` → `if`。
- 异步低电平复位口诀：只要复位叫 `rst_n` 且题干说是异步复位，敏感列表必须写 `always @(posedge clk or negedge rst_n)`，判断写 `if (!rst_n)`。
- 实际工程中，若 `a` 来自板外异步机械按键，建议先用两级触发器打两拍同步（`a_d0 <= a; a_d1 <= a_d0; a_d2 <= a_d1;`）再对 `a_d1` 与 `a_d2` 做边沿检测以消除亚稳态！

## 11. 16位LED流水灯（0.5s 间隔，含按键暂停/继续 3 版本 + Testbench）

*分类：时序逻辑 ｜ 含 Testbench ｜ 原站编号：led_flow*

完整收录全部 3 种写法：① 基础 0.5s 右→左循环流水灯；② 内联边沿检测实现按键暂停/继续；③ 例化 edge_detect 子模块 + 仿真 Testbench。

### 版本 A：基础 16 位流水灯（led_flow.v，50MHz 下 0.5s 间隔）

```verilog
module led_flow #(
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
endmodule
```

### 版本 B：内联按键边沿检测暂停/继续（led_flow_ctrl.v）

```verilog
module led_flow_ctrl #(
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
endmodule
```

### 版本 C：模块化例化 edge_detect（edge_led.v）+ 仿真 Testbench

```verilog
module edge_led #(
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
`timescale 1ns/1ns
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
endmodule
```

### 考场避坑 / 易错点

- **超级巨坑 `10^7`**：在 Verilog 中 `^` 是**按位异或（XOR）**不是乘方！`10^7 = 4'b1010 ^ 4'b0111 = 13`！写 50MHz 下 0.5s 必须写 `25_000_000`（或 `25 * 10**6`）。
- **保留字雷区**：`edge` 是 Verilog 语法关键字，绝不能写成 `edge_detect edge(...)`，必须改为 `u_edge`；且模块名/实例名不能含连字符（`edge-led` / `u-led` 非法）。
- **暂停边界细节**：若暂停瞬间恰好停在 `cnt == M - 1`，LED 移位条件必须加 `cnt_ctrl && (cnt == M - 1)`，否则暂停期间 LED 会一直飞转！
- 其他已修笔误：`output [15:0] LED` 缺 `reg`；`LED = 16'hFFFE` 阻塞改非阻塞 `<=`；统一修正 `ctl_dly / cnt_crl / a_negedge / .rst(rst_n)` 拼写与端口名。
