import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import SiteFrame from "@/components/layout/SiteFrame";
import CompoundGrowthCalculator from "@/components/us/CompoundGrowthCalculator";
import Four01kCalculator from "@/components/us/Four01kCalculator";
import EmergencyFundCalculator from "@/components/us/EmergencyFundCalculator";
import DebtAvalancheCalculator from "@/components/us/DebtAvalancheCalculator";
import MortgagePayoffCalculator from "@/components/us/MortgagePayoffCalculator";
import SavingsGoalCalculator from "@/components/us/SavingsGoalCalculator";
import FireCalculator from "@/components/us/FireCalculator";
import NetWorthCalculator from "@/components/us/NetWorthCalculator";
import { JsonLd, breadcrumbSchema, faqSchema, softwareAppSchema } from "@/components/seo/JsonLd";
import { DEFAULT_LOCALE, absoluteLocalizedUrl, localizedAlternates, localizedPath } from "@/lib/locale";

const US_PAGES: Record<string, { title: string; desc: string; type: "calculator" | "guide" }> = {
  "roth-ira-compound-growth": {
    title: "Roth IRA Compound Growth Calculator",
    desc: "Project how your Roth IRA can grow with compound interest. Enter your starting balance, annual contribution, years, and expected return.",
    type: "calculator",
  },
  "401k-retirement-estimator": {
    title: "401(k) Retirement Estimator",
    desc: "Estimate your 401(k) balance at retirement with employer match. Enter salary, contribution rate, match, years, and return.",
    type: "calculator",
  },
  "hsa-compound-growth": {
    title: "HSA Investment Growth Calculator",
    desc: "Project HSA investment growth with compound interest. Learn the triple tax advantage. You enter your own contribution and return.",
    type: "calculator",
  },
  "emergency-fund-calculator": {
    title: "Emergency Fund Calculator",
    desc: "Calculate your emergency fund target: monthly expenses times 3 to 12 months of coverage.",
    type: "calculator",
  },
  "debt-avalanche-calculator": {
    title: "Debt Avalanche Calculator",
    desc: "Pay off debts highest-interest first to minimize total interest. Add all debts and your monthly budget.",
    type: "calculator",
  },
  "mortgage-payoff-calculator": {
    title: "Mortgage Payoff Calculator",
    desc: "See how much interest you save by paying extra principal each month. Compare standard vs. accelerated payoff.",
    type: "calculator",
  },
  "savings-goal-calculator": {
    title: "Savings Goal Calculator",
    desc: "Find out how much to save each month to reach your goal. Enter target amount, timeframe, and expected return.",
    type: "calculator",
  },
  "net-worth-tracker": {
    title: "Net Worth Tracker Guide",
    desc: "Track your net worth: assets minus liabilities. A simple calculator plus guidance on what to include.",
    type: "guide",
  },
  "financial-independence-calculator": {
    title: "FIRE Number Calculator",
    desc: "Calculate your FIRE number: annual expenses times 25 (the 4% rule). See how much you need to retire early.",
    type: "calculator",
  },
  "us-financial-calculators-guide": {
    title: "US Financial Calculators Guide",
    desc: "An overview of free US personal finance calculators: retirement, debt, savings, and FIRE planning.",
    type: "guide",
  },
};

const US_SLUGS = Object.keys(US_PAGES);

export const dynamicParams = false;

export async function generateStaticParams() {
  return US_SLUGS.map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const page = US_PAGES[slug];
  if (!page) return {};
  return {
    title: `${page.title} | toolconv`,
    description: page.desc,
    alternates: {
      canonical: absoluteLocalizedUrl(DEFAULT_LOCALE, `/us/${slug}/`),
      languages: localizedAlternates(`/us/${slug}/`),
    },
  };
}

function CalculatorSection({ slug }: { slug: string }) {
  switch (slug) {
    case "roth-ira-compound-growth":
      return (
        <CompoundGrowthCalculator
          preset={{
            principalLabel: "Initial Balance",
            contributionLabel: "Annual Contribution",
            hint: "Check the current IRS contribution limit for the year. This tool does not enforce limits.",
            defaultPrincipal: 6000,
            defaultContribution: 7000,
            defaultYears: 30,
            defaultRate: 7,
          }}
        />
      );
    case "401k-retirement-estimator":
      return <Four01kCalculator />;
    case "hsa-compound-growth":
      return (
        <CompoundGrowthCalculator
          preset={{
            principalLabel: "Current HSA Balance",
            contributionLabel: "Annual Contribution",
            hint: "Check the current IRS HSA contribution limit for the year. This tool does not enforce limits.",
            defaultPrincipal: 2000,
            defaultContribution: 4150,
            defaultYears: 25,
            defaultRate: 7,
          }}
        />
      );
    case "emergency-fund-calculator":
      return <EmergencyFundCalculator />;
    case "debt-avalanche-calculator":
      return <DebtAvalancheCalculator />;
    case "mortgage-payoff-calculator":
      return <MortgagePayoffCalculator />;
    case "savings-goal-calculator":
      return <SavingsGoalCalculator />;
    case "financial-independence-calculator":
      return <FireCalculator />;
    case "net-worth-tracker":
      return <NetWorthCalculator />;
    default:
      return null;
  }
}

function GuideSection({ slug }: { slug: string }) {
  if (slug === "us-financial-calculators-guide") {
    return (
      <div className="mx-auto max-w-2xl rounded border border-slate-200 bg-white p-6 md:p-8">
        <h2 className="text-xl font-black text-slate-950">US Personal Finance Calculators Overview</h2>
        <p className="mt-3 text-sm leading-6 text-slate-700">
          toolconv offers a set of free US personal finance calculators covering retirement planning, debt payoff, savings goals, and financial independence. All calculators use stable math formulas (compound interest, amortization, PMT) and do not depend on year-specific tax figures.
        </p>
        <h3 className="mt-6 font-black text-slate-950">Retirement & Investing</h3>
        <ul className="mt-3 list-disc space-y-1.5 pl-5 text-sm leading-6 text-slate-700">
          <li>Roth IRA compound growth projection</li>
          <li>401(k) balance estimator with employer match</li>
          <li>HSA investment growth (triple tax advantage)</li>
        </ul>
        <h3 className="mt-6 font-black text-slate-950">Debt & Savings</h3>
        <ul className="mt-3 list-disc space-y-1.5 pl-5 text-sm leading-6 text-slate-700">
          <li>Debt avalanche payoff ordering</li>
          <li>Mortgage payoff interest savings</li>
          <li>Emergency fund target</li>
          <li>Savings goal monthly contribution</li>
        </ul>
      </div>
    );
  }
  if (slug === "net-worth-tracker") {
    return (
      <div className="mx-auto max-w-2xl rounded border border-slate-200 bg-white p-6 md:p-8">
        <h2 className="text-xl font-black text-slate-950">What Is Net Worth?</h2>
        <p className="mt-3 text-sm leading-6 text-slate-700">
          Net worth equals total assets minus total liabilities. It is the most direct measure of personal financial health. Assets include cash, investments, real estate, and vehicles; liabilities include mortgages, car loans, credit card balances, and student loans.
        </p>
        <h3 className="mt-6 font-black text-slate-950">How to Track</h3>
        <ul className="mt-3 list-disc space-y-1.5 pl-5 text-sm leading-6 text-slate-700">
          <li>Update your assets and liabilities list each quarter.</li>
          <li>Separate liquid assets (cash, stocks) from fixed assets (real estate).</li>
          <li>Focus on the trend rather than short-term fluctuations.</li>
          <li>If net worth is negative, prioritize paying off high-interest debt.</li>
        </ul>
      </div>
    );
  }
  return null;
}

export default async function USToolPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const page = US_PAGES[slug];

  if (!page) notFound();

  return (
    <SiteFrame locale={DEFAULT_LOCALE}>
      <div className="mx-auto max-w-4xl px-4 py-8">
        <JsonLd data={breadcrumbSchema([
          { name: "Home", url: absoluteLocalizedUrl(DEFAULT_LOCALE) },
          { name: "US Finance", url: absoluteLocalizedUrl(DEFAULT_LOCALE, "/us/") },
          { name: page.title, url: absoluteLocalizedUrl(DEFAULT_LOCALE, `/us/${slug}/`) },
        ])} />
        {page.type === "calculator" && (
          <JsonLd data={softwareAppSchema(page.title, page.desc, absoluteLocalizedUrl(DEFAULT_LOCALE, `/us/${slug}/`))} />
        )}
        {page.type === "guide" && (
          <JsonLd data={{
            "@context": "https://schema.org",
            "@type": "Article",
            headline: page.title,
            description: page.desc,
            url: absoluteLocalizedUrl(DEFAULT_LOCALE, `/us/${slug}/`),
          }} />
        )}
        <JsonLd data={faqSchema([
          { q: `Is the ${page.title} free to use?`, a: `Yes, the ${page.title} on toolconv is completely free and requires no sign-up.` },
          { q: "Is this financial advice?", a: "No. All results are educational estimates only and are not financial or tax advice. Consult a licensed financial advisor." },
          { q: "Are the formulas reliable?", a: "Calculations use standard finance formulas (compound interest, amortization, PMT) and are mathematically correct. Actual returns depend on market performance." },
        ])} />

        <nav className="mb-6 text-sm text-slate-500">
          <Link href={localizedPath(DEFAULT_LOCALE)} className="hover:text-teal-700">Home</Link>
          <span className="mx-2">/</span>
          <Link href={localizedPath(DEFAULT_LOCALE, "/us/")} className="hover:text-teal-700">US Finance</Link>
          <span className="mx-2">/</span>
          <span className="font-medium text-slate-700">{page.title}</span>
        </nav>

        <h1 className="text-3xl font-black tracking-tight text-slate-950">{page.title}</h1>
        <p className="mt-3 text-base leading-7 text-slate-600">{page.desc}</p>

        <div className="mt-6">
          {page.type === "calculator" ? <CalculatorSection slug={slug} /> : (
            <>
              {slug === "net-worth-tracker" && <NetWorthCalculator />}
              <div className="mt-6">
                <GuideSection slug={slug} />
              </div>
            </>
          )}
          {slug === "us-financial-calculators-guide" && <GuideSection slug={slug} />}
        </div>

        <div className="mt-8">
          <h2 className="mb-3 text-lg font-black text-slate-950">Related Tools</h2>
          <div className="flex flex-wrap gap-3">
            {US_SLUGS.filter((s) => s !== slug).slice(0, 5).map((s) => (
              <Link key={s} href={localizedPath(DEFAULT_LOCALE, `/us/${s}/`)} className="rounded border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-slate-700 hover:border-teal-300 hover:bg-teal-50 hover:text-teal-700">
                {US_PAGES[s].title}
              </Link>
            ))}
          </div>
        </div>

        <Link href={localizedPath(DEFAULT_LOCALE, "/us/")} className="mt-6 inline-block text-sm font-bold text-teal-700 hover:text-teal-800">
          &larr; Back to US Finance Tools
        </Link>

        <p className="mt-4 rounded border border-amber-200 bg-amber-50 p-4 text-sm leading-6 text-amber-900">
          ⚠️ Educational estimates only. Not financial or tax advice. For tax-related items, check the current IRS limits and consult a licensed financial advisor.
        </p>
      </div>
    </SiteFrame>
  );
}
