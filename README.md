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
