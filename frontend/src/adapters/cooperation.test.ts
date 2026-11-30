import {describe,it,expect} from 'vitest' // 引入规则验证工具。
import {playRound,totals} from './cooperation' // 引入游戏回合计算。
describe('合作游戏的透明规则',()=>{ // 验证模拟伙伴行为与累计得分。
  it('回应型伙伴首轮合作且不偷看本轮选择',()=>{expect(playRound('mirror',[],1)).toEqual({you:1,partner:0,points:[5,0]})}) // 验证同时决策边界。
  it('回应型伙伴重复上一轮行动',()=>{const first=playRound('mirror',[],1);expect(playRound('mirror',[first],0)).toEqual({you:0,partner:1,points:[0,5]})}) // 验证跨轮影响。
  it('双方持续合作八轮各得二十四分',()=>{expect(totals(Array.from({length:8},()=>playRound('friendly',[],0)))).toEqual([24,24])}) // 验证累计计算。
  it('双方争取各得一分',()=>{expect(playRound('selfish',[],1).points).toEqual([1,1])}) // 验证收益矩阵一致性。
}) // 结束规则测试。
