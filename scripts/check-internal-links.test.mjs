import assert from "node:assert/strict";
import { mkdtempSync, mkdirSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";
import { extractInternalLinks, linkExists } from "./check-internal-links.mjs";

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
