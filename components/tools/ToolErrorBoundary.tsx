"use client";

import { Component, type ReactNode } from "react";
import type { Locale } from "@/lib/locale";
import { reportClientError } from "@/components/monitoring/client-monitoring";

type Props = {
  children: ReactNode;
  locale: Locale;
  resetKey: string;
};

type State = {
  hasError: boolean;
};

export default class ToolErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false };

  static getDerivedStateFromError(): State {
    return { hasError: true };
  }

  componentDidCatch(error: Error) {
    reportClientError("tool-error", error, {
      locale: this.props.locale,
      toolSlug: this.props.resetKey.split(":")[1],
    });
  }

  componentDidUpdate(previousProps: Props) {
    // 切换工具或语言后重置错误状态，避免上一个工具的异常挡住新页面。
    if (previousProps.resetKey !== this.props.resetKey && this.state.hasError) {
      this.setState({ hasError: false });
    }
  }

  render() {
    if (this.state.hasError) {
      const isZh = this.props.locale === "zh";
      return (
        <div id="tool-workspace" className="mt-5 rounded border border-red-200 bg-red-50 p-5 md:p-6" role="alert">
          <h2 className="text-xl font-black text-red-950">
            {isZh ? "工具运行时遇到问题" : "The tool ran into a problem"}
          </h2>
          <p className="mt-2 text-sm leading-6 text-red-800">
            {isZh
              ? "请刷新页面后重试。如果问题持续存在，可以先尝试同类工具或缩小输入文件。"
              : "Refresh the page and try again. If it keeps happening, try a related tool or reduce the input size."}
          </p>
          <button
            type="button"
            onClick={() => this.setState({ hasError: false })}
            className="mt-4 min-h-11 rounded bg-red-700 px-4 py-2 text-sm font-bold text-white hover:bg-red-800"
          >
            {isZh ? "重新打开工作区" : "Reopen workspace"}
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}
