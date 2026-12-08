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

## 2. 正式サイトの配信方式（HANDOVER.mdで確認）
- 正式サイト `https://www.noname.bz/` の公開元は **GitHub Pages**。
- リポジトリ `nonamenonamejp-eng/noname-site`、`main` ブランチ、ルートディレクトリを公開。
- `CNAME` は `www.noname.bz`。
- GitHub Actions workflowはなく、mainへのpushでGitHub Pagesが自動反映する構成。
- したがって、**正式サイトを維持するためにCloudflareをChatGPTへ接続する必要はない**。Cloudflareアプリ連携を追加しなくても、GitHub側の正式ソース管理は進められる。
- Pages設定画面の現在値は本接続から直接取得できていないが、HANDOVER.mdに構成が明記されている。DNS/Pages設定の変更はしない。

## 3. Cloudflareの実際の用途
- 過去の引継ぎ記録では、Cloudflareアカウントを作成し、`tap-dev-test` リポジトリの `main` をCloudflare Pagesへ接続して、`https://tap-dev-test.pages.dev` にDEV TESTページをデプロイした記録がある。
- これは **TAPの試験用Cloudflare Pages** であり、`www.noname.bz` の正式サイト配信とは別系統。
- Cloudflare Dashboard、Pages project、Workers、D1、環境変数、deployment historyの現状は本接続から直接確認できていない。
- Cloudflare専用ChatGPTアプリ/コネクタも確認できていない。これはCloudflareアカウントやPages自体が未設定という意味ではない。
- 現時点の整理：正式サイトはGitHub Pages、DEV TESTはCloudflare Pages。Cloudflareの直接接続は、試験環境の設定変更やログ確認が必要になった時点で行う。現段階で正式サイトのためにCloudflare連携を追加する必要はない。

## 4. noname-siteの実態
- 静的HTML/CSS/バニラJSと画像を中心としたサイト。
- `tap/go/index.html` はクエリの `n` を読み、同じディレクトリの `map.json` から遷移先を取得する。
- `tap/go/map.json` はカード番号と遷移先URLの対応表。
- このリポジトリに `wrangler.toml`、`wrangler.json`、Cloudflare Pages Functions、D1 migration、GitHub Actions workflowは見当たらない。
- `tap/go/index.html` の確認できたコードはGAS APIを直接呼んでいない。ただし、別のGASプロジェクト・別ドメイン・別の計測経路が存在する可能性は残る。GASが不要と結論づけない。
- カード番号・map.json・遷移先を本番で変更しない。

## 5. Supabaseの確認済み構成
Supabase `tap-dev` はACTIVE。ADMIN用 `tap-admin`、顧客用 `tap-customer` Edge Functionが存在し、`tap_private` schemaに店舗・カード・特典・発行特典・使用申請・日次アクセス・監査ログ・管理者情報のテーブルがある。
このSupabaseは現在のnoname-siteリポジトリから参照されていない。少なくともmainの取得済みHTML/JSにSupabase URL/API接続コードは確認できていない。
従って、既存静的サイトとSupabaseは、現時点で一体接続済みとは扱わない。

## 6. 画面ソースの基準（過去の作業履歴照合）
- 直近の作業履歴では、MY STORESは `v04.3` が開発基準、ADMINは `v11.1` が引継ぎ時点の基準と記録されている。
- 一方、今回アクセスできたGitHubの `noname-site` と `tap-dev-test` のmainには、ADMIN v11.1 / MY STORES v04.3の正式原本が含まれていない。
- Library検索で確認できたADMIN HTMLは `tap_admin_v05(1).html`（Ver.0.5）までで、これは最新基準として扱わない。
- MY STORESの旧試作 `tap_mystores_test_v02.html` と12月6日付 `index.html`（localStorageデモ）も存在するが、いずれもv04.3の正式原本とは確認できていない。
- したがって、古い試作を誤って正式版として接続しない。v11.1 / v04.3の原本を回収してからAPIを接続する。

## 7. 開発を止めないための確定ルール
1. `noname-site/main` は正式な既存公開サイトのソースとして保全する。
2. TAPの新機能は、既存カード導線と公開サイトを変更せず、別ディレクトリ/別環境で分離して開発する。
3. Supabase `tap-dev` を新機能の正式データ基盤とし、D1試作を本番データ基盤にしない。
4. CloudflareはTAP DEV TEST専用の試験環境として扱う。必要な操作はCloudflare Pagesの現状確認後に行い、正式サイトのGitHub Pages設定・DNSには触れない。
5. ADMIN v11.1とMY STORES v04.3の正式原本を回収し、Supabase Edge FunctionのAPI契約と照合する。
6. 既存GASの別プロジェクト/デプロイURLが確認できるまで、GASの置換や停止をしない。
7. 本番公開、DNS変更、Workers/Pages設定変更、Supabase本番データ変更は事前承認を得る。

## 8. 次の作業
- 既存Cloudflare Pagesの `tap-dev-test.pages.dev` を試験環境として使えるか、Dashboardでプロジェクト・Git連携・最新デプロイ・環境変数の存在を読み取り確認する。Secretsの値は記録・共有しない。
- 正式ADMIN v11.1とMY STORES v04.3の原本を取得し、画面項目とSupabase Edge Function APIを対応付ける。
- Supabaseのmigration履歴が空のため、現行スキーマを再現可能なSQLとして整理する（作成と本番適用は分離）。
- 分離した非公開プレビュー環境でのみ接続試験を行う。

## 9. この作業で実施していないこと
- main branchへのcommit
- 本番デプロイ・公開
- DNS/Cloudflare設定変更
- D1/Supabaseデータ変更
- GAS変更
- カード番号/転送先変更
- 課金・契約
