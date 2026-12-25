import {
  isValidBenchmarkChart,
  type BenchmarkEntry,
  type BenchmarkPreset,
  type BenchmarkSampleType,
} from "@/data/benchmarks";
import type { Locale } from "@/lib/locale";

const SAMPLE_TYPE_LABELS: Record<BenchmarkSampleType, Record<Locale, string>> = {
  synthetic_clean: {
    en: "Synthetic clean sample",
    zh: "合成标准样本",
  },
  real_photo: {
    en: "Real photo sample",
    zh: "真实摄影样本",
  },
  mixed: {
    en: "Mixed sample set",
    zh: "混合样本集",
  },
};

function formatSavingPct(savingPct: number, isZh: boolean): string {
  if (savingPct > 0) {
    return isZh ? `-${savingPct.toFixed(1)}%（缩小）` : `−${savingPct.toFixed(1)}% (smaller)`;
  }
  if (savingPct < 0) {
    const abs = Math.abs(savingPct).toFixed(1);
    return isZh ? `+${abs}%（增大）` : `+${abs}% (larger)`;
  }
  return "0.0%";
}

function PresetCard({
  label,
  preset,
  variant,
  isZh,
}: {
  label: string;
  preset: BenchmarkPreset;
  variant: "primary" | "cross" | "video";
  isZh: boolean;
}) {
  const styles =
    variant === "primary"
      ? "border-teal-600 bg-teal-50/70 dark:border-teal-500 dark:bg-teal-950/30"
      : variant === "cross"
        ? "border-sky-300 bg-sky-50/70 dark:border-sky-700 dark:bg-sky-950/30"
        : "border-amber-300 bg-amber-50/70 dark:border-amber-700 dark:bg-amber-950/30";

  const badgeStyles =
    variant === "primary"
      ? "text-teal-800 dark:text-teal-300"
      : variant === "cross"
        ? "text-sky-800 dark:text-sky-300"
        : "text-amber-800 dark:text-amber-300";

  return (
    <div className={`rounded-lg border p-4 ${styles}`}>
      <p className={`text-xs font-bold uppercase tracking-wide ${badgeStyles}`}>{label}</p>
      <p className="mt-1 text-base font-black text-slate-950 dark:text-slate-100">{preset.preset}</p>
      <dl className="mt-3 grid grid-cols-2 gap-x-3 gap-y-2 text-xs text-slate-700 dark:text-slate-300">
        <div>
          <dt className="text-slate-500 dark:text-slate-400">{isZh ? "输出格式" : "Format"}</dt>
          <dd className="mt-0.5 font-semibold uppercase text-slate-900 dark:text-slate-100">
            {preset.target_format}
          </dd>
        </div>
        <div>
          <dt className="text-slate-500 dark:text-slate-400">{isZh ? "文件大小" : "File size"}</dt>
          <dd className="mt-0.5 font-semibold tabular-nums text-slate-900 dark:text-slate-100">
            {preset.size_kb.toFixed(1)} KB
          </dd>
        </div>
        <div>
          <dt className="text-slate-500 dark:text-slate-400">{isZh ? "体积变化" : "Size change"}</dt>
          <dd className="mt-0.5 font-semibold tabular-nums text-slate-900 dark:text-slate-100">
            {formatSavingPct(preset.saving_pct, isZh)}
          </dd>
        </div>
        <div>
          <dt className="text-slate-500 dark:text-slate-400">SSIM</dt>
          <dd className="mt-0.5 font-semibold tabular-nums text-slate-900 dark:text-slate-100">
            {preset.ssim.toFixed(4)}
          </dd>
        </div>
        {typeof preset.psnr_db === "number" && Number.isFinite(preset.psnr_db) && (
          <div className="col-span-2">
            <dt className="text-slate-500 dark:text-slate-400">PSNR</dt>
            <dd className="mt-0.5 font-semibold tabular-nums text-slate-900 dark:text-slate-100">
              {preset.psnr_db.toFixed(2)} dB
            </dd>
          </div>
        )}
      </dl>
    </div>
  );
}

// 实测基准展示区块：纯服务端渲染，无数据时返回 null，不引入任何客户端 JS 依赖。
export default function BenchmarkSection({
  benchmark,
  locale = "en",
  heading,
}: {
  benchmark: BenchmarkEntry | null;
  locale?: Locale;
  heading?: string;
}) {
  if (!benchmark) return null;

  const isZh = locale === "zh";
  const recommendationCount = [
    benchmark.recommended_preset,
    benchmark.cross_format_best,
    benchmark.alternative_video_preset,
  ].filter(Boolean).length;
  const hasRecommendations = recommendationCount > 0;
  const recommendationGridClass =
    recommendationCount === 1
      ? "mt-5 grid grid-cols-1 gap-3 max-w-md"
      : recommendationCount === 2
        ? "mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2"
        : "mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3";
  const validChart = isValidBenchmarkChart(benchmark.chart) ? benchmark.chart : null;
  const hasPsnrColumn = benchmark.rows.some(
    (row) => typeof row.psnr_db === "number" && Number.isFinite(row.psnr_db),
  );
  const { meta } = benchmark;
  const testedDate = meta.tested_at || meta.generated_at || "";
  const versionParts = [
    meta.python ? `Python ${meta.python}` : "",
    meta.pillow ? `Pillow ${meta.pillow}` : "",
    meta.pymupdf ? `PyMuPDF ${meta.pymupdf}` : "",
    meta.ffmpeg ? `FFmpeg ${meta.ffmpeg}` : "",
  ].filter(Boolean);
  const sectionHeading =
    heading || (isZh ? "实测格式与画质基准" : "Measured Format & Quality Benchmark");
  const showGlobalMethodology =
    meta.methodology.trim().length > 0 && meta.methodology.trim() !== benchmark.methodology.trim();

  return (
    <section
      id="benchmark-results"
      aria-labelledby="benchmark-results-heading"
      className="mt-8 rounded-lg border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900 md:p-6"
    >
      <div className="flex flex-wrap items-center gap-2">
        <p className="text-xs font-bold uppercase tracking-wide text-teal-700 dark:text-teal-400">
          {isZh ? "实测基准" : "Measured Benchmark"}
        </p>
        <span className="rounded bg-slate-100 px-2 py-0.5 text-xs font-semibold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
          {benchmark.content_only
            ? isZh
              ? "对比参考数据"
              : "Reference comparison data"
            : isZh
              ? "工具输出实测"
              : "Tool output benchmark"}
        </span>
      </div>

      <h2
        id="benchmark-results-heading"
        className="mt-2 text-xl font-black tracking-tight text-slate-950 dark:text-slate-100"
      >
        {sectionHeading}
      </h2>

      {benchmark.headline && (
        <p className="mt-3 text-base font-medium leading-7 text-slate-800 dark:text-slate-200">
          {benchmark.headline}
        </p>
      )}

      {hasRecommendations && (
        <div className={recommendationGridClass}>
          {benchmark.recommended_preset && (
            <PresetCard
              label={isZh ? "目标格式推荐" : "Recommended (target format)"}
              preset={benchmark.recommended_preset}
              variant="primary"
              isZh={isZh}
            />
          )}
          {benchmark.cross_format_best && (
            <PresetCard
              label={isZh ? "跨格式替代参考" : "Cross-format alternative"}
              preset={benchmark.cross_format_best}
              variant="cross"
              isZh={isZh}
            />
          )}
          {benchmark.alternative_video_preset && (
            <PresetCard
              label={isZh ? "视频替代方案参考" : "Video alternative"}
              preset={benchmark.alternative_video_preset}
              variant="video"
              isZh={isZh}
            />
          )}
        </div>
      )}

      {benchmark.reference_note && (
        <aside className="mt-5 rounded border-l-4 border-slate-400 bg-slate-50 px-4 py-3 text-sm leading-6 text-slate-700 dark:border-slate-600 dark:bg-slate-800/70 dark:text-slate-300">
          {benchmark.reference_note}
        </aside>
      )}

      {validChart && (
        <figure className="mt-6 overflow-hidden rounded-lg border border-slate-200 bg-slate-50/70 p-3 dark:border-slate-700 dark:bg-slate-800/50">
          <img
            src={validChart.url}
            width={validChart.width}
            height={validChart.height}
            alt={
              validChart.alt ||
              (isZh
                ? `${benchmark.slug} 实测基准对比图表`
                : `Measured benchmark chart for ${benchmark.slug}`)
            }
            loading="lazy"
            decoding="async"
            className="h-auto w-full rounded bg-white"
          />
          <figcaption className="mt-2 text-xs text-slate-600 dark:text-slate-400">
            {validChart.alt ||
              (isZh
                ? `图表基于 ${SAMPLE_TYPE_LABELS[meta.sample_type].zh} 生成。`
                : `Chart generated from ${SAMPLE_TYPE_LABELS[meta.sample_type].en.toLowerCase()}.`)}
          </figcaption>
        </figure>
      )}

      {benchmark.rows.length > 0 && (
        <div className="mt-6 overflow-x-auto rounded-lg border border-slate-200 dark:border-slate-700">
          <table className="w-full min-w-[640px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 dark:border-slate-700 dark:bg-slate-800">
                <th scope="col" className="px-4 py-3 font-bold text-slate-700 dark:text-slate-200">
                  {isZh ? "预设" : "Preset"}
                </th>
                <th scope="col" className="px-4 py-3 font-bold text-slate-700 dark:text-slate-200">
                  {isZh ? "引擎" : "Engine"}
                </th>
                <th scope="col" className="px-4 py-3 font-bold text-slate-700 dark:text-slate-200">
                  {isZh ? "格式" : "Format"}
                </th>
                <th
                  scope="col"
                  className="px-4 py-3 text-right font-bold text-slate-700 dark:text-slate-200"
                >
                  {isZh ? "大小 (KB)" : "Size (KB)"}
                </th>
                <th
                  scope="col"
                  className="whitespace-nowrap px-4 py-3 text-right font-bold text-slate-700 dark:text-slate-200"
                >
                  {isZh ? "体积变化" : "Size Change"}
                </th>
                <th
                  scope="col"
                  className="px-4 py-3 text-right font-bold text-slate-700 dark:text-slate-200"
                >
                  SSIM
                </th>
                {hasPsnrColumn && (
                  <th
                    scope="col"
                    className="px-4 py-3 text-right font-bold text-slate-700 dark:text-slate-200"
                  >
                    PSNR (dB)
                  </th>
                )}
                <th scope="col" className="px-4 py-3 font-bold text-slate-700 dark:text-slate-200">
                  {isZh ? "类型" : "Mode"}
                </th>
                <th
                  scope="col"
                  className="px-4 py-3 text-right font-bold text-slate-700 dark:text-slate-200"
                >
                  {isZh ? "耗时 (ms)" : "Encode (ms)"}
                </th>
              </tr>
            </thead>
            <tbody>
              {benchmark.rows.map((row, index) => (
                <tr
                  key={`${row.preset}-${row.engine}-${row.target_format}-${index}`}
                  className={
                    index % 2 === 1
                      ? "border-t border-slate-100 bg-slate-50/60 dark:border-slate-800 dark:bg-slate-800/40"
                      : "border-t border-slate-100 bg-white dark:border-slate-800 dark:bg-slate-900"
                  }
                >
                  <th scope="row" className="px-4 py-3 font-semibold text-slate-900 dark:text-slate-100">
                    {row.preset}
                  </th>
                  <td className="px-4 py-3 text-slate-700 dark:text-slate-300">{row.engine}</td>
                  <td className="px-4 py-3 uppercase text-slate-700 dark:text-slate-300">
                    {row.target_format}
                  </td>
                  <td className="px-4 py-3 text-right tabular-nums text-slate-700 dark:text-slate-300">
                    {row.size_kb.toFixed(1)}
                  </td>
                  <td className="whitespace-nowrap px-4 py-3 text-right tabular-nums text-slate-700 dark:text-slate-300">
                    {formatSavingPct(row.saving_pct, isZh)}
                  </td>
                  <td className="px-4 py-3 text-right tabular-nums text-slate-700 dark:text-slate-300">
                    {row.ssim.toFixed(4)}
                  </td>
                  {hasPsnrColumn && (
                    <td className="px-4 py-3 text-right tabular-nums text-slate-700 dark:text-slate-300">
                      {typeof row.psnr_db === "number" && Number.isFinite(row.psnr_db)
                        ? row.psnr_db.toFixed(2)
                        : "—"}
                    </td>
                  )}
                  <td className="px-4 py-3 text-slate-700 dark:text-slate-300">
                    {row.is_lossless ? (isZh ? "无损" : "Lossless") : isZh ? "有损" : "Lossy"}
                  </td>
                  <td className="px-4 py-3 text-right tabular-nums text-slate-700 dark:text-slate-300">
                    {row.encode_ms.toFixed(0)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <footer className="mt-5 rounded border border-slate-200 bg-slate-50 p-4 text-xs leading-6 text-slate-600 dark:border-slate-700 dark:bg-slate-800/50 dark:text-slate-300">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
          <span className="rounded bg-white px-2 py-0.5 font-semibold text-slate-700 ring-1 ring-slate-200 dark:bg-slate-900 dark:text-slate-200 dark:ring-slate-700">
            {SAMPLE_TYPE_LABELS[meta.sample_type][locale]} ({meta.sample_type})
          </span>
          <span>
            {isZh ? "SSIM 引擎：" : "SSIM engine: "}
            <strong className="font-semibold text-slate-800 dark:text-slate-100">
              {meta.ssim_engine}
            </strong>
          </span>
          {testedDate && (
            <span>
              {isZh ? "测试时间：" : "Tested: "}
              <time dateTime={testedDate}>{testedDate}</time>
            </span>
          )}
        </div>
        <p className="mt-2">{meta.sample_disclaimer}</p>
        <p className="mt-1">
          <strong className="font-semibold text-slate-700 dark:text-slate-200">
            {isZh ? "方法论：" : "Methodology: "}
          </strong>
          {benchmark.methodology}
        </p>
        {showGlobalMethodology && <p className="mt-1">{meta.methodology}</p>}
        {versionParts.length > 0 && (
          <p className="mt-1 text-slate-500 dark:text-slate-400">
            {isZh ? "环境：" : "Environment: "}
            {versionParts.join(" · ")}
          </p>
        )}
      </footer>
    </section>
  );
}
