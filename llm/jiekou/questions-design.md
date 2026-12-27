# 微机原理与接口技术 · 设计题（18 题，含参考答案）

> 原站：https://just-solon.github.io/nwafu-study-hub/jiekou/ ｜ 总目录：https://just-solon.github.io/nwafu-study-hub/llm/jiekou/index.md

## 第 1 题：综合设计 ①：8253（DDF0H~DDF3H）+ 8259A 级联产生定时中断（画图 + 初始化 + ISR）

*原站题号：q11 ｜ 题型：设计题 ｜ 标签：2023真题/试题讲解*

**题目给出的材料：**

**题意**：8253 端口地址 `DDF0H~DDF3H`，计数器 0 方式 3，`CLK0=1MHz`，输出 `OUT0=1kHz` 方波；计数器 1 方式 4，用 `OUT0` 作计数脉冲，计数值 500；计到 0 向 CPU 发中断请求，CPU 响应中断后在中断服务程序中重新写入 500 继续计数。要求：① 画出硬件连接图；② 编写 8253、8259A 初始化、中断向量设置与 ISR。

**参考答案：**

图：8253 通道 0/1 级联 + 8259A IR0 定时中断硬件框图

**参数计算：**

- 通道 0：`N0 = 1MHz / 1kHz = 1000 = 03E8H`；控制字（通道0、16位、方式3、二进制）= `00110110B = 36H`；端口 `DDF0H`。
- 通道 1：`N1 = 500 = 01F4H`；控制字（通道1、16位、方式4、二进制）= `01111000B = 78H`；端口 `DDF1H`。（注：2023真题代码误写 `01110100B=74H` 为方式2，按题意方式 4 严格应为 **78H**！）
- 8259A（设偶地址 `20H`、奇地址 `21H`，类型号 `E0H~E7H`，接 IR0）：`ICW1=13H`（单片、边沿、需ICW4）、`ICW2=E0H`、`ICW4=01H`。

```
; 1. 初始化 8253（控制口 DDF3H，通道0 DDF0H，通道1 DDF1H）
MOV DX, 0DDF3H
MOV AL, 36H          ; 通道0，方式3，16位二进制
OUT DX, AL
MOV DX, 0DDF0H
MOV AX, 1000         ; 03E8H：先写低字节 E8H，再写高字节 03H
OUT DX, AL
MOV AL, AH
OUT DX, AL

MOV DX, 0DDF3H
MOV AL, 78H          ; 通道1，方式4，16位二进制
OUT DX, AL
MOV DX, 0DDF1H
MOV AX, 500          ; 01F4H：先写低字节 F4H，再写高字节 01H
OUT DX, AL
MOV AL, AH
OUT DX, AL

; 2. 初始化 8259A（20H 偶地址, 21H 奇地址）
CLI
MOV AL, 13H          ; ICW1：边沿、单片、需ICW4
OUT 20H, AL
MOV AL, 0E0H         ; ICW2：中断类型号 E0H~E7H
OUT 21H, AL
MOV AL, 01H          ; ICW4：8086、非自动EOI、全嵌套
OUT 21H, AL
MOV AL, 0FEH         ; OCW1：仅开放 IR0 (可选)
OUT 21H, AL

; 3. 写入类型号 E0H 的中断向量
MOV AX, 0
MOV ES, AX
MOV DI, 0E0H * 4
MOV AX, OFFSET ISR_PROC
MOV ES:[DI], AX
MOV AX, SEG ISR_PROC
MOV ES:[DI+2], AX
STI
MAIN_LOOP: JMP MAIN_LOOP

; 4. 中断服务子程序
ISR_PROC PROC FAR
  PUSH AX
  PUSH DX
  MOV DX, 0DDF1H     ; 重装计数器 1 初值 500
  MOV AX, 500
  OUT DX, AL
  MOV AL, AH
  OUT DX, AL
  MOV AL, 20H        ; 向 8259A 偶地址发一般 EOI
  OUT 20H, AL
  POP DX
  POP AX
  IRET
ISR_PROC ENDP
```

**避坑提醒：**① 注意 `MOV DX, 0DDF3H`（课件 Slide 7 把第一行控制口笔误写成 DDF0H，实际应为控制口 DDF3H！）；② EOI 命令 `20H` 是 `OCW2`，必须写给 **8259A 偶地址（A0=0）**，千万别写错成奇地址！

## 第 2 题：综合设计 ②：【例 8-7】8253 计数器 2 + 8255A 控制扬声器发 500Hz 声音（按 Esc 停止）

*原站题号：q12 ｜ 题型：设计题 ｜ 标签：复习重点附图*

**题目给出的材料：**

**题意（《接口复习重点》唯一附图！）**：用 8253 计数器 2 控制扬声器发出 500Hz 声音，按 Esc 键停止。已知 `CLK2 = 1.193MHz`，8253 地址 `40H~43H`，8255A 地址 `60H~63H`。PB0 控制 GATE2（PB0=1 计数），PB1 控制输出与门开关（PB1=1 发声）。

**参考答案：**

图：例 8-7 8253 通道 2 + 8255A 控制扬声器硬件电路图

- **计数初值**：`N = 1,193,000 / 500 = 2386`（`0952H`）。
- **8253 控制字**：通道 2（10）、16 位先低后高（11）、方式 3 方波（011）、二进制（0）→ `10110110B = B6H`，写控制口 `43H`；初值写通道 2 口 `42H`。
- **8255A 控制**：读 `61H`（PB 口），与 `03H` 相或（使 `PB1=1, PB0=1`）开启计数和发声；按下 Esc（ASCII `1BH`）后与 `0FCH` 相与（使 `PB1=0, PB0=0`）关闭发声。

```
; 1. 初始化 8253 通道 2
MOV AL, 0B6H        ; 通道2，先低后高，方式3，二进制
OUT 43H, AL
MOV AX, 2386        ; 1.193MHz / 500Hz = 2386
OUT 42H, AL         ; 先送低 8 位
MOV AL, AH
OUT 42H, AL         ; 再送高 8 位

; 2. 打开 8255A PB0(GATE2) 和 PB1(输出开关)
IN  AL, 61H
OR  AL, 03H         ; PB1=1, PB0=1，开始发 500Hz 声音
OUT 61H, AL

; 3. 等待按下 Esc 键 (1BH)
WAIT_ESC:
  MOV AH, 01H       ; DOS 键盘输入检测
  INT 21H
  CMP AL, 1BH       ; 是否 Esc 键？
  JNE WAIT_ESC

; 4. 关闭发声
IN  AL, 61H
AND AL, 0FCH        ; PB1=0, PB0=0，停止发声
OUT 61H, AL
```

## 第 3 题：综合设计 ③：8255A（C0H~C3H）+ 8253（C8H~CBH）开关控制 LED 0.5s 亮/0.5s 灭

*原站题号：q13 ｜ 题型：设计题 ｜ 标签：试题讲解原题*

**题目给出的材料：**

**题意**：查询 8255A 的 PA0 开关，用 PB0 控制 8253 的 GATE；8253 输入 `CLK = 2MHz`，输出驱动 LED 以 0.5s 亮、0.5s 灭（即 1Hz 方波）闪烁。8255 地址 `C0H~C3H`，8253 地址 `C8H~CBH`。

**参考答案：**

- **8255A 控制字**：A 口方式 0 输入、B 口方式 0 输出、C 口输入 → `10011001B = 99H`（写 `C3H`）。
- **8253 级联分频**：总分频系数 `2MHz / 1Hz = 2×10⁶`，单通道最大 65536 不够，必须两级级联：通道 0 计 `1000`（方式 2/3，BCD 控制字 `35H` 或二进制 `36H`），通道 1 计 `2000`（方式 3 方波，BCD 控制字 `77H` 或二进制 `76H`）。

```
; 初始化 8255A (控制口 0C3H)
MOV AL, 99H
OUT 0C3H, AL

; 初始化 8253 通道 0 (方式2 BCD, 初值 1000 -> 1000H)
MOV AL, 35H
OUT 0CBH, AL
MOV AL, 00H
OUT 0C8H, AL
MOV AL, 10H
OUT 0C8H, AL

; 初始化 8253 通道 1 (方式3 BCD, 初值 2000 -> 2000H)
MOV AL, 77H
OUT 0CBH, AL
MOV AL, 00H
OUT 0C9H, AL
MOV AL, 20H
OUT 0C9H, AL

; 查询 PA0 控制 PB0 (GATE)
CHECK:
  IN   AL, 0C0H      ; 读 PA 口
  TEST AL, 01H       ; 检测 PA0
  JZ   LED_ON        ; 假设低电平开关按下
  MOV  AL, 00H       ; 关闭 GATE (PB0=0)
  OUT  0C1H, AL
  JMP  CHECK
LED_ON:
  MOV  AL, 01H       ; 打开 GATE (PB0=1)
  OUT  0C1H, AL
  JMP  CHECK
```

## 第 4 题：综合设计 ④：8255A（A0H~A3H）+ 8259A（A8H~A9H）按键触发 IR7 中断输出 00111100B

*原站题号：q14 ｜ 题型：设计题 ｜ 标签：试题讲解原题*

**题目给出的材料：**

**题意**：8255 PA0 按键产生上升沿中断接入 8259 IR7；响应中断后向 8255 PB 口输出 `00111100B`。8255 地址 `A0H~A3H`，8259 地址 `A8H~A9H`；中断类型号 `A0H~A7H`，完全嵌套，一般 EOI，屏蔽 IR0~IR4。

**参考答案：**

- **8255A**：A 方式 0 输入、B 方式 0 输出 → `99H`（写 `A3H`）。
- **8259A**（偶地址 `A8H`，奇地址 `A9H`）： `ICW1 = 13H`（边沿、单片、需ICW4，写 A8H）； `ICW2 = 0A0H`（类型号 A0H~A7H，故 IR7 为 **0A7H**，写 A9H）； `ICW4 = 01H`（8086、全嵌套、非自动EOI，写 A9H）； `OCW1 = 00011111B = 1FH`（屏蔽 IR0~IR4，开放 IR5~IR7，写 A9H）； 中断结束 `OCW2 = 20H`（一般 EOI，写 A8H）。

```
; 1. 初始化 8255A
MOV AL, 99H
OUT 0A3H, AL

; 2. 填类型号 0A7H 的中断向量表
CLI
CLD
MOV AX, 0
MOV ES, AX
MOV DI, 4 * 0A7H
MOV AX, OFFSET INTPROC
STOSW
MOV AX, SEG INTPROC
STOSW

; 3. 初始化 8259A (A8H 偶, A9H 奇)
MOV AL, 13H          ; ICW1 -> A8H
OUT 0A8H, AL
MOV AL, 0A0H         ; ICW2 -> A9H (IR0~IR7 -> A0H~A7H)
OUT 0A9H, AL
MOV AL, 01H          ; ICW4 -> A9H
OUT 0A9H, AL
MOV AL, 1FH          ; OCW1 -> A9H (屏蔽 IR0~IR4)
OUT 0A9H, AL
STI

WAIT_LOOP: JMP WAIT_LOOP

; 4. 中断服务子程序
INTPROC PROC FAR
  PUSH AX
  MOV AL, 00111100B
  OUT 0A1H, AL       ; 输出到 8255 PB 口
  MOV AL, 20H        ; 发一般 EOI 到 8259A 偶地址 A8H
  OUT 0A8H, AL
  POP AX
  IRET
INTPROC ENDP
```

**注意修正课件笔误：**原课件 Slide 20~22 中把 A8/A9 奇偶口写反了、把 0A7H 漏写成 07H、把 ES 拼成 EX，上面代码已全部修正为标准正确写法！

## 第 5 题：综合设计 ⑤：8253 + 8251A 异步串行接口初始化与查询收发（1200bps, K=16）

*原站题号：q15 ｜ 题型：设计题 ｜ 标签：串口必看*

**题目给出的材料：**

**题意**：8251A 异步方式，1200bps，波特率因子 16，8 位数据，1 位停止，无校验。8253 端口 `A0H~A6H`（CLK0=2MHz），8251A 端口 `B0H`（数据）、`B2H`（控制/状态）。

**参考答案：**

- **8253 初值**：`TxC = RxC = 1200 × 16 = 19200Hz` → `N = 2,000,000 / 19200 ≈ 104`（只写低 8 位即可，控制字 `00010110B = 16H` 或 16 位 `36H`）。
- **8251A 初始化顺序**：先写 3 个 00H + 复位字 `40H`（确保进入方式字状态）→ 写**方式字**`01001110B = 4EH`（1位停止 `01`、无校验 `00`、8位数据 `11`、因子×16 `10`）→ 写**操作命令字**`00010101B = 15H`（或 `45H` 含清错，允许收发 RXE=1, TXEN=1）。
- **查询状态位**：读 `B2H`，`D0 (TxRDY) = 1` 允许发送；`D1 (RxRDY) = 1` 表示收到数据可读。

```
; 初始化 8253 通道 0 提供 19.2kHz 时钟
MOV AL, 36H
OUT 0A6H, AL
MOV AL, 104
OUT 0A0H, AL
MOV AL, 0
OUT 0A0H, AL

; 初始化 8251A (控制/状态口 B2H，数据口 B0H)
MOV AL, 4EH          ; 方式字：1停止、无校验、8数据、×16
OUT 0B2H, AL
MOV AL, 15H          ; 命令字：清错误标志、允许接收和发送
OUT 0B2H, AL

; 查询发送子程序（发送 BL 中字符）
SEND_CHAR:
  IN   AL, 0B2H
  TEST AL, 01H       ; 检查 D0 = TxRDY
  JZ   SEND_CHAR
  MOV  AL, BL
  OUT  0B0H, AL
  RET

; 查询接收子程序（结果存 AL）
RECV_CHAR:
  IN   AL, 0B2H
  TEST AL, 02H       ; 检查 D1 = RxRDY
  JZ   RECV_CHAR
  IN   AL, 0B0H
  RET
```

## 第 6 题：8086 16 位 RAM 扩展设计：用 2 片 62256（32K×8）构成 64KB 内存（起始地址 20000H）

*原站题号：j22 ｜ 题型：设计题 ｜ 标签：第5章*

**参考答案：**

1. **容量与芯片分组**：`64KB = 32K 字`，需 2 片 62256：**偶地址体（低体）**接数据总线 `D0~D7`，**奇地址体（高体）**接 `D8~D15`。
2. **片内地址线连接（跳开 A0！）**：32KB 芯片有 15 根地址线 `A14~A0`，分别接 CPU 的 **`A15~A1`**！
3. **高位地址译码**：地址范围 `20000H ~ 2FFFFH`，高位 `A19~A16 = 0010B` 保持不变，且访存 `M/IO# = 1`，译码产生低有效组片选 `CS_group#`。
4. **RAM 奇偶体独立读写选通（与 ROM 的最大区别！）**：
  • 偶片片选：`CS_even# = CS_group# OR A0`（仅当 `A0=0` 时选中偶片写低字节或整字）；
  • 奇片片选：`CS_odd# = CS_group# OR BHE#`（仅当 `BHE#=0` 时选中奇片写高字节或整字）；
  • 两片 `OE#` 均接 `MEMR#`，`WE#` 均接 `MEMW#`。

## 第 7 题：8255A 方式 1 选通中断输出握手流程（OBF# / ACK# / INTR）与 BSR 置位开中断编程

*原站题号：j23 ｜ 题型：设计题 ｜ 标签：第7章*

**参考答案：**

**1）A 口方式 1 输出 4 步硬件握手流程：**

1. CPU 执行 `OUT` 将字节写入 A 口输出锁存器，硬件自动拉低 **`OBF# = 0`（PC7）**通知外设“数据已备好”，同时清除 `INTR`；
2. 外设检测到 `OBF# = 0` 后取走数据，并回送负脉冲应答信号 **`ACK# = 0`（PC6）**；
3. 8255A 收到 `ACK#` 后自动将 `OBF#` 恢复为高电平 `1`；
4. 若内部中断允许触发器 **`INTE_A = 1`（由 PC6 按位置 1 控制！）**，8255A 立即拉高 **`INTR = 1`（PC3）**向 CPU 申请下一次发送中断！

**2）初始化与 BSR 开中断汇编（设控制口 63H）：**

```
; 方式字：A口方式1输出(1 01 0 0 0 0 0 B = A0H)
MOV AL, 0A0H
OUT 63H, AL
; BSR 置位控制字（D7=0）：将 PC6(位号110)置1(D0=1)以开放 INTE_A -> 0000_1101B = 0DH
MOV AL, 0DH
OUT 63H, AL
```

## 第 8 题：【第4次作业 第5章 8、9题】8086 奇地址体写 1 字节控制信号 & 16KB ROM(2764) + 16KB RAM(6264) 存储器译码设计

*原站题号：hw09 ｜ 题型：设计题 ｜ 标签：书面作业 · 第4次*

**参考答案：**

**一、第 5 章第 8 题：8086 向存储器奇地址体写 1 字节数据时的有效控制信号与电平：**

| 控制信号 | 有效逻辑电平 | 作用说明 |
| --- | --- | --- |
| `M/IO#` | **高电平（1）** | 指示当前访问存储器而非 I/O 端口 |
| `WR#` | **低电平（0）** | 存储器写有效（此时 `RD# = 1` 无效） |
| `BHE#` | **低电平（0）** | 选通高 8 位数据总线 D15~D8（奇地址存储体） |
| `A0` | **高电平（1）** | 屏蔽低 8 位偶地址存储体（仅访问奇地址） |
| `DT/R#` / `DEN#` | **1 / 0** | 数据发送方向（CPU→RAM），数据收发器允许有效 |

**二、第 5 章第 9 题：用 2764（8K×8）、6264（8K×8）与 74LS138 构成 16KB ROM（F0000H起）和 16KB RAM（C0000H起）（8086 最小模式）：**

- **芯片数量与体组织**：每片 8KB，16KB 需 **2 片**并联构成 16 位奇/偶存储体（偶体接 D7~D0，片选加 `A0=0`；奇体接 D15~D8，片选加 `BHE#=0`）。片内地址线为 `A13～A1`（共 13 根 = 8K 字单元 = 16KB）。
- **地址范围精确推算**：
  • **16KB ROM（2 片 2764）**：`16KB = 4000H` → **`F0000H ～ F3FFFH`**（`A19..A14 = 1111 00B`）。
  • **16KB RAM（2 片 6264）**：`16KB = 4000H` → **`C0000H ～ C3FFFH`**（`A19..A14 = 1100 00B`）。
- **74LS138 译码连线方案**：
  • 使能端：`G1 = A19 & A18 & M/IO#`（保证处于 C0000H~FFFFFH 内存区）；`G2A# = A15`、`G2B# = A14`（要求 `A15=0, A14=0`）。
  • 选择输入：`C = A17`、`B = A16`、`A = 0`（或令 `C=A18, B=A17, A=A16` 且 `G1=A19 & M/IO#`）：
   — 当 `A18 A17 A16 = 100B`（C0000H~C3FFFH）→ **`Y4#` 有效**，经或门分别与 `A0` / `BHE#` 组合选通 6264 偶/奇体！
   — 当 `A18 A17 A16 = 111B`（F0000H~F3FFFH）→ **`Y7#` 有效**，经或门分别与 `A0` / `BHE#` 组合选通 2764 偶/奇体！
- **读写控制线**：2764 仅接 `OE# ← RD#`（只读）；6264 接 `OE# ← RD#`、`WE# ← WR#`。

## 第 9 题：【第4次作业 12 / 第6章11题】74LS244/273 状态位查询输出 & 双输入设备轮询查询程序

*原站题号：hw10 ｜ 题型：设计题 ｜ 标签：书面作业 · 第4次*

**参考答案：**

**1）作业 12：输入口 74LS244（0E54H）bit1、bit4、bit7 全为 1 时，将 DATA 起 20 字节送输出口 74LS273（01FBH）：**

```
; bit7, bit4, bit1 对应掩码 = 1001 0010B = 92H
LEA SI, DATA
MOV CX, 20
TR_LP:
  MOV DX, 0E54H
WAITT:
  IN  AL, DX
  AND AL, 92H        ; 屏蔽无关位，仅保留 D7、D4、D1
  CMP AL, 92H        ; 判断三位是否同时为 1
  JNZ WAITT
  MOV DX, 01FBH
  MOV AL, [SI]
  OUT DX, AL
  INC SI
  LOOP TR_LP
```

**2）第 6 章第 11 题：状态口 0624H（D0=1 设备1就绪, D1=1 设备2就绪, D3=1 设备1结束, D4=1 设备2结束），数据口 0626H→BUFFER1、0628H→BUFFER2：**

```
LEA SI, BUFFER1      ; 1号设备缓冲区指针
LEA DI, BUFFER2      ; 2号设备缓冲区指针
XOR BL, BL           ; BL 记录结束标志：bit0=设备1完，bit1=设备2完
POLL:
  MOV DX, 0624H
  IN  AL, DX         ; 读统一状态端口
  MOV AH, AL         ; 暂存状态字节
  ; --- 检查 1 号设备 ---
  TEST BL, 01H
  JNZ CHK_DEV2       ; 设备 1 已结束则跳过
  TEST AH, 08H       ; 检 D3（1号结束）
  JZ  CHK_D1_RDY
  OR  BL, 01H
  JMP CHK_DEV2
CHK_D1_RDY:
  TEST AH, 01H       ; 检 D0（1号数据就绪）
  JZ  CHK_DEV2
  MOV DX, 0626H
  IN  AL, DX
  MOV [SI], AL
  INC SI
  ; --- 检查 2 号设备 ---
CHK_DEV2:
  TEST BL, 02H
  JNZ CHK_ALL
  TEST AH, 10H       ; 检 D4（2号结束）
  JZ  CHK_D2_RDY
  OR  BL, 02H
  JMP CHK_ALL
CHK_D2_RDY:
  TEST AH, 02H       ; 检 D1（2号数据就绪）
  JZ  CHK_ALL
  MOV DX, 0628H
  IN  AL, DX
  MOV [DI], AL
  INC DI
CHK_ALL:
  CMP BL, 03H        ; 两个设备是否全部结束？
  JNE POLL
```

## 第 10 题：【第4次作业 第6章 12、13题】74LS273 控制 8 个阴极低有效 LED：同步闪烁（50ms亮/20ms灭）与逐位循环（1s）

*原站题号：hw11 ｜ 题型：设计题 ｜ 标签：书面作业 · 第4次*

**参考答案：**

**硬件接口说明：**8086 低 8 位数据线 `D7~D0` 接 74LS273 的 `D7~D0`，译码片选与 `IOW#` 经或门（或与非门反相）提供 `CP` 上升沿锁存脉冲；输出 `Q7~Q0` 经限流电阻分别接 8 个 LED 的**阴极**，阳极共接 +5V——因此**输出 0 点亮、输出 1 熄灭**（设端口地址为 `PORT = 200H`）。

**1）第 12 题：8 个 LED 同时亮 50ms、同时灭 20ms 循环：**

```
MOV DX, 200H
FLASH_LP:
  MOV AL, 00H        ; 8 位全 0 -> 8 个 LED 同时点亮
  OUT DX, AL
  CALL DELAY_50MS
  MOV AL, 0FFH       ; 8 位全 1 -> 8 个 LED 同时熄灭
  OUT DX, AL
  CALL DELAY_20MS
  JMP FLASH_LP
```

**2）第 13 题：由低位向高位（LED0 → LED7）依次循环点亮，每灯亮 1 秒：**

```
MOV DX, 200H
MOV AL, 0FEH         ; 1111 1110B -> 仅最低位 LED0 为 0 点亮
RUN_LP:
  OUT DX, AL
  CALL DELAY_1S      ; 调用 1 秒软件延时子程序
  ROL AL, 1          ; 循环左移：FEH→FDH→FBH→...→7FH→FEH
  JMP RUN_LP
```

## 第 11 题：【第4次作业 13 · 附原图】8259A（20H/21H, IRQ7）外中断显示字符串 + 开关触发双软中断 LED 显示

*原站题号：hw13 ｜ 题型：设计题 ｜ 标签：书面作业 · 第4次*

**参考答案：**

![作业13：8259A与开关/LED硬件连接图](https://just-solon.github.io/nwafu-study-hub/jiekou/assets/hw/image1.png)

图：作业 13 硬件连接电路图（8259A + 74LS138 译码 + 74LS273 LED 输出 00F0H + 74LS244 开关输入 00F1H）

**设计要点：**8259A 偶口 `20H` 写 `ICW1=13H`（单片、边沿触发、要 ICW4），奇口 `21H` 依次写 `ICW2=08H`（类型号 08H~0FH，故 IRQ7 为 `0FH`）、`ICW4=01H`（8086 普通 EOI）；写 `OCW1=7FH` 仅开放 IRQ7。

```
DATA SEGMENT
  DATA1 DB 0H
  STR1  DB 'The string is to be printed', 0DH, 0AH, '$'
DATA ENDS
CODE SEGMENT
  ASSUME CS:CODE, DS:DATA
START:
  MOV AX, DATA
  MOV DS, AX
  CALL INIT8259A
  CALL REG_SOFT
  STI
FIR:
  MOV DX, 00F1H        ; 读开关状态
  IN  AL, DX
  MOV DATA1, AL
  CMP AL, 1H
  JNZ SEC
  INT 60H              ; 软中断 1：LED 显示类型号 60H
  JMP FIR
SEC:
  CMP AL, 2H
  JNE FIR
  INT 61H              ; 软中断 2：LED 显示开关值
  JMP FIR

INIT8259A PROC NEAR
  MOV AL, 13H          ; ICW1: 边沿触发、单片、需 ICW4
  OUT 20H, AL
  MOV AL, 08H          ; ICW2: 类型号 08H~0FH
  OUT 21H, AL
  MOV AL, 01H          ; ICW4: 8086 模式、普通 EOI
  OUT 21H, AL
  MOV AL, 7FH          ; OCW1: 开放 IR7（0111 1111B）
  OUT 21H, AL
  CLI                  ; 直接写中断向量表：0FH × 4 = 3CH
  PUSH DS
  XOR AX, AX
  MOV DS, AX
  MOV SI, 0FH * 4
  MOV WORD PTR [SI], OFFSET PRINT_ISR
  MOV WORD PTR [SI+2], SEG PRINT_ISR
  POP DS
  RET
INIT8259A ENDP

PRINT_ISR PROC FAR     ; IRQ7 硬件中断服务子程序
  PUSH AX
  PUSH DX
  PUSH DS
  MOV AX, DATA
  MOV DS, AX
  LEA DX, STR1
  MOV AH, 09H
  INT 21H
  MOV AL, 20H          ; 普通结束方式必须发非特殊 EOI！
  OUT 20H, AL
  POP DS
  POP DX
  POP AX
  IRET
PRINT_ISR ENDP

REG_SOFT PROC NEAR     ; 用 DOS 25H 功能注册 60H / 61H 软中断
  PUSH DS
  MOV AX, SEG MAIN1
  MOV DS, AX
  MOV DX, OFFSET MAIN1
  MOV AX, 2560H
  INT 21H
  MOV AX, SEG MAIN2
  MOV DS, AX
  MOV DX, OFFSET MAIN2
  MOV AX, 2561H
  INT 21H
  POP DS
  RET
REG_SOFT ENDP

MAIN1 PROC FAR         ; ⚠️ 修正原答案 OUT DX, 60H 语法：须经 AL 输出！
  PUSH AX
  PUSH DX
  MOV DX, 00F0H
  MOV AL, 60H
  OUT DX, AL
  POP DX
  POP AX
  IRET
MAIN1 ENDP

MAIN2 PROC FAR
  PUSH AX
  PUSH DX
  MOV DX, 00F0H
  MOV AL, DATA1
  OUT DX, AL
  POP DX
  POP AX
  IRET
MAIN2 ENDP
CODE ENDS
END START
```

## 第 12 题：【第4次作业 15 · 附原图】三片 8259A 级联（主 20H/21H + 双从 A0H/B0H 接 IR2/IR0）硬件图与初始化

*原站题号：hw14 ｜ 题型：设计题 ｜ 标签：书面作业 · 第4次*

**参考答案：**

![作业15：三片8259A级联硬件连接图](https://just-solon.github.io/nwafu-study-hub/jiekou/assets/hw/image2.png)

图：作业 15 三片 8259A 级联硬件连接电路图（从1接主 IR2，从2接主 IR0）

**核心控制字推导（电平触发、级联、完全嵌套、普通 EOI）：**

- **ICW1（三片相同）**：`0001 1001B = 19H`（D4=1, LTIM=1 电平触发, SNGL=0 级联, IC4=1 需 ICW4）。
- **ICW3（级联识别字）**：
  • 主片（IR2 与 IR0 接从片）：`0000 0101B = 05H`；
  • 从片 1（接主 IR2）：标识号 2 → **`02H`**；
  • 从片 2（接主 IR0）：标识号 0 → **`00H`**。
- **ICW4（三片相同）**：`0000 0001B = 01H`（8086、非自动普通 EOI、非缓冲、完全嵌套）。
- **ICW2（高 5 位有效说明）**：作业原题给出 IR3 类型号分别为 C0H/E0H/F0H（原解答按 `C0H-3=BDH` 写为 `BDH/DDH/EDH`；**⚠️ 考试提醒**：8259A 硬件规定 ICW2 低 3 位由 IR 序号自动填充，故实际上 8259A 的 IR3 必然是 `xxx011B` 尾数为 3 或 B，若题目要求 C0H/E0H/F0H 填向量表时仍严格按 `C0H*4 / E0H*4 / F0H*4` 写入 `2050H:11A0H / 22B0H / 33C0H`！）。

```
; === 主片 8259A 初始化（20H / 21H）===
MOV AL, 19H         ; ICW1: 电平触发、级联、需 ICW4
OUT 20H, AL
MOV AL, 0BDH        ; ICW2（按原作业题口径；规范硬件高5位对应 IR0 为 B8H/C0H）
OUT 21H, AL
MOV AL, 05H         ; ICW3: IR2 与 IR0 接有从片
OUT 21H, AL
MOV AL, 01H         ; ICW4: 普通 EOI、完全嵌套
OUT 21H, AL

; === 从片 1 初始化（A0H / A1H，接主片 IR2）===
MOV AL, 19H
OUT 0A0H, AL
MOV AL, 0DDH
OUT 0A1H, AL
MOV AL, 02H         ; ICW3: 接在主片 IR2
OUT 0A1H, AL
MOV AL, 01H
OUT 0A1H, AL

; === 从片 2 初始化（B0H / B1H，接主片 IR0）===
MOV AL, 19H
OUT 0B0H, AL
MOV AL, 0EDH
OUT 0B1H, AL
MOV AL, 00H         ; ICW3: 接在主片 IR0
OUT 0B1H, AL
MOV AL, 01H
OUT 0B1H, AL

; === 写入三个中断向量（段址 2050H，偏移 11A0H / 22B0H / 33C0H）===
CLI
XOR AX, AX
MOV DS, AX
MOV WORD PTR DS:[0C0H*4],   11A0H
MOV WORD PTR DS:[0C0H*4+2], 2050H
MOV WORD PTR DS:[0E0H*4],   22B0H
MOV WORD PTR DS:[0E0H*4+2], 2050H
MOV WORD PTR DS:[0F0H*4],   33C0H
MOV WORD PTR DS:[0F0H*4+2], 2050H
STI
```

## 第 13 题：【第5次作业 第7章 1、2题】两片 8255A 控制字与初始化 + 方式 2 与方式 0/1 组合时 C 口各位功能

*原站题号：hw15 ｜ 题型：设计题 ｜ 标签：书面作业 · 第5次*

**参考答案：**

**一、第 7 章第 1 题：两片 8255A 方式控制字与初始化（以 74LS138 译码选中 8255A#1 基址 PORT1、8255A#2 基址 PORT2，8086 偶地址连 A2/A1）：**

- **第 1 片 8255A**（A 方式 0 输出、B 方式 0 输入、C 高输出、C 低输入）：
  控制字 = `1 00 0 0 0 1 1B = 83H`。
- **第 2 片 8255A**（A 方式 0 输入、B 方式 1 输出、C 其余位输出）：
  控制字 = `1 00 1 0 1 0 0B = 94H`（注：B 口方式 1 输出占用 PC2=ACKB#、PC1=OBFB#、PC0=INTRB，其余 PC7~PC3 为方式 0 输出）。
- **初始化程序（假设译码后两片控制口为 CTRL1、CTRL2）**：
  ```
  MOV DX, CTRL1
  MOV AL, 83H       ; 第 1 片 8255A 方式控制字
  OUT DX, AL
  MOV DX, CTRL2
  MOV AL, 94H       ; 第 2 片 8255A 方式控制字
  OUT DX, AL
  ```

**二、第 7 章第 2 题：A 口工作在方式 2（双向选通，固定占用 PC7~PC3）时，三种组合下 C 口各位（PC7~PC0）作用：**

| C 口位 | 组合(1)：A方式2 + B方式0输入 | 组合(2)：A方式2 + B方式1输入 | 组合(3)：A方式2 + B方式1输出 |
| --- | --- | --- | --- |
| `PC7` | `OBFA#`（A 口输出缓冲器满，低有效） | `OBFA#`（A 口输出缓冲器满，低有效） | `OBFA#`（A 口输出缓冲器满，低有效） |
| `PC6` | `ACKA#`（A 口输出响应信号，低有效） | `ACKA#`（A 口输出响应信号，低有效） | `ACKA#`（A 口输出响应信号，低有效） |
| `PC5` | `IBFA`（A 口输入缓冲器满，高有效） | `IBFA`（A 口输入缓冲器满，高有效） | `IBFA`（A 口输入缓冲器满，高有效） |
| `PC4` | `STBA#`（A 口输入选通脉冲，低有效） | `STBA#`（A 口输入选通脉冲，低有效） | `STBA#`（A 口输入选通脉冲，低有效） |
| `PC3` | `INTRA`（A 口中断请求输出，高有效） | `INTRA`（A 口中断请求输出，高有效） | `INTRA`（A 口中断请求输出，高有效） |
| `PC2` | 通用方式 0 输入/输出位 | `STBB#`（B 口输入选通） | `ACKB#`（B 口输出响应） |
| `PC1` | 通用方式 0 输入/输出位 | `IBFB`（B 口输入缓冲器满） | `OBFB#`（B 口输出缓冲器满） |
| `PC0` | 通用方式 0 输入/输出位 | `INTRB`（B 口输入中断请求） | `INTRB`（B 口输出中断请求） |

## 第 14 题：【第5次作业 16 & 第7章6题 · 附原图】8253 级联 1 秒定时中断（方式3+方式4）& 速率波+计数 1000 中断（方式2+方式0）

*原站题号：hw16 ｜ 题型：设计题 ｜ 标签：书面作业 · 第5次*

**参考答案：**

![作业16：8253与8259A定时1秒中断电路图](https://just-solon.github.io/nwafu-study-hub/jiekou/assets/hw/image3.png)

图：作业 16 硬件连接电路图（8253 FFF0H~FFF3H + 8259A 20H/21H 每 1 秒定时中断）

**一、作业 16（8253 端口 FFF0H~FFF3H，CLK0=2MHz，通道0 方式3 输出 1kHz 方波 → 通道1 方式4 计数 1000 发 1s 中断）：**

- 通道 0：`N0 = 2MHz / 1kHz = 2000 = 07D0H`，控制字 `0011 0110B = 36H`；
- 通道 1：`N1 = 1000 = 03E8H`，方式 4（软件触发选通，单次计数到 0 输出负脉冲，故每次中断须重装初值 1000！），控制字 `0111 1000B = 78H`。

```
; === 8253 初始化（FFF0H~FFF3H）===
MOV DX, 0FFF3H
MOV AL, 36H         ; 通道0、先低后高、方式3、二进制
OUT DX, AL
MOV DX, 0FFF0H
MOV AL, 0D0H        ; 2000 = 07D0H 低 8 位
OUT DX, AL
MOV AL, 07H         ; 高 8 位
OUT DX, AL

MOV DX, 0FFF3H
MOV AL, 78H         ; 通道1、先低后高、方式4、二进制
OUT DX, AL
MOV DX, 0FFF1H
MOV AL, 0E8H        ; 1000 = 03E8H 低 8 位
OUT DX, AL
MOV AL, 03H         ; 高 8 位
OUT DX, AL

; === 8259A 初始化（20H/21H，IR0 类型码 E0H）===
MOV AL, 13H
OUT 20H, AL
MOV AL, 0E0H
OUT 21H, AL
MOV AL, 01H
OUT 21H, AL
; 写向量 E0H*4 -> SETP（略）

SETP PROC FAR       ; 1 秒中断服务程序（⚠️ 修正原答案 PUSH AL -> PUSH AX！）
  PUSH AX
  PUSH DX
  MOV DX, 0FFF1H    ; 方式 4 不自动重装，须重新写入初值 1000
  MOV AL, 0E8H
  OUT DX, AL
  MOV AL, 03H
  OUT DX, AL
  MOV AL, 20H       ; 发普通 EOI
  OUT 20H, AL
  POP DX
  POP AX
  IRET
SETP ENDP
```

**二、第 7 章第 6 题对比（偶地址 0FFF0H/0FFF2H/0FFF4H/0FFF6H，通道0 方式2 1kHz 速率波，通道1 方式0 外部计数 1000 发中断）：**

```
; 通道0 方式2：0011 0100B = 34H（N0=2000=07D0H）；通道1 方式0：0111 0000B = 70H（N1=1000=03E8H）
MOV DX, 0FFF6H
MOV AL, 34H         ; 通道0 方式2（速率发生器）
OUT DX, AL
MOV DX, 0FFF0H
MOV AL, 0D0H
OUT DX, AL
MOV AL, 07H
OUT DX, AL

MOV DX, 0FFF6H
MOV AL, 70H         ; 通道1 方式0（计满 1000 变高向 8259A 发上升沿中断）
OUT DX, AL
MOV DX, 0FFF2H
MOV AL, 0E8H
OUT DX, AL
MOV AL, 03H
OUT DX, AL
```

## 第 15 题：【第5次作业 17 · 附原图】8253（D0D0H~D0D3H，CLK=2MHz）三通道级联产生 10μs 方波、1ms 与 1s 负脉冲

*原站题号：hw17 ｜ 题型：设计题 ｜ 标签：书面作业 · 第5次*

**参考答案：**

![作业17：8253三通道级联方波与负脉冲电路图](https://just-solon.github.io/nwafu-study-hub/jiekou/assets/hw/image4.png)

图：作业 17 硬件连接电路图（OUT0→CLK1→OUT1→CLK2 三级级联）

- **通道 0（10μs 方波 = 100kHz）**：方式 3，`N0 = 2MHz / 100kHz = 20 = 0014H`，控制字 `36H`；
- **通道 1（每 1ms 负脉冲）**：以 OUT0(10μs) 作 CLK1，方式 2（周期负脉冲！），`N1 = 1ms / 10μs = 100 = 0064H`，控制字 `74H`；
- **通道 2（每 1s 负脉冲）**：以 OUT1(1ms) 作 CLK2，方式 2，`N2 = 1s / 1ms = 1000 = 03E8H`，控制字 `B4H`。

```
; 通道 0：方式 3，初值 20 (0014H)
MOV DX, 0D0D3H
MOV AL, 36H
OUT DX, AL
MOV DX, 0D0D0H
MOV AL, 14H
OUT DX, AL
MOV AL, 00H
OUT DX, AL
; 通道 1：方式 2，初值 100 (0064H)
MOV DX, 0D0D3H
MOV AL, 74H
OUT DX, AL
MOV DX, 0D0D1H
MOV AL, 64H
OUT DX, AL
MOV AL, 00H
OUT DX, AL
; 通道 2：方式 2，初值 1000 (03E8H)
MOV DX, 0D0D3H
MOV AL, 0B4H
OUT DX, AL
MOV DX, 0D0D2H
MOV AL, 0E8H
OUT DX, AL
MOV AL, 03H
OUT DX, AL
```

## 第 16 题：【第5次作业 18 · 附原图】8253（C0~C3H）+ 8255A（D0~D3H）+ 8259A 控制 8 个指示灯每秒依次闪动

*原站题号：hw18 ｜ 题型：设计题 ｜ 标签：书面作业 · 第5次*

**参考答案：**

![作业18：8253+8255+8259控制8个指示灯依次闪动电路图](https://just-solon.github.io/nwafu-study-hub/jiekou/assets/hw/image5.png)

图：作业 18 硬件连接电路图（8253 1Hz 定时触发 8259A 中断，8255A PA 口驱动 8 盏 LED）

**设计思路：**设 8253 的 `CLK0 = 1kHz`，通道 0 工作在方式 3（控制字 `36H`），计数初值 `N = 1000 = 03E8H`，每秒输出 1Hz 方波触发 8259A 的 `IR0`（类型号 E0H）；8255A 控制字 `80H`（PA 方式 0 输出）。每次中断将显示字节循环左移 1 位输出至 PA 口（`0D0H`）。

```
DATA SEGMENT
  LED_VAL DB 01H         ; 初始点亮第 0 号灯（若低电平亮则初值 0FEH）
DATA ENDS
CODE SEGMENT
  ASSUME CS:CODE, DS:DATA
START:
  MOV AX, DATA
  MOV DS, AX
  ; 1) 8253 通道 0 初始化（C0H~C3H，1Hz）
  MOV AL, 36H
  OUT 0C3H, AL
  MOV AL, 0E8H
  OUT 0C0H, AL
  MOV AL, 03H
  OUT 0C0H, AL
  ; 2) 8255A 初始化（D0H~D3H，A 口方式 0 输出）
  MOV AL, 80H
  OUT 0D3H, AL
  ; 3) 8259A 初始化（20H/21H，边沿触发，类型号 E0H）
  MOV AL, 13H
  OUT 20H, AL
  MOV AL, 0E0H
  OUT 21H, AL
  MOV AL, 01H
  OUT 21H, AL
  MOV AL, 0FEH           ; 仅开放 IR0
  OUT 21H, AL
  ; 注册向量 E0H*4 -> LIGHT 后开中断
  CLI
  PUSH DS
  XOR AX, AX
  MOV DS, AX
  MOV WORD PTR DS:[0E0H*4],   OFFSET LIGHT
  MOV WORD PTR DS:[0E0H*4+2], SEG LIGHT
  POP DS
  STI
WAIT_LP:
  JMP WAIT_LP

LIGHT PROC FAR           ; ⚠️ 已修正原答案 PUSH AL -> PUSH AX 并用 ROL 精简！
  PUSH AX
  PUSH DS
  MOV AX, DATA
  MOV DS, AX
  MOV AL, LED_VAL
  OUT 0D0H, AL           ; 送 8255A 的 PA 口点亮当前灯
  ROL AL, 1              ; 循环左移，为下一秒做准备
  MOV LED_VAL, AL
  MOV AL, 20H            ; 发普通 EOI
  OUT 20H, AL
  POP DS
  POP AX
  IRET
LIGHT ENDP
CODE ENDS
END START
```

## 第 17 题：【第5次作业 19 / 教材 7.12 · 附原图7-47】8088 + 8253（100Hz 方波）+ 8255A 波段开关控制 LED 显示

*原站题号：hw19 ｜ 题型：设计题 ｜ 标签：书面作业 · 第5次*

**参考答案：**

![教材7.12题目说明](https://just-solon.github.io/nwafu-study-hub/jiekou/assets/hw/image6.png)

![图7-47 I/O接口电路框图](https://just-solon.github.io/nwafu-study-hub/jiekou/assets/hw/image7.png)

图：教材 7.12 原题与图 7-47 I/O 接口电路框图

**（1）8253 与 8255A 端口地址分析：**

- 译码信号仅由 `IO/M#=1` 与 `A15` 经与门决定：
  • **8253**：`A15=0` 时 `CS#=0` 选中，地址范围 **0000H ～ 7FFFH**（常取 `0000H~0003H`）；
  • **8255A**：`A15=1` 时 `CS#=0` 选中，地址范围 **8000H ～ FFFFH**（常取 `8000H~8003H`）。

**（2）8253 与 8255A 初始化程序：**

- 8253 通道 1：`CLK1 = 1MHz`，输出 `100Hz` 方波（方式 3），`N1 = 1M / 100 = 10000 = 2710H`，控制字 `0111 0110B = 76H`。
- 8255A：A 口方式 0 输出、B 口方式 0 输入、C 口方式 0 输入，控制字 `1000 1011B = 8BH`。

```
; 8253 通道 1 初始化（0000H~0003H）
MOV DX, 0003H
MOV AL, 76H
OUT DX, AL
MOV DX, 0001H
MOV AL, 10H          ; 2710H 低 8 位
OUT DX, AL
MOV AL, 27H          ; 2710H 高 8 位
OUT DX, AL
; 8255A 初始化（8000H~8003H）
MOV DX, 8003H
MOV AL, 8BH
OUT DX, AL
```

**（3）I/O 控制子程序（检 PC0=1 后读 PB 波段开关位置 0~7，查表转码送 PA 显示）：**

```
DATA SEGMENT
  BUF DB 00H, 01H, 02H, 03H, 04H, 05H, 06H, 07H ; 0~7 对应送字形译码器的二进制编码
DATA ENDS
DISP PROC NEAR
  PUSH CX
  PUSH SI
  MOV DX, 8002H        ; 8255A PC 口地址
WAIT_PC0:
  IN  AL, DX
  TEST AL, 01H         ; 检测 PC0（OUT1 方波）是否为 1
  JZ  WAIT_PC0
  MOV DX, 8001H        ; 读 PB 口波段开关（闭合位置接地为 0，其余为 1）
  IN  AL, DX
  XOR CX, CX
FIND_0:
  SHR AL, 1            ; 逐位右移找值为 0 的开关位（CF=0 时跳出！）
  JNC FOUND
  INC CX
  CMP CX, 7
  JB  FIND_0
FOUND:
  LEA SI, BUF
  ADD SI, CX
  MOV AL, [SI]         ; 取出对应 0~7 编码
  MOV DX, 8000H        ; 送 PA 口经字形译码驱动 LED
  OUT DX, AL
  POP SI
  POP CX
  RET
DISP ENDP
```

## 第 18 题：【第6次作业 20、21 · 附原图】8250 串行接口（83A0H~83A7H）硬件连接、查询发送 100B 与中断接收子程序

*原站题号：hw20 ｜ 题型：设计题 ｜ 标签：书面作业 · 第6次*

**参考答案：**

![8250内部寄存器寻址表](https://just-solon.github.io/nwafu-study-hub/jiekou/assets/hw/image8.png)

![8250片选逻辑式](https://just-solon.github.io/nwafu-study-hub/jiekou/assets/hw/image9.png)

![8250与8088系统总线连接图](https://just-solon.github.io/nwafu-study-hub/jiekou/assets/hw/image10.png)

图：作业 20 8250 内部寄存器寻址表、片选逻辑式及与 8088 总线硬件连接图（端口 83A0H～83A7H）

**1）端口分配（83A0H ～ 83A7H，二进制 1000 0011 1010 0xxxB）：**

- `83A0H`（DLAB=0 读 RBR 接收缓冲 / 写 THR 发送保持；DLAB=1 除数低 8 位 DLL）；
- `83A1H`（DLAB=0 IER 中断允许；DLAB=1 除数高 8 位 DLM）；`83A2H`（IIR 中断标识）；
- `83A3H`（LCR 线路控制，D7=DLAB）；`83A5H`（LSR 线路状态：**D5=THRE 发送保持空**，**D0=DR 接收数据就绪**）。

**2）作业 20：查询方式发送数据段 BUFFER 起 100 字节数据：**

```
; 初始化 8250（例：1.8432MHz 时钟，1200bps -> 除数 96 = 0060H；8位数据、1停止、无校验）
MOV DX, 83A3H
MOV AL, 80H          ; DLAB=1，允许写波特率除数锁存器
OUT DX, AL
MOV DX, 83A0H
MOV AL, 60H          ; 除数低 8 位
OUT DX, AL
MOV DX, 83A1H
MOV AL, 00H          ; 除数高 8 位
OUT DX, AL
MOV DX, 83A3H
MOV AL, 03H          ; DLAB=0，8 位数据、1 停止位、无校验
OUT DX, AL
MOV DX, 83A1H
MOV AL, 00H          ; 查询方式：禁止所有 8250 中断
OUT DX, AL

; 查询 LSR(83A5H) 的 D5 位逐字节发送 100B
LEA SI, BUFFER
MOV CX, 100
SEND_LP:
  MOV DX, 83A5H      ; 读线路状态寄存器 LSR
WAIT_TX:
  IN  AL, DX
  TEST AL, 20H       ; 检测 D5 (THRE=1 表示发送保持寄存器空)
  JZ  WAIT_TX
  MOV DX, 83A0H      ; 写发送保持寄存器 THR
  MOV AL, [SI]
  OUT DX, AL
  INC SI
  LOOP SEND_LP
```

**3）作业 21：中断方式接收数据存入 DATA 单元的中断服务子程序（初始化需向 IER 83A1H 写 01H 允许接收中断）：**

```
RECV_ISR PROC FAR
  PUSH AX
  PUSH DX
  PUSH DS
  MOV AX, SEG DATA
  MOV DS, AX
  MOV DX, 83A0H      ; 从接收缓冲寄存器 RBR 读入 1 字节
  IN  AL, DX
  MOV DATA, AL       ; 存入数据段 DATA 单元（若连续接收多字节则用指针 [DI] 递增）
  MOV AL, 20H        ; 向 8259A 发送普通 EOI 结束中断
  OUT 20H, AL
  POP DS
  POP DX
  POP AX
  IRET
RECV_ISR ENDP
```
