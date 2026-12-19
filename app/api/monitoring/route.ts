import { isAutomatedUserAgent } from "@/lib/monitoring-bot";
import { RequestBodyTooLargeError, readLimitedRequestBody } from "@/lib/request-body";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const MAX_BODY_BYTES = 16_384;
const MAX_BATCH_METRICS = 12;
const allowedTypes = new Set(["web-vital", "web-vital-batch", "runtime-error", "unhandled-rejection", "tool-error"]);

type MetricPayload = {
  page?: string;
  locale?: string;
  toolSlug?: string;
  name?: string;
  value?: number;
  rating?: string;
  id?: string;
  delta?: number;
  navigationType?: string;
  timestamp?: number;
};

type MonitoringPayload = MetricPayload & {
  type?: string;
  message?: string;
  stack?: string;
  metrics?: unknown;
};

function cleanText(value: unknown, maxLength: number) {
  return typeof value === "string" ? value.slice(0, maxLength) : undefined;
}

function cleanNumber(value: unknown) {
  return typeof value === "number" && Number.isFinite(value) ? value : undefined;
}

function normalizeMetric(value: unknown) {
  if (!value || typeof value !== "object") return null;
  const metric = value as MetricPayload;
  const name = cleanText(metric.name, 120);
  if (!name) return null;

  return {
    page: cleanText(metric.page, 300),
    locale: cleanText(metric.locale, 12),
    toolSlug: cleanText(metric.toolSlug, 120),
    name,
    value: cleanNumber(metric.value),
    rating: cleanText(metric.rating, 40),
    id: cleanText(metric.id, 120),
    delta: cleanNumber(metric.delta),
    navigationType: cleanText(metric.navigationType, 80),
    timestamp: cleanNumber(metric.timestamp),
  };
}

function normalizePayload(value: MonitoringPayload) {
  const type = cleanText(value.type, 40);
  if (!type || !allowedTypes.has(type)) return null;

  if (type === "web-vital-batch") {
    if (!Array.isArray(value.metrics)) return null;
    const metrics = value.metrics
      .slice(0, MAX_BATCH_METRICS)
      .map(normalizeMetric)
      .filter((item): item is NonNullable<ReturnType<typeof normalizeMetric>> => item !== null);
    if (metrics.length === 0) return null;

    return {
      type,
      page: cleanText(value.page, 300),
      locale: cleanText(value.locale, 12),
      toolSlug: cleanText(value.toolSlug, 120),
      metrics,
      timestamp: cleanNumber(value.timestamp),
    };
  }

  return {
    type,
    page: cleanText(value.page, 300),
    locale: cleanText(value.locale, 12),
    toolSlug: cleanText(value.toolSlug, 120),
    name: cleanText(value.name, 120),
    message: cleanText(value.message, 500),
    stack: cleanText(value.stack, 1200),
    value: cleanNumber(value.value),
    rating: cleanText(value.rating, 40),
    id: cleanText(value.id, 120),
    delta: cleanNumber(value.delta),
    navigationType: cleanText(value.navigationType, 80),
    timestamp: cleanNumber(value.timestamp),
  };
}

export async function POST(request: Request) {
  const userAgent = cleanText(request.headers.get("user-agent"), 220);

  // 对明显爬虫或无头浏览器 UA 直接丢弃并跳过日志，避免产生无效函数耗时与日志噪声。
  if (isAutomatedUserAgent(userAgent)) {
    return Response.json({ ok: true, ignored: true }, { status: 202 });
  }

  let raw: string;
  try {
    raw = await readLimitedRequestBody(request, MAX_BODY_BYTES);
  } catch (error) {
    if (error instanceof RequestBodyTooLargeError) {
      return Response.json({ error: "Monitoring payload is too large." }, { status: 413 });
    }
    throw error;
  }

  let parsed: MonitoringPayload;
  try {
    parsed = JSON.parse(raw) as MonitoringPayload;
  } catch {
    return Response.json({ error: "Send a JSON monitoring payload." }, { status: 400 });
  }

  const event = normalizePayload(parsed);
  if (!event) return Response.json({ error: "Unknown monitoring event type." }, { status: 400 });

  const referer = cleanText(request.headers.get("referer"), 300);

  // 生产环境可由托管平台日志采集；这里不记录用户输入内容，只记录定位错误所需的页面和指标摘要。
  const record = {
    ...event,
    userAgent,
    referer,
    receivedAt: new Date().toISOString(),
  };

  if (event.type === "web-vital" || event.type === "web-vital-batch") {
    console.info("[toolconv-monitoring:web-vital]", JSON.stringify(record));
  } else {
    console.warn("[toolconv-monitoring:runtime]", JSON.stringify(record));
  }

  return Response.json({ ok: true });
}
