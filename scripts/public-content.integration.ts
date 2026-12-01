import assert from "node:assert/strict";
import test from "node:test";
import { ALL_TOOLS, toolRoutePath } from "../data/tools-registry";
import { LOCALES, absoluteLocalizedUrl, localizedPath } from "../lib/locale";

const base = process.env.VERIFY_BASE_URL || "http://127.0.0.1:3197";

async function readPage(path: string) {
  const response = await fetch(new URL(path, base), { redirect: "manual", signal: AbortSignal.timeout(10_000) });
  assert.equal(response.status, 200, path);
  return response.text();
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

test("保留中英文转换页的历史路径重定向", async () => {
  for (const locale of LOCALES) {
    const oldPath = localizedPath(locale, "/tools/csv-to-json/");
    const oldUrl = new URL(oldPath, base);
    const response = await fetch(oldUrl, { redirect: "manual", signal: AbortSignal.timeout(10_000) });
    assert.equal(response.status, 308, oldPath);
    const destination = await fetch(oldUrl, { signal: AbortSignal.timeout(10_000) });
    assert.equal(destination.status, 200, oldPath);
    assert.equal(destination.url, new URL(localizedPath(locale, toolRoutePath("csv-to-json")), base).href);
  }
});

test("双语瓷砖与地板页面显示正确的示例和普通采购链接", async () => {
  const cases = [
    {
      slug: "tile-calculator",
      example: { en: "round up to 74 tiles", zh: "向上取整得 74 片" },
      defaultResult: /(?:Tiles needed|所需瓷砖)<\/p><p[^>]*>55<\/p>/,
      obsolete: /tile area adjusted for grout|Pick a layout pattern|含缝单砖面积|选择铺贴图案/,
    },
    {
      slug: "flooring-calculator",
      example: { en: "round up to 12 boxes", zh: "向上取整得 12 箱" },
      defaultResult: /(?:Boxes needed|所需箱数)<\/p><p[^>]*>21<\/p>/,
      obsolete: /Enter the room dimensions|Enter unit price to see total cost|输入房间尺寸|输入单价查看总成本/,
    },
  ];

  for (const locale of LOCALES) {
    for (const { slug, example, defaultResult, obsolete } of cases) {
      const path = localizedPath(locale, toolRoutePath(slug));
      const html = await readPage(path);
      const markup = html.replace(/<script\b[^>]*>[\s\S]*?<\/script>/g, "");
      assert.ok(markup.includes(example[locale]), path);
      assert.match(markup, defaultResult, path);
      assert.doesNotMatch(markup, obsolete, path);

      const links = [...markup.matchAll(/<a\b([^>]*\shref="https:\/\/tile\.toolconv\.com\/"[^>]*)>([^<]+)<\/a>/g)];
      assert.equal(links.length, 1, path);
      const [anchor, attributes, label] = links[0];
      assert.ok(markup.indexOf(anchor) > markup.indexOf('id="tool-workspace"'), path);
      assert.doesNotMatch(attributes, /\bnofollow\b/i, path);
      assert.match(label, locale === "zh" ? /Tile Box Planner.*平方英尺和美元/ : /Tile Box Planner.*square feet, USD/, path);
    }
  }
});
