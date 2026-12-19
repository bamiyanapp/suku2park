# suku2park

すくすくぱーくのサイト。

## 公開URL

公開先は、GitHub Pagesである。URLは、次のとおりである。

- `https://bamiyanapp.github.io/suku2park/`

元のWordPressサイトは、`https://suku2park.jp/`である。このリポジトリの`pages/`は、そのコピーである。

## デプロイ

- `main`へ`pages/`の変更をpushすると、`deploy_pages.yml`が、GitHub Pagesへ公開する。
- 手動で公開し直す場合は、GitHubの「Actions」から「deploy pages」を選び、「Run workflow」を押す。

### 初回だけ必要な設定（スマホ）

1. GitHubで、このリポジトリの「Settings」を開く。
2. 「Pages」を開く。
3. 「Build and deployment」の「Source」を、「GitHub Actions」にする。

## 開発

dev-standardsを取り込んでいる。CI成功後に、PRが自動マージされる。詳細は`CLAUDE.md`を参照する。

## リポジトリ構成と編集時の注意

- `pages/` は元のWordPressサイトの書き出しコピーである。手で大きく書き換えると、元のサイトとの差分が追えなくなるため、修正は最小限にし、理由をPR本文へ書くこと。
- `dev-standards/` は開発共通基盤のsubmoduleである。このリポジトリ側では直接編集しない。
- 変更はIssueに基づきPRで出す（`CLAUDE.md`参照）。`main`への直接pushはしない。
- 公開内容の確認は、デプロイ後に公開URLで行う。リンク切れや表示崩れは、対象ページのURLを添えてIssueへ記録すること。

## ローカル確認

PRを出す前に、次の3つを実行する。いずれもネットワーク接続は不要である。

- `npm test`: `scripts/` の検査スクリプト自体の単体テスト（隠れたUnicode文字と内部リンクの判定）を実行する。
- `npm run check:hidden-unicode`: 追跡ファイルとファイル名に、目に見えない書式文字が混ざっていないかを確認する（次節）。
- `npm run check:internal-links`: `pages/` の内部リンクが実在するファイルを指しているかを確認する（次々節）。既知のリンク切れは `scripts/check-internal-links.mjs` の `KNOWN_MISSING` で除外されており、件数は実行結果に表示される。除外を増やす場合は、WordPress側の書き出し更新で直るものかを確認してから追加すること。

## 隠れたUnicode文字の確認

RenovateのDependency Dashboard（#24）で「Hidden Unicode characters」の警告が出ている。追跡ファイルとファイル名を調べるには、`npm run check:hidden-unicode` を実行する（`dev-standards/` submoduleとsymlink先は対象外）。2026-12-18の確認では、対象範囲に該当文字は無かったため、警告が続く場合はRenovateのログで対象ファイルを確認すること。

## 内部リンクの確認

`pages/` のHTMLとCSSにある内部リンク（単一引用符のhref・src、srcset、formのaction、videoのposter、CSSのurl()、HTML内の<style>のurl()、自ドメインの絶対URL、metaのcontentにある自ドメインURLを含む）が実在するファイルを指しているかは、`npm run check:internal-links` で確認できる。Unicodeの正規化の違い（NFDとNFC）で、見た目は同じでもファイル名と一致せず404になるリンクがあったため、書き出しを更新したときは実行すること。
