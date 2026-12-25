"use client";

import { useEffect, useState } from "react";
import { consumeHandoff, handoffToFile } from "@/lib/tool-handoff";

export interface HandoffNotice {
  sourceSlug: string;
  filename: string;
}

// 目标 PDF 工具页挂载时一次性消费纯内存交接文件，并返回来源提示状态。
export function usePdfHandoff(targetSlug: string, onFile: (files: File[]) => void) {
  const [notice, setNotice] = useState<HandoffNotice | null>(null);

  useEffect(() => {
    const payload = consumeHandoff(targetSlug);
    if (!payload) return;
    const file = handoffToFile(payload);
    setNotice({ sourceSlug: payload.sourceSlug, filename: payload.filename });
    onFile([file]);
    // 仅在目标页挂载时消费一次，避免状态变化重复触发。
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [targetSlug]);

  return {
    handoffNotice: notice,
    dismissHandoff: () => setNotice(null),
  };
}
