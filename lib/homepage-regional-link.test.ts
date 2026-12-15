import assert from "node:assert/strict";
import test from "node:test";
import Link from "../components/common/AppLink";
import { Children, isValidElement } from "react";
import HomePageContent from "../components/pages/HomePageContent";

test("首页组件为两种语言各提供一个美国个人金融目录入口", () => {
  const cases = [
    { locale: "en", href: "/us/", label: "US Personal Finance Calculators" },
    { locale: "zh", href: "/zh/us/", label: "美国个人金融计算器" },
  ] as const;

  for (const { locale, href, label } of cases) {
    const children = Children.toArray(HomePageContent({ locale }).props.children);
    const links = children.filter((child) => isValidElement<{ href?: string }>(child)
      && (child.props.href === "/us/" || child.props.href === "/zh/us/"));
    assert.equal(links.length, 1, locale);
    const [link] = links;
    assert.ok(isValidElement<{ href: string; children: string }>(link));
    assert.equal(link.type, Link);
    assert.equal(link.props.href, href);
    assert.equal(link.props.children, label);
  }
});
