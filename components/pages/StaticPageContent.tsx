import Link from "next/link";
import type { Locale } from "@/lib/locale";
import { localizedPath } from "@/lib/locale";

type StaticPageKey = "about" | "privacy" | "terms" | "contact";

type Section = { heading: { en: string; zh: string }; body: { en: string; zh: string } };

type PageCopy = {
  title: { en: string; zh: string };
  intro: { en: string; zh: string };
  sections?: Section[];
};

const PAGE_COPY: Record<StaticPageKey, PageCopy> = {
  about: {
    title: { en: "About toolconv", zh: "关于 toolconv" },
    intro: {
      en: "toolconv organizes practical browser-based utilities for everyday file, data, media, calculation, and conversion tasks. Everything runs in your browser wherever possible, so your files stay on your device.",
      zh: "toolconv 将日常文件、数据、媒体、计算和换算任务所需的浏览器端工具集中到一个主站。所有工具尽可能在浏览器本地完成处理，文件始终留在你的设备上。",
    },
    sections: [
      {
        heading: { en: "What we build", zh: "我们做什么" },
        body: {
          en: "PDF editing, image tools, audio and video processing, data conversion, QR and barcode tools, unit converters, calculators, and web/SEO utilities — plus Australian tax calculators for EOFY and work-from-home deductions.",
          zh: "PDF 编辑、图片工具、音视频处理、数据转换、二维码与条码工具、单位换算、计算器以及网页/SEO 实用工具，此外还有针对澳洲 EOFY 和居家办公抵扣的税务计算器。",
        },
      },
      {
        heading: { en: "How we work", zh: "我们的原则" },
        body: {
          en: "Tools are free, require no sign-up, and process input locally in the browser. A small number of website diagnostic tools make explicit remote requests to public URLs and clearly disclose that scope in the tool UI.",
          zh: "工具免费、无需注册，并在浏览器本地处理输入。少量网页诊断工具会对公开 URL 发起远程请求，并在界面中明确说明请求范围。",
        },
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
          en: "We use a first-party locale cookie to remember your language preference and browser local storage to remember your theme choice. No tracking or advertising cookies are set by toolconv.",
          zh: "我们使用第一方 locale cookie 记住你的语言偏好，并使用浏览器本地存储记住主题选择。toolconv 不设置任何跟踪或广告 Cookie。",
        },
      },
      {
        heading: { en: "Third-party services", zh: "第三方服务" },
        body: {
          en: "Pages may load CDN-hosted open-source libraries (for example FFmpeg compiled to WebAssembly) required by specific tools. These libraries run locally in your browser. We do not sell or share data with advertising networks.",
          zh: "页面可能加载由 CDN 托管的开源库（例如编译为 WebAssembly 的 FFmpeg），这些库由具体工具所需并在浏览器本地运行。我们不会向广告网络出售或分享数据。",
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
      en: "Get in touch with the toolconv team for feedback, bug reports, partnership ideas, or tool suggestions.",
      zh: "你可以联系 toolconv 团队反馈问题、报告 bug、提出合作想法或建议新增工具。",
    },
    sections: [
      {
        heading: { en: "Feedback and bug reports", zh: "反馈与 bug 报告" },
        body: {
          en: "If a tool does not behave as expected, tell us the tool name, the input you used, and the result you expected. This helps us reproduce and fix issues quickly.",
          zh: "如果工具未按预期工作，请告知工具名称、你使用的输入以及期望的结果，这能帮助我们快速复现并修复问题。",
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

export default function StaticPageContent({ page, locale }: { page: StaticPageKey; locale: Locale }) {
  const copy = PAGE_COPY[page];
  const isZh = locale === "zh";

  return (
    <div className="mx-auto max-w-4xl px-4 py-8">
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
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
