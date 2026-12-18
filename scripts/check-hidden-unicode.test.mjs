import assert from "node:assert/strict";
import { test } from "node:test";
import { findHiddenUnicode } from "./check-hidden-unicode.mjs";

test("通常の日本語と絵文字は検出しない", () => {
  assert.deepEqual(findHiddenUnicode("すくすくぱーく🎠\n次の行"), []);
});

test("ゼロ幅文字と双方向制御文字を検出する", () => {
  const hits = findHiddenUnicode("a\u200bb\nc\u202ed");
  assert.deepEqual(hits, [
    { line: 1, codePoint: "U+200B" },
    { line: 2, codePoint: "U+202E" },
  ]);
});
