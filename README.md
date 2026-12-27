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
git add -A && git commit && git push   # Workers Builds 接続後は main への push で公開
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

本番環境は現在 Pages で運用しており、GitHub の認可と apex ドメインの切り替えは未完了です。GitHub Actions では `pnpm workers:build --env production` と `cf` のドライランを実行し、ローカルでの HTTP チェックを行っています。

### プレビュー環境のデプロイと確認

`pnpm workers:build` に続けて `pnpm exec cf deploy --prebuilt` を実行し、保存済みビルドを workers.dev の `gapul-net-preview` にデプロイする。デプロイ後は `node scripts/check-workers.mjs <URL>` で検証する。フォーム配送のテストにはプレビューのホスト名を許可した別の Turnstile ウィジェットを使い、対応する公開鍵とシークレットを設定する。日英両言語とメール配送をテストする。

### Workers Builds の設定

Workers Builds は GitHub App を使って `gapul/gapul.net` の `main` ブランチを `gapul-net` Worker に接続して構成します。`package.json` で `pnpm 11.9.0` を固定しており、Node 24 を使用したうえでビルド変数に `SKIP_DEPENDENCY_INSTALL=1` と `PUBLIC_TURNSTILE_SITE_KEY` を設定します。ビルドコマンドには `pnpm install --frozen-lockfile && pnpm workers:build --env production`、デプロイコマンドには `pnpm exec cf deploy --prebuilt --mode production` を指定し、ドメイン切り替えの確認が取れてから Git 自動デプロイを有効化してください。なお、ローカル CI ではすでにビルドを検証済みですが、Workers Builds 側の接続は保留中です。

### 本番ドメインの切り替え

切り替えの際は現在の Pages のドメイン設定と DNS レコードを記録したうえで、Pages からドメインを切り離して Workers に接続します。メールの DNS 設定はそのまま維持し、ロールバック用に Pages は残しておきます。

### 注意: apex ドメイン移行の経緯

2026-07 に apex を CF Tunnel(CT103 Caddy の well-known 配信)から Pages へ切替。
Matrix の well-known は上記の静的ファイルで配信を継続している。
MX/SPF/DKIM レコードには触れないこと(メール転送が生きている)。
