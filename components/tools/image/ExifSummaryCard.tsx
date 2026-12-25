"use client";

import { useEffect, useState } from "react";
import { parseJpegExifSummary, type ExifSummary } from "./exif-utils";

export default function ExifSummaryCard({
  file,
  isZh,
}: {
  file: File;
  isZh: boolean;
}) {
  const [summary, setSummary] = useState<ExifSummary | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    setLoading(true);
    // APP1/EXIF 段位于 JPEG 文件头部，只读取前 256 KB 即可覆盖常见元数据且不阻塞大图。
    file
      .slice(0, 256 * 1024)
      .arrayBuffer()
      .then((buffer) => {
        if (active) setSummary(parseJpegExifSummary(buffer));
      })
      .catch(() => {
        if (active) setSummary(null);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [file]);

  if (loading) {
    return (
      <div className="rounded border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-600">
        {isZh ? "正在扫描图片元数据..." : "Scanning image metadata..."}
      </div>
    );
  }

  if (!summary || !summary.isJpeg) {
    return (
      <div className="rounded border border-slate-200 bg-slate-50 px-3 py-2 text-xs leading-5 text-slate-600">
        {isZh
          ? "当前文件不是 JPEG（无 APP1/EXIF 段深度解析）。导出时仍会通过 Canvas 重新编码以清除内嵌元数据。"
          : "This file is not a JPEG (no APP1/EXIF scan). Exporting still re-encodes through Canvas to strip embedded metadata."}
      </div>
    );
  }

  if (!summary.hasExif || summary.fields.length === 0) {
    return (
      <div className="rounded border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs leading-5 text-emerald-800">
        {isZh
          ? "未在 JPEG 头部检测到 EXIF 敏感字段。点击下方按钮仍可重新编码导出，确保文件干净。"
          : "No EXIF metadata fields were detected in this JPEG header. You can still re-encode to ensure a clean copy."}
      </div>
    );
  }

  return (
    <div className="space-y-2 rounded border border-amber-200 bg-amber-50 p-3 text-xs">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="font-black text-amber-950">
          {isZh
            ? `检测到 ${summary.fields.length} 项 EXIF 字段（导出时将剥离）`
            : `${summary.fields.length} EXIF field${summary.fields.length === 1 ? "" : "s"} detected (will be stripped)`}
        </p>
        {summary.hasGps && (
          <span className="rounded bg-red-600 px-2 py-0.5 text-[10px] font-black uppercase text-white">
            GPS
          </span>
        )}
      </div>

      <dl className="grid gap-1.5 sm:grid-cols-2">
        {summary.fields.map((field) => (
          <div
            key={field.key}
            className="rounded border border-amber-200/80 bg-white/90 px-2.5 py-1.5"
          >
            <dt className="text-[11px] font-bold text-slate-500">
              {isZh ? field.labelZh : field.labelEn}
            </dt>
            <dd
              className={`truncate font-mono text-xs font-semibold ${
                field.sensitive ? "text-red-700" : "text-slate-800"
              }`}
            >
              {field.key === "gps"
                ? isZh
                  ? "包含 GPS 坐标（将在导出时移除）"
                  : "GPS coordinates present (will be removed)"
                : field.value}
            </dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
