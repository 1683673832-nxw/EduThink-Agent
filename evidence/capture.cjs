const {chromium}=require(process.env.PLAYWRIGHT_MODULE || 'playwright'); // 使用配套浏览器工具。
const fs=require('node:fs'); // 导入文件工具。
(async()=>{ // 开始独立浏览器核验。
 const browser=await chromium.launch({channel:'msedge',headless:true}); // 启动不含用户资料的浏览器。
 const page=await browser.newPage({viewport:{width:1440,height:1000}}); // 设置桌面视口。
 const checks=[]; // 初始化真实结果列表。
 await page.goto('http://127.0.0.1:5174'); // 打开实际应用。
 await page.getByRole('button',{name:'学生工作台',exact:true}).click(); // 从新版学习首页进入原回答工作台。
 await page.screenshot({path:__dirname+'/E01-主页.png',fullPage:true}); // 保存运行截图。
 await page.getByRole('button',{name:'运行工具并分析回答'}).click(); // 检查空输入。
 checks.push({test:'空回答',passed:await page.getByRole('alert').isVisible()}); // 记录结果。
 await page.getByLabel('策略判断与理由').fill('我认为双方合作是均衡，因为总收益最高。'); // 提交自编演示回答。
 await page.getByRole('button',{name:'运行工具并分析回答'}).click(); // 执行真实工具。
 checks.push({test:'正常反馈',passed:await page.getByRole('heading',{name:'反馈与证据',exact:true}).isVisible()}); // 检查反馈。
 await page.screenshot({path:__dirname+'/E02-反馈.png',fullPage:true}); // 保存反馈截图。
 await page.getByLabel('模拟计算工具失败（异常验收）').check(); // 启用故障模拟。
 await page.getByRole('button',{name:'运行工具并分析回答'}).click(); // 执行异常路径。
 checks.push({test:'工具失败清除旧反馈',passed:await page.getByRole('alert').isVisible()&&await page.getByRole('heading',{name:'反馈与证据',exact:true}).count()===0}); // 检查失败行为。
 await page.screenshot({path:__dirname+'/E03-异常.png',fullPage:true}); // 保存真实异常截图。
 await page.getByRole('button',{name:'教师复核',exact:true}).click(); // 打开复核视图。
 await page.screenshot({path:__dirname+'/E04-教师.png',fullPage:true}); // 保存教师视图。
 const data=await page.evaluate(()=>JSON.parse(localStorage.getItem('game-theory-evidence-v1'))); // 提取本次真实工具记录。
 fs.writeFileSync(__dirname+'/tool-results.json',JSON.stringify(data,null,2)); // 保存实际输出证据。
 await page.reload(); // 检查刷新持久化。
 checks.push({test:'刷新保留记录',passed:await page.evaluate(()=>JSON.parse(localStorage.getItem('game-theory-evidence-v1')).length===1)}); // 记录持久化结果。
 await page.setViewportSize({width:390,height:844}); // 检查手机布局。
 checks.push({test:'手机无水平溢出',passed:await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)}); // 核验页面宽度。
 fs.writeFileSync(__dirname+'/browser-tests.json',JSON.stringify(checks,null,2)); // 保存检查结果。
 console.log(JSON.stringify(checks)); // 仅输出核验摘要。
 await browser.close(); // 关闭独立浏览器。
})(); // 执行核验。
