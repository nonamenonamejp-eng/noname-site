# TAP™ Supabase API contract map — DEV inventory
Captured: 2026-12-09
Project: `tap-dev` (ref `qookafopsvbpmgebpdge`)
Status: derived from live Edge Function source and PostgreSQL function signatures. This is a development mapping, not a production integration guarantee.

## 1. Customer gateway
Edge Function: `tap-customer` (ACTIVE v2, `verify_jwt=false`).
- Method: POST; OPTIONS preflight.
- JSON body maximum: 4096 bytes.
- CORS: `Access-Control-Allow-Origin: *`.
- No customer login or personal information is used.
- Input tokens are validated as 64-character lowercase hexadecimal values, then SHA-256 hashed before RPC invocation.
- UUIDs and card numbers are format-validated.
- Service-role key is read only from Edge Function environment; it is not sent to the browser.
- Allowed action map:

| action | input fields | RPC | arguments passed |
|---|---|---|---|
| `store` | `card` | `tap_customer_store` | `p_card` |
| `list` | `card` | `tap_customer_list` | `p_card` |
| `mine` | `holder_token` | `tap_customer_mine` | SHA-256 `p_holder_hash` |
| `acquire` | `card`, `benefit_id`, `holder_token` | `tap_customer_acquire` | `p_card`, `p_benefit`, hashed `p_holder_hash` |
| `request` | `issued_id`, `holder_token`, `request_token` | `tap_customer_request` | `p_issued`, hashed holder/request |
| `cancel` | same as request | `tap_customer_cancel` | `p_issued`, hashed holder/request |
| `confirm` | request fields plus `approval_token` | `tap_customer_confirm` | `p_issued`, hashed holder/request/approval |

Expected error responses: 400 invalid input/action; 405 wrong method; 409 known state conflicts (Unavailable, Already acquired, No pending request, Invalid approval); 413 body too large; 503 missing server configuration; 500 unexpected internal error.

## 2. ADMIN authentication check
Edge Function: `tap-admin` (ACTIVE v4, `verify_jwt=false`).
- Method: POST; OPTIONS preflight.
- Requires Bearer Supabase access token.
- Calls Supabase Auth `getUser` to validate the token, then `tap_check_admin`.
- Returns `{ok:true, role:"admin"}` when user is in `tap_private.admin_users`.
- **Important:** the inspected v4 function is an authentication/authorization check only. It does not route ADMIN CRUD operations.

## 3. ADMIN database RPC
ADMIN CRUD functions are in exposed `public` schema. Each inspected `tap_admin_*` function is SECURITY DEFINER, executable by `authenticated` but not `anon`, and its definition includes `tap_private.is_admin()` validation. The ADMIN UI therefore needs a valid Supabase Auth session and should call these RPCs with that user's access token. Never place the service-role key in the browser.

| RPC | Arguments | Return |
|---|---|---|
| `tap_admin_list_stores` | none | jsonb |
| `tap_admin_create_store` | `p_name`, `p_card_number`, `p_destination_url` | uuid |
| `tap_admin_update_store` | `p_store_id`, `p_name` | uuid |
| `tap_admin_set_store_active` | `p_store_id`, `p_active` | uuid |
| `tap_admin_add_card` | `p_store_id`, `p_card_number`, `p_destination_url` | uuid |
| `tap_admin_update_card` | `p_card_id`, `p_destination_url` | uuid |
| `tap_admin_set_card_active` | `p_card_id`, `p_active` | uuid |
| `tap_admin_list_benefits` | `p_store_id` | jsonb |
| `tap_admin_create_benefit` | `p_store_id`, `p_title`, `p_distribution_start`, `p_distribution_end`, `p_use_start`, `p_validity_mode`, `p_validity_days`, `p_use_end` | uuid |
| `tap_admin_update_benefit` | `p_benefit_id` plus same benefit fields | uuid |
| `tap_admin_delete_benefit` | `p_benefit_id` | uuid |
| `tap_admin_set_benefit_status` | `p_benefit_id`, `p_action` | uuid |
| `tap_admin_issue_approval_card` | `p_store_id` | jsonb |
| `tap_admin_reissue_approval_card` | `p_store_id`, `p_expected_card_id` | jsonb |
| `tap_admin_stop_approval_card` | `p_store_id`, `p_card_id` | uuid |
| `tap_check_admin` | none | boolean |

## 4. Required UI-to-API flow
### Customer
1. Read the normal card URL/number using the existing approved card flow.
2. Call `store` / `list` to display active store and benefits.
3. Generate a random holder token on-device; retain it locally without identity or account registration.
4. Call `acquire` and retain issued ID + holder token.
5. Generate a fresh request token and call `request`.
6. Customer presents the use-request screen to staff; staff presents the store-specific approval NFC card.
7. Customer device reads approval token and calls `confirm`.
8. Server validates the pending request, matching store, active approval card, time windows, and unused state; database commits used state once.
9. Refresh `mine` and display the server-confirmed status.

### ADMIN
1. Sign in through Supabase Auth.
2. Validate current session with `tap-admin` or directly use `tap_check_admin`.
3. Call ADMIN RPCs through authenticated Supabase client.
4. Never expose service-role credentials to browser code.
5. Persist changes and show the returned store/benefit identity plus audit/history result.

## 5. Integration blockers and safeguards
- The exact approved ADMIN Ver.0.10 source and approved MY STORES source are not currently present in either connected GitHub repository. The Library search only found an ADMIN v0.5 demo and MY STORES v0.2/localStorage prototype. Do not integrate these obsolete prototypes as if they were the approved versions.
- The inspected `tap-customer` gateway has no evident rate limiting, card enumeration protection, or abuse throttling. Add these in a DEV test environment before public use.
- The inspected `tap-customer` gateway uses wildcard CORS. Decide the allowed web origins for the production customer experience; CORS alone is not an anti-abuse control.
- The exact ADMIN UI API usage cannot be finalized until the approved ADMIN source is recovered. ADMIN RPC names/arguments above are live DB signatures, not a guarantee that the current UI already matches them.
- Existing GAS card routing and access measurement must remain unchanged until its live deployment and role are documented.
- Do not run write tests against the existing `tap-dev` data. Use synthetic records in a separate DEV project for acquire/request/cancel/confirm and concurrency tests.

## 6. Verification performed
- Read Edge Function source for `tap-admin` v4 and `tap-customer` v2.
- Read PostgreSQL function names, argument signatures, return types, SECURITY DEFINER flags, search_path settings, and role EXECUTE privileges.
- Read internal request/acquire/confirm/cancel function bodies.
- Read table definitions, constraints, unique indexes, and migration list.
- No production DB, Edge Function, GitHub main, Cloudflare, DNS, or GAS changes were made.
