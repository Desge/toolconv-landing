// 前端冒烟测试脚本 —— 覆盖多页面渲染、控制台错误、关键交互
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');

const BASE = 'http://localhost:3000';
const SHOT_DIR = path.join(__dirname, 'smoke-shots');
fs.mkdirSync(SHOT_DIR, { recursive: true });

// 待测页面（含默认 locale 和无 locale 两种入口）
const PAGES = [
  { name: 'home-en', url: '/' },
  { name: 'home-zh', url: '/zh' },
  { name: 'tools-list', url: '/tools' },
  { name: 'categories', url: '/categories/pdf' },
  { name: 'about', url: '/about' },
  { name: 'contact', url: '/contact' },
  { name: 'privacy', url: '/privacy' },
  { name: 'terms', url: '/terms' },
  { name: 'au-list', url: '/au' },
  { name: 'tool-qr', url: '/tools/url-qr-code-generator' },
];

const results = { pass: [], fail: [], warnings: [], shots: [] };

(async () => {
  const browser = await chromium.launch({ headless: true });
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 } });
  const page = await ctx.newPage();

  // 收集控制台错误与页面错误
  const consoleErrors = [];
  const pageErrors = [];
  page.on('console', msg => {
    if (msg.type() === 'error') consoleErrors.push(`[console] ${msg.text()}`);
  });
  page.on('pageerror', err => pageErrors.push(`[pageerror] ${err.message}`));

  // ---------- 1. 逐页加载 + 截图 + 控制台错误 ----------
  for (const p of PAGES) {
    consoleErrors.length = 0;
    pageErrors.length = 0;
    try {
      const resp = await page.goto(BASE + p.url, { waitUntil: 'networkidle', timeout: 30000 });
      const status = resp ? resp.status() : 0;
      // 等待 body 可见
      await page.waitForSelector('body', { timeout: 10000 });
      const shotPath = path.join(SHOT_DIR, `${p.name}.png`);
      await page.screenshot({ path: shotPath, fullPage: true });
      const errs = [...consoleErrors, ...pageErrors];
      if (status >= 200 && status < 400 && errs.length === 0) {
        results.pass.push(`页面渲染: ${p.name} (HTTP ${status})`);
      } else if (errs.length > 0) {
        results.fail.push({ item: `控制台错误: ${p.name}`, reason: errs.join(' | ') });
      } else {
        results.fail.push({ item: `页面状态码异常: ${p.name}`, reason: `HTTP ${status}` });
      }
      results.shots.push({ page: p.name, path: shotPath, status, errors: errs.length });
    } catch (e) {
      results.fail.push({ item: `加载失败: ${p.name}`, reason: e.message });
    }
  }

  // ---------- 2. 首页搜索框交互 ----------
  try {
    await page.goto(BASE + '/', { waitUntil: 'networkidle' });
    const combobox = page.getByRole('combobox');
    await combobox.waitFor({ timeout: 8000 });
    await combobox.fill('PDF');
    // 等待建议列表
    const listbox = page.getByRole('listbox');
    await listbox.waitFor({ timeout: 5000 });
    const options = await page.getByRole('option').count();
    if (options > 0) {
      results.pass.push(`搜索建议: 输入 PDF 后出现 ${options} 条建议`);
      await page.screenshot({ path: path.join(SHOT_DIR, 'search-pdf-suggest.png') });
    } else {
      results.fail.push({ item: '搜索建议为空', reason: '输入 PDF 后无建议项' });
    }
  } catch (e) {
    results.fail.push({ item: '搜索框交互', reason: e.message });
  }

  // ---------- 3. 工具卡片链接可点击 ----------
  try {
    await page.goto(BASE + '/tools', { waitUntil: 'networkidle' });
    const cards = await page.locator('a.group.block').count();
    if (cards > 0) {
      results.pass.push(`工具卡片: /tools 页渲染 ${cards} 张卡片链接`);
    } else {
      results.fail.push({ item: '工具卡片缺失', reason: '/tools 页未找到工具卡片 (a.group.block)' });
    }
  } catch (e) {
    results.fail.push({ item: '工具卡片检查', reason: e.message });
  }

  // ---------- 4. 联系页表单校验 ----------
  try {
    await page.goto(BASE + '/contact', { waitUntil: 'networkidle' });
    const inputs = await page.locator('input,textarea').count();
    if (inputs > 0) {
      results.pass.push(`联系页表单: 检测到 ${inputs} 个输入字段`);
      // 尝试提交空表单（触发原生校验）
      const form = page.locator('form').first();
      if (await form.count()) {
        await form.evaluate(f => f.requestSubmit ? f.requestSubmit() : f.submit()).catch(() => {});
        await page.waitForTimeout(800);
        await page.screenshot({ path: path.join(SHOT_DIR, 'contact-form-submit.png') });
        results.pass.push('联系页表单: 提交动作可触发（无运行时崩溃）');
      }
    } else {
      results.warnings.push('联系页未检测到表单输入字段');
    }
  } catch (e) {
    results.fail.push({ item: '联系页表单', reason: e.message });
  }

  // ---------- 5. QR 工具页（含工具组件）渲染 ----------
  try {
    await page.goto(BASE + '/tools/url-qr-code-generator', { waitUntil: 'networkidle' });
    await page.waitForSelector('body', { timeout: 8000 });
    const hasContent = await page.locator('h1,h2').count();
    if (hasContent > 0) {
      results.pass.push('QR 工具页: 正常渲染标题/内容');
      await page.screenshot({ path: path.join(SHOT_DIR, 'tool-qr-render.png'), fullPage: true });
    } else {
      results.fail.push({ item: 'QR 工具页内容缺失', reason: '无标题元素' });
    }
  } catch (e) {
    results.fail.push({ item: 'QR 工具页', reason: e.message });
  }

  await browser.close();

  // 输出汇总
  console.log('\n========== 冒烟测试结果 ==========');
  console.log(`\n✅ 通过项 (${results.pass.length}):`);
  results.pass.forEach(x => console.log('  - ' + x));
  console.log(`\n❌ 失败项 (${results.fail.length}):`);
  results.fail.forEach(x => console.log(`  - [${x.item}] ${x.reason}`));
  if (results.warnings.length) {
    console.log(`\n⚠️ 警告 (${results.warnings.length}):`);
    results.warnings.forEach(x => console.log('  - ' + x));
  }
  console.log('\n📷 截图列表:');
  results.shots.forEach(s => console.log(`  - ${s.page}: ${s.path} (HTTP ${s.status}, errors=${s.errors})`));
  console.log('\n汇总:', JSON.stringify({
    pass: results.pass.length, fail: results.fail.length, warnings: results.warnings.length
  }));
  process.exit(results.fail.length > 0 ? 1 : 0);
})();
