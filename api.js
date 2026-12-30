/**
 * Halvi Events & Gatherings — Event & Asset OS API Adapter (api.js)
 */
(function () {
  const cfg = () => window.HALVI_CONFIG || {};

  async function requestWithTimeout(url, options = {}) {
    const ms = cfg().requestTimeoutMs || 20000;
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), ms);
    try {
      const res = await fetch(url, { ...options, signal: ctrl.signal });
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
    return requestWithTimeout(`${base}?${qs}`, { method: "GET" });
  }

  async function gasPost(action, payload = {}) {
    const base = cfg().gasUrl;
    if (!base || base.includes("YOUR_DEPLOYED_GAS_WEB_APP_URL")) {
      return { ok: false, offline: true, error: "GAS URL not configured." };
    }
    return requestWithTimeout(base, {
      method: "POST",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify({ action, ...payload }),
    });
  }

  async function restRequest(path, method = "GET", body = null) {
    const base = (cfg().restBaseUrl || "").replace(/\/+$/, "");
    if (!base) return { ok: false, offline: true, error: "REST URL not configured." };
    const opts = { method, headers: { "Content-Type": "application/json" } };
    if (body) opts.body = JSON.stringify(body);
    return requestWithTimeout(`${base}${path}`, opts);
  }

  window.HALVI_API = {
    async getPortal(includeAdmin = false) {
      if (cfg().provider === "rest") {
        return restRequest(`/portal?admin=${includeAdmin ? "true" : "false"}`);
      }
      return gasGet({ action: "portal", admin: includeAdmin ? "true" : "false" });
    },

    async getAvailability(eventDate) {
      if (cfg().provider === "rest") {
        return restRequest(`/availability?date=${encodeURIComponent(eventDate || "")}`);
      }
      return gasGet({ action: "availability", date: eventDate || "" });
    },

    // Auth
    async login(email, password) {
      if (cfg().provider === "rest") return restRequest("/auth/login", "POST", { email, password });
      return gasPost("login", { email, password });
    },

    async register(data) {
      if (cfg().provider === "rest") return restRequest("/auth/register", "POST", data);
      return gasPost("register", data);
    },

    async toggleUserActive(id) {
      if (cfg().provider === "rest") {
        return restRequest(`/users/${encodeURIComponent(id)}/toggle`, "POST");
      }
      return gasPost("toggle_user_active", { id });
    },

    // Packages / Productions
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

    // Asset Yard
    async upsertAsset(asset) {
      if (cfg().provider === "rest") return restRequest("/assets", "POST", { asset });
      return gasPost("upsert_asset", { asset });
    },

    async adjustAssetStock(assetId, field, delta) {
      if (cfg().provider === "rest") {
        return restRequest(`/assets/${encodeURIComponent(assetId)}/adjust`, "POST", { field, delta });
      }
      return gasPost("adjust_asset_stock", { assetId, field, delta });
    },

    async deleteAsset(assetId) {
      if (cfg().provider === "rest") {
        return restRequest(`/assets/${encodeURIComponent(assetId)}`, "DELETE");
      }
      return gasPost("delete_asset", { assetId });
    },

    // Bookings
    async createBooking(booking) {
      if (cfg().provider === "rest") return restRequest("/bookings", "POST", { booking });
      return gasPost("create_booking", { booking });
    },

    async updateBookingStatus(id, status) {
      if (cfg().provider === "rest") {
        return restRequest(`/bookings/${encodeURIComponent(id)}/status`, "PATCH", { status });
      }
      return gasPost("update_booking_status", { id, status });
    },

    // Reviews, Settings, Drive Media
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

    // SuperUser Snapshots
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
