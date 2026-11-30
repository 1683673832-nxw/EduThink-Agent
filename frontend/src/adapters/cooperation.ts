import {games} from './game' // 复用已有案例的真实收益矩阵。
export type Move=0|1 // 零表示合作，一表示独自争取。
export type Partner='mirror'|'friendly'|'selfish' // 定义三个透明且确定性的模拟伙伴。
export type Round={you:Move;partner:Move;points:[number,number]} // 保存每回合的实际决策与得分。
export function playRound(mode:Partner,history:Round[],you:Move):Round { // 依据历史决定伙伴行动，再读取矩阵得分。
  if(!['mirror','friendly','selfish'].includes(mode)||![0,1].includes(you))throw new Error('伙伴或选择无效。') // 拒绝非法输入。
  const partner:Move=mode==='selfish'?1:mode==='friendly'?0:history.length?history[history.length-1].you:0 // 回应型伙伴只参考上一轮，不偷看本轮行动。
  return {you,partner,points:[...games[0].matrix[you][partner]]} // 创建独立结果，避免修改原案例。
} // 结束回合计算。
export function totals(history:Round[]):[number,number] {return history.reduce<[number,number]>((sum,r)=>[sum[0]+r.points[0],sum[1]+r.points[1]],[0,0])} // 累加真实回合得分。
