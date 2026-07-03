"use client";

import { useEffect } from "react";
import { useReportWebVitals } from "next/web-vitals";
import { reportClientError, reportMonitoringEvent } from "@/components/monitoring/client-monitoring";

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
    const onError = (event: ErrorEvent) => {
      reportClientError("runtime-error", event.error || event.message, {
        name: event.filename || event.error?.name,
        message: event.message,
      });
    };

    const onUnhandledRejection = (event: PromiseRejectionEvent) => {
      reportClientError("unhandled-rejection", event.reason);
    };

    window.addEventListener("error", onError);
    window.addEventListener("unhandledrejection", onUnhandledRejection);
    return () => {
      window.removeEventListener("error", onError);
      window.removeEventListener("unhandledrejection", onUnhandledRejection);
    };
  }, []);

  return null;
}
