# FPGA 与 Verilog · 互动填空参考答案

> 原站互动填空题在网页中作答与批改；这里只保存标准答案，方便自查或让模型核对你的填法。原站：https://just-solon.github.io/nwafu-study-hub/fpga/ ｜ 总目录：https://just-solon.github.io/nwafu-study-hub/llm/fpga/index.md

## 1. 按键消抖状态转移图（12 空）

1. 空 1：`sw·m_tick'`
2. 空 2：`sw·m_tick'`
3. 空 3：`sw·m_tick'`
4. 空 4：`sw·m_tick`
5. 空 5：`sw·m_tick`
6. 空 6：`sw·m_tick`
7. 空 7：`sw'·m_tick`
8. 空 8：`sw'·m_tick`
9. 空 9：`sw'·m_tick'`
10. 空 10：`sw'·m_tick'`
11. 空 11：`sw'·m_tick'`
12. 空 12：`sw'·m_tick`

## 2. 移位累加乘法器（Mult_repeat & Mult_display_top）（3 空）

1. 空 1：`N`
2. 空 2：`8`
3. 空 3：`.op0(op0), .op1(op1), .result(mul_result_temp)`
   - 原站同样判对的其他写法：`.op0(op0),.op1(op1),.mul_result(mul_result_temp)`

## 3. 计数器 + 边沿检测按键消抖（Key_debounce）（2 空）

1. 空 1：`0`
   - 原站同样判对的其他写法：`20'd0`、`20'b0`、`'d0`、`1'b0`
2. 空 2：`sw`

## 4. 串口发送器（uart_tx）基于 tx_cnt 赋值（5 空）

1. 空 1：`1'b0`
   - 原站同样判对的其他写法：`0`
2. 空 2：`tx_data_t[0]`
3. 空 3：`tx_data_t[7]`
4. 空 4：`1'b1`
   - 原站同样判对的其他写法：`1`
5. 空 5：`1'b1`
   - 原站同样判对的其他写法：`1`

> 乘法器端口连接一空：原站注明 `.result(mul_result_temp)` 与 `.mul_result(mul_result_temp)` 两种写法均判对；考试时请以试卷上子模块的端口名为准。
