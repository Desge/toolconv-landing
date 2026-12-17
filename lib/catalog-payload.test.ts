import assert from "node:assert/strict";
import test from "node:test";
import { isValidElement, type ReactElement, type ReactNode } from "react";
import AllToolsPageContent from "../components/pages/AllToolsPageContent";
import CategoryPageContent from "../components/pages/CategoryPageContent";
import HomePageContent from "../components/pages/HomePageContent";
import ToolSearch from "../components/tools/ToolSearch";
import { CATEGORIES } from "../data/categories";
import { ALL_TOOLS, isConvertSlug, toolRoutePath } from "../data/tools-registry";
import { LOCALES, localizedPath } from "./locale";
import { getToolSearchItems, type ToolSearchItem } from "./tool-search-index";
import { isConvertSlug as isConvertSlugPure, toolRoutePath as toolRoutePathPure } from "./tool-routes";

const SEARCH_ITEM_KEYS = ["category", "description", "keywords", "slug", "title"];

function collectElements(
  node: ReactNode,
  predicate: (element: ReactElement) => boolean,
  out: ReactElement[] = []
): ReactElement[] {
  if (Array.isArray(node)) {
    for (const child of node) collectElements(child, predicate, out);
    return out;
  }
  if (!isValidElement(node)) return out;
  if (predicate(node)) out.push(node);
  collectElements((node.props as { children?: ReactNode }).children, predicate, out);
  return out;
}

test("搜索条目只包含当前语言的短字段", () => {
  for (const locale of LOCALES) {
    const items = getToolSearchItems(locale);
    assert.equal(items.length, ALL_TOOLS.length, locale);
    for (const [index, item] of items.entries()) {
      const tool = ALL_TOOLS[index];
      assert.deepEqual(Object.keys(item).sort(), SEARCH_ITEM_KEYS, `${locale} ${tool.slug}`);
      assert.equal(item.slug, tool.slug);
      assert.equal(item.category, tool.category);
      assert.equal(item.title, tool.title[locale]);
      assert.equal(item.description, tool.description[locale]);
      assert.deepEqual(item.keywords, tool.keywords[locale]);
      assert.equal(typeof item.title, "string");
      assert.equal(typeof item.description, "string");
      assert.ok(item.keywords.every((keyword) => typeof keyword === "string"));
    }
    const encoded = Buffer.byteLength(JSON.stringify(items));
    assert.ok(encoded < 64 * 1024, `${locale} search payload ${encoded} bytes`);
  }
});

test("首页、全部工具与分类页把精简条目传给客户端搜索和目录", () => {
  for (const locale of LOCALES) {
    const cases: Array<{ name: string; tree: ReactElement; category?: string }> = [
      { name: "home", tree: HomePageContent({ locale }) as ReactElement },
      { name: "all-tools", tree: AllToolsPageContent({ locale }) as ReactElement },
      {
        name: "category",
        tree: CategoryPageContent({
          category: CATEGORIES[0],
          tools: ALL_TOOLS.filter((tool) => tool.category === CATEGORIES[0].key),
          locale,
        }) as ReactElement,
        category: CATEGORIES[0].key,
      },
    ];

    for (const { name, tree, category } of cases) {
      const searches = collectElements(tree, (element) => element.type === ToolSearch);
      assert.equal(searches.length, 1, `${locale} ${name} ToolSearch`);
      const items = (searches[0].props as { tools: ToolSearchItem[] }).tools;
      assert.equal(items.length, ALL_TOOLS.length, `${locale} ${name} items`);
      for (const item of items) {
        assert.deepEqual(Object.keys(item).sort(), SEARCH_ITEM_KEYS, `${locale} ${name} ${item.slug}`);
      }
      if (category) {
        const catalogs = collectElements(tree, (element) => (element.props as { category?: string } | null)?.category === category);
        assert.ok(catalogs.length > 0, `${locale} ${name} catalog`);
      }
    }
  }
});

test("纯路由函数与注册表导出的路径行为一致", () => {
  for (const slug of ["image-compress", "merge-pdf", "pdf-to-word", "csv-to-json"]) {
    assert.equal(isConvertSlug(slug), isConvertSlugPure(slug));
    assert.equal(toolRoutePath(slug), toolRoutePathPure(slug));
  }
  assert.equal(toolRoutePath("image-compress"), "/tools/image-compress/");
  assert.equal(toolRoutePath("csv-to-json"), "/convert/csv-to-json/");
  assert.equal(localizedPath("zh", toolRoutePath("csv-to-json")), "/zh/convert/csv-to-json/");
});
