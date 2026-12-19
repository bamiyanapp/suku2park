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

test("タグ文字と表示されない書式文字を検出する", () => {
  const hits = findHiddenUnicode("a\u{e0041}b\nc\u034fd\ne\u3164f");
  assert.deepEqual(hits, [
    { line: 1, codePoint: "U+E0041" },
    { line: 2, codePoint: "U+34F" },
    { line: 3, codePoint: "U+3164" },
  ]);
});

test("絵文字の異体字セレクタは検出しない", () => {
  assert.deepEqual(findHiddenUnicode("❤️ ☀️"), []);
});
