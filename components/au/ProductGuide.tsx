import { JsonLd } from "@/components/seo/JsonLd";
import Disclaimer from "@/components/au/Disclaimer";
import MiniCalculator from "@/components/au/MiniCalculator";

type FAQItem = { question: string; answer: string };
type GuideSection = { heading: string; content: string[] };
type RelatedGuide = { title: string; href: string };

type ProductGuideProps = {
  slug: string;
  title: string;
  h1: string;
  quickAnswer: string;
  keyRules: string[];
  defaultPrice: number;
  guideSections: GuideSection[];
  faqItems: FAQItem[];
  relatedGuides: RelatedGuide[];
};

export default function ProductGuide({
  slug, title, h1, quickAnswer, keyRules, defaultPrice,
  guideSections, faqItems, relatedGuides
}: ProductGuideProps) {
  const breadcrumbSchema = {
    "@context": "https://schema.org", "@type": "BreadcrumbList",
    "itemListElement": [
      { "@type": "ListItem", "position": 1, "name": "Home", "item": "https://toolconv.com" },
      { "@type": "ListItem", "position": 2, "name": "AU Tax Tools", "item": "https://toolconv.com/au/" },
      { "@type": "ListItem", "position": 3, "name": title, "item": `https://toolconv.com/au/${slug}/` }
    ]
  };

  const faqSchema = {
    "@context": "https://schema.org", "@type": "FAQPage",
    "mainEntity": faqItems.map(item => ({
      "@type": "Question", "name": item.question,
      "acceptedAnswer": { "@type": "Answer", "text": item.answer }
    }))
  };

  return (
    <>
      <JsonLd data={breadcrumbSchema} />
      <JsonLd data={faqSchema} />

      <div className="max-w-3xl mx-auto px-6 py-12">
        <nav className="text-sm text-gray-400 mb-4">
          <a href="/" className="hover:text-brand-600">Home</a>
          <span className="mx-2">/</span>
          <a href="/au/" className="hover:text-brand-600">AU Tax Tools</a>
          <span className="mx-2">/</span>
          <span className="text-gray-600 dark:text-gray-300">{title}</span>
        </nav>

        <h1 className="text-3xl font-extrabold tracking-tight mb-4">{h1}</h1>

        {/* Quick Answer */}
        <div className="rounded-xl bg-brand-50 dark:bg-brand-900/20 border border-brand-100 dark:border-brand-900 p-5 mb-6">
          <h2 className="font-bold text-brand-700 dark:text-brand-300 mb-1">Quick Answer</h2>
          <p className="text-gray-700 dark:text-gray-300 leading-7">{quickAnswer}</p>
        </div>

        {/* Key Rules */}
        <div className="rounded-xl border border-gray-100 dark:border-gray-800 p-5 mb-6">
          <h2 className="font-bold mb-3">Key Rules</h2>
          <ul className="space-y-2">
            {keyRules.map((rule, i) => (
              <li key={i} className="flex gap-2 text-sm text-gray-600 dark:text-gray-400">
                <span className="text-brand-600 shrink-0">•</span>
                <span>{rule}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Mini Calculator */}
        <MiniCalculator defaultPrice={defaultPrice} />

        {/* Detailed Guide */}
        {guideSections.map((section, i) => (
          <div key={i} className="mt-8">
            <h2 className="text-xl font-bold mb-3">{section.heading}</h2>
            {section.content.map((p, j) => (
              <p key={j} className="text-sm text-gray-600 dark:text-gray-400 leading-7 mb-3">{p}</p>
            ))}
          </div>
        ))}

        {/* FAQ */}
        <div className="mt-10">
          <h2 className="text-xl font-bold mb-4">Frequently Asked Questions</h2>
          <div className="space-y-3">
            {faqItems.map((item, i) => (
              <details key={i} className="group rounded-lg bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 p-5">
                <summary className="cursor-pointer font-semibold">{item.question}</summary>
                <p className="text-sm text-gray-500 dark:text-gray-400 leading-7 mt-3">{item.answer}</p>
              </details>
            ))}
          </div>
        </div>

        {/* Related Guides */}
        {relatedGuides.length > 0 && (
          <div className="mt-10">
            <h2 className="text-xl font-bold mb-4">Related Guides</h2>
            <div className="grid sm:grid-cols-2 gap-3">
              {relatedGuides.map(guide => (
                <a key={guide.href} href={guide.href} className="card-hover block p-4 rounded-xl border border-gray-100 dark:border-gray-800 no-underline text-sm font-medium text-gray-700 dark:text-gray-300">
                  {guide.title} →
                </a>
              ))}
            </div>
          </div>
        )}

        <Disclaimer />

        <div className="mt-8 flex flex-wrap gap-3">
          <a href="/au/eofy-tax-savings-calculator/" className="text-sm text-brand-600 hover:underline">← EOFY Tax Savings Calculator</a>
          <a href="/au/eofy-work-purchase-guide/" className="text-sm text-brand-600 hover:underline">EOFY Work Purchase Guide →</a>
        </div>
      </div>
    </>
  );
}
