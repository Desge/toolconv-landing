// 页面 meta description 长度整理：优先保留完整句子，避免在单词或句子中间硬截断。
const SENTENCE_END = /[.!?。！？]/u;

export function clampMetaDescription(text: string, maxLength = 160): string {
  const normalized = text.replace(/\s+/g, " ").trim();
  if ([...normalized].length <= maxLength) return normalized;

  const sentences: string[] = [];
  let current = "";
  for (const char of normalized) {
    current += char;
    if (SENTENCE_END.test(char)) {
      sentences.push(current.trim());
      current = "";
    }
  }
  if (current.trim()) sentences.push(current.trim());

  let result = "";
  for (const sentence of sentences) {
    const separator = result && !/[。！？]$/u.test(result) ? " " : "";
    const candidate = `${result}${separator}${sentence}`;
    if ([...candidate].length > maxLength) break;
    result = candidate;
  }
  if (result.length > 0) return result;

  // 首句超过上限时才退回到词边界截断；中文等无空格文本按字符上限截断。
  const chars = [...normalized];
  let slice = chars.slice(0, maxLength - 1).join("");
  const lastSpace = slice.lastIndexOf(" ");
  if (lastSpace > maxLength * 0.6) slice = slice.slice(0, lastSpace);
  return `${slice.replace(/[\s,;:，；：、-]+$/u, "")}…`;
}
