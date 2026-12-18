// Renovateの「Hidden Unicode characters」警告（Dependency Dashboard #24）への対応として、
// 追跡ファイルとファイル名に、目に見えない書式文字（ゼロ幅・双方向制御など）が
// 混ざっていないかを調べる。submodule（dev-standards）とsymlink先は対象外。
import { execFileSync } from "node:child_process";
import { lstatSync, readFileSync } from "node:fs";

const HIDDEN = /[\u00ad\u061c\u180e\u200b-\u200f\u202a-\u202e\u2060-\u2064\u2066-\u206f\ufeff]/u;

export function findHiddenUnicode(text) {
  const hits = [];
  text.split("\n").forEach((line, index) => {
    for (const char of line) {
      if (HIDDEN.test(char)) hits.push({ line: index + 1, codePoint: `U+${char.codePointAt(0).toString(16).toUpperCase()}` });
    }
  });
  return hits;
}

function main() {
  const files = execFileSync("git", ["ls-files", "-z"]).toString().split("\0").filter(Boolean);
  let found = 0;
  for (const file of files) {
    for (const hit of findHiddenUnicode(file)) {
      console.error(`${file}: ファイル名に ${hit.codePoint}`);
      found += 1;
    }
    const stat = lstatSync(file, { throwIfNoEntry: false });
    if (!stat?.isFile() || stat.isSymbolicLink()) continue;
    let text;
    try {
      text = readFileSync(file, "utf8");
    } catch {
      continue;
    }
    if (text.includes("\0")) continue; // バイナリ
    for (const hit of findHiddenUnicode(text)) {
      console.error(`${file}:${hit.line}: ${hit.codePoint}`);
      found += 1;
    }
  }
  if (found > 0) {
    console.error(`隠れたUnicode文字が ${found} 件あります。意図したものか確認してください。`);
    process.exit(1);
  }
  console.log(`隠れたUnicode文字はありません（${files.length}ファイルを確認）。`);
}

if (import.meta.url === `file://${process.argv[1]}`) main();
