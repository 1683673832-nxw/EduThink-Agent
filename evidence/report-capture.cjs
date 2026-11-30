const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright'); // 导入截图工具。
const fs=require('node:fs'); // 保存本次演示数据。
(async()=>{ // 使用独立环境采集报告截图。
const browser=await chromium.launch({channel:'msedge',headless:true}); // 启动不带用户资料的浏览器。
const page=await browser.newPage({viewport:{width:1280,height:1000}}); // 设置报告截图的统一宽度。
await page.goto('http://127.0.0.1:5174'); // 进入实际运行的应用。
await page.getByRole('button',{name:'开始情境挑战',exact:true}).waitFor(); // 等待学习界面加载。
await page.screenshot({path:__dirname+'/R01-学习地图.png',fullPage:true}); // 保存真实学习首页。
await page.getByRole('button',{name:'开始情境挑战',exact:true}).click(); // 进入教学挑战。
await page.getByRole('button',{name:'B 不稳定，有人可以单独提高得分',exact:true}).click(); // 选择用于演示的正确选项。
await page.getByRole('button',{name:'提交选择',exact:true}).click(); // 生成真实判题与解释。
await page.locator('.quiz-layout').screenshot({path:__dirname+'/R02-情境挑战.png'}); // 保存题目及解析区域。
await page.getByRole('button',{name:'学习档案',exact:true}).click(); // 打开本次演示产生的档案。
await page.locator('.progress-panel').screenshot({path:__dirname+'/R04-学习档案.png'}); // 保存真实进度与历史。
await page.getByRole('button',{name:'策略实验室',exact:true}).click(); // 打开可编辑策略模拟器。
await page.locator('.lab-panel').screenshot({path:__dirname+'/R03-策略实验室.png'}); // 保存收益输入与分析结果。
await page.getByRole('button',{name:'合作小游戏',exact:true}).click(); // 进入动态合作实验。
await page.getByLabel('减少动画',{exact:true}).check(); // 缩短演示采集等待，不改变规则。
for(const move of ['独自争取','一起合作']){await page.getByRole('button',{name:move,exact:true}).click();await page.getByRole('button',{name:'一起合作',exact:true}).waitFor({state:'visible'});await page.waitForFunction(()=>!document.querySelector('.cooperate').disabled)} // 实际完成两轮互相影响的决策。
await page.locator('.game-layout').screenshot({path:__dirname+'/R05-合作实验.png'}); // 保存双方行动及累计得分。
await page.getByRole('button',{name:'下一步',exact:true}).click(); // 推进到甲单独改变选择的步骤。
await page.locator('.step-demo').screenshot({path:__dirname+'/R06-动画演示.png'}); // 保存高亮矩阵与对应解释。
await page.getByRole('button',{name:'学生工作台',exact:true}).click(); // 打开原回答功能。
await page.getByLabel('策略判断与理由').fill('我认为双方合作总收益最高，但甲可以单独改变策略，将收益从3提高到5，所以双方合作不稳定。'); // 输入自编演示回答。
await page.getByRole('button',{name:'运行工具并分析回答',exact:true}).click(); // 真正执行工具工作流。
await page.locator('.workspace').screenshot({path:__dirname+'/R07-回答分析.png'}); // 保存回答与工具反馈。
await page.getByRole('button',{name:'教师复核',exact:true}).click(); // 查看演示回答的复核入口。
await page.locator('.teacher').screenshot({path:__dirname+'/R08-教师复核.png'}); // 保存未伪造人工意见的教师视图。
fs.writeFileSync(__dirname+'/report-demo.json',JSON.stringify(await page.evaluate(()=>({practice:JSON.parse(localStorage.getItem('eduthink-practice-v1')||'[]'),answers:JSON.parse(localStorage.getItem('game-theory-evidence-v1')||'[]')})),null,2)); // 保存截图对应的实际演示记录。
await browser.close(); // 关闭采集浏览器。
console.log('已采集8张真实界面截图及对应演示数据。'); // 输出采集摘要。
})().catch(e=>{console.error(e);process.exitCode=1}); // 显式报告采集失败。
