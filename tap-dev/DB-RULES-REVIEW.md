# TAP™ DB rules vs approved requirements — review notes
基準日：2026-12-09
対象：Supabase `tap-dev` の読み取り監査
状態：差分・未決事項の記録のみ。DB変更なし。

## 1. 既存DBで確認できた整合点
| 承認済み要件 | DB実装 | 判定 |
|---|---|---|
| 同一特典の取得は同一holderにつき1回 | unique index `(benefit_id, holder_token_hash)` | 整合 |
| 複数特典を同時配布 | benefitごとに独立管理 | 整合 |
| 店舗ごとに有効な承認カード1枚 | partial unique index `one_active_approval` | 整合 |
| 再発行時に旧カードを無効化し履歴保持 | issue number、旧カードactive=false、audit_logs | 整合 |
| 表示番号と秘密トークンを分離 | 32-byte random token、SHA-256 hash保存 | 整合 |
| 取得後の条件を維持 | issued_benefitsにtitle/valid_from/valid_until snapshot。発行済み特典があるbenefitの更新・削除を拒否 | 整合 |
| 一時停止・再開・停止 | paused_at / stopped_atと状態遷移関数 | 概ね整合 |
| 5分以内の使用申請・店舗専用承認カードで確定 | request expiry、store/card/token/time確認、行ロック、同一トランザクションでused_atとconfirmed更新 | 静的実装は整合。負荷・実機試験は未実施 |

## 2. 優先度の高い確認事項
### P1 — 固定期限特典に配布終了日時が必須
現行 `tap_admin_create_benefit` と `tap_admin_update_benefit` は `validity_mode='fixed'` の場合、`distribution_end` と `use_end` の両方を必須とする。さらに配布終了日時は利用終了日時以前でなければならない。
- 承認済みマスターで確認できるのは「日数指定・固定期限・無期限を維持」まで。固定期限モードに配布終了日時が必須という決定は確認できない。
- 配布終了を指定せず、特典利用期限だけを固定する運用が必要なら、現行DBは不必要に拒否する。
- 判断：仕様不一致の可能性があるため、ADMIN Ver.0.10の原本を回収して入力UI・挙動と照合するまでDB関数を変更しない。

### P1 — 「併用不可」の会計単位での強制
- 同一holderの同一特典重複取得はDB unique indexで防止される。
- ただし、別々の特典を同一会計で併用不可にするには、会計・注文という単位が必要。現在のスキーマにはcheckout/order entityがなく、併用不可の強制は未実装。
- 代表決裁台帳でも会計単位での強制方法は未確定。UI表示だけで「併用不可」と案内しても不正併用を技術的には防げない。

### P2 — 公開顧客APIの濫用防止
- `tap-customer` にサーバー側rate limit、カード番号列挙対策、濫用監視が見当たらない。
- CORS `*` は公開顧客画面の要件により必要な可能性があるが、攻撃防止にはならない。
- DEV環境でカード探索、連打、トークン再送、異常な同時要求を試験し、サーバー側制限を追加してから公開する。

## 3. その他の確認
- 店舗停止はstore.active、カード停止はcards.active、特典の配布停止はpaused_at/stopped_atで別管理。
- 特典削除は発行済み特典が1件でもあれば拒否。承認済み「発行済み条件を保持」と整合。
- 使用申請・確定はissued_benefits行をFOR UPDATEし、二重確定をDBで直列化する。これは静的コードレビューであり、並列実行テストは別途必要。
- 顧客側は匿名holder tokenを端末保存する設計。機種変更・ブラウザデータ消去時の復元手段はなく、本人確認による回復も行わない。画面で事前説明する。

## 4. 次の対応
1. ADMIN Ver.0.10の正本を回収し、固定期限モードと配布終了日時の仕様を照合。
2. MY STORESの最新承認版を回収し、顧客側の保存・使用申請・承認カード読み取り導線を照合。
3. 会計単位の併用不可を本当に強制する必要があるか、必要なら会計IDをどのシステムから受け取るか決める。
4. サーバー側rate limitと監視をDEV専用環境で実装・試験。
5. 既存tap-devのDB/Edge Functionは未変更のまま保護する。

## 5. 作業制限
この文書作成時点で、既存Supabase project、Edge Functions、GitHub main、Cloudflare、DNS、GAS、実店舗カードに変更を加えていない。
