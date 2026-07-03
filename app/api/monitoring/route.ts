export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const MAX_BODY_BYTES = 16_384;
const allowedTypes = new Set(["web-vital", "runtime-error", "unhandled-rejection", "tool-error"]);

type MonitoringPayload = {
  type?: string;
  page?: string;
  locale?: string;
  toolSlug?: string;
  name?: string;
  message?: string;
  stack?: string;
  value?: number;
  rating?: string;
  id?: string;
  delta?: number;
  navigationType?: string;
  timestamp?: number;
};

function cleanText(value: unknown, maxLength: number) {
  return typeof value === "string" ? value.slice(0, maxLength) : undefined;
}

function cleanNumber(value: unknown) {
  return typeof value === "number" && Number.isFinite(value) ? value : undefined;
}

function normalizePayload(value: MonitoringPayload) {
  const type = cleanText(value.type, 40);
  if (!type || !allowedTypes.has(type)) return null;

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
  const raw = await request.text();
  if (Buffer.byteLength(raw, "utf8") > MAX_BODY_BYTES) {
    return Response.json({ error: "Monitoring payload is too large." }, { status: 413 });
  }

  let parsed: MonitoringPayload;
  try {
    parsed = JSON.parse(raw) as MonitoringPayload;
  } catch {
    return Response.json({ error: "Send a JSON monitoring payload." }, { status: 400 });
  }

  const event = normalizePayload(parsed);
  if (!event) return Response.json({ error: "Unknown monitoring event type." }, { status: 400 });

  const userAgent = cleanText(request.headers.get("user-agent"), 220);
  const referer = cleanText(request.headers.get("referer"), 300);

  // 生产环境可由托管平台日志采集；这里不记录用户输入内容，只记录定位错误所需的页面和指标摘要。
  const record = {
    ...event,
    userAgent,
    referer,
    receivedAt: new Date().toISOString(),
  };

  if (event.type === "web-vital") {
    console.info("[toolconv-monitoring:web-vital]", JSON.stringify(record));
  } else {
    console.warn("[toolconv-monitoring:runtime]", JSON.stringify(record));
  }

  return Response.json({ ok: true });
}
