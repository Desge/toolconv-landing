"use client";

import { useEffect, useRef, useState } from "react";
import type { Locale } from "@/lib/locale";
import { loadPdfPreviewDocument } from "@/lib/pdf-lazy";
import type { PdfPreviewDocument } from "@/lib/pdf-rendering";
import { label, secondaryButtonClass } from "./shared";

export interface RenderedPreviewPage {
  pageNumber: number;
  dataUrl: string;
  width: number;
  height: number;
  pdfWidth: number;
  pdfHeight: number;
}

/**
 * 缓存单份 PDF 的 scale=1.0 背景图渲染结果，供水印/页码/编辑/签名/裁剪预览复用。
 */
export function usePdfPreviewPages(file: File | null, pageNumber: number, scale = 1.0) {
  const docRef = useRef<PdfPreviewDocument | null>(null);
  const cacheRef = useRef<Map<string, RenderedPreviewPage>>(new Map());
  const [pageCount, setPageCount] = useState(0);
  const [rendered, setRendered] = useState<RenderedPreviewPage | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;
    cacheRef.current.clear();
    setRendered(null);
    setPageCount(0);
    setError("");

    const previousDoc = docRef.current;
    docRef.current = null;
    void previousDoc?.destroy();

    if (!file) return;

    setLoading(true);
    void file.arrayBuffer()
      .then((buf) => loadPdfPreviewDocument(buf))
      .then(async (doc) => {
        if (cancelled) {
          await doc.destroy();
          return;
        }
        docRef.current = doc;
        setPageCount(doc.numPages);
        const safePage = Math.max(1, Math.min(doc.numPages, Math.trunc(pageNumber || 1)));
        const key = `${safePage}@${scale}`;
        const cached = cacheRef.current.get(key);
        if (cached) {
          setRendered(cached);
          setLoading(false);
          return;
        }
        const page = await doc.renderPageDataUrl(safePage, scale, "image/jpeg", 0.88);
        if (cancelled) return;
        const entry: RenderedPreviewPage = { pageNumber: safePage, ...page };
        cacheRef.current.set(key, entry);
        setRendered(entry);
        setLoading(false);
      })
      .catch((reason) => {
        if (cancelled) return;
        setError(reason instanceof Error ? reason.message : "Preview unavailable.");
        setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [file]);

  useEffect(() => {
    const doc = docRef.current;
    if (!doc || !file) return;
    let cancelled = false;
    const safePage = Math.max(1, Math.min(doc.numPages, Math.trunc(pageNumber || 1)));
    const key = `${safePage}@${scale}`;
    const cached = cacheRef.current.get(key);
    if (cached) {
      setRendered(cached);
      return;
    }
    setLoading(true);
    void doc.renderPageDataUrl(safePage, scale, "image/jpeg", 0.88)
      .then((page) => {
        if (cancelled) return;
        const entry: RenderedPreviewPage = { pageNumber: safePage, ...page };
        cacheRef.current.set(key, entry);
        setRendered(entry);
        setLoading(false);
      })
      .catch((reason) => {
        if (cancelled) return;
        setError(reason instanceof Error ? reason.message : "Preview unavailable.");
        setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [file, pageNumber, scale]);

  useEffect(() => {
    return () => {
      void docRef.current?.destroy();
      docRef.current = null;
    };
  }, []);

  return { pageCount, rendered, loading, error };
}

export function PdfPreviewPager({
  locale,
  pageNumber,
  pageCount,
  onChange,
  title,
}: {
  locale: Locale;
  pageNumber: number;
  pageCount: number;
  onChange: (nextPage: number) => void;
  title?: string;
}) {
  const safeCount = Math.max(1, pageCount);
  const safePage = Math.max(1, Math.min(safeCount, pageNumber));
  return (
    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-2">
      <p className="text-xs font-bold uppercase tracking-wide text-slate-600">
        {title || label(locale, "Live preview", "实时预览")}
      </p>
      {pageCount > 1 ? (
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            disabled={safePage <= 1}
            onClick={() => onChange(safePage - 1)}
            className={`${secondaryButtonClass} px-2 py-1 text-xs`}
            aria-label={label(locale, "Previous page", "上一页")}
          >
            ‹
          </button>
          <span className="min-w-12 text-center text-xs font-bold text-slate-700">
            {safePage} / {pageCount}
          </span>
          <button
            type="button"
            disabled={safePage >= pageCount}
            onClick={() => onChange(safePage + 1)}
            className={`${secondaryButtonClass} px-2 py-1 text-xs`}
            aria-label={label(locale, "Next page", "下一页")}
          >
            ›
          </button>
        </div>
      ) : (
        <span className="text-xs font-semibold text-slate-500">
          {pageCount ? `${safePage} / ${pageCount}` : ""}
        </span>
      )}
    </div>
  );
}
