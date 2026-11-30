import {describe,it,expect} from 'vitest' // 引入客观判题测试工具。
import {grade,challenges} from './practice' // 引入新增题库与评分函数。
describe('情境练习判定',()=>{ // 验证学习档案使用的判题逻辑。
  it('全部题目的正确选项均判为正确',()=>{for(const q of challenges)expect(grade(q.id,q.correct).correct).toBe(true)}) // 验证六题答案映射。
  it('错误选项不能获得通关记录',()=>{expect(grade('cooperate',0).correct).toBe(false)}) // 防止错误回答被计为掌握。
  it('未知题目和越界选择被拒绝',()=>{expect(()=>grade('missing',0)).toThrow();expect(()=>grade('cooperate',-1)).toThrow();expect(()=>grade('cooperate',3)).toThrow()}) // 验证输入边界。
}) // 结束练习测试。
