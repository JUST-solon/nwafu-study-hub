# FPGA 与 Verilog · 标准代码库：组合逻辑（6 套）

> 原站代码库：https://just-solon.github.io/nwafu-study-hub/fpga/ ｜ 总目录：https://just-solon.github.io/nwafu-study-hub/llm/fpga/index.md

每套含模块说明、标准 Verilog-2001 代码（可含 Testbench、真值表/补充说明、考场避坑提示）。

## 1. 4选1多路选择器（mux_4_1）+ Testbench

*分类：组合逻辑 ｜ 含 Testbench ｜ 原站编号：mux_4_1*

2 位选择端 s[1:0] 从 4 路输入 in0~in3 选通 1 路输出；附真值表、硬件框图、完整 Testbench 与防锁存器规范。

| s[1] | s[0] | 输出 out | 说明 |
| --- | --- | --- | --- |
| 0 | 0 | `in0` | 选通第 0 路输入 |
| 0 | 1 | `in1` | 选通第 1 路输入 |
| 1 | 0 | `in2` | 选通第 2 路输入 |
| 1 | 1 | `in3` | default 兜底选通第 3 路，彻底杜绝 Latch |

### 设计模块：mux_4_1.v（标准 Verilog-2001）

```verilog
module mux_4_1 (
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
endmodule
```

### 仿真测试平台：mux_4_1_tb.v

```verilog
`timescale 1ns/1ps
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
endmodule
```

### 考场避坑 / 易错点

- 模块名**不能以数字开头**（原笔记 `4_1_MUX` 语法非法，应改为 `mux_4_1`）。
- Verilog 严格区分大小写：`input / output / reg / wire / initial` 必须全部小写，且单引号必须为半角 `'`（不能用中文弯引号）。
- 原笔记笔误已修正：`ino` → `in0`，`edncase` → `endcase`，`s'b10` → `2'b10`。
- **防锁存器铁律**：组合逻辑 `always @*` 中，必须保证所有输入分支都给输出赋了值（写全分支 + `default` 或在块首赋默认初值）。

## 2. 3位数值比较器（comparator）

*分类：组合逻辑 ｜ 原站编号：comparator*

输入两个等宽无符号数 in1、in2，输出大于（gt）、等于（eq）、小于（lt）三路互斥标志信号，演示“块首赋初值防 Latch”技巧。

### 设计模块：comparator.v（支持参数化扩展）

```verilog
module comparator #(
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
endmodule
```

### 考场避坑 / 易错点

- 关键字 `output` 中间不能断空格（原笔记误写为 `out put`）。
- 多输出组合逻辑最容易犯的错：在 `if (in1 > in2)` 里只给 `gt=1` 而忘了给 `eq/lt` 赋值！解决办法是在 `always @*` 最开头把 `gt/eq/lt` 全部清零，后面只需把命中的那 1 路置 `1'b1`。

## 3. 3-8 译码器（decoder_3_8）

*分类：组合逻辑 ｜ 原站编号：decoder_3_8*

将 3 位二进制编码 in[2:0] 翻译为 8 位独热码（One-Hot）输出 y[7:0]，每次仅对应 1 位为高电平。

### 设计模块：decoder_3_8.v

```verilog
module decoder_3_8 (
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
endmodule
```

### 考场避坑 / 易错点

- 原笔记拼写修正：`iput` → `input`，`output eg` → `output reg`。
- 用下划线 `_` 对长二进制数每 4 位分组（如 `8'b0000_0001`）综合器会自动忽略，大幅降低考场手写少写一位 0 的概率。
- 等效精简写法（选学）：连续赋值 `assign y = 8'b0000_0001 << in;` 综合结果与 `case` 完全相同。

## 4. 8-3 普通编码器（encoder_8_3，带有效标志 valid）

*分类：组合逻辑 ｜ 原站编号：encoder_8_3*

仅当 8 位输入 in[7:0] 恰好有 1 位为 1（独热合法输入）时输出 3 位二进制码并置 valid=1，否则判非法输出 valid=0。

### 设计模块：encoder_8_3.v

```verilog
module encoder_8_3 (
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
endmodule
```

### 考场避坑 / 易错点

- 原笔记端口漏掉了 `output reg valid`，且模块名误写为 `decoder`。
- 原笔记第 4 个分支把冒号写成 `8'b0000_1000;`（分号非法），并且中间 5 个分支未写完、末尾缺少 `endcase`，现已完整补全 8 路。
- **高频致命笔误**：`default` 中原笔记写成了 `y == 3'b000;`，双等号 `==` 是逻辑比较，赋值必须用单等号 `=`！

## 5. 8-3 优先编码器（priority_encoder_8_3，casex 高位优先）

*分类：组合逻辑 ｜ 原站编号：priority_encoder_8_3*

允许输入多位同时有效，利用 casex 与无关项 ? 按从高到低优先级顺序匹配，只对最高有效位编码。

### 设计模块：priority_encoder_8_3.v

```verilog
module priority_encoder_8_3 (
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
endmodule
```

### 考场避坑 / 易错点

- 原笔记中存在多处**位宽多写 1 位**的笔误（如 `8'b001??_????`、`8'b0000_1????`、`8'b0000_00001` 均为 9 位），且次高位编码误标为 `3'b000 / 3'b001`——高位优先必须严格从 `3'b111` 逐级递减到 `3'b000`！
- 工程实践补充：综合推荐尽量用 `casez` 代替 `casex`，因为 `casex` 会把仿真中暴露 bug 的不定态 `x` 也当成无关项吞掉；考试按课件/题目要求写即可。

## 6. 7段共阴极数码管译码器（hex_to_sseg，完整 0~F）

*分类：组合逻辑 ｜ 原站编号：hex_to_sseg*

将 4 位十六进制数 in[3:0]（0~F）译码为 7 位共阴极段码 sseg[6:0]（高电平点亮，对应顺序 a~g），熄灭小数点 dp。

### 设计模块：hex_to_sseg.v（共阴极：1 亮 0 灭，位序 {a,b,c,d,e,f,g}）

```verilog
module hex_to_sseg (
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
endmodule
```

### 考场避坑 / 易错点

- 模块标识符不允许包含减号 `-`（原笔记 `hex-seg` 会被编译器当成减法报错，改为 `hex_to_sseg`）。
- 端口列表内各端口只能用**逗号 `,`** 分隔，不能写分号（原笔记 `output dp;` 非法）。
- 原笔记拼写纠正：`asssign` → `assign`；`default` 语句结尾误写成冒号 `:` 应改为分号 `;`。
- **共阴极 vs 共阳极速记**：共阴极（如本例）高电平 `1` 点亮；若是共阳极开发板（如部分 Nexys4/Basys3），将上述段码按位取反 `~sseg` 即可！
