/**
 * TAP™ API adapter (DEV integration module)
 *
 * This file is intentionally not wired into the live site or deployed.
 * Supply only the Supabase publishable/anon key at runtime; NEVER supply service_role.
 *
 * Customer flow: tap-customer Edge Function (public gateway, no customer account).
 * Admin flow: authenticated Supabase JS client -> SECURITY DEFINER RPCs.
 */

const TOKEN_RE = /^[0-9a-f]{64}$/;
const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const CARD_RE = /^[a-zA-Z0-9_-]{1,64}$/;

function assertToken(value, label = "token") {
  if (typeof value !== "string" || !TOKEN_RE.test(value)) {
    throw new TypeError(`Invalid ${label}`);
  }
  return value;
}

function assertUuid(value, label = "id") {
  if (typeof value !== "string" || !UUID_RE.test(value)) {
    throw new TypeError(`Invalid ${label}`);
  }
  return value;
}

function assertCard(value) {
  if (typeof value !== "string" || !CARD_RE.test(value)) {
    throw new TypeError("Invalid card number");
  }
  return value;
}

export function randomToken() {
  if (!globalThis.crypto?.getRandomValues) {
    throw new Error("Secure random generator is unavailable");
  }
  const bytes = new Uint8Array(32);
  globalThis.crypto.getRandomValues(bytes);
  return Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
}

export function createTapCustomerApi({
  supabaseUrl,
  publishableKey,
  fetchImpl = globalThis.fetch,
  storage = globalThis.localStorage,
  now = () => Date.now(),
} = {}) {
  if (!supabaseUrl || !publishableKey || typeof fetchImpl !== "function") {
    throw new TypeError("Supabase URL, publishable key, and fetch are required");
  }
  if (!storage) throw new Error("Browser storage is unavailable");

  const endpoint = `${supabaseUrl.replace(/\/+$/, "")}/functions/v1/tap-customer`;
  const HOLDER_KEY = "tap_holder_token_v1";
  const PENDING_KEY = "tap_pending_use_v1";

  function holderToken() {
    let token = storage.getItem(HOLDER_KEY);
    if (!token) {
      token = randomToken();
      storage.setItem(HOLDER_KEY, token);
    }
    return assertToken(token, "holder token");
  }

  function readPending() {
    const raw = storage.getItem(PENDING_KEY);
    if (!raw) return null;
    let pending;
    try {
      pending = JSON.parse(raw);
    } catch {
      storage.removeItem(PENDING_KEY);
      return null;
    }
    if (!pending || !UUID_RE.test(pending.issued_id || "") ||
        !TOKEN_RE.test(pending.request_token || "") ||
        !Number.isFinite(pending.created_at) ||
        now() - pending.created_at > 5 * 60 * 1000) {
      storage.removeItem(PENDING_KEY);
      return null;
    }
    return pending;
  }

  async function call(action, payload = {}) {
    const response = await fetchImpl(endpoint, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "apikey": publishableKey,
        "Authorization": `Bearer ${publishableKey}`,
      },
      cache: "no-store",
      body: JSON.stringify({ action, ...payload }),
    });

    let body;
    try {
      body = await response.json();
    } catch {
      throw new Error("TAP service returned an unreadable response");
    }
    if (!response.ok || body?.error) {
      const error = new Error(body?.error || `TAP request failed (${response.status})`);
      error.status = response.status;
      throw error;
    }
    return body?.data;
  }

  return Object.freeze({
    getHolderToken: holderToken,

    async getStore(cardNumber) {
      return call("store", { card: assertCard(cardNumber) });
    },

    async listBenefits(cardNumber) {
      return call("list", { card: assertCard(cardNumber) });
    },

    async listMyBenefits() {
      return call("mine", { holder_token: holderToken() });
    },

    async acquireBenefit(cardNumber, benefitId) {
      return call("acquire", {
        card: assertCard(cardNumber),
        benefit_id: assertUuid(benefitId, "benefit id"),
        holder_token: holderToken(),
      });
    },

    async requestUse(issuedId) {
      assertUuid(issuedId, "issued benefit id");
      const existing = readPending();
      if (existing) {
        throw new Error("A use request is already pending; confirm or cancel it first");
      }
      const requestToken = randomToken();
      const pending = {
        issued_id: issuedId,
        request_token: requestToken,
        created_at: now(),
      };
      // Persist before the network call so a successful server-side request
      // is not orphaned if the browser loses the response or navigation occurs.
      storage.setItem(PENDING_KEY, JSON.stringify(pending));
      try {
        return await call("request", {
          issued_id: issuedId,
          holder_token: holderToken(),
          request_token: requestToken,
        });
      } catch (error) {
        // Keep the token only when the result is ambiguous (network/5xx).
        // A definite client/conflict response did not create a usable request.
        if (Number.isInteger(error?.status) && error.status < 500) {
          storage.removeItem(PENDING_KEY);
        }
        throw error;
      }
    },

    async cancelUse() {
      const pending = readPending();
      if (!pending) throw new Error("No active use request");
      const data = await call("cancel", {
        issued_id: pending.issued_id,
        holder_token: holderToken(),
        request_token: pending.request_token,
      });
      storage.removeItem(PENDING_KEY);
      return data;
    },

    async confirmUse(approvalToken) {
      const pending = readPending();
      if (!pending) throw new Error("Use request expired or unavailable");
      const data = await call("confirm", {
        issued_id: pending.issued_id,
        holder_token: holderToken(),
        request_token: pending.request_token,
        approval_token: assertToken(approvalToken, "approval token"),
      });
      storage.removeItem(PENDING_KEY);
      return data;
    },

    getPendingUse() {
      return readPending();
    },
  });
}

/**
 * ADMIN RPC adapter. Pass the already signed-in Supabase JS client.
 * Every RPC is also checked by tap_private.is_admin() in the database.
 * Never pass a service-role client or key to browser code.
 */
export function createTapAdminApi(supabaseClient) {
  if (!supabaseClient?.rpc || !supabaseClient?.auth) {
    throw new TypeError("An authenticated Supabase JS client is required");
  }

  async function rpc(name, args = {}) {
    const { data, error } = await supabaseClient.rpc(name, args);
    if (error) throw error;
    return data;
  }

  async function requireAdmin() {
    const { data, error } = await supabaseClient.auth.getUser();
    if (error || !data?.user) throw new Error("Admin sign-in required");
    const ok = await rpc("tap_check_admin");
    if (ok !== true) throw new Error("Admin permission required");
    return data.user;
  }

  // Gate every ADMIN operation with a fresh session + role check.
  // Database RPCs retain their own is_admin() checks as the final authority.
  async function adminRpc(name, args = {}) {
    await requireAdmin();
    return rpc(name, args);
  }

  return Object.freeze({
    requireAdmin,
    listStores: () => adminRpc("tap_admin_list_stores"),
    createStore: (name, cardNumber, destinationUrl) =>
      adminRpc("tap_admin_create_store", {
        p_name: name, p_card_number: cardNumber, p_destination_url: destinationUrl,
      }),
    updateStore: (storeId, name) =>
      adminRpc("tap_admin_update_store", { p_store_id: storeId, p_name: name }),
    setStoreActive: (storeId, active) =>
      adminRpc("tap_admin_set_store_active", { p_store_id: storeId, p_active: !!active }),
    addCard: (storeId, cardNumber, destinationUrl) =>
      adminRpc("tap_admin_add_card", {
        p_store_id: storeId, p_card_number: cardNumber, p_destination_url: destinationUrl,
      }),
    updateCard: (cardId, destinationUrl) =>
      adminRpc("tap_admin_update_card", { p_card_id: cardId, p_destination_url: destinationUrl }),
    setCardActive: (cardId, active) =>
      adminRpc("tap_admin_set_card_active", { p_card_id: cardId, p_active: !!active }),
    listBenefits: (storeId) =>
      adminRpc("tap_admin_list_benefits", { p_store_id: storeId }),
    createBenefit: (input) =>
      adminRpc("tap_admin_create_benefit", {
        p_store_id: input.storeId,
        p_title: input.title,
        p_distribution_start: input.distributionStart,
        p_distribution_end: input.distributionEnd ?? null,
        p_use_start: input.useStart ?? null,
        p_validity_mode: input.validityMode,
        p_validity_days: input.validityDays ?? null,
        p_use_end: input.useEnd ?? null,
      }),
    updateBenefit: (input) =>
      adminRpc("tap_admin_update_benefit", {
        p_benefit_id: input.benefitId,
        p_title: input.title,
        p_distribution_start: input.distributionStart,
        p_distribution_end: input.distributionEnd ?? null,
        p_use_start: input.useStart ?? null,
        p_validity_mode: input.validityMode,
        p_validity_days: input.validityDays ?? null,
        p_use_end: input.useEnd ?? null,
      }),
    deleteBenefit: (benefitId) =>
      adminRpc("tap_admin_delete_benefit", { p_benefit_id: benefitId }),
    setBenefitStatus: (benefitId, action) =>
      adminRpc("tap_admin_set_benefit_status", { p_benefit_id: benefitId, p_action: action }),
    issueApprovalCard: (storeId) =>
      adminRpc("tap_admin_issue_approval_card", { p_store_id: storeId }),
    reissueApprovalCard: (storeId, expectedCardId) =>
      adminRpc("tap_admin_reissue_approval_card", {
        p_store_id: storeId, p_expected_card_id: expectedCardId,
      }),
    stopApprovalCard: (storeId, cardId) =>
      adminRpc("tap_admin_stop_approval_card", { p_store_id: storeId, p_card_id: cardId }),
  });
}
