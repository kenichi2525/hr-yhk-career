# `hr.yhk-career.com` — 採用ペンギン｜医療職の採用・定着ラボ

ヘルステック・医療系スタートアップを中心とした、看護師・保健師・助産師（看護職）をはじめとする医療職の「マッチした母集団形成・採用設計・定着支援」ノウハウメディアおよび法人向け相談窓口サイトです。

コンセプト・ビジョン・世界観の詳細は [`docs/brand-concept.md`](docs/brand-concept.md) を参照してください。
母艦サイト [`yhk-career.com`（わたしの轍）](https://yhk-career.com/) と、共通お問い合わせ GAS API・GA4 計測（`G-FE1TVR31XT`）・SEO/AIO エンティティ（`https://yhk-career.com/#person`）で一貫連携しています。

---

## 1. サイト名・ブランド定数

正式名称 **`採用ペンギン｜医療職の採用・定着ラボ`**（英語表記：`Saiyo Penguin`）で構築しています。
名称やサブタイトルを変更する場合は、[`src/config/site.ts`](src/config/site.ts) 冒頭を編集するだけで、全ページのタイトル・ヘッダー・フッター・OGP・JSON-LD・`llms.txt` に一括反映されます。

```ts
export const SITE_NAME = '採用ペンギン';
export const SITE_SUBTITLE = '医療職の採用・定着ラボ';
export const SITE_ENGLISH_NAME = 'Saiyo Penguin';
```

---

## 2. 開発・検証・ビルドコマンド

```bash
# ローカル開発サーバー起動
npm run dev

# Astro / TypeScript 型チェック
npm run check

# 本番静的ビルド（./dist に出力）
npm run build

# ビルド済みサイトのローカルプレビュー
npm run preview
```

---

## 3. ノウハウ記事の追加方法

[`src/content/articles/`](src/content/articles/) 配下に Markdown ファイル（例：`new-article-slug.md`）を追加します。ファイル名がそのまま `/articles/<slug>/` の URL スラッグになります。

```markdown
---
title: "記事タイトル"
description: "記事の要約（120文字前後）"
category: "採用戦略・求人設計" # "採用戦略・求人設計" | "スカウト・採用広報" | "選考・定着"
publishedAt: "2026-12-15"
updatedAt: "2026-12-15"
readingMinutes: 6
tags:
  - "看護師採用"
  - "求人設計"
featured: false
keyTakeaways:
  - "要点1"
  - "要点2"
---

本文を Markdown で記述します。
```

記事を追加してビルドすると、記事一覧・記事詳細・`sitemap-index.xml`・`/llms.txt`・`/llms-full.txt` に自動反映されます。

---

## 4. Cloudflare へのデプロイ手順

本プロジェクトは完全静的出力（`output: 'static'`）であり、[`wrangler.jsonc`](wrangler.jsonc)（Cloudflare Workers Static Assets 準拠）および [`public/_headers`](public/_headers) を同梱しています。

### A. Cloudflare Workers Static Assets でデプロイする場合（推奨）

現在は [`src/worker.ts`](src/worker.ts) により全リクエストへ Basic認証および `X-Robots-Tag: noindex, nofollow` を付与する構成になっています。

```bash
# 初回ログイン（未ログインの場合）
npx wrangler login

# ビルド＆デプロイ
npm run build
npx wrangler deploy

# Basic認証用のSecrets設定（初回・変更時）
npx wrangler secret put BASIC_AUTH_USER
npx wrangler secret put BASIC_AUTH_PASS
```

デプロイ後、Cloudflare ダッシュボードの該当 Worker「Settings」＞「Domains & Routes」からカスタムドメイン **`hr.yhk-career.com`** を割り当ててください（`yhk-career.com` が Cloudflare DNS 管理下にある場合は `wrangler.jsonc` の `routes` 設定でも割り当てられます）。

#### GitHub 連携による自動デプロイ（Cloudflare Workers Builds）

1. GitHub の Private リポジトリに `main` ブランチをプッシュする（[`.github/workflows/ci.yml`](.github/workflows/ci.yml) で型チェック・ビルドの CI も実行されます）
2. Cloudflare ダッシュボード → **Workers & Pages** → **`hr-yhk-career`** → **Settings** → **Build** → **Connect** から対象リポジトリを連携する
3. 以下の設定で保存する：
   - **Production branch**: `main`
   - **Build command**: `npm run build`
   - **Deploy command**: `npx wrangler deploy`
   - **Root directory**: `/`（空欄のまま）

※設定済みの Secrets（`BASIC_AUTH_USER` / `BASIC_AUTH_PASS`）は自動デプロイ後もそのまま維持されます。

#### 本公開時に Basic認証 と `noindex` を解除する方法

1. [`wrangler.jsonc`](wrangler.jsonc) から `"main": "src/worker.ts"` および `"assets"` 内の `"binding": "ASSETS"`, `"run_worker_first": true` を削除する
2. 必要に応じて [`src/worker.ts`](src/worker.ts) を削除（または保持）し、`npm run build && npx wrangler deploy` を実行する

### B. Cloudflare Pages（Git連携）でデプロイする場合

- **Build command**: `npm run build`
- **Build output directory**: `dist`
- **Custom domain**: `hr.yhk-career.com`

---

## 5. `hr.yhk-career.com` 公開後に `yhk-career.com` 側へ反映するチェックリスト

未公開状態でリンクすると 404 となり SEO/AIO に悪影響があるため、**`hr.yhk-career.com` 本番公開後**に `watashi-no-wadachi` 側へ以下を反映してください。

- [ ] `watashi-no-wadachi/public/profile/index.html` の JSON-LD `Person.sameAs` 配列に `"https://hr.yhk-career.com/"` を追加する
- [ ] `watashi-no-wadachi/public/profile/index.html` の実績・活動欄に `hr.yhk-career.com` へのリンクを静かに追加する
- [ ] `watashi-no-wadachi/public/contact/index.html` に、採用支援ノウハウメディアとして `hr.yhk-career.com` への案内リンクを1行添える（※TOPページや `/shiori/` には置かない）
- [ ] `watashi-no-wadachi/public/llms.txt` と `public/llms-full.txt` の「関連メディア」セクションに `https://hr.yhk-career.com/` を追記する
- [ ] Google Search Console（ドメインプロパティ `yhk-career.com`）および GA4（`G-FE1TVR31XT`）で `hr.yhk-career.com` の計測データが合算表示されることを確認する
