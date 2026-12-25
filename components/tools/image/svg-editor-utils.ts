export interface SvgHistoryState {
  past: string[];
  present: string;
  future: string[];
}

export interface SvgMinifyStats {
  beforeBytes: number;
  afterBytes: number;
  savedBytes: number;
  savedPercent: number;
}

const utf8Encoder = new TextEncoder();

export function createSvgHistory(initial: string): SvgHistoryState {
  return { past: [], present: initial, future: [] };
}

export function canUndoSvg(state: SvgHistoryState): boolean {
  return state.past.length > 0;
}

export function canRedoSvg(state: SvgHistoryState): boolean {
  return state.future.length > 0;
}

/**
 * 推入新的 SVG 快照到撤销栈；内容未变化时忽略，并限制历史深度防止内存膨胀。
 */
export function pushSvgHistory(state: SvgHistoryState, next: string, maxDepth = 50): SvgHistoryState {
  if (next === state.present) return state;
  const limit = Math.max(1, maxDepth);
  const nextPast = [...state.past, state.present];
  const trimmedPast = nextPast.length > limit ? nextPast.slice(nextPast.length - limit) : nextPast;
  return {
    past: trimmedPast,
    present: next,
    future: [],
  };
}

export function undoSvgHistory(state: SvgHistoryState): SvgHistoryState {
  if (!state.past.length) return state;
  const previous = state.past[state.past.length - 1];
  return {
    past: state.past.slice(0, -1),
    present: previous,
    future: [state.present, ...state.future],
  };
}

export function redoSvgHistory(state: SvgHistoryState): SvgHistoryState {
  if (!state.future.length) return state;
  const next = state.future[0];
  return {
    past: [...state.past, state.present],
    present: next,
    future: state.future.slice(1),
  };
}

export function formatSvgCode(svg: string): string {
  let indent = 0;
  return svg
    .replace(/>\s*</g, ">\n<")
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => {
      if (line.startsWith("</")) indent = Math.max(0, indent - 1);
      const output = `${"  ".repeat(indent)}${line}`;
      if (line.startsWith("<") && !line.startsWith("</") && !line.endsWith("/>") && !line.includes("</")) {
        indent += 1;
      }
      return output;
    })
    .join("\n");
}

export function compactSvgCode(svg: string): string {
  return svg
    .replace(/<!--[\s\S]*?-->/g, "")
    .replace(/>\s+</g, "><")
    .replace(/\s{2,}/g, " ")
    .trim();
}

export function utf8ByteLength(text: string): number {
  return utf8Encoder.encode(text).byteLength;
}

/**
 * 计算 SVG 压缩前后的 UTF-8 字节统计与节省比例。
 */
export function computeSvgMinifyStats(original: string, minified: string): SvgMinifyStats {
  const beforeBytes = utf8ByteLength(original);
  const afterBytes = utf8ByteLength(minified);
  const savedBytes = Math.max(0, beforeBytes - afterBytes);
  const savedPercent = beforeBytes > 0 ? Number(((savedBytes / beforeBytes) * 100).toFixed(1)) : 0;
  return { beforeBytes, afterBytes, savedBytes, savedPercent };
}
