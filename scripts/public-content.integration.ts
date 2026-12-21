import assert from "node:assert/strict";
import test from "node:test";
import { AU_PAGE_SLUGS, US_PAGE_SLUGS } from "../data/public-pages";
import { getAuGuideContent } from "../data/au-guides";
import { AU_CORE_PAGES, AU_PRODUCT_PAGES } from "../data/au-pages";
import { US_PAGE_ITEMS } from "../data/us-pages";
import { ALL_TOOLS, toolRoutePath } from "../data/tools-registry";
import { LOCALES, absoluteLocalizedUrl, localizedAlternates, localizedPath, type Locale } from "../lib/locale";

const base = process.env.VERIFY_BASE_URL || "http://127.0.0.1:3197";

async function readPage(path: string) {
  const response = await fetch(new URL(path, base), { redirect: "manual", signal: AbortSignal.timeout(10_000) });
  assert.equal(response.status, 200, path);
  return response.text();
}

function pageLinks(html: string) {
  const markup = html.replace(/<script\b[^>]*>[\s\S]*?<\/script>/g, "");
  return [...markup.matchAll(/<a\b([^>]*)>([\s\S]*?)<\/a>/g)].map(([, attributes, content]) => ({
    href: attributes.match(/\shref="([^"]+)"/)?.[1],
    text: content.replace(/<[^>]*>/g, "").trim(),
    attributes,
  }));
}

function assertLocalizedMetadata(html: string, locale: Locale, route = "/") {
  const path = localizedPath(locale, route);
  assert.ok(html.includes(`rel="canonical" href="${absoluteLocalizedUrl(locale, route)}"`), path);
  const alternates = [...html.matchAll(/<link\b[^>]*\srel="alternate"[^>]*>/g)].map(([tag]) => tag);
  for (const [language, url] of Object.entries(localizedAlternates(route))) {
    assert.ok(alternates.some((tag) => tag.toLowerCase().includes(`hreflang="${language}"`) && tag.includes(`href="${url}"`)), `${path} ${language}`);
  }
}

type ToolSchema = {
  "@type": string;
  step?: { text: string }[];
  totalTime?: string;
  mainEntity?: { name: string; acceptedAnswer: { text: string } }[];
};

test("首页示例和 About 指引链接到同语言的实际页面", async () => {
  for (const locale of LOCALES) {
    const zh = locale === "zh";
    const [home, about, contact] = await Promise.all([
      readPage(localizedPath(locale)),
      readPage(localizedPath(locale, "/about/")),
      readPage(localizedPath(locale, "/contact/")),
    ]);
    assert.ok(home.includes(zh ? "按任务选工具" : "Choose a tool for your task"));
    assert.ok(home.includes(zh ? "1,200 像素宽和 80% 画质" : "1,200 pixels and 80% quality"));
    for (const slug of ["image-compress", "merge-pdf", "csv-to-json"]) {
      assert.ok(home.includes(`href="${localizedPath(locale, toolRoutePath(slug))}"`), slug);
    }
    assert.ok(about.includes(zh ? "输入数据在哪里处理" : "Where your input is processed"));
    assert.ok(about.includes(zh ? "把你填写的网址或域名发送给远程服务" : "send the address or domain you enter to a remote service"));
    for (const route of ["/privacy/", "/convert/pdf-to-word/", "/contact/"]) {
      assert.ok(about.includes(`href="${localizedPath(locale, route)}"`), route);
    }
    assert.ok(contact.includes('href="https://github.com/Desge/toolconv-landing/issues"'));
  }
});

test("隐私政策文案与实际存储行为和第三方请求一致", async () => {
  for (const locale of LOCALES) {
    const zh = locale === "zh";
    const html = await readPage(localizedPath(locale, "/privacy/"));
    assert.ok(!html.includes("first-party locale cookie"), `${locale} should not claim a locale cookie`);
    assert.ok(!html.includes("第一方 locale cookie"), `${locale} should not claim a locale cookie`);
    assert.ok(!html.includes("local storage to remember your theme choice"), `${locale} should not claim theme local storage`);
    assert.ok(!html.includes("本地存储记住主题选择"), `${locale} should not claim theme local storage`);
    assert.ok(html.includes(zh ? "英文位于根路径" : "English at the root"), `${locale} privacy should state URL-based language`);
    assert.ok(html.includes("/api/monitoring/"), `${locale} privacy should disclose performance monitoring`);
    assert.ok(html.includes("jsDelivr"), `${locale} privacy should disclose CDN-delivered OCR files`);
  }
});

test("英中首页的格式对比和术语百科入口是可抓取的同语言链接", async () => {
  const guides = [
    { index: "/compare/", page: "/compare/png-vs-jpg/", text: { en: "format comparisons", zh: "格式对比" } },
    { index: "/learn/", page: "/learn/what-is-webp/", text: { en: "glossary", zh: "术语百科" } },
  ];

  for (const locale of LOCALES) {
    const home = await readPage(localizedPath(locale));
    assertLocalizedMetadata(home, locale);
    // 首页正文入口断言限定在 main 内，避免把全站页脚的同名入口重复计入。
    const main = home.match(/<main\b[^>]*\bid="main-content"[^>]*>([\s\S]*?)<\/main>/)?.[1];
    assert.ok(main, localizedPath(locale));
    for (const guide of guides) {
      const indexPath = localizedPath(locale, guide.index);
      const homepageLinks: ReturnType<typeof pageLinks> = pageLinks(main).filter(({ href }) => LOCALES.some((language) => href === localizedPath(language, guide.index)));
      assert.deepEqual(homepageLinks.map(({ href, text }) => ({ href, text })), [{ href: indexPath, text: guide.text[locale] }]);
      assert.doesNotMatch(homepageLinks[0].attributes, /\bnofollow\b/i, indexPath);

      const articlePath = localizedPath(locale, guide.page);
      const [index, article] = await Promise.all([readPage(indexPath), readPage(articlePath)]);
      assert.ok(pageLinks(index).some(({ href }) => href === articlePath), indexPath);
      assertLocalizedMetadata(index, locale, guide.index);
      assertLocalizedMetadata(article, locale, guide.page);
    }
  }
});

test("全站页脚在深度页面提供对比、术语百科与美国金融专区的同语言入口", async () => {
  const entries = [
    { route: "/compare/", text: { en: "Compare", zh: "对比" } },
    { route: "/learn/", text: { en: "Learn", zh: "学习" } },
    { route: "/us/", text: { en: "US Finance", zh: "美国金融" } },
  ];

  for (const locale of LOCALES) {
    for (const page of ["/", "/tools/image-compress/", "/about/"]) {
      const pathname = localizedPath(locale, page);
      const html = await readPage(pathname);
      const footer = html.match(/<footer\b[^>]*>([\s\S]*?)<\/footer>/)?.[1];
      assert.ok(footer, `${pathname} footer`);
      const footerLinks = pageLinks(footer);
      for (const entry of entries) {
        const target = localizedPath(locale, entry.route);
        const matches = footerLinks.filter(({ href }) => href === target);
        assert.deepEqual(
          matches.map(({ text }) => text),
          [entry.text[locale]],
          `${pathname} footer link ${target}`,
        );
      }
    }
  }
});

test("英中首页的美国个人金融目录入口跟在澳洲工具之后，打开同语言目录", async () => {
  for (const locale of LOCALES) {
    const route = "/us/";
    const path = localizedPath(locale, route);
    const [home, directory] = await Promise.all([readPage(localizedPath(locale)), readPage(path)]);
    assertLocalizedMetadata(home, locale);
    assertLocalizedMetadata(directory, locale, route);

    const main = home.match(/<main\b[^>]*\bid="main-content"[^>]*>([\s\S]*?)<\/main>/)?.[1];
    assert.ok(main, path);
    const links = pageLinks(main);
    const entries = links.filter(({ href }) => href === "/us/" || href === "/zh/us/");
    const title = locale === "zh" ? "美国个人金融计算器" : "US Personal Finance Calculators";
    assert.deepEqual(entries.map(({ href, text }) => ({ href, text })), [{ href: path, text: title }]);
    assert.doesNotMatch(entries[0].attributes, /\bnofollow\b|\btabindex="-1"/i, path);

    const lastAustralianLink = links.findIndex(({ href }) => href === localizedPath(locale, "/au/tax-return-checklist-2026/"));
    assert.ok(lastAustralianLink >= 0 && lastAustralianLink < links.indexOf(entries[0]), path);
    assert.deepEqual(
      pageLinks(directory).map(({ href }) => href).filter((href) => href && href.startsWith(path) && href !== path),
      US_PAGE_SLUGS.map((slug) => localizedPath(locale, `/us/${slug}/`)),
    );
  }
});

test("图片格式对比的行动链接进入正确工具并解释实际输出", async () => {
  for (const locale of LOCALES) {
    const zh = locale === "zh";
    const compressorPath = localizedPath(locale, "/tools/image-compress/");
    const compressor = await readPage(compressorPath);
    assert.ok(compressor.includes('id="tool-workspace"'), compressorPath);
    assert.ok(compressor.includes('accept="image/png,image/jpeg,image/webp"'), compressorPath);
    assertLocalizedMetadata(compressor, locale, "/tools/image-compress/");

    for (const slug of ["png-vs-jpg", "jpg-vs-png", "webp-vs-png", "png-vs-webp", "heic-vs-jpg"]) {
      const route = `/compare/${slug}/`;
      const html = await readPage(localizedPath(locale, route));
      assertLocalizedMetadata(html, locale, route);
      const article = html.match(/<article\b[^>]*>([\s\S]*?)<\/article>/)?.[1];
      assert.ok(article, route);
      const links = pageLinks(article);
      assert.ok(links.every(({ href }) => !href?.includes("/convert/jpg-to-png/") && !href?.includes("/convert/pdf-to-jpg/")), route);
      if (slug === "heic-vs-jpg") {
        assert.equal(links.length, 0, route);
        continue;
      }
      assert.deepEqual(links.map(({ href, text }) => ({ href, text })), [{
        href: compressorPath,
        text: zh ? "图片压缩器" : "Image Compressor",
      }], route);
      assert.ok(article.includes(zh ? "输出格式" : "Output format"), route);
      assert.ok(article.includes(zh ? "压缩图片" : "Compress image"), route);
      const format = slug.includes("webp") ? "WebP" : "JPG";
      assert.ok(article.includes(`${format} ${zh ? "或" : "or"} PNG`), route);
    }
  }
});

test("CSV 与 JSON 对比链接到两个同语言的实际转换工作区", async () => {
  const converters = [
    { route: "/convert/json-to-csv/", label: { en: "JSON to CSV", zh: "JSON 转 CSV" }, action: { en: "Convert to CSV", zh: "转换为 CSV" } },
    { route: "/convert/csv-to-json/", label: { en: "CSV to JSON", zh: "CSV 转 JSON" }, action: { en: "Convert to JSON", zh: "转换为 JSON" } },
  ];
  const route = "/compare/csv-vs-json/";

  for (const locale of LOCALES) {
    const path = localizedPath(locale, route);
    const html = await readPage(path);
    assertLocalizedMetadata(html, locale, route);
    const article = html.match(/<article\b[^>]*>([\s\S]*?)<\/article>/)?.[1];
    assert.ok(article, path);
    assert.ok(article.includes(locale === "zh" ? "JSON 对象数组" : "JSON array of objects"), path);
    assert.ok(article.includes(locale === "zh" ? "每条数据行对应一个对象" : "one object per data row"), path);
    assert.deepEqual(pageLinks(article).map(({ href, text }) => ({ href, text })), converters.map((tool) => ({
      href: localizedPath(locale, tool.route),
      text: tool.label[locale],
    })), path);

    for (const tool of converters) {
      const targetPath = localizedPath(locale, tool.route);
      const target = await readPage(targetPath);
      assertLocalizedMetadata(target, locale, tool.route);
      assert.ok(target.includes('id="tool-workspace"') && target.includes(`>${tool.action[locale]}</button>`), targetPath);
    }
  }
});

test("所有双语工具页均渲染实际工作区与对应的专属说明", async () => {
  const tools = LOCALES.flatMap((locale) => ALL_TOOLS.map((tool) => ({ locale, tool })));

  for (let index = 0; index < tools.length; index += 8) {
    await Promise.all(tools.slice(index, index + 8).map(async ({ locale, tool }) => {
      const route = toolRoutePath(tool.slug);
      const path = localizedPath(locale, route);
      const html = await readPage(path);
      const schemas = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)]
        .map((match) => JSON.parse(match[1]) as ToolSchema);
      const markup = html.replace(/<script\b[^>]*>[\s\S]*?<\/script>/g, "");
      assert.ok(markup.includes(`rel="canonical" href="${absoluteLocalizedUrl(locale, route)}"`), path);
      assert.ok(markup.includes('id="tool-workspace"'), path);
      assert.doesNotMatch(markup, /Migrated to main site|已迁入主站|Open tool on \w+\.toolconv\.com|前往 \w+\.toolconv\.com 使用/, path);

      const howTo = schemas.find((schema) => schema["@type"] === "HowTo");
      const steps = tool.howToSteps?.map((step) => step[locale]) ?? [];
      assert.equal(markup.includes('href="#how-to-use"'), steps.length > 0, path);
      assert.equal(markup.includes('id="how-to-use"'), steps.length > 0, path);
      assert.deepEqual(howTo?.step?.map((step) => step.text) ?? [], steps, path);
      assert.equal(howTo?.totalTime, undefined, path);

      const faq = schemas.find((schema) => schema["@type"] === "FAQPage");
      const answers = tool.faq?.map((item) => item.a[locale]) ?? [];
      assert.deepEqual(faq?.mainEntity?.map((item) => item.acceptedAnswer.text) ?? [], answers, path);
    }));
  }
});

test("已确认的历史地址单跳至同语言规范页", async () => {
  const aliases = [
    { aliases: ["/en", "/en/"], destination: "/" },
    { aliases: ["/zh"], destination: "/zh/" },
    { aliases: ["/en/about", "/en/about/"], destination: "/about/" },
    { aliases: ["/en/categories/image/"], destination: "/categories/image/" },
    { aliases: ["/en/tools/length-converter", "/tools/length-converter"], destination: "/tools/length-converter/" },
    { aliases: ["/zh/tools/length-converter"], destination: "/zh/tools/length-converter/" },
    { aliases: ["/en/tools/csv-to-json", "/en/tools/csv-to-json/", "/en/convert/csv-to-json/", "/tools/csv-to-json/"], destination: "/convert/csv-to-json/" },
    { aliases: ["/tools/pdf-to-word"], destination: "/convert/pdf-to-word/" },
    { aliases: ["/zh/tools/pdf-to-word", "/zh/tools/pdf-to-word/"], destination: "/zh/convert/pdf-to-word/" },
  ];
  for (const { aliases: sources, destination } of aliases) {
    for (const source of sources) {
      const url = new URL(source, base);
      const response = await fetch(url, { redirect: "manual", signal: AbortSignal.timeout(10_000) });
      assert.equal(response.status, 308, source);
      assert.equal(new URL(response.headers.get("location") ?? "", url).href, new URL(destination, base).href, source);
    }
    const html = await readPage(destination);
    assert.ok(html.includes(`rel="canonical" href="https://toolconv.com${destination}"`), destination);
    assert.match(html, /hreflang="en"/i);
    assert.match(html, /hreflang="zh"/i);
  }
});

test("无效语言前缀和未确认的旧地址直接返回真实 404", async () => {
  for (const path of [
    "/de/", "/de/privacy/", "/fr/tools/length-converter/", "/ja/about/", "/missing-toolconv-audit/",
    "/blog/", "/zh/blog/", "/en/blog/", "/en/zh/about/", "/EN/", "/en/About/",
    "/TOOLS/PDF-TO-WORD/", "/en/Tools/pdf-to-word/", "/zh/tools/PDF-TO-WORD/", "/tools/unknown-tool/",
    "/zh/tools/unknown-tool/", "/en/tools/unknown-tool/", "/convert/length-converter/", "/convert/jpg-to-png/", "/zh/convert/jpg-to-png/",
    "/au/constructor/", "/zh/au/unknown-guide/", "/us/constructor/", "/zh/us/unknown-guide/",
  ]) {
    for (const urlPath of [path, path.slice(0, -1)]) {
      const response = await fetch(new URL(urlPath, base), { redirect: "manual", signal: AbortSignal.timeout(10_000) });
      assert.equal(response.status, 404, urlPath);
      assert.equal(response.headers.get("location"), null, urlPath);
      const markup = (await response.text()).replace(/<script\b[^>]*>[\s\S]*?<\/script>/g, "");
      assert.doesNotMatch(markup, /rel="canonical"/i, urlPath);
      assert.match(markup, /name="robots" content="noindex"/i, urlPath);
    }
  }
});

test("未登记的动态子路径返回服务端 404 文档，不使用客户端错误壳", async () => {
  const paths = [
    "/tools/unknown-tool/",
    "/convert/unknown-slug/",
    "/categories/unknown/",
    "/compare/unknown/",
    "/learn/unknown/",
  ];
  for (const path of paths) {
    const response = await fetch(new URL(path, base), { redirect: "manual", signal: AbortSignal.timeout(10_000) });
    assert.equal(response.status, 404, path);
    assert.equal(response.headers.get("location"), null, path);
    const html = await response.text();
    assert.doesNotMatch(html, /__next_error__/, path);
    assert.match(html, /<html[^>]*\blang="en"/, path);
    assert.match(html, /<title>404 - toolconv<\/title>/, path);
    const markup = html.replace(/<script\b[^>]*>[\s\S]*?<\/script>/g, "");
    assert.match(markup, /Page Not Found/, path);
    assert.match(markup, /name="robots" content="noindex"/i, path);
  }
});

test("双语瓷砖与地板页面支持小数测量并保留正确的示例和普通采购链接", async () => {
  const cases = [
    {
      slug: "tile-calculator",
      inputCount: 4,
      example: { en: "round up to 74 tiles", zh: "向上取整得 74 片" },
      defaultResult: /(?:Tiles needed|所需瓷砖)<\/p><p[^>]*>55<\/p>/,
      obsolete: /tile area adjusted for grout|Pick a layout pattern|含缝单砖面积|选择铺贴图案/,
    },
    {
      slug: "flooring-calculator",
      inputCount: 3,
      example: { en: "round up to 12 boxes", zh: "向上取整得 12 箱" },
      defaultResult: /(?:Boxes needed|所需箱数)<\/p><p[^>]*>21<\/p>/,
      obsolete: /Enter the room dimensions|Enter unit price to see total cost|输入房间尺寸|输入单价查看总成本/,
    },
  ];

  for (const locale of LOCALES) {
    for (const { slug, inputCount, example, defaultResult, obsolete } of cases) {
      const route = toolRoutePath(slug);
      const path = localizedPath(locale, route);
      const html = await readPage(path);
      assertLocalizedMetadata(html, locale, route);
      const markup = html.replace(/<script\b[^>]*>[\s\S]*?<\/script>/g, "");
      assert.ok(markup.includes(example[locale]), path);
      assert.match(markup, defaultResult, path);
      assert.doesNotMatch(markup, obsolete, path);

      const workspace = markup.match(/<section id="tool-workspace"[\s\S]*?<\/section>/)?.[0];
      assert.ok(workspace, path);
      const inputs = workspace.match(/<input\b[^>]*>/g) ?? [];
      assert.equal(inputs.length, inputCount, path);
      for (const [index, input] of inputs.entries()) {
        assert.match(input, /\btype="number"/, path);
        assert.match(input, /\bmin="0"/, path);
        assert.match(input, /\bstep="any"/, path);
        assert.equal(/\brequired=""/.test(input), index < inputCount - 1, path);
      }
      assert.match(workspace, /<button type="submit"/, path);

      const links = [...markup.matchAll(/<a\b([^>]*\shref="https:\/\/tile\.toolconv\.com\/"[^>]*)>([^<]+)<\/a>/g)];
      assert.equal(links.length, 1, path);
      const [anchor, attributes, label] = links[0];
      assert.ok(markup.indexOf(anchor) > markup.indexOf('id="tool-workspace"'), path);
      assert.doesNotMatch(attributes, /\bnofollow\b/i, path);
      assert.match(label, locale === "zh" ? /Tile Box Planner.*平方英尺和美元/ : /Tile Box Planner.*square feet, USD/, path);
    }
  }
});

test("普通计算器保留登记的数值步长和手动提交", async () => {
  for (const [route, steps] of [
    ["/tools/percentage-calculator/", ["0.01", "0.01"]],
    ["/tools/paint-calculator/", ["0.1", "1", "0.1", "0.1"]],
  ] as const) {
    const html = await readPage(route);
    const workspace = html.match(/<section id="tool-workspace"[\s\S]*?<\/section>/)?.[0];
    assert.ok(workspace, route);
    assert.deepEqual([...workspace.matchAll(/<input\b[^>]*\bstep="([^"]+)"/g)].map((match) => match[1]), steps, route);
    assert.match(workspace, /<button type="submit"/, route);
  }
});

test("双语澳洲税务专区目录链出全部 10 个同语言子页，全部 20 个子页含无自链互链", async () => {
  for (const locale of LOCALES) {
    const isZh = locale === "zh";
    const hubPath = localizedPath(locale, "/au/");
    const hubHtml = await readPage(hubPath);
    assertLocalizedMetadata(hubHtml, locale, "/au/");

    const hubMain = hubHtml.match(/<main\b[^>]*\bid="main-content"[^>]*>([\s\S]*?)<\/main>/)?.[1];
    assert.ok(hubMain, hubPath);
    assert.ok(hubMain.includes(isZh ? "办公设备抵扣指南" : "Product Deduction Guides"), hubPath);
    assert.ok(hubMain.includes(isZh ? "如何使用本专区工具" : "How to use these tools"), hubPath);
    assert.ok(hubMain.includes(isZh ? "仅供参考，不构成税务建议。" : "Educational estimates only. Not tax advice."), hubPath);

    const hubLinks = pageLinks(hubMain);
    const expectedSubpages = AU_PAGE_SLUGS.map((slug) => localizedPath(locale, `/au/${slug}/`));
    const actualSubpages = hubLinks
      .map(({ href }) => href)
      .filter((href): href is string => Boolean(href && href.startsWith(hubPath) && href !== hubPath));
    assert.deepEqual(actualSubpages, expectedSubpages, hubPath);
    assert.ok(hubLinks.some(({ href }) => href === localizedPath(locale, "/tools/")), `${hubPath} missing /tools/ link`);

    for (const slug of AU_PAGE_SLUGS) {
      const route = `/au/${slug}/`;
      const pagePath = localizedPath(locale, route);
      const html = await readPage(pagePath);
      assertLocalizedMetadata(html, locale, route);

      const relatedSection = html.match(/<section\b[^>]*aria-labelledby="au-related-tools-heading"[^>]*>([\s\S]*?)<\/section>/)?.[1];
      assert.ok(relatedSection, `${pagePath} missing related links section`);
      assert.ok(relatedSection.includes(isZh ? "相关澳洲税务工具与指南" : "Related AU Tax Tools &amp; Guides"), pagePath);

      const sectionLinks = pageLinks(relatedSection).map(({ href }) => href).filter((href): href is string => Boolean(href));
      assert.ok(sectionLinks.includes(hubPath), `${pagePath} missing back-to-hub link`);

      const relatedHrefs = sectionLinks.filter((href) => href !== hubPath);
      assert.equal(relatedHrefs.length, 6, `${pagePath} should render 6 related AU links`);
      assert.equal(new Set(relatedHrefs).size, 6, `${pagePath} has duplicate related AU links`);
      assert.ok(!relatedHrefs.includes(pagePath), `${pagePath} must not self-link`);
      for (const href of relatedHrefs) {
        assert.ok(expectedSubpages.includes(href), `${pagePath} unexpected related link ${href}`);
      }
    }
  }
});

test("双语澳洲计算器表单控件均有可访问名称与 label 关联", async () => {
  for (const locale of LOCALES) {
    for (const slug of ["eofy-tax-savings-calculator", "work-from-home-deduction-calculator"]) {
      const route = `/au/${slug}/`;
      const html = await readPage(localizedPath(locale, route));
      const markup = html.replace(/<script\b[^>]*>[\s\S]*?<\/script>/g, "");
      const controls = [...markup.matchAll(/<(input|select)\b([^>]*)>/g)].filter(([, tag, attrs]) => !(tag === "input" && /type="hidden"/.test(attrs)));
      assert.ok(controls.length >= 6, `${locale} ${route} expected at least 6 form controls, got ${controls.length}`);
      for (const [, tag, attrs] of controls) {
        const id = attrs.match(/\sid="([^"]+)"/)?.[1];
        assert.ok(id, `${locale} ${route} ${tag} is missing an id`);
        const hasLabel = new RegExp(`<label\\b[^>]*\\sfor="${id}"`).test(markup);
        const hasAriaLabel = /\saria-label="[^"]+"/.test(attrs);
        assert.ok(hasLabel || hasAriaLabel, `${locale} ${route} control #${id} has no associated label`);
      }
    }
  }
});

test("双语澳洲指南与 6 个产品抵扣页使用各自差异化规则且英中结构对齐", async () => {
  const guideSlugs = AU_PAGE_SLUGS.filter((slug) => getAuGuideContent(slug));
  assert.deepEqual(guideSlugs.sort(), [
    "eofy-work-purchase-guide",
    "headphones-tax-deduction-australia",
    "laptop-tax-deduction-australia",
    "macbook-tax-deduction-australia",
    "monitor-tax-deduction-australia",
    "office-chair-tax-deduction-australia",
    "phone-tax-deduction-australia",
  ]);

  const productRuleSets: string[] = [];
  for (const slug of guideSlugs) {
    const guide = getAuGuideContent(slug);
    assert.ok(guide, slug);
    for (const locale of LOCALES) {
      const html = await readPage(localizedPath(locale, `/au/${slug}/`));
      for (const section of guide.sections) {
        assert.ok(html.includes(section.heading[locale]), `${locale} ${slug} heading ${section.heading[locale]}`);
        for (const item of section.items) {
          assert.ok(html.includes(item[locale]), `${locale} ${slug} item ${item[locale]}`);
        }
      }
      assert.ok(html.includes(`href="${localizedPath(locale, "/au/eofy-tax-savings-calculator/")}"`), `${locale} ${slug} missing calculator link`);
    }
    if (slug.endsWith("-australia")) {
      const rules = guide.sections[0].items.map((item) => item.en).join("|");
      assert.ok(!productRuleSets.includes(rules), `${slug} repeats another product's rules`);
      productRuleSets.push(rules);
    }
  }
});

test("双语美国金融专区目录、总览页去重直达链接、中文工作区本地化与 20 页无自链互链完整生效", async () => {
  const calculatorSlugs = US_PAGE_SLUGS.filter((slug) => slug !== "us-financial-calculators-guide");
  const forbiddenZhUiPhrases = [
    "Initial Balance",
    "Annual Contribution",
    "Current HSA Balance",
    "Expected Annual Return",
    "Projected Balance",
    "Year-by-year projection",
    "Annual Salary",
    "Employer Match Rate",
    "Estimated 401(k) Balance",
    "Months of Coverage",
    "Emergency fund target",
    "Your Debts",
    "Avalanche Payoff Plan",
    "Loan Balance",
    "Payoff Comparison",
    "Savings Goal (USD)",
    "Monthly savings needed",
    "Net Worth Calculator",
    "Total Assets",
    "Withdrawal Multiplier",
    "Your FIRE number",
  ];

  for (const locale of LOCALES) {
    const isZh = locale === "zh";
    const hubPath = localizedPath(locale, "/us/");
    const hubHtml = await readPage(hubPath);
    assertLocalizedMetadata(hubHtml, locale, "/us/");

    const hubMain = hubHtml.match(/<main\b[^>]*\bid="main-content"[^>]*>([\s\S]*?)<\/main>/)?.[1];
    assert.ok(hubMain, hubPath);
    assert.ok(hubMain.includes(isZh ? "退休与投资" : "Retirement &amp; Investing"), hubPath);
    assert.ok(hubMain.includes(isZh ? "债务与储蓄" : "Debt &amp; Savings"), hubPath);
    assert.ok(hubMain.includes(isZh ? "净资产、FIRE 与总览指南" : "Net Worth, FIRE &amp; Guide"), hubPath);
    assert.ok(hubMain.includes(isZh ? "如何使用本专区工具" : "How to use these tools"), hubPath);
    assert.ok(hubMain.includes(isZh ? "仅供参考，不构成财务或税务建议" : "Educational estimates only. Not financial or tax advice."), hubPath);

    const hubLinks = pageLinks(hubMain);
    const expectedSubpages = US_PAGE_SLUGS.map((slug) => localizedPath(locale, `/us/${slug}/`));
    const actualSubpages = hubLinks
      .map(({ href }) => href)
      .filter((href): href is string => Boolean(href && href.startsWith(hubPath) && href !== hubPath));
    assert.deepEqual(actualSubpages, expectedSubpages, hubPath);
    assert.ok(hubLinks.some(({ href }) => href === localizedPath(locale, "/tools/")), `${hubPath} missing /tools/ link`);

    const inlinkCounts = new Map<string, number>(expectedSubpages.map((href) => [href, 0]));

    for (const slug of US_PAGE_SLUGS) {
      const route = `/us/${slug}/`;
      const pagePath = localizedPath(locale, route);
      const html = await readPage(pagePath);
      assertLocalizedMetadata(html, locale, route);

      const main = html.match(/<main\b[^>]*\bid="main-content"[^>]*>([\s\S]*?)<\/main>/)?.[1];
      assert.ok(main, `${pagePath} missing main-content`);
      const mainMarkup = main.replace(/<script\b[^>]*>[\s\S]*?<\/script>/g, "");

      // 总览页校验：主正文区块与主标题仅渲染 1 次、含 Net Worth & FIRE 小节、直达全部 9 个同语言计算器
      if (slug === "us-financial-calculators-guide") {
        const overviewTitle = isZh ? "美国个人金融计算器总览" : "US Personal Finance Calculators Overview";
        const overviewHeadings = mainMarkup.match(new RegExp(`<h2\\b[^>]*>${overviewTitle}</h2>`, "g")) ?? [];
        const overviewArticles = mainMarkup.match(/<article\b[^>]*aria-labelledby="us-guide-overview-heading"/g) ?? [];
        assert.equal(overviewHeadings.length, 1, `${pagePath} overview heading must render once`);
        assert.equal(overviewArticles.length, 1, `${pagePath} overview article must render once`);
        assert.ok(mainMarkup.includes(isZh ? "净资产与 FIRE" : "Net Worth &amp; FIRE"), `${pagePath} missing Net Worth & FIRE section`);

        const article = mainMarkup.match(/<article\b[^>]*aria-labelledby="us-guide-overview-heading"[^>]*>([\s\S]*?)<\/article>/)?.[1];
        assert.ok(article, `${pagePath} missing overview article`);
        const articleHrefs = pageLinks(article).map(({ href }) => href).filter((href): href is string => Boolean(href));
        assert.deepEqual(
          [...articleHrefs].sort(),
          calculatorSlugs.map((calcSlug) => localizedPath(locale, `/us/${calcSlug}/`)).sort(),
          `${pagePath} guide body must link to all 9 calculators`,
        );
      }

      // 全部 9 个中文计算器页面不含已知英文硬编码 UI 文案
      if (isZh && slug !== "us-financial-calculators-guide") {
        for (const phrase of forbiddenZhUiPhrases) {
          assert.ok(!mainMarkup.includes(phrase), `${pagePath} contains unlocalized English UI phrase: ${phrase}`);
        }
      }

      // 全部 20 个子页的相关工具互链校验
      const relatedSection = html.match(/<section\b[^>]*aria-labelledby="us-related-tools-heading"[^>]*>([\s\S]*?)<\/section>/)?.[1];
      assert.ok(relatedSection, `${pagePath} missing related links section`);
      assert.ok(relatedSection.includes(isZh ? "相关工具" : "Related Tools"), pagePath);
      assert.ok(relatedSection.includes(isZh ? "返回美国金融专区" : "Back to US Finance Tools"), pagePath);

      const sectionLinks = pageLinks(relatedSection).map(({ href }) => href).filter((href): href is string => Boolean(href));
      assert.ok(sectionLinks.includes(hubPath), `${pagePath} missing back-to-hub link`);

      const relatedHrefs = sectionLinks.filter((href) => href !== hubPath);
      assert.equal(relatedHrefs.length, 6, `${pagePath} should render 6 related US links`);
      assert.equal(new Set(relatedHrefs).size, 6, `${pagePath} has duplicate related US links`);
      assert.ok(!relatedHrefs.includes(pagePath), `${pagePath} must not self-link`);
      for (const href of relatedHrefs) {
        assert.ok(expectedSubpages.includes(href), `${pagePath} unexpected related link ${href}`);
        inlinkCounts.set(href, (inlinkCounts.get(href) ?? 0) + 1);
      }
    }

    for (const [href, count] of inlinkCounts.entries()) {
      assert.ok(count >= 1, `${href} must have >= 1 inlink from sibling US pages, got ${count}`);
    }
  }
});

function parseJsonLd(html: string) {
  const scripts = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)];
  assert.ok(scripts.length > 0, "missing JSON-LD blocks");
  return scripts.map(([, raw]) => JSON.parse(raw) as Record<string, any>);
}

function decodeHtmlText(value: string) {
  return value
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#x27;|&#39;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">");
}

function assertSameLanguageUrls(urls: string[], locale: Locale, pathname: string) {
  const expectedPrefix = locale === "zh" ? "https://toolconv.com/zh/" : "https://toolconv.com/";
  for (const url of urls) {
    assert.ok(url.startsWith(expectedPrefix), `${pathname} URL must be same-language absolute: ${url}`);
    if (locale === "en") assert.ok(!url.startsWith("https://toolconv.com/zh/"), `${pathname} leaked zh URL: ${url}`);
  }
}

test("工具目录、AU/US 专区与 About/Contact 输出与可见内容一致的结构化数据", async () => {
  const directoryCases: Array<{
    route: string;
    itemNames: (locale: Locale) => string[];
    sectionLabel: Record<Locale, string>;
  }> = [
    {
      route: "/tools/",
      itemNames: (locale) => ALL_TOOLS.map((tool) => tool.title[locale]),
      sectionLabel: { en: "All Tools", zh: "全部工具" },
    },
    {
      route: "/au/",
      itemNames: (locale) => [...AU_CORE_PAGES, ...AU_PRODUCT_PAGES].map((item) => item.hub[locale].title),
      sectionLabel: { en: "AU Tax", zh: "澳洲税务" },
    },
    {
      route: "/us/",
      itemNames: (locale) => US_PAGE_ITEMS.map((item) => item.hub[locale].title),
      sectionLabel: { en: "US Finance", zh: "美国金融" },
    },
  ];

  for (const locale of LOCALES) {
    for (const { route, itemNames, sectionLabel } of directoryCases) {
      const pathname = localizedPath(locale, route);
      const html = await readPage(pathname);
      const markup = html.replace(/<script\b[^>]*>[\s\S]*?<\/script>/g, "");
      const visibleMarkup = decodeHtmlText(markup);
      const schemas = parseJsonLd(html);
      const byType = new Map(schemas.map((schema) => [schema["@type"], schema]));
      for (const type of ["CollectionPage", "ItemList", "BreadcrumbList"]) {
        assert.ok(byType.has(type), `${pathname} missing ${type}`);
      }

      const h1 = decodeHtmlText(markup.match(/<h1\b[^>]*>([\s\S]*?)<\/h1>/)?.[1].replace(/<[^>]*>/g, "") ?? "");
      const collection = byType.get("CollectionPage")!;
      assert.equal(collection.name, h1, `${pathname} CollectionPage name matches h1`);
      assert.equal(collection.url, absoluteLocalizedUrl(locale, route), `${pathname} CollectionPage url`);
      assert.ok(visibleMarkup.includes(collection.description), `${pathname} CollectionPage description visible`);

      const breadcrumbs = byType.get("BreadcrumbList")!.itemListElement as Array<{ name: string; item: string }>;
      assert.equal(breadcrumbs.length, 2, `${pathname} breadcrumb depth`);
      assert.deepEqual(breadcrumbs.map((entry) => entry.name), [locale === "zh" ? "首页" : "Home", sectionLabel[locale]], `${pathname} breadcrumb names`);
      assertSameLanguageUrls(breadcrumbs.map((entry) => entry.item), locale, pathname);

      const itemList = byType.get("ItemList")!;
      const entries = itemList.itemListElement as Array<{ name: string; url: string }>;
      const expectedNames = itemNames(locale);
      assert.equal(entries.length, expectedNames.length, `${pathname} ItemList length`);
      assert.deepEqual(entries.map((entry) => entry.name).sort(), [...expectedNames].sort(), `${pathname} ItemList names match source entries`);
      for (const name of expectedNames) assert.ok(visibleMarkup.includes(name), `${pathname} item visible: ${name}`);
      assertSameLanguageUrls(entries.map((entry) => entry.url), locale, pathname);

      const prefix = localizedPath(locale, route);
      const toolPrefixes = route === "/tools/" ? [localizedPath(locale, "/tools/"), localizedPath(locale, "/convert/")] : [prefix];
      const visibleUrls = [...new Set(pageLinks(markup).map(({ href }) => href)
        .filter((href): href is string => Boolean(href))
        .filter((href) => href !== prefix && toolPrefixes.some((itemPrefix) => href.startsWith(itemPrefix))))]
        .map((href) => `https://toolconv.com${href}`)
        .sort();
      assert.deepEqual(entries.map((entry) => entry.url).sort(), visibleUrls, `${pathname} ItemList matches visible links`);
    }

    for (const { route, type, headingKey } of [
      { route: "/about/", type: "AboutPage", headingKey: "about" },
      { route: "/contact/", type: "ContactPage", headingKey: "contact" },
    ]) {
      const pathname = localizedPath(locale, route);
      const html = await readPage(pathname);
      const markup = html.replace(/<script\b[^>]*>[\s\S]*?<\/script>/g, "");
      const visibleMarkup = decodeHtmlText(markup);
      const schemas = parseJsonLd(html);
      const byType = new Map(schemas.map((schema) => [schema["@type"], schema]));
      for (const schemaType of [type, "BreadcrumbList", "Organization"]) {
        assert.ok(byType.has(schemaType), `${pathname} missing ${schemaType}`);
      }

      const h1 = decodeHtmlText(markup.match(/<h1\b[^>]*>([\s\S]*?)<\/h1>/)?.[1].replace(/<[^>]*>/g, "") ?? "");
      const pageSchema = byType.get(type)!;
      assert.equal(pageSchema.name, h1, `${pathname} ${type} name matches h1`);
      assert.equal(pageSchema.url, absoluteLocalizedUrl(locale, route), `${pathname} ${type} url`);
      assert.ok(visibleMarkup.includes(pageSchema.description), `${pathname} ${type} description visible`);
      assert.ok(headingKey);

      const organization = byType.get("Organization")!;
      assert.equal(organization.name, "toolconv", `${pathname} Organization name`);
      assert.equal(organization.url, absoluteLocalizedUrl(locale), `${pathname} Organization locale url`);

      const breadcrumbs = byType.get("BreadcrumbList")!.itemListElement as Array<{ name: string; item: string }>;
      assert.deepEqual(breadcrumbs.map((entry) => entry.name), [locale === "zh" ? "首页" : "Home", h1], `${pathname} breadcrumb names`);
      assertSameLanguageUrls([...breadcrumbs.map((entry) => entry.item), pageSchema.url, organization.url], locale, pathname);
    }
  }
});

test("重点工具的隐私模式、格式元数据与说明文案和实际工作区一致", async () => {
  const cases = [
    {
      route: "/tools/open-graph-preview/",
      formats: null,
      forbidFormats: null,
      forbidText: {
        en: "Sends a public URL or domain for a remote check",
        zh: "提交公开网址或域名进行远程检查",
      },
      requiredText: {
        en: "It does not fetch the page you paste",
        zh: "它不会抓取你填写的页面",
      },
    },
    {
      route: "/convert/html-to-pdf/",
      formats: "html, htm → pdf",
      forbidFormats: ", url",
      forbidText: null,
      requiredText: {
        en: "The tool does not fetch URLs",
        zh: "本工具不抓取 URL",
      },
    },
    {
      route: "/convert/markdown-to-pdf/",
      formats: "md, markdown, txt → pdf",
      forbidFormats: null,
      forbidText: null,
      requiredText: {
        en: "It is not a styled Markdown renderer",
        zh: "它不是带样式渲染的 Markdown 渲染器",
      },
    },
    {
      route: "/tools/ocr-pdf/",
      formats: "pdf → txt",
      forbidFormats: "→ pdf",
      forbidText: null,
      requiredText: {
        en: "no searchable text layer is added back into the PDF",
        zh: "也不会向 PDF 写回可搜索文字层",
      },
    },
  ];

  for (const locale of LOCALES) {
    for (const item of cases) {
      const pathname = localizedPath(locale, item.route);
      const html = await readPage(pathname);
      const visible = html.replace(/<!--[\s\S]*?-->/g, "");
      assert.ok(
        visible.includes(locale === "zh" ? "在浏览器内处理输入" : "Input is processed in your browser"),
        `${pathname} should use local privacy mode`,
      );
      if (item.forbidText) assert.ok(!visible.includes(item.forbidText[locale]), `${pathname} stale privacy copy`);
      if (item.formats) assert.ok(visible.includes(item.formats), `${pathname} formats: ${item.formats}`);
      if (item.forbidFormats) assert.ok(!visible.includes(item.forbidFormats), `${pathname} formats must not include ${item.forbidFormats}`);
      assert.ok(visible.includes(item.requiredText[locale]), `${pathname} required copy`);
    }
  }
});

test("媒体与二维码工具说明及格式元数据与实际本地工作区能力一致", async () => {
  const cases: Array<{
    route: string;
    formats?: string;
    forbid?: Record<Locale, string[]>;
    require?: Record<Locale, string[]>;
  }> = [
    { route: "/tools/audio-convert/", formats: "MP3, WAV, OGG, FLAC, AAC, M4A, Opus, WebM → MP3, WAV, OGG, FLAC, AAC, M4A, Opus, WebM", forbid: { en: ["Web Audio API", "OfflineAudioContext", "media recorder"], zh: ["Web Audio API", "OfflineAudioContext"] }, require: { en: ["FFmpeg", "bitrate", "Download"], zh: ["FFmpeg", "码率", "下载"] } },
    { route: "/tools/video-compress/", formats: "MP4, WebM, MOV, AVI, MKV, FLV, WMV, 3GP → MP4", forbid: { en: ["WebCodecs", "AV1", "auto remux"], zh: ["WebCodecs", "AV1", "自动 remux"] }, require: { en: ["CRF", "720", "H.264", "AAC"], zh: ["CRF", "720", "H.264", "AAC"] } },
    { route: "/tools/audio-trim/", formats: "mp3, wav, ogg, flac, aac, m4a, opus, webm → mp3, wav, ogg, flac, aac, m4a, opus, webm", forbid: { en: ["Web Audio API", "drag two handles", "millisecond-precise"], zh: ["Web Audio API", "拖动两个手柄", "毫秒级精度"] }, require: { en: ["Start time", "FFmpeg"], zh: ["开始时间", "FFmpeg"] } },
    { route: "/tools/audio-merge/", formats: "mp3, wav, ogg, flac, aac, m4a, opus, webm → mp3, wav, ogg, flac, aac, m4a, opus, webm", forbid: { en: ["OfflineAudioContext", "drag the list items", "0–2 s"], zh: ["OfflineAudioContext", "拖动列表项", "0–2 秒"] }, require: { en: ["concat", "Remove"], zh: ["拼接", "移除"] } },
    { route: "/tools/audio-compress/", formats: "mp3, wav, ogg, flac, aac, m4a, opus, webm → mp3", forbid: { en: ["OfflineAudioContext", "Downmix to mono", "ZIP"], zh: ["OfflineAudioContext", "下混为单声道", "ZIP"] }, require: { en: ["MP3", "320k"], zh: ["MP3", "320k"] } },
    { route: "/tools/audio-volume/", formats: "mp3, wav, ogg, flac, aac, m4a, opus, webm → mp3", forbid: { en: ["OfflineAudioContext", "GainNode", "normalize to -1 dB", "Soft limit"], zh: ["OfflineAudioContext", "GainNode", "归一化到 -1 dB", "软限制"] }, require: { en: ["0", "3", "MP3"], zh: ["0", "3", "MP3"] } },
    { route: "/tools/audio-speed/", formats: "mp3, wav, ogg, flac, aac, m4a, opus, webm → mp3", forbid: { en: ["0.25", "4×", "OfflineAudioContext", "Preserve pitch"], zh: ["0.25", "4×", "OfflineAudioContext", "“保持音高”开关"] }, require: { en: ["0.5x", "2x", "atempo"], zh: ["0.5 倍", "2 倍", "atempo"] } },
    { route: "/tools/audio-extract/", formats: "mp4, webm, mov, avi, mkv, flv, wmv → mp3, wav, ogg, flac", forbid: { en: ["decoded via the Web Audio API", "no ffmpeg, no server upload", "set a start and end time"], zh: ["通过 Web Audio API 解码", "无服务器端 ffmpeg", "设定起止时间"] }, require: { en: ["MP3", "FLAC", "FFmpeg"], zh: ["MP3", "FLAC", "FFmpeg"] } },
    { route: "/tools/video-convert/", formats: "mp4, webm, mov, avi, mkv, flv, wmv, 3gp → mp4, webm, mkv, mov, avi", forbid: { en: ["WebCodecs", "Automatic remux", "hardware-accelerated", "AV1", "codec preset"], zh: ["WebCodecs", "自动识别 remux", "硬件加速", "AV1", "编码预设"] }, require: { en: ["MP4", "WebM", "H.264", "VP9"], zh: ["MP4", "WebM", "H.264", "VP9"] } },
    { route: "/convert/video-to-gif/", formats: "mp4, webm, mov, mkv, avi, flv, wmv, 3gp → gif", forbid: { en: ["WebCodecs", "in/out", "palette", "480px"], zh: ["WebCodecs", "入出点", "调色板", "480"] }, require: { en: ["FPS", "GIF width", "5", "30"], zh: ["FPS", "GIF 宽度", "5", "30"] } },
    { route: "/convert/gif-to-video/", formats: "gif → mp4", forbid: { en: ["WebCodecs", "Enable loop playback", "upscale to 30 fps", "Optional loop flag"], zh: ["WebCodecs", "开启“循环播放”", "上采样到 30 fps", "可选在输出容器中嵌入循环标志"] }, require: { en: ["MP4", "libx264", "H.264"], zh: ["MP4", "libx264", "H.264"] } },
    { route: "/tools/video-trim/", formats: "mp4, webm, mov, avi, mkv, flv, wmv, 3gp → mp4", forbid: { en: ["lossless copy", "scrub", "timeline", "waveform thumbnail"], zh: ["无损复制", "拖拽", "时间轴", "波形缩略图"] }, require: { en: ["Start time", "End time", "MP4", "stream copy"], zh: ["开始时间", "结束时间", "MP4", "流复制"] } },
    { route: "/tools/video-resize/", formats: "mp4, webm, mov, avi, mkv, flv, wmv, 3gp → mp4", forbid: { en: ["1080p, 720p, 480p", "blur-background", "bicubic", "bitrate cap"], zh: ["1080p、720p、480p", "模糊背景填充", "双三次", "码率上限"] }, require: { en: ["Width", "Height", "H.264"], zh: ["宽度", "高度", "H.264"] } },
    { route: "/tools/video-rotate/", formats: "mp4, webm, mov, avi, mkv, flv, wmv, 3gp → mp4", forbid: { en: ["writes a rotation metadata flag", "near-instant", "Live preview"], zh: ["写入旋转元数据标志", "近乎瞬时", "实时预览"] }, require: { en: ["90°", "180°", "270°", "Flip H", "Flip V"], zh: ["90°", "180°", "270°", "水平翻转", "垂直翻转"] } },
    { route: "/tools/video-speed/", formats: "mp4, webm, mov, avi, mkv, flv, wmv, 3gp → mp4", forbid: { en: ["0.25x to 4x", "pitch correction", "frame duplication", "hyperlapse"], zh: ["0.25x 到 4x", "音高校正", "复制帧", "延时"] }, require: { en: ["0.5x", "2x", "atempo"], zh: ["0.5 倍", "2 倍", "atempo"] } },
    { route: "/tools/video-reverse/", formats: "mp4, webm, mov, avi, mkv, flv, wmv, 3gp → mp4", forbid: { en: ["three audio modes", "keep forward", "choose mute"], zh: ["三种音频模式", "保持正向", "选择 mute"] }, require: { en: ["areverse", "both", "MP4"], zh: ["areverse", "音频", "MP4"] } },
    { route: "/tools/video-mute/", formats: "mp4, webm, mov, avi, mkv, flv, wmv, 3gp → mp4", forbid: { en: ["fully lossless", "4K", "Preview the silent"], zh: ["完全无损", "4K", "预览无声"] }, require: { en: ["MP4", "video stream", "audio"], zh: ["MP4", "视频流", "音频"] } },
    { route: "/tools/video-volume/", formats: "mp4, webm, mov, avi, mkv, flv, wmv, 3gp → mp4", forbid: { en: ["A/B preview", "0.1x to 5x", "normalize to -14", "Optional video stream copy"], zh: ["A/B 预览", "0.1 倍到 5 倍", "归一化到 -14", "视频流无损复制"] }, require: { en: ["0", "3", "AAC", "MP4"], zh: ["0", "3", "AAC", "MP4"] } },
    { route: "/tools/video-watermark/", formats: "mp4, webm, mov, avi, mkv, flv, wmv, 3gp → mp4", forbid: { en: ["text string or a PNG logo", "Nine position presets", "Diagonal tiling", "Image mode", "Preview a sampled frame"], zh: ["文字或 PNG Logo", "九种位置预设", "对角线平铺", "图片模式", "预览抽样帧"] }, require: { en: ["upper-left", "drawtext", "MP4"], zh: ["左上角", "drawtext", "MP4"] } },
    { route: "/tools/video-subtitles/", formats: "mp4, webm, mov, avi, mkv, flv, wmv, 3gp, srt → mp4", forbid: { en: ["parse SRT, WebVTT", "soft-subtitle remux", "font, size, color", "paste"], zh: ["解析 SRT、WebVTT", "软字幕 remux", "字体、字号、颜色", "粘贴"] }, require: { en: ["SRT", "burn", "MP4"], zh: ["SRT", "烧录", "MP4"] } },
    { route: "/tools/qr-code-scanner/", formats: "png, jpg, jpeg, webp, camera → text, url", forbid: { en: ["Data Matrix, Aztec, PDF417, and the EAN/UPC/Code128/Code39", "one-tap connect", "Add to Contacts", "Connect WiFi"], zh: ["支持 QR、Data Matrix、Aztec、PDF417", "一键联网", "添加到通讯录", "Code39 与 ITF"] }, require: { en: ["QR", "Copy", "Open link", "20 MB"], zh: ["二维码", "复制", "打开链接", "20 MB"] } },
    { route: "/tools/bulk-qr-code-generator/", formats: "text, csv → svg, zip", forbid: { en: ["CSV, TXT, or Excel file of URLs", "CSV, TXT, or XLSX file with one payload", "PNG or SVG images", "column-mapping for payload and filename", "hundreds or thousands", "0001.png"], zh: ["CSV、TXT 或 Excel 文件转换", "CSV、TXT 或 XLSX 文件，每行一个数据", "生成的 PNG 或 SVG 图片", "可按列映射数据与文件名", "数百上千", "0001.png"] }, require: { en: ["100", "manifest.csv", "toolconv-qr-batch.zip", "SVG"], zh: ["100", "manifest.csv", "toolconv-qr-batch.zip", "SVG"] } },
    { route: "/tools/qr-code-with-logo/", formats: "url, png, jpg, jpeg, webp, svg → svg", forbid: { en: ["Canvas", "PNG at 1024px", "Adjust the logo size", "Export PNG or SVG"], zh: ["Canvas", "1024px", "调整 Logo 大小", "导出 PNG 或 SVG"] }, require: { en: ["20%", "2 MB", "H", "SVG"], zh: ["20%", "2 MB", "H", "SVG"] } },
    { route: "/tools/barcode-generator/", formats: "text → png, svg", forbid: { en: ["JsBarcode", "JPG", "Interleaved 2 of 5", "Adjust bar width", "PNG, SVG, or JPG"], zh: ["JsBarcode", "JPG", "交叉 25 码", "可调条宽", "PNG、SVG 或 JPG"] }, require: { en: ["bwip-js", "ITF-14", "80", "48", "PNG", "SVG"], zh: ["bwip-js", "ITF-14", "80", "48", "PNG", "SVG"] } },
    { route: "/tools/gs1-check-digit-calculator/", forbid: { en: ["auto-detects identifier length", "step-by-step math", "GLN location identifier", "Luhn-style"], zh: ["自动识别标识长度", "逐步 Mod10 计算过程", "GLN 位置标识", "类 Luhn"] }, require: { en: ["GTIN-8", "GTIN-14", "SSCC-18", "Mod-10"], zh: ["GTIN-8", "GTIN-14", "SSCC-18", "Mod-10"] } },
    { route: "/tools/printable-barcode-labels/", formats: "csv, txt → pdf", forbid: { en: ["JsBarcode", "FileReader", "Avery-compatible templates", "24, 30, 65, or 80", "L7160", "300 DPI", "thermal-transfer"], zh: ["JsBarcode", "FileReader", "Avery 兼容模板", "24、30、65 或 80", "L7160", "300 DPI", "热转印"] }, require: { en: ["60", "A4", "Letter", "Print / Save PDF", "Code 128", "UPC-A"], zh: ["60", "A4", "Letter", "打印 / 保存 PDF", "Code 128", "UPC-A"] } },
    { route: "/tools/url-qr-code-generator/", formats: "HTTP, HTTPS → SVG", forbid: { en: ["PNG", "JPG", "Canvas"], zh: ["PNG", "JPG", "Canvas"] }, require: { en: ["Download SVG", "Copy payload"], zh: ["下载 SVG", "复制内容"] } },
    { route: "/tools/wifi-qr-code-generator/", formats: "text(ssid/password) → svg", forbid: { en: ["Export PNG/SVG/JPG", "PNG/SVG/JPG"], zh: ["导出 PNG/SVG/JPG", "PNG/SVG/JPG"] }, require: { en: ["WIFI:", "WPA", "WEP", "SVG"], zh: ["WIFI:", "WPA", "WEP", "SVG"] } },
    { route: "/tools/vcard-qr-code-generator/", formats: "text(contact) → svg", forbid: { en: ["vCard 3.0", "VERSION:3.0", "multiple labeled phone", "PNG/SVG/JPG"], zh: ["vCard 3.0", "VERSION:3.0", "多个带标签的电话", "PNG/SVG/JPG"] }, require: { en: ["VERSION:4.0", "SVG", "one phone"], zh: ["VERSION:4.0", "SVG", "一个电话"] } },
    { route: "/tools/email-qr-code-generator/", formats: "text(email) → svg", forbid: { en: ["PNG/SVG/JPG", "Separate multiple addresses with commas", "mailto:a@x.com,b@y.com"], zh: ["PNG/SVG/JPG", "在收件人栏用逗号分隔多个地址", "mailto:a@x.com,b@y.com"] }, require: { en: ["mailto:", "one recipient", "SVG"], zh: ["mailto:", "一个收件", "SVG"] } },
    { route: "/tools/sms-qr-code-generator/", formats: "text(phone/message) → svg", forbid: { en: ["smsto: is reliably", "PNG/SVG/JPG", "smsto:+15551234567"], zh: ["smsto: 被 iOS 与安卓可靠支持", "PNG/SVG/JPG", "smsto:+15551234567"] }, require: { en: ["sms:", "SVG", "optional"], zh: ["sms:", "SVG", "可选"] } },
    { route: "/tools/phone-qr-code-generator/", formats: "text(phone) → svg", forbid: { en: ["PNG/SVG/JPG", "universally supported by every modern smartphone"], zh: ["PNG/SVG/JPG", "所有现代智能手机相机通用支持"] }, require: { en: ["tel:", "SVG"], zh: ["tel:", "SVG"] } },
    { route: "/tools/calendar-event-qr-code-generator/", formats: "text(event) → svg", forbid: { en: ["stored in UTC", "suffix with Z", "PNG/SVG/JPG", "iOS silently rejects"], zh: ["以 UTC 存储", "带 Z 后缀", "PNG/SVG/JPG", "iOS 会静默拒绝"] }, require: { en: ["VEVENT", "TZID", "SVG", "all-day"], zh: ["VEVENT", "TZID", "SVG", "全天"] } },
  ];

  for (const locale of LOCALES) {
    for (const item of cases) {
      const pathname = localizedPath(locale, item.route);
      const html = await readPage(pathname);
      const visible = html.replace(/<script\b[^>]*>[\s\S]*?<\/script>/g, "").replace(/<!--[\s\S]*?-->/g, "");
      if (item.formats) assert.ok(visible.includes(item.formats), `${pathname} formats should be ${item.formats}`);
      for (const phrase of item.forbid?.[locale] ?? []) assert.ok(!visible.includes(phrase), `${pathname} stale capability copy: ${phrase}`);
      for (const phrase of item.require?.[locale] ?? []) assert.ok(visible.includes(phrase), `${pathname} missing required copy: ${phrase}`);
    }
  }
});

test("长描述页面输出最多 160 字符且在句界完整收尾的 meta description", async () => {
  const routes = ["/learn/what-is-heic/", "/learn/what-is-png/", "/compare/png-vs-jpg/", "/compare/pdf-vs-word/", "/about/", "/privacy/"];
  for (const locale of LOCALES) {
    for (const route of routes) {
      const pathname = localizedPath(locale, route);
      const html = await readPage(pathname);
      const description = html.match(/<meta name="description" content="([^"]*)"/)?.[1] ?? "";
      assert.ok(description.length > 0, `${pathname} missing description`);
      assert.ok([...description].length <= 160, `${pathname} description too long: ${description.length}`);
      assert.ok(/[.!?。！？]$/u.test(description), `${pathname} description should end on a sentence boundary: ${description}`);
    }
  }
});

test("隐私政策与条款页输出同语言 BreadcrumbList 与 WebPage 结构化数据", async () => {
  for (const locale of LOCALES) {
    for (const { route, key } of [{ route: "/privacy/", key: "privacy" as const }, { route: "/terms/", key: "terms" as const }]) {
      const pathname = localizedPath(locale, route);
      const html = await readPage(pathname);
      const schemas = parseJsonLd(html);
      const byType = new Map(schemas.map((schema) => [schema["@type"], schema]));
      assert.ok(byType.has("BreadcrumbList"), `${pathname} missing BreadcrumbList`);
      assert.ok(byType.has("WebPage"), `${pathname} missing WebPage`);
      const pageSchema = byType.get("WebPage")!;
      assert.equal(pageSchema.url, absoluteLocalizedUrl(locale, route), `${pathname} WebPage url`);
      const breadcrumbs = byType.get("BreadcrumbList")!.itemListElement as Array<{ name: string; item: string }>;
      assert.equal(breadcrumbs.length, 2, `${pathname} breadcrumb depth`);
      assert.deepEqual(breadcrumbs.map((entry) => entry.item), [absoluteLocalizedUrl(locale), absoluteLocalizedUrl(locale, route)], `${pathname} breadcrumb urls`);
      assert.ok(key);
    }
  }
});

test("数据与 Web 工具说明及格式元数据与实际本地工作区能力一致", async () => {
  const cases: Array<{
    route: string;
    formats?: string;
    forbid?: Record<Locale, string[]>;
    require?: Record<Locale, string[]>;
  }> = [
    {
      route: "/tools/utm-builder/",
      forbid: { en: ["lowercases values to match GA4", "Live decoded preview so", "for tagging dozens of links", "encodeURIComponent", "utm_id / tc_", "warn on spaces, non-ASCII"], zh: ["自动小写以匹配 GA4", "实时解码预览让你", "一次为几十条链接套用相同", "encodeURIComponent", "utm_id / tc_", "对空格、非 ASCII 字符"] },
      require: { en: ["Build URL", "Campaign source", "utm_content", "Existing query parameters are kept"], zh: ["生成链接", "活动来源", "utm_content", "保留原有查询参数"] },
    },
    {
      route: "/tools/meta-tag-generator/",
      forbid: { en: ["twitter:card set first", "1200×630", "export it as a snippet file", "in one form", "155 characters", "index/noindex, follow/nofollow"], zh: ["1200×630", "导出为代码片段文件", "在一张表单内完成", "155 字符", "index/noindex、follow/nofollow"] },
      require: { en: ["Generate tags", "Prevent indexing", "Search preview", "noindex, nofollow", "og:site_name"], zh: ["生成标签", "阻止搜索引擎索引", "搜索预览", "noindex, nofollow", "og:site_name"] },
    },
    {
      route: "/tools/robots-txt-tester/",
      forbid: { en: ["It reports crawl-delay", "crawl-delay, sitemap declarations", "Surfaces common mistakes", "matched rule length", "first matching record", "User-agent: * that overrides"], zh: ["会报告 crawl-delay", "常见错误——", "显示命中规则的长度", "只使用第一条匹配记录", "查看指令摘要"] },
      require: { en: ["/robots.txt", "User-Agent", "Googlebot", "Allow wins ties", "Run check"], zh: ["/robots.txt", "User-Agent", "Googlebot", "Allow 优先", "开始检查"] },
    },
    {
      route: "/tools/sitemap-validator/",
      forbid: { en: ["follows up to one level of nested index", "decompresses it if .gz", "50,000-entry / 50MB", "same domain as the sitemap", "lastmod format", "duplicate &lt;loc&gt;"], zh: ["跟随一层嵌套索引", "若为 .gz 会先解压", "50,000 条 / 50MB", "同域或同子域", "校验 lastmod 格式", "重复 &lt;loc&gt;"] },
      require: { en: ["1.2 MB", "/sitemap.xml", "sitemapindex", "urlset", "location count"], zh: ["1.2 MB", "/sitemap.xml", "sitemapindex", "urlset", "条目数"] },
    },
    {
      route: "/tools/hreflang-generator/",
      forbid: { en: ["auto-adds the mandatory self-referential", "bidirectional return-tagging", "zh-Hans and zh-Hant", "ISO 639-1", "underscore codes", "self-referencing tag for every locale"], zh: ["自动为每个列出的语言版本补充", "双向回链", "zh-Hans 与 zh-Hant", "ISO 639-1", "下划线代码"] },
      require: { en: ["Language URLs", "x-default", "Generate hreflang", "at least two entries"], zh: ["语言 URL", "x-default", "生成 hreflang", "至少两条"] },
    },
    {
      route: "/tools/redirect-checker/",
      forbid: { en: ["inspects the final HTML", "longer than 5 hops", "loop-detection", "detects loops by tracking visited URLs", "reports meta-refresh/JS redirects", "Distinguishes permanent"], zh: ["会检查最终 HTML 中的", "超过 5 跳", "跟踪链中已访问 URL", "报告 meta-refresh/JS 重定向", "区分永久（301/308）与临时（302/307）"] },
      require: { en: ["Run check", "more than one redirect", "HTTPS-to-HTTP downgrade", "10 hops"], zh: ["开始检查", "超过一次重定向", "HTTPS 降级到 HTTP", "10 跳"] },
    },
    {
      route: "/tools/ssl-certificate-checker/",
      forbid: { en: ["validity window, the signature algorithm", "SHA-1 signatures", "RSA keys under 2048", "TLS 1.3", "grade panel", "SHA-1", "expiring within 30 days"], zh: ["SHA-1", "TLS 1.3", "评级面板", "30 天", "密钥类型与长度"] },
      require: { en: ["Run check", "authorized", "14 days", "validTo", "subjectAltName"], zh: ["开始检查", "authorized", "14 天", "validTo", "subjectAltName"] },
    },
    {
      route: "/tools/ip-subnet-calculator/",
      forbid: { en: ["IPv6 block like", "wildcard mask, and the binary representation", "inverse operation", "splits a /24 into four", "RFC 3021", "binary arithmetic by hand"], zh: ["IPv6 段", "通配符掩码以及每个八位组", "反向运算", "拆成四个等大", "RFC 3021", "手算二进制"] },
      require: { en: ["Calculate subnet", "Subnet mask", "Usable hosts", "0 to 32"], zh: ["计算子网", "子网掩码", "可用主机", "0 到 32"] },
    },
    {
      route: "/tools/jwt-decoder/",
      forbid: { en: ["Web Crypto API", "RS256", "EdDSA", "HS256", "human-readable", "as hex", "unprotected header"], zh: ["Web Crypto API", "RS256", "EdDSA", "HS256", "人类可读", "十六进制", "不受保护的 header"] },
      require: { en: ["Decode JWT", "Header", "Payload", "expired", "three segments"], zh: ["解码 JWT", "Header", "Payload", "已过期", "三段"] },
    },
    {
      route: "/tools/uuid-generator/",
      forbid: { en: ["v7 (time-ordered, combining", "all zeros, used as a sentinel", "strip hyphens (for compact", "batch of thousands", "duplicate-detection pass", "wrap in braces (Microsoft-style"], zh: ["version 7（时间有序，结合 Unix 毫秒时间戳", "全零，部分协议用作哨兵", "去掉连字符（便于紧凑", "批量数千", "批量生成后还会做一次重复检测", "微软风格 GUID"] },
      require: { en: ["Generate UUID v4", "1-100", "crypto.randomUUID"], zh: ["生成 UUID v4", "1-100", "crypto.randomUUID"] },
    },
    {
      route: "/tools/hash-generator/",
      forbid: { en: ["drop a file", "streaming chunk read", "SHA-1 (legacy", "MD5 family", "hex output (default)", "non-crypto MD5", "multiple algorithms in a single pass"], zh: ["SHA-1（遗留", "流式分块读取", "拖入文件", "非加密用途的 MD5", "十六进制输出（默认）", "一次遍历中计算多种算法"] },
      require: { en: ["Generate hash", "SHA-256", "SHA-384", "SHA-512", "lowercase hexadecimal"], zh: ["生成哈希", "SHA-256", "SHA-384", "SHA-512", "小写十六进制"] },
    },
    {
      route: "/convert/json-to-csv/",
      formats: "json → csv",
      forbid: { en: ["Include header row", "expand into indexed columns", "joined with a configurable delimiter", "dropdown of candidates", "RFC 4180 exactly", "20 MB is comfortable", "UTF-8 BOM option and re-download"], zh: ["Include header row", "拆成多列", "候选下拉框", "严格按 RFC 4180 输出", "约 20MB 以内比较舒适", "勾选 Add UTF-8 BOM 后重新下载"] },
      require: { en: ["Convert to CSV", "converted.csv", "root-level array of objects", "dot-notation"], zh: ["转换为 CSV", "converted.csv", "根级 JSON 对象数组", "点号路径"] },
    },
    {
      route: "/tools/json-diff/",
      formats: "json → txt",
      forbid: { en: ["longest-common-subsequence", "Ignore key order", "Ignore whitespace in strings", "RFC 6902", "download an HTML side-by-side report", "10 MB compare in a few seconds", "JSONC"], zh: ["最长公共子序列", "Ignore key order", "Ignore whitespace", "按下标（默认）或按键", "在 1000 项列表顶部", "可复制 JSON patch（RFC 6902", "或下载 HTML 并排报告用于 Bug 单归档"] },
      require: { en: ["Compare JSON", "json-diff.txt", "No differences", "---"], zh: ["对比 JSON", "json-diff.txt", "No differences", "---"] },
    },
    {
      route: "/tools/csv-viewer/",
      formats: "csv, tsv → md",
      forbid: { en: ["Virtualized grid", "200,000", "sort by any column", "filter rows by substring", "freeze the header", "formula bar", "state machine", "auto-detected delimiter", "drop a .csv"], zh: ["虚拟化网格", "20 万行", "按任意列排序", "正则过滤", "冻结表头", "编辑栏", "RFC 4180 状态机", "自动检测的分隔符", "拖到拖放区"] },
      require: { en: ["Build table preview", "csv-preview.md", "Markdown", "first row"], zh: ["生成表格预览", "csv-preview.md", "Markdown", "首行"] },
    },
    {
      route: "/tools/csv-split/",
      formats: "csv, tsv → txt",
      forbid: { en: ["by number of output files", "distinct values of a column", "part_001", "click Split and download a .zip", "part_010", "Streaming parse", "Drop your .csv"], zh: ["按输出文件数拆", "按某列的去重值", "region_EU.csv", "part_001", "点击 Split", "流式处理", "拖到上传区"] },
      require: { en: ["Split CSV", "Rows per chunk", "csv-chunks.txt", "# chunk-1.csv"], zh: ["拆分 CSV", "每段行数", "csv-chunks.txt", "# chunk-1.csv"] },
    },
    {
      route: "/tools/csv-merge/",
      formats: "csv, tsv → csv",
      forbid: { en: ["union of all headers", "left/inner/outer", "zip-merge", "key-merge", "Drop two or more", "auto-detected independently", "SQL-style join"], zh: ["计算所有表头的并集", "left/inner/outer", "zip-merge", "key-merge", "共享连接列", "独立自动识别", "拖到上传区"] },
      require: { en: ["Merge CSV", "merged.csv", "different header", "identical header row"], zh: ["合并 CSV", "merged.csv", "表头不一致", "完全一致"] },
    },
    {
      route: "/tools/csv-remove-duplicates/",
      formats: "csv, tsv → csv",
      forbid: { en: ["subset of columns", "Case sensitivity and whitespace trimming", "Keep last occurrence", "separate download of just the removed", "O(n)", "Drop your .csv"], zh: ["大小写敏感与空白裁剪", "Keep last occurrence", "仅含被删重复行的单独下载", "流式遍历", "O(n)", "拖到上传区"] },
      require: { en: ["Remove duplicates", "deduplicated.csv", "duplicates removed", "first occurrence"], zh: ["移除重复行", "deduplicated.csv", "重复行", "首次出现"] },
    },
    {
      route: "/tools/xml-formatter/",
      formats: "xml → xml",
      forbid: { en: ["browser's built-in DOMParser", "constructs a real DOM tree", "CDATA sections, processing instructions", "exact position where well-formedness breaks", "preserve whitespace text nodes", "drag a .xml", "becomes &lt;tag/&gt; after formatting"], zh: ["构建真实 DOM 树", "CDATA 段、处理指令", "精确到行列", "拖到拖放区", "变成 &lt;tag/&gt; 后", "一行一行"] },
      require: { en: ["Format XML", "formatted.xml", "single root", "2- or 4-space"], zh: ["格式化 XML", "formatted.xml", "单一根元素", "2 或 4 个空格"] },
    },
    {
      route: "/tools/yaml-validator/",
      formats: "yaml, yml → json",
      forbid: { en: ["a real parser", "flow vs block style", "rejects invalid indentation", "resolves anchors and aliases", "Show as JSON", "line and column", "drag a .yaml", "side panel"], zh: ["真实解析器", "flow 与 block 风格", "拒绝非法缩进", "解析锚点与别名", "Show as JSON", "精确行列", "拖到拖放区", "侧栏显示"] },
      require: { en: ["Validate YAML", "yaml-validation.json", "valid", "Unsupported YAML line"], zh: ["验证 YAML", "yaml-validation.json", "valid", "Unsupported YAML line"] },
    },
    {
      route: "/tools/sql-formatter/",
      formats: "sql → sql",
      forbid: { en: ["supports dialect-specific rules", "PostgreSQL, MySQL, SQL Server", "Oracle PL/SQL", "string literals containing keywords", "One clause per line", "keyword case (upper, lower, preserve)", "SQLite"], zh: ["PostgreSQL、MySQL", "T-SQL", "Oracle PL/SQL", "分词器", "关键字大小写（大写、小写、保留）", "让 SELECT 列、FROM 表、AND/OR 条件各自独占一行", "SQLite"] },
      require: { en: ["Format SQL", "formatted.sql", "uppercase", "Rule-based"], zh: ["格式化 SQL", "formatted.sql", "大写", "规则式"] },
    },
    {
      route: "/tools/regex-tester/",
      formats: "text → txt",
      forbid: { en: ["Live match highlighting", "plain-language explanations", "catastrophic backtracking", "with backreferences", "regex101", "side by side"], zh: ["灾难性回溯", "匹配高亮", "带反向引用的查找替换", "regex101", "并排显示", "通俗语言解释"] },
      require: { en: ["Run matches", "regex-matches.txt", "No matches", "zero-length"], zh: ["运行匹配", "regex-matches.txt", "No matches", "零长度"] },
    },
    {
      route: "/tools/unix-timestamp-converter/",
      formats: "text → csv",
      forbid: { en: ["Intl.DateTimeFormat", "IANA timezone identifiers", "America/New_York", "in 3 days", "day-of-week", "chosen target timezone", "dropdown lists common zones"], zh: ["Intl.DateTimeFormat", "IANA 时区", "America/New_York", "3 天后", "星期几", "目标时区", "下拉框列出常用时区"] },
      require: { en: ["Convert timestamps", "timestamps.csv", "unix_seconds", "UTC ISO 8601"], zh: ["转换时间", "timestamps.csv", "unix_seconds", "UTC ISO 8601"] },
    },
    {
      route: "/convert/json-to-xml/",
      formats: "json → xml",
      forbid: { en: ["Sanitizes invalid XML tag names and uses CDATA", "Custom root element name and pretty/compact output", "Optional array container wrapping", "wrap arrays in a container element", "CDATA sections are used for values", "drop in a .json file", "invalid leading characters are escaped", "promote them", "depending on the output mode you choose", "well-formed XML with a single root"], zh: ["含尖括号或其他标记的值则用 CDATA 段处理", "自定义根元素名、选择美化或紧凑输出", "数组用容器元素包裹", "拖入 .json 文件", "用属性包裹", "提升为属性", "取决于所选输出模式", "特殊字符转义/CDATA 包裹", "替换为下划线"] },
      require: { en: ["Convert to XML", "converted.xml", "fixed as root", "item-", "XML-escaped"], zh: ["转换为 XML", "converted.xml", "固定为 root", "item-", "XML 转义"] },
    },
    {
      route: "/convert/xml-to-json/",
      formats: "xml → json",
      forbid: { en: ["SAX-style parser", "how attributes are prefixed", "Toggle 'trim whitespace'", "coerce types", "preserve mixed content order", "drop in an .xml file", "expanded to full URIs"], zh: ["SAX 风格解析器", "选择属性前缀（默认：@）", "设置文本内容的键名", "裁剪空白", "保留混合内容顺序", "拖入 .xml 文件", "展开为完整 URI"] },
      require: { en: ["Convert to JSON", "converted.json", "@attributes", "#text", "single root"], zh: ["转换为 JSON", "converted.json", "@attributes", "#text", "单一根元素"] },
    },
    {
      route: "/convert/json-to-yaml/",
      formats: "json → yaml",
      forbid: { en: ["YAML 1.2-compliant output", "Block scalars (| and >) for multi-line strings", "30–50% smaller", "Kubernetes manifests, CI/CD configs", "drop in a .json file", "valid YAML 1.2", "Configurable 2- or 4-space indentation", "Helm or Ansible", "use block scalars for multi-line strings"], zh: ["遵循 YAML 1.2", "对多行字符串使用块标量（| 与 >）", "小 30–50%", "Kubernetes 清单", "拖入 .json 文件", "合法 YAML 1.2", "可配置 2 或 4 空格缩进", "Helm、Ansible", "多行字符串用块标量"] },
      require: { en: ["Convert to YAML", "converted.yaml", "two-space indentation", "\\n"], zh: ["转换为 YAML", "converted.yaml", "2 空格缩进", "\\n"] },
    },
    {
      route: "/convert/yaml-to-json/",
      formats: "yaml, yml → json",
      forbid: { en: ["YAML 1.2 parser compiled to JavaScript", "anchors and aliases, multi-document streams", "Pretty-print or minified JSON output", "Optional type coercion of unquoted scalars", "drop in a .yaml/.yml file", "YAML 1.1 compatibility", "reports the line and column"], zh: ["编译为 JavaScript 的 YAML 1.2 解析器", "解析锚点（&）与别名（*）", "美化或压缩 JSON 输出", "可选对无引号标量做类型转换", "拖入 .yaml/.yml 文件", "YAML 1.1 兼容", "报出错误的行与列"] },
      require: { en: ["Convert to JSON", "converted.json", "Unsupported YAML line", "flow arrays/objects"], zh: ["转换为 JSON", "converted.json", "Unsupported YAML line", "流式数组/对象"] },
    },
  ];

  for (const locale of LOCALES) {
    for (const item of cases) {
      const pathname = localizedPath(locale, item.route);
      const html = await readPage(pathname);
      const visible = html.replace(/<script\b[^>]*>[\s\S]*?<\/script>/g, "").replace(/<!--[\s\S]*?-->/g, "");
      if (item.formats) assert.ok(visible.includes(item.formats), `${pathname} formats should be ${item.formats}`);
      for (const phrase of item.forbid?.[locale] ?? []) assert.ok(!visible.includes(phrase), `${pathname} stale capability copy: ${phrase}`);
      for (const phrase of item.require?.[locale] ?? []) assert.ok(visible.includes(phrase), `${pathname} missing required copy: ${phrase}`);
    }
  }
});

test("媒体工具首次运行前预告 FFmpeg 引擎约 32 MB 下载", async () => {
  for (const locale of LOCALES) {
    for (const route of ["/tools/audio-convert/", "/tools/video-compress/", "/convert/video-to-gif/", "/tools/video-subtitles/"]) {
      const pathname = localizedPath(locale, route);
      const html = await readPage(pathname);
      const visible = html.replace(/<script\b[^>]*>[\s\S]*?<\/script>/g, "").replace(/<!--[\s\S]*?-->/g, "");
      const phrase = locale === "zh" ? "首次运行会从本站下载 FFmpeg WASM 引擎（约 32 MB）" : "First run downloads the FFmpeg WASM engine (about 32 MB)";
      assert.ok(visible.includes(phrase), `${pathname} missing first-run FFmpeg engine notice`);
    }
  }
});
