export const challenges = [ // 定义可核验答案的情境练习。
  {id:'cooperate',title:'合作一定稳定吗？',topic:'小组合作',question:'两人合作各得3分；一人单独背叛可得5分。双方合作是否稳定？',options:['稳定，因为总分最高','不稳定，有人可以单独提高得分','只看另一人的心情'],correct:1,explanation:'当对方合作时，自己从合作改为背叛，收益从3变为5，因此存在有利的单方改变。'}, // 区分集体收益与稳定性。
  {id:'coordinate',title:'找到共同方案',topic:'团队协调',question:'双方选同一方案分别得3分或2分，选不同方案均得0分。有多少个纯策略均衡？',options:['0个','1个','2个'],correct:2,explanation:'选同一方案时，任何人单独切换都会降到0分，因此两个匹配组合都稳定。'}, // 验证多个解。
  {id:'none',title:'没有稳定格子怎么办？',topic:'竞争选择',question:'检查所有格子都发现有人想改变选择，可以得出什么结论？',options:['没有纯策略均衡','计算一定出错','任何形式的均衡都不存在'],correct:0,explanation:'这只说明没有纯策略均衡，不排除采用概率选择的混合策略均衡。'}, // 限制结论范围。
  {id:'tie',title:'一样好，也算好',topic:'边界思考',question:'固定对方选择后，自己的两个策略收益相同。最优回应应如何记录？',options:['只记录第一个','两个都保留','两个都删除'],correct:1,explanation:'最优回应允许并列。使用大于等于比较，才能保留全部可能的均衡。'}, // 检查并列收益理解。
  {id:'fair',title:'总分高就公平吗？',topic:'理性判断',question:'甲得10分、乙得0分，总分高于两人各得4分。前者一定更公平吗？',options:['是，总分决定公平','不是，还要考虑分配标准','只要甲满意就公平'],correct:1,explanation:'总收益只衡量总量，公平还涉及收益分配与采用的评价标准。'}, // 区分总量和公平。
  {id:'evidence',title:'给判断找证据',topic:'表达练习',question:'解释一个组合为何稳定，最有力的证据是哪项？',options:['大家似乎都喜欢它','它看上去最合理','固定对方选择后，双方都无法单独获得更高收益'],correct:2,explanation:'逐个检查双方的单方改变，是纯策略均衡的判定依据。'}, // 训练基于计算的解释。
] // 结束题库。
export type Attempt = {id:string;choice:number;correct:boolean;time:string} // 定义客观练习记录。
export function grade(id:string,choice:number):Attempt { // 根据预设标准判定选择题。
  const question=challenges.find(item=>item.id===id) // 查找对应题目。
  if(!question||!Number.isInteger(choice)||choice<0||choice>=question.options.length) throw new Error('请选择有效的题目和选项。') // 拒绝越界输入。
  return {id,choice,correct:choice===question.correct,time:new Date().toISOString()} // 返回带时间的实际作答结果。
} // 结束判题。
export function loadAttempts():Attempt[] { // 读取独立的练习档案。
  const data:unknown=JSON.parse(localStorage.getItem('eduthink-practice-v1')||'[]') // 解析当前浏览器的数据。
  if(!Array.isArray(data)||data.some(x=>!x||typeof x.time!=='string'||Number.isNaN(Date.parse(x.time))||!challenges.some(q=>q.id===x.id)||!Number.isInteger(x.choice)||x.choice<0||x.choice>2||typeof x.correct!=='boolean')) throw new Error('练习档案读取失败，可清空练习记录后重新开始。') // 校验存储结构。
  return data.slice(0,200).map(x=>({...x,correct:challenges.find(q=>q.id===x.id)!.correct===x.choice})) // 按题库重新校验历史结果。
} // 结束读取。
export function saveAttempts(data:Attempt[]) { localStorage.setItem('eduthink-practice-v1',JSON.stringify(data.slice(0,200))) } // 保存最近两百次练习。
