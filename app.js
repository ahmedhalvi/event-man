/**
 * Halvi Events & Gatherings — Storefront, Assets & Admin Console (app.js)
 */
(function () {
  const cfg = () => window.HALVI_CONFIG || {};
  const api = () => window.HALVI_API;

  const state = {
    packages: [],
    assets: [],
    orders: [],
    reviews: [],
    promotions: [],
    users: [],
    settings: {
      brandName: cfg().brandName || "Halvi Events & Gatherings",
      areasCovered: (cfg().areasCovered || []).join(", "),
      currency: cfg().currency || "PKR",
      whatsapp: "+923000000000",
      coreZoneFee: 0,
      outskirtsZoneFee: 7500,
    },
    selectedCategory: "All",
    selectedAssetCategory: "All",
    cart: [], // { kind: 'package'|'asset', id, name, variationLabel, unitPrice, qty, slots }
    user: null,
    reviewPage: 1,
    reviewsPerPage: 4,
    adminTab: "packages",
    editingPackageId: null,
    editingAssetId: null,
  };

  // -------------------- FORMATTERS & HELPERS --------------------

  function money(val) {
    const n = Number(val || 0);
    return `Rs. ${n.toLocaleString()}`;
  }

  function escapeHtml(str) {
    return String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function saveSession() {
    try {
      const key = cfg().sessionStorageKey || "halvi_events_session_v1";
      sessionStorage.setItem(key, JSON.stringify({ user: state.user, cart: state.cart }));
    } catch (_) {}
  }

  function loadSession() {
    try {
      const key = cfg().sessionStorageKey || "halvi_events_session_v1";
      const raw = sessionStorage.getItem(key);
      if (!raw) return;
      const parsed = JSON.parse(raw);
      if (parsed.user) state.user = parsed.user;
      if (Array.isArray(parsed.cart)) state.cart = parsed.cart;
    } catch (_) {}
  }

  function isStaff() {
    return state.user && (state.user.role === "admin" || state.user.role === "superuser");
  }

  function isSuperUser() {
    return state.user && state.user.role === "superuser";
  }

  // -------------------- BOOTSTRAP & DATA SYNC --------------------

  async function initApp() {
    loadSession();
    bindStaticEvents();
    applyBranding();
    renderAll();

    const includeAdmin = Boolean(isStaff());
    const res = await api().getStore(includeAdmin);
    if (res && res.ok) {
      applyStorePayload(res);
    } else {
      seedDemoFallback();
    }
    applyBranding();
    renderAll();
    handleDeepLink();
  }

  function applyStorePayload(payload) {
    if (Array.isArray(payload.packages)) state.packages = payload.packages;
    if (Array.isArray(payload.assets)) state.assets = payload.assets;
    if (Array.isArray(payload.orders)) state.orders = payload.orders;
    if (Array.isArray(payload.reviews)) state.reviews = payload.reviews;
    if (Array.isArray(payload.promotions)) state.promotions = payload.promotions;
    if (Array.isArray(payload.users)) state.users = payload.users;
    if (payload.settings && typeof payload.settings === "object") {
      state.settings = { ...state.settings, ...payload.settings };
    }
  }

  function seedDemoFallback() {
    if (!state.packages.length) {
      state.packages = [
        {
          id: "PKG-INTIMATE",
          name: "Intimate Gathering Setup",
          category: "Weddings & Dawat",
          description: "Warm lighting, dining tables, seating, and coordinator support.",
          image: "",
          variations: [
            { label: "50 Guests", origPrice: 120000, salePrice: 98000, slots: 6 },
            { label: "100 Guests", origPrice: 185000, salePrice: 155000, slots: 4 },
          ],
          bulkRule: { minQty: 2, discount: 20000, label: "Book 2+ Events Save Rs. 20,000" },
          active: true,
        },
        {
          id: "PKG-CORP",
          name: "Corporate Seminar & Desk Layout",
          category: "Corporate",
          description: "Registration desks, conference chairs, podium, and PA setup.",
          image: "",
          variations: [
            { label: "40 Attendees", origPrice: 85000, salePrice: 72000, slots: 8 },
            { label: "120 Attendees", origPrice: 165000, salePrice: 140000, slots: 5 },
          ],
          bulkRule: null,
          active: true,
        },
      ];
    }
    if (!state.assets.length) {
      state.assets = [
        { assetId: "AST-TBL-6FT", name: "Banquet Tables (6ft)", category: "Tables", totalQty: 40, damagedQty: 2, availableQty: 38, condition: "Good", unitRate: 1200, notes: "Warehouse A" },
        { assetId: "AST-CHR-CHI", name: "Chiavari Chairs", category: "Chairs", totalQty: 220, damagedQty: 6, availableQty: 214, condition: "Good", unitRate: 350, notes: "Gold & Ivory" },
        { assetId: "AST-DSK-REG", name: "Event Desks / Counters", category: "Desks", totalQty: 18, damagedQty: 1, availableQty: 17, condition: "Good", unitRate: 1800, notes: "Front desk" },
        { assetId: "AST-LGT-WARM", name: "String & Uplight Kit", category: "Lighting", totalQty: 24, damagedQty: 0, availableQty: 24, condition: "Good", unitRate: 2500, notes: "Outdoor ready" },
      ];
    }
  }

  function applyBranding() {
    const brand = state.settings.brandName || "Halvi Events & Gatherings";
    document.title = `${brand} — Event Packages & Asset Rentals`;
    const brandEl = document.getElementById("brand-name");
    const footerEl = document.getElementById("footer-brand");
    if (brandEl) brandEl.textContent = brand;
    if (footerEl) footerEl.textContent = brand;

    const wa = String(state.settings.whatsapp || "+923000000000").replace(/[^\d]/g, "");
    const fab = document.getElementById("whatsapp-fab");
    if (fab && wa) fab.href = `https://wa.me/${wa}`;

    const areas = (state.settings.areasCovered || "")
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    const list = areas.length ? areas : cfg().areasCovered || ["Clifton", "DHA", "PECHS", "Saddar"];
    const areasWrap = document.getElementById("areas-list");
    if (areasWrap) {
      areasWrap.innerHTML = list
        .map(
          (a) =>
            `<span class="px-3 py-1.5 rounded-full bg-emerald-50 text-emerald-900 border border-emerald-200 text-xs font-medium">${escapeHtml(a)}</span>`
        )
        .join("");
    }

    const adminBtn = document.getElementById("admin-btn");
    if (adminBtn) adminBtn.classList.toggle("hidden", !isStaff());

    const authBtn = document.getElementById("auth-btn");
    if (authBtn) authBtn.textContent = state.user ? state.user.name || "Account" : "Account";
  }

  function bindStaticEvents() {
    document.getElementById("reviews-prev")?.addEventListener("click", () => {
      if (state.reviewPage > 1) {
        state.reviewPage -= 1;
        renderReviews();
      }
    });
    document.getElementById("reviews-next")?.addEventListener("click", () => {
      const totalPages = Math.max(1, Math.ceil(state.reviews.length / state.reviewsPerPage));
      if (state.reviewPage < totalPages) {
        state.reviewPage += 1;
        renderReviews();
      }
    });
    document.getElementById("review-form")?.addEventListener("submit", async (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      const review = {
        name: String(fd.get("name") || "").trim(),
        rating: Number(fd.get("rating") || 5),
        comment: String(fd.get("comment") || "").trim(),
      };
      const res = await api().addReview(review);
      if (res && res.ok) {
        state.reviews.unshift({ id: res.id, ...review, date: new Date().toISOString(), approved: true });
        e.target.reset();
        state.reviewPage = 1;
        renderReviews();
        alert("Thank you! Your review has been posted.");
      } else {
        alert(res?.error || "Could not submit review.");
      }
    });
  }

  function renderAll() {
    renderCategoryTabs();
    renderPackages();
    renderAssetFilters();
    renderAssetsShowcase();
    renderReviews();
    renderCartBadge();
  }

  // -------------------- PACKAGES & VARIATIONS --------------------

  function renderCategoryTabs() {
    const wrap = document.getElementById("category-tabs");
    if (!wrap) return;
    const cats = ["All", ...new Set(state.packages.filter((p) => p.active !== false).map((p) => p.category || "Events"))];
    wrap.innerHTML = cats
      .map((c) => {
        const active = c === state.selectedCategory;
        return `<button type="button" onclick="window.__selectPkgCat('${escapeHtml(c)}')" class="px-3.5 py-1.5 rounded-full text-xs font-semibold transition ${
          active ? "bg-emerald-700 text-white" : "bg-white text-slate-700 border border-slate-300 hover:bg-slate-100"
        }">${escapeHtml(c)}</button>`;
      })
      .join("");
  }

  window.__selectPkgCat = function (cat) {
    state.selectedCategory = cat;
    renderCategoryTabs();
    renderPackages();
  };

  function renderPackages() {
    const grid = document.getElementById("packages-grid");
    if (!grid) return;
    const items = state.packages.filter(
      (p) => p.active !== false && (state.selectedCategory === "All" || p.category === state.selectedCategory)
    );
    if (!items.length) {
      grid.innerHTML = `<div class="col-span-full bg-white border border-slate-200 rounded-2xl p-6 text-sm text-slate-500">No packages in this category yet.</div>`;
      return;
    }

    grid.innerHTML = items
      .map((pkg) => {
        const vars = Array.isArray(pkg.variations) && pkg.variations.length
          ? pkg.variations
          : [{ label: "Standard", origPrice: 0, salePrice: 0, slots: 99 }];
        const optionsHtml = vars
          .map(
            (v, idx) =>
              `<option value="${idx}">${escapeHtml(v.label)} — ${money(v.salePrice)}${
                Number(v.origPrice) > Number(v.salePrice) ? ` (was ${money(v.origPrice)})` : ""
              }</option>`
          )
          .join("");
        const v0 = vars[0];
        const bulkBadge = pkg.bulkRule && pkg.bulkRule.label
          ? `<div class="text-[11px] font-medium text-emerald-800 bg-emerald-50 border border-emerald-200 rounded-lg px-2.5 py-1 mt-2">${escapeHtml(pkg.bulkRule.label)}</div>`
          : "";

        return `
          <article class="bg-white border border-slate-200 rounded-2xl overflow-hidden flex flex-col shadow-sm">
            <div class="h-44 bg-slate-100 flex items-center justify-center overflow-hidden">
              ${
                pkg.image
                  ? `<img src="${escapeHtml(pkg.image)}" alt="${escapeHtml(pkg.name)}" class="w-full h-full object-cover" />`
                  : `<div class="text-xs font-medium text-slate-400">${escapeHtml(pkg.category || "Event Package")}</div>`
              }
            </div>
            <div class="p-5 flex-1 flex flex-col">
              <div class="flex items-start justify-between gap-2">
                <h3 class="font-bold text-slate-900 text-base">${escapeHtml(pkg.name)}</h3>
                <span class="text-[11px] px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 shrink-0">${escapeHtml(pkg.category || "Events")}</span>
              </div>
              <p class="text-xs text-slate-500 mt-1.5 line-clamp-2">${escapeHtml(pkg.description || "")}</p>
              ${bulkBadge}

              <div class="mt-4">
                <label class="block text-[11px] font-semibold text-slate-600 mb-1">Tier / Pricing</label>
                <select id="pkg-var-${escapeHtml(pkg.id)}" onchange="window.__syncPkgPrice('${escapeHtml(pkg.id)}')" class="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs bg-white">
                  ${optionsHtml}
                </select>
              </div>

              <div id="pkg-price-${escapeHtml(pkg.id)}" class="mt-3 flex items-baseline gap-2">
                <span class="text-lg font-extrabold text-emerald-800">${money(v0.salePrice)}</span>
                ${
                  Number(v0.origPrice) > Number(v0.salePrice)
                    ? `<span class="text-xs line-through text-slate-400">${money(v0.origPrice)}</span>`
                    : ""
                }
              </div>

              <div class="mt-4 pt-3 border-t border-slate-100 flex items-center gap-2">
                <button type="button" onclick="window.__addPkgToBooking('${escapeHtml(pkg.id)}')" class="flex-1 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold">
                  Add to Booking
                </button>
                <button type="button" onclick="window.shareItem('package','${escapeHtml(pkg.id)}')" class="px-3 py-2 rounded-xl border border-slate-300 hover:bg-slate-100 text-xs font-medium">
                  Share
                </button>
              </div>
            </div>
          </article>
        `;
      })
      .join("");
  }

  window.__syncPkgPrice = function (pkgId) {
    const pkg = state.packages.find((p) => p.id === pkgId);
    const sel = document.getElementById(`pkg-var-${pkgId}`);
    const priceEl = document.getElementById(`pkg-price-${pkgId}`);
    if (!pkg || !sel || !priceEl) return;
    const v = (pkg.variations || [])[Number(sel.value || 0)] || { origPrice: 0, salePrice: 0 };
    priceEl.innerHTML = `<span class="text-lg font-extrabold text-emerald-800">${money(v.salePrice)}</span>${
      Number(v.origPrice) > Number(v.salePrice)
        ? `<span class="text-xs line-through text-slate-400">${money(v.origPrice)}</span>`
        : ""
    }`;
  };

  window.__addPkgToBooking = function (pkgId) {
    const pkg = state.packages.find((p) => p.id === pkgId);
    if (!pkg) return;
    const sel = document.getElementById(`pkg-var-${pkgId}`);
    const vars = pkg.variations || [];
    const v = vars[Number(sel ? sel.value : 0)] || { label: "Standard", salePrice: 0, slots: 99 };
    addToCart({
      kind: "package",
      id: pkg.id,
      name: pkg.name,
      variationLabel: v.label,
      unitPrice: Number(v.salePrice || 0),
      qty: 1,
      maxQty: Number(v.slots || 99),
    });
  };

  // -------------------- ASSETS SHOWCASE --------------------

  function renderAssetFilters() {
    const wrap = document.getElementById("asset-category-filters");
    if (!wrap) return;
    const cats = ["All", ...new Set(state.assets.map((a) => a.category || "Misc"))];
    wrap.innerHTML = cats
      .map((c) => {
        const active = c === state.selectedAssetCategory;
        return `<button type="button" onclick="window.__selectAssetCat('${escapeHtml(c)}')" class="px-3 py-1 rounded-full text-xs font-semibold ${
          active ? "bg-slate-900 text-white" : "bg-white text-slate-700 border border-slate-300 hover:bg-slate-100"
        }">${escapeHtml(c)}</button>`;
      })
      .join("");
  }

  window.__selectAssetCat = function (cat) {
    state.selectedAssetCategory = cat;
    renderAssetFilters();
    renderAssetsShowcase();
  };

  function renderAssetsShowcase() {
    const grid = document.getElementById("assets-grid");
    if (!grid) return;
    const list = state.assets.filter(
      (a) => state.selectedAssetCategory === "All" || a.category === state.selectedAssetCategory
    );
    if (!list.length) {
      grid.innerHTML = `<div class="col-span-full bg-white border border-slate-200 rounded-2xl p-5 text-sm text-slate-500">No assets recorded yet.</div>`;
      return;
    }

    grid.innerHTML = list
      .map((a) => {
        const avail = Math.max(0, Number(a.availableQty ?? Number(a.totalQty || 0) - Number(a.damagedQty || 0)));
        const badgeColor =
          avail === 0
            ? "bg-rose-100 text-rose-800"
            : a.condition === "Needs Repair"
            ? "bg-amber-100 text-amber-800"
            : "bg-emerald-100 text-emerald-800";

        return `
          <div class="bg-white border border-slate-200 rounded-2xl p-4 flex flex-col justify-between">
            <div>
              <div class="flex items-center justify-between gap-2">
                <span class="text-[11px] font-semibold uppercase tracking-wide text-slate-500">${escapeHtml(a.category || "Misc")}</span>
                <span class="text-[11px] px-2 py-0.5 rounded-full font-semibold ${badgeColor}">${escapeHtml(a.condition || "Good")}</span>
              </div>
              <h3 class="font-bold text-slate-900 mt-1">${escapeHtml(a.name)}</h3>
              <div class="mt-3 grid grid-cols-3 gap-1.5 text-center bg-slate-50 rounded-xl p-2 border border-slate-100">
                <div>
                  <div class="text-[10px] text-slate-500">Total</div>
                  <div class="text-xs font-bold text-slate-800">${Number(a.totalQty || 0)}</div>
                </div>
                <div>
                  <div class="text-[10px] text-slate-500">Damaged</div>
                  <div class="text-xs font-bold text-rose-700">${Number(a.damagedQty || 0)}</div>
                </div>
                <div>
                  <div class="text-[10px] text-slate-500">Available</div>
                  <div class="text-xs font-bold text-emerald-700">${avail}</div>
                </div>
              </div>
              ${a.notes ? `<p class="text-[11px] text-slate-500 mt-2">${escapeHtml(a.notes)}</p>` : ""}
            </div>
            <div class="mt-4 flex items-center justify-between gap-2">
              <span class="text-xs font-bold text-slate-700">${Number(a.unitRate) ? `${money(a.unitRate)} / unit` : "Package item"}</span>
              <button
                type="button"
                ${avail === 0 ? "disabled" : ""}
                onclick="window.__addAssetToBooking('${escapeHtml(a.assetId)}')"
                class="px-3 py-1.5 rounded-lg text-xs font-semibold ${
                  avail === 0 ? "bg-slate-200 text-slate-400 cursor-not-allowed" : "bg-slate-900 hover:bg-slate-800 text-white"
                }"
              >
                ${avail === 0 ? "Unavailable" : "Add Asset"}
              </button>
            </div>
          </div>
        `;
      })
      .join("");
  }

  window.__addAssetToBooking = function (assetId) {
    const a = state.assets.find((x) => x.assetId === assetId);
    if (!a) return;
    const avail = Math.max(0, Number(a.availableQty ?? Number(a.totalQty || 0) - Number(a.damagedQty || 0)));
    if (avail <= 0) return;
    addToCart({
      kind: "asset",
      id: a.assetId,
      name: a.name,
      variationLabel: a.category || "Asset",
      unitPrice: Number(a.unitRate || 0),
      qty: 1,
      maxQty: avail,
    });
  };

  // -------------------- BOOKING DRAWER & CHECKOUT --------------------

  function addToCart(item) {
    const existing = state.cart.find(
      (c) => c.kind === item.kind && c.id === item.id && c.variationLabel === item.variationLabel
    );
    if (existing) {
      existing.qty = Math.min(item.maxQty || 999, existing.qty + item.qty);
    } else {
      state.cart.push(item);
    }
    saveSession();
    renderCartBadge();
    openCartDrawer();
  }

  function renderCartBadge() {
    const count = state.cart.reduce((sum, i) => sum + Number(i.qty || 1), 0);
    const el = document.getElementById("cart-count");
    if (el) el.textContent = String(count);
  }

  window.openCartDrawer = function () {
    const drawer = document.getElementById("cart-drawer");
    if (!drawer) return;
    drawer.classList.remove("hidden");
    drawer.classList.add("flex");
    renderCartDrawer();
  };

  window.closeCartDrawer = function () {
    const drawer = document.getElementById("cart-drawer");
    if (!drawer) return;
    drawer.classList.add("hidden");
    drawer.classList.remove("flex");
  };

  function calcCartTotals(zone = "core") {
    const subtotal = state.cart.reduce((s, i) => s + Number(i.unitPrice || 0) * Number(i.qty || 1), 0);
    let bulkDiscount = 0;
    state.cart.forEach((item) => {
      if (item.kind === "package") {
        const pkg = state.packages.find((p) => p.id === item.id);
        const rule = pkg && pkg.bulkRule;
        if (rule && Number(item.qty) >= Number(rule.minQty || 2)) {
          bulkDiscount += Number(rule.discount || 0);
        }
      }
    });
    const delivery =
      zone === "outskirts"
        ? Number(state.settings.outskirtsZoneFee || 7500)
        : Number(state.settings.coreZoneFee || 0);
    const total = Math.max(0, subtotal - bulkDiscount + delivery);
    return { subtotal, bulkDiscount, delivery, total };
  }

  function renderCartDrawer() {
    const body = document.getElementById("cart-body");
    const footer = document.getElementById("cart-footer");
    if (!body || !footer) return;

    if (!state.cart.length) {
      body.innerHTML = `<p class="text-sm text-slate-500">Your booking list is empty. Add a package or rental asset.</p>`;
      footer.innerHTML = "";
      return;
    }

    body.innerHTML = state.cart
      .map(
        (item, idx) => `
          <div class="border border-slate-200 rounded-xl p-3 flex items-center justify-between gap-2">
            <div>
              <div class="font-semibold text-sm text-slate-900">${escapeHtml(item.name)}</div>
              <div class="text-xs text-slate-500">${escapeHtml(item.variationLabel)} • ${money(item.unitPrice)}</div>
            </div>
            <div class="flex items-center gap-1.5">
              <button type="button" onclick="window.__cartQty(${idx},-1)" class="w-7 h-7 rounded border border-slate-300 text-xs">-</button>
              <span class="text-xs font-bold w-6 text-center">${item.qty}</span>
              <button type="button" onclick="window.__cartQty(${idx},1)" class="w-7 h-7 rounded border border-slate-300 text-xs">+</button>
            </div>
          </div>
        `
      )
      .join("");

    const t = calcCartTotals("core");
    footer.innerHTML = `
      <div class="flex justify-between text-xs text-slate-600"><span>Subtotal</span><span>${money(t.subtotal)}</span></div>
      <div class="flex justify-between text-xs text-emerald-700"><span>Bundle Discount</span><span>-${money(t.bulkDiscount)}</span></div>
      <div class="flex justify-between text-xs text-slate-600"><span>Zone Fee (Core)</span><span>${money(t.delivery)}</span></div>
      <div class="flex justify-between font-bold text-sm text-slate-900 pt-1 border-t border-slate-200"><span>Estimated Total</span><span>${money(t.total)}</span></div>
      <form id="booking-checkout-form" class="pt-2 space-y-2">
        <input name="name" required value="${escapeHtml(state.user?.name || "")}" placeholder="Client / Organizer name" class="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs" />
        <input name="phone" required value="${escapeHtml(state.user?.phone || "")}" placeholder="Phone / WhatsApp" class="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs" />
        <input name="eventDate" type="date" required class="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs" />
        <select name="zone" class="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs">
          <option value="core">Core Zone (Clifton / DHA / PECHS / Saddar)</option>
          <option value="outskirts">Outskirts / Travel Surcharge</option>
        </select>
        <input name="venue" required placeholder="Venue / Street address" class="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs" />
        <button type="submit" class="w-full py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-semibold text-xs">
          Confirm Booking Request
        </button>
      </form>
    `;

    document.getElementById("booking-checkout-form")?.addEventListener("submit", async (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      const zone = String(fd.get("zone") || "core");
      const totals = calcCartTotals(zone);
      const order = {
        date: new Date().toISOString(),
        status: "Pending",
        customer: {
          name: String(fd.get("name") || "").trim(),
          phone: String(fd.get("phone") || "").trim(),
          eventDate: String(fd.get("eventDate") || ""),
          zone,
          venue: String(fd.get("venue") || "").trim(),
          userId: state.user?.id || "guest",
        },
        items: state.cart,
        freeGifts: [],
        ...totals,
      };
      const res = await api().placeOrder(order);
      if (res && res.ok) {
        state.orders.unshift({ id: res.id, ...order });
        state.cart = [];
        saveSession();
        renderCartBadge();
        renderCartDrawer();
        alert(`Booking submitted! Reference: ${res.id}`);
      } else {
        alert(res?.error || "Booking failed.");
      }
    });
  }

  window.__cartQty = function (idx, delta) {
    const item = state.cart[idx];
    if (!item) return;
    const next = item.qty + delta;
    if (next <= 0) state.cart.splice(idx, 1);
    else item.qty = Math.min(item.maxQty || 999, next);
    saveSession();
    renderCartBadge();
    renderCartDrawer();
  };

  // -------------------- REVIEWS --------------------

  function renderReviews() {
    const grid = document.getElementById("reviews-grid");
    const label = document.getElementById("reviews-page-label");
    if (!grid) return;
    const totalPages = Math.max(1, Math.ceil(state.reviews.length / state.reviewsPerPage));
    state.reviewPage = Math.min(state.reviewPage, totalPages);
    if (label) label.textContent = `${state.reviewPage} / ${totalPages}`;

    const start = (state.reviewPage - 1) * state.reviewsPerPage;
    const slice = state.reviews.slice(start, start + state.reviewsPerPage);
    if (!slice.length) {
      grid.innerHTML = `<p class="text-sm text-slate-500 col-span-full">No reviews yet.</p>`;
      return;
    }
    grid.innerHTML = slice
      .map(
        (r) => `
          <div class="border border-slate-200 rounded-xl p-4 bg-slate-50">
            <div class="flex items-center justify-between">
              <span class="font-bold text-sm text-slate-900">${escapeHtml(r.name)}</span>
              <span class="text-xs font-semibold text-amber-600">${"★".repeat(Number(r.rating || 5))}</span>
            </div>
            <p class="text-xs text-slate-600 mt-2">${escapeHtml(r.comment)}</p>
          </div>
        `
      )
      .join("");
  }

  // -------------------- AUTH MODAL --------------------

  window.openAuthModal = function () {
    const modal = document.getElementById("auth-modal");
    if (!modal) return;
    modal.classList.remove("hidden");
    modal.classList.add("flex");
    renderAuthModal();
  };

  window.closeAuthModal = function () {
    const modal = document.getElementById("auth-modal");
    if (!modal) return;
    modal.classList.add("hidden");
    modal.classList.remove("flex");
  };

  function renderAuthModal() {
    const body = document.getElementById("auth-modal-body");
    if (!body) return;
    if (state.user) {
      const myOrders = state.orders.filter((o) => o.customer && o.customer.userId === state.user.id);
      body.innerHTML = `
        <div class="space-y-4">
          <div class="p-3 rounded-xl bg-slate-50 border border-slate-200">
            <div class="font-bold text-slate-900">${escapeHtml(state.user.name || state.user.email)}</div>
            <div class="text-xs text-slate-500">Role: ${escapeHtml(state.user.role || "customer")}</div>
          </div>
          <div class="flex gap-2">
            ${isStaff() ? `<button type="button" onclick="closeAuthModal();openAdminModal();" class="flex-1 py-2 rounded-xl bg-slate-900 text-white text-xs font-semibold">Open Admin</button>` : ""}
            <button type="button" onclick="window.__logout()" class="flex-1 py-2 rounded-xl border border-rose-300 text-rose-700 text-xs font-semibold">Sign Out</button>
          </div>
          <div>
            <h4 class="font-bold text-sm mb-2">Your Bookings (${myOrders.length})</h4>
            <div class="space-y-2 max-h-56 overflow-y-auto">
              ${
                myOrders.length
                  ? myOrders
                      .map(
                        (o) => `<div class="border border-slate-200 rounded-xl p-2.5 text-xs flex justify-between"><span>${escapeHtml(o.id)} • ${escapeHtml(o.status)}</span><span class="font-bold">${money(o.total)}</span></div>`
                      )
                      .join("")
                  : `<p class="text-xs text-slate-500">No bookings yet.</p>`
              }
            </div>
          </div>
        </div>
      `;
      return;
    }

    body.innerHTML = `
      <form id="login-form" class="space-y-3">
        <input name="email" type="email" required placeholder="Email address" class="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm" />
        <input name="password" type="password" required placeholder="Password" class="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm" />
        <button type="submit" class="w-full py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-semibold text-sm">Sign In</button>
      </form>
      <label class="mt-3 flex items-center gap-2 text-xs text-slate-600 cursor-pointer">
        <input id="guest-checkout-check" type="checkbox" onchange="if(this.checked){closeAuthModal();openCartDrawer();}" />
        <span>Continue without login (Guest Booking)</span>
      </label>
      <hr class="my-4" />
      <form id="register-form" class="space-y-2.5">
        <div class="text-xs font-bold text-slate-700">Create Account</div>
        <input name="name" required placeholder="Full name" class="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs" />
        <input name="email" type="email" required placeholder="Email" class="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs" />
        <input name="phone" placeholder="Phone" class="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs" />
        <input name="password" type="password" required placeholder="Password" class="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs" />
        <button type="submit" class="w-full py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-semibold text-xs">Create Account</button>
      </form>
    `;

    document.getElementById("login-form")?.addEventListener("submit", async (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      const res = await api().login(String(fd.get("email") || ""), String(fd.get("password") || ""));
      if (!res || !res.ok) return alert(res?.error || "Login failed.");
      state.user = res.user;
      if (res.store) applyStorePayload(res.store);
      saveSession();
      applyBranding();
      renderAll();
      renderAuthModal();
    });

    document.getElementById("register-form")?.addEventListener("submit", async (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      const res = await api().register({
        name: String(fd.get("name") || ""),
        email: String(fd.get("email") || ""),
        phone: String(fd.get("phone") || ""),
        password: String(fd.get("password") || ""),
      });
      if (!res || !res.ok) return alert(res?.error || "Registration failed.");
      state.user = res.user;
      saveSession();
      applyBranding();
      renderAuthModal();
    });
  }

  window.__logout = function () {
    state.user = null;
    saveSession();
    applyBranding();
    renderAuthModal();
  };

  // -------------------- ADMIN & SUPERUSER CONSOLE --------------------

  window.openAdminModal = function () {
    if (!isStaff()) return openAuthModal();
    const modal = document.getElementById("admin-modal");
    const badge = document.getElementById("admin-role-badge");
    if (badge) badge.textContent = state.user.role.toUpperCase();
    modal.classList.remove("hidden");
    modal.classList.add("flex");
    renderAdminTabs();
    renderAdminContent();
  };

  window.closeAdminModal = function () {
    const modal = document.getElementById("admin-modal");
    if (!modal) return;
    modal.classList.add("hidden");
    modal.classList.remove("flex");
  };

  function renderAdminTabs() {
    const wrap = document.getElementById("admin-tabs");
    if (!wrap) return;
    const tabs = [
      { id: "packages", label: "Packages" },
      { id: "assets", label: "Assets" },
      { id: "orders", label: "Orders" },
      { id: "settings", label: "Settings" },
    ];
    if (isSuperUser()) {
      tabs.push({ id: "users", label: "Users" });
      tabs.push({ id: "backup", label: "Backup / Reset" });
    }
    wrap.innerHTML = tabs
      .map(
        (t) => `<button type="button" onclick="window.__setAdminTab('${t.id}')" class="px-3.5 py-2 rounded-xl text-xs font-semibold text-left whitespace-nowrap ${
          state.adminTab === t.id ? "bg-emerald-700 text-white" : "text-slate-700 hover:bg-slate-200/70"
        }">${t.label}</button>`
      )
      .join("");
  }

  window.__setAdminTab = function (tab) {
    state.adminTab = tab;
    renderAdminTabs();
    renderAdminContent();
  };

  function renderAdminContent() {
    const el = document.getElementById("admin-content");
    if (!el) return;
    if (state.adminTab === "packages") return renderAdminPackages(el);
    if (state.adminTab === "assets") return renderAdminAssets(el);
    if (state.adminTab === "orders") return renderAdminOrders(el);
    if (state.adminTab === "settings") return renderAdminSettings(el);
    if (state.adminTab === "users" && isSuperUser()) return renderAdminUsers(el);
    if (state.adminTab === "backup" && isSuperUser()) return renderAdminBackup(el);
  }

  function renderAdminPackages(el) {
    const editing = state.packages.find((p) => p.id === state.editingPackageId) || {};
    const firstVar = (editing.variations && editing.variations[0]) || { label: "100 Guests", origPrice: 185000, salePrice: 155000, slots: 5 };
    el.innerHTML = `
      <form id="pkg-form" class="bg-slate-50 border border-slate-200 rounded-2xl p-4 grid grid-cols-1 sm:grid-cols-3 gap-3 mb-6">
        <input name="name" required value="${escapeHtml(editing.name || "")}" placeholder="Package name" class="px-3 py-2 rounded-xl border border-slate-300 text-xs" />
        <input name="category" value="${escapeHtml(editing.category || "Weddings & Dawat")}" placeholder="Category" class="px-3 py-2 rounded-xl border border-slate-300 text-xs" />
        <input name="varLabel" value="${escapeHtml(firstVar.label)}" placeholder="Tier label (e.g. 100 Guests)" class="px-3 py-2 rounded-xl border border-slate-300 text-xs" />
        <input name="origPrice" type="number" value="${Number(firstVar.origPrice || 0)}" placeholder="Orig / MRP" class="px-3 py-2 rounded-xl border border-slate-300 text-xs" />
        <input name="salePrice" type="number" value="${Number(firstVar.salePrice || 0)}" placeholder="Sale / Rate" class="px-3 py-2 rounded-xl border border-slate-300 text-xs" />
        <input name="slots" type="number" value="${Number(firstVar.slots || 5)}" placeholder="Slots" class="px-3 py-2 rounded-xl border border-slate-300 text-xs" />
        <input name="description" value="${escapeHtml(editing.description || "")}" placeholder="Description" class="sm:col-span-2 px-3 py-2 rounded-xl border border-slate-300 text-xs" />
        <div class="flex gap-2">
          <button type="submit" class="flex-1 py-2 rounded-xl bg-emerald-700 text-white text-xs font-semibold">${editing.id ? "Update" : "Add"} Package</button>
          ${editing.id ? `<button type="button" onclick="window.__cancelEditPkg()" class="px-3 py-2 rounded-xl border border-slate-300 text-xs">Cancel</button>` : ""}
        </div>
      </form>
      <div class="space-y-2">
        ${state.packages
          .map(
            (p) => `<div class="border border-slate-200 rounded-xl p-3 flex items-center justify-between gap-2 text-xs">
              <div><span class="font-bold">${escapeHtml(p.name)}</span> <span class="text-slate-500">(${escapeHtml(p.category)})</span></div>
              <div class="flex gap-2">
                <button type="button" onclick="window.__editPkg('${escapeHtml(p.id)}')" class="px-2.5 py-1 rounded border border-slate-300">Edit</button>
                <button type="button" onclick="window.__delPkg('${escapeHtml(p.id)}')" class="px-2.5 py-1 rounded border border-rose-300 text-rose-700">Delete</button>
              </div>
            </div>`
          )
          .join("")}
      </div>
    `;
    document.getElementById("pkg-form")?.addEventListener("submit", async (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      const pkg = {
        id: editing.id || undefined,
        name: String(fd.get("name") || "").trim(),
        category: String(fd.get("category") || "Events").trim(),
        description: String(fd.get("description") || "").trim(),
        image: editing.image || "",
        variations: [
          {
            label: String(fd.get("varLabel") || "Standard").trim(),
            origPrice: Number(fd.get("origPrice") || 0),
            salePrice: Number(fd.get("salePrice") || 0),
            slots: Number(fd.get("slots") || 5),
          },
        ],
        bulkRule: editing.bulkRule || null,
        defaultAssets: editing.defaultAssets || [],
        active: true,
      };
      const res = await api().upsertPackage(pkg);
      if (res && res.ok) {
        pkg.id = res.id;
        const idx = state.packages.findIndex((x) => x.id === pkg.id);
        if (idx >= 0) state.packages[idx] = pkg;
        else state.packages.unshift(pkg);
        state.editingPackageId = null;
        renderPackages();
        renderAdminContent();
      }
    });
  }

  window.__editPkg = (id) => {
    state.editingPackageId = id;
    renderAdminContent();
  };
  window.__cancelEditPkg = () => {
    state.editingPackageId = null;
    renderAdminContent();
  };
  window.__delPkg = async (id) => {
    const res = await api().deletePackage(id);
    if (res && res.ok) {
      state.packages = state.packages.filter((x) => x.id !== id);
      renderPackages();
      renderAdminContent();
    }
  };

  function renderAdminAssets(el) {
    const editing = state.assets.find((a) => a.assetId === state.editingAssetId) || {};
    const totalUnits = state.assets.reduce((s, a) => s + Number(a.totalQty || 0), 0);
    const damagedUnits = state.assets.reduce((s, a) => s + Number(a.damagedQty || 0), 0);
    const availUnits = Math.max(0, totalUnits - damagedUnits);

    el.innerHTML = `
      <div class="grid grid-cols-3 gap-3 mb-5">
        <div class="bg-slate-50 border border-slate-200 rounded-xl p-3"><div class="text-[11px] text-slate-500">Total Units</div><div class="text-lg font-bold">${totalUnits}</div></div>
        <div class="bg-slate-50 border border-slate-200 rounded-xl p-3"><div class="text-[11px] text-slate-500">Damaged / Repair</div><div class="text-lg font-bold text-rose-700">${damagedUnits}</div></div>
        <div class="bg-slate-50 border border-slate-200 rounded-xl p-3"><div class="text-[11px] text-slate-500">Available</div><div class="text-lg font-bold text-emerald-700">${availUnits}</div></div>
      </div>

      <form id="asset-form" class="bg-slate-50 border border-slate-200 rounded-2xl p-4 grid grid-cols-1 sm:grid-cols-4 gap-3 mb-6">
        <input name="name" required value="${escapeHtml(editing.name || "")}" placeholder="Asset (e.g. Banquet Tables)" class="px-3 py-2 rounded-xl border border-slate-300 text-xs" />
        <select name="category" class="px-3 py-2 rounded-xl border border-slate-300 text-xs bg-white">
          ${["Tables", "Chairs", "Desks", "Lighting", "Misc"]
            .map((c) => `<option value="${c}" ${editing.category === c ? "selected" : ""}>${c}</option>`)
            .join("")}
        </select>
        <input name="totalQty" type="number" required value="${Number(editing.totalQty || 0)}" placeholder="Total Qty" class="px-3 py-2 rounded-xl border border-slate-300 text-xs" />
        <input name="damagedQty" type="number" value="${Number(editing.damagedQty || 0)}" placeholder="Damaged Qty" class="px-3 py-2 rounded-xl border border-slate-300 text-xs" />
        <select name="condition" class="px-3 py-2 rounded-xl border border-slate-300 text-xs bg-white">
          ${["Good", "Needs Repair", "Retired"]
            .map((c) => `<option value="${c}" ${editing.condition === c ? "selected" : ""}>${c}</option>`)
            .join("")}
        </select>
        <input name="unitRate" type="number" value="${Number(editing.unitRate || 0)}" placeholder="Unit Rate (PKR)" class="px-3 py-2 rounded-xl border border-slate-300 text-xs" />
        <input name="notes" value="${escapeHtml(editing.notes || "")}" placeholder="Storage / notes" class="px-3 py-2 rounded-xl border border-slate-300 text-xs" />
        <div class="flex gap-2">
          <button type="submit" class="flex-1 py-2 rounded-xl bg-emerald-700 text-white text-xs font-semibold">${editing.assetId ? "Save" : "Add Asset"}</button>
          ${editing.assetId ? `<button type="button" onclick="window.__cancelEditAsset()" class="px-2.5 py-2 rounded-xl border border-slate-300 text-xs">X</button>` : ""}
        </div>
      </form>

      <div class="overflow-x-auto border border-slate-200 rounded-xl">
        <table class="w-full text-xs text-left">
          <thead class="bg-slate-100 text-slate-600">
            <tr>
              <th class="p-2.5">Asset</th>
              <th class="p-2.5">Category</th>
              <th class="p-2.5">Total</th>
              <th class="p-2.5">Damaged</th>
              <th class="p-2.5">Avail</th>
              <th class="p-2.5">Actions</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-200">
            ${state.assets
              .map((a) => {
                const avail = Math.max(0, Number(a.totalQty || 0) - Number(a.damagedQty || 0));
                return `<tr>
                  <td class="p-2.5 font-semibold">${escapeHtml(a.name)}</td>
                  <td class="p-2.5">${escapeHtml(a.category)}</td>
                  <td class="p-2.5">${Number(a.totalQty || 0)}</td>
                  <td class="p-2.5 text-rose-700">${Number(a.damagedQty || 0)}</td>
                  <td class="p-2.5 text-emerald-700 font-bold">${avail}</td>
                  <td class="p-2.5 flex flex-wrap gap-1">
                    <button type="button" onclick="window.__adjAsset('${escapeHtml(a.assetId)}','totalQty',1)" class="px-2 py-0.5 rounded border">+1</button>
                    <button type="button" onclick="window.__adjAsset('${escapeHtml(a.assetId)}','totalQty',-1)" class="px-2 py-0.5 rounded border">-1</button>
                    <button type="button" onclick="window.__adjAsset('${escapeHtml(a.assetId)}','damagedQty',1)" class="px-2 py-0.5 rounded border text-rose-700">+Dmg</button>
                    <button type="button" onclick="window.__editAsset('${escapeHtml(a.assetId)}')" class="px-2 py-0.5 rounded border">Edit</button>
                    <button type="button" onclick="window.__delAsset('${escapeHtml(a.assetId)}')" class="px-2 py-0.5 rounded border text-rose-700">Del</button>
                  </td>
                </tr>`;
              })
              .join("")}
          </tbody>
        </table>
      </div>
    `;

    document.getElementById("asset-form")?.addEventListener("submit", async (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      const totalQty = Number(fd.get("totalQty") || 0);
      const damagedQty = Number(fd.get("damagedQty") || 0);
      const asset = {
        assetId: editing.assetId || undefined,
        name: String(fd.get("name") || "").trim(),
        category: String(fd.get("category") || "Misc"),
        totalQty,
        damagedQty,
        availableQty: Math.max(0, totalQty - damagedQty),
        condition: String(fd.get("condition") || "Good"),
        unitRate: Number(fd.get("unitRate") || 0),
        notes: String(fd.get("notes") || "").trim(),
      };
      const res = await api().upsertAsset(asset);
      if (res && res.ok) {
        asset.assetId = res.assetId;
        const idx = state.assets.findIndex((x) => x.assetId === asset.assetId);
        if (idx >= 0) state.assets[idx] = asset;
        else state.assets.unshift(asset);
        state.editingAssetId = null;
        renderAssetFilters();
        renderAssetsShowcase();
        renderAdminContent();
      }
    });
  }

  window.__editAsset = (id) => {
    state.editingAssetId = id;
    renderAdminContent();
  };
  window.__cancelEditAsset = () => {
    state.editingAssetId = null;
    renderAdminContent();
  };
  window.__adjAsset = async (assetId, field, delta) => {
    const res = await api().adjustAssetStock(assetId, field, delta);
    if (res && res.ok) {
      const a = state.assets.find((x) => x.assetId === assetId);
      if (a) {
        a[field] = Math.max(0, Number(a[field] || 0) + delta);
        a.availableQty = Math.max(0, Number(a.totalQty || 0) - Number(a.damagedQty || 0));
      }
      renderAssetsShowcase();
      renderAdminContent();
    }
  };
  window.__delAsset = async (assetId) => {
    const res = await api().deleteAsset(assetId);
    if (res && res.ok) {
      state.assets = state.assets.filter((x) => x.assetId !== assetId);
      renderAssetFilters();
      renderAssetsShowcase();
      renderAdminContent();
    }
  };

  function renderAdminOrders(el) {
    if (!state.orders.length) {
      el.innerHTML = `<p class="text-sm text-slate-500">No bookings yet.</p>`;
      return;
    }
    el.innerHTML = `<div class="space-y-2.5">${state.orders
      .map(
        (o) => `<div class="border border-slate-200 rounded-xl p-3 flex flex-wrap items-center justify-between gap-2 text-xs">
          <div>
            <div class="font-bold">${escapeHtml(o.id)} — ${escapeHtml(o.customer?.name || "Client")}</div>
            <div class="text-slate-500">Event: ${escapeHtml(o.customer?.eventDate || "-")} • Total: ${money(o.total)}</div>
          </div>
          <select onchange="window.__setOrderStatus('${escapeHtml(o.id)}',this.value)" class="px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white">
            ${["Pending", "Confirmed", "Completed", "Cancelled"]
              .map((st) => `<option value="${st}" ${o.status === st ? "selected" : ""}>${st}</option>`)
              .join("")}
          </select>
        </div>`
      )
      .join("")}</div>`;
  }

  window.__setOrderStatus = async (id, status) => {
    const res = await api().updateOrderStatus(id, status);
    if (res && res.ok) {
      const o = state.orders.find((x) => x.id === id);
      if (o) o.status = status;
    }
  };

  function renderAdminSettings(el) {
    el.innerHTML = `
      <form id="settings-form" class="space-y-3 max-w-xl">
        <input name="brandName" value="${escapeHtml(state.settings.brandName || "")}" placeholder="Brand Name" class="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs" />
        <input name="areasCovered" value="${escapeHtml(state.settings.areasCovered || "")}" placeholder="Areas Covered (comma separated)" class="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs" />
        <input name="whatsapp" value="${escapeHtml(state.settings.whatsapp || "")}" placeholder="WhatsApp number" class="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs" />
        <div class="grid grid-cols-2 gap-3">
          <input name="coreZoneFee" type="number" value="${Number(state.settings.coreZoneFee || 0)}" placeholder="Core Zone Fee" class="px-3 py-2 rounded-xl border border-slate-300 text-xs" />
          <input name="outskirtsZoneFee" type="number" value="${Number(state.settings.outskirtsZoneFee || 7500)}" placeholder="Outskirts Fee" class="px-3 py-2 rounded-xl border border-slate-300 text-xs" />
        </div>
        <button type="submit" class="px-4 py-2 rounded-xl bg-emerald-700 text-white text-xs font-semibold">Save Settings</button>
      </form>
    `;
    document.getElementById("settings-form")?.addEventListener("submit", async (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      const next = {
        brandName: String(fd.get("brandName") || ""),
        areasCovered: String(fd.get("areasCovered") || ""),
        whatsapp: String(fd.get("whatsapp") || ""),
        coreZoneFee: Number(fd.get("coreZoneFee") || 0),
        outskirtsZoneFee: Number(fd.get("outskirtsZoneFee") || 0),
      };
      const res = await api().saveSettings(next);
      if (res && res.ok) {
        state.settings = { ...state.settings, ...next };
        applyBranding();
        alert("Settings saved.");
      }
    });
  }

  function renderAdminUsers(el) {
    el.innerHTML = `<div class="space-y-2">${state.users
      .map(
        (u) => `<div class="border border-slate-200 rounded-xl p-3 flex items-center justify-between text-xs">
          <div><span class="font-bold">${escapeHtml(u.name || u.email)}</span> <span class="text-slate-500">(${escapeHtml(u.role)})</span></div>
          <button type="button" onclick="window.__toggleUser('${escapeHtml(u.id)}')" class="px-3 py-1 rounded border ${
            u.active === false ? "border-emerald-300 text-emerald-700" : "border-rose-300 text-rose-700"
          }">${u.active === false ? "Activate" : "Deactivate"}</button>
        </div>`
      )
      .join("")}</div>`;
  }

  window.__toggleUser = async (id) => {
    const res = await api().toggleUserActive(id);
    if (res && res.ok) {
      const u = state.users.find((x) => x.id === id);
      if (u) u.active = res.active;
      renderAdminContent();
    }
  };

  function renderAdminBackup(el) {
    el.innerHTML = `
      <div class="space-y-4 max-w-xl">
        <div class="flex flex-wrap gap-2">
          <button type="button" onclick="window.__exportSnapshot()" class="px-4 py-2 rounded-xl bg-slate-900 text-white text-xs font-semibold">Download JSON Backup (incl. Assets)</button>
          <button type="button" onclick="window.__resetStore()" class="px-4 py-2 rounded-xl border border-rose-300 text-rose-700 text-xs font-semibold">Reset Store Data</button>
        </div>
        <div>
          <label class="block text-xs font-semibold mb-1">Restore from JSON Snapshot</label>
          <input type="file" accept="application/json" onchange="window.__restoreSnapshotFile(this)" class="text-xs" />
        </div>
      </div>
    `;
  }

  window.__exportSnapshot = async () => {
    const res = await api().backupStore();
    const snap = res && res.snapshot ? res.snapshot : { packages: state.packages, assets: state.assets, orders: state.orders };
    const blob = new Blob([JSON.stringify(snap, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `halvi-events-backup-${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  window.__restoreSnapshotFile = async (input) => {
    const file = input.files && input.files[0];
    if (!file) return;
    const snap = JSON.parse(await file.text());
    const res = await api().restoreStore(snap);
    if (res && res.ok) {
      applyStorePayload(snap);
      renderAll();
      alert("Snapshot restored.");
    }
  };

  window.__resetStore = async () => {
    if (!confirm("Reset packages, assets, orders, reviews, and promotions?")) return;
    const res = await api().resetStore();
    if (res && res.ok) {
      state.packages = [];
      state.assets = [];
      state.orders = [];
      state.reviews = [];
      renderAll();
      renderAdminContent();
    }
  };

  // -------------------- SHARING & DEEP LINKS --------------------

  window.shareItem = async function (kind, id) {
    const url = `${window.location.origin}${window.location.pathname}?${kind}=${encodeURIComponent(id)}`;
    if (navigator.share) {
      try {
        await navigator.share({ title: state.settings.brandName, url });
        return;
      } catch (_) {}
    }
    navigator.clipboard?.writeText(url);
    alert("Link copied: " + url);
  };

  function handleDeepLink() {
    const params = new URLSearchParams(window.location.search);
    if (params.get("package")) document.getElementById("packages")?.scrollIntoView({ behavior: "smooth" });
    if (params.get("asset")) document.getElementById("assets-showcase")?.scrollIntoView({ behavior: "smooth" });
  }

  document.addEventListener("DOMContentLoaded", initApp);
})();
