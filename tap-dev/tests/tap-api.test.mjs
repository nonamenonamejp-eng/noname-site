import test from "node:test";
import assert from "node:assert/strict";
import {
  createTapCustomerApi,
  createTapAdminApi,
  randomToken,
} from "../js/tap-api.js";

const UUID = "123e4567-e89b-42d3-a456-426614174000";
const TOKEN = "a".repeat(64);
const APPROVAL = "b".repeat(64);

function memoryStorage(seed = {}) {
  const data = new Map(Object.entries(seed));
  return {
    getItem: (key) => data.has(key) ? data.get(key) : null,
    setItem: (key, value) => data.set(key, String(value)),
    removeItem: (key) => data.delete(key),
    dump: () => Object.fromEntries(data),
  };
}

function response(status, body) {
  return {
    ok: status >= 200 && status < 300,
    status,
    json: async () => body,
  };
}

function customerApi({ storage = memoryStorage(), fetchImpl, now } = {}) {
  return createTapCustomerApi({
    supabaseUrl: "https://example.supabase.co/",
    publishableKey: "public-test-key",
    storage,
    fetchImpl,
    now,
  });
}

test("randomToken returns a 64-character lowercase hex token", () => {
  const token = randomToken();
  assert.match(token, /^[0-9a-f]{64}$/);
});

test("customer store/list calls use the documented action payload", async () => {
  const calls = [];
  const api = customerApi({
    fetchImpl: async (_url, init) => {
      calls.push(JSON.parse(init.body));
      return response(200, { ok: true, data: { active: true } });
    },
  });
  await api.getStore("CARD_01");
  await api.listBenefits("CARD_01");
  assert.deepEqual(calls, [
    { action: "store", card: "CARD_01" },
    { action: "list", card: "CARD_01" },
  ]);
});

test("holder token persists across API instances using the same storage", () => {
  const storage = memoryStorage();
  const first = customerApi({ storage, fetchImpl: async () => response(200, { data: null }) });
  const second = customerApi({ storage, fetchImpl: async () => response(200, { data: null }) });
  const a = first.getHolderToken();
  const b = second.getHolderToken();
  assert.equal(a, b);
  assert.match(a, /^[0-9a-f]{64}$/);
});

test("acquire sends the holder token and validates card/benefit IDs", async () => {
  const calls = [];
  const api = customerApi({
    fetchImpl: async (_url, init) => {
      calls.push(JSON.parse(init.body));
      return response(200, { ok: true, data: { issued_id: UUID } });
    },
  });
  await api.acquireBenefit("CARD_01", UUID);
  assert.equal(calls[0].action, "acquire");
  assert.equal(calls[0].card, "CARD_01");
  assert.equal(calls[0].benefit_id, UUID);
  assert.match(calls[0].holder_token, /^[0-9a-f]{64}$/);
  await assert.rejects(() => api.acquireBenefit("bad card", UUID), /Invalid card/);
  await assert.rejects(() => api.acquireBenefit("CARD_01", "not-a-uuid"), /Invalid benefit id/);
});

test("request persists token before fetch and retains it after ambiguous network failure", async () => {
  const storage = memoryStorage();
  let observedBeforeFetch = false;
  const api = customerApi({
    storage,
    fetchImpl: async () => {
      observedBeforeFetch = Boolean(storage.getItem("tap_pending_use_v1"));
      throw new TypeError("network lost");
    },
    now: () => 1000,
  });
  await assert.rejects(() => api.requestUse(UUID), /network lost/);
  assert.equal(observedBeforeFetch, true);
  const pending = JSON.parse(storage.getItem("tap_pending_use_v1"));
  assert.equal(pending.issued_id, UUID);
  assert.match(pending.request_token, /^[0-9a-f]{64}$/);
  assert.equal(api.getPendingUse().request_token, pending.request_token);
});

test("request refuses to create a second pending request", async () => {
  const storage = memoryStorage({
    tap_pending_use_v1: JSON.stringify({
      issued_id: UUID,
      request_token: TOKEN,
      created_at: 1000,
    }),
  });
  let calls = 0;
  const api = customerApi({
    storage,
    fetchImpl: async () => {
      calls++;
      return response(200, { data: null });
    },
    now: () => 1100,
  });
  await assert.rejects(() => api.requestUse(UUID), /already pending/);
  assert.equal(calls, 0);
});

test("definite 4xx request failure clears pending token", async () => {
  const storage = memoryStorage();
  const api = customerApi({
    storage,
    fetchImpl: async () => response(409, { error: "Unavailable" }),
    now: () => 1000,
  });
  await assert.rejects(() => api.requestUse(UUID), /Unavailable/);
  assert.equal(storage.getItem("tap_pending_use_v1"), null);
});

test("confirm sends approval token and clears pending only after success", async () => {
  const storage = memoryStorage({
    tap_pending_use_v1: JSON.stringify({
      issued_id: UUID,
      request_token: TOKEN,
      created_at: 1000,
    }),
  });
  let sent;
  const api = customerApi({
    storage,
    fetchImpl: async (_url, init) => {
      sent = JSON.parse(init.body);
      return response(200, { ok: true, data: { confirmed: true } });
    },
    now: () => 1100,
  });
  const result = await api.confirmUse(APPROVAL);
  assert.equal(result.confirmed, true);
  assert.equal(sent.action, "confirm");
  assert.equal(sent.issued_id, UUID);
  assert.equal(sent.request_token, TOKEN);
  assert.equal(sent.approval_token, APPROVAL);
  assert.equal(storage.getItem("tap_pending_use_v1"), null);
});

test("cancel sends the pending tokens and clears state after success", async () => {
  const storage = memoryStorage({
    tap_pending_use_v1: JSON.stringify({
      issued_id: UUID,
      request_token: TOKEN,
      created_at: 1000,
    }),
  });
  let sent;
  const api = customerApi({
    storage,
    fetchImpl: async (_url, init) => {
      sent = JSON.parse(init.body);
      return response(200, { ok: true, data: true });
    },
    now: () => 1100,
  });
  await api.cancelUse();
  assert.equal(sent.action, "cancel");
  assert.equal(sent.request_token, TOKEN);
  assert.equal(storage.getItem("tap_pending_use_v1"), null);
});

test("admin adapter requires authenticated user and admin RPC before use", async () => {
  const calls = [];
  const client = {
    auth: { getUser: async () => ({ data: { user: { id: "user-1" } }, error: null }) },
    rpc: async (name, args) => {
      calls.push({ name, args });
      return { data: name === "tap_check_admin" ? true : UUID, error: null };
    },
  };
  const api = createTapAdminApi(client);
  const user = await api.requireAdmin();
  assert.equal(user.id, "user-1");
  await api.createStore("Shop", "CARD_01", "https://example.com/");
  assert.deepEqual(calls, [
    { name: "tap_check_admin", args: {} },
    { name: "tap_check_admin", args: {} },
    {
      name: "tap_admin_create_store",
      args: {
        p_name: "Shop",
        p_card_number: "CARD_01",
        p_destination_url: "https://example.com/",
      },
    },
  ]);
});

test("admin adapter rejects missing user or non-admin role", async () => {
  const noUser = createTapAdminApi({
    auth: { getUser: async () => ({ data: { user: null }, error: null }) },
    rpc: async () => ({ data: false, error: null }),
  });
  await assert.rejects(() => noUser.requireAdmin(), /Admin sign-in required/);

  const notAdmin = createTapAdminApi({
    auth: { getUser: async () => ({ data: { user: { id: "user-2" } }, error: null }) },
    rpc: async () => ({ data: false, error: null }),
  });
  await assert.rejects(() => notAdmin.requireAdmin(), /Admin permission required/);
});


test("mine uses the persisted holder token", async () => {
  const storage = memoryStorage();
  let sent;
  const api = customerApi({
    storage,
    fetchImpl: async (_url, init) => {
      sent = JSON.parse(init.body);
      return response(200, { ok: true, data: [] });
    },
  });
  await api.listMyBenefits();
  assert.equal(sent.action, "mine");
  assert.match(sent.holder_token, /^[0-9a-f]{64}$/);
  assert.equal(sent.holder_token, api.getHolderToken());
});

test("expired pending request is removed locally", async () => {
  const storage = memoryStorage({
    tap_pending_use_v1: JSON.stringify({
      issued_id: UUID,
      request_token: TOKEN,
      created_at: 1000,
    }),
  });
  const api = customerApi({
    storage,
    fetchImpl: async () => response(200, { ok: true, data: null }),
    now: () => 1000 + 5 * 60 * 1000 + 1,
  });
  assert.equal(api.getPendingUse(), null);
  assert.equal(storage.getItem("tap_pending_use_v1"), null);
});

test("invalid approval token is rejected before network call", async () => {
  const storage = memoryStorage({
    tap_pending_use_v1: JSON.stringify({
      issued_id: UUID,
      request_token: TOKEN,
      created_at: 1000,
    }),
  });
  let calls = 0;
  const api = customerApi({
    storage,
    fetchImpl: async () => {
      calls++;
      return response(200, { ok: true, data: true });
    },
    now: () => 1100,
  });
  await assert.rejects(() => api.confirmUse("not-a-token"), /Invalid approval token/);
  assert.equal(calls, 0);
  assert.notEqual(storage.getItem("tap_pending_use_v1"), null);
});

test("unreadable API response returns a controlled error", async () => {
  const api = customerApi({
    fetchImpl: async () => ({
      ok: true,
      status: 200,
      json: async () => { throw new Error("invalid JSON"); },
    }),
  });
  await assert.rejects(() => api.getStore("CARD_01"), /unreadable response/);
});

test("ADMIN benefit fields map to the database RPC contract", async () => {
  let call;
  const client = {
    auth: { getUser: async () => ({ data: { user: { id: "admin-1" } }, error: null }) },
    rpc: async (name, args) => {
      call = { name, args };
      return { data: true, error: null };
    },
  };
  const api = createTapAdminApi(client);
  await api.createBenefit({
    storeId: UUID,
    title: "Welcome benefit",
    distributionStart: "2026-12-10T00:00:00+09:00",
    validityMode: "days",
    validityDays: 30,
  });
  assert.equal(call.name, "tap_admin_create_benefit");
  assert.deepEqual(call.args, {
    p_store_id: UUID,
    p_title: "Welcome benefit",
    p_distribution_start: "2026-12-10T00:00:00+09:00",
    p_distribution_end: null,
    p_use_start: null,
    p_validity_mode: "days",
    p_validity_days: 30,
    p_use_end: null,
  });
});

test("ADMIN RPC errors are propagated without being swallowed", async () => {
  const expected = new Error("permission denied");
  const api = createTapAdminApi({
    auth: { getUser: async () => ({ data: { user: { id: "admin-1" } }, error: null }) },
    rpc: async () => ({ data: null, error: expected }),
  });
  await assert.rejects(() => api.listStores(), /permission denied/);
});


test("server 5xx keeps pending token for reconciliation", async () => {
  const storage = memoryStorage();
  const api = customerApi({
    storage,
    fetchImpl: async () => response(500, { error: "Operation failed" }),
    now: () => 1000,
  });
  await assert.rejects(() => api.requestUse(UUID), /Operation failed/);
  const pending = JSON.parse(storage.getItem("tap_pending_use_v1"));
  assert.equal(pending.issued_id, UUID);
  assert.match(pending.request_token, /^[0-9a-f]{64}$/);
});

test("failed cancellation retains pending token", async () => {
  const storage = memoryStorage({
    tap_pending_use_v1: JSON.stringify({
      issued_id: UUID,
      request_token: TOKEN,
      created_at: 1000,
    }),
  });
  const api = customerApi({
    storage,
    fetchImpl: async () => response(409, { error: "No pending request" }),
    now: () => 1100,
  });
  await assert.rejects(() => api.cancelUse(), /No pending request/);
  assert.notEqual(storage.getItem("tap_pending_use_v1"), null);
});

test("failed confirmation retains pending token for retry/status check", async () => {
  const storage = memoryStorage({
    tap_pending_use_v1: JSON.stringify({
      issued_id: UUID,
      request_token: TOKEN,
      created_at: 1000,
    }),
  });
  const api = customerApi({
    storage,
    fetchImpl: async () => response(500, { error: "Operation failed" }),
    now: () => 1100,
  });
  await assert.rejects(() => api.confirmUse(APPROVAL), /Operation failed/);
  assert.notEqual(storage.getItem("tap_pending_use_v1"), null);
});


test("ADMIN CRUD is blocked before RPC when role check fails", async () => {
  const calls = [];
  const api = createTapAdminApi({
    auth: { getUser: async () => ({ data: { user: { id: "ordinary-user" } }, error: null }) },
    rpc: async (name, args) => {
      calls.push({ name, args });
      return { data: false, error: null };
    },
  });
  await assert.rejects(() => api.listStores(), /Admin permission required/);
  assert.deepEqual(calls, [{ name: "tap_check_admin", args: {} }]);
});

test("each ADMIN CRUD call rechecks current authenticated user", async () => {
  let userReads = 0;
  const rpcCalls = [];
  const api = createTapAdminApi({
    auth: { getUser: async () => {
      userReads++;
      return { data: { user: { id: "admin-user" } }, error: null };
    } },
    rpc: async (name, args) => {
      rpcCalls.push({ name, args });
      return { data: name === "tap_check_admin" ? true : [], error: null };
    },
  });
  await api.listStores();
  await api.listStores();
  assert.equal(userReads, 2);
  assert.deepEqual(rpcCalls.map((call) => call.name), [
    "tap_check_admin", "tap_admin_list_stores",
    "tap_check_admin", "tap_admin_list_stores",
  ]);
});


test("all remaining ADMIN methods map to the documented RPC contract", async () => {
  const storeId = UUID;
  const cardId = "223e4567-e89b-42d3-a456-426614174001";
  const benefitId = "323e4567-e89b-42d3-a456-426614174002";
  const calls = [];
  const api = createTapAdminApi({
    auth: { getUser: async () => ({ data: { user: { id: "admin-user" } }, error: null }) },
    rpc: async (name, args) => {
      calls.push({ name, args });
      return { data: name === "tap_check_admin" ? true : [], error: null };
    },
  });

  await api.listStores();
  await api.updateStore(storeId, "Updated Shop");
  await api.setStoreActive(storeId, false);
  await api.addCard(storeId, "CARD_02", "https://example.com/next");
  await api.updateCard(cardId, "https://example.com/updated");
  await api.setCardActive(cardId, true);
  await api.listBenefits(storeId);
  await api.updateBenefit({
    benefitId, title: "Updated benefit",
    distributionStart: "2026-12-10T00:00:00+09:00",
    distributionEnd: null, useStart: null,
    validityMode: "fixed", validityDays: null,
    useEnd: "2027-01-10T23:59:59+09:00",
  });
  await api.deleteBenefit(benefitId);
  await api.setBenefitStatus(benefitId, "pause");
  await api.issueApprovalCard(storeId);
  await api.reissueApprovalCard(storeId, cardId);
  await api.stopApprovalCard(storeId, cardId);

  const businessCalls = calls.filter((call) => call.name !== "tap_check_admin");
  assert.deepEqual(businessCalls, [
    { name: "tap_admin_list_stores", args: {} },
    { name: "tap_admin_update_store", args: { p_store_id: storeId, p_name: "Updated Shop" } },
    { name: "tap_admin_set_store_active", args: { p_store_id: storeId, p_active: false } },
    { name: "tap_admin_add_card", args: { p_store_id: storeId, p_card_number: "CARD_02", p_destination_url: "https://example.com/next" } },
    { name: "tap_admin_update_card", args: { p_card_id: cardId, p_destination_url: "https://example.com/updated" } },
    { name: "tap_admin_set_card_active", args: { p_card_id: cardId, p_active: true } },
    { name: "tap_admin_list_benefits", args: { p_store_id: storeId } },
    { name: "tap_admin_update_benefit", args: {
      p_benefit_id: benefitId, p_title: "Updated benefit",
      p_distribution_start: "2026-12-10T00:00:00+09:00",
      p_distribution_end: null, p_use_start: null,
      p_validity_mode: "fixed", p_validity_days: null,
      p_use_end: "2027-01-10T23:59:59+09:00",
    } },
    { name: "tap_admin_delete_benefit", args: { p_benefit_id: benefitId } },
    { name: "tap_admin_set_benefit_status", args: { p_benefit_id: benefitId, p_action: "pause" } },
    { name: "tap_admin_issue_approval_card", args: { p_store_id: storeId } },
    { name: "tap_admin_reissue_approval_card", args: { p_store_id: storeId, p_expected_card_id: cardId } },
    { name: "tap_admin_stop_approval_card", args: { p_store_id: storeId, p_card_id: cardId } },
  ]);
  assert.equal(calls.filter((call) => call.name === "tap_check_admin").length, 13);
});
