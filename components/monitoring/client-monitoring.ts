"use client";

import { isAutomatedBrowser } from "@/lib/monitoring-bot";

export type MonitoringEvent = {
  type: "web-vital" | "runtime-error" | "unhandled-rejection" | "tool-error";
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

export type WebVitalMetricPayload = {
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

export type WebVitalBatchPayload = {
  type: "web-vital-batch";
  page?: string;
  locale?: string;
  toolSlug?: string;
  metrics: WebVitalMetricPayload[];
  timestamp: number;
};

export type MonitoringRequestPayload = MonitoringEvent | WebVitalBatchPayload;

// 仅对 10% 的正常访客会话采样 Web Vitals，并在页面隐藏/离开时合并单次上报，显著压降 Serverless 调用。
export const WEB_VITAL_SAMPLE_RATE = 0.1;
export const MAX_WEB_VITAL_BATCH_SIZE = 12;
export const MAX_ERROR_REPORTS_PER_SESSION = 5;

type MonitoringContext = {
  page?: string;
  locale?: string;
  toolSlug?: string;
};

export type MonitoringClientOptions = {
  sampleRate?: number;
  maxBatchSize?: number;
  maxErrorReports?: number;
  random?: () => number;
  now?: () => number;
  getNavigator?: () => { webdriver?: boolean; userAgent?: string; sendBeacon?: Navigator["sendBeacon"] } | undefined;
  getContext?: () => MonitoringContext;
  send?: (payload: string) => boolean;
};

function currentContext(): MonitoringContext {
  if (typeof window === "undefined") return {};
  const pathname = window.location.pathname || "/";
  const segments = pathname.split("/").filter(Boolean);
  const locale = segments[0] === "zh" ? "zh" : "en";
  const toolIndex = segments[0] === "zh" ? 1 : 0;
  const toolSlug = segments[toolIndex] === "tools" ? segments[toolIndex + 1] : undefined;

  return {
    page: pathname,
    locale,
    toolSlug,
  };
}

function sendMonitoringPayload(
  payload: string,
  nav: { sendBeacon?: Navigator["sendBeacon"] } | undefined,
): boolean {
  if (nav && typeof nav.sendBeacon === "function") {
    const blob = new Blob([payload], { type: "application/json" });
    if (nav.sendBeacon("/api/monitoring/", blob)) return true;
  }

  if (typeof fetch === "function") {
    void fetch("/api/monitoring/", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: payload,
      keepalive: true,
    }).catch(() => {
      // 监控上报失败不应影响用户使用工具。
    });
    return true;
  }

  return false;
}

function errorLike(value: unknown) {
  if (value instanceof Error) {
    return {
      name: value.name,
      message: value.message,
      stack: value.stack,
    };
  }
  return {
    name: "NonError",
    message: typeof value === "string" ? value : JSON.stringify(value),
  };
}

export function createMonitoringClient(options: MonitoringClientOptions = {}) {
  const sampleRate = options.sampleRate ?? WEB_VITAL_SAMPLE_RATE;
  const maxBatchSize = options.maxBatchSize ?? MAX_WEB_VITAL_BATCH_SIZE;
  const maxErrorReports = options.maxErrorReports ?? MAX_ERROR_REPORTS_PER_SESSION;
  const random = options.random ?? Math.random;
  const now = options.now ?? Date.now;
  const getNavigator = options.getNavigator ?? (() => (typeof navigator !== "undefined" ? navigator : undefined));
  const getContext = options.getContext ?? currentContext;
  const send = options.send ?? ((payload: string) => sendMonitoringPayload(payload, getNavigator()));

  let webVitalSampled: boolean | null = null;
  const bufferedVitals = new Map<string, WebVitalMetricPayload>();
  const sentErrorKeys = new Set<string>();
  let errorReportCount = 0;

  function isSkippedEnvironment() {
    return isAutomatedBrowser(getNavigator());
  }

  function reportMonitoringEvent(event: MonitoringEvent): boolean {
    if (isSkippedEnvironment()) return false;

    const enriched: MonitoringEvent = {
      ...getContext(),
      ...event,
      timestamp: event.timestamp ?? now(),
    };

    if (enriched.type === "web-vital") {
      if (webVitalSampled === null) {
        webVitalSampled = random() < sampleRate;
      }
      if (!webVitalSampled) return false;

      const key = `${enriched.page ?? ""}|${enriched.name ?? enriched.id ?? "metric"}`;
      if (!bufferedVitals.has(key) && bufferedVitals.size >= maxBatchSize) {
        return false;
      }
      bufferedVitals.set(key, {
        page: enriched.page,
        locale: enriched.locale,
        toolSlug: enriched.toolSlug,
        name: enriched.name,
        value: enriched.value,
        rating: enriched.rating,
        id: enriched.id,
        delta: enriched.delta,
        navigationType: enriched.navigationType,
        timestamp: enriched.timestamp,
      });
      return true;
    }

    // 异常类事件保留即时上报，但按会话去重并限额，避免死循环异常打爆接口。
    const errorKey = `${enriched.type}|${enriched.page ?? ""}|${enriched.name ?? ""}|${enriched.message ?? ""}`;
    if (errorReportCount >= maxErrorReports || sentErrorKeys.has(errorKey)) {
      return false;
    }
    sentErrorKeys.add(errorKey);
    errorReportCount += 1;

    return send(JSON.stringify(enriched));
  }

  function flushWebVitals(): boolean {
    if (isSkippedEnvironment() || bufferedVitals.size === 0) {
      bufferedVitals.clear();
      return false;
    }

    const metrics = [...bufferedVitals.values()];
    bufferedVitals.clear();

    const first = metrics[0];
    const batch: WebVitalBatchPayload = {
      type: "web-vital-batch",
      page: first?.page ?? getContext().page,
      locale: first?.locale ?? getContext().locale,
      toolSlug: first?.toolSlug ?? getContext().toolSlug,
      metrics,
      timestamp: now(),
    };
    return send(JSON.stringify(batch));
  }

  function reportClientError(
    type: MonitoringEvent["type"],
    error: unknown,
    extra?: Partial<MonitoringEvent>,
  ): boolean {
    return reportMonitoringEvent({
      type,
      ...errorLike(error),
      ...extra,
    });
  }

  return {
    reportMonitoringEvent,
    reportClientError,
    flushWebVitals,
    bufferedCount: () => bufferedVitals.size,
  };
}

const defaultClient = createMonitoringClient();

export function reportMonitoringEvent(event: MonitoringEvent) {
  return defaultClient.reportMonitoringEvent(event);
}

export function reportClientError(type: MonitoringEvent["type"], error: unknown, extra?: Partial<MonitoringEvent>) {
  return defaultClient.reportClientError(type, error, extra);
}

export function flushWebVitals() {
  return defaultClient.flushWebVitals();
}
