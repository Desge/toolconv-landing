"use client";

import { useCallback, useRef, useState, type DragEvent, type KeyboardEvent } from "react";
import { validateDropzoneFiles } from "@/lib/file-validation";
import type { Locale } from "@/lib/locale";

export default function FileDropzone({
  accept,
  multiple,
  labelText,
  helperText,
  maxSizeMB,
  locale = "en",
  disabled = false,
  onFiles,
}: {
  accept: string;
  multiple: boolean;
  labelText: string;
  helperText?: string;
  maxSizeMB?: number;
  locale?: Locale;
  disabled?: boolean;
  onFiles: (files: File[]) => void;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const isZh = locale === "zh";
  const helper = helperText || accept.replaceAll(",", ", ");

  const processFiles = useCallback(
    async (rawFiles: File[]) => {
      if (disabled || !rawFiles.length) return;
      const result = await validateDropzoneFiles(rawFiles, { accept, maxSizeMB, locale });
      if (result.error) {
        setError(result.error);
        return;
      }
      setError(null);
      onFiles(result.valid);
    },
    [accept, disabled, locale, maxSizeMB, onFiles],
  );

  const handleDragEnter = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    if (!disabled) setIsDragging(true);
  };

  const handleDragOver = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    if (!disabled) setIsDragging(true);
  };

  const handleDragLeave = (event: DragEvent<HTMLDivElement>) => {
    // 子元素触发 dragleave 时不取消高亮，仅在指针真正离开容器边界时复原。
    const related = event.relatedTarget as Node | null;
    if (related && event.currentTarget.contains(related)) return;
    setIsDragging(false);
  };

  const handleDrop = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setIsDragging(false);
    void processFiles(Array.from(event.dataTransfer.files || []));
  };

  const openPicker = () => {
    if (!disabled) inputRef.current?.click();
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      openPicker();
    }
  };

  return (
    <div className="w-full">
      <div
        role="button"
        tabIndex={disabled ? -1 : 0}
        aria-label={labelText}
        aria-disabled={disabled}
        data-dragging={isDragging ? "true" : "false"}
        onClick={openPicker}
        onKeyDown={handleKeyDown}
        onDragEnter={handleDragEnter}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        className={`flex min-h-[160px] flex-col items-center justify-center rounded border-2 border-dashed px-4 py-8 text-center transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500 focus-visible:ring-offset-2 ${
          disabled
            ? "cursor-not-allowed border-slate-200 bg-slate-100 opacity-60"
            : isDragging
              ? "cursor-copy border-teal-600 bg-teal-50 ring-2 ring-teal-200"
              : "cursor-pointer border-slate-300 bg-slate-50 hover:border-teal-400 hover:bg-teal-50/70"
        }`}
      >
        <span className="text-sm font-black text-slate-950">
          {isDragging ? (isZh ? "松开以上传文件" : "Release to upload") : labelText}
        </span>
        <span className="mt-2 text-xs leading-5 text-slate-500">
          {helper}
          {typeof maxSizeMB === "number" && maxSizeMB > 0
            ? ` · ${isZh ? `上限 ${maxSizeMB} MB` : `Up to ${maxSizeMB} MB`}`
            : ""}
        </span>
        <input
          ref={inputRef}
          type="file"
          accept={accept}
          multiple={multiple}
          disabled={disabled}
          className="hidden"
          onChange={(event) => {
            void processFiles(Array.from(event.target.files || []));
            event.currentTarget.value = "";
          }}
        />
      </div>

      {error ? (
        <p role="alert" className="mt-2 rounded border border-red-200 bg-red-50 px-3 py-2 text-xs font-semibold text-red-700">
          {error}
        </p>
      ) : null}
    </div>
  );
}
