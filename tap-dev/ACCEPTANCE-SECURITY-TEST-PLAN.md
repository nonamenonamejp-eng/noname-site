# TAP™ DEV acceptance & security test plan
基準日：2026-12-09
対象：Supabase `tap-dev` + isolated browser adapter
状態：テスト設計。実店舗・実カード・本番データでは実施しない。

## 1. 変更禁止の境界
- Existing public TAP card routing, `tap/go/`, `map.json`, existing GAS measurement/redirect behavior remain unchanged.
- NO NAME™ official-site pages and shared CSS are outside this DEV workstream.
- No production DNS, GitHub Pages, Cloudflare production domain, or main branch changes.
- No service-role key in browser code.
- No customer account, personal information, LINE registration, QR, store terminal, or dedicated customer app.
- Store-specific approval NFC card remains the approved staff authorization mechanism. Do not replace it with a PIN.

## 2. Approved business rules to preserve
### Store and cards
- Store identity and representative card number remain fixed.
- Normal card numbers are unique across all stores; a store may have multiple normal cards.
- Each store has at most one active approval card.
- Approval card display number is representative number plus issue sequence (example: `9002-1`, `9002-2`).
- Reissue invalidates the previous approval card and preserves its history.
- Internal approval token must be unguessable and separate from the visible card number.

### Benefits
- Multiple benefits can be distributed simultaneously; overlapping distribution periods are allowed.
- Standard defaults: distribute immediately, no distribution end, use immediately, 30-day validity.
- Optional distribution start/end and use start can be scheduled; only show date inputs when the corresponding schedule option is selected.
- Validity modes: relative days, fixed expiry, unlimited.
- For scheduled use start, relative validity begins at the later of acquisition time and scheduled use start.
- Reject contradictory date/time settings.
- Unlimited benefits remain usable after later benefits begin.
- Benefits can be individually paused/resumed; a benefit cannot be resumed after its distribution end.
- Editing/stopping a benefit must not change conditions already issued to customers.
- Same benefit acquisition is limited to once per holder. Non-combinability is approved as a rule, but enforcement at the checkout/order level is not yet specified.

## 3. Customer acceptance tests
| ID | Scenario | Expected result |
|---|---|---|
| C01 | Open normal existing TAP card | Existing URL/redirect/measurement behavior unchanged |
| C02 | View store and active benefits | Only active, currently distributable benefits appear |
| C03 | Acquire one benefit | One issued benefit is created; holder token is not personal information |
| C04 | Acquire same benefit again | Server rejects duplicate acquisition |
| C05 | Acquire different benefits | Multiple different benefits can coexist |
| C06 | View MY STORES | Only this device's holder-token benefits appear |
| C07 | Request use | Pending request is created once, with server expiry no later than 5 minutes |
| C08 | Duplicate request | Rejected; no second pending request |
| C09 | Wrong store's approval card | Rejected; benefit remains unused |
| C10 | Inactive/revoked approval card | Rejected |
| C11 | Expired pending request | Rejected |
| C12 | Expired benefit | Rejected |
| C13 | Confirm valid use | One atomic confirmation; audit event recorded |
| C14 | Replay same confirmation | Rejected; no second use |
| C15 | Two simultaneous confirmations | Exactly one succeeds |
| C16 | Network drops after request reaches server | Client retains request token and can retry/status-reconcile without creating a second request |
| C17 | Network drops after confirmation reaches server | Refresh from server; never infer failure solely from lost response |
| C18 | Cancel pending request | Pending request cancelled; issued benefit remains unused |
| C19 | Browser storage cleared / device replaced | Explain that anonymous holder-token data may be lost; no identity-based recovery is promised |

## 4. ADMIN acceptance tests
| ID | Scenario | Expected result |
|---|---|---|
| A01 | No authenticated user | ADMIN access denied |
| A02 | Authenticated non-admin | ADMIN access denied |
| A03 | Admin creates store | Store created with fixed representative number |
| A04 | Add multiple normal cards | Each card remains globally unique |
| A05 | Issue approval card | One active approval card per store |
| A06 | Reissue approval card | Old card invalidated; new issue sequence and audit history retained |
| A07 | Stop approval card | Card can no longer authorize use |
| A08 | Schedule distribution/use start | Only selected schedule fields are shown and persisted |
| A09 | Conflicting date/time settings | Save rejected with clear validation |
| A10 | Pause/resume benefit | Existing issued benefits retain their original terms |
| A11 | Stop distribution | New acquisition stops; already issued benefits remain valid under snapshot terms |
| A12 | Delete benefit | Only permitted when no issued benefit/history would be invalidated, per final DB rule |

## 5. Security and abuse tests (must pass before public launch)
- Card-number enumeration and repeated invalid card lookups.
- Rate limit by relevant card/action/token dimensions; do not rely on client-side throttling.
- Request-token replay, holder-token replay, approval-token replay.
- Approval token must never be returned to normal customer page or logged.
- Confirm exact store/card/issued-benefit relationship server-side.
- Verify token hashes only are stored; raw tokens never persisted in DB/logs.
- Verify ADMIN RPC execution denied to anon and denied to authenticated non-admin.
- Review wildcard CORS against public-page needs; CORS is not an anti-abuse control.
- Bound request body and reject malformed/oversized payloads.
- Validate error responses do not leak SQL, table names, token hashes, or secrets.
- Review retention/access controls for audit logs and anonymous holder tokens.

## 6. Device and browser matrix
- Android Chrome normal tab, installed PWA, and return from NFC reader.
- iPhone Safari normal tab, Add to Home Screen PWA, and return from NFC reader.
- Same device across browser/PWA storage contexts.
- Network loss, reload, back navigation, duplicate taps, low-memory tab eviction.
- NFC scan with correct card, wrong-store card, revoked card, and reissued card.
- Device clock wrong/time-zone change; server time remains authoritative.

## 7. Current verification status
- API adapter mock behavior: 13/13 checks passed in the current isolated JS harness.
- Committed Node test suite exists at `tap-dev/tests/tap-api.test.mjs`; `npm test` has not yet been run with a local Node CLI in this session.
- Live Supabase reads and static function inspection completed.
- No live write tests, concurrency tests, NFC tests, browser tests, or physical-device tests completed.
- UI integration is blocked pending recovery of the approved ADMIN Ver.0.10 source and the latest approved MY STORES source. Do not substitute older prototypes.
- No public launch until all mandatory security and device tests are complete.
