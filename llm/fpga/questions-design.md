# FPGA 与 Verilog · 编程设计题（8 题，含参考答案）

> 原站：https://just-solon.github.io/nwafu-study-hub/fpga/ ｜ 总目录：https://just-solon.github.io/nwafu-study-hub/llm/fpga/index.md

## 第 1 题：8-3 优先编码器（Prio_Encoder）与 4-1 优先编码器代码编写

*原站题号：q16 ｜ 题型：编程设计题 ｜ 分值：编程*

**题目给出的材料 / 代码：**

| 输入 in[7:0] (y7..y0 对应高位到低位) | 输出 y[2:0] |
| --- | --- |
| 8'b1???_???? | 3'b111 |
| 8'b01??_???? | 3'b110 |
| 8'b001?_???? | 3'b101 |
| 8'b0001_???? | 3'b100 |
| 8'b0000_1??? | 3'b011 |
| 8'b0000_01?? | 3'b010 |
| 8'b0000_001? | 3'b001 |
| 8'b0000_0001 | 3'b000 |

**参考答案：**

**1）8-3 优先编码器（使用 `casex`）：**

```
module Prio_Encoder(in, y);
  input [7:0] in;
  output reg [2:0] y;
  always @* begin
    casex (in)
      8'b1???_????: y = 3'b111;
      8'b01??_????: y = 3'b110;
      8'b001?_????: y = 3'b101;
      8'b0001_????: y = 3'b100;
      8'b0000_1???: y = 3'b011;
      8'b0000_01??: y = 3'b010;
      8'b0000_001?: y = 3'b001;
      8'b0000_0001: y = 3'b000;
      default:      y = 3'b000; // 加上 default 防止生成锁存器
    endcase
  end
endmodule
```

**2）4 输入优先编码器（表 3.1，使用 `if-else if`）：**

```
module Prio_encoder(
  input [3:0] r,
  output reg [2:0] y
);
  always @* begin
    if (r[3])      y = 3'b100;
    else if (r[2]) y = 3'b011;
    else if (r[1]) y = 3'b010;
    else if (r[0]) y = 3'b001;
    else           y = 3'b000;
  end
endmodule
```

## 第 2 题：边沿检测模块（edge_test）代码设计

*原站题号：q17 ｜ 题型：编程设计题 ｜ 分值：编程*

**参考答案：**

**核心思想**：用触发器将输入信号 `a` 打一拍得到 `a_dly`，再与当前 `a` 做组合逻辑运算。

```
module edge_test(
  input  sys_clk,
  input  sys_rst_n,
  input  a,
  output a_posedge,
  output a_negedge,
  output a_edge
);
  reg a_dly;
  always @(posedge sys_clk or negedge sys_rst_n) begin
    if (!sys_rst_n)
      a_dly <= 1'b0;
    else
      a_dly <= a;
  end

  assign a_posedge =  a & ~a_dly; // 上升沿：现1、前0
  assign a_negedge = ~a &  a_dly; // 下降沿：现0、前1
  assign a_edge    =  a ^  a_dly; // 双边沿：前后不同（异或）
endmodule
```

## 第 3 题：Mealy 型“1101”序列检测器（不允许重叠）框图与代码设计

*原站题号：q18 ｜ 题型：编程设计题 ｜ 分值：设计*

**参考答案：**

图：Mealy 型状态机框图（输入直接影响 C2 输出）

**三段式代码（`assign` 输出版 / `always @*` 输出版二选一）：**

```
module Seq_det_mealy(
  input  clk, rstn, din,
  output y
);
  // 4个状态：s0(初始), s1(收到1), s2(收到11), s3(收到110)
  localparam [1:0] s0 = 2'b00,
                   s1 = 2'b01,
                   s2 = 2'b10,
                   s3 = 2'b11;
  reg [1:0] cs, nst;

  // 第一段：状态寄存器（时序逻辑）
  always @(posedge clk)
    if (!rstn) cs <= s0;
    else       cs <= nst;

  // 第二段：C1 次态组合逻辑（不允许重叠：s3无论输入什么都回 s0）
  always @* begin
    case (cs)
      s0: if (din) nst = s1; else nst = s0;
      s1: if (din) nst = s2; else nst = s0;
      s2: if (din) nst = s2; else nst = s3;
      s3:          nst = s0;
      default:     nst = s0;
    endcase
  end

  // 第三段：C2 输出逻辑（Mealy 型：由现态 s3 且当前输入 din==1 共同决定）
  assign y = (cs == s3) && (din == 1'b1);
endmodule
```

**易错对比：**如果题目要求**“允许重叠”**，只需把 `s3` 分支改为 `if (din) nst = s1; else nst = s0;`；本题**不允许重叠**，所以 `s3` 直接 `nst = s0`！

## 第 4 题：时钟频率为 10Hz，每 5s 产生 1s 高脉冲的设计文件与 Testbench

*原站题号：q19 ｜ 题型：编程设计题 ｜ 分值：编程*

**参考答案：**

**计算思路**：时钟 10Hz → 周期 0.1s；每 5s 共需 `5 / 0.1 = 50` 个时钟周期（`cnt` 计 0~49，需 6 位宽 `[5:0]`）；其中 1s 高脉冲占 10 个周期（如 `cnt >= 40` 时输出 1）。

```
// 设计文件 test_pulse.v
module test_pulse(
  input  clk,    // 10Hz 时钟，周期 0.1s
  input  rst_n,  // 低电平复位
  output reg out
);
  reg [5:0] cnt; // 0~49 共 50 个周期 (5s)

  always @(posedge clk or negedge rst_n) begin
    if (!rst_n) begin
      cnt <= 6'd0;
      out <= 1'b0;
    end else begin
      if (cnt == 6'd49) cnt <= 6'd0;
      else              cnt <= cnt + 6'd1;

      if (cnt >= 6'd40) out <= 1'b1; // 40~49 共 10 周期 = 1s
      else              out <= 1'b0;
    end
  end
endmodule
```

```
// 测试文件 tb_pulse.v（假设单位 1ms）
`timescale 1ms/1ms
module tb_pulse;
  reg clk, rst_n;
  wire out;

  test_pulse u_test_pulse(.clk(clk), .rst_n(rst_n), .out(out));

  // 10Hz -> 周期 100ms，每 50ms 翻转一次
  initial begin
    clk = 1'b0;
    forever #50 clk = ~clk;
  end

  initial begin
    rst_n = 1'b0;
    #100 rst_n = 1'b1;
    #6000 $finish; // 仿真 6s
  end
endmodule
```

## 第 5 题：串口发送器（uart_tx）框图、uart_tx_en / uart_tx_busy 作用及核心发送逻辑

*原站题号：q20 ｜ 题型：编程设计题 ｜ 分值：设计*

**参考答案：**

图：串口发送模块 uart_tx 接口框图

- **`uart_tx_en`（发送使能信号，输入）**：当其为高电平时，启动一次串口发送——将输入的 8 位并行数据 `uart_tx_data` 锁存进发送寄存器 `tx_data_t`，并拉高 `uart_tx_busy`。
- **`uart_tx_busy`（发送忙标志，输出）**：高电平表示当前正在发送一帧数据（通知外部暂勿覆盖新数据），并使能波特率计数器 `baud_cnt` 和位计数器 `tx_cnt`；当发送完停止位（`tx_cnt == 4'd9`）后拉低，表示空闲可接收下一字节。

```
// 核心发送逻辑：根据 tx_cnt (0~9) 给 uart_txd 赋值
always @(posedge clk or negedge rst_n) begin
  if (!rst_n)
    uart_txd <= 1'b1;
  else if (uart_tx_busy) begin
    case (tx_cnt)
      4'd0 : uart_txd <= 1'b0;         // 起始位
      4'd1 : uart_txd <= tx_data_t[0]; // 数据位 LSB
      4'd2 : uart_txd <= tx_data_t[1];
      4'd3 : uart_txd <= tx_data_t[2];
      4'd4 : uart_txd <= tx_data_t[3];
      4'd5 : uart_txd <= tx_data_t[4];
      4'd6 : uart_txd <= tx_data_t[5];
      4'd7 : uart_txd <= tx_data_t[6];
      4'd8 : uart_txd <= tx_data_t[7]; // 数据位 MSB
      4'd9 : uart_txd <= 1'b1;         // 停止位
      default : uart_txd <= 1'b1;
    endcase
  end else
    uart_txd <= 1'b1;                  // 空闲高电平
end
```

## 第 6 题：设计 4选1 多路选择器（防锁存器）与 3位数值比较器（gt / eq / lt）并写 Testbench

*原站题号：q26 ｜ 题型：编程设计题 ｜ 分值：15分*

**参考答案：**

**（完整代码与排坑详解亦收录于本网站「💻 Verilog 代码库」第 1~2 题）**

```
module mux_4_1 (
    input  wire [1:0] s,
    input  wire       in0, in1, in2, in3,
    output reg        out
);
    always @* begin
        case (s)
            2'b00:   out = in0;
            2'b01:   out = in1;
            2'b10:   out = in2;
            default: out = in3; // 覆盖全部情况，杜绝锁存器
        endcase
    end
endmodule

module comparator (
    input  wire [2:0] in1, in2,
    output reg        gt, eq, lt
);
    always @* begin
        gt = 1'b0; eq = 1'b0; lt = 1'b0; // 块首统一赋初值防 Latch！
        if (in1 > in2)      gt = 1'b1;
        else if (in1 < in2) lt = 1'b1;
        else                eq = 1'b1;
    end
endmodule
```

## 第 7 题：设计 50MHz 下 16 位 0.5s 流水灯（复位从右向左流水，支持按键按下暂停/再按继续）

*原站题号：q27 ｜ 题型：编程设计题 ｜ 分值：15分*

**参考答案：**

**核心思路**：50MHz 下 0.5s 对应 `M = 25_000_000`（位宽 26）；打拍检测按键 `ctrl` 下降沿翻转运行标志 `cnt_ctrl`；暂停时计数器与 LED 同步保持。

```
module led_flow_ctrl #(
    parameter M = 25_000_000, N = 26
)(
    input  wire        clk, rst_n, ctrl,
    output reg  [15:0] led
);
    reg  ctrl_dly, cnt_ctrl;
    reg  [N-1:0] cnt;
    wire ctrl_negedge = ~ctrl & ctrl_dly;

    always @(posedge clk or negedge rst_n)
        if (!rst_n) ctrl_dly <= 1'b1; else ctrl_dly <= ctrl;

    always @(posedge clk or negedge rst_n)
        if (!rst_n)            cnt_ctrl <= 1'b1;
        else if (ctrl_negedge) cnt_ctrl <= ~cnt_ctrl;

    always @(posedge clk or negedge rst_n)
        if (!rst_n)            cnt <= 0;
        else if (!cnt_ctrl)    cnt <= cnt;
        else if (cnt == M - 1) cnt <= 0;
        else                   cnt <= cnt + 1'b1;

    always @(posedge clk or negedge rst_n)
        if (!rst_n)                       led <= 16'hFFFE;
        else if (cnt_ctrl && cnt == M-1)  led <= {led[14:0], led[15]};
endmodule
```

## 第 8 题：设计 Moore 型三段式“1101”序列检测器（不允许重叠）并说明与 Mealy 型的差异

*原站题号：q28 ｜ 题型：编程设计题 ｜ 分值：15分*

**参考答案：**

**关键区别**：Moore 型输出仅取决于现态 `cs`（无毛刺、晚一拍），需要 **5 个状态（S0~S4）**；注意 `S2`（已收 11）再来 1 仍停留在 `S2`！

```
module seq_1101_moore (
    input  wire clk, rst_n, din,
    output wire y
);
    localparam [2:0] S0=3'd0, S1=3'd1, S2=3'd2, S3=3'd3, S4=3'd4;
    reg [2:0] cs, nst;

    always @(posedge clk)
        if (!rst_n) cs <= S0; else cs <= nst;

    always @* begin
        nst = cs;
        case (cs)
            S0:      nst = din ? S1 : S0;
            S1:      nst = din ? S2 : S0;
            S2:      nst = din ? S2 : S3; // 111 末尾仍是 11 -> 留 S2
            S3:      nst = din ? S4 : S0;
            S4:      nst = din ? S1 : S0; // 不重叠；若允许重叠改为 din ? S2 : S0
            default: nst = S0;
        endcase
    end

    assign y = (cs == S4); // Moore 输出仅依赖现态 cs
endmodule
```
