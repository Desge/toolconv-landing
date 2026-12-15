"use client";

import { useEffect } from "react";
import { useReportWebVitals } from "next/web-vitals";
import { flushWebVitals, reportClientError, reportMonitoringEvent } from "@/components/monitoring/client-monitoring";
import { isAutomatedBrowser } from "@/lib/monitoring-bot";

export default function ClientTelemetry() {
  useReportWebVitals((metric) => {
    reportMonitoringEvent({
      type: "web-vital",
      name: metric.name,
      id: metric.id,
      value: metric.value,
      delta: metric.delta,
      rating: "rating" in metric && typeof metric.rating === "string" ? metric.rating : undefined,
      navigationType: "navigationType" in metric && typeof metric.navigationType === "string" ? metric.navigationType : undefined,
    });
  });

  useEffect(() => {
    // 无头浏览器与爬虫环境直接跳过监听注册，零额外开销与请求。
    if (isAutomatedBrowser()) return;

    const onError = (event: ErrorEvent) => {
      reportClientError("runtime-error", event.error || event.message, {
        name: event.filename || event.error?.name,
        message: event.message,
      });
    };

    const onUnhandledRejection = (event: PromiseRejectionEvent) => {
      reportClientError("unhandled-rejection", event.reason);
    };

    const onPageHide = () => {
      flushWebVitals();
    };

    const onVisibilityChange = () => {
      if (document.visibilityState === "hidden") {
        flushWebVitals();
      }
    };

    window.addEventListener("error", onError);
    window.addEventListener("unhandledrejection", onUnhandledRejection);
    window.addEventListener("pagehide", onPageHide);
    document.addEventListener("visibilitychange", onVisibilityChange);
    return () => {
      window.removeEventListener("error", onError);
      window.removeEventListener("unhandledrejection", onUnhandledRejection);
      window.removeEventListener("pagehide", onPageHide);
      document.removeEventListener("visibilitychange", onVisibilityChange);
    };
  }, []);

  return null;
}
