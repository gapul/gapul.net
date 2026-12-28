# gapul.net

Astro と標準 CSS で作ったブログ付きのポートフォリオサイト。
静的ビルドは Cloudflare Workers Static Assets で配信する。ターミナル風のデザインは [Ghostty](https://ghostty.org) を参照している。

## 開発

```sh
pnpm install
pnpm dev        # http://localhost:4321
pnpm build      # dist/ に静的ビルド
pnpm preview
pnpm workers:dev
```

## 構成

- `src/pages/index.astro` — トップ(hero / works / blog / links)
- `src/pages/blog/` — ブログ一覧・記事(`/rss.xml`, sitemap あり)
- `src/content/blog/*.md` — 記事(content collection)
- `src/content/works/*.yaml` — 作品データ(title / description / tags / repo / order)
- `src/components/Pane.astro` — 四隅 + のボーダーペイン
- `public/.well-known/matrix/` — Matrix federation の well-known 委任(**消さないこと**。
  apex ドメインの Matrix (@gapul:gapul.net) が壊れる。`public/_headers` で
  Content-Type と CORS を付与)

## Obsidian からのブログ公開

vault(`~/Documents/notes`)のノートに frontmatter を付けて:

```yaml
---
publish: true
slug: my-post        # 推奨(URLになる)
title: 記事タイトル    # 省略時はファイル名
description: 概要     # 省略可
pubDate: 2026-07-08  # 省略時はファイル更新日時(JST)
---
```

取り込み(wikilink 変換 + `![[画像]]` のコピー込み):

```sh
pnpm publish:obsidian
git add -A && git commit && git push
```

`publish: true` を外して再実行すると記事は取り下げられる(`source: obsidian` の
記事だけが対象。手書きの md は触らない)。

### works も Obsidian で管理できる

frontmatter に `type: work` を付けたノートは記事ではなく作品データになる:

```yaml
---
publish: true
type: work
title: DesktopCat        # 省略時はファイル名
description: 一言説明     # 必須
descriptionEn: 英語説明   # 省略可(EN版worksで使用)
tags: [macOS, Swift]     # 省略可
repo: https://github.com/gapul/desktop-cat  # 省略可
url: https://...          # 省略可(デモ等。repoより優先)
order: 1                  # 省略可(表示順、小さいほど上)
---
本文はサイトに出ないので開発メモなど自由に。
```

同じく `pnpm publish:obsidian` → push で反映。`publish: true` を外せば取り下げ。
生成物は `src/content/works/*.yaml`(先頭に generated マーカー付き。手書き yaml は触らない)。

## コンタクトフォーム

日本語と英語のお問い合わせフォームは `POST /api/contact` に送信され、`worker/contact.js` が処理する。送信は Turnstile で検証し、Cloudflare Email Sending と任意の ntfy で配送する。Tor からのアクセスは遮断する。設定は次のリストに示す。

以下のお問い合わせ用ランタイム設定のうち、`PUBLIC_TURNSTILE_SITE_KEY` を除くすべては `cf` デプロイ後も保持されるよう Worker シークレットとして保存してください。ビルド用のサイトキーはビルド変数として設定します。ローカルでのテストには `pnpm workers:dev` と Git 未追跡の `.dev.vars` ファイルを使用します。

- `TURNSTILE_SECRET` — Turnstile のシークレットキー(必須)
- `PUBLIC_TURNSTILE_SITE_KEY` — Turnstile のサイトキー(ビルド時に埋め込み)
- `CF_ACCOUNT_ID` / `EMAIL_API_TOKEN` / `EMAIL_FROM` / `EMAIL_TO` — メール送信用。
  事前に CF dashboard → Email Sending で gapul.net をオンボード(SPF/DKIM/DMARC の
  DNSレコード追加。**既存のメール転送 MX は触らないこと**)し、送信権限トークンを発行
- `NTFY_URL` / `NTFY_TOKEN` — ntfy 通知用(任意併用)

メールと ntfy のどちらか片方でも配送できれば成功扱い。
Turnstile のキーは CF dashboard → Turnstile でウィジェット(ドメイン gapul.net)を
作って発行する。未設定時はテストキー(常にパス)でビルドされる。
honeypot(company フィールド)でも bot は成功を装って捨てる。

## デプロイ

ソースコードは https://git.gapul.net/gapul/gapul.net で管理しています。Forgejo Actions が Node 24 とリポジトリ固定の pnpm でビルドと Worker ルート検証を実行し、`main` ブランチでは `PRODUCTION_DEPLOY_ENABLED` が `true` の場合のみ本番デプロイします。デプロイには `cf` の Worker バージョンを使用し、DNS は Cloudflare で管理します。

### Forgejo Actions 設定
- **Variables**: `PUBLIC_TURNSTILE_SITE_KEY`, `CLOUDFLARE_ACCOUNT_ID`, `PRODUCTION_DEPLOY_ENABLED`
- **Secrets**: `CLOUDFLARE_API_TOKEN`（Cloudflare API トークン）

### プレビュー
プレビュー環境は `workers.dev` 上の `gapul-net-preview` を使用します。
```sh
pnpm workers:build
pnpm exec cf deploy --prebuilt
```

### 動作確認
```sh
node scripts/check-workers.mjs <URL>
```

### 注意: apex ドメイン移行の経緯

2026-07 に apex を CF Tunnel(CT103 Caddy の well-known 配信)から Pages へ切替。
Matrix の well-known は上記の静的ファイルで配信を継続している。
MX/SPF/DKIM レコードには触れないこと(メール転送が生きている)。
