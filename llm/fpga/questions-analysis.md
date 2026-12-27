# FPGA 与 Verilog · 分析题（6 题，含参考答案）

> 原站：https://just-solon.github.io/nwafu-study-hub/fpga/ ｜ 总目录：https://just-solon.github.io/nwafu-study-hub/llm/fpga/index.md

## 第 1 题：分析下列双 always 块代码能否进行综合，说明原因及改法

*原站题号：q12 ｜ 题型：分析题 ｜ 分值：15分*

**题目给出的材料 / 代码：**

```
output reg y;
input a, b, clear;
...
always @*
  if (clear) y = 1'b0;
always @*
  y = a & b;
```

**参考答案：**

**结论：不能进行综合！**

- **原因**：尽管该代码语法正确、可以仿真，但在两个不同的 `always` 块中同时对同一个变量 `y` 赋值，构成了**多驱动（Multiple Drivers）**——意味着 `y` 同时是两块独立电路的输出。现实中没有物理电路能支持同一根信号线被两个输出端同时驱动更新，因此无法综合。（此外第一个块还缺少 `else` 分支，易引起锁存器语义问题。）
- **正确改法**：必须把对 `y` 的所有赋值逻辑合并写入**同一个 `always` 块**中：
  ```
  always @* begin
    if (clear) y = 1'b0;
    else       y = a & b;
  end
  ```

## 第 2 题：数码管扫描电路（sseg_scan_display）的逻辑框图及各模块作用

*原站题号：q13 ｜ 题型：分析题 ｜ 分值：15分*

**参考答案：**

图：sseg_scan_display 数码管动态扫描电路逻辑框图

- **输入信号**：`clk`、`rstn` 为时钟与复位；`hex0~hex7`（每组 4 位）是 8 个数码管要显示的十六进制数据；`[7:0] dp_in` 控制 8 个小数点；`[7:0] sseg_select` 用于人为控制哪几个数码管允许点亮（与位选信号相或后输出给 `an`，避免用不上 8 位时多余位乱亮）。
- **计数器**：对系统时钟分频计数，取其**高三位**作为扫描选择判断信号（000~111 循环），实现快速轮流扫描。
- **选择电路（多路选择器）**：根据计数器高三位，每次选通对应的位选 `[7:0] an`、对应的小数点 `dp`，以及对应的 4 位待显示数据 `hex_i` 送往译码电路。
- **译码电路**：将选出的 4 位二进制数译码为 7 段数码管段选信号 `[6:0] sseg`。

## 第 3 题：代码排错：判断下列模块哪里有问题

*原站题号：q14 ｜ 题型：分析题 ｜ 分值：15分*

**题目给出的材料 / 代码：**

```
module test(input clk, rst, output reg [3:0] cnt);
  input clk, rst;
  reg [3:0] cnt;
  always @(posedge clk) begin
    if (!rst) cnt = 4'b0000;
    else      cnt = 4'b0001;
  end
endmodule
```

**参考答案：**

- **主要错误（必答）**：**重复定义端口/变量**！模块采用了 ANSI-C 风格端口列表，已经在括号内声明了 `input clk, rst` 和 `output reg [3:0] cnt`，模块内部又重复声明了一次 `input clk, rst;` 和 `reg [3:0] cnt;`，编译会报错。
- **加分规范点**：在时序逻辑 `always @(posedge clk)` 块内应推荐使用**非阻塞赋值 `<=`** 而不是阻塞赋值 `=`。

## 第 4 题：仿真分析：① 仿真文件改成 8 位但综合后计数器仍为 4 位的原因；② testbench 没写 initial 块导致 clk/rst/out 全为不定态 x 的原因

*原站题号：q15 ｜ 题型：分析题 ｜ 分值：15分*

**题目给出的材料 / 代码：**

```
// testbench.v 片段（无 initial 块）
module tb_test;
  reg clk, rst;
  wire [3:0] out;
  test u_test(.clk(clk), .rst(rst), .out(out));
endmodule
```

**参考答案：**

- **问题①原因**：仿真文件（testbench）只是用于提供测试激励的平台，将其中信号位宽改为 8 位仅仅改变了仿真侧的测试连线位宽，**无权也无法修改被测设计文件（DUT）内部的硬件结构**，综合工具只综合设计文件，因此计数器依然是 4 位。
- **问题②原因**：在 Verilog 中 `reg` 变量默认初始值为不定态 `x`。该 testbench 中**没有使用 `initial begin ... end` 语句给 `clk`、`rst` 赋初值及产生激励**，输入端无有效驱动，导致 `clk`、`rst` 始终为 `x`，复位和时钟边沿都无法触发，输出 `out` 也一直为不定态 `x`。

## 第 5 题：分析两级打拍电路误用阻塞赋值（=）的后果，并对比状态机二进制编码与独热码（One-Hot）

*原站题号：q24 ｜ 题型：分析题 ｜ 分值：15分*

**题目给出的材料 / 代码：**

```
always @(posedge clk) begin
    a = din;
    b = a;   // 错误地使用了阻塞赋值 "="
end
```

**参考答案：**

**1）阻塞赋值误用后果分析：**

- 因为 `=` 顺序立即生效，时钟沿到来时 `a` 立刻获得 `din`，紧接着 `b = a` 也直接拿到了本拍的 `din`；综合工具会把原想实现的两级触发器移位链化简合并为**同一拍采样的单级触发器**（`a` 与 `b` 波形完全重合！）。
- **正确改法**：时序块内一律改为非阻塞赋值 `a <= din; b <= a;`，确保右侧并行读取旧值，综合为两级串联 D 触发器。

**2）状态编码对比（FPGA 选型）：**

- **二进制编码（Binary）**：N 个状态只需 `ceil(log2 N)` 个 FF，节省触发器但次态/输出译码组合逻辑深；
- **独热码（One-Hot）**：N 个状态用 N 个 FF（每态仅 1 位为 1），状态译码只需判单比特、组合延迟极短、速度最快，**最契合触发器资源丰富的 FPGA！**

## 第 6 题：考场手写 Verilog 经典排错：找出下方 5 处严重语法与综合错误并逐一改正

*原站题号：q25 ｜ 题型：分析题 ｜ 分值：15分*

**题目给出的材料 / 代码：**

```
module 4_led #(parameter M = 10^7)(
    input clk, rst_n, ctrl,
    output [15:0] led
);
    wire edge;
    edge_detect edge(.clk(clk), .rst_n(rst_n), .a(ctrl), .a_edge(edge));
    always @(posedge clk or negedge rst_n) begin
        if (rst_n!) led = 16'hFFFE;
        else led <= {led[14:0], led[15]};
    end
endmodule;
```

**参考答案：**

1. **非法模块名**：`4_led` 以数字开头非法 → 改为 `led_4`。
2. **`10^7` 算术陷阱**：`^` 是按位异或（`10^7 = 13`）不是乘方 → 改为 `10_000_000` 或 `10**7`。
3. **端口缺 `reg`**：`led` 在 `always` 块中被赋值 → 必须声明 `output reg [15:0] led`。
4. **保留关键字冲突**：`edge` 是 Verilog 关键字，既不能做线网名也不能做实例名 → 改为 `wire ctrl_edge;` 与 `edge_detect u_edge(...)`。
5. **逻辑非反写 + 阻塞混用 + 多余分号**：`if (rst_n!)` 改为 `if (!rst_n)`；复位行 `=` 改为 `<=`；`endmodule` 结尾**删除分号**！
