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

## インセプションデッキ（案）

目的・範囲・前提を10の問いで短くまとめる。各項目は既存情報から書いた案であり、本人の確認を取ってから確定する。確認が取れるまでマージしない。

1. **我われはなぜここにいるのか**: 公園の情報を、探す人が迷わず見つけられるようにするため（案）
2. **エレベーターピッチ**: 公園の情報をまとめたWebサイト。行きたい公園を、スマホで手早く探せる（案）
3. **パッケージデザイン**: スマホで開いてすぐ使えること。説明を読まなくても始められること（案）
4. **やらないことリスト**: 目的から外れた機能の追加。運用の手間が増える仕組み（案）
5. **ご近所さんを探せ**: 利用者と、開発・運用を支える共通基盤（dev-standards）（案）
6. **解決案を描く**: WordPress書き出しの静的サイトとして配信し、リンク切れ等を自動で検査する（案）
7. **夜も眠れなくなる問題**: 本番で動かないこと。利用者のデータや記録が消えること（案）
8. **期間を見極める**: 小さく出して本番で確かめ、必要な分だけ足していく（案）
9. **トレードオフスライダー**: 機能の多さより、壊れにくさと分かりやすさを優先する（案）
10. **何がどれだけ必要か**: 開発と本番確認の時間。外部サービスの利用枠（案）
