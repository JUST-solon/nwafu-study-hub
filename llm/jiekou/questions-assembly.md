# 微机原理与接口技术 · 汇编题（6 题，含参考答案）

> 原站：https://just-solon.github.io/nwafu-study-hub/jiekou/ ｜ 总目录：https://just-solon.github.io/nwafu-study-hub/llm/jiekou/index.md

## 第 1 题：汇编程序设计 ①：数据分组移位、奇偶分离、正负数分离、小写转大写

*原站题号：q16 ｜ 题型：汇编题 ｜ 标签：汇编高频*

**参考答案：**

**1）判断 MEM 奇偶（奇数存 MEMA，偶数存 MEMB）：**

```
MOV AX, MEM
TEST AX, 0001H       ; 检测最低位（或用 SHR AX, 1 后 JC + RCL 恢复）
JNZ IS_ODD
MOV MEMB, AX
JMP DONE
IS_ODD:
MOV MEMA, AX
DONE:
```

**2）以 '$' 结束的字符串小写字母转大写：**

```
LEA BX, STR
A1:
  MOV AL, [BX]
  CMP AL, '$'
  JE  DONE
  CMP AL, 'a'
  JB  NEXT
  CMP AL, 'z'
  JA  NEXT
  SUB AL, 20H        ; 小写转大写减 20H
  MOV [BX], AL
NEXT:
  INC BX
  JMP A1
DONE:
```

**3）将 DX 按 4 位一组拆到 AL、BL、CL、DL 低 4 位：**

```
MOV AX, DX
AND AL, 0FH          ; AL = D3~D0
MOV BL, DL
MOV CL, 4
SHR BL, CL           ; BL = D7~D4
AND AH, 0FH          ; 暂存 D11~D8
MOV DL, DH
SHR DL, CL           ; DL = D15~D12
MOV CL, AH           ; CL = D11~D8
```

## 第 2 题：汇编程序设计 ②：带符号最大值/冒泡排序、压缩 BCD 累加、XLAT 查表与串传送

*原站题号：q17 ｜ 题型：汇编题 ｜ 标签：汇编高频*

**参考答案：**

**1）带符号字节数组从大到小冒泡排序（注意带符号用 JGE / JG！）：**

```
MOV CX, COUNT - 1
LOOP1:
  MOV DX, CX
  MOV SI, 0
LOOP2:
  MOV AL, BUFF[SI]
  CMP AL, BUFF[SI+1]
  JGE COT            ; 带符号数比较：>= 不交换（无符号用 JAE）
  XCHG AL, BUFF[SI+1]
  MOV BUFF[SI], AL
COT:
  INC SI
  LOOP LOOP2
  MOV CX, DX
  LOOP LOOP1
```

**2）100 个压缩 BCD 字节求和（重点掌握 `DAA` 十进制调整）：**

```
LEA BX, XBCD
MOV CX, 100
MOV AX, 0
AGAIN:
  ADD  AL, [BX]
  DAA                ; 低字节 BCD 调整（进位送 CF）
  XCHG AL, AH
  ADC  AL, 0         ; 高字节加进位
  DAA                ; 高字节 BCD 调整
  XCHG AH, AL
  INC  BX
  LOOP AGAIN
MOV YBCD, AX
```

**3）查表转换（XLAT）与数据块传送（REP MOVSW）：**

```
; XLAT：BX=表首址，AL=索引，执行 XLAT 后 AL = DS:[BX+AL]
LEA BX, TABLE
MOV AL, [SI]
XLAT

; 数据块传送：DS:SI -> ES:DI，CX=字数
CLD
REP MOVSW
```

## 第 3 题：汇编综合实战：两 64 位无符号数相加（ADC 进位链）与字符串小写字母计数

*原站题号：j24 ｜ 题型：汇编题 ｜ 标签：第4章*

**参考答案：**

**1）多字节/多字高精度相加（核心：先 `CLC`，循环内用 `ADC`，且用 `INC/LEA` 保护 CF 不变！）：**

```
; NUM1、NUM2 各占 4 个字（64位，低字在低地址），结果存 NUM1
LEA SI, NUM1
LEA DI, NUM2
MOV CX, 4
CLC                ; 首次相加前清 CF=0
ADD_LP:
  MOV AX, [SI]
  ADC AX, [DI]     ; 带进位相加
  MOV [SI], AX
  INC SI           ; 注意：必须用 INC（不影响 CF），绝不能用 ADD SI, 2（会破坏 CF）！
  INC SI
  INC DI
  INC DI
  LOOP ADD_LP
```

**2）统计字符串中 'a'~'z' 小写字母个数存 COUNT：**

```
LEA SI, STR_BUF
MOV CX, LEN
XOR BL, BL         ; 计数器清零
CNT_LP:
  MOV AL, [SI]
  CMP AL, 'a'
  JB  NEXT_CH
  CMP AL, 'z'
  JA  NEXT_CH
  INC BL           ; 落在 'a'~'z' 内计数+1
NEXT_CH:
  INC SI
  LOOP CNT_LP
MOV COUNT, BL
```

## 第 4 题：【第3次作业】寄存器拆分、DX 低→高分 4 组、MEM 奇偶分存及统计 9 数中偶数个数

*原站题号：hw06 ｜ 题型：汇编题 ｜ 标签：书面作业 · 第3次*

**参考答案：**

**1）将 AX 高 8 位送 BL、低 8 位送 DL（作业 8）：**

```
MOV BL, AH
MOV DL, AL
MOV AX, 4C00H
INT 21H
```

**2）将 DX 内容按从低位到高位分成 4 组 4-bit，分别送 AL、BL、CL、DL 低 4 位（第4章第2题）：**

```
MOV AL, DL
AND AL, 0FH        ; 低 4 位 (D3~D0) -> AL
MOV BL, DL
MOV CL, 4
SHR BL, CL         ; D7~D4 -> BL 低 4 位
MOV CH, DH
AND CH, 0FH        ; D11~D8 暂存 CH
SHR DH, CL         ; D15~D12 -> DH 低 4 位
MOV DL, DH         ; D15~D12 -> DL 低 4 位
MOV CL, CH         ; D11~D8 -> CL 低 4 位（最后覆盖 CL 避免破坏移位计数器！）
```

**3）判断 MEM 单元奇偶，奇数存 MEMA，偶数存 MEMB（第4章第3题）：**

```
MOV AL, MEM
TEST AL, 01H       ; 检测最低位 D0（不改变 AL）
JNZ IS_ODD
MOV MEMB, AL       ; D0=0 为偶数 -> 存 MEMB
JMP DONE
IS_ODD:
MOV MEMA, AL       ; D0=1 为奇数 -> 存 MEMA
DONE:
```

**4）统计 9 个数中偶数的个数并屏幕显示（作业 9）：**

```
DATA SEGMENT
  BUFF DB 3BH, 47H, 8DH, -75, 0A4H, 69, -2EH, 0CCH, 200
DATA ENDS
CODE SEGMENT
  ASSUME CS:CODE, DS:DATA
START:
  MOV AX, DATA
  MOV DS, AX
  MOV SI, OFFSET BUFF
  MOV CX, 9
  XOR DL, DL             ; 偶数计数器清零
A1:
  TEST BYTE PTR [SI], 1  ; 也可用 SHR BYTE PTR [SI],1 + JC NEXT
  JNZ NEXT
  INC DL
NEXT:
  INC SI
  LOOP A1
  ADD DL, 30H            ; ⚠️ 关键：转为 ASCII 码 '0'~'9' 再显示！
  MOV AH, 2
  INT 21H
  MOV AX, 4C00H
  INT 21H
CODE ENDS
END START
```

## 第 5 题：【第3次作业 第6题 / 作业10】按 DL 的 D3 位做压缩 BCD 加减 & 10 个压缩 BCD 累加显示

*原站题号：hw07 ｜ 题型：汇编题 ｜ 标签：书面作业 · 第3次*

**参考答案：**

**1）根据 DL 的 D3 位对两个压缩 BCD 数 X、Y 做加/减运算，结果存 DX（第4章第6题）：**

```
; D3=0 做 X+Y，D3=1 做 X-Y（假设 X、Y 为字节压缩 BCD 数）
XOR DH, DH
MOV AL, X
TEST DL, 08H       ; 检测 D3 位（00001000B）
JNZ DO_SUB
ADD AL, Y
DAA                ; 压缩 BCD 加法调整
ADC DH, 0          ; 若有百位进位存 DH
JMP SAVE_RES
DO_SUB:
SUB AL, Y
DAS                ; 压缩 BCD 减法调整
SBB DH, 0          ; 借位标志
SAVE_RES:
MOV DL, AL         ; 结果存于 DX
```

**2）10 个两位压缩 BCD 数累加并以 ASCII 显示（作业 10-1，已修正原答案 DEC BX→DEC CX、SUN→SUM 笔误）：**

```
DATA SEGMENT
  TABL  DB 12H, 23H, 34H, 15H, 26H, 17H, 08H, 19H, 10H, 20H
  COUNT EQU $-TABL
  SUM   DW ?
  DISP  DB 4 DUP(?), 0DH, 0AH, '$'
DATA ENDS
CODE SEGMENT
  ASSUME CS:CODE, DS:DATA
START:
  MOV AX, DATA
  MOV DS, AX
  XOR AX, AX
  LEA BX, TABL
  MOV CX, COUNT
LOP:
  ADD AL, [BX]
  DAA
  JNC LL
  PUSH AX            ; 处理百位/千位进位（也保持 BCD 格式）
  MOV AL, AH
  ADD AL, 1
  DAA
  MOV DL, AL
  POP AX
  MOV AH, DL
LL:
  INC BX
  DEC CX             ; ⚠️ 原答案误写 DEC BX，循环计数须减 CX！
  JNZ LOP
  MOV SUM, AX        ; 保存 4 位压缩 BCD 总和
  ; 拆分为 4 个 ASCII 数字写入 DISP 并用 09H 功能显示
  MOV DX, AX
  MOV CL, 4
  AND AX, 0F0FH
  AND DX, 0F0F0H
  SHR DX, CL
  LEA BX, DISP
  ADD DH, 30H
  MOV [BX], DH
  ADD AH, 30H
  MOV [BX+1], AH
  ADD DL, 30H
  MOV [BX+2], DL
  ADD AL, 30H
  MOV [BX+3], AL
  LEA DX, DISP
  MOV AH, 9
  INT 21H
  MOV AX, 4C00H
  INT 21H
CODE ENDS
END START
```

## 第 6 题：【第3次作业 第7题 / 作业11】统计 BLOCK1 与 BLOCK2 对应位不同个数 & 字母串从小到大排序

*原站题号：hw08 ｜ 题型：汇编题 ｜ 标签：书面作业 · 第3次*

**参考答案：**

**1）统计 BLOCK1 和 BLOCK2 两个单元中对应位不同的位数（第4章第7题）：**

```
; 设 BLOCK1、BLOCK2 为字节单元（若为字单元改用 AX、CX=16）
MOV AL, BLOCK1
XOR AL, BLOCK2     ; 对应位不同则该位为 1，相同为 0
MOV CX, 8
XOR BL, BL         ; BL 存放不同位计数
CNT_LP:
  SHR AL, 1        ; 逐位移入 CF
  ADC BL, 0        ; 若 CF=1 则 BL+1
  LOOP CNT_LP
MOV DIFF_CNT, BL
```

**2）将混乱字母串按 ASCII 从小到大冒泡排序并显示（作业 11，已修正原答案交换与 INT 21H 笔误）：**

```
DATA SEGMENT
  ZZ    DB 'EDKLOMGAXT'
  COUNT EQU $-ZZ
        DB 0DH, 0AH, '$'
DATA ENDS
CODE SEGMENT
  ASSUME CS:CODE, DS:DATA
START:
  MOV AX, DATA
  MOV DS, AX
  MOV DI, COUNT
LOP:
  MOV DX, 1          ; 有序标志（1=本轮无交换）
  DEC DI
  JZ  DONE
  MOV CX, DI
  XOR SI, SI
L1:
  MOV AL, ZZ[SI]
  CMP AL, ZZ[SI+1]
  JBE A1
  XCHG AL, ZZ[SI+1]  ; ⚠️ 原答案误写 ZZ[SI]，应与相邻元素 ZZ[SI+1] 交换！
  MOV ZZ[SI], AL
  MOV DX, 0          ; 发生了交换
A1:
  INC SI
  LOOP L1
  CMP DX, 0
  JE  LOP
DONE:
  LEA DX, ZZ
  MOV AH, 9
  INT 21H            ; ⚠️ 原答案漏写 INT 21H 且误拼为 INT AX, 4C00H
  MOV AX, 4C00H
  INT 21H
CODE ENDS
END START
```
