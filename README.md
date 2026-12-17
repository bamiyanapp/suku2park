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
