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
