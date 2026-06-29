import type { Metadata } from "next";
import Link from "next/link";
import type { Locale } from "@/lib/locale";
import { LOCALES, DEFAULT_LOCALE } from "@/lib/locale";
import { ALL_TOOLS, getToolBySlug, getToolUrl, getRelatedTools } from "@/data/tools-registry";
import { getCategoryByKey } from "@/data/categories";
import { isFeaturedTool } from "@/data/featured-tools";
import ToolCard from "@/components/tools/ToolCard";
import { JsonLd, faqSchema, breadcrumbSchema } from "@/components/seo/JsonLd";

export async function generateStaticParams() {
  return ALL_TOOLS.flatMap((tool) =>
    LOCALES.map((locale) => ({ locale, slug: tool.slug }))
  );
}

export async function generateMetadata({ params }: { params: Promise<{ locale: string; slug: string }> }): Promise<Metadata> {
  const { locale: rawLocale, slug } = await params;
  const locale: Locale = LOCALES.includes(rawLocale as Locale) ? (rawLocale as Locale) : DEFAULT_LOCALE;
  const tool = getToolBySlug(slug);
  if (!tool) return {};
  return {
    title: `${tool.title[locale]} | toolconv`,
    description: tool.description[locale],
    alternates: {
      canonical: `https://toolconv.com/${locale}/tools/${slug}/`,
      languages: Object.fromEntries([
        ...LOCALES.map((l) => [l, `https://toolconv.com/${l}/tools/${slug}/`]),
        ["x-default", `https://toolconv.com/en/tools/${slug}/`],
      ]),
    },
  };
}

export default async function ToolPage({ params }: { params: Promise<{ locale: string; slug: string }> }) {
  const { locale: rawLocale, slug } = await params;
  const locale: Locale = LOCALES.includes(rawLocale as Locale) ? (rawLocale as Locale) : DEFAULT_LOCALE;
  const isZh = locale === "zh";
  const tool = getToolBySlug(slug);
  if (!tool) return <div className="p-8 text-center text-gray-400">Tool not found</div>;

  const category = getCategoryByKey(tool.category);
  const related = getRelatedTools(tool, 6);
  const toolUrl = getToolUrl(tool, locale);
  const featured = isFeaturedTool(tool.slug);

  return (
    <div className="mx-auto max-w-4xl px-4 py-8">
      <JsonLd data={faqSchema([
        { q: isZh ? `${tool.title.zh}免费吗？` : `Is ${tool.title.en} free?`, a: isZh ? "是的，toolconv 所有工具完全免费。" : "Yes, all toolconv tools are completely free." },
        { q: isZh ? "我的数据安全吗？" : "Is my data safe?", a: isZh ? "所有处理在浏览器端完成，文件不上传。" : "All processing happens in your browser — files are never uploaded." },
      ])} />
      <JsonLd data={breadcrumbSchema([
        { name: "Home", url: `https://toolconv.com/${locale}/` },
        ...(category ? [{ name: category.name[locale], url: `https://toolconv.com/${locale}/categories/${category.key}/` }] : []),
        { name: tool.title[locale], url: `https://toolconv.com/${locale}/tools/${tool.slug}/` },
      ])} />
      {/* Breadcrumb */}
      <nav className="mb-6 text-sm text-gray-500">
        <Link href={`/${locale}/`} className="hover:text-teal-400">{isZh ? "首页" : "Home"}</Link>
        <span className="mx-2">›</span>
        {category && (
          <>
            <Link href={`/${locale}/categories/${category.key}/`} className="hover:text-teal-400">{category.name[locale]}</Link>
            <span className="mx-2">›</span>
          </>
        )}
        <span className="text-gray-300">{tool.title[locale]}</span>
      </nav>

      {/* Header */}
      <div className="mb-8">
        <div className="mb-3 text-4xl">{tool.icon}</div>
        <h1 className="mb-2 text-3xl font-extrabold text-gray-100">{tool.title[locale]}</h1>
        <p className="text-lg text-gray-400">{tool.description[locale]}</p>
        <a
          href={toolUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-4 inline-flex items-center gap-2 rounded-lg bg-teal-600 px-6 py-3 text-base font-semibold text-white hover:bg-teal-500"
        >
          {isZh ? "使用工具 →" : "Use Tool →"}
        </a>
      </div>

      {/* Features (for featured tools) */}
      {featured && (
        <div className="mb-8 rounded-lg border border-gray-800 bg-gray-900 p-6">
          <h2 className="mb-3 text-lg font-bold text-gray-100">{isZh ? "功能特性" : "Features"}</h2>
          <ul className="space-y-2 text-sm text-gray-300">
            <li>✅ {isZh ? "浏览器端处理，数据不上传" : "Browser-side processing — no uploads"}</li>
            <li>✅ {isZh ? "实时预览和调整" : "Real-time preview and adjustment"}</li>
            <li>✅ {isZh ? "支持批量处理" : "Batch processing supported"}</li>
            <li>✅ {isZh ? "完全免费，无需注册" : "100% free, no sign-up required"}</li>
          </ul>
        </div>
      )}

      {/* How to Use (for featured tools) */}
      {featured && (
        <div className="mb-8 rounded-lg border border-gray-800 bg-gray-900 p-6">
          <h2 className="mb-3 text-lg font-bold text-gray-100">{isZh ? "如何使用" : "How to Use"}</h2>
          <ol className="space-y-3 text-sm text-gray-300">
            <li><span className="mr-2 inline-flex h-6 w-6 items-center justify-center rounded-full bg-teal-600 text-xs font-bold text-white">1</span> {isZh ? "点击上方「使用工具」按钮" : "Click the Use Tool button above"}</li>
            <li><span className="mr-2 inline-flex h-6 w-6 items-center justify-center rounded-full bg-teal-600 text-xs font-bold text-white">2</span> {isZh ? "上传或拖放文件到工具页面" : "Upload or drag & drop your file"}</li>
            <li><span className="mr-2 inline-flex h-6 w-6 items-center justify-center rounded-full bg-teal-600 text-xs font-bold text-white">3</span> {isZh ? "调整设置并预览结果" : "Adjust settings and preview the result"}</li>
            <li><span className="mr-2 inline-flex h-6 w-6 items-center justify-center rounded-full bg-teal-600 text-xs font-bold text-white">4</span> {isZh ? "下载处理后的文件" : "Download the processed file"}</li>
          </ol>
        </div>
      )}

      {/* FAQ */}
      <div className="mb-8 rounded-lg border border-gray-800 bg-gray-900 p-6">
        <h2 className="mb-3 text-lg font-bold text-gray-100">{isZh ? "常见问题" : "FAQ"}</h2>
        <div className="space-y-4 text-sm">
          <div>
            <p className="font-medium text-gray-200">{isZh ? "这个工具免费吗？" : "Is this tool free?"}</p>
            <p className="text-gray-400">{isZh ? "是的，toolconv 所有工具完全免费使用。" : "Yes, all toolconv tools are completely free to use."}</p>
          </div>
          <div>
            <p className="font-medium text-gray-200">{isZh ? "我的数据安全吗？" : "Is my data safe?"}</p>
            <p className="text-gray-400">{isZh ? "所有处理都在浏览器端完成，你的文件不会上传到任何服务器。" : "All processing happens in your browser — your files are never uploaded to any server."}</p>
          </div>
          {featured && (
            <div>
              <p className="font-medium text-gray-200">{isZh ? "需要注册账号吗？" : "Do I need to create an account?"}</p>
              <p className="text-gray-400">{isZh ? "不需要，所有工具即开即用。" : "No, all tools work instantly without any account."}</p>
            </div>
          )}
        </div>
      </div>

      {/* Related Tools */}
      {related.length > 0 && (
        <div className="mb-8">
          <h2 className="mb-4 text-lg font-bold text-gray-100">{isZh ? "相关工具" : "Related Tools"}</h2>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 md:grid-cols-3">
            {related.map((t) => (
              <ToolCard key={t.slug} tool={t} locale={locale} />
            ))}
          </div>
        </div>
      )}

      {/* Back to category */}
      {category && (
        <Link href={`/${locale}/categories/${category.key}/`} className="text-sm text-teal-400 hover:underline">
          ← {isZh ? `查看所有${category.name[locale]}` : `See all ${category.name[locale]}`}
        </Link>
      )}
    </div>
  );
}
