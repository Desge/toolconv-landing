// 前端冒烟测试脚本 —— 覆盖多页面渲染、控制台错误、关键交互
const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');

const BASE = process.env.VERIFY_BASE_URL || 'http://localhost:3000';
const SHOT_DIR = process.env.SMOKE_SHOT_DIR || path.join(__dirname, 'smoke-shots');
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
  const browser = await chromium.launch({ headless: true, channel: process.env.SMOKE_BROWSER_CHANNEL });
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

  // ---------- 4. 联系页反馈入口 ----------
  try {
    await page.goto(BASE + '/contact/');
    const feedback = page.getByRole('link', { name: 'Open the issue tracker on GitHub' });
    assert.ok(await feedback.isVisible());
    assert.equal(await feedback.getAttribute('href'), 'https://github.com/Desge/toolconv-landing/issues');
    results.pass.push('联系页提供可见的 GitHub 反馈入口');
  } catch (e) {
    results.fail.push({ item: '联系页反馈入口', reason: e.message });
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

  // ---------- 6. 通过首页入口运行 CSV 转换示例 ----------
  try {
    await page.goto(BASE + '/');
    await page.getByRole('link', { name: 'Turn a spreadsheet export into JSON' }).click();
    await page.waitForURL('**/convert/csv-to-json/');
    const workspace = page.locator('#tool-workspace');
    await workspace.getByRole('textbox', { name: 'Input' }).fill('id,qty\n007,10\n123,20');
    await workspace.getByRole('checkbox', { name: 'Infer numbers and booleans' }).check();
    await workspace.getByRole('button', { name: 'Convert to JSON' }).click();
    const output = workspace.locator('textarea[readonly]');
    assert.deepEqual(JSON.parse(await output.inputValue()), [{ id: '007', qty: 10 }, { id: 123, qty: 20 }]);
    results.pass.push('首页 CSV 示例入口和类型推断结果正确');
  } catch (e) {
    results.fail.push({ item: 'CSV 示例', reason: e.message });
  }

  // ---------- 7. 通过中文说明核对百分比结果 ----------
  try {
    await page.goto(BASE + '/zh/tools/percentage-calculator/');
    await page.getByRole('link', { name: '查看使用步骤' }).click();
    await page.waitForURL('**/#how-to-use');
    const workspace = page.locator('#tool-workspace');
    await workspace.getByRole('spinbutton', { name: '百分比' }).fill('12.5');
    await workspace.getByRole('spinbutton', { name: '数值' }).fill('240');
    await workspace.getByRole('button', { name: '计算', exact: true }).click();
    await workspace.getByText('30', { exact: true }).waitFor();
    results.pass.push('中文百分比说明可定位，12.5% × 240 的计算结果为 30');
  } catch (e) {
    results.fail.push({ item: '中文百分比示例', reason: e.message });
  }

  // ---------- 8. 导航下拉：外部点击、Escape 与路由切换后收起 ----------
  try {
    await page.goto(BASE + '/', { waitUntil: 'networkidle' });
    const toolsButton = page.getByRole('button', { name: 'Tools' });
    await toolsButton.click();
    await page.getByText('Browse by Category').waitFor({ timeout: 5000 });
    assert.equal(await toolsButton.getAttribute('aria-expanded'), 'true');
    await page.keyboard.press('Escape');
    await page.getByText('Browse by Category').waitFor({ state: 'hidden', timeout: 5000 });
    assert.equal(await toolsButton.getAttribute('aria-expanded'), 'false');
    const focusedId = await page.evaluate(() => document.activeElement && document.activeElement.id);
    assert.equal(focusedId, 'nav-tools-button');

    await toolsButton.click();
    await page.getByText('Browse by Category').waitFor({ timeout: 5000 });
    await page.mouse.click(5, 300);
    await page.getByText('Browse by Category').waitFor({ state: 'hidden', timeout: 5000 });

    await page.goto(BASE + '/zh/', { waitUntil: 'networkidle' });
    await page.getByRole('button', { name: '工具' }).click();
    await page.getByText('按分类浏览').waitFor({ timeout: 5000 });
    await page.getByRole('link', { name: '澳洲税务' }).click();
    await page.waitForURL('**/zh/au/');
    await page.getByText('按分类浏览').waitFor({ state: 'hidden', timeout: 5000 });
    results.pass.push('导航下拉支持外部点击 / Escape / 路由切换收起并同步 aria-expanded');
  } catch (e) {
    results.fail.push({ item: '导航下拉交互', reason: e.message });
  }

  // ---------- 9. 工具搜索：外部点击与空结果 Escape 收起建议 ----------
  try {
    await page.goto(BASE + '/tools/', { waitUntil: 'networkidle' });
    const searchInput = page.locator('input[role="combobox"]');
    const searchList = page.getByRole('listbox');
    await searchInput.fill('zzzzzz');
    await searchList.waitFor({ timeout: 5000 });
    await searchInput.press('Escape');
    await searchList.waitFor({ state: 'hidden', timeout: 5000 });
    assert.equal(await searchInput.inputValue(), '');
    assert.equal(await searchInput.getAttribute('aria-expanded'), 'false');

    await searchInput.fill('pdf');
    await searchList.waitFor({ timeout: 5000 });
    await page.mouse.click(5, 300);
    await searchList.waitFor({ state: 'hidden', timeout: 5000 });
    assert.equal(await searchInput.getAttribute('aria-expanded'), 'false');
    await searchInput.focus();
    await searchList.waitFor({ timeout: 5000 });
    // Tab 离开输入框应收起建议且不进入不可见选项
    await searchInput.press('Tab');
    await searchList.waitFor({ state: 'hidden', timeout: 5000 });
    assert.equal(await searchInput.getAttribute('aria-expanded'), 'false');
    assert.notEqual(await page.evaluate(() => document.activeElement && document.activeElement.getAttribute('role')), 'option');
    // 方向键选择与 Enter 跳转
    await searchInput.fill('PDF');
    await searchList.waitFor({ timeout: 5000 });
    assert.equal(await page.getByRole('option').first().getAttribute('tabindex'), '-1');
    const firstActive = await searchInput.getAttribute('aria-activedescendant');
    await searchInput.press('ArrowDown');
    const secondActive = await searchInput.getAttribute('aria-activedescendant');
    assert.notEqual(firstActive, secondActive);
    await searchInput.press('Enter');
    await page.waitForURL(/\/tools\//, { timeout: 5000 });
    results.pass.push('工具搜索支持外部点击与空结果 Escape 收起，Tab 离开收起并可用方向键选择');
  } catch (e) {
    results.fail.push({ item: '工具搜索收起交互', reason: e.message });
  }

  // ---------- 9b. /tools/?q= 与 /zh/tools/?q= 预填搜索（匹配 WebSite SearchAction 目标） ----------
  try {
    for (const path of ['/tools/?q=PDF', '/zh/tools/?q=PDF']) {
      await page.goto(BASE + path, { waitUntil: 'networkidle' });
      const input = page.locator('input[role="combobox"]');
      await page.getByRole('listbox').waitFor({ timeout: 5000 });
      assert.equal(await input.inputValue(), 'PDF');
      assert.ok((await page.getByRole('option').count()) > 0);
      assert.equal(await input.getAttribute('aria-expanded'), 'true');
      await input.press('Escape');
      await page.getByRole('listbox').waitFor({ state: 'hidden', timeout: 5000 });
      assert.equal(await input.inputValue(), '');
    }
    results.pass.push('/tools/?q= 与 /zh/tools/?q= 预填搜索建议并可通过 Escape 收起');
  } catch (e) {
    results.fail.push({ item: '搜索查询参数预填', reason: e.message });
  }

  // ---------- 10. 文件上传区支持键盘 Tab 聚焦与 Enter 选择文件 ----------
  try {
    await page.goto(BASE + '/tools/image-compress/', { waitUntil: 'networkidle' });
    const dropzoneLabel = page.locator('#tool-workspace label').filter({ hasText: 'Drop or choose' });
    const fileInput = dropzoneLabel.locator('input[type=file]');
    const inputStyle = await fileInput.evaluate((el) => {
      const style = getComputedStyle(el);
      const focusables = [...document.querySelectorAll('a[href], button:not([disabled]), input:not([disabled]):not([type="hidden"]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])')];
      const previous = focusables[focusables.indexOf(el) - 1];
      if (previous) previous.focus();
      return { display: style.display, previousTag: previous && previous.tagName };
    });
    assert.notEqual(inputStyle.display, 'none');
    await page.keyboard.press('Tab');
    const active = await page.evaluate(() => ({
      sameInput: document.activeElement === [...document.querySelectorAll('#tool-workspace label')].find((label) => label.textContent.includes('Drop or choose'))?.querySelector('input[type=file]'),
      focusWithin: Boolean(document.activeElement && document.activeElement.closest('label') && document.activeElement.closest('label').matches(':focus-within')),
      ring: document.activeElement && document.activeElement.closest('label') ? getComputedStyle(document.activeElement.closest('label')).boxShadow : 'none',
    }));
    assert.ok(active.sameInput, 'Tab 应聚焦到文件输入框');
    assert.ok(active.focusWithin, '上传区应显示 focus-within 状态');
    assert.notEqual(active.ring, 'none', '上传区应显示焦点环');
    const [chooser] = await Promise.all([
      page.waitForEvent('filechooser', { timeout: 5000 }),
      page.keyboard.press('Enter'),
    ]);
    const png = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=', 'base64');
    await chooser.setFiles({ name: 'keyboard-test.png', mimeType: 'image/png', buffer: png });
    await page.locator('#tool-workspace img[alt="keyboard-test.png"]').waitFor({ timeout: 10000 });
    results.pass.push('文件上传区支持键盘 Tab 聚焦、焦点环与 Enter 选择文件');
  } catch (e) {
    results.fail.push({ item: '文件上传键盘可达性', reason: e.message });
  }

  // ---------- 11. 普通计算器空输入显示错误提示且不输出 0 ----------
  try {
    await page.goto(BASE + '/tools/percentage-calculator/', { waitUntil: 'networkidle' });
    const spinbuttons = page.locator('#tool-workspace input[type=number]');
    await spinbuttons.nth(0).fill('');
    await spinbuttons.nth(1).fill('');
    await page.getByRole('button', { name: 'Calculate' }).click();
    const alert = page.locator('#tool-workspace [role="alert"]');
    await alert.waitFor({ timeout: 5000 });
    assert.match(await alert.innerText(), /Enter a valid number\./);
    assert.ok((await page.locator('#tool-workspace').innerText()).includes('Enter valid values to see the result.'));
    results.pass.push('普通计算器空输入显示 role=alert 错误提示，不再输出 0');
  } catch (e) {
    results.fail.push({ item: '普通计算器空输入', reason: e.message });
  }

  // ---------- 12. 中文工具工作区的错误提示与结果摘要已本地化 ----------
  try {
    await page.goto(BASE + '/zh/tools/percentage-change-calculator/', { waitUntil: 'networkidle' });
    const calc = page.locator('#tool-workspace');
    await calc.getByRole('spinbutton', { name: '原值' }).fill('0');
    await calc.getByRole('spinbutton', { name: '新值' }).fill('50');
    await calc.getByRole('button', { name: '计算', exact: true }).click();
    const calcAlert = calc.locator('[role="alert"]');
    await calcAlert.waitFor({ timeout: 5000 });
    assert.match(await calcAlert.innerText(), /原值不能为 0。/);
    assert.doesNotMatch(await calcAlert.innerText(), /Old value cannot be zero\./);

    await page.goto(BASE + '/zh/tools/csv-to-json/', { waitUntil: 'networkidle' });
    const data = page.locator('#tool-workspace');
    await data.getByRole('textbox', { name: '输入' }).fill('a,b\n1,2');
    await data.getByRole('button', { name: '转换为 JSON' }).click();
    const resultText = await data.innerText();
    assert.match(resultText, /1 个对象/);
    assert.match(resultText, /2 个字段/);
    assert.doesNotMatch(resultText, /1 objects/);
    await data.getByRole('textbox', { name: '输入' }).fill('');
    await data.getByRole('button', { name: '转换为 JSON' }).click();
    const dataAlert = data.locator('[role="alert"]');
    await dataAlert.waitFor({ timeout: 5000 });
    assert.match(await dataAlert.innerText(), /请先添加数据再处理。/);
    results.pass.push('中文计算器与数据工具的错误提示、结果摘要已本地化为中文');
  } catch (e) {
    results.fail.push({ item: '中文工具反馈本地化', reason: e.message });
  }

  // ---------- 13. Web 与 QR 工作区的错误提示具备 role=alert ----------
  try {
    await page.goto(BASE + '/tools/jwt-decoder/', { waitUntil: 'networkidle' });
    await page.locator('#tool-workspace textarea').first().fill('abc');
    await page.getByRole('button', { name: 'Decode JWT' }).click();
    const webAlert = page.locator('#tool-workspace [role="alert"]');
    await webAlert.waitFor({ timeout: 5000 });
    assert.match(await webAlert.innerText(), /A JWT must contain three segments\./);

    await page.goto(BASE + '/zh/tools/url-qr-code-generator/', { waitUntil: 'networkidle' });
    await page.locator('#qr-url').fill('');
    const qrAlert = page.locator('#tool-workspace [role="alert"]').first();
    await qrAlert.waitFor({ timeout: 5000 });
    assert.match(await qrAlert.innerText(), /网站 URL 为必填项。/);
    results.pass.push('Web 与 QR 工作区错误提示可通过 role=alert 定位');
  } catch (e) {
    results.fail.push({ item: '错误提示 role=alert', reason: e.message });
  }

  // ---------- 14. 中文批量二维码与条码标签的无效行错误已本地化 ----------
  try {
    await page.goto(BASE + '/zh/tools/bulk-qr-code-generator/', { waitUntil: 'networkidle' });
    const bulk = page.locator('#tool-workspace');
    await bulk.locator('#bulk-qr-input').fill('not-a-url');
    await bulk.getByText('请输入完整 URL。').waitFor({ timeout: 5000 });
    assert.doesNotMatch(await bulk.innerText(), /Enter a complete URL\./);

    await page.goto(BASE + '/zh/tools/printable-barcode-labels/', { waitUntil: 'networkidle' });
    const labels = page.locator('#tool-workspace');
    await labels.locator('#label-format').selectOption('ean13');
    await labels.locator('#label-input').fill('无效,12345');
    await labels.getByText(/GTIN-13 \/ EAN-13 需要 12 位数字才能计算/).waitFor({ timeout: 5000 });
    assert.doesNotMatch(await labels.innerText(), /requires 12 digits/);
    results.pass.push('中文批量二维码与条码标签的无效行错误已本地化为中文');
  } catch (e) {
    results.fail.push({ item: '中文无效行错误本地化', reason: e.message });
  }

  // ---------- 15. 图片与 PDF 工具选择不支持的格式时给出可读错误提示 ----------
  try {
    const badText = { name: 'bad.txt', mimeType: 'text/plain', buffer: Buffer.from('not an image or pdf') };
    await page.goto(BASE + '/zh/tools/image-compress/', { waitUntil: 'networkidle' });
    const imageWs = page.locator('#tool-workspace');
    await imageWs.locator('input[type=file]').first().setInputFiles(badText);
    const imageAlert = imageWs.locator('[role="alert"]');
    await imageAlert.waitFor({ timeout: 5000 });
    assert.match(await imageAlert.innerText(), /图片读取失败/);

    await page.goto(BASE + '/zh/tools/merge-pdf/', { waitUntil: 'networkidle' });
    const mergeWs = page.locator('#tool-workspace');
    await mergeWs.locator('input[type=file]').first().setInputFiles(badText);
    const mergeAlert = mergeWs.locator('[role="alert"]');
    await mergeAlert.waitFor({ timeout: 5000 });
    assert.match(await mergeAlert.innerText(), /请选择 PDF 文件。/);

    await page.goto(BASE + '/zh/tools/compress-pdf/', { waitUntil: 'networkidle' });
    const singleWs = page.locator('#tool-workspace');
    await singleWs.locator('input[type=file]').first().setInputFiles(badText);
    const singleAlert = singleWs.locator('[role="alert"]');
    await singleAlert.waitFor({ timeout: 5000 });
    assert.match(await singleAlert.innerText(), /请选择 PDF 文件。/);
    results.pass.push('图片与 PDF 工具选择不支持的文件格式时显示 role=alert 错误提示');
  } catch (e) {
    results.fail.push({ item: '非法文件类型反馈', reason: e.message });
  }

  // ---------- 16. 移动端窄屏下工具页无横向溢出 ----------
  try {
    const overflowCases = [
      { width: 320, routes: ['/tools/svg-editor/', '/zh/tools/svg-editor/', '/tools/barcode-generator/', '/tools/bmr-calculator/', '/tools/open-graph-preview/', '/tools/sitemap-validator/', '/zh/tools/sitemap-validator/', '/tools/wifi-qr-code-generator/', '/zh/tools/wifi-qr-code-generator/', '/convert/word-to-pdf/', '/convert/excel-to-pdf/', '/tools/uuid-generator/'] },
      { width: 390, routes: ['/tools/svg-editor/', '/zh/tools/svg-editor/', '/tools/barcode-generator/', '/zh/tools/barcode-generator/', '/tools/qr-code-with-logo/', '/zh/tools/qr-code-with-logo/'] },
    ];
    const overflowing = [];
    for (const testCase of overflowCases) {
      const mobileCtx = await browser.newContext({ viewport: { width: testCase.width, height: 844 } });
      const mobilePage = await mobileCtx.newPage();
      for (const route of testCase.routes) {
        await mobilePage.goto(BASE + route, { waitUntil: 'load' });
        await mobilePage.waitForTimeout(650);
        const scrollWidth = await mobilePage.evaluate(() => document.documentElement.scrollWidth);
        if (scrollWidth > testCase.width + 1) overflowing.push(`${testCase.width}px ${route} -> ${scrollWidth}`);
      }
      await mobileCtx.close();
    }
    assert.deepEqual(overflowing, [], '窄屏横向溢出: ' + overflowing.join('; '));
    results.pass.push('移动端 320/390px 代表工具页无横向溢出');
  } catch (e) {
    results.fail.push({ item: '移动端工具页横向溢出', reason: e.message });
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
