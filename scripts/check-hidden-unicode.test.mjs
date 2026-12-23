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

test("ハングルの埋め字を検出する", () => {
  const hits = findHiddenUnicode("a\u115fb\nc\u1160d");
  assert.deepEqual(hits, [
    { line: 1, codePoint: "U+115F" },
    { line: 2, codePoint: "U+1160" },
  ]);
});

test("絵文字の異体字セレクタは検出しない", () => {
  assert.deepEqual(findHiddenUnicode("❤️ ☀️"), []);
});

test("絵文字用以外の異体字セレクタと特殊な書式制御文字を検出する", () => {
  const hits = findHiddenUnicode("a\ufe00b\nc\ufff1d\ne\u{1d173}f\ng\u{13430}h");
  assert.deepEqual(hits, [
    { line: 1, codePoint: "U+FE00" },
    { line: 2, codePoint: "U+FFF1" },
    { line: 3, codePoint: "U+1D173" },
    { line: 4, codePoint: "U+13430" },
  ]);
});
