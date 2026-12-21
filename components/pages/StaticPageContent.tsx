import Link from "@/components/common/AppLink";
import type { Locale } from "@/lib/locale";
import { absoluteLocalizedUrl, localizedPath } from "@/lib/locale";
import { JsonLd, aboutPageSchema, breadcrumbSchema, contactPageSchema, organizationSchema, webPageSchema } from "@/components/seo/JsonLd";
import { clampMetaDescription } from "@/lib/meta-description";

type StaticPageKey = "about" | "privacy" | "terms" | "contact";

type Section = {
  heading: { en: string; zh: string };
  body: { en: string; zh: string };
  link?: { href: string; label: { en: string; zh: string } };
};

type PageCopy = {
  title: { en: string; zh: string };
  intro: { en: string; zh: string };
  sections?: Section[];
};

const PAGE_COPY: Record<StaticPageKey, PageCopy> = {
  about: {
    title: { en: "About toolconv", zh: "关于 toolconv" },
    intro: {
      en: "toolconv provides free tools for jobs like putting PDF pages in order, preparing an image for a form, and turning a spreadsheet export into structured data. You can open a tool and start working without creating an account.",
      zh: "toolconv 提供免费工具，可用于整理 PDF 页序、为表单准备图片，或把电子表格导出的文件转换成结构化数据。打开工具即可开始，无需注册。",
    },
    sections: [
      {
        heading: { en: "Where your input is processed", zh: "输入数据在哪里处理" },
        body: {
          en: "When you select a PDF, image, or media file, your browser reads it from your device and prepares the download locally. Text formatters and calculators also process inputs in your browser. Public website diagnostics, such as the HTTP headers and DNS checkers, send the address or domain you enter to a remote service to perform the lookup.",
          zh: "选择 PDF、图片或音视频文件后，浏览器会从你的设备读取文件并在本地生成下载结果。文本格式化和计算工具也在浏览器内处理输入。检查 HTTP 响应头、DNS 记录等公开网站信息时，工具会把你填写的网址或域名发送给远程服务进行查询。",
        },
        link: { href: "/privacy/", label: { en: "Read the privacy policy", zh: "查看隐私政策" } },
      },
      {
        heading: { en: "What to check before using a result", zh: "使用结果前应检查什么" },
        body: {
          en: "Keep your original when converting a file. For example, PDF to Word extracts selectable text and creates an editable document. Tables, images, and the original layout do not carry over. For calculators, check the input units and the assumptions shown on the page before you use the result elsewhere.",
          zh: "转换文件时请保留原件。例如，PDF 转 Word 会提取可选中的文字，生成可编辑文档。原有表格、图片和版式不会保留。使用计算器时，请先核对输入单位和页面上的计算假设，再引用结果。",
        },
        link: { href: "/convert/pdf-to-word/", label: { en: "See the PDF to Word guide", zh: "查看 PDF 转 Word 指南" } },
      },
      {
        heading: { en: "Help us reproduce a problem", zh: "帮助我们复现问题" },
        body: {
          en: "If a tool gives an unexpected result, share the page link, your browser, and the settings you used. A small sample with invented data helps us check the issue without seeing your original files.",
          zh: "如果工具结果与预期不符，请提供页面链接、浏览器和使用的设置。用虚构数据制作一份小样例，就能帮助我们排查问题，同时避免公开原始文件。",
        },
        link: { href: "/contact/", label: { en: "Report a problem", zh: "反馈问题" } },
      },
    ],
  },
  privacy: {
    title: { en: "Privacy Policy", zh: "隐私政策" },
    intro: {
      en: "This policy explains what toolconv collects, how tools process your input, and the limited third-party services involved. It is general guidance and not legal advice.",
      zh: "本政策说明 toolconv 收集的信息、工具如何处理你的输入，以及涉及的有限第三方服务。本内容为一般性说明，不构成法律意见。",
    },
    sections: [
      {
        heading: { en: "Local processing by default", zh: "默认本地处理" },
        body: {
          en: "Most tools — PDF, image, audio, video, data, QR, unit, and calculator tools — run entirely in your browser using WebAssembly and browser APIs. The files you upload for these tools are not transmitted to our servers.",
          zh: "大多数工具（PDF、图片、音频、视频、数据、二维码、单位和计算器工具）完全在浏览器内通过 WebAssembly 和浏览器 API 运行，你为这些工具上传的文件不会被传输到我们的服务器。",
        },
      },
      {
        heading: { en: "Tools that make remote requests", zh: "发起远程请求的工具" },
        body: {
          en: "A small number of web/SEO diagnostic tools inspect public URLs you enter (for example robots.txt, sitemaps, redirects, headers, TLS, and DNS). These tools send the target URL to our server or a third-party API to fetch public data. They never access private networks, authenticated pages, or your local files.",
          zh: "少量网页/SEO 诊断工具会检查你输入的公开 URL（例如 robots.txt、sitemap、重定向、HTTP 头、TLS 和 DNS）。这些工具会将目标 URL 发送到我们的服务器或第三方 API 以获取公开数据，但绝不会访问私有网络、需认证的页面或你的本地文件。",
        },
      },
      {
        heading: { en: "Information we do not collect", zh: "我们不收集的信息" },
        body: {
          en: "We do not require accounts and do not collect names, email addresses, or the contents of files processed by browser-side tools. Tool inputs and outputs for local tools never leave your device.",
          zh: "我们不需要账户，也不收集姓名、电子邮件地址或浏览器端工具处理的文件内容。本地工具的输入和输出绝不会离开你的设备。",
        },
      },
      {
        heading: { en: "Cookies and local storage", zh: "Cookie 与本地存储" },
        body: {
          en: "The interface language follows the URL path: English at the root and Simplified Chinese under /zh/. toolconv does not write a language or theme cookie and does not store theme or language preferences in browser local storage. No tracking or advertising cookies are set by toolconv.",
          zh: "界面语言由 URL 路径决定：英文位于根路径，简体中文位于 /zh/ 下。toolconv 不写入语言或主题 Cookie，也不使用浏览器本地存储保存主题或语言偏好，且不设置任何跟踪或广告 Cookie。",
        },
      },
      {
        heading: { en: "Performance and error diagnostics", zh: "性能与错误诊断" },
        body: {
          en: "To keep the site reliable, the browser may send sampled page performance metrics (Web Vitals) and client-side error details such as the page path, language, tool slug, error message, and stack trace to our own /api/monitoring/ endpoint. These diagnostics are used only for reliability monitoring and do not include the contents of files processed locally. Our hosting provider also processes standard request logs such as IP address, user agent, and referrer.",
          zh: "为保障站点稳定，浏览器可能向本站自己的 /api/monitoring/ 接口上报抽样的页面性能指标（Web Vitals）以及客户端错误信息（如页面路径、语言、工具标识、错误消息和堆栈）。这些诊断信息仅用于可靠性监控，不包含本地处理的文件内容。托管服务商也会处理 IP 地址、浏览器标识和来源页面等常规访问日志。",
        },
      },
      {
        heading: { en: "Third-party services", zh: "第三方服务" },
        body: {
          en: "Some tools load open-source libraries and data files required at runtime. FFmpeg compiled to WebAssembly is served from this site, while OCR language and engine files are fetched from public CDNs such as jsDelivr. These libraries run locally in your browser, and the files you process are not sent to those CDNs. We do not sell or share data with advertising networks.",
          zh: "部分工具会加载运行时所需的开源库与数据文件。编译为 WebAssembly 的 FFmpeg 由本站提供，OCR 的语言包与引擎文件则从 jsDelivr 等公共 CDN 获取。这些库在浏览器本地运行，你处理的文件不会发送给这些 CDN。我们不会向广告网络出售或分享数据。",
        },
      },
      {
        heading: { en: "Children's privacy", zh: "儿童隐私" },
        body: {
          en: "toolconv is a general-purpose utilities site and is not directed at children. We do not knowingly collect personal information from children.",
          zh: "toolconv 是通用工具站点，不面向儿童。我们不会有意收集儿童的个人信息。",
        },
      },
      {
        heading: { en: "Changes to this policy", zh: "政策变更" },
        body: {
          en: "We may update this policy as tools evolve. Material changes will be reflected on this page with an updated date.",
          zh: "随着工具演进，我们可能更新本政策。重大变更会在此页面反映并更新日期。",
        },
      },
      {
        heading: { en: "Contact", zh: "联系我们" },
        body: {
          en: "Questions about privacy can be sent through the contact page.",
          zh: "关于隐私的问题可通过联系页面提交。",
        },
      },
    ],
  },
  terms: {
    title: { en: "Terms of Service", zh: "服务条款" },
    intro: {
      en: "These terms govern your use of toolconv. By using the site you agree to them. The terms are general guidance and not legal advice.",
      zh: "本条款规范你对 toolconv 的使用。使用本站即表示你同意这些条款。本内容为一般性说明，不构成法律意见。",
    },
    sections: [
      {
        heading: { en: "Acceptance of terms", zh: "条款接受" },
        body: {
          en: "By accessing or using toolconv you agree to these terms. If you do not agree, do not use the site.",
          zh: "访问或使用 toolconv 即表示你同意本条款。如不同意，请勿使用本站。",
        },
      },
      {
        heading: { en: "Tools provided 'as is'", zh: "工具按现状提供" },
        body: {
          en: "All tools are provided 'as is' and 'as available' without warranties of any kind. We do not guarantee that outputs are accurate, complete, or fit for a particular purpose. Always verify important results before relying on them.",
          zh: "所有工具按“现状”和“可用”状态提供，不附带任何形式的保证。我们不保证输出准确、完整或适用于特定目的。在依赖重要结果前请始终自行核验。",
        },
      },
      {
        heading: { en: "Responsible use", zh: "负责任地使用" },
        body: {
          en: "You agree to use the tools lawfully and to only test URLs, files, and content you own or are authorized to access. You must not use the site to infringe rights, harm systems, or violate applicable laws.",
          zh: "你同意合法使用工具，仅测试你拥有或被授权访问的 URL、文件和内容。不得利用本站侵犯权利、危害系统或违反适用法律。",
        },
      },
      {
        heading: { en: "Tax and financial tools", zh: "税务与金融工具" },
        body: {
          en: "Australian tax calculators and any finance calculators provide educational estimates only and are not tax, financial, or professional advice. Tax rules change and your actual position depends on your circumstances. Consult the ATO or a registered adviser before acting.",
          zh: "澳洲税务计算器及任何金融计算器仅提供教育性估算，不构成税务、金融或专业建议。税务规则会变化，实际结果取决于个人情况。采取行动前请咨询 ATO 或注册顾问。",
        },
      },
      {
        heading: { en: "Intellectual property", zh: "知识产权" },
        body: {
          en: "You retain rights to the files and content you process. The toolconv site name, branding, and original code are owned by toolconv. Open-source libraries retain their respective licenses.",
          zh: "你保留所处理文件和内容的权利。toolconv 站点名称、品牌和原创代码归 toolconv 所有，开源库保留各自许可证。",
        },
      },
      {
        heading: { en: "Limitation of liability", zh: "责任限制" },
        body: {
          en: "To the maximum extent permitted by law, toolconv is not liable for any direct, indirect, incidental, or consequential damages arising from use of, or inability to use, the site or its tools.",
          zh: "在法律允许的最大范围内，toolconv 对因使用或无法使用本站或其工具而造成的任何直接、间接、附带或后果性损害不承担责任。",
        },
      },
      {
        heading: { en: "Changes to terms", zh: "条款变更" },
        body: {
          en: "We may update these terms over time. Continued use after changes constitutes acceptance of the updated terms.",
          zh: "我们可能不时更新本条款。变更后继续使用即表示接受更新后的条款。",
        },
      },
      {
        heading: { en: "Contact", zh: "联系我们" },
        body: {
          en: "Questions about these terms can be sent through the contact page.",
          zh: "关于本条款的问题可通过联系页面提交。",
        },
      },
    ],
  },
  contact: {
    title: { en: "Contact Us", zh: "联系我们" },
    intro: {
      en: "Use the toolconv issue tracker on GitHub for reproducible problems and tool suggestions.",
      zh: "你可以通过 toolconv 的 GitHub 问题追踪页面报告可复现的问题或提出工具建议。",
    },
    sections: [
      {
        heading: { en: "Feedback and bug reports", zh: "反馈与 bug 报告" },
        body: {
          en: "Include the page link, browser, steps, and the result you expected. GitHub issues are public. Use a small example with invented data and leave out private files, addresses, and credentials.",
          zh: "请附上页面链接、浏览器、操作步骤和预期结果。GitHub 问题是公开的，请使用虚构数据制作小样例，避免附上私密文件、地址和凭据。",
        },
        link: {
          href: "https://github.com/Desge/toolconv-landing/issues",
          label: { en: "Open the issue tracker on GitHub", zh: "打开 GitHub 问题追踪页面" },
        },
      },
      {
        heading: { en: "Tool suggestions", zh: "工具建议" },
        body: {
          en: "We prioritize utilities that run locally in the browser and solve common file, data, media, calculation, or conversion tasks. Suggestions aligned with that focus are especially welcome.",
          zh: "我们优先开发能在浏览器本地运行、解决常见文件、数据、媒体、计算或换算任务的工具。符合这一方向的建议尤其欢迎。",
        },
      },
    ],
  },
};

export function getStaticPageTitle(page: StaticPageKey, locale: Locale) {
  return PAGE_COPY[page].title[locale];
}

export function getStaticPageDescription(page: StaticPageKey, locale: Locale) {
  return clampMetaDescription(PAGE_COPY[page].intro[locale]);
}

export default function StaticPageContent({ page, locale }: { page: StaticPageKey; locale: Locale }) {
  const copy = PAGE_COPY[page];
  const isZh = locale === "zh";
  const pageUrl = absoluteLocalizedUrl(locale, `/${page}/`);
  const breadcrumb = breadcrumbSchema([
    { name: isZh ? "首页" : "Home", url: absoluteLocalizedUrl(locale) },
    { name: copy.title[locale], url: pageUrl },
  ]);

  return (
    <div className="mx-auto max-w-4xl px-4 py-8">
      {page === "about" && (
        <>
          <JsonLd data={breadcrumb} />
          <JsonLd data={aboutPageSchema(copy.title[locale], copy.intro[locale], pageUrl)} />
          <JsonLd data={organizationSchema(locale)} />
        </>
      )}
      {page === "contact" && (
        <>
          <JsonLd data={breadcrumb} />
          <JsonLd data={contactPageSchema(copy.title[locale], copy.intro[locale], pageUrl)} />
          <JsonLd data={organizationSchema(locale)} />
        </>
      )}
      {(page === "privacy" || page === "terms") && (
        <>
          <JsonLd data={breadcrumb} />
          <JsonLd data={webPageSchema(copy.title[locale], copy.intro[locale], pageUrl)} />
        </>
      )}
      <nav className="mb-6 text-sm text-slate-500">
        <Link href={localizedPath(locale)} className="hover:text-teal-700">{isZh ? "首页" : "Home"}</Link>
        <span className="mx-2">/</span>
        <span className="font-medium text-slate-700">{copy.title[locale]}</span>
      </nav>
      <section className="rounded border border-slate-200 bg-white p-6 md:p-8">
        <h1 className="text-3xl font-black tracking-tight text-slate-950">{copy.title[locale]}</h1>
        <p className="mt-4 text-base leading-7 text-slate-600">{copy.intro[locale]}</p>
        {copy.sections && copy.sections.length > 0 && (
          <div className="mt-8 space-y-8">
            {copy.sections.map((section) => (
              <div key={section.heading[locale]}>
                <h2 className="text-lg font-black text-slate-950">{section.heading[locale]}</h2>
                <p className="mt-2 text-base leading-7 text-slate-600">{section.body[locale]}</p>
                {section.link && (
                  <Link
                    href={section.link.href.startsWith("/") ? localizedPath(locale, section.link.href) : section.link.href}
                    className="mt-2 inline-block text-sm font-semibold text-teal-700 underline underline-offset-2 hover:text-teal-900"
                  >
                    {section.link.label[locale]}
                  </Link>
                )}
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
