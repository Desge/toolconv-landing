"use client";

import { useCallback, useMemo, useState } from "react";
import type { Locale } from "@/lib/locale";
import { downloadBlob } from "@/lib/image-processing";

const DEFAULT_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300" width="400" height="300">
  <rect x="48" y="48" width="120" height="84" rx="10" fill="#14b8a6" />
  <circle cx="255" cy="118" r="54" fill="#2563eb" />
  <line x1="56" y1="218" x2="344" y2="218" stroke="#f97316" stroke-width="8" stroke-linecap="round" />
  <text x="200" y="270" text-anchor="middle" font-family="Arial, sans-serif" font-size="24" font-weight="700" fill="#0f172a">ToolConv SVG</text>
</svg>`;

const SHAPE_PRESETS = [
  {
    id: "rect",
    labelEn: "Rectangle",
    labelZh: "矩形",
    svg: '<rect x="60" y="60" width="120" height="80" rx="10" fill="{fill}" stroke="{stroke}" stroke-width="{strokeWidth}" />',
  },
  {
    id: "circle",
    labelEn: "Circle",
    labelZh: "圆形",
    svg: '<circle cx="200" cy="145" r="60" fill="{fill}" stroke="{stroke}" stroke-width="{strokeWidth}" />',
  },
  {
    id: "line",
    labelEn: "Line",
    labelZh: "线条",
    svg: '<line x1="70" y1="210" x2="330" y2="90" stroke="{stroke}" stroke-width="{strokeWidth}" stroke-linecap="round" />',
  },
  {
    id: "text",
    labelEn: "Text",
    labelZh: "文字",
    svg: '<text x="200" y="160" text-anchor="middle" font-family="Arial, sans-serif" font-size="32" font-weight="700" fill="{fill}">Hello SVG</text>',
  },
];

function sanitizeSvg(svg: string): { svg: string; error: string } {
  if (!svg.trim()) return { svg: "", error: "Empty SVG" };
  if (typeof DOMParser === "undefined") return { svg, error: "" };
  const parser = new DOMParser();
  const doc = parser.parseFromString(svg, "image/svg+xml");
  const parseError = doc.querySelector("parsererror");
  const root = doc.querySelector("svg");
  if (parseError || !root) return { svg: "", error: "Invalid SVG markup" };

  // 预览前移除脚本、foreignObject、事件属性和 javascript: 链接，避免把 SVG 代码编辑器变成执行入口。
  doc.querySelectorAll("script, foreignObject").forEach((node) => node.remove());
  doc.querySelectorAll("*").forEach((node) => {
    Array.from(node.attributes).forEach((attr) => {
      const name = attr.name.toLowerCase();
      const value = attr.value.trim();
      if (name.startsWith("on")) node.removeAttribute(attr.name);
      if ((name === "href" || name.endsWith(":href")) && /^javascript:/i.test(value)) {
        node.removeAttribute(attr.name);
      }
    });
  });

  return { svg: new XMLSerializer().serializeToString(root), error: "" };
}

function formatSvg(svg: string): string {
  let indent = 0;
  return svg
    .replace(/>\s*</g, ">\n<")
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => {
      if (line.startsWith("</")) indent = Math.max(0, indent - 1);
      const output = `${"  ".repeat(indent)}${line}`;
      if (line.startsWith("<") && !line.startsWith("</") && !line.endsWith("/>") && !line.includes("</")) indent += 1;
      return output;
    })
    .join("\n");
}

function compactSvg(svg: string): string {
  return svg.replace(/>\s+</g, "><").replace(/\s{2,}/g, " ").trim();
}

function escapeText(value: string): string {
  return value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

function svgToPngBlob(svg: string, width: number): Promise<Blob> {
  return new Promise((resolve, reject) => {
    const svgBlob = new Blob([svg], { type: "image/svg+xml;charset=utf-8" });
    const url = URL.createObjectURL(svgBlob);
    const image = new Image();
    image.onload = () => {
      const ratio = image.naturalWidth > 0 ? width / image.naturalWidth : 1;
      const canvas = document.createElement("canvas");
      canvas.width = width;
      canvas.height = Math.max(1, Math.round((image.naturalHeight || width) * ratio));
      const ctx = canvas.getContext("2d");
      if (!ctx) {
        URL.revokeObjectURL(url);
        reject(new Error("Canvas is not supported"));
        return;
      }

      // PNG 导出铺白底，避免透明 SVG 在部分查看器里看起来像黑底。
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(image, 0, 0, canvas.width, canvas.height);
      URL.revokeObjectURL(url);
      canvas.toBlob((blob) => {
        if (blob) resolve(blob);
        else reject(new Error("PNG export failed"));
      }, "image/png");
    };
    image.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("SVG render failed"));
    };
    image.src = url;
  });
}

export default function SvgEditorWorkspace({ locale }: { locale: Locale }) {
  const isZh = locale === "zh";
  const [svgCode, setSvgCode] = useState(DEFAULT_SVG);
  const [fillColor, setFillColor] = useState("#14b8a6");
  const [strokeColor, setStrokeColor] = useState("#0f172a");
  const [strokeWidth, setStrokeWidth] = useState(3);
  const [pngWidth, setPngWidth] = useState(800);
  const [status, setStatus] = useState("");
  const [isExporting, setIsExporting] = useState(false);

  const sanitized = useMemo(() => sanitizeSvg(svgCode), [svgCode]);
  const byteSize = new Blob([svgCode]).size;

  const insertShape = useCallback((preset: typeof SHAPE_PRESETS[number]) => {
    const shape = preset.svg
      .replaceAll("{fill}", fillColor)
      .replaceAll("{stroke}", strokeColor)
      .replaceAll("{strokeWidth}", String(strokeWidth));
    const insertIndex = svgCode.lastIndexOf("</svg>");
    if (insertIndex === -1) {
      setStatus(isZh ? "没有找到 </svg> 结束标签。" : "Could not find the closing </svg> tag.");
      return;
    }
    setSvgCode(`${svgCode.slice(0, insertIndex)}  ${shape}\n${svgCode.slice(insertIndex)}`);
    setStatus("");
  }, [fillColor, isZh, strokeColor, strokeWidth, svgCode]);

  const handleUpload = useCallback((file: File | undefined) => {
    if (!file) return;
    if (!file.name.endsWith(".svg") && file.type !== "image/svg+xml") {
      setStatus(isZh ? "请选择 SVG 文件。" : "Please choose an SVG file.");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      setSvgCode(String(reader.result || ""));
      setStatus("");
    };
    reader.onerror = () => setStatus(isZh ? "SVG 读取失败。" : "Could not read the SVG file.");
    reader.readAsText(file);
  }, [isZh]);

  const downloadSvg = useCallback(() => {
    const svg = sanitized.svg || svgCode;
    downloadBlob(new Blob([svg], { type: "image/svg+xml;charset=utf-8" }), "edited.svg");
  }, [sanitized.svg, svgCode]);

  const downloadPng = useCallback(async () => {
    if (sanitized.error) {
      setStatus(isZh ? "请先修复 SVG 语法错误。" : "Fix the SVG syntax before exporting.");
      return;
    }
    setIsExporting(true);
    try {
      const blob = await svgToPngBlob(sanitized.svg, pngWidth);
      downloadBlob(blob, "edited-svg.png");
      setStatus("");
    } catch {
      setStatus(isZh ? "PNG 导出失败，请检查 SVG 内容。" : "PNG export failed. Check the SVG content.");
    } finally {
      setIsExporting(false);
    }
  }, [isZh, pngWidth, sanitized.error, sanitized.svg]);

  const copySvg = useCallback(async () => {
    await navigator.clipboard?.writeText(sanitized.svg || svgCode);
    setStatus(isZh ? "已复制 SVG 代码。" : "SVG code copied.");
  }, [isZh, sanitized.svg, svgCode]);

  return (
    <section id="tool-workspace" className="mt-5 rounded border border-teal-200 bg-white p-5 shadow-sm md:p-6">
      <div className="flex flex-col gap-2 border-b border-slate-200 pb-4 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="text-sm font-bold uppercase tracking-wide text-teal-700">
            {isZh ? "浏览器本地运行" : "Runs in your browser"}
          </p>
          <h2 className="mt-1 text-2xl font-black tracking-tight text-slate-950">{isZh ? "SVG 编辑器" : "SVG Editor"}</h2>
          <p className="mt-2 text-sm leading-6 text-slate-600">
            {isZh ? "编辑 SVG 代码、插入基础形状，并导出 SVG 或 PNG。" : "Edit SVG markup, insert basic shapes, and export SVG or PNG."}
          </p>
        </div>
        <label className="inline-flex cursor-pointer items-center justify-center rounded bg-teal-700 px-4 py-2 text-sm font-bold text-white hover:bg-teal-800">
          {isZh ? "上传 SVG" : "Upload SVG"}
          <input type="file" accept=".svg,image/svg+xml" className="hidden" onChange={(event) => handleUpload(event.target.files?.[0])} />
        </label>
      </div>

      <div className="mt-5 grid gap-4 lg:grid-cols-[minmax(0,1fr)_340px]">
        <div className="space-y-4">
          <div className="rounded border border-slate-200 bg-slate-50 p-3">
            {sanitized.error ? (
              <div className="flex min-h-[300px] items-center justify-center rounded border border-red-200 bg-red-50 p-6 text-center text-sm font-semibold text-red-700">
                {sanitized.error}
              </div>
            ) : (
              <div className="flex min-h-[300px] items-center justify-center rounded border border-slate-200 bg-white p-4">
                <div className="max-h-[420px] max-w-full overflow-auto" dangerouslySetInnerHTML={{ __html: sanitized.svg }} />
              </div>
            )}
            <p className="mt-3 text-sm text-slate-600">
              {formatSvg(compactSvg(svgCode)).split("\n").length} {isZh ? "行" : "lines"} · {byteSize.toLocaleString()} bytes
            </p>
          </div>

          <label className="block">
            <span className="mb-2 block text-sm font-bold text-slate-700">{isZh ? "SVG 代码" : "SVG code"}</span>
            <textarea
              value={svgCode}
              onChange={(event) => setSvgCode(event.target.value)}
              rows={16}
              spellCheck={false}
              className="w-full rounded border border-slate-300 bg-white p-3 font-mono text-xs leading-5 text-slate-800 focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-100"
            />
          </label>
        </div>

        <div className="space-y-4 rounded border border-slate-200 bg-white p-4">
          <div className="grid grid-cols-2 gap-3">
            <label className="block">
              <span className="mb-2 block text-sm font-bold text-slate-700">{isZh ? "填充" : "Fill"}</span>
              <input type="color" value={fillColor} onChange={(event) => setFillColor(event.target.value)} className="h-10 w-full rounded border border-slate-300" />
            </label>
            <label className="block">
              <span className="mb-2 block text-sm font-bold text-slate-700">{isZh ? "描边" : "Stroke"}</span>
              <input type="color" value={strokeColor} onChange={(event) => setStrokeColor(event.target.value)} className="h-10 w-full rounded border border-slate-300" />
            </label>
          </div>

          <label className="block">
            <span className="mb-2 block text-sm font-bold text-slate-700">{isZh ? "描边宽度" : "Stroke width"}</span>
            <input
              type="number"
              min="0"
              max="32"
              value={strokeWidth}
              onChange={(event) => setStrokeWidth(Number(event.target.value) || 0)}
              className="w-full rounded border border-slate-300 px-3 py-2 text-sm font-semibold text-slate-800"
            />
          </label>

          <div>
            <p className="mb-2 text-sm font-bold text-slate-700">{isZh ? "插入形状" : "Insert shape"}</p>
            <div className="grid grid-cols-2 gap-2">
              {SHAPE_PRESETS.map((preset) => (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => insertShape(preset)}
                  className="rounded border border-slate-300 px-3 py-2 text-sm font-bold text-slate-700 hover:border-teal-300 hover:text-teal-700"
                >
                  {isZh ? preset.labelZh : preset.labelEn}
                </button>
              ))}
            </div>
          </div>

          <label className="block">
            <span className="mb-2 block text-sm font-bold text-slate-700">{isZh ? "PNG 宽度" : "PNG width"}</span>
            <input
              type="number"
              min="64"
              max="4096"
              value={pngWidth}
              onChange={(event) => setPngWidth(Number(event.target.value) || 800)}
              className="w-full rounded border border-slate-300 px-3 py-2 text-sm font-semibold text-slate-800"
            />
          </label>

          <div className="grid grid-cols-2 gap-2">
            <button type="button" onClick={() => setSvgCode(formatSvg(svgCode))} className="rounded border border-slate-300 px-3 py-2 text-sm font-bold text-slate-700 hover:border-teal-300 hover:text-teal-700">
              {isZh ? "格式化" : "Format"}
            </button>
            <button type="button" onClick={() => setSvgCode(compactSvg(svgCode))} className="rounded border border-slate-300 px-3 py-2 text-sm font-bold text-slate-700 hover:border-teal-300 hover:text-teal-700">
              {isZh ? "压缩" : "Minify"}
            </button>
            <button type="button" onClick={copySvg} className="rounded border border-slate-300 px-3 py-2 text-sm font-bold text-slate-700 hover:border-teal-300 hover:text-teal-700">
              {isZh ? "复制" : "Copy"}
            </button>
            <button type="button" onClick={downloadSvg} className="rounded bg-slate-950 px-3 py-2 text-sm font-bold text-white hover:bg-slate-800">
              {isZh ? "下载 SVG" : "Download SVG"}
            </button>
          </div>

          <button
            type="button"
            onClick={downloadPng}
            disabled={isExporting}
            className="w-full rounded bg-teal-700 px-4 py-3 text-sm font-black text-white hover:bg-teal-800 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isExporting ? (isZh ? "导出中..." : "Exporting...") : (isZh ? "导出 PNG" : "Export PNG")}
          </button>

          {status && <p className="rounded border border-slate-200 bg-slate-50 px-3 py-2 text-sm font-semibold text-slate-700">{status}</p>}
        </div>
      </div>
    </section>
  );
}
