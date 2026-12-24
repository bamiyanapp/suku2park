// pages/ のHTMLとCSSにある内部リンク（href・src・data-src・action・poster・srcset、CSSのurl()、
// HTML内の<style>のurl()、自ドメインの絶対URL、metaのcontentにある自ドメインURL）が、
// 実在するファイルを指しているか調べる。
// WordPress書き出し時のUnicode正規化の違い（NFDとNFC）で、見た目は同じでも
// ファイル名と一致せず404になるリンクがあったため、その再発を防ぐ。
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { dirname, join, normalize } from "node:path";

// スキームと属性名は大文字小文字を区別しない（HTTPS:// や HREF= も同じ扱い）
const EXTERNAL = /^(?:https?:)?\/\/|^(?:mailto|tel|data|javascript):|^#/i;
// 自ドメインの絶対URLは、https・http・プロトコル相対（//）のどの書き方でも内部リンクとして調べる
const OWN_ORIGINS = ["https://suku2park.jp", "http://suku2park.jp", "//suku2park.jp"];

/** 自ドメインの絶対URLならパス部分を、そうでなければ null を返す（似た別ドメインは対象外） */
function ownOriginPath(url) {
  const lower = url.toLowerCase();
  for (const origin of OWN_ORIGINS) {
    if (lower === origin) return "/";
    // トップページへクエリ・ハッシュだけが付いた形もルートとして調べる
    if (lower.startsWith(`${origin}?`) || lower.startsWith(`${origin}#`)) return "/";
    if (lower.startsWith(`${origin}/`)) return url.slice(origin.length);
  }
  return null;
}

/**
 * パーセント符号化をほどく。書き出しに「100%.png」のような不正な符号化が
 * 混ざっていても、検査全体が例外で止まらないよう、そのままの文字列を返す
 * （実在しないパスとして、リンク切れ側で報告される）。
 */
function decodePath(path) {
  try {
    return decodeURIComponent(path);
  } catch {
    return path;
  }
}

/**
 * 書き出しに無く、リンク切れとして既知のもの。直すにはWordPress側の書き出し更新が要るため、
 * ここに理由付きで置き、新しいリンク切れだけを失敗にする。書き出しを更新したら見直すこと。
 */
export const KNOWN_MISSING = new Set([
  // metaのog:image等が指すが、書き出しにあるのは32・180・192px版だけ
  "/wp-content/uploads/2023/03/cropped-ロゴ-270x270.png",
  // トップページの装飾画像。書き出しにファイルが無い
  "/wp-content/uploads/2023/03/top-balloon.png",
  // コメント投稿先のWordPressのエンドポイント。静的書き出しには含まれない
  "/wp-comments-post.php",
  // フッターのサイトポリシーと、旧WordPressへのリンク。書き出しにページが無い
  "/site-policy/",
  "/wp",
  // 記事のフィード。書き出しにそのディレクトリが無い
  "/子どもに大人気！お菓子の公園🍭/feed/",
  // HTML内の<style>が指すjinテーマのアイコンフォント。書き出しにテーマが含まれていない
  "/wp-content/themes/jin/font/jin-icons/fonts/jin-icons.ttf",
  "/wp-content/themes/jin/font/jin-icons/fonts/jin-icons.woff",
  "/wp-content/themes/jin/font/jin-icons/fonts/jin-icons.svg",
]);

/** HTMLから内部リンクだけを取り出す（単一引用符、srcset、formのaction、videoのposterも対象） */
export function extractInternalLinks(html) {
  const links = [];
  const add = (rawUrl, { ownDomain = true } = {}) => {
    // ブラウザは属性値の前後の空白を取り除いて解釈するため、検査でも同じにそろえる
    let url = rawUrl.trim();
    // 自ドメインの絶対URLは、内部リンクとして実在を調べる（スキーム・ホストの大文字も同じ）
    const ownPath = ownDomain ? ownOriginPath(url) : null;
    if (ownPath !== null) url = ownPath;
    else if (EXTERNAL.test(url)) return;
    const path = decodePath(url.split("#")[0].split("?")[0]);
    if (path) links.push(path);
  };
  // data-src（遅延読み込みの実画像）も対象にする。data-href等の別属性は拾わない
  for (const match of html.matchAll(/(?<![-\w])(?:href|data-src|src|action|poster)\s*=\s*(?:"([^"]+)"|'([^']+)')/gi)) {
    add(match[1] ?? match[2]);
  }
  // metaのcontent（og:image等）は、自ドメインの絶対URLのときだけ対象にする
  // （viewport等のURLでないcontentを拾わないため）
  for (const match of html.matchAll(/(?<![-\w])content\s*=\s*(?:"([^"]+)"|'([^']+)')/gi)) {
    const url = (match[1] ?? match[2]).trim();
    if (ownOriginPath(url) !== null) add(url);
  }
  // srcsetは「URL 幅w, URL 幅w」の並び。data: URLはカンマを含むため対象外にする。
  // 自ドメインの絶対URLも対象外にする。画像のサイズ違いが書き出しに含まれておらず、
  // 919件がリンク切れになるため（相対URLのsrcsetは従来どおり調べる）
  for (const match of html.matchAll(/(?<![-\w])srcset\s*=\s*(?:"([^"]+)"|'([^']+)')/gi)) {
    // data: URLはカンマを含むため、カンマで割る前に取り除く
    // （割った後の後半が、実在しないリンクとして拾われてしまう）
    const srcset = (match[1] ?? match[2]).replace(/data:[^\s,]+,[^\s]+(?:\s+[\d.]+[wx])?/gi, "");
    for (const candidate of srcset.split(",")) {
      const url = candidate.trim().split(/\s+/)[0];
      if (url && !url.toLowerCase().startsWith("data:")) add(url, { ownDomain: false });
    }
  }
  // HTML内の<style>のurl()（背景画像・フォント等）も、CSSファイルと同じく調べる
  for (const style of html.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/gi)) {
    links.push(...extractCssInternalLinks(style[1]));
  }
  // style属性のurl()（インラインの背景画像等）も調べる。data-style等の別属性は拾わない
  for (const match of html.matchAll(/(?<![-\w])style\s*=\s*(?:"([^"]*)"|'([^']*)')/gi)) {
    links.push(...extractCssInternalLinks(match[1] ?? match[2]));
  }
  return links;
}

/** CSSのurl()と@importの文字列から内部リンクだけを取り出す（引用符なし・単一・二重引用符に対応） */
export function extractCssInternalLinks(css) {
  const links = [];
  // @import "foo.css" の形（url()の形は下の抽出で拾う）
  for (const match of css.matchAll(/@import\s+(?:"([^"]+)"|'([^']+)')/gi)) {
    let url = (match[1] ?? match[2]).trim();
    const ownPath = ownOriginPath(url);
    if (ownPath !== null) url = ownPath;
    else if (EXTERNAL.test(url)) continue;
    const path = decodePath(url.split("#")[0].split("?")[0]);
    if (path) links.push(path);
  }
  for (const match of css.matchAll(/url\(\s*(?:"([^"]+)"|'([^']+)'|([^)]+?))\s*\)/gi)) {
    let url = (match[1] ?? match[2] ?? match[3]).trim();
    const ownPath = ownOriginPath(url);
    if (ownPath !== null) url = ownPath;
    else if (EXTERNAL.test(url)) continue;
    const path = decodePath(url.split("#")[0].split("?")[0]);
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

function* targetFiles(dir) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) yield* targetFiles(path);
    else if (entry.name.endsWith(".html") || entry.name.endsWith(".css")) yield path;
  }
}

function main() {
  const pagesDir = "pages";
  let total = 0;
  let missing = 0;
  let knownMissing = 0;
  for (const filePath of targetFiles(pagesDir)) {
    const text = readFileSync(filePath, "utf8");
    const links = filePath.endsWith(".css") ? extractCssInternalLinks(text) : extractInternalLinks(text);
    for (const link of links) {
      total += 1;
      if (!linkExists(pagesDir, filePath, link)) {
        if (KNOWN_MISSING.has(link)) {
          knownMissing += 1;
          continue;
        }
        missing += 1;
        console.error(`${filePath}: リンク先がありません: ${link}`);
      }
    }
  }
  if (missing > 0) {
    console.error(`内部リンク切れが ${missing} 件あります（全${total}件）。`);
    process.exit(1);
  }
  console.log(
    `内部リンク切れはありません（${total}件を確認。既知のリンク切れ${knownMissing}件は除外、KNOWN_MISSING参照）。`,
  );
}

if (import.meta.url === `file://${process.argv[1]}`) main();
