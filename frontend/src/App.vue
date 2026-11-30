<script setup lang="ts">
import LearningHub from './LearningHub.vue' // 引入新增学习平台。
import {computed,ref} from 'vue' // 导入响应式功能。
import {games,knowledge,solve,run,readRecords,writeRecords,clearRecords,type RecordItem} from './adapters/game' // 导入真实工具。
const page=ref('hub') // 保存学习平台与原工作台的页面状态。
const selected=ref(0),answer=ref(''),error=ref(''),teacher=ref(false),fail=ref(false) // 初始化页面状态。
const game=computed(()=>games[selected.value]) // 选择教学案例。
const result=computed(()=>solve(game.value.matrix)) // 调用确定性计算。
const records=ref<RecordItem[]>([]),latest=ref<RecordItem|null>(null) // 初始化证据记录。
try {records.value=readRecords()} catch(e) {error.value=(e as Error).message} // 读取失败显示错误。
function change(){answer.value='';latest.value=null;error.value=''} // 切换案例重置当前输入。
function submit(){ // 执行一次任务。
  latest.value=null;error.value='' // 清除陈旧结果。
  try{const item=run(game.value,answer.value,fail.value);const next=[item,...records.value].slice(0,100);writeRecords(next);records.value=next;latest.value=item}catch(e){error.value=(e as Error).message} // 执行、保存并处理异常。
} // 结束任务入口。
function remove(){if(confirm('确定清空本机演示记录？')){try{clearRecords();records.value=[];latest.value=null;error.value=''}catch(e){error.value=(e as Error).message}}} // 确认后清空指定记录。
function review(item:RecordItem){ // 保存教师复核意见。
  const note=prompt('填写复核意见（本机演示，无身份认证）',item.review) // 收集意见。
  if(note===null)return // 取消时退出。
  try{const next=records.value.map(x=>x.id===item.id?{...x,review:note.trim()||'待人工复核'}:x);writeRecords(next);records.value=next}catch(e){error.value=(e as Error).message} // 保存并显示异常。
} // 结束复核。
function download(){const url=URL.createObjectURL(new Blob([JSON.stringify(records.value,null,2)],{type:'application/json'}));const a=document.createElement('a');a.href=url;a.download='情境学习证据.json';a.click();URL.revokeObjectURL(url)} // 导出真实证据快照。
</script>
<template>
  <!-- 导航说明项目身份和操作入口。 -->
  <header><b>启思<small>情境决策学习助手</small></b><nav><button @click="page='hub'">学习空间</button><button @click="page='workbench';teacher=false">学生工作台</button><button @click="page='workbench';teacher=true">教师复核</button></nav></header>
  <!-- 以收益矩阵和学生解释为中心呈现任务。 -->
  <LearningHub v-if="page==='hub'" @open="page='workbench';teacher=false" /> <!-- 展示新增学习平台。 -->
  <main v-else><div class="intro"><div><p>教学演示 · 本地数据 · 规则基线</p><h1>好的选择，也需要好的理由。</h1><p>比较收益，检查单方偏离，再审视自己的解释。</p></div><span>真实工具计算<br>未调用外部大模型</span></div><p v-if="error" role="alert" class="error">{{error}}</p>
    <!-- 学生工作台允许切换三类案例并运行完整任务。 -->
    <section v-if="!teacher" class="workspace"><div><label for="case">选择教学案例</label><select id="case" v-model="selected" @change="change"><option v-for="(g,i) in games" :key="g.id" :value="i">{{g.title}}</option></select><h2>{{game.title}}</h2><p>{{game.description}}</p><table><caption>收益矩阵：每格依次为甲、乙收益</caption><thead><tr><th>甲 ＼ 乙</th><th v-for="s in game.strategies" :key="s">{{s}}</th></tr></thead><tbody><tr v-for="(row,i) in game.matrix" :key="i"><th>{{game.strategies[i]}}</th><td v-for="(cell,j) in row" :key="j" :class="{equilibrium:result.cells[i*2+j].bestA&&result.cells[i*2+j].bestB}"><strong>{{cell[0]}}，{{cell[1]}}</strong><small>{{result.cells[i*2+j].bestA?'甲的最优回应':''}}</small><small>{{result.cells[i*2+j].bestB?'乙的最优回应':''}}</small></td></tr></tbody></table><b>纯策略均衡：{{result.equilibria.length}} 个</b><p>{{result.equilibria.length?'双方最优回应重合的格子已标出。':'未找到纯策略均衡，不排除混合策略均衡。'}}</p><p>最高总收益：{{result.optimal[0].total}}。本例约定收益可相加。</p></div><div><h2>你的判断是什么？</h2><p>哪些组合是均衡？总收益最高的组合一定稳定吗？请用收益变化说明理由。</p><label for="answer">策略判断与理由</label><textarea id="answer" v-model="answer" maxlength="3000" rows="7" placeholder="例如：双方合作总收益最高，但甲可以通过单独改变策略获得更多收益……"></textarea><small>{{answer.length}} / 3000 字</small><label class="check"><input type="checkbox" v-model="fail">模拟计算工具失败（异常验收）</label><button class="primary" @click="submit">运行工具并分析回答</button><article v-if="latest" class="feedback"><h3>反馈与证据</h3><blockquote>{{latest.quote}}</blockquote><p>{{latest.feedback}}</p><small>原文仅作为复核线索，不自动评价成绩。</small><details><summary>查看真实执行记录</summary><p>任务：{{latest.id}}</p><p v-for="log in latest.logs" :key="log.stage">{{log.stage}}：{{log.status}}，{{log.durationMs.toFixed(2)}} 毫秒</p><p>知识引用：{{latest.knowledgeIds.join('、')}}</p></details></article></div></section>
    <!-- 教师界面支持导出和人工复核。 -->
    <section v-else class="teacher"><h2>学习证据与教师复核</h2><p>共 {{records.length}} 条记录；本机演示，无账号认证，请勿录入真实身份。</p><button @click="download">导出证据记录</button> <button @click="remove">清空本地记录</button><p v-if="!records.length">暂无记录，请先完成一次回答。</p><article v-for="item in records" :key="item.id"><h3>{{item.game.title}} <small>{{new Date(item.createdAt).toLocaleString('zh-CN')}}</small></h3><p>回答：{{item.answer}}</p><p>{{item.feedback}}</p><p>复核意见：{{item.review}}</p><button @click="review(item)">填写复核意见</button><details><summary>任务日志</summary><pre>{{JSON.stringify({id:item.id,mode:item.mode,knowledge:item.knowledgeIds,logs:item.logs},null,2)}}</pre></details></article></section>
    <!-- 知识条目保留可核查来源。 -->
    <section class="knowledge"><h2>理解概念，核对出处</h2><div><article v-for="k in knowledge" :key="k.id"><small>{{k.id}}</small><h3>{{k.title}}</h3><p>{{k.text}}</p><a :href="k.url" target="_blank" rel="noopener noreferrer">查看资料出处</a></article></div></section><footer>案例收益为自编教学数据。记录保存在当前浏览器，最多100条。移动云尚未开通。</footer>
  </main>
</template>
<style>
*{box-sizing:border-box} /* 统一尺寸计算。 */
body{margin:0;background:#f8f7fc;color:#172f4b;font-family:'Microsoft YaHei',sans-serif;font-size:16px;line-height:1.7} /* 定义学习界面的基本字体和配色。 */
header{background:white;color:#4c4194;padding:20px 5%;display:flex;justify-content:space-between;align-items:center;gap:20px}header b{font-size:24px}small{display:block;font-size:13px;font-weight:normal}nav{display:flex;gap:10px} /* 设置顶部导航。 */
button,select,textarea{font:inherit}button{cursor:pointer;border:1px solid #9bb2c8;border-radius:10px;padding:9px 16px;background:white;color:#173e61}button:hover{background:#dceaf7} /* 统一按钮交互。 */
main{max-width:1320px;margin:auto;padding:30px 32px}.intro{display:flex;justify-content:space-between;align-items:center;margin-bottom:28px}h1{font-size:36px;margin:8px 0;font-family:'SimSun',serif}h2{font-size:23px}h3{font-size:18px}.intro span{border-left:3px solid #477899;padding:10px 20px;font-size:14px} /* 建立信息层次。 */
.workspace{display:grid;grid-template-columns:1fr 1fr;background:white;border:1px solid #c7d5e4;border-radius:12px;overflow:hidden}.workspace>div{padding:28px}.workspace>div:first-child{border-right:1px solid #d6e0ea} /* 并排展示计算与思考。 */
select,textarea{width:100%;border:1px solid #a8bccd;border-radius:6px;padding:10px;background:white;color:#172f4b}textarea{resize:vertical}label{display:block;font-weight:bold;margin-bottom:8px}.check{font-size:14px;font-weight:normal;margin-top:15px}.primary{display:block;width:100%;background:#205a85;color:white;margin-top:18px} /* 设置输入与主操作。 */
table{border-collapse:collapse;width:100%;margin:24px 0}caption{font-size:14px;text-align:left;margin-bottom:10px}th,td{border:1px solid #becfe0;padding:12px;text-align:center}th{background:#edf3f9}td strong{font-size:24px}.equilibrium{background:#e0f0e9;outline:2px solid #397e68;outline-offset:-2px} /* 用真实计算结果突出均衡。 */
.feedback,.teacher article{border-top:1px solid #c7d5e4;margin-top:20px;padding-top:12px}blockquote{margin:10px 0;padding:10px 16px;background:#eff5fa;border-left:3px solid #6a94b7}details{margin-top:15px;font-size:14px;overflow-wrap:anywhere}summary{cursor:pointer}.error{padding:16px;background:#fff0ed;color:#922e22;border:1px solid #d78e83} /* 呈现证据和失败状态。 */
.knowledge{margin-top:32px}.knowledge>div{display:grid;grid-template-columns:repeat(3,1fr);gap:24px}.knowledge article{border-top:3px solid #9ab3ca;padding:14px 0}a{color:#215b86}footer{margin-top:30px;padding-top:20px;border-top:1px solid #c9d7e4;font-size:13px}.teacher{background:white;padding:28px;border:1px solid #c7d5e4;border-radius:10px}pre{white-space:pre-wrap;overflow-wrap:anywhere} /* 排列资料与教师记录。 */
:focus-visible{outline:3px solid #bd6c21;outline-offset:3px}@media(max-width:760px){header,.intro{flex-direction:column;align-items:flex-start}main{padding:20px 14px}h1{font-size:28px}.workspace,.knowledge>div{grid-template-columns:1fr}.workspace>div:first-child{border-right:0;border-bottom:1px solid #d6e0ea}.workspace>div{padding:18px}th,td{padding:8px}} /* 支持键盘操作和手机布局。 */
</style>
