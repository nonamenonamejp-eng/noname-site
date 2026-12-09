# TAP™ Supabase DEV security-linter review
確認日：2026-12-09
対象project ref：`qookafopsvbpmgebpdge`
実施内容：Supabase issue checks + read-only catalog inspection。設定変更・権限変更・DB変更なし。

## 1. 現在の警告
Supabaseのsecurity issue checkはcomplete。warningは以下。

| 警告 | 件数 | 実際に確認したこと | 判断 |
|---|---:|---|---|
| SECURITY DEFINER function executable by anon | 1 | `public.rls_auto_enable()`。SECURITY DEFINER、search_path=pg_catalog、default ACL。enabled event trigger `ensure_rls`（ddl_command_end）の実行関数 | Event trigger用関数であり、通常のRPCとして呼び出せるかは未検証。linter警告を無視せず、PostgREST/API公開性をDEVで検証する。安易にEXECUTEを剥奪しない（event trigger動作への影響を先に確認） |
| SECURITY DEFINER function executable by authenticated | 17 | 15件の `tap_admin_*` RPCすべてがSECURITY DEFINERかつ関数本文に `is_admin()` を含む。ほかに `tap_check_admin()` と `rls_auto_enable()` | ADMIN RPCのauthenticated EXECUTEは、DB内のadmin membership checkとセットで意図された構成。ただし非admin authenticatedユーザーによる拒否をDEVで実接続テストする |
| Leaked Password Protection disabled | 1 | Supabase Authの漏えいパスワード保護がOFF | 管理者がpassword loginを使う場合は有効化を推奨。Auth設定変更のため、承認後に実施する |

## 2. ADMIN RPCの確認
- `public.tap_admin_*` は15件。
- 15/15件がSECURITY DEFINER。
- 15/15件の関数定義に `is_admin()` チェックが存在。
- これは静的な関数本文の確認であり、実際のJWT・admin/non-adminアカウントを使ったHTTP/RPCテストではない。
- `authenticated` roleにEXECUTEがあることだけで、非adminユーザーが操作可能と判断してはいけない。最終的な認可は各関数内の `is_admin()` で行われる。
- 逆に、画面側のボタン非表示だけでは認可にならない。DB関数側のチェックを維持する。

## 3. rls_auto_enableの確認
- 関数は `RETURNS event_trigger`、`SECURITY DEFINER`、`SET search_path TO pg_catalog`。
- event trigger `ensure_rls` が有効で、DDL終了時に発火する。
- public schemaで新規作成されたtable/partitioned tableにRLSをenableする内容。
- Supabase linterはanon/authenticatedのEXECUTE可能性を警告しているが、event-trigger return typeの関数を通常のPostgREST RPCとして実行可能かは確認できていない。
- 対応方針：まずDEVでREST RPC経由の到達性を読み取り/無害な検証で確認。event triggerの自動RLS機能を壊す可能性があるため、確認前にACLやtriggerを変更しない。

## 4. 今すぐ実行しないこと
- `rls_auto_enable()` のEXECUTE権限変更
- SECURITY DEFINERをSECURITY INVOKERへ一括変更
- ADMIN RPCのEXECUTE権限を一括剥奪
- Authの漏えいパスワード保護設定変更
- これらは現状の警告数だけを理由に一括実施すると、既存ADMIN・DDL運用を壊すおそれがある。

## 5. 次の検証
1. DEVのanon JWTで `rls_auto_enable` のREST RPC到達性を確認（実行可能性だけを判定し、DDLは実行しない）。
2. DEVのauthenticated非adminユーザーでADMIN RPCが拒否されることをHTTP/RPCで確認。
3. DEVのadminユーザーで必要なADMIN RPCだけ成功することを確認。
4. 管理者ログイン方式を確認し、password loginなら漏えいパスワード保護を有効化する変更案を提示して承認を得る。
5. 上記のテスト後にのみ、最小権限への修正migrationを設計する。

## 6. 変更履歴
この確認でSupabase DB、Edge Functions、Auth設定、GitHub main、Cloudflare、DNS、GAS、本番カードには変更なし。
