const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright'); // 导入浏览器自动化工具。
const fs=require('node:fs'); // 保存真实检查结果。
(async()=>{ // 启动独立浏览器检查。
const browser=await chromium.launch({channel:'msedge',headless:true}); // 使用无用户数据的浏览器。
const page=await browser.newPage({viewport:{width:1440,height:1000}}); // 设置桌面视口。
const checks=[];const errors=[]; // 收集功能检查和运行错误。
page.on('pageerror',e=>errors.push(e.message)); // 记录未捕获页面异常。
await page.goto('http://127.0.0.1:5174'); // 访问本地新版页面。
await page.getByRole('button',{name:'开始情境挑战',exact:true}).waitFor(); // 等待应用挂载。
await page.screenshot({path:__dirname+'/V2-学习地图.png',fullPage:true}); // 保存首页真实截图。
await page.getByRole('button',{name:'开始情境挑战',exact:true}).click(); // 进入挑战功能。
await page.getByRole('button',{name:'提交选择',exact:true}).click(); // 检查未选择时的提示。
checks.push({test:'空选择提示',passed:await page.getByRole('status').isVisible()}); // 记录空输入结果。
await page.getByRole('button',{name:'A 稳定，因为总分最高',exact:true}).click(); // 提交一道错误答案。
await page.getByRole('button',{name:'提交选择',exact:true}).click(); // 执行真实判题与保存。
checks.push({test:'错误答案解析',passed:await page.getByText('这次有新发现。',{exact:true}).isVisible()}); // 验证错误反馈。
await page.getByRole('button',{name:'学习档案',exact:true}).click(); // 查看学习历史。
checks.push({test:'错题记录出现',passed:await page.getByRole('button',{name:'重练：合作一定稳定吗？'}).isVisible()}); // 验证错题入口。
await page.getByRole('button',{name:'重练：合作一定稳定吗？'}).click(); // 重练当前题。
await page.getByRole('button',{name:'B 不稳定，有人可以单独提高得分',exact:true}).click(); // 选择正确答案。
await page.getByRole('button',{name:'提交选择',exact:true}).click(); // 保存正确尝试。
await page.screenshot({path:__dirname+'/V2-挑战解析.png',fullPage:true}); // 保存挑战截图。
await page.reload(); // 检查刷新后的记录保留。
await page.getByRole('button',{name:'学习档案',exact:true}).click(); // 重新进入档案。
checks.push({test:'刷新保留两次尝试且移出错题',passed:await page.locator('.history li').count()===2&&await page.getByRole('button',{name:'重练：合作一定稳定吗？'}).count()===0}); // 核验真实持久化和错题更新。
const downloadPromise=page.waitForEvent('download'); // 等待真实下载事件。
await page.getByRole('button',{name:'导出学习档案',exact:true}).click(); // 导出当前档案。
checks.push({test:'导出档案',passed:(await downloadPromise).suggestedFilename()==='启思学习档案.json'}); // 验证导出行为。
await page.screenshot({path:__dirname+'/V2-学习档案.png',fullPage:true}); // 保存档案截图。
await page.getByRole('button',{name:'策略实验室',exact:true}).click(); // 打开模拟器。
for(const input of await page.locator('.payoff-inputs input').all())await input.fill('1'); // 构造四个均衡的并列边界。
checks.push({test:'矩阵编辑联动四个均衡',passed:await page.locator('.matrix-row .stable').count()===4}); // 核验算法与交互联动。
await page.locator('.payoff-inputs input').first().fill(''); // 清空数值制造非法输入。
checks.push({test:'空收益拒绝计算',passed:await page.getByRole('alert').isVisible()}); // 验证输入校验。
await page.getByRole('button',{name:'恢复案例数据',exact:true}).click(); // 恢复初始情境。
checks.push({test:'重置恢复唯一均衡',passed:await page.locator('.matrix-row .stable').count()===1}); // 验证重置。
await page.screenshot({path:__dirname+'/V2-策略实验室.png',fullPage:true}); // 保存实验室截图。
await page.setViewportSize({width:390,height:844}); // 切换手机尺寸。
let mobile=true;for(const name of ['学习地图','情境挑战','策略实验室','学习档案']){await page.getByRole('button',{name,exact:true}).click();mobile=mobile&&await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)} // 检查全部新页面宽度。
checks.push({test:'四个页面手机无溢出',passed:mobile}); // 保存响应式结果。
await page.getByRole('button',{name:'学生工作台',exact:true}).click(); // 回到原回答功能。
await page.getByLabel('策略判断与理由').fill('双方合作总收益最高，但不一定稳定。'); // 输入新的演示理由。
await page.getByRole('button',{name:'运行工具并分析回答',exact:true}).click(); // 执行原工具工作流。
checks.push({test:'原回答工作台正常',passed:await page.getByRole('heading',{name:'反馈与证据',exact:true}).isVisible()}); // 验证原功能没有丢失。
checks.push({test:'无页面运行异常',passed:errors.length===0}); // 核验运行时异常。
fs.writeFileSync(__dirname+'/learning-checks.json',JSON.stringify({checks,errors},null,2)); // 保存可复核证据。
console.log(JSON.stringify(checks)); // 输出简洁核验摘要。
await browser.close(); // 释放检查浏览器。
if(checks.some(x=>!x.passed))process.exitCode=1; // 检查失败时返回失败状态。
})().catch(e=>{console.error(e);process.exitCode=1}); // 显式呈现脚本运行错误。
