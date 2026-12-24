import assert from "node:assert/strict";
import { mkdtempSync, mkdirSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";
import { extractCssInternalLinks, extractInternalLinks, linkExists } from "./check-internal-links.mjs";

test("内部リンクだけを取り出し、クエリとハッシュを落とす", () => {
  const html = [
    '<a href="events/index.html?x=1#top">a</a>',
    '<a href="https://example.com/">b</a>',
    '<a href="//example.com/x">c</a>',
    '<a href="#top">d</a>',
    '<img src="../wp-content/a%20b.png">',
  ].join("\n");
  assert.deepEqual(extractInternalLinks(html), ["events/index.html", "../wp-content/a b.png"]);
});

test("単一引用符のhref・srcとsrcsetの内部リンクも取り出す", () => {
  const html = [
    "<link href='../wp-content/style.css' rel='stylesheet'>",
    "<script src='../wp-includes/app.js'></script>",
    '<img srcset="../wp-content/a-300.png 300w, https://example.com/a-600.png 600w, ../wp-content/a.png 1024w">',
    "<img srcset='../wp-content/b.png 2x'>",
  ].join("\n");
  assert.deepEqual(extractInternalLinks(html), [
    "../wp-content/style.css",
    "../wp-includes/app.js",
    "../wp-content/a-300.png",
    "../wp-content/a.png",
    "../wp-content/b.png",
  ]);
});

test("実在するファイルとディレクトリのindex.htmlを認め、無いものは認めない", () => {
  const pages = mkdtempSync(join(tmpdir(), "suku2park-"));
  mkdirSync(join(pages, "events"));
  writeFileSync(join(pages, "events", "index.html"), "");
  const htmlPath = join(pages, "index.html");
  assert.equal(linkExists(pages, htmlPath, "events/index.html"), true);
  assert.equal(linkExists(pages, htmlPath, "events"), true);
  assert.equal(linkExists(pages, htmlPath, "/events/index.html"), true);
  assert.equal(linkExists(pages, htmlPath, "missing/index.html"), false);
});

test("formのactionとvideoのposterの内部リンクも取り出す", () => {
  const html = [
    '<form action="/companies-organizations/#wpcf7-f44">f</form>',
    '<form action="https://suku2park.jp/wp-comments-post.php">g</form>',
    "<video poster='../wp-content/poster.jpg'></video>",
  ].join("\n");
  assert.deepEqual(extractInternalLinks(html), [
    "/companies-organizations/",
    "/wp-comments-post.php",
    "../wp-content/poster.jpg",
  ]);
});

test("CSSのurl()から内部リンクだけを取り出す", () => {
  const css = [
    '.a { background: url("../img/a.png"); }',
    ".b { background: url('../img/b%20c.png?v=1#x'); }",
    ".c { background: url(https://example.com/c.png); }",
    ".d { background: url(data:image/png;base64,AAAA); }",
    ".e { src: url(fonts/e.woff2); }",
  ].join("\n");
  assert.deepEqual(extractCssInternalLinks(css), ["../img/a.png", "../img/b c.png", "fonts/e.woff2"]);
});

test("自ドメインの絶対URLとmetaのcontentも内部リンクとして取り出す", () => {
  const html = [
    '<a href="https://suku2park.jp/events/">a</a>',
    '<img src="https://suku2park.jp/wp-content/a.png">',
    '<meta property="og:image" content="https://suku2park.jp/wp-content/og.png">',
    '<meta name="viewport" content="width=device-width, initial-scale=1">',
    '<a href="https://example.com/events/">b</a>',
  ].join("\n");
  assert.deepEqual(extractInternalLinks(html), ["/events/", "/wp-content/a.png", "/wp-content/og.png"]);
});

test("CSSのurl()の自ドメイン絶対URLも取り出す", () => {
  const css = '.a { background: url("https://suku2park.jp/wp-content/a.png"); }';
  assert.deepEqual(extractCssInternalLinks(css), ["/wp-content/a.png"]);
});

test("不正なパーセント符号化のリンクでも例外にならず、そのまま取り出す", () => {
  const html = [
    '<img src="../wp-content/100%.png">',
    '<a href="/events/%E3%81">a</a>',
    '<img srcset="../wp-content/50%.png 300w">',
    "<style>.a { background: url('../wp-content/100%.png'); }</style>",
  ].join("\n");
  assert.deepEqual(extractInternalLinks(html), [
    "../wp-content/100%.png",
    "/events/%E3%81",
    "../wp-content/50%.png",
    "../wp-content/100%.png",
  ]);
  assert.deepEqual(extractCssInternalLinks(".a { background: url(fonts/100%.woff2); }"), [
    "fonts/100%.woff2",
  ]);
});

test("HTML内の<style>のurl()も内部リンクとして取り出す", () => {
  const html = [
    "<style>.a { background: url('../wp-content/bg.png'); }</style>",
    '<style type="text/css">@font-face { src: url("https://suku2park.jp/wp-content/font.woff?x=1"); }</style>',
    "<style>.b { background: url(https://example.com/bg.png); }</style>",
    '<a href="/events/">a</a>',
  ].join("\n");
  assert.deepEqual(extractInternalLinks(html), ["/events/", "../wp-content/bg.png", "/wp-content/font.woff"]);
});

test("mailto・tel・javascript・dataのリンクは内部リンクとして取り出さない", () => {
  const html = [
    '<a href="mailto:info@example.com">a</a>',
    '<a href="tel:09000000000">b</a>',
    '<a href="javascript:void(0)">c</a>',
    '<img src="data:image/png;base64,AAAA">',
    '<a href="/events/">d</a>',
  ].join("\n");
  assert.deepEqual(extractInternalLinks(html), ["/events/"]);
});

test("自ドメインのトップページURLはルートとして取り出す", () => {
  const html = [
    '<a href="https://suku2park.jp">a</a>',
    '<a href="https://suku2park.jp/">b</a>',
  ].join("\n");
  assert.deepEqual(extractInternalLinks(html), ["/", "/"]);
});

test("srcsetのdata URLと自ドメイン絶対URLは取り出さない", () => {
  // 自ドメインのsrcsetは、サイズ違いの画像が書き出しに無く大量に
  // リンク切れになるため対象外（check-internal-links.mjsのコメント参照）
  const html = [
    '<img srcset="data:image/png;base64,AAAA 300w, ../wp-content/a.png 600w">',
    '<img srcset="https://suku2park.jp/wp-content/b.png 300w">',
  ].join("\n");
  assert.deepEqual(extractInternalLinks(html), ["../wp-content/a.png"]);
});

test("index.htmlの無いディレクトリへのリンクは実在しないものとする", () => {
  const pages = mkdtempSync(join(tmpdir(), "suku2park-"));
  mkdirSync(join(pages, "events"));
  mkdirSync(join(pages, "about"));
  writeFileSync(join(pages, "about", "index.html"), "");
  const htmlPath = join(pages, "events", "index.html");
  assert.equal(linkExists(pages, htmlPath, "../about"), true);
  assert.equal(linkExists(pages, htmlPath, "../events"), false);
  assert.equal(linkExists(pages, htmlPath, "/about/"), true);
});

test("大文字の属性名・=前後の空白・大文字スキームでも取り出し、data-hrefは拾わない", () => {
  const html = [
    '<A HREF = "/events/">a</A>',
    "<IMG SRC= '../wp-content/a.png'>",
    '<img data-src="https://suku2park.jp/wp-content/lazy.png">',
    '<div data-href="/not-a-link/"></div>',
    '<a href="HTTPS://example.com/">b</a>',
    '<a href="MAILTO:info@example.com">c</a>',
    '<a href="HTTPS://SUKU2PARK.JP/events/">d</a>',
    '<meta property="og:image" CONTENT = "HTTPS://suku2park.jp/wp-content/og.png">',
    '<img SRCSET = "../wp-content/b-300.png 300w">',
  ].join("\n");
  assert.deepEqual(extractInternalLinks(html), [
    "/events/",
    "../wp-content/a.png",
    "/wp-content/lazy.png",
    "/events/",
    "/wp-content/og.png",
    "../wp-content/b-300.png",
  ]);
  assert.deepEqual(
    extractCssInternalLinks(".a { background: URL(HTTPS://suku2park.jp/wp-content/a.png); }"),
    ["/wp-content/a.png"],
  );
});

test("style属性のurl()と@importの文字列も内部リンクとして取り出す", () => {
  const html = [
    '<div style="background-image: url(\'../wp-content/bg.png\')"></div>',
    "<div data-style=\"background: url('../wp-content/not-a-link.png')\"></div>",
    '<div style="background: url(https://example.com/bg.png)"></div>',
  ].join("\n");
  assert.deepEqual(extractInternalLinks(html), ["../wp-content/bg.png"]);
  assert.deepEqual(
    extractCssInternalLinks('@import "theme.css";\n@import url("print.css");\n@import "https://example.com/x.css";'),
    ["theme.css", "print.css"],
  );
});

test("自ドメインのhttp・プロトコル相対URLも内部リンクとして取り出す", () => {
  const html = [
    '<a href="http://suku2park.jp/events/">a</a>',
    '<a href="//suku2park.jp/contact/">b</a>',
    '<a href="//SUKU2PARK.JP/">c</a>',
    '<meta property="og:image" content="//suku2park.jp/og.png">',
    // 似た別ドメインは外部として対象外
    '<a href="https://suku2park.jp.example.com/x">d</a>',
    '<a href="//suku2park.jp.example.com/x">e</a>',
  ].join("\n");
  assert.deepEqual(extractInternalLinks(html).sort(), ["/", "/contact/", "/events/", "/og.png"]);
  assert.deepEqual(extractCssInternalLinks('@import "//suku2park.jp/a.css"; .x{background:url(http://suku2park.jp/b.png)}').sort(), [
    "/a.css",
    "/b.png",
  ]);
});

test("自ドメインのトップページにクエリ・ハッシュが付いた形と前後空白も取り出す", () => {
  const html = [
    '<a href="https://suku2park.jp?from=top">a</a>',
    '<a href="//suku2park.jp#top">b</a>',
    '<a href="  /events/  ">c</a>',
    '<meta property="og:url" content=" https://suku2park.jp?x=1 ">',
    // 似た別ドメインにクエリが付いても対象外
    '<a href="https://suku2park.jp.example.com?x=1">d</a>',
  ].join("\n");
  assert.deepEqual(extractInternalLinks(html), ["/", "/", "/events/", "/"]);
  assert.deepEqual(extractCssInternalLinks('.a{background:url("https://suku2park.jp?x=1")}'), ["/"]);
});
