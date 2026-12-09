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
- 直近の作業履歴では、MY STORESは `v04.3` が開発基準、ADMINは `Ver.0.10` が引継ぎ時点の基準と記録されている。
- 一方、今回アクセスできたGitHubの `noname-site` と `tap-dev-test` のmainには、ADMIN Ver.0.10 / MY STORES v04.3の正式原本が含まれていない。
- Library検索で確認できたADMIN HTMLは `tap_admin_v05(1).html`（Ver.0.5）までで、これは最新基準として扱わない。
- MY STORESの旧試作 `tap_mystores_test_v02.html` と12月6日付 `index.html`（localStorageデモ）も存在するが、いずれもv04.3の正式原本とは確認できていない。
- したがって、古い試作を誤って正式版として接続しない。Ver.0.10 / v04.3の原本を回収してからAPIを接続する。

## 7. 開発を止めないための確定ルール
1. `noname-site/main` は正式な既存公開サイトのソースとして保全する。
2. TAPの新機能は、既存カード導線と公開サイトを変更せず、別ディレクトリ/別環境で分離して開発する。
3. Supabase `tap-dev` を新機能の正式データ基盤とし、D1試作を本番データ基盤にしない。
4. CloudflareはTAP DEV TEST専用の試験環境として扱う。必要な操作はCloudflare Pagesの現状確認後に行い、正式サイトのGitHub Pages設定・DNSには触れない。
5. ADMIN Ver.0.10とMY STORES v04.3の正式原本を回収し、Supabase Edge FunctionのAPI契約と照合する。
6. 既存GASの別プロジェクト/デプロイURLが確認できるまで、GASの置換や停止をしない。
7. 本番公開、DNS変更、Workers/Pages設定変更、Supabase本番データ変更は事前承認を得る。

## 8. 次の作業
- 既存Cloudflare Pagesの `tap-dev-test.pages.dev` を試験環境として使えるか、Dashboardでプロジェクト・Git連携・最新デプロイ・環境変数の存在を読み取り確認する。Secretsの値は記録・共有しない。
- 正式ADMIN Ver.0.10とMY STORES v04.3の原本を取得し、画面項目とSupabase Edge Function APIを対応付ける。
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


## 10. 2026-12-09 追加確認：Supabase実環境の読み取り監査
対象project：`tap-dev`（ref `qookafopsvbpmgebpdge`）
- Project status：`ACTIVE_HEALTHY`、region `ap-northeast-1`。
- Edge Functions：`tap-admin` ACTIVE v4、`tap-customer` ACTIVE v2。両方とも `verify_jwt=false`。tap-adminは関数内でBearer tokenを `auth.getUser` に検証し、admin membershipを確認している。tap-customerは入力検証後、service role keyで許可されたRPCだけを呼ぶ構成。
- `tap_private` に stores、cards、benefits、issued_benefits、use_requests、access_daily、audit_logs、admin_users の8テーブルを確認。RLSは全テーブルで有効。
- `tap_private` のRLS policyは0件。これはRLS有効＋policyなしの状態であり、通常のAPI経由アクセスは拒否される構成。ただしSECURITY DEFINER関数の内部認可とEXECUTE権限が実際の境界になるため、関数単位の監査が必要。
- Supabase migration履歴は空（0件）。現在のスキーマがMigration管理されていないため、再現・復旧可能性に問題がある。
- 公開schemaにある `tap_admin_*` RPC群はSECURITY DEFINERかつauthenticatedにEXECUTE権限あり。主要な管理操作関数には `tap_private.is_admin()` の確認が含まれていることを一部関数定義で確認。ただし全RPCの認可・引数検証・例外処理を個別監査する必要がある。
- Supabase Security Advisor：`public.rls_auto_enable()` がanon/authenticatedから実行可能なSECURITY DEFINERとして警告。管理RPC群にもauthenticated実行可能なSECURITY DEFINER警告。RLS未設定ではなく、関数公開範囲・実装の検証が論点。
- 追加警告：漏洩パスワード保護が無効。外部公開前にAuth設定の検討が必要。
- パフォーマンス警告：5つの外部キーにカバリングインデックスがない。初期段階では優先度は低いが、アクセス増加前に整理する。
- 既存Edge Functionのソースを読み取り取得。コードの公開・変更・再デプロイはしていない。
- DBへの書き込み、migration適用、Function更新、Auth設定変更は一切していない。

## 11. 2026-12-09時点の進捗と判断
- 完了：GitHub main現状確認、専用作業ブランチ作成、監査メモを作業ブランチにcommit、Supabase project・schema・RLS・RPC・Edge Functionの読み取り監査。
- 未完了：ADMIN Ver.0.10原本とMY STORES正式最新版のソース回収。検索で確認できたMY STORESは旧試作のみ、ADMINはVer.0.5のみで、正式基準版の原本を今回のLibrary/Project検索では発見できなかった。
- 未完了：Cloudflare Dashboardの現状確認、既存GASの実体・計測仕様確認、正式画面とAPIの接続、端末実機テスト。
- よって「Supabase接続済み」「TAP全体統合済み」とは表現しない。Supabaseプロジェクトと関数が存在すること、管理画面・顧客画面がまだ接続されていないことを分けて扱う。
- 次に着手するのは、SQL migrationの再現可能なスナップショット作成（GitHub作業ブランチ内に保存。DB適用はしない）と、全RPCの認可/原子的使用確定ロジック監査。正式画面ソースがない限りUI統合は進めない。


## 12. RPC権限・使用確定ロジックの一次確認
- 公開schemaの管理RPC 16件はSECURITY DEFINER、EXECUTEはauthenticatedに付与、anonには付与なし。取得した定義を横断検索した範囲では、全管理RPCに `tap_private.is_admin()` の認可チェックが含まれる。
- 顧客RPC 7件はanon/authenticatedに直接EXECUTE権限なし。顧客Edge Functionからservice_roleで呼び出す構成。
- `tap_private.is_admin()` は `auth.uid()` と `tap_private.admin_users` の照合。
- 承認カード発行・再発行は32byte乱数トークンを生成し、DBにはSHA-256ハッシュを保存。再発行時は旧カードを無効化し、履歴を記録する実装を確認。
- `tap_customer_request` は対象発行特典をFOR UPDATEし、店舗有効性を確認してから使用申請する。
- ただし、`tap_customer_confirm` と内部 `tap_private.confirm_use` の全分岐、期限、店舗一致、リクエスト状態、トークン比較、二重確定の原子性は未監査。現段階で「使用確定の安全性検証済み」としない。
- `public.rls_auto_enable()` はCREATE TABLE等を検知してpublic schemaの新規テーブルにRLSを有効化するevent trigger function。Advisorの警告は出ているが、実際の公開RPCとして呼び出せるかは別途権限・トリガー設定を確認する。未変更。


## 13. 2026-12-09 追加確認：顧客利用フローのDBロジック詳細
### 使用申請
`tap_private.request_use` は以下を実施：
- holder hashの形式（64桁hex）を検証。
- 対象issued_benefitをholder hashとIDで検索しFOR UPDATE。
- used_at、valid_from、valid_untilを検証。
- 期限切れpendingをexpiredへ変更。
- 新しいpending requestを作成し、有効期限を最大5分（特典期限が先なら特典期限まで）に設定。
- `one_pending_request` の部分ユニークインデックスが同一issued benefitのpending重複を防ぐ。
- issued_benefit行のロックにより、同じ特典の同時申請を直列化する。

### 使用確定
`tap_private.confirm_use` は以下を実施：
- holder hash一致のissued_benefitをFOR UPDATE。
- 同じissued benefit・request hash・pending状態のrequestをFOR UPDATE。
- 同じ店舗に属し、kind=approval、activeな承認カードとactiveな店舗をtoken hashで照合しFOR SHARE。
- used_at未設定、valid_from到達済み、valid_until未超過、request expires_at未超過を確認。
- 同一トランザクション内でissued_benefits.used_at、request.status='confirmed'、confirmed_at、approval_card_idを更新し、audit_logsへ記録。
- issued_benefit行ロックとpending request状態確認により、同じ発行特典の二重確定はDB上で直列化・拒否される構造。
- 以上は関数定義の静的確認であり、並列負荷試験や実機試験を通過したという意味ではない。

### 追加確認事項
- `tap_customer_request` wrapperはissued_benefitのholder hash確認後、店舗activeを確認し、内部request_useを呼ぶ。
- `tap_customer_confirm` wrapperは内部confirm_useを呼ぶ。店舗一致・承認カード有効性・期限確認は内部関数に存在。
- 顧客Edge Functionは64桁hexのholder/request/approval tokenを受け取りSHA-256 hash化してからRPCへ渡す。生トークンはDBへ渡さない。
- `tap-customer` Edge Functionは公開POST、CORS `Access-Control-Allow-Origin: *`、body上限4096 bytes。actionはstore/list/mine/acquire/request/cancel/confirmに限定。
- 取得したEdge FunctionソースにはIP/カード単位のrate limit、濫用検知、Origin allowlist、retry/backoff制御が見当たらない。NFCカード番号・公開APIの推測/連打対策が不足する可能性がある。これは現時点で攻撃や漏えいが起きた証拠ではない。
- `tap-admin` Edge FunctionはBearer JWTとadmin membershipを検証してrole=adminを返す認証確認エンドポイントであり、取得したv4ソース内に管理CRUDのルーティングはない。管理CRUDは公開schemaのSECURITY DEFINER RPCを別途呼び出す設計と見られる。正式ADMIN画面の接続コードで実際の呼び出し経路を確認する必要がある。

## 14. 実装判断（次工程）
1. DBの使用申請・確定ロジックは静的コード上、二重確定を防ぐ行ロックと状態遷移が実装されている。直ちに書き換える必要はない。
2. 本番前の最優先セキュリティ改善候補は顧客Edge Functionのrate limitと濫用防止。カード番号やtokenの推測を前提とした負荷・列挙テストを分離環境で実施する。
3. `tap-customer`のCORS `*` は公開カードからのブラウザ利用という要件との兼ね合いで設計する。Origin allowlistだけでは非ブラウザ攻撃を防げないため、rate limitと合わせて決める。
4. `tap-admin` は単なる認証確認か、将来管理APIのgatewayとするかを決める。現時点で機能を増やさず、正式ADMIN画面の実装方式を確認してから統一する。
5. これらの変更は作業ブランチ・DEV環境で設計・テストし、現行Supabase本番相当環境の関数は未変更のまま保護する。


## 15. 2026-12-09 実装アダプター作成
- 作業ブランチに `tap-dev/js/tap-api.js` を追加。Supabase `tap-customer` の7アクションとADMIN RPC群を呼び出す薄いクライアントアダプター。
- 顧客側はholder tokenを端末内保存し、使用申請tokenをサーバー呼び出し前に保存して、通信結果が不明な場合に申請tokenを失わないようにした。承認tokenはリクエスト時だけ送信し保存しない。
- ADMIN側は既存Supabase JSクライアントを受け取り、Authユーザー確認と `tap_check_admin` 後にADMIN RPCを呼ぶ。service_roleキーはブラウザに渡さない。
- これは未接続の開発アダプターであり、ADMIN Ver.0.10/MY STORES v04.3画面にはまだ組み込んでいない。ブラウザ実機・NFC・ネットワーク障害テストは未実施。mainへのmerge・deployなし。
- 追加ファイル `docs/TAP-SUPABASE-SCHEMA-INVENTORY-20261209.md` はlive DEVの列・制約・index・function一覧を読み取り記録したもの。実行可能なmigrationやバックアップではない。
- 追加ファイル `docs/TAP-SUPABASE-API-CONTRACT-20261209.md` はEdge Function actionとRPC署名の対応表。


## 16. 2026-12-09 実装アダプターのモック検証
- `tap-dev/js/tap-api.js` の実ソースを読み込み、mock fetch / mock storage / mock Supabase clientで13項目の振る舞いを検証。13/13 pass。
- 検証項目：暗号学的トークン形式、store/list payload、holder token永続化、acquire payload、request tokenの通信前保存、通信不明時のpending保持、確定4xx時のpending破棄、二重pending拒否、confirm payloadと成功時破棄、cancel payloadと成功時破棄、入力形式検証、ADMIN session必須、非ADMIN拒否、ADMIN RPC呼び出し。
- テストファイル `tap-dev/tests/tap-api.test.mjs` と `tap-dev/package.json` を追加。Node.js 20+ で `cd tap-dev && npm test` により再実行可能。
- 上記13/13はこのセッションのV8実行環境でモック検証した結果。Node CLIでの `npm test` 実行、実ブラウザ、Supabase実接続、NFC、並列アクセス、Android/iPhone実機の検証は未実施。
- `tap-dev/README.md` にDEV専用・secret key禁止・本番接続禁止条件を記載。

## 17. 公式サイト側の更新との分離確認
- 2026-12-09にmainは `4a2ce7835baf4ea070c7d242db0c430e1d95c9be` に進み、`site-common.css` の色指定変更1件が追加された。
- TAP開発ブランチは当該mainより1 commit behind。compare結果では、開発ブランチの追加・変更ファイルは `docs/` と `tap-dev/` のみ。公式サイト6ページ、`site-common.css`、`tap/`、`tap.html` に変更差分なし。
- 公式サイト側の変更は別担当が継続中のため、現段階でmainへのmerge/PR/公開はしない。統合が必要になった時点で最新mainを取り込み、変更対象を再確認する。


## 18. 2026-12-09 正式画面ソースの追加探索結果
- 過去チャット検索ではADMIN Ver.0.10の成果物名 `tap_admin_v10.html` と2026-12-07の作成完了記録を確認。ダウンロードリンクが過去に提示されていた記録も確認した。
- ただし現在の作業コンテナ、会話添付、Library、Project files、接続済みGitHub 2リポジトリを検索した範囲では、当該HTMLの実ファイル・バイト列・保存場所を回収できていない。Ver.0.5しか代替ファイルとして取得できず、これは使用しない。
- MY STORESについて、秘書室マスターはVer.0.2のAndroid 12/12ローカル検証を記録。別の直近会話要約ではv04.3が開発基準とされているが、正式な作成・承認記録、正確なファイル名、添付ID、保存場所、ソース本文は検索で回収できなかった。Ver.0.2やgeneric index.htmlは代替として使用しない。
- よって、画面統合は引き続きブロック。これは単なるGitHub接続不足ではなく、画面正本の実ファイルが現作業領域で回収不能という問題。DB/API側の独立開発・テストは継続可能。


## 19. 2026-12-09 Supabase security issue再確認
- Supabase `get_issues(type=all,severity=warning)` はsecurity/performance/health各check complete。warningはSECURITY DEFINER関数のEXECUTE権限とAuth漏えいパスワード保護OFF。
- public schemaの `tap_admin_*` は15件。15/15件がSECURITY DEFINERで、15/15件の関数定義に `is_admin()` を含むことをSQL catalogで確認。authenticatedにEXECUTE権限があること自体は、関数内admin membership checkとセットの設計。ただし実JWTで非admin拒否を試験するまでは実証完了としない。
- `public.rls_auto_enable()` はSECURITY DEFINER、search_path=pg_catalog、RETURNS event_trigger。enabled event trigger `ensure_rls`（ddl_command_end）の実行関数。linterはanon/authenticated EXECUTEを警告。通常のREST RPCとして呼び出せるか未確認。event trigger動作を壊す可能性があるため、ACLは変更しない。
- Auth leaked password protectionがOFF。管理者がpassword loginを使う場合は有効化を推奨するが、Auth設定変更は未実施。
- 詳細を `tap-dev/SECURITY-LINTER-REVIEW.md` に記録。
- この監査中、Supabase DB/Edge Functions/Auth、Cloudflare、DNS、GAS、本番カードは未変更。
- GitHub mainは `4a2ce7835baf4ea070c7d242db0c430e1d95c9be`。開発ブランチは公式サイト側変更1 commit分behind。compare結果の開発ブランチ差分は `docs/` と `tap-dev/` のみで、公式サイト6ページ、`site-common.css`、`tap/`、`tap.html` には差分なし。mainへのmerge/PRは未実施。


## 20. 2026-12-09 GitHub ActionsによるNode.jsテスト実行
- `.github/workflows/tap-dev-tests.yml` を開発ブランチに追加。対象は `work/tap-supabase-integration-audit` の `tap-dev/**` のpushと、`tap-dev/**` を含むpull_request。
- GitHub Actions run #1（48209600113）：success。
- 追加で顧客側6ケース（mine token、pending期限切れ、approval token入力検証、壊れたJSON応答）およびADMIN側2ケース（benefit RPC引数マッピング、RPC error伝播）を追加し、テストを11件から17件へ拡張。
- GitHub Actions run #2（48209770462）：success。Node.js 20環境で `npm test` 完了。ローカルV8でのモック確認に加え、GitHub-hosted runner上でテストスイートが実行できることを確認。
- これはmock単体テストの成功であり、実Supabaseへの接続、実アカウント権限、NFC、ブラウザ・端末、同時アクセス、負荷試験を通過した意味ではない。
- GitHub Actions workflowは開発ブランチにのみ追加。mainへのmerge/PR、GitHub Pages公開、本番反映なし。


## 21. 2026-12-09 Edge Function契約照合と追加テスト
- 現行Supabase `tap-customer` v2 / `tap-admin` v4 のソースを再取得し、アダプターのaction名・JSONキー・公開ヘッダー・UUID/token/card形式を照合。
- Customer adapterの `store/list/mine/acquire/request/cancel/confirm` はEdge Functionのswitch/action名と一致。request/cancel/confirmでholder/request tokenを送る構造、confirmでapproval tokenを送る構造も一致。
- Edge Functionは生tokenをSHA-256 hash化してRPCへ渡し、DBに生tokenを渡さない構造を確認。adapterはapproval tokenを保存しない。
- 追加テスト3件：requestのHTTP 500でpending token保持、cancel失敗時にpending保持、confirm失敗時にpending保持。
- GitHub Actions run #3（48209964056）：success。Node.js 20で全20テスト成功。
- run #1（48209600113）success、run #2（48209770462）success、run #3（48209964056）success。
- ここまでの20件はmock単体テスト。実Edge Functionへの実HTTPアクセス、実JWT、実Supabase DB、端末/NFC、競合負荷試験は未実施。


## 22. 2026-12-09 ADMIN操作ごとの認可ゲート強化
- `tap-dev/js/tap-api.js` のADMIN CRUD各メソッドを、実行直前にSupabase Auth `getUser()` と `tap_check_admin` の両方を通す `adminRpc` 経由に変更。
- DB側の各 `tap_admin_*` 関数にも `is_admin()` が残るため、UI/APIアダプターとDBの二重認可。DBチェックは最終権限判定として維持。
- テストを追加：非adminはCRUD RPCに到達する前に拒否、複数操作のたびにユーザー・roleを再確認。
- GitHub Actions run #6（48233849303）：success。ADMINゲート変更を含むテストスイートがNode.js 20で完了。
- この変更はDEV用GitHubブランチのアダプターのみ。Supabase関数/権限/DBは変更していない。

## 23. 2026-12-09 使用申請の通信断時リトライ問題を発見
- 現行 `tap_private.request_use` は、同一request token hashの既存pending行を返す処理がなく、毎回INSERTする。
- `use_requests_request_token_hash_key` はrequest_token_hashのglobal UNIQUE、`one_pending_request` はissued_benefit_idごとのpending UNIQUE。
- よって、サーバーが申請をcommitした後にHTTP応答だけ失われ、同じtokenで再送するとUNIQUE違反になる可能性がある。顧客APIはtokenを保持するが、現DB関数のretry契約は冪等ではない。
- 対応案 `tap-dev/proposals/2026-12-09-request-use-idempotency.sql` を作成。既存の同じtoken・同じissued benefit・有効pendingを返し、期限切れ/取消/確定済みtokenの再利用は拒否する設計。
- SQLは提案のみ。Supabaseに適用していない。別DEVプロジェクトの合成データで同一token再送・異なるtoken競合・期限切れ・取消済み・別特典token再利用を検証するまで適用禁止。
- confirm応答喪失後は同じconfirmを再送するとpendingがなく拒否されるため、顧客UIは `mine` でサーバー状態を再取得し、used状態なら確定済みと表示する必要がある。MY STORES統合時の必須仕様として記録。


## 24. 2026-12-09 ADMIN全RPCマッピングの自動テスト
- ADMIN CRUD adapterの全15 RPCについて、名称・引数マッピングを照合するテストを追加（createStore/createBenefitは既存テストで検証、残り13メソッドを一括検証）。
- ADMIN操作ごとに `getUser()` と `tap_check_admin` が再実行されること、非adminはCRUD RPCへ到達しないことを含め、GitHub Actions run #8（48234230715）がsuccess。
- テスト総数は23件。Node.js 20のGitHub-hosted runnerで `npm test` 完了。
- これはモックによる契約テスト。実ユーザーJWT、実Supabase RPCの認可・CRUD、NFC/実機、負荷・同時アクセス検証は未実施。
- ADMIN adapterの変更は `tap-dev/js/tap-api.js` のみ。DB関数・権限・Auth設定は未変更。
