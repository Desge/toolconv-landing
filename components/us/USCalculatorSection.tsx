import type { Locale } from "@/lib/locale";
import CompoundGrowthCalculator from "./CompoundGrowthCalculator";
import Four01kCalculator from "./Four01kCalculator";
import EmergencyFundCalculator from "./EmergencyFundCalculator";
import DebtAvalancheCalculator from "./DebtAvalancheCalculator";
import MortgagePayoffCalculator from "./MortgagePayoffCalculator";
import SavingsGoalCalculator from "./SavingsGoalCalculator";
import FireCalculator from "./FireCalculator";
import NetWorthCalculator from "./NetWorthCalculator";

// 按 slug 与语言分发 9 个美国金融计算器工作区（英文文案与预设数值保持原样，中文完整本地化）
export default function USCalculatorSection({ slug, locale }: { slug: string; locale: Locale }) {
  const isZh = locale === "zh";

  switch (slug) {
    case "roth-ira-compound-growth":
      return (
        <CompoundGrowthCalculator
          locale={locale}
          preset={
            isZh
              ? {
                  principalLabel: "初始本金",
                  contributionLabel: "每年供款",
                  hint: "请自行查阅当年 IRS 官方供款限额。本工具不自动校验限额。",
                  defaultPrincipal: 6000,
                  defaultContribution: 7000,
                  defaultYears: 30,
                  defaultRate: 7,
                }
              : {
                  principalLabel: "Initial Balance",
                  contributionLabel: "Annual Contribution",
                  hint: "Check the current IRS contribution limit for the year. This tool does not enforce limits.",
                  defaultPrincipal: 6000,
                  defaultContribution: 7000,
                  defaultYears: 30,
                  defaultRate: 7,
                }
          }
        />
      );
    case "401k-retirement-estimator":
      return <Four01kCalculator locale={locale} />;
    case "hsa-compound-growth":
      return (
        <CompoundGrowthCalculator
          locale={locale}
          preset={
            isZh
              ? {
                  principalLabel: "当前 HSA 余额",
                  contributionLabel: "每年供款",
                  hint: "请自行查阅当年 IRS 官方 HSA 供款限额。本工具不自动校验限额。",
                  defaultPrincipal: 2000,
                  defaultContribution: 4150,
                  defaultYears: 25,
                  defaultRate: 7,
                }
              : {
                  principalLabel: "Current HSA Balance",
                  contributionLabel: "Annual Contribution",
                  hint: "Check the current IRS HSA contribution limit for the year. This tool does not enforce limits.",
                  defaultPrincipal: 2000,
                  defaultContribution: 4150,
                  defaultYears: 25,
                  defaultRate: 7,
                }
          }
        />
      );
    case "emergency-fund-calculator":
      return <EmergencyFundCalculator locale={locale} />;
    case "debt-avalanche-calculator":
      return <DebtAvalancheCalculator locale={locale} />;
    case "mortgage-payoff-calculator":
      return <MortgagePayoffCalculator locale={locale} />;
    case "savings-goal-calculator":
      return <SavingsGoalCalculator locale={locale} />;
    case "financial-independence-calculator":
      return <FireCalculator locale={locale} />;
    case "net-worth-tracker":
      return <NetWorthCalculator locale={locale} />;
    default:
      return null;
  }
}
