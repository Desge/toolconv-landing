"use client";

import { useI18n } from "@/lib/i18n";

export default function Disclaimer() {
  const { t } = useI18n();
  return (
    <div className="rounded-xl border border-amber-200 bg-amber-50 dark:border-amber-900 dark:bg-amber-950/30 p-5 my-6">
      <div className="flex gap-3">
        <svg className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
          <path d="M12 9v4M12 17h.01M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z"/>
        </svg>
        <p className="text-sm text-amber-800 dark:text-amber-200 leading-relaxed">
          {t("disclaimer.text")}
        </p>
      </div>
    </div>
  );
}
