import assert from "node:assert/strict";
import test from "node:test";
import Link from "../components/common/AppLink";
import { Children, isValidElement, type ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import USHubPageContent from "../components/pages/USHubPageContent";
import USCalculatorSection from "../components/us/USCalculatorSection";
import USGuideContent from "../components/us/USGuideContent";
import USRelatedLinks from "../components/us/USRelatedLinks";
import {
  US_CALCULATOR_SLUGS,
  US_DEBT_SAVINGS_PAGES,
  US_NETWORTH_FIRE_PAGES,
  US_PAGE_ITEMS,
  US_PAGE_SLUGS,
  US_RETIREMENT_PAGES,
  getRelatedUsPages,
  getUsPage,
  usPagePath,
} from "../data/us-pages";
import { LOCALES, localizedPath } from "../lib/locale";
import {
  amortizationSchedule,
  compoundGrowth,
  debtAvalanche,
  fireNumber,
  netWorth,
  savingsGoalMonthlyContribution,
} from "../lib/us-finance";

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

// 中文工作区禁止残留的英文硬编码界面文案（允许保留 Roth IRA / 401(k) / HSA / FIRE / USD / IRS）
const FORBIDDEN_ZH_UI_PHRASES = [
  "Initial Balance",
  "Annual Contribution",
  "Current HSA Balance",
  "Expected Annual Return",
  "Projected Balance",
  "Estimated future value",
  "Total contributions",
  "Investment growth",
  "Year-by-year projection",
  "Annual Salary",
  "Your Contribution",
  "Employer Match Rate",
  "Employer Match Limit",
  "Years to Retirement",
  "Estimated 401(k) Balance",
  "You contribute/yr",
  "Employer match/yr",
  "Monthly Expenses",
  "Months of Coverage",
  "Emergency fund target",
  "Your Debts",
  "Add all debts",
  "+ Add debt",
  "Total Monthly Budget",
  "Avalanche Payoff Plan",
  "Sorted by interest rate",
  "Total interest paid",
  "Time to debt-free",
  "Credit Card",
  "Car Loan",
  "Student Loan",
  "Remove",
  "Loan Balance",
  "Interest Rate",
  "Loan Term",
  "Extra Monthly Principal",
  "Payoff Comparison",
  "Standard schedule",
  "Total interest:",
  "You save",
  "Savings Goal (USD)",
  "Timeframe (years)",
  "Annual Return (%)",
  "Monthly savings needed",
  "Total you deposit",
  "Interest earned",
  "Net Worth Calculator",
  "Total Assets",
  "Total Liabilities",
  "Annual Expenses in Retirement",
  "Withdrawal Multiplier",
  "Your FIRE number",
  "Safe annual withdrawal",
  "Monthly expenses equivalent",
];

test("US 页面清单与 sitemap 规范 slug 一一对应，分组完整且安全过滤非法键", () => {
  assert.deepEqual(
    US_PAGE_ITEMS.map((item) => item.slug),
    US_PAGE_SLUGS,
  );
  assert.equal(US_RETIREMENT_PAGES.length, 3);
  assert.equal(US_DEBT_SAVINGS_PAGES.length, 4);
  assert.equal(US_NETWORTH_FIRE_PAGES.length, 3);
  assert.equal(US_CALCULATOR_SLUGS.length, 9);
  assert.equal(getUsPage("constructor"), undefined);
  assert.equal(getUsPage("toString"), undefined);
  assert.equal(getUsPage("unknown-guide"), undefined);
});

test("US 子页相关链接每页 6 项、无自链、无重复，且全部 10 个子页均有充分入链", () => {
  const validSlugs = new Set(US_PAGE_SLUGS);
  const inlinks = new Map<string, number>(US_PAGE_SLUGS.map((slug) => [slug, 0]));

  for (const page of US_PAGE_ITEMS) {
    const related = getRelatedUsPages(page.slug);
    assert.equal(related.length, 6, page.slug);
    const slugs = related.map((item) => item.slug);
    assert.equal(new Set(slugs).size, 6, `${page.slug} 不应包含重复链接`);
    assert.ok(!slugs.includes(page.slug), `${page.slug} 不应包含自链`);
    for (const target of slugs) {
      assert.ok(validSlugs.has(target), `${page.slug} -> ${target}`);
      inlinks.set(target, (inlinks.get(target) ?? 0) + 1);
    }
  }

  for (const [slug, count] of inlinks.entries()) {
    assert.ok(count >= 4, `${slug} 入链数量不足: ${count}`);
  }
});

test("双语 US 专区目录直接链出全部 10 个同语言子页与 /tools/，方位指代准确", () => {
  for (const locale of LOCALES) {
    const tree = USHubPageContent({ locale });
    const hrefs = collectLinkHrefs(tree);
    const expectedSubpages = US_PAGE_SLUGS.map((slug) => usPagePath(locale, slug));
    const subpagePrefix = localizedPath(locale, "/us/");
    const actualSubpages = hrefs.filter((href) => href.startsWith(subpagePrefix) && href !== subpagePrefix);

    assert.deepEqual(actualSubpages, expectedSubpages, locale);
    assert.ok(hrefs.includes(localizedPath(locale, "/tools/")), `${locale} 缺少同语言 /tools/ 入口`);
    assert.ok(hrefs.includes(localizedPath(locale)), `${locale} 缺少同语言首页入口`);

    for (const href of hrefs) {
      assert.ok(href.endsWith("/"), `${locale} 链接缺少尾斜线: ${href}`);
      if (locale === "en") {
        assert.ok(!href.startsWith("/zh/"), `英文目录不应出现中文链接: ${href}`);
      } else {
        assert.ok(href.startsWith("/zh/"), `中文目录不应出现英文链接: ${href}`);
      }
    }

    const html = renderToStaticMarkup(tree);
    if (locale === "en") {
      assert.ok(html.includes("above"), "英文目录使用说明应使用与实际 DOM 一致的 above 指代");
      assert.ok(!/\bbelow\b/i.test(html), "英文目录不应出现与 DOM 顺序不符的 below");
    } else {
      assert.ok(html.includes("上方"), "中文目录使用说明应使用与实际 DOM 一致的「上方」指代");
      assert.ok(!html.includes("下方"), "中文目录不应出现与 DOM 顺序不符的「下方」");
    }
  }
});

test("全部 20 个双语 US 子页的相关工具区块均含 6 项无自链同语言互链及返回专区入口", () => {
  for (const locale of LOCALES) {
    const hubHref = localizedPath(locale, "/us/");
    for (const slug of US_PAGE_SLUGS) {
      const selfHref = usPagePath(locale, slug);
      const hrefs = collectLinkHrefs(USRelatedLinks({ locale, currentSlug: slug }));
      const relatedHrefs = hrefs.filter((href) => href !== hubHref);

      assert.ok(hrefs.includes(hubHref), `${locale}:${slug} 缺少返回专区链接`);
      assert.equal(relatedHrefs.length, 6, `${locale}:${slug} 相关链接数应为 6`);
      assert.equal(new Set(relatedHrefs).size, 6, `${locale}:${slug} 相关链接不应重复`);
      assert.ok(!relatedHrefs.includes(selfHref), `${locale}:${slug} 存在自链`);

      for (const href of hrefs) {
        assert.ok(href.endsWith("/"), `${locale}:${slug} 链接缺少尾斜线: ${href}`);
        if (locale === "en") {
          assert.ok(href.startsWith("/us/"), `英文子页出现非英文 US 链接: ${href}`);
        } else {
          assert.ok(href.startsWith("/zh/us/"), `中文子页出现非中文 US 链接: ${href}`);
        }
      }
    }
  }
});

test("双语总览指南仅渲染 1 次主标题，含完整三大板块并链出全部 9 个同语言计算器", () => {
  for (const locale of LOCALES) {
    const tree = USGuideContent({ slug: "us-financial-calculators-guide", locale });
    const html = renderToStaticMarkup(tree);
    const heading = locale === "zh" ? "美国个人金融计算器总览" : "US Personal Finance Calculators Overview";
    assert.equal(html.split(heading).length - 1, 1, `${locale} 总览主标题应仅渲染 1 次`);
    assert.ok(html.includes(locale === "zh" ? "净资产与 FIRE" : "Net Worth &amp; FIRE"), `${locale} 缺少 Net Worth & FIRE 小节`);

    const hrefs = collectLinkHrefs(tree);
    assert.equal(hrefs.length, 9, `${locale} 总览应链出全部 9 个计算器`);
    assert.deepEqual(
      [...hrefs].sort(),
      US_CALCULATOR_SLUGS.map((slug) => usPagePath(locale, slug)).sort(),
      `${locale} 总览计算器链接集合不完整`,
    );
  }
});

test("全部 9 个中文 US 计算器工作区无英文硬编码残留，且英中默认计算结果完全一致", () => {
  for (const slug of US_CALCULATOR_SLUGS) {
    const enHtml = renderToStaticMarkup(USCalculatorSection({ slug, locale: "en" }));
    const zhHtml = renderToStaticMarkup(USCalculatorSection({ slug, locale: "zh" }));

    assert.ok(enHtml.length > 200, `en:${slug} 工作区内容过短`);
    assert.ok(zhHtml.length > 200, `zh:${slug} 工作区内容过短`);

    for (const phrase of FORBIDDEN_ZH_UI_PHRASES) {
      assert.ok(!zhHtml.includes(phrase), `zh:${slug} 包含未汉化英文界面文案: ${phrase}`);
    }

    // 校验英中默认输出的美元计算金额完全一致，确保未改动任何数学公式
    const enAmounts = enHtml.match(/\$[\d,]+\.\d{2}/g) ?? [];
    const zhAmounts = zhHtml.match(/\$[\d,]+\.\d{2}/g) ?? [];
    assert.ok(enAmounts.length > 0, `en:${slug} 应输出默认美元计算结果`);
    assert.deepEqual(zhAmounts, enAmounts, `${slug} 中英文计算结果不一致`);
  }
});

test("US 金融计算核心数学公式保持不变", () => {
  assert.ok(Math.abs(compoundGrowth(6000, 7000, 30, 0.07) - 706899.03) < 0.01);
  assert.ok(Math.abs(savingsGoalMonthlyContribution(20000, 0.04 / 12, 36) - 523.81) < 0.01);
  assert.equal(fireNumber(40000, 25), 1_000_000);
  assert.equal(netWorth([250000], [120000]), 130000);

  const base = amortizationSchedule(250000, 0.065, 360, 0);
  const accelerated = amortizationSchedule(250000, 0.065, 360, 200);
  assert.ok(base.totalInterest > accelerated.totalInterest);
  assert.ok(base.payoffMonths > accelerated.payoffMonths);

  const avalanche = debtAvalanche(
    [
      { id: "1", name: "Card", balance: 5000, rate: 0.22, minPayment: 150 },
      { id: "2", name: "Auto", balance: 12000, rate: 0.06, minPayment: 280 },
    ],
    800,
  );
  assert.equal(avalanche.order[0].id, "1");
  assert.ok(avalanche.payoffMonths > 0 && avalanche.totalInterest > 0);
});
