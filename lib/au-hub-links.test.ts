import assert from "node:assert/strict";
import test from "node:test";
import Link from "../components/common/AppLink";
import { Children, isValidElement, type ReactNode } from "react";
import AURelatedLinks from "../components/au/AURelatedLinks";
import AUHubPageContent from "../components/pages/AUHubPageContent";
import { AU_CORE_PAGES, AU_PAGE_ITEMS, AU_PAGE_SLUGS, AU_PRODUCT_PAGES, auPagePath, getAuPage, getRelatedAuPages } from "../data/au-pages";
import { LOCALES, localizedPath } from "../lib/locale";

// 递归提取 React 元素树中的所有 Next.js Link href
function collectLinkHrefs(node: ReactNode, result: string[] = []): string[] {
  for (const child of Children.toArray(node)) {
    if (!isValidElement<{ href?: string; children?: ReactNode }>(child)) continue;
    if (child.type === Link && typeof child.props.href === "string") {
      result.push(child.props.href);
    }
    if (child.props.children) {
      collectLinkHrefs(child.props.children, result);
    }
  }
  return result;
}

test("AU 页面清单与 sitemap 规范 slug 一一对应且安全过滤非法键", () => {
  assert.deepEqual(
    AU_PAGE_ITEMS.map((item) => item.slug),
    AU_PAGE_SLUGS,
  );
  assert.equal(AU_CORE_PAGES.length, 4);
  assert.equal(AU_PRODUCT_PAGES.length, 6);
  assert.equal(getAuPage("constructor"), undefined);
  assert.equal(getAuPage("toString"), undefined);
  assert.equal(getAuPage("unknown-guide"), undefined);
});

test("AU 子页相关链接无自链、无重复，并完整覆盖核心页与全部产品页", () => {
  const validSlugs = new Set(AU_PAGE_SLUGS);
  const coreLinkedProducts = new Set<string>();
  const productInlinks = new Map<string, number>(AU_PRODUCT_PAGES.map((item) => [item.slug, 0]));

  for (const page of AU_PAGE_ITEMS) {
    const related = getRelatedAuPages(page.slug);
    assert.equal(related.length, 6, page.slug);
    const slugs = related.map((item) => item.slug);
    assert.equal(new Set(slugs).size, 6, `${page.slug} 不应包含重复链接`);
    assert.ok(!slugs.includes(page.slug), `${page.slug} 不应包含自链`);
    for (const target of slugs) {
      assert.ok(validSlugs.has(target), `${page.slug} -> ${target}`);
    }

    if (page.group === "core") {
      const siblingCore = AU_CORE_PAGES.map((item) => item.slug).filter((slug) => slug !== page.slug);
      for (const sibling of siblingCore) {
        assert.ok(slugs.includes(sibling), `${page.slug} 缺少核心兄弟页 ${sibling}`);
      }
      for (const target of slugs) {
        if (productInlinks.has(target)) coreLinkedProducts.add(target);
      }
    } else {
      for (const core of AU_CORE_PAGES) {
        assert.ok(slugs.includes(core.slug), `${page.slug} 缺少核心页 ${core.slug}`);
      }
      const relatedProducts = related.filter((item) => item.group === "product");
      assert.equal(relatedProducts.length, 2, `${page.slug} 应包含 2 个相邻产品页`);
      for (const item of relatedProducts) {
        productInlinks.set(item.slug, (productInlinks.get(item.slug) ?? 0) + 1);
      }
    }
  }

  // 全部 6 个产品抵扣页都能从核心页与相邻产品页被发现
  assert.equal(coreLinkedProducts.size, AU_PRODUCT_PAGES.length);
  for (const [slug, count] of productInlinks.entries()) {
    assert.ok(count >= 2, `${slug} 相邻产品入链不足: ${count}`);
  }
});

test("双语 AU 专区目录组件直接链出全部 10 个同语言子页及全站工具目录", () => {
  for (const locale of LOCALES) {
    const hrefs = collectLinkHrefs(AUHubPageContent({ locale }));
    const expectedSubpages = AU_PAGE_SLUGS.map((slug) => auPagePath(locale, slug));
    const subpagePrefix = localizedPath(locale, "/au/");
    const actualSubpages = hrefs.filter((href) => href.startsWith(subpagePrefix) && href !== subpagePrefix);

    assert.deepEqual(actualSubpages, expectedSubpages, locale);
    assert.ok(hrefs.includes(localizedPath(locale, "/tools/")), `${locale} 缺少同语言 /tools/ 入口`);
    assert.ok(hrefs.includes(localizedPath(locale)), `${locale} 缺少同语言首页入口`);

    const wrongLocalePrefix = locale === "en" ? "/zh/" : "/au/";
    for (const href of hrefs) {
      assert.ok(href.endsWith("/"), `${locale} 链接缺少尾斜线: ${href}`);
      if (locale === "en") {
        assert.ok(!href.startsWith(wrongLocalePrefix), `英文目录不应出现中文链接: ${href}`);
      } else {
        assert.ok(href.startsWith("/zh/"), `中文目录不应出现英文链接: ${href}`);
      }
    }
  }
});

test("全部 20 个双语 AU 子页的相关工具区块均无自链、全同语言且含返回专区入口", () => {
  for (const locale of LOCALES) {
    const hubHref = localizedPath(locale, "/au/");
    for (const slug of AU_PAGE_SLUGS) {
      const selfHref = auPagePath(locale, slug);
      const hrefs = collectLinkHrefs(AURelatedLinks({ locale, currentSlug: slug }));
      const relatedHrefs = hrefs.filter((href) => href !== hubHref);

      assert.ok(hrefs.includes(hubHref), `${locale}:${slug} 缺少返回专区链接`);
      assert.equal(relatedHrefs.length, 6, `${locale}:${slug} 相关链接数应为 6`);
      assert.equal(new Set(relatedHrefs).size, 6, `${locale}:${slug} 相关链接不应重复`);
      assert.ok(!relatedHrefs.includes(selfHref), `${locale}:${slug} 存在自链`);

      for (const href of hrefs) {
        assert.ok(href.endsWith("/"), `${locale}:${slug} 链接缺少尾斜线: ${href}`);
        if (locale === "en") {
          assert.ok(href.startsWith("/au/"), `英文子页出现非英文 AU 链接: ${href}`);
        } else {
          assert.ok(href.startsWith("/zh/au/"), `中文子页出现非中文 AU 链接: ${href}`);
        }
      }
    }
  }
});
