import {describe,it,expect} from 'vitest' // 导入测试工具。
import {games,solve,run} from './game' // 导入被测实际函数。
describe('博弈计算与任务边界',()=>{ // 组织有明确预期结果的测试。
  it('囚徒困境只有双方背叛均衡',()=>{expect(solve(games[0].matrix).equilibria.map(c=>[c.row,c.col])).toEqual([[1,1]])}) // 检查唯一均衡。
  it('协调博弈保留两个均衡',()=>{expect(solve(games[1].matrix).equilibria).toHaveLength(2)}) // 检查多解。
  it('匹配硬币无纯策略均衡',()=>{expect(solve(games[2].matrix).equilibria).toHaveLength(0)}) // 检查空解范围。
  it('并列收益保留所有回应',()=>{expect(solve([[[1,1],[1,1]],[[1,1],[1,1]]]).equilibria).toHaveLength(4)}) // 检查等值边界。
  it('总收益最优与均衡分离',()=>{expect(solve(games[0].matrix).optimal.map(c=>[c.row,c.col])).toEqual([[0,0]])}) // 检查目标差异。
  it('非法矩阵拒绝执行',()=>{expect(()=>solve([])).toThrow('收益矩阵')}) // 检查缺失数据。
  it('非有限收益拒绝执行',()=>{expect(()=>solve([[[NaN,1],[0,0]],[[0,0],[1,1]]])).toThrow()}) // 检查数值边界。
  it('空回答被拦截',()=>{expect(()=>run(games[0],' ')).toThrow('请先')}) // 检查空输入。
  it('工具失败不产生反馈',()=>{expect(()=>run(games[0],'双方合作',true)).toThrow('已停止')}) // 检查异常回退。
  it('证据源自原文且具有工具日志',()=>{const r=run(games[0],'双方合作总收益最高。');expect(r.answer).toContain(r.quote);expect(r.logs).toHaveLength(3);expect(r.knowledgeIds).toContain('K03')}) // 检查证据与知识引用。
}) // 结束测试集。
