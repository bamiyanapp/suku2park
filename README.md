# suku2park

すくすくぱーくのサイト。

## 公開URL

公開URLは、リポジトリの情報だけでは確定できていない（未確認）。以下は、分かっている事実である。

- 元のWordPressサイトは、`https://suku2park.jp/`である。このリポジトリの`pages/`は、そのサイトのコピーである。
- このリポジトリは、Vercelへデプロイされる。Vercelのプロジェクトは2つある。
  - `suku2park-zi3p`
  - `suku2park-cleu-kk8c`（ルートディレクトリが`pages`）
- どちらのプロジェクトも、PRごとにプレビューURLを作る。PR画面のVercelのコメントから、開ける。
- 本番（`main`・`release`）のURLは、GitHubの記録に残っていない。

### 本番URLの確認方法（スマホ）

1. スマホのブラウザで、Vercelを開く。
2. プロジェクト`suku2park-zi3p`を選ぶ。
3. 「Domains」に表示されたURLが、本番URLである。

確認できたら、このREADMEのこの節へ、本番URLを書く。

## デプロイ

- `main`へのpushで、`deploy_website_main.yml`が、Vercelへ本番デプロイする。
- `release`へのpushで、`deploy_website_release.yaml`が、Vercelへ本番デプロイする。

## 開発

dev-standardsを取り込んでいる。CI成功後に、PRが自動マージされる。詳細は`CLAUDE.md`を参照する。
