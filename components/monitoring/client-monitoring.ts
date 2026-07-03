"use client";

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

function currentContext() {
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

function postEvent(event: MonitoringEvent) {
  const payload = JSON.stringify({
    ...currentContext(),
    ...event,
    timestamp: Date.now(),
  });

  if (typeof navigator !== "undefined" && typeof navigator.sendBeacon === "function") {
    const blob = new Blob([payload], { type: "application/json" });
    if (navigator.sendBeacon("/api/monitoring/", blob)) return;
  }

  void fetch("/api/monitoring/", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: payload,
    keepalive: true,
  }).catch(() => {
    // 监控上报失败不应影响用户使用工具。
  });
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

export function reportMonitoringEvent(event: MonitoringEvent) {
  postEvent(event);
}

export function reportClientError(type: MonitoringEvent["type"], error: unknown, extra?: Partial<MonitoringEvent>) {
  postEvent({
    type,
    ...errorLike(error),
    ...extra,
  });
}
