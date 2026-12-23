import Link from "next/link";
import type { ReactNode } from "react";
import type { ContentBlock } from "@/data/content-blocks";
import { isWhitelistedPath } from "@/data/routing-whitelist";

// 正文只支持 [label](/path/) 形式的内链，渲染时强制校验目标必须在 63 条白名单内。
function renderInline(text: string, keyPrefix: string): ReactNode[] {
  const nodes: ReactNode[] = [];
  const pattern = /\[([^\]]+)\]\(([^)]+)\)/g;
  let lastIndex = 0;
  let index = 0;
  let match: RegExpExecArray | null;

  while ((match = pattern.exec(text)) !== null) {
    if (match.index > lastIndex) {
      nodes.push(text.slice(lastIndex, match.index));
    }
    const label = match[1];
    const href = match[2];
    if (href === "mailto:support@toolconv.com") {
      nodes.push(
        <a
          key={`${keyPrefix}-link-${index}`}
          href={href}
          className="font-semibold text-teal-700 underline decoration-teal-300 underline-offset-2 hover:text-teal-900"
        >
          {label}
        </a>,
      );
    } else {
      if (!href.startsWith("/") || !isWhitelistedPath(href)) {
        throw new Error(`Content link "${href}" must target a whitelisted path.`);
      }
      nodes.push(
        <Link prefetch={false}
          key={`${keyPrefix}-link-${index}`}
          href={href}
          className="font-semibold text-teal-700 underline decoration-teal-300 underline-offset-2 hover:text-teal-900"
        >
          {label}
        </Link>,
      );
    }
    lastIndex = match.index + match[0].length;
    index += 1;
  }

  if (lastIndex < text.length) nodes.push(text.slice(lastIndex));
  return nodes;
}

export default function ContentBlockView({ block, index }: { block: ContentBlock; index: number }) {
  switch (block.type) {
    case "h2":
      return <h2 className="mt-9 text-xl font-black tracking-tight text-slate-950 md:text-2xl">{block.text}</h2>;
    case "h3":
      return <h3 className="mt-6 text-lg font-black text-slate-950">{block.text}</h3>;
    case "p":
      return <p className="mt-4 text-base leading-7 text-slate-700">{renderInline(block.text, `p-${index}`)}</p>;
    case "ul":
      return (
        <ul className="mt-4 list-disc space-y-2 pl-5 text-base leading-7 text-slate-700">
          {block.items.map((item, itemIndex) => (
            <li key={itemIndex}>{renderInline(item, `ul-${index}-${itemIndex}`)}</li>
          ))}
        </ul>
      );
    case "ol":
      return (
        <ol className="mt-4 list-decimal space-y-2 pl-5 text-base leading-7 text-slate-700">
          {block.items.map((item, itemIndex) => (
            <li key={itemIndex}>{renderInline(item, `ol-${index}-${itemIndex}`)}</li>
          ))}
        </ol>
      );
    case "table":
      return (
        <figure className="mt-5 overflow-x-auto rounded-lg border border-slate-200 bg-white">
          <table className="w-full border-collapse text-left text-sm">
            {block.caption ? (
              <caption className="border-b border-slate-200 px-4 py-3 text-left text-xs font-semibold text-slate-500">
                {block.caption}
              </caption>
            ) : null}
            <thead>
              <tr className="bg-slate-50">
                {block.head.map((cell, cellIndex) => (
                  <th key={cellIndex} scope="col" className="px-4 py-3 align-top font-bold text-slate-700">
                    {renderInline(cell, `table-${index}-head-${cellIndex}`)}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {block.rows.map((row, rowIndex) => (
                <tr key={rowIndex} className={rowIndex % 2 === 1 ? "bg-slate-50/50" : ""}>
                  {row.map((cell, cellIndex) => (
                    <td key={cellIndex} className="align-top px-4 py-3 leading-6 text-slate-700">
                      {renderInline(cell, `table-${index}-${rowIndex}-${cellIndex}`)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </figure>
      );
    case "callout":
      return (
        <aside className="mt-6 rounded-lg border-l-4 border-teal-600 bg-teal-50 p-4 text-base leading-7 text-slate-700">
          {renderInline(block.text, `callout-${index}`)}
        </aside>
      );
    case "decision":
      return (
        <section className="mt-5 rounded-lg border border-slate-200 bg-white p-5">
          <h3 className="text-base font-black text-slate-950">{block.title}</h3>
          <ol className="mt-4 space-y-4">
            {block.steps.map((step, stepIndex) => (
              <li key={stepIndex} className="rounded border border-slate-200 bg-slate-50 p-4">
                <p className="text-sm font-bold text-slate-900">
                  {stepIndex + 1}. {step.question}
                </p>
                <ul className="mt-2 space-y-2 text-sm leading-6 text-slate-700">
                  {step.branches.map((branch, branchIndex) => (
                    <li key={branchIndex}>
                      <span className="font-semibold text-teal-800">{branch.when}:</span>{" "}
                      {renderInline(branch.then, `decision-${index}-${stepIndex}-${branchIndex}`)}
                    </li>
                  ))}
                </ul>
              </li>
            ))}
          </ol>
        </section>
      );
  }
}
