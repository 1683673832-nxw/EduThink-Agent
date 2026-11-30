const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright'); // 引入浏览器核验工具。
const fs=require('node:fs'); // 保存实际检查证据。
(async()=>{ // 开始独立浏览器核验。
const browser=await chromium.launch({channel:'msedge',headless:true}); // 启动无用户数据的浏览器。
const page=await browser.newPage({viewport:{width:1440,height:1000}}); // 创建桌面视口。
const checks=[];const errors=[]; // 保存结果与页面错误。
page.on('pageerror',e=>errors.push(e.message)); // 记录真实运行异常。
await page.goto('http://127.0.0.1:5174'); // 打开本机新版应用。
await page.getByRole('button',{name:'合作小游戏',exact:true}).click(); // 打开动态教学模块。
await page.getByRole('button',{name:'独自争取',exact:true}).click(); // 触发首轮动画。
checks.push({test:'动画期间禁止重复行动',passed:await page.getByRole('button',{name:'一起合作',exact:true}).isDisabled()}); // 验证动作锁。
await page.waitForFunction(()=>document.querySelector('.round-history tbody tr')); // 等待首轮实际结算。
checks.push({test:'首轮回应型伙伴合作',passed:(await page.locator('.round-history tbody tr').innerText()).includes('独自争取\t合作\t5\t0')}); // 验证伙伴没有偷看当前行动。
await page.getByLabel('减少动画',{exact:true}).check(); // 启用快速且无动效的模式。
await page.getByRole('button',{name:'一起合作',exact:true}).click(); // 观察伙伴回应上一轮争取。
await page.waitForFunction(()=>document.querySelectorAll('.round-history tbody tr').length===2); // 等待第二回合结算。
checks.push({test:'第二轮回应上一轮行为',passed:(await page.locator('.round-history tbody tr').nth(1).innerText()).includes('合作\t独自争取\t0\t5')}); // 验证跨轮规则。
await page.getByRole('button',{name:'学习地图',exact:true}).click(); // 切换到其他学习功能。
await page.getByRole('button',{name:'合作小游戏',exact:true}).click(); // 返回小游戏。
checks.push({test:'功能切换保留已完成回合',passed:await page.locator('.round-history tbody tr').count()===2}); // 验证状态保留。
await page.getByLabel('选择你的模拟伙伴',{exact:true}).selectOption('friendly'); // 更换伙伴开始对照实验。
checks.push({test:'更换伙伴清空当前局',passed:await page.locator('.round-history tbody tr').count()===0}); // 验证新局不会混用旧记录。
for(let i=0;i<8;i++){await page.getByRole('button',{name:'一起合作',exact:true}).click();await page.waitForFunction(n=>document.querySelectorAll('.round-history tbody tr').length===n,i+1)} // 实际完成八轮合作。
checks.push({test:'八轮结束且总分正确',passed:await page.getByRole('button',{name:'一起合作',exact:true}).isDisabled()&&(await page.getByLabel('你的累计得分').innerText()).startsWith('24')&&(await page.getByLabel('伙伴累计得分').innerText()).startsWith('24')}); // 检查回合上限和计分。
await page.screenshot({path:__dirname+'/V3-合作小游戏.png',fullPage:true}); // 保存真实完成状态截图。
const promise=page.waitForEvent('download'); // 等待真实下载。
await page.getByRole('button',{name:'导出回合记录',exact:true}).click(); // 导出本局实验记录。
checks.push({test:'回合记录导出',passed:(await promise).suggestedFilename()==='合作实验回合记录.json'}); // 核验导出。
await page.getByRole('button',{name:'下一步',exact:true}).click(); // 手动切换推理步骤。
checks.push({test:'手动演示定位甲的改变',passed:await page.getByText('只改变甲的选择',{exact:true}).isVisible()}); // 检查教学叙述。
await page.getByRole('button',{name:'自动播放演示',exact:true}).click(); // 启动自动演示。
await page.getByRole('button',{name:'暂停演示',exact:true}).click(); // 立即暂停。
checks.push({test:'自动演示可暂停',passed:await page.getByRole('button',{name:'自动播放演示',exact:true}).isVisible()}); // 验证暂停控制。
await page.getByRole('button',{name:'重播',exact:true}).click(); // 恢复首步。
checks.push({test:'重播恢复初始解释',passed:await page.getByText('先观察共同合作',{exact:true}).isVisible()}); // 检查步骤复位。
await page.getByRole('button',{name:'重新开始本局',exact:true}).click(); // 清空完成记录。
await page.getByLabel('减少动画',{exact:true}).uncheck(); // 恢复正常动画以测试中途取消。
await page.getByRole('button',{name:'一起合作',exact:true}).click(); // 启动待结算回合。
await page.getByRole('button',{name:'学习地图',exact:true}).click(); // 在结算前离开。
await page.waitForTimeout(1400); // 等待超过动画结算时间以检查旧回调。
await page.getByRole('button',{name:'合作小游戏',exact:true}).click(); // 返回核查结果。
checks.push({test:'离开取消未结算回合',passed:await page.locator('.round-history tbody tr').count()===0}); // 防止隐藏页面误计分。
await page.setViewportSize({width:390,height:844}); // 检查手机宽度。
checks.push({test:'小游戏手机无横向溢出',passed:await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)}); // 检查响应式布局。
checks.push({test:'无页面异常',passed:errors.length===0}); // 检查运行错误。
fs.writeFileSync(__dirname+'/game-checks.json',JSON.stringify({checks,errors},null,2)); // 保存真实结果。
console.log(JSON.stringify(checks)); // 输出摘要。
await browser.close(); // 释放浏览器。
if(checks.some(x=>!x.passed))process.exitCode=1; // 测试失败时设置失败状态。
})().catch(e=>{console.error(e);process.exitCode=1}); // 输出未预期的测试错误。
