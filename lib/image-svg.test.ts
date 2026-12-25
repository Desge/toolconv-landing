import assert from "node:assert/strict";
import test from "node:test";
import {
  canRedoSvg,
  canUndoSvg,
  compactSvgCode,
  computeSvgMinifyStats,
  createSvgHistory,
  formatSvgCode,
  pushSvgHistory,
  redoSvgHistory,
  undoSvgHistory,
} from "../components/tools/image/svg-editor-utils";

test("SVG undo/redo history tracks states, ignores duplicates, clears future, and caps depth", () => {
  let state = createSvgHistory("<svg>v1</svg>");
  assert.equal(canUndoSvg(state), false);
  assert.equal(canRedoSvg(state), false);

  // 重复内容不入栈
  state = pushSvgHistory(state, "<svg>v1</svg>");
  assert.equal(canUndoSvg(state), false);

  state = pushSvgHistory(state, "<svg>v2</svg>");
  state = pushSvgHistory(state, "<svg>v3</svg>");
  assert.equal(state.present, "<svg>v3</svg>");
  assert.equal(canUndoSvg(state), true);

  state = undoSvgHistory(state);
  assert.equal(state.present, "<svg>v2</svg>");
  assert.equal(canRedoSvg(state), true);

  // 在撤销状态下产生新修改会清空 redo 栈
  state = pushSvgHistory(state, "<svg>v2b</svg>");
  assert.equal(canRedoSvg(state), false);
  assert.equal(state.present, "<svg>v2b</svg>");

  state = undoSvgHistory(state);
  assert.equal(state.present, "<svg>v2</svg>");
  state = redoSvgHistory(state);
  assert.equal(state.present, "<svg>v2b</svg>");

  // 验证最大深度限制
  let capped = createSvgHistory("0");
  for (let i = 1; i <= 10; i += 1) {
    capped = pushSvgHistory(capped, String(i), 3);
  }
  assert.equal(capped.past.length, 3);
  assert.deepEqual(capped.past, ["7", "8", "9"]);
  assert.equal(capped.present, "10");
});

test("compactSvgCode, formatSvgCode, and computeSvgMinifyStats report accurate UTF-8 savings", () => {
  const source = `<svg xmlns="http://www.w3.org/2000/svg">\n  <!-- 注释内容 -->\n  <rect x="0" y="0" width="10" height="10" />\n</svg>`;
  const minified = compactSvgCode(source);
  assert.doesNotMatch(minified, /<!--/);
  assert.match(minified, /><rect/);

  const stats = computeSvgMinifyStats(source, minified);
  assert.ok(stats.beforeBytes > stats.afterBytes);
  assert.equal(stats.savedBytes, stats.beforeBytes - stats.afterBytes);
  assert.ok(stats.savedPercent > 0 && stats.savedPercent < 100);

  const formatted = formatSvgCode(minified);
  assert.match(formatted, /\n  <rect/);
});
