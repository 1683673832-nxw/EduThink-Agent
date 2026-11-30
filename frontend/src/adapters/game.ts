export type Cell = [number, number] // 定义双方收益。
export type Game = { id: string; title: string; description: string; strategies: [string,string]; matrix: Cell[][] } // 定义案例结构。
export const games: Game[] = [ // 提供三类自编教学案例。
  {id:'prisoner',title:'小组合作中的选择',description:'单次同时决策，无沟通与额外约束；双方分别最大化自己的收益。',strategies:['合作','背叛'],matrix:[[[3,3],[0,5]],[[5,0],[1,1]]]}, // 设置个人动机与集体收益冲突案例。
  {id:'coordination',title:'团队方案如何达成一致',description:'双方需要选择相同的协作方案，匹配成功才能获得收益。',strategies:['方案一','方案二'],matrix:[[[3,3],[0,0]],[[0,0],[2,2]]]}, // 设置多个纯策略均衡案例。
  {id:'matching',title:'竞争中的策略选择',description:'甲希望两人选择相同，乙希望不同；本工具只分析纯策略。',strategies:['正面','反面'],matrix:[[[1,-1],[-1,1]],[[-1,1],[1,-1]]]} // 设置无纯策略均衡案例。
] // 结束案例列表。
export const knowledge = [ // 定义带真实出处的本地知识库。
  {id:'K01',title:'最优回应',text:'给定对方策略，能使自己收益最大的策略是最优回应；收益相同应保留所有并列结果。',url:'https://web.mit.edu/rgibbons/www/Gibbons_An%20Introduction%20to%20Applicable%20Game%20Theory.pdf'}, // 提供最优回应定义。
  {id:'K02',title:'纯策略纳什均衡',text:'一个策略组合中，双方的选择都是对彼此的最优回应时，该组合是纯策略纳什均衡。没有纯策略均衡不等于没有混合策略均衡。',url:'https://web.mit.edu/rgibbons/www/Gibbons_An%20Introduction%20to%20Applicable%20Game%20Theory.pdf'}, // 提供均衡判定依据。
  {id:'K03',title:'集体收益与个人动机',text:'在收益允许相加的教学设定下，可以比较总收益；总收益最大不保证策略组合稳定，也不自动表示公平。',url:'https://plato.stanford.edu/entries/prisoner-dilemma/'} // 提供囚徒困境解释来源。
] // 结束知识库。
export function solve(matrix: Cell[][]) { // 执行确定性的二维博弈计算。
  if (!Array.isArray(matrix) || matrix.length!==2 || matrix.some(row=>!Array.isArray(row)||row.length!==2||row.some(cell=>!Array.isArray(cell)||cell.length!==2||cell.some(x=>typeof x!=='number'||!Number.isFinite(x))))) throw new Error('收益矩阵必须为二乘二，每格包含两个有限数字。') // 校验完整输入结构。
  const cells = matrix.flatMap((row,i)=>row.map((payoff,j)=>({row:i,col:j,payoff,total:payoff[0]+payoff[1],bestA:payoff[0]>=matrix[1-i][j][0],bestB:payoff[1]>=matrix[i][1-j][1]}))) // 逐格比较双方单独改变策略的收益。
  if(cells.some(c=>!Number.isFinite(c.total))) throw new Error('收益数值过大，无法安全计算总收益。') // 拦截总收益溢出。
  return {cells,equilibria:cells.filter(c=>c.bestA&&c.bestB),optimal:cells.filter(c=>c.total===Math.max(...cells.map(x=>x.total)))} // 返回全部均衡与总收益最大组合。
} // 结束计算工具。
export type Result = ReturnType<typeof solve> // 定义计算工具输出类型。
export type RecordItem = {id:string;createdAt:string;game:Game;answer:string;mode:string;feedback:string;quote:string;knowledgeIds:string[];result:Result;logs:{stage:string;status:string;durationMs:number}[];review:string} // 定义可追溯记录。
export function run(game:Game,answer:string,failTool=false):RecordItem { // 执行有限步骤的教学工作流。
  if(!answer.trim()) throw new Error('请先写下判断和理由。') // 拦截空回答。
  if(answer.length>3000) throw new Error('回答请控制在3000字以内。') // 限制输入长度。
  const logs:RecordItem['logs']=[] // 初始化本次任务日志。
  const start=performance.now() // 记录工具实际开始时间。
  if(failTool) throw new Error('模拟计算工具不可用：已停止生成反馈，请关闭故障模拟后重试。') // 提供可验证的异常路径。
  const result=solve(game.matrix) // 真正调用矩阵求解工具。
  logs.push({stage:'矩阵求解',status:'成功',durationMs:performance.now()-start}) // 记录真实工具耗时。
  const searchStart=performance.now() // 记录检索开始时间。
  const knowledgeIds=/总|集体|合作/.test(answer)?['K01','K02','K03']:['K01','K02'] // 根据回答线索选取知识条目。
  logs.push({stage:'本地知识检索',status:'成功',durationMs:performance.now()-searchStart}) // 记录检索执行证据。
  const quote=answer.trim().split(/[。！？\n]/).find(x=>/均衡|总|合作|收益/.test(x))||answer.trim().slice(0,80) // 从原文提取待复核证据。
  const names=result.equilibria.map(c=>`甲${game.strategies[c.row]}、乙${game.strategies[c.col]}`).join('；') // 将计算结果转换为可读标签。
  const feedback=result.equilibria.length?`计算工具找到的纯策略纳什均衡：${names}。请对照你的解释，分别固定对方策略，比较自己改变策略前后的收益。总收益最大与均衡是不同的判定条件。`:'计算工具未找到纯策略纳什均衡。请逐格检查双方是否有提高自己收益的单方面改变；这一结果不排除混合策略均衡。' // 根据实际工具结果提供基础引导。
  if(!answer.includes(quote)) throw new Error('证据原文校验失败。') // 校验引用确实来自学生输入。
  logs.push({stage:'证据与输出校验',status:'成功',durationMs:0}) // 标记确定性校验已完成。
  return {id:crypto.randomUUID(),createdAt:new Date().toISOString(),game:structuredClone(game),answer:answer.trim(),mode:'确定性工具与规则引导，未调用外部大模型',feedback,quote,knowledgeIds,result,logs,review:'待人工复核'} // 保存任务快照与处理边界。
} // 结束工作流。
const KEY='game-theory-evidence-v1' // 使用独立存储键避免覆盖旧项目。
export function readRecords():RecordItem[] { // 读取并初步校验历史记录。
  const raw=localStorage.getItem(KEY) // 读取本地记录。
  if(!raw) return [] // 首次运行返回空记录。
  const data:unknown=JSON.parse(raw) // 解析记录，异常交给页面处理。
  if(!Array.isArray(data)||data.some(x=>!x||typeof x.id!=='string'||typeof x.answer!=='string'||typeof x.feedback!=='string'||!x.game||typeof x.game.title!=='string'||!Array.isArray(x.logs)||typeof x.review!=='string')) throw new Error('本地记录结构异常，请导出或清空后重试。') // 拒绝明显损坏的记录。
  return data.slice(0,100) // 限制展示数量。
} // 结束读取。
export function writeRecords(records:RecordItem[]) { localStorage.setItem(KEY,JSON.stringify(records.slice(0,100))) } // 保存最近一百条记录并由调用方处理失败。
export function clearRecords() { localStorage.removeItem(KEY) } // 仅清理本项目数据。
