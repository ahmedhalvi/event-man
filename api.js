/**
 * Halvi Events & Gatherings — API Adapter Layer (api.js)
 */
(function () {
  const cfg = () => window.HALVI_CONFIG || {};

  async function fetchWithTimeout(url, options = {}) {
    const timeoutMs = cfg().requestTimeoutMs || 20000;
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    try {
      const res = await fetch(url, { ...options, signal: controller.signal });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return await res.json();
    } finally {
      clearTimeout(timer);
    }
  }

  async function gasGet(params = {}) {
    const base = cfg().gasUrl;
    if (!base || base.includes("YOUR_DEPLOYED_GAS_WEB_APP_URL")) {
      return { ok: false, offline: true, error: "GAS URL not configured." };
    }
    const qs = new URLSearchParams(params).toString();
    return fetchWithTimeout(`${base}?${qs}`, { method: "GET" });
  }

  async function gasPost(action, payload = {}) {
    const base = cfg().gasUrl;
    if (!base || base.includes("YOUR_DEPLOYED_GAS_WEB_APP_URL")) {
      return { ok: false, offline: true, error: "GAS URL not configured." };
    }
    // text/plain avoids CORS preflight issues with Apps Script web apps
    return fetchWithTimeout(base, {
      method: "POST",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify({ action, ...payload }),
    });
  }

  async function restRequest(path, method = "GET", body = null) {
    const base = (cfg().restBaseUrl || "").replace(/\/+$/, "");
    if (!base) return { ok: false, offline: true, error: "REST base URL not configured." };
    const opts = {
      method,
      headers: { "Content-Type": "application/json" },
    };
    if (body) opts.body = JSON.stringify(body);
    return fetchWithTimeout(`${base}${path}`, opts);
  }

  window.HALVI_API = {
    // Store & Assets reads
    async getStore(includeAdmin = false) {
      if (cfg().provider === "rest") {
        return restRequest(`/store?admin=${includeAdmin ? "true" : "false"}`);
      }
      return gasGet({ action: "store", admin: includeAdmin ? "true" : "false" });
    },

    async listAssets() {
      if (cfg().provider === "rest") return restRequest("/assets");
      return gasGet({ action: "assets" });
    },

    // Auth
    async login(email, password) {
      if (cfg().provider === "rest") {
        return restRequest("/auth/login", "POST", { email, password });
      }
      return gasPost("login", { email, password });
    },

    async register(userData) {
      if (cfg().provider === "rest") {
        return restRequest("/auth/register", "POST", userData);
      }
      return gasPost("register", userData);
    },

    async toggleUserActive(id) {
      if (cfg().provider === "rest") {
        return restRequest(`/users/${encodeURIComponent(id)}/toggle`, "POST");
      }
      return gasPost("toggle_user_active", { id });
    },

    // Packages (flexible editable pricing)
    async upsertPackage(pkg) {
      if (cfg().provider === "rest") return restRequest("/packages", "POST", { package: pkg });
      return gasPost("upsert_package", { package: pkg });
    },

    async deletePackage(id) {
      if (cfg().provider === "rest") {
        return restRequest(`/packages/${encodeURIComponent(id)}`, "DELETE");
      }
      return gasPost("delete_package", { id });
    },

    // Assets (tables, chairs, desks, lighting, etc.)
    async upsertAsset(asset) {
      if (cfg().provider === "rest") return restRequest("/assets", "POST", { asset });
      return gasPost("upsert_asset", { asset });
    },

    async adjustAssetStock(assetId, field, delta) {
      if (cfg().provider === "rest") {
        return restRequest(`/assets/${encodeURIComponent(assetId)}/adjust`, "POST", {
          field,
          delta,
        });
      }
      return gasPost("adjust_asset_stock", { assetId, field, delta });
    },

    async deleteAsset(assetId) {
      if (cfg().provider === "rest") {
        return restRequest(`/assets/${encodeURIComponent(assetId)}`, "DELETE");
      }
      return gasPost("delete_asset", { assetId });
    },

    // Orders / Bookings
    async placeOrder(order) {
      if (cfg().provider === "rest") return restRequest("/orders", "POST", { order });
      return gasPost("place_order", { order });
    },

    async updateOrderStatus(id, status) {
      if (cfg().provider === "rest") {
        return restRequest(`/orders/${encodeURIComponent(id)}/status`, "PATCH", { status });
      }
      return gasPost("update_order_status", { id, status });
    },

    // Reviews, Settings, Media
    async addReview(review) {
      if (cfg().provider === "rest") return restRequest("/reviews", "POST", { review });
      return gasPost("add_review", { review });
    },

    async saveSettings(settings) {
      if (cfg().provider === "rest") return restRequest("/settings", "PUT", { settings });
      return gasPost("save_settings", { settings });
    },

    async uploadMedia(payload) {
      if (cfg().provider === "rest") return restRequest("/media/upload", "POST", payload);
      return gasPost("upload_media", payload);
    },

    // SuperUser Backup / Restore / Reset
    async backupStore() {
      if (cfg().provider === "rest") return restRequest("/admin/backup");
      return gasPost("backup_store");
    },

    async restoreStore(snapshot) {
      if (cfg().provider === "rest") return restRequest("/admin/restore", "POST", { snapshot });
      return gasPost("restore_store", { snapshot });
    },

    async resetStore() {
      if (cfg().provider === "rest") return restRequest("/admin/reset", "POST");
      return gasPost("reset_store");
    },
  };
})();
