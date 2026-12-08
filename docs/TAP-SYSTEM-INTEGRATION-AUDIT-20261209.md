# TAP™ / noname-site 接続環境確認メモ
調査日：2026-12-09
対象ブランチ：main（調査時点 commit: 6e6b797d744ce680436d884f95f010542f93f8fd）
作業ブランチ：work/tap-supabase-integration-audit
状態：読み取り調査＋本メモのブランチ保存のみ。本番コード・DNS・Cloudflare・Supabase設定は変更していない。

## 1. GitHub接続
- GitHub AppのRepository accessに `noname-site` と `tap-dev-test` が許可されていることをユーザー画面で確認。
- ChatGPT GitHub連携から `noname-site` のmainツリーとファイルを取得できた。
- main commit: `6e6b797d744ce680436d884f95f010542f93f8fd`
- mainは読み取り専用で確認。変更なし。

## 2. noname-siteの実態
- 静的HTML/CSS/JSと画像を中心としたサイト。
- `CNAME` の内容は `www.noname.bz`。
- `tap/go/index.html` はクエリの `n` を読み、同じディレクトリの `map.json` から遷移先を取得する。
- `tap/go/map.json` はカード番号と遷移先URLの対応表。
- このリポジトリに `wrangler.toml`、`wrangler.json`、Cloudflare Pages Functions、D1 migration、GitHub Actions workflowは見当たらない。
- したがって、このリポジトリ単体からCloudflare Pages/Workersが本番配信を担当しているとは確認できない。CNAMEファイルだけでホスティング事業者やDNSプロキシを断定しない。

## 3. TAP既存カード導線の重要な観察
`tap/go/index.html` の実装では、カード番号を `map.json` と照合してURLへ遷移する。確認できた現行コードはGAS APIを直接呼んでいない。
ただし、別のGASプロジェクト・別ドメイン・別の計測経路が存在する可能性は残る。現時点でGASが不要と結論づけない。
カード番号・map.json・遷移先を本番で変更しない。

## 4. Supabaseの確認済み構成（別プロジェクトからの読み取り）
Supabase `tap-dev` はACTIVE。ADMIN用 `tap-admin`、顧客用 `tap-customer` Edge Functionが存在し、`tap_private` schemaに店舗・カード・特典・発行特典・使用申請・日次アクセス・監査ログ・管理者情報のテーブルがある。
このSupabaseは現在のnoname-siteリポジトリから参照されていない。少なくともmainの取得済みHTML/JSにSupabase URL/API接続コードは確認できていない。
従って、既存静的サイトとSupabaseは、現時点で一体接続済みとは扱わない。

## 5. Cloudflare接続に関する結論
- Cloudflare専用のChatGPTアプリ/コネクタ接続は確認できていない。
- ただし、Cloudflare専用コネクタがないことは、Cloudflareが本番環境で使われていない証拠ではない。
- Cloudflare Dashboard、Pages project、Workers、DNS zone、environment variables、deployment historyは未確認。
- GitHub App接続とSupabase接続は確認済み。Cloudflare接続は未確認。
- 既存サイトのホスティングがGitHub PagesなのかCloudflare Pagesなのか、あるいは他の構成なのかは、ダッシュボードまたはDNS/HTTP設定を確認するまで確定しない。

## 6. 開発を止めないための確定ルール
1. `noname-site/main` は正式な既存公開サイトのソースとして保全する。
2. TAPの新機能は、既存カード導線と公開サイトを変更せず、別ディレクトリ/別環境で分離して開発する。
3. Supabase `tap-dev` を新機能の正式データ基盤候補とし、D1試作を本番データ基盤にしない。
4. Cloudflareは既存配信構成を特定した後、必要な場合にPages/Workers連携を整える。先にDNSや公開設定を変更しない。
5. ADMIN Ver.0.10とMY STORESの正式原本がGitHubの2リポジトリに含まれていないため、現時点で画面統合・本番接続を行わない。
6. 既存GASの別プロジェクト/デプロイURLが確認できるまで、GASの置換や停止をしない。
7. 本番公開、DNS変更、Workers/Pages設定変更、Supabase本番データ変更は事前承認を得る。

## 7. 次の作業
- Cloudflare Dashboardで `noname.bz` zoneとPages/Workersプロジェクトの有無を読み取り確認する。
- CloudflareにPages projectがある場合、Git integration repository/branch/build output/domain/environment variablesを確認する。値やSecretは文書に転記しない。
- CloudflareにPages projectがない場合は、GitHub Pages等の実配信元を確認する。
- 正式ADMIN Ver.0.10とMY STORES原本の所在を特定し、Supabase Edge FunctionのAPI契約と照合する。
- 分離したpreview環境でのみ接続試験を行う。

## 8. この作業で実施していないこと
- main branchへのcommit
- 本番デプロイ・公開
- DNS/Cloudflare設定変更
- D1/Supabaseデータ変更
- GAS変更
- カード番号/転送先変更
- 課金・契約
