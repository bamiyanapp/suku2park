// pages/ のHTMLにある内部リンク（href・src）が、実在するファイルを指しているか調べる。
// WordPress書き出し時のUnicode正規化の違い（NFDとNFC）で、見た目は同じでも
// ファイル名と一致せず404になるリンクがあったため、その再発を防ぐ。
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { dirname, join, normalize } from "node:path";

const EXTERNAL = /^(?:https?:)?\/\/|^(?:mailto|tel|data|javascript):|^#/;

/** HTMLから内部リンクだけを取り出す */
export function extractInternalLinks(html) {
  const links = [];
  for (const match of html.matchAll(/(?:href|src)="([^"]+)"/g)) {
    const url = match[1];
    if (EXTERNAL.test(url)) continue;
    const path = decodeURIComponent(url.split("#")[0].split("?")[0]);
    if (path) links.push(path);
  }
  return links;
}

/** リンク先が pages/ の中にあるか（ディレクトリなら index.html） */
export function linkExists(pagesDir, htmlPath, link) {
  const target = link.startsWith("/")
    ? normalize(join(pagesDir, link))
    : normalize(join(dirname(htmlPath), link));
  if (existsSync(target) && statSync(target).isDirectory()) {
    return existsSync(join(target, "index.html"));
  }
  return existsSync(target);
}

function* htmlFiles(dir) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) yield* htmlFiles(path);
    else if (entry.name.endsWith(".html")) yield path;
  }
}

function main() {
  const pagesDir = "pages";
  let total = 0;
  let missing = 0;
  for (const htmlPath of htmlFiles(pagesDir)) {
    for (const link of extractInternalLinks(readFileSync(htmlPath, "utf8"))) {
      total += 1;
      if (!linkExists(pagesDir, htmlPath, link)) {
        missing += 1;
        console.error(`${htmlPath}: リンク先がありません: ${link}`);
      }
    }
  }
  if (missing > 0) {
    console.error(`内部リンク切れが ${missing} 件あります（全${total}件）。`);
    process.exit(1);
  }
  console.log(`内部リンク切れはありません（${total}件を確認）。`);
}

if (import.meta.url === `file://${process.argv[1]}`) main();
