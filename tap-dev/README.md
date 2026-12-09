# TAP™ DEV — API adapter

This folder is an isolated development workspace. It is not linked from the official NO NAME™ site and is not deployed by GitHub Pages.

## Contents
- `js/tap-api.js`: thin browser-side adapter for the existing Supabase `tap-customer` Edge Function and authenticated ADMIN RPCs.
- `tests/tap-api.test.mjs`: 23 mocked unit tests. No network requests, Supabase writes, credentials, or real tokens are used.
- `.github/workflows/tap-dev-tests.yml`: Node.js 20 CI on changes to this DEV folder.
- `package.json`: Node.js test runner configuration.

## Run local tests
Requires Node.js 20 or later.

```sh
npm test
```

## Browser integration requirements
- Supply the Supabase project URL and publishable/anon key only.
- Never embed `service_role` or any secret key in browser code.
- ADMIN calls require an already authenticated Supabase JS client; the database RPCs perform their own admin membership checks.
- Customer calls use the public `tap-customer` Edge Function.
- Do not point this adapter at production until the approved ADMIN and MY STORES screens have been integrated and the full acceptance/security test plan has passed.
- Do not alter the existing `tap/go/` card routing or GAS tracking path as part of this adapter.

## Current status
Adapter and mock test suite are in development. Unit tests are executed against mock fetch/storage and do not prove live Supabase, NFC, concurrency, browser storage, or real-device behavior.
