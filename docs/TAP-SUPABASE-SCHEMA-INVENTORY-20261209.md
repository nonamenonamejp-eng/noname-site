# TAP™ Supabase schema inventory (read-only snapshot)

Captured: 2026-12-09
Project: `tap-dev` (`qookafopsvbpmgebpdge`, `ap-northeast-1`, `ACTIVE_HEALTHY`)
Schema: `tap_private`

 > This is an inspection inventory, not a runnable migration and not a backup. No row data, secrets, auth users, or token values are included. Do not apply it as SQL. The migration history currently returns zero entries.

## Tables and columns

### `tap_private.stores` — RLS enabled
| Column | Type | Default | Nullable / constraints |
|---|---|---|---|
| `id` | uuid | gen_random_uuid() | — |
| `name` | text | — | CHECK length(TRIM(BOTH FROM name)) > 0 |
| `representative_number` | text | — | — |
| `active` | boolean | true | — |
| `created_at` | timestamp with time zone | now() | — |
Primary key: `id`.

### `tap_private.cards` — RLS enabled
| Column | Type | Default | Nullable / constraints |
|---|---|---|---|
| `id` | uuid | gen_random_uuid() | — |
| `store_id` | uuid | — | — |
| `card_number` | text | — | — |
| `kind` | text | — | CHECK kind = ANY (ARRAY['normal'::text, 'approval'::text]) |
| `active` | boolean | true | — |
| `approval_token_hash` | text | — | nullable |
| `issue_number` | integer | — | nullable |
| `created_at` | timestamp with time zone | now() | — |
| `destination_url` | text | — | CHECK destination_url IS NULL OR char_length(destination_url) <= 2048 AND destination_url ~* '^https://[a-z0-9]([a-z0-9.-]*[a-z0-9])?([/:?#]|$)'::text AND destination_url !~ '[[:space:][:cntrl:]]'::text AND strpos(destination_url, chr(92)) = 0 AND strpos(destination_url, '@'::text) = 0; nullable |
Primary key: `id`.

### `tap_private.benefits` — RLS enabled
| Column | Type | Default | Nullable / constraints |
|---|---|---|---|
| `id` | uuid | gen_random_uuid() | — |
| `store_id` | uuid | — | — |
| `title` | text | — | CHECK length(TRIM(BOTH FROM title)) > 0 |
| `distribution_start` | timestamp with time zone | now() | — |
| `distribution_end` | timestamp with time zone | — | nullable |
| `paused_at` | timestamp with time zone | — | nullable |
| `stopped_at` | timestamp with time zone | — | nullable |
| `use_start` | timestamp with time zone | — | nullable |
| `validity_mode` | text | 'days'::text | CHECK validity_mode = ANY (ARRAY['days'::text, 'fixed'::text, 'unlimited'::text]) |
| `validity_days` | integer | 30 | nullable |
| `use_end` | timestamp with time zone | — | nullable |
| `created_at` | timestamp with time zone | now() | — |
Primary key: `id`.

### `tap_private.issued_benefits` — RLS enabled
| Column | Type | Default | Nullable / constraints |
|---|---|---|---|
| `id` | uuid | gen_random_uuid() | — |
| `store_id` | uuid | — | — |
| `benefit_id` | uuid | — | — |
| `holder_token_hash` | text | — | — |
| `title_snapshot` | text | — | — |
| `acquired_at` | timestamp with time zone | now() | — |
| `valid_from` | timestamp with time zone | — | — |
| `valid_until` | timestamp with time zone | — | nullable |
| `used_at` | timestamp with time zone | — | nullable |
Primary key: `id`.

### `tap_private.use_requests` — RLS enabled
| Column | Type | Default | Nullable / constraints |
|---|---|---|---|
| `id` | uuid | gen_random_uuid() | — |
| `issued_benefit_id` | uuid | — | — |
| `store_id` | uuid | — | — |
| `request_token_hash` | text | — | — |
| `status` | text | 'pending'::text | CHECK status = ANY (ARRAY['pending'::text, 'cancelled'::text, 'confirmed'::text, 'expired'::text]) |
| `created_at` | timestamp with time zone | now() | — |
| `expires_at` | timestamp with time zone | — | — |
| `confirmed_at` | timestamp with time zone | — | nullable |
| `approval_card_id` | uuid | — | nullable |
Primary key: `id`.

### `tap_private.access_daily` — RLS enabled
| Column | Type | Default | Nullable / constraints |
|---|---|---|---|
| `card_id` | uuid | — | — |
| `access_date` | date | — | — |
| `access_count` | bigint | 0 | CHECK access_count >= 0 |
Primary key: `card_id`, `access_date`.

### `tap_private.audit_logs` — RLS enabled
| Column | Type | Default | Nullable / constraints |
|---|---|---|---|
| `id` | bigint | — | — |
| `store_id` | uuid | — | nullable |
| `action` | text | — | — |
| `target_id` | uuid | — | nullable |
| `created_at` | timestamp with time zone | now() | — |
Primary key: `id`.

### `tap_private.admin_users` — RLS enabled
| Column | Type | Default | Nullable / constraints |
|---|---|---|---|
| `user_id` | uuid | — | — |
| `created_at` | timestamp with time zone | now() | — |
Primary key: `user_id`.

## Constraints
| Table | Name | Type | Definition |
|---|---|---|---|
| `access_daily` | `access_daily_access_count_check` | c | `CHECK ((access_count >= 0))` |
| `access_daily` | `access_daily_card_id_fkey` | f | `FOREIGN KEY (card_id) REFERENCES tap_private.cards(id)` |
| `access_daily` | `access_daily_pkey` | p | `PRIMARY KEY (card_id, access_date)` |
| `admin_users` | `admin_users_pkey` | p | `PRIMARY KEY (user_id)` |
| `admin_users` | `admin_users_user_id_fkey` | f | `FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE` |
| `audit_logs` | `audit_logs_pkey` | p | `PRIMARY KEY (id)` |
| `audit_logs` | `audit_logs_store_id_fkey` | f | `FOREIGN KEY (store_id) REFERENCES tap_private.stores(id)` |
| `benefits` | `benefits_check` | c | `CHECK (((distribution_end IS NULL) OR (distribution_end > distribution_start)))` |
| `benefits` | `benefits_check1` | c | `CHECK ((((validity_mode = 'days'::text) AND (validity_days IS NOT NULL) AND ((validity_days >= 1) AND (validity_days <= 365)) AND (use_end IS NULL)) OR ((validity_mode = 'fixed'::text) AND (validity_days IS NULL) AND (use_end IS NOT NULL)) OR ((validity_mode = 'unlimited'::text) AND (validity_days IS NULL) AND (use_end IS NULL))))` |
| `benefits` | `benefits_check2` | c | `CHECK (((use_end IS NULL) OR ((use_end > distribution_start) AND ((use_start IS NULL) OR (use_end > use_start)) AND (distribution_end IS NOT NULL) AND (distribution_end <= use_end))))` |
| `benefits` | `benefits_id_store_id_key` | u | `UNIQUE (id, store_id)` |
| `benefits` | `benefits_pkey` | p | `PRIMARY KEY (id)` |
| `benefits` | `benefits_store_id_fkey` | f | `FOREIGN KEY (store_id) REFERENCES tap_private.stores(id)` |
| `benefits` | `benefits_title_check` | c | `CHECK ((length(TRIM(BOTH FROM title)) > 0))` |
| `benefits` | `benefits_validity_mode_check` | c | `CHECK ((validity_mode = ANY (ARRAY['days'::text, 'fixed'::text, 'unlimited'::text])))` |
| `cards` | `cards_approval_token_hash_key` | u | `UNIQUE (approval_token_hash)` |
| `cards` | `cards_card_number_key` | u | `UNIQUE (card_number)` |
| `cards` | `cards_check` | c | `CHECK ((((kind = 'normal'::text) AND (approval_token_hash IS NULL) AND (issue_number IS NULL)) OR ((kind = 'approval'::text) AND (approval_token_hash IS NOT NULL) AND (issue_number IS NOT NULL) AND (issue_number > 0))))` |
| `cards` | `cards_destination_url_check` | c | `CHECK (((destination_url IS NULL) OR ((char_length(destination_url) <= 2048) AND (destination_url ~* '^https://[a-z0-9]([a-z0-9.-]*[a-z0-9])?([/:?#]|$)'::text) AND (destination_url !~ '[[:space:][:cntrl:]]'::text) AND (strpos(destination_url, chr(92)) = 0) AND (strpos(destination_url, '@'::text) = 0))))` |
| `cards` | `cards_id_store_id_key` | u | `UNIQUE (id, store_id)` |
| `cards` | `cards_kind_check` | c | `CHECK ((kind = ANY (ARRAY['normal'::text, 'approval'::text])))` |
| `cards` | `cards_pkey` | p | `PRIMARY KEY (id)` |
| `cards` | `cards_store_id_fkey` | f | `FOREIGN KEY (store_id) REFERENCES tap_private.stores(id)` |
| `cards` | `cards_store_id_issue_number_key` | u | `UNIQUE (store_id, issue_number)` |
| `issued_benefits` | `issued_benefits_benefit_id_holder_token_hash_key` | u | `UNIQUE (benefit_id, holder_token_hash)` |
| `issued_benefits` | `issued_benefits_benefit_id_store_id_fkey` | f | `FOREIGN KEY (benefit_id, store_id) REFERENCES tap_private.benefits(id, store_id)` |
| `issued_benefits` | `issued_benefits_check` | c | `CHECK ((valid_from >= acquired_at))` |
| `issued_benefits` | `issued_benefits_check1` | c | `CHECK (((valid_until IS NULL) OR (valid_until > valid_from)))` |
| `issued_benefits` | `issued_benefits_check2` | c | `CHECK (((used_at IS NULL) OR ((used_at >= valid_from) AND ((valid_until IS NULL) OR (used_at < valid_until)))))` |
| `issued_benefits` | `issued_benefits_id_store_id_key` | u | `UNIQUE (id, store_id)` |
| `issued_benefits` | `issued_benefits_pkey` | p | `PRIMARY KEY (id)` |
| `stores` | `stores_name_check` | c | `CHECK ((length(TRIM(BOTH FROM name)) > 0))` |
| `stores` | `stores_pkey` | p | `PRIMARY KEY (id)` |
| `stores` | `stores_representative_number_key` | u | `UNIQUE (representative_number)` |
| `use_requests` | `use_requests_approval_card_id_store_id_fkey` | f | `FOREIGN KEY (approval_card_id, store_id) REFERENCES tap_private.cards(id, store_id)` |
| `use_requests` | `use_requests_check` | c | `CHECK ((expires_at > created_at))` |
| `use_requests` | `use_requests_check1` | c | `CHECK (((status <> 'confirmed'::text) OR ((confirmed_at IS NOT NULL) AND (approval_card_id IS NOT NULL))))` |
| `use_requests` | `use_requests_issued_benefit_id_store_id_fkey` | f | `FOREIGN KEY (issued_benefit_id, store_id) REFERENCES tap_private.issued_benefits(id, store_id)` |
| `use_requests` | `use_requests_pkey` | p | `PRIMARY KEY (id)` |
| `use_requests` | `use_requests_request_token_hash_key` | u | `UNIQUE (request_token_hash)` |
| `use_requests` | `use_requests_status_check` | c | `CHECK ((status = ANY (ARRAY['pending'::text, 'cancelled'::text, 'confirmed'::text, 'expired'::text])))` |

## Indexes
| Table | Index | Definition |
|---|---|---|
| `access_daily` | `access_daily_pkey` | `CREATE UNIQUE INDEX access_daily_pkey ON tap_private.access_daily USING btree (card_id, access_date)` |
| `admin_users` | `admin_users_pkey` | `CREATE UNIQUE INDEX admin_users_pkey ON tap_private.admin_users USING btree (user_id)` |
| `audit_logs` | `audit_logs_pkey` | `CREATE UNIQUE INDEX audit_logs_pkey ON tap_private.audit_logs USING btree (id)` |
| `benefits` | `benefits_id_store_id_key` | `CREATE UNIQUE INDEX benefits_id_store_id_key ON tap_private.benefits USING btree (id, store_id)` |
| `benefits` | `benefits_pkey` | `CREATE UNIQUE INDEX benefits_pkey ON tap_private.benefits USING btree (id)` |
| `cards` | `cards_approval_token_hash_key` | `CREATE UNIQUE INDEX cards_approval_token_hash_key ON tap_private.cards USING btree (approval_token_hash)` |
| `cards` | `cards_card_number_key` | `CREATE UNIQUE INDEX cards_card_number_key ON tap_private.cards USING btree (card_number)` |
| `cards` | `cards_id_store_id_key` | `CREATE UNIQUE INDEX cards_id_store_id_key ON tap_private.cards USING btree (id, store_id)` |
| `cards` | `cards_pkey` | `CREATE UNIQUE INDEX cards_pkey ON tap_private.cards USING btree (id)` |
| `cards` | `cards_store_id_issue_number_key` | `CREATE UNIQUE INDEX cards_store_id_issue_number_key ON tap_private.cards USING btree (store_id, issue_number)` |
| `cards` | `one_active_approval` | `CREATE UNIQUE INDEX one_active_approval ON tap_private.cards USING btree (store_id) WHERE ((kind = 'approval'::text) AND active)` |
| `issued_benefits` | `issued_benefits_benefit_id_holder_token_hash_key` | `CREATE UNIQUE INDEX issued_benefits_benefit_id_holder_token_hash_key ON tap_private.issued_benefits USING btree (benefit_id, holder_token_hash)` |
| `issued_benefits` | `issued_benefits_id_store_id_key` | `CREATE UNIQUE INDEX issued_benefits_id_store_id_key ON tap_private.issued_benefits USING btree (id, store_id)` |
| `issued_benefits` | `issued_benefits_pkey` | `CREATE UNIQUE INDEX issued_benefits_pkey ON tap_private.issued_benefits USING btree (id)` |
| `stores` | `stores_pkey` | `CREATE UNIQUE INDEX stores_pkey ON tap_private.stores USING btree (id)` |
| `stores` | `stores_representative_number_key` | `CREATE UNIQUE INDEX stores_representative_number_key ON tap_private.stores USING btree (representative_number)` |
| `use_requests` | `one_pending_request` | `CREATE UNIQUE INDEX one_pending_request ON tap_private.use_requests USING btree (issued_benefit_id) WHERE (status = 'pending'::text)` |
| `use_requests` | `use_requests_pkey` | `CREATE UNIQUE INDEX use_requests_pkey ON tap_private.use_requests USING btree (id)` |
| `use_requests` | `use_requests_request_token_hash_key` | `CREATE UNIQUE INDEX use_requests_request_token_hash_key ON tap_private.use_requests USING btree (request_token_hash)` |

## TAP functions
| Schema | Function | Arguments | SECURITY DEFINER | search_path |
|---|---|---|---:|---|
| `public` | `tap_admin_add_card` | `p_store_id uuid, p_card_number text, p_destination_url text` | Yes | `search_path=""` |
| `public` | `tap_admin_create_benefit` | `p_store_id uuid, p_title text, p_distribution_start timestamp with time zone, p_distribution_end timestamp with time zone, p_use_start timestamp with time zone, p_validity_mode text, p_validity_days integer, p_use_end timestamp with time zone` | Yes | `search_path=""` |
| `public` | `tap_admin_create_store` | `p_name text, p_card_number text, p_destination_url text` | Yes | `search_path=""` |
| `public` | `tap_admin_delete_benefit` | `p_benefit_id uuid` | Yes | `search_path=""` |
| `public` | `tap_admin_issue_approval_card` | `p_store_id uuid` | Yes | `search_path=""` |
| `public` | `tap_admin_list_benefits` | `p_store_id uuid` | Yes | `search_path=""` |
| `public` | `tap_admin_list_stores` | `` | Yes | `search_path=""` |
| `public` | `tap_admin_reissue_approval_card` | `p_store_id uuid, p_expected_card_id uuid` | Yes | `search_path=""` |
| `public` | `tap_admin_set_benefit_status` | `p_benefit_id uuid, p_action text` | Yes | `search_path=""` |
| `public` | `tap_admin_set_card_active` | `p_card_id uuid, p_active boolean` | Yes | `search_path=""` |
| `public` | `tap_admin_set_store_active` | `p_store_id uuid, p_active boolean` | Yes | `search_path=""` |
| `public` | `tap_admin_stop_approval_card` | `p_store_id uuid, p_card_id uuid` | Yes | `search_path=""` |
| `public` | `tap_admin_update_benefit` | `p_benefit_id uuid, p_title text, p_distribution_start timestamp with time zone, p_distribution_end timestamp with time zone, p_use_start timestamp with time zone, p_validity_mode text, p_validity_days integer, p_use_end timestamp with time zone` | Yes | `search_path=""` |
| `public` | `tap_admin_update_card` | `p_card_id uuid, p_destination_url text` | Yes | `search_path=""` |
| `public` | `tap_admin_update_store` | `p_store_id uuid, p_name text` | Yes | `search_path=""` |
| `public` | `tap_check_admin` | `` | Yes | `search_path=""` |
| `public` | `tap_customer_acquire` | `p_card text, p_benefit uuid, p_holder_hash text` | Yes | `search_path=""` |
| `public` | `tap_customer_cancel` | `p_issued uuid, p_holder_hash text, p_request_hash text` | Yes | `search_path=""` |
| `public` | `tap_customer_confirm` | `p_issued uuid, p_holder_hash text, p_request_hash text, p_approval_hash text` | Yes | `search_path=""` |
| `public` | `tap_customer_list` | `p_card text` | Yes | `search_path=""` |
| `public` | `tap_customer_mine` | `p_holder_hash text` | Yes | `search_path=""` |
| `public` | `tap_customer_request` | `p_issued uuid, p_holder_hash text, p_request_hash text` | Yes | `search_path=""` |
| `public` | `tap_customer_store` | `p_card text` | Yes | `search_path=""` |
| `tap_private` | `acquire_benefit` | `p_card text, p_benefit uuid, p_holder_hash text` | No | `search_path=pg_catalog, tap_private` |
| `tap_private` | `cancel_use` | `p_issued uuid, p_holder_hash text, p_request_hash text` | No | `search_path=pg_catalog, tap_private` |
| `tap_private` | `confirm_use` | `p_issued uuid, p_holder_hash text, p_request_hash text, p_approval_hash text` | No | `search_path=pg_catalog, tap_private` |
| `tap_private` | `is_admin` | `` | Yes | `search_path=""` |
| `tap_private` | `request_use` | `p_issued uuid, p_holder_hash text, p_request_hash text` | No | `search_path=pg_catalog, tap_private` |

## Event trigger and migrations
- Custom RLS event trigger: `ensure_rls` (ddl_command_end, enabled=O)
- Supabase migration history entries: **0**.

## Recovery / production warning
- This inventory omits Supabase-managed schemas (`auth`, `storage`, `extensions`, etc.) and platform-managed objects.
- It does not yet capture all grants, policies, function bodies, secrets, Edge Function configuration, Auth settings, or DNS/deployment state.
- Before any migration is applied, a full reproducible SQL baseline must be built and validated against a separate clean DEV project. Never apply this inventory to the existing project.
- Existing data is not included. A separate protected backup and restore test is required.