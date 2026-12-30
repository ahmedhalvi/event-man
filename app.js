/**
 * Halvi Events & Gatherings — Event Production & Asset OS (app.js)
 */
(function () {
  const cfg = () => window.HALVI_CONFIG || {};
  const api = () => window.HALVI_API;

  const state = {
    packages: [],
    assets: [],
    bookings: [],
    reviews: [],
    users: [],
    settings: {
      brandName: cfg().brandName || "Halvi Events & Gatherings",
      tagline: cfg().tagline || "Architectural Staging, Live Productions & Asset Yard",
      areasCovered: (cfg().areasCovered || []).join(", "),
      coreZoneFee: 0,
      outskirtsZoneFee: 8500,
      whatsapp: "+923000000000",
    },
    prodCategory: "All",
    yardCategory: "All",
    availabilityDate: "",
    availabilityMap: {}, // assetId -> { reservedOnDate, freeOnDate }
    runSheet: [], // { kind: 'package'|'asset', id, title, tierLabel, unitRate, qty, maxQty }
    user: null,
    revPage: 1,
    revPerPage: 4,
    adminTab: "productions",
    editPkgId: null,
    editAssetId: null,
  };

  function money(val) {
    return `Rs. ${Number(val || 0).toLocaleString()}`;
  }

  function esc(str) {
    return String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function saveSession() {
    try {
      const key = cfg().sessionStorageKey || "halvi_events_os_session_v1";
      sessionStorage.setItem(key, JSON.stringify({ user: state.user, runSheet: state.runSheet }));
    } catch (_) {}
  }

  function loadSession() {
    try {
      const key = cfg().sessionStorageKey || "halvi_events_os_session_v1";
      const raw = sessionStorage.getItem(key);
      if (!raw) return;
      const parsed = JSON.parse(raw);
      if (parsed.user) state.user = parsed.user;
      if (Array.isArray(parsed.runSheet)) state.runSheet = parsed.runSheet;
    } catch (_) {}
  }

  function isStaff() {
    return state.user && (state.user.role === "admin" || state.user.role === "superuser");
  }

  function isSuperUser() {
    return state.user && state.user.role === "superuser";
  }

  async function init() {
    loadSession();
    bindForms();

    const dateInput = document.getElementById("availability-date");
    if (dateInput) dateInput.min = new Date().toISOString().slice(0, 10);

    applyBrand();
    renderAll();

    const res = await api().getPortal(Boolean(isStaff()));
    if (res && res.ok) {
      applyPortal(res);
    } else {
      seedDefaults();
    }
    applyBrand();
    renderAll();
  }

  function applyPortal(payload) {
    if (Array.isArray(payload.packages)) state.packages = payload.packages;
    if (Array.isArray(payload.assets)) state.assets = payload.assets;
    if (Array.isArray(payload.bookings)) state.bookings = payload.bookings;
    if (Array.isArray(payload.reviews)) state.reviews = payload.reviews;
    if (Array.isArray(payload.users)) state.users = payload.users;
    if (payload.settings) state.settings = { ...state.settings, ...payload.settings };
  }

  function seedDefaults() {
    if (!state.packages.length) {
      state.packages = [
        {
          id: "EVT-GALA",
          title: "Courtyard Gala & Stage",
          category: "Receptions",
          tagline: "Architectural truss canopy, warm pin-spots, banquet tables, and host desk.",
          coverUrl: "",
          tiers: [
            { label: "100 Guests", origPrice: 240000, salePrice: 205000, slots: 6 },
            { label: "250 Guests", origPrice: 420000, salePrice: 365000, slots: 4 },
          ],
          bundleRule: { minQty: 2, discount: 35000, label: "2+ Event Dates Save Rs. 35,000" },
          active: true,
        },
        {
          id: "EVT-SUMMIT",
          title: "Executive Summit & Briefing",
          category: "Corporate",
          tagline: "Registration desks, delegate seating, lectern, and acoustic support.",
          coverUrl: "",
          tiers: [
            { label: "60 Delegates", origPrice: 130000, salePrice: 112000, slots: 8 },
            { label: "150 Delegates", origPrice: 235000, salePrice: 198000, slots: 5 },
          ],
          bundleRule: null,
          active: true,
        },
      ];
    }
    if (!state.assets.length) {
      state.assets = [
        { assetId: "YARD-TBL-6", name: "Banquet Tables (6ft)", category: "Tables", totalQty: 45, damagedQty: 2, availableQty: 43, condition: "Ready", rentalRate: 1400, yardZone: "Bay A", notes: "Linen-ready" },
        { assetId: "YARD-CHR-CH", name: "Chiavari Seating", category: "Chairs", totalQty: 260, damagedQty: 8, availableQty: 252, condition: "Ready", rentalRate: 400, yardZone: "Bay B", notes: "Champagne & ivory" },
        { assetId: "YARD-DSK-RG", name: "Registration Desks", category: "Desks", totalQty: 16, damagedQty: 1, availableQty: 15, condition: "Ready", rentalRate: 2200, yardZone: "Bay C", notes: "Modular front counters" },
        { assetId: "YARD-LGT-WL", name: "Warm Uplight & Wash Kit", category: "Lighting", totalQty: 32, damagedQty: 0, availableQty: 32, condition: "Ready", rentalRate: 2800, yardZone: "Vault 1", notes: "Wireless DMX" },
      ];
    }
  }

  function applyBrand() {
    const brand = state.settings.brandName || "Halvi Events & Gatherings";
    document.title = `${brand} — Event Production & Asset OS`;
    const brandEl = document.getElementById("brand-name");
    const footerEl = document.getElementById("footer-brand");
    if (brandEl) brandEl.textContent = brand;
    if (footerEl) footerEl.textContent = brand;

    const waDigits = String(state.settings.whatsapp || "+923000000000").replace(/[^\d]/g, "");
    const fab = document.getElementById("whatsapp-fab");
    if (fab && waDigits) fab.href = `https://wa.me/${waDigits}`;

    const zones = (state.settings.areasCovered || "")
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    const list = zones.length ? zones : cfg().areasCovered || ["Clifton", "DHA", "PECHS", "Saddar"];
    const zonesEl = document.getElementById("zones-list");
    if (zonesEl) {
      zonesEl.innerHTML = list
        .map(
          (z) =>
            `<span class="px-3.5 py-1.5 rounded-full bg-[#F7F4EE] border border-stone-300 text-xs font-semibold text-[#121417]">${esc(z)}</span>`
        )
        .join("");
    }

    const adminBtn = document.getElementById("admin-btn");
    if (adminBtn) adminBtn.classList.toggle("hidden", !isStaff());

    const authBtn = document.getElementById("auth-btn");
    if (authBtn) authBtn.textContent = state.user ? state.user.name || "Client Portal" : "Client Login";
  }

  function bindForms() {
    document.getElementById("rev-prev")?.addEventListener("click", () => {
      if (state.revPage > 1) {
        state.revPage -= 1;
        renderReviews();
      }
    });
    document.getElementById("rev-next")?.addEventListener("click", () => {
      const pages = Math.max(1, Math.ceil(state.reviews.length / state.revPerPage));
      if (state.revPage < pages) {
        state.revPage += 1;
        renderReviews();
      }
    });
    document.getElementById("review-form")?.addEventListener("submit", async (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      const rev = {
        clientName: String(fd.get("clientName") || "").trim(),
        eventType: String(fd.get("eventType") || "Private Event").trim(),
        rating: Number(fd.get("rating") || 5),
        quote: String(fd.get("quote") || "").trim(),
      };
      const res = await api().addReview(rev);
      if (res && res.ok) {
        state.reviews.unshift({ id: res.id, ...rev, date: new Date().toISOString(), approved: true });
        e.target.reset();
        state.revPage = 1;
        renderReviews();
        alert("Review recorded.");
      } else {
        alert(res?.error || "Could not submit review.");
      }
    });
  }

  function renderAll() {
    renderHeroKpis();
    renderProductionFilters();
    renderProductions();
    renderYardFilters();
    renderYard();
    renderReviews();
    renderRunSheetBadge();
  }

  function renderHeroKpis() {
    const activePkgs = state.packages.filter((p) => p.active !== false).length;
    const dmg = state.assets.reduce((s, a) => s + Number(a.damagedQty || 0), 0);
    const avail = state.assets.reduce((s, a) => {
      const mapEntry = state.availabilityMap[a.assetId];
      if (mapEntry) return s + Number(mapEntry.freeOnDate || 0);
      return s + Math.max(0, Number(a.totalQty || 0) - Number(a.damagedQty || 0));
    }, 0);

    const pEl = document.getElementById("kpi-packages");
    const aEl = document.getElementById("kpi-assets-avail");
    const dEl = document.getElementById("kpi-assets-dmg");
    const badge = document.getElementById("hero-date-badge");
    if (pEl) pEl.textContent = String(activePkgs);
    if (aEl) aEl.textContent = String(avail);
    if (dEl) dEl.textContent = String(dmg);
    if (badge) badge.textContent = state.availabilityDate ? `Date: ${state.availabilityDate}` : "All Dates";
  }

  window.__checkAvailability = async function () {
    const input = document.getElementById("availability-date");
    const dateVal = input ? input.value : "";
    state.availabilityDate = dateVal;
    if (!dateVal) {
      state.availabilityMap = {};
      renderHeroKpis();
      renderYard();
      return;
    }
    const res = await api().getAvailability(dateVal);
    if (res && res.ok && Array.isArray(res.assets)) {
      const map = {};
      res.assets.forEach((a) => {
        map[a.assetId] = { reservedOnDate: Number(a.reservedOnDate || 0), freeOnDate: Number(a.freeOnDate || 0) };
      });
      state.availabilityMap = map;
    }
    renderHeroKpis();
    renderYard();
  };

  window.__clearAvailability = () => {
    const input = document.getElementById("availability-date");
    if (input) input.value = "";
    state.availabilityDate = "";
    state.availabilityMap = {};
    renderHeroKpis();
    renderYard();
  };

  // -------------------- PRODUCTIONS --------------------

  function renderProductionFilters() {
    const wrap = document.getElementById("production-filters");
    if (!wrap) return;
    const cats = ["All", ...new Set(state.packages.filter((p) => p.active !== false).map((p) => p.category || "Signature"))];
    wrap.innerHTML = cats
      .map(
        (c) => `<button type="button" onclick="window.__setProdCat('${esc(c)}')" class="px-4 py-1.5 rounded-full text-xs font-semibold ${
          state.prodCategory === c ? "bg-[#121417] text-[#F7F4EE]" : "bg-white border border-stone-300 text-stone-700 hover:bg-stone-100"
        }">${esc(c)}</button>`
      )
      .join("");
  }

  window.__setProdCat = (c) => {
    state.prodCategory = c;
    renderProductionFilters();
    renderProductions();
  };

  function renderProductions() {
    const grid = document.getElementById("productions-grid");
    if (!grid) return;
    const items = state.packages.filter(
      (p) => p.active !== false && (state.prodCategory === "All" || p.category === state.prodCategory)
    );
    if (!items.length) {
      grid.innerHTML = `<div class="col-span-full bg-white border border-stone-200 rounded-2xl p-6 text-sm text-stone-500">No productions in this category.</div>`;
      return;
    }

    grid.innerHTML = items
      .map((pkg) => {
        const tiers = Array.isArray(pkg.tiers) && pkg.tiers.length
          ? pkg.tiers
          : [{ label: "Standard Brief", origPrice: 0, salePrice: 0, slots: 10 }];
        const t0 = tiers[0];
        return `
          <article class="bg-white border border-stone-200 rounded-2xl overflow-hidden flex flex-col justify-between">
            <div>
              <div class="h-44 bg-[#121417] text-[#E5C98B] flex items-end p-5 relative overflow-hidden">
                ${pkg.coverUrl ? `<img src="${esc(pkg.coverUrl)}" alt="${esc(pkg.title)}" class="absolute inset-0 w-full h-full object-cover opacity-55" />` : ""}
                <div class="relative z-10">
                  <span class="text-[10px] uppercase tracking-[0.22em] text-[#C8A252] font-bold">${esc(pkg.category || "Signature")}</span>
                  <h3 class="font-editorial text-3xl font-bold text-white leading-tight mt-0.5">${esc(pkg.title)}</h3>
                </div>
              </div>
              <div class="p-5 space-y-3">
                <p class="text-xs text-stone-600 leading-relaxed">${esc(pkg.tagline || "")}</p>
                ${
                  pkg.bundleRule?.label
                    ? `<div class="text-[11px] font-semibold text-[#8C6A23] bg-[#F7F4EE] border border-[#C8A252]/40 rounded-lg px-3 py-1.5">${esc(pkg.bundleRule.label)}</div>`
                    : ""
                }
                <div>
                  <label class="block text-[10px] uppercase tracking-[0.16em] text-stone-500 font-bold mb-1">Guest Tier</label>
                  <select id="tier-${esc(pkg.id)}" onchange="window.__syncTier('${esc(pkg.id)}')" class="w-full px-3 py-2 rounded-xl border border-stone-300 text-xs bg-white">
                    ${tiers
                      .map(
                        (t, i) =>
                          `<option value="${i}">${esc(t.label)} — ${money(t.salePrice)}${
                            Number(t.origPrice) > Number(t.salePrice) ? ` (rack ${money(t.origPrice)})` : ""
                          }</option>`
                      )
                      .join("")}
                  </select>
                </div>
                <div id="tier-price-${esc(pkg.id)}" class="flex items-baseline gap-2 pt-1">
                  <span class="text-lg font-extrabold text-[#121417]">${money(t0.salePrice)}</span>
                  ${Number(t0.origPrice) > Number(t0.salePrice) ? `<span class="text-xs line-through text-stone-400">${money(t0.origPrice)}</span>` : ""}
                </div>
              </div>
            </div>
            <div class="px-5 pb-5">
              <button type="button" onclick="window.__addPkg('${esc(pkg.id)}')" class="w-full py-2.5 rounded-xl bg-[#121417] hover:bg-stone-800 text-[#F7F4EE] text-xs font-bold uppercase tracking-[0.12em]">
                Add to Run Sheet
              </button>
            </div>
          </article>
        `;
      })
      .join("");
  }

  window.__syncTier = (pkgId) => {
    const pkg = state.packages.find((p) => p.id === pkgId);
    const sel = document.getElementById(`tier-${pkgId}`);
    const el = document.getElementById(`tier-price-${pkgId}`);
    if (!pkg || !sel || !el) return;
    const t = (pkg.tiers || [])[Number(sel.value || 0)] || { origPrice: 0, salePrice: 0 };
    el.innerHTML = `<span class="text-lg font-extrabold text-[#121417]">${money(t.salePrice)}</span>${
      Number(t.origPrice) > Number(t.salePrice) ? `<span class="text-xs line-through text-stone-400">${money(t.origPrice)}</span>` : ""
    }`;
  };

  window.__addPkg = (pkgId) => {
    const pkg = state.packages.find((p) => p.id === pkgId);
    if (!pkg) return;
    const sel = document.getElementById(`tier-${pkgId}`);
    const t = (pkg.tiers || [])[Number(sel ? sel.value : 0)] || { label: "Standard", salePrice: 0, slots: 10 };
    pushRunSheet({
      kind: "package",
      id: pkg.id,
      title: pkg.title,
      tierLabel: t.label,
      unitRate: Number(t.salePrice || 0),
      qty: 1,
      maxQty: Number(t.slots || 20),
    });
  };

  // -------------------- ASSET YARD --------------------

  function renderYardFilters() {
    const wrap = document.getElementById("yard-filters");
    if (!wrap) return;
    const cats = ["All", ...new Set(state.assets.map((a) => a.category || "Tables"))];
    wrap.innerHTML = cats
      .map(
        (c) => `<button type="button" onclick="window.__setYardCat('${esc(c)}')" class="px-3.5 py-1.5 rounded-full text-xs font-semibold ${
          state.yardCategory === c ? "bg-[#C8A252] text-[#121417]" : "bg-white border border-stone-300 text-stone-700 hover:bg-stone-100"
        }">${esc(c)}</button>`
      )
      .join("");
  }

  window.__setYardCat = (c) => {
    state.yardCategory = c;
    renderYardFilters();
    renderYard();
  };

  function renderYard() {
    const grid = document.getElementById("yard-grid");
    if (!grid) return;
    const list = state.assets.filter((a) => state.yardCategory === "All" || a.category === state.yardCategory);
    if (!list.length) {
      grid.innerHTML = `<div class="col-span-full bg-white border border-stone-200 rounded-2xl p-6 text-sm text-stone-500">No yard assets in this category.</div>`;
      return;
    }

    grid.innerHTML = list
      .map((a) => {
        const baseAvail = Math.max(0, Number(a.totalQty || 0) - Number(a.damagedQty || 0));
        const mapEntry = state.availabilityMap[a.assetId];
        const free = mapEntry ? mapEntry.freeOnDate : baseAvail;
        return `
          <div class="bg-white border border-stone-200 rounded-2xl p-5 flex flex-col justify-between">
            <div>
              <div class="flex items-center justify-between text-[11px] font-bold uppercase tracking-wider text-stone-500">
                <span>${esc(a.category)} • ${esc(a.yardZone || "Yard")}</span>
                <span class="${free === 0 ? "text-rose-700" : "text-emerald-800"}">${esc(a.condition || "Ready")}</span>
              </div>
              <h3 class="font-editorial text-2xl font-bold text-[#121417] mt-1">${esc(a.name)}</h3>
              <div class="mt-3 grid grid-cols-3 gap-1.5 text-center bg-[#F7F4EE] rounded-xl p-2.5 border border-stone-200/70">
                <div><div class="text-[10px] text-stone-500">Total</div><div class="text-xs font-extrabold">${Number(a.totalQty || 0)}</div></div>
                <div><div class="text-[10px] text-stone-500">Damaged</div><div class="text-xs font-extrabold text-rose-700">${Number(a.damagedQty || 0)}</div></div>
                <div><div class="text-[10px] text-stone-500">${mapEntry ? "Free Date" : "Ready"}</div><div class="text-xs font-extrabold text-emerald-800">${free}</div></div>
              </div>
              ${a.notes ? `<p class="text-[11px] text-stone-500 mt-2">${esc(a.notes)}</p>` : ""}
            </div>
            <div class="mt-4 flex items-center justify-between gap-2">
              <span class="text-xs font-bold text-stone-700">${Number(a.rentalRate) ? `${money(a.rentalRate)} / unit` : "Included"}</span>
              <button
                type="button"
                ${free <= 0 ? "disabled" : ""}
                onclick="window.__addAsset('${esc(a.assetId)}')"
                class="px-3.5 py-2 rounded-xl text-xs font-bold ${
                  free <= 0 ? "bg-stone-200 text-stone-400 cursor-not-allowed" : "bg-[#121417] text-[#F7F4EE] hover:bg-stone-800"
                }"
              >
                ${free <= 0 ? "Booked" : "Reserve"}
              </button>
            </div>
          </div>
        `;
      })
      .join("");
  }

  window.__addAsset = (assetId) => {
    const a = state.assets.find((x) => x.assetId === assetId);
    if (!a) return;
    const baseAvail = Math.max(0, Number(a.totalQty || 0) - Number(a.damagedQty || 0));
    const free = state.availabilityMap[assetId] ? state.availabilityMap[assetId].freeOnDate : baseAvail;
    if (free <= 0) return;
    pushRunSheet({
      kind: "asset",
      id: a.assetId,
      title: a.name,
      tierLabel: a.category,
      unitRate: Number(a.rentalRate || 0),
      qty: 1,
      maxQty: free,
    });
  };

  // -------------------- RUN SHEET DRAWER --------------------

  function pushRunSheet(item) {
    const existing = state.runSheet.find((r) => r.kind === item.kind && r.id === item.id && r.tierLabel === item.tierLabel);
    if (existing) existing.qty = Math.min(item.maxQty || 999, existing.qty + item.qty);
    else state.runSheet.push(item);
    saveSession();
    renderRunSheetBadge();
    openRunSheetDrawer();
  }

  function renderRunSheetBadge() {
    const total = state.runSheet.reduce((s, r) => s + Number(r.qty || 1), 0);
    const el = document.getElementById("runsheet-count");
    if (el) el.textContent = String(total);
  }

  window.openRunSheetDrawer = () => {
    const d = document.getElementById("runsheet-drawer");
    if (!d) return;
    d.classList.remove("hidden");
    d.classList.add("flex");
    renderRunSheet();
  };

  window.closeRunSheetDrawer = () => {
    const d = document.getElementById("runsheet-drawer");
    if (!d) return;
    d.classList.add("hidden");
    d.classList.remove("flex");
  };

  function calcTotals(zone = "core") {
    const subtotal = state.runSheet.reduce((s, r) => s + Number(r.unitRate || 0) * Number(r.qty || 1), 0);
    let bundleDiscount = 0;
    state.runSheet.forEach((r) => {
      if (r.kind === "package") {
        const pkg = state.packages.find((p) => p.id === r.id);
        const rule = pkg?.bundleRule;
        if (rule && Number(r.qty) >= Number(rule.minQty || 2)) bundleDiscount += Number(rule.discount || 0);
      }
    });
    const zoneFee = zone === "outskirts" ? Number(state.settings.outskirtsZoneFee || 8500) : Number(state.settings.coreZoneFee || 0);
    const total = Math.max(0, subtotal - bundleDiscount + zoneFee);
    return { subtotal, bundleDiscount, zoneFee, total };
  }

  function renderRunSheet() {
    const body = document.getElementById("runsheet-body");
    const footer = document.getElementById("runsheet-footer");
    if (!body || !footer) return;
    if (!state.runSheet.length) {
      body.innerHTML = `<p class="text-sm text-stone-500">Your run sheet is empty. Add an event production or yard asset.</p>`;
      footer.innerHTML = "";
      return;
    }
    body.innerHTML = state.runSheet
      .map(
        (r, i) => `
          <div class="bg-white border border-stone-200 rounded-xl p-3.5 flex items-center justify-between gap-2">
            <div>
              <div class="font-bold text-sm text-[#121417]">${esc(r.title)}</div>
              <div class="text-xs text-stone-500">${esc(r.tierLabel)} • ${money(r.unitRate)}</div>
            </div>
            <div class="flex items-center gap-1.5">
              <button type="button" onclick="window.__rsQty(${i},-1)" class="w-7 h-7 rounded border border-stone-300 text-xs">-</button>
              <span class="text-xs font-bold w-6 text-center">${r.qty}</span>
              <button type="button" onclick="window.__rsQty(${i},1)" class="w-7 h-7 rounded border border-stone-300 text-xs">+</button>
            </div>
          </div>
        `
      )
      .join("");

    const t = calcTotals("core");
    footer.innerHTML = `
      <div class="flex justify-between text-xs text-stone-600"><span>Subtotal</span><span>${money(t.subtotal)}</span></div>
      <div class="flex justify-between text-xs text-[#8C6A23]"><span>Bundle Savings</span><span>-${money(t.bundleDiscount)}</span></div>
      <div class="flex justify-between font-bold text-sm text-[#121417] pt-1 border-t border-stone-200"><span>Estimate (Core Zone)</span><span>${money(t.total)}</span></div>
      <form id="booking-form" class="pt-2 space-y-2">
        <input name="name" required value="${esc(state.user?.name || "")}" placeholder="Client / Host name" class="w-full px-3 py-2 rounded-lg border border-stone-300 text-xs" />
        <input name="phone" required value="${esc(state.user?.phone || "")}" placeholder="Phone / WhatsApp" class="w-full px-3 py-2 rounded-lg border border-stone-300 text-xs" />
        <input name="eventDate" type="date" required value="${esc(state.availabilityDate || "")}" class="w-full px-3 py-2 rounded-lg border border-stone-300 text-xs" />
        <select name="zone" class="w-full px-3 py-2 rounded-lg border border-stone-300 text-xs bg-white">
          <option value="core">Core Zone (Clifton / DHA / PECHS / Saddar)</option>
          <option value="outskirts">Outskirts / Dispatch Surcharge</option>
        </select>
        <input name="venue" required placeholder="Venue / Address" class="w-full px-3 py-2 rounded-lg border border-stone-300 text-xs" />
        <button type="submit" class="w-full py-2.5 rounded-xl bg-[#121417] text-[#E5C98B] text-xs font-bold uppercase tracking-[0.12em]">
          Submit Booking Brief
        </button>
      </form>
    `;
    document.getElementById("booking-form")?.addEventListener("submit", async (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      const zone = String(fd.get("zone") || "core");
      const eventDate = String(fd.get("eventDate") || "");
      const totals = calcTotals(zone);
      const booking = {
        createdAt: new Date().toISOString(),
        eventDate,
        status: "Pending Review",
        client: {
          name: String(fd.get("name") || "").trim(),
          phone: String(fd.get("phone") || "").trim(),
          zone,
          venue: String(fd.get("venue") || "").trim(),
          userId: state.user?.id || "guest",
        },
        items: state.runSheet,
        ...totals,
      };
      const res = await api().createBooking(booking);
      if (res && res.ok) {
        state.bookings.unshift({ id: res.id, ...booking });
        state.runSheet = [];
        saveSession();
        renderRunSheetBadge();
        renderRunSheet();
        alert(`Booking brief filed: ${res.id}`);
      } else {
        alert(res?.error || "Could not file booking.");
      }
    });
  }

  window.__rsQty = (i, delta) => {
    const item = state.runSheet[i];
    if (!item) return;
    const next = item.qty + delta;
    if (next <= 0) state.runSheet.splice(i, 1);
    else item.qty = Math.min(item.maxQty || 999, next);
    saveSession();
    renderRunSheetBadge();
    renderRunSheet();
  };

  // -------------------- REVIEWS --------------------

  function renderReviews() {
    const grid = document.getElementById("reviews-grid");
    const label = document.getElementById("rev-page");
    if (!grid) return;
    const totalPages = Math.max(1, Math.ceil(state.reviews.length / state.revPerPage));
    state.revPage = Math.min(state.revPage, totalPages);
    if (label) label.textContent = `${state.revPage} / ${totalPages}`;
    const slice = state.reviews.slice((state.revPage - 1) * state.revPerPage, state.revPage * state.revPerPage);
    if (!slice.length) {
      grid.innerHTML = `<p class="text-sm text-stone-500 col-span-full">No client notes published yet.</p>`;
      return;
    }
    grid.innerHTML = slice
      .map(
        (r) => `
          <div class="bg-[#F7F4EE] border border-stone-200 rounded-xl p-4">
            <div class="flex items-center justify-between text-xs">
              <span class="font-bold text-[#121417]">${esc(r.clientName)}</span>
              <span class="text-[#8C6A23] font-semibold">${esc(r.eventType || "Event")} • ${"★".repeat(Number(r.rating || 5))}</span>
            </div>
            <p class="text-xs text-stone-600 mt-2 leading-relaxed">"${esc(r.quote)}"</p>
          </div>
        `
      )
      .join("");
  }

  // -------------------- AUTH & CLIENT PORTAL --------------------

  window.openAuthModal = () => {
    const m = document.getElementById("auth-modal");
    if (!m) return;
    m.classList.remove("hidden");
    m.classList.add("flex");
    renderAuth();
  };
  window.closeAuthModal = () => {
    const m = document.getElementById("auth-modal");
    if (!m) return;
    m.classList.add("hidden");
    m.classList.remove("flex");
  };

  function renderAuth() {
    const body = document.getElementById("auth-body");
    if (!body) return;
    if (state.user) {
      const mine = state.bookings.filter((b) => b.client?.userId === state.user.id);
      body.innerHTML = `
        <div class="space-y-4">
          <div class="bg-white border border-stone-200 rounded-xl p-4">
            <div class="font-bold text-[#121417]">${esc(state.user.name || state.user.email)}</div>
            <div class="text-xs text-stone-500">Role: ${esc(state.user.role)}</div>
          </div>
          <div class="flex gap-2">
            ${isStaff() ? `<button type="button" onclick="closeAuthModal();openAdminModal();" class="flex-1 py-2.5 rounded-xl bg-[#121417] text-[#E5C98B] text-xs font-bold">Operations Console</button>` : ""}
            <button type="button" onclick="window.__signOut()" class="flex-1 py-2.5 rounded-xl border border-rose-300 text-rose-700 text-xs font-bold">Sign Out</button>
          </div>
          <div>
            <h4 class="font-bold text-xs uppercase tracking-wider text-stone-500 mb-2">Filed Bookings (${mine.length})</h4>
            <div class="space-y-2 max-h-56 overflow-y-auto">
              ${
                mine.length
                  ? mine.map((b) => `<div class="bg-white border border-stone-200 rounded-xl p-3 text-xs flex justify-between"><span>${esc(b.id)} • ${esc(b.eventDate || "-")} • ${esc(b.status)}</span><span class="font-bold">${money(b.total)}</span></div>`).join("")
                  : `<p class="text-xs text-stone-500">No bookings linked to this account yet.</p>`
              }
            </div>
          </div>
        </div>
      `;
      return;
    }

    body.innerHTML = `
      <form id="portal-login" class="space-y-3">
        <input name="email" type="email" required placeholder="Email" class="w-full px-3.5 py-2.5 rounded-xl border border-stone-300 bg-white text-sm" />
        <input name="password" type="password" required placeholder="Password" class="w-full px-3.5 py-2.5 rounded-xl border border-stone-300 bg-white text-sm" />
        <button type="submit" class="w-full py-2.5 rounded-xl bg-[#121417] text-[#E5C98B] text-xs font-bold uppercase tracking-[0.14em]">Sign In</button>
      </form>
      <hr class="my-4 border-stone-300" />
      <form id="portal-register" class="space-y-2.5">
        <div class="text-xs font-bold text-stone-700">Register Client Account</div>
        <input name="name" required placeholder="Full name" class="w-full px-3 py-2 rounded-xl border border-stone-300 bg-white text-xs" />
        <input name="email" type="email" required placeholder="Email" class="w-full px-3 py-2 rounded-xl border border-stone-300 bg-white text-xs" />
        <input name="phone" placeholder="Phone" class="w-full px-3 py-2 rounded-xl border border-stone-300 bg-white text-xs" />
        <input name="password" type="password" required placeholder="Password" class="w-full px-3 py-2 rounded-xl border border-stone-300 bg-white text-xs" />
        <button type="submit" class="w-full py-2.5 rounded-xl bg-[#C8A252] text-[#121417] text-xs font-bold uppercase tracking-[0.14em]">Create Account</button>
      </form>
    `;

    document.getElementById("portal-login")?.addEventListener("submit", async (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      const email = String(fd.get("email") || "").trim();
      const password = String(fd.get("password") || "");
      const res = await api().login(email, password);
      if (!res || !res.ok) {
        return alert(
          res?.offline
            ? "config.js still has placeholder gasUrl. Paste your /exec Web App URL first."
            : (res?.error || "Login failed. Check Apps Script deployment access = Anyone.")
        );
      }
      state.user = res.user;
      if (res.portal) applyPortal(res.portal);
      saveSession();
      applyBrand();
      renderAll();
      renderAuth();
    });

    document.getElementById("portal-register")?.addEventListener("submit", async (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      const res = await api().register({
        name: String(fd.get("name") || ""),
        email: String(fd.get("email") || ""),
        phone: String(fd.get("phone") || ""),
        password: String(fd.get("password") || ""),
      });
      if (!res?.ok) {
        return alert(
          res?.offline
            ? "config.js still has placeholder gasUrl. Paste your /exec Web App URL first."
            : (res?.error || "Registration failed.")
        );
      }
      state.user = res.user;
      saveSession();
      applyBrand();
      renderAuth();
    });
  }

  window.__signOut = () => {
    state.user = null;
    saveSession();
    applyBrand();
    renderAuth();
  };

  // -------------------- OPERATIONS CONSOLE --------------------

  window.openAdminModal = () => {
    if (!isStaff()) return openAuthModal();
    const m = document.getElementById("admin-modal");
    const badge = document.getElementById("admin-role-badge");
    if (badge) badge.textContent = state.user.role.toUpperCase();
    m.classList.remove("hidden");
    m.classList.add("flex");
    renderAdminTabs();
    renderAdminBody();
  };

  window.closeAdminModal = () => {
    const m = document.getElementById("admin-modal");
    if (!m) return;
    m.classList.add("hidden");
    m.classList.remove("flex");
  };

  function renderAdminTabs() {
    const wrap = document.getElementById("admin-tabs");
    if (!wrap) return;
    const tabs = [
      { id: "productions", label: "Productions" },
      { id: "yard", label: "Asset Yard" },
      { id: "bookings", label: "Bookings" },
      { id: "settings", label: "Brand & Zones" },
    ];
    if (isSuperUser()) {
      tabs.push({ id: "users", label: "Users" });
      tabs.push({ id: "snapshots", label: "Snapshots" });
    }
    wrap.innerHTML = tabs
      .map(
        (t) => `<button type="button" onclick="window.__adminTab('${t.id}')" class="px-3.5 py-2.5 rounded-xl text-xs font-bold text-left whitespace-nowrap ${
          state.adminTab === t.id ? "bg-[#121417] text-[#E5C98B]" : "text-stone-700 hover:bg-stone-200"
        }">${t.label}</button>`
      )
      .join("");
  }

  window.__adminTab = (t) => {
    state.adminTab = t;
    renderAdminTabs();
    renderAdminBody();
  };

  function renderAdminBody() {
    const el = document.getElementById("admin-content");
    if (!el) return;
    if (state.adminTab === "productions") return renderAdminProductions(el);
    if (state.adminTab === "yard") return renderAdminYard(el);
    if (state.adminTab === "bookings") return renderAdminBookings(el);
    if (state.adminTab === "settings") return renderAdminSettings(el);
    if (state.adminTab === "users" && isSuperUser()) return renderAdminUsers(el);
    if (state.adminTab === "snapshots" && isSuperUser()) return renderAdminSnapshots(el);
  }

  function renderAdminProductions(el) {
    const editing = state.packages.find((p) => p.id === state.editPkgId) || {};
    const t0 = editing.tiers?.[0] || { label: "100 Guests", origPrice: 240000, salePrice: 205000, slots: 6 };
    el.innerHTML = `
      <form id="adm-pkg-form" class="bg-stone-50 border border-stone-200 rounded-2xl p-4 grid grid-cols-1 sm:grid-cols-3 gap-3 mb-6">
        <input name="title" required value="${esc(editing.title || "")}" placeholder="Production title" class="px-3 py-2 rounded-xl border border-stone-300 text-xs" />
        <input name="category" value="${esc(editing.category || "Receptions")}" placeholder="Category" class="px-3 py-2 rounded-xl border border-stone-300 text-xs" />
        <input name="tierLabel" value="${esc(t0.label)}" placeholder="Tier label" class="px-3 py-2 rounded-xl border border-stone-300 text-xs" />
        <input name="origPrice" type="number" value="${Number(t0.origPrice || 0)}" placeholder="Rack / Orig rate" class="px-3 py-2 rounded-xl border border-stone-300 text-xs" />
        <input name="salePrice" type="number" value="${Number(t0.salePrice || 0)}" placeholder="Active rate" class="px-3 py-2 rounded-xl border border-stone-300 text-xs" />
        <input name="slots" type="number" value="${Number(t0.slots || 6)}" placeholder="Slots" class="px-3 py-2 rounded-xl border border-stone-300 text-xs" />
        <input name="tagline" value="${esc(editing.tagline || "")}" placeholder="Tagline / deliverables" class="sm:col-span-2 px-3 py-2 rounded-xl border border-stone-300 text-xs" />
        <div class="flex gap-2">
          <button type="submit" class="flex-1 py-2 rounded-xl bg-[#121417] text-[#E5C98B] text-xs font-bold">${editing.id ? "Save" : "Add"}</button>
          ${editing.id ? `<button type="button" onclick="window.__cancelEditPkg()" class="px-3 py-2 rounded-xl border text-xs">Cancel</button>` : ""}
        </div>
      </form>
      <div class="space-y-2">
        ${state.packages
          .map(
            (p) => `<div class="border border-stone-200 rounded-xl p-3 flex items-center justify-between text-xs">
              <div><span class="font-bold">${esc(p.title)}</span> <span class="text-stone-500">(${esc(p.category)})</span></div>
              <div class="flex gap-2">
                <button type="button" onclick="window.__editPkg('${esc(p.id)}')" class="px-2.5 py-1 rounded border">Edit</button>
                <button type="button" onclick="window.__delPkg('${esc(p.id)}')" class="px-2.5 py-1 rounded border border-rose-300 text-rose-700">Delete</button>
              </div>
            </div>`
          )
          .join("")}
      </div>
    `;
    document.getElementById("adm-pkg-form")?.addEventListener("submit", async (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      const pkg = {
        id: editing.id || undefined,
        title: String(fd.get("title") || "").trim(),
        category: String(fd.get("category") || "Signature").trim(),
        tagline: String(fd.get("tagline") || "").trim(),
        coverUrl: editing.coverUrl || "",
        tiers: [
          {
            label: String(fd.get("tierLabel") || "Standard").trim(),
            origPrice: Number(fd.get("origPrice") || 0),
            salePrice: Number(fd.get("salePrice") || 0),
            slots: Number(fd.get("slots") || 6),
          },
        ],
        bundleRule: editing.bundleRule || null,
        bundledAssets: editing.bundledAssets || [],
        active: true,
      };
      const res = await api().upsertPackage(pkg);
      if (res?.ok) {
        pkg.id = res.id;
        const i = state.packages.findIndex((x) => x.id === pkg.id);
        if (i >= 0) state.packages[i] = pkg;
        else state.packages.unshift(pkg);
        state.editPkgId = null;
        renderAll();
        renderAdminBody();
      }
    });
  }

  window.__editPkg = (id) => {
    state.editPkgId = id;
    renderAdminBody();
  };
  window.__cancelEditPkg = () => {
    state.editPkgId = null;
    renderAdminBody();
  };
  window.__delPkg = async (id) => {
    const res = await api().deletePackage(id);
    if (res?.ok) {
      state.packages = state.packages.filter((x) => x.id !== id);
      renderAll();
      renderAdminBody();
    }
  };

  function renderAdminYard(el) {
    const editing = state.assets.find((a) => a.assetId === state.editAssetId) || {};
    el.innerHTML = `
      <form id="adm-asset-form" class="bg-stone-50 border border-stone-200 rounded-2xl p-4 grid grid-cols-1 sm:grid-cols-4 gap-3 mb-6">
        <input name="name" required value="${esc(editing.name || "")}" placeholder="Asset (e.g. Banquet Tables)" class="px-3 py-2 rounded-xl border border-stone-300 text-xs" />
        <select name="category" class="px-3 py-2 rounded-xl border border-stone-300 text-xs bg-white">
          ${["Tables", "Chairs", "Desks", "Lighting", "Staging"].map((c) => `<option value="${c}" ${editing.category === c ? "selected" : ""}>${c}</option>`).join("")}
        </select>
        <input name="totalQty" type="number" required value="${Number(editing.totalQty || 0)}" placeholder="Total qty" class="px-3 py-2 rounded-xl border border-stone-300 text-xs" />
        <input name="damagedQty" type="number" value="${Number(editing.damagedQty || 0)}" placeholder="Damaged qty" class="px-3 py-2 rounded-xl border border-stone-300 text-xs" />
        <select name="condition" class="px-3 py-2 rounded-xl border border-stone-300 text-xs bg-white">
          ${["Ready", "Repair Queue", "Retired"].map((c) => `<option value="${c}" ${editing.condition === c ? "selected" : ""}>${c}</option>`).join("")}
        </select>
        <input name="rentalRate" type="number" value="${Number(editing.rentalRate || 0)}" placeholder="Rate / unit" class="px-3 py-2 rounded-xl border border-stone-300 text-xs" />
        <input name="yardZone" value="${esc(editing.yardZone || "Bay A")}" placeholder="Yard bay" class="px-3 py-2 rounded-xl border border-stone-300 text-xs" />
        <div class="flex gap-2">
          <button type="submit" class="flex-1 py-2 rounded-xl bg-[#121417] text-[#E5C98B] text-xs font-bold">${editing.assetId ? "Save" : "Add"}</button>
          ${editing.assetId ? `<button type="button" onclick="window.__cancelEditAsset()" class="px-2.5 py-2 rounded-xl border text-xs">X</button>` : ""}
        </div>
      </form>
      <div class="overflow-x-auto border border-stone-200 rounded-xl">
        <table class="w-full text-xs text-left">
          <thead class="bg-stone-100 text-stone-600">
            <tr><th class="p-2.5">Asset</th><th class="p-2.5">Bay</th><th class="p-2.5">Total</th><th class="p-2.5">Dmg</th><th class="p-2.5">Ready</th><th class="p-2.5">Actions</th></tr>
          </thead>
          <tbody class="divide-y divide-stone-200">
            ${state.assets
              .map((a) => {
                const ready = Math.max(0, Number(a.totalQty || 0) - Number(a.damagedQty || 0));
                return `<tr>
                  <td class="p-2.5 font-bold">${esc(a.name)}</td>
                  <td class="p-2.5">${esc(a.yardZone || "-")}</td>
                  <td class="p-2.5">${Number(a.totalQty || 0)}</td>
                  <td class="p-2.5 text-rose-700">${Number(a.damagedQty || 0)}</td>
                  <td class="p-2.5 text-emerald-800 font-bold">${ready}</td>
                  <td class="p-2.5 flex flex-wrap gap-1">
                    <button type="button" onclick="window.__adjAsset('${esc(a.assetId)}','totalQty',1)" class="px-2 py-0.5 rounded border">+1</button>
                    <button type="button" onclick="window.__adjAsset('${esc(a.assetId)}','totalQty',-1)" class="px-2 py-0.5 rounded border">-1</button>
                    <button type="button" onclick="window.__adjAsset('${esc(a.assetId)}','damagedQty',1)" class="px-2 py-0.5 rounded border text-rose-700">+Dmg</button>
                    <button type="button" onclick="window.__editAsset('${esc(a.assetId)}')" class="px-2 py-0.5 rounded border">Edit</button>
                    <button type="button" onclick="window.__delAsset('${esc(a.assetId)}')" class="px-2 py-0.5 rounded border text-rose-700">Del</button>
                  </td>
                </tr>`;
              })
              .join("")}
          </tbody>
        </table>
      </div>
    `;
    document.getElementById("adm-asset-form")?.addEventListener("submit", async (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      const totalQty = Number(fd.get("totalQty") || 0);
      const damagedQty = Number(fd.get("damagedQty") || 0);
      const asset = {
        assetId: editing.assetId || undefined,
        name: String(fd.get("name") || "").trim(),
        category: String(fd.get("category") || "Tables"),
        totalQty,
        damagedQty,
        availableQty: Math.max(0, totalQty - damagedQty),
        condition: String(fd.get("condition") || "Ready"),
        rentalRate: Number(fd.get("rentalRate") || 0),
        yardZone: String(fd.get("yardZone") || "Bay A").trim(),
        notes: editing.notes || "",
      };
      const res = await api().upsertAsset(asset);
      if (res?.ok) {
        asset.assetId = res.assetId;
        const i = state.assets.findIndex((x) => x.assetId === asset.assetId);
        if (i >= 0) state.assets[i] = asset;
        else state.assets.unshift(asset);
        state.editAssetId = null;
        renderAll();
        renderAdminBody();
      }
    });
  }

  window.__editAsset = (id) => {
    state.editAssetId = id;
    renderAdminBody();
  };
  window.__cancelEditAsset = () => {
    state.editAssetId = null;
    renderAdminBody();
  };
  window.__adjAsset = async (assetId, field, delta) => {
    const res = await api().adjustAssetStock(assetId, field, delta);
    if (res?.ok) {
      const a = state.assets.find((x) => x.assetId === assetId);
      if (a) {
        a[field] = Math.max(0, Number(a[field] || 0) + delta);
        a.availableQty = Math.max(0, Number(a.totalQty || 0) - Number(a.damagedQty || 0));
      }
      renderAll();
      renderAdminBody();
    }
  };
  window.__delAsset = async (assetId) => {
    const res = await api().deleteAsset(assetId);
    if (res?.ok) {
      state.assets = state.assets.filter((x) => x.assetId !== assetId);
      renderAll();
      renderAdminBody();
    }
  };

  function renderAdminBookings(el) {
    if (!state.bookings.length) {
      el.innerHTML = `<p class="text-sm text-stone-500">No bookings filed yet.</p>`;
      return;
    }
    el.innerHTML = `<div class="space-y-2.5">${state.bookings
      .map(
        (b) => `<div class="border border-stone-200 rounded-xl p-3.5 flex flex-wrap items-center justify-between gap-2 text-xs">
          <div>
            <div class="font-bold">${esc(b.id)} — ${esc(b.client?.name || "Client")}</div>
            <div class="text-stone-500">Event Date: ${esc(b.eventDate || "-")} • Total: ${money(b.total)}</div>
          </div>
          <select onchange="window.__bookingStatus('${esc(b.id)}',this.value)" class="px-2.5 py-1.5 rounded-lg border border-stone-300 bg-white">
            ${["Pending Review", "Confirmed", "Dispatched", "Completed", "Cancelled"]
              .map((st) => `<option value="${st}" ${b.status === st ? "selected" : ""}>${st}</option>`)
              .join("")}
          </select>
        </div>`
      )
      .join("")}</div>`;
  }

  window.__bookingStatus = async (id, status) => {
    const res = await api().updateBookingStatus(id, status);
    if (res?.ok) {
      const b = state.bookings.find((x) => x.id === id);
      if (b) b.status = status;
    }
  };

  function renderAdminSettings(el) {
    el.innerHTML = `
      <form id="adm-settings-form" class="space-y-3 max-w-xl">
        <input name="brandName" value="${esc(state.settings.brandName || "")}" placeholder="Brand Name" class="w-full px-3 py-2 rounded-xl border border-stone-300 text-xs" />
        <input name="areasCovered" value="${esc(state.settings.areasCovered || "")}" placeholder="Zones (comma separated)" class="w-full px-3 py-2 rounded-xl border border-stone-300 text-xs" />
        <input name="whatsapp" value="${esc(state.settings.whatsapp || "")}" placeholder="WhatsApp number" class="w-full px-3 py-2 rounded-xl border border-stone-300 text-xs" />
        <div class="grid grid-cols-2 gap-3">
          <input name="coreZoneFee" type="number" value="${Number(state.settings.coreZoneFee || 0)}" placeholder="Core Zone Fee" class="px-3 py-2 rounded-xl border border-stone-300 text-xs" />
          <input name="outskirtsZoneFee" type="number" value="${Number(state.settings.outskirtsZoneFee || 8500)}" placeholder="Outskirts Fee" class="px-3 py-2 rounded-xl border border-stone-300 text-xs" />
        </div>
        <button type="submit" class="px-5 py-2.5 rounded-xl bg-[#121417] text-[#E5C98B] text-xs font-bold">Save Settings</button>
      </form>
    `;
    document.getElementById("adm-settings-form")?.addEventListener("submit", async (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      const next = {
        brandName: String(fd.get("brandName") || ""),
        areasCovered: String(fd.get("areasCovered") || ""),
        whatsapp: String(fd.get("whatsapp") || ""),
        coreZoneFee: Number(fd.get("coreZoneFee") || 0),
        outskirtsZoneFee: Number(fd.get("outskirtsZoneFee") || 8500),
      };
      const res = await api().saveSettings(next);
      if (res?.ok) {
        state.settings = { ...state.settings, ...next };
        applyBrand();
        alert("Settings saved.");
      }
    });
  }

  function renderAdminUsers(el) {
    el.innerHTML = `<div class="space-y-2">${state.users
      .map(
        (u) => `<div class="border border-stone-200 rounded-xl p-3 flex items-center justify-between text-xs">
          <div><span class="font-bold">${esc(u.name || u.email)}</span> <span class="text-stone-500">(${esc(u.role)})</span></div>
          <button type="button" onclick="window.__toggleUser('${esc(u.id)}')" class="px-3 py-1 rounded border ${
            u.active === false ? "border-emerald-300 text-emerald-800" : "border-rose-300 text-rose-700"
          }">${u.active === false ? "Enable" : "Disable"}</button>
        </div>`
      )
      .join("")}</div>`;
  }

  window.__toggleUser = async (id) => {
    const res = await api().toggleUserActive(id);
    if (res?.ok) {
      const u = state.users.find((x) => x.id === id);
      if (u) u.active = res.active;
      renderAdminBody();
    }
  };

  function renderAdminSnapshots(el) {
    el.innerHTML = `
      <div class="space-y-4 max-w-xl">
        <div class="flex flex-wrap gap-2">
          <button type="button" onclick="window.__dlSnap()" class="px-4 py-2.5 rounded-xl bg-[#121417] text-[#E5C98B] text-xs font-bold">Export JSON Snapshot</button>
          <button type="button" onclick="window.__wipeSnap()" class="px-4 py-2.5 rounded-xl border border-rose-300 text-rose-700 text-xs font-bold">Reset Portal Data</button>
        </div>
        <div>
          <label class="block text-xs font-bold mb-1">Restore JSON Snapshot</label>
          <input type="file" accept="application/json" onchange="window.__ulSnap(this)" class="text-xs" />
        </div>
      </div>
    `;
  }

  window.__dlSnap = async () => {
    const res = await api().backupStore();
    const snap = res?.snapshot || { packages: state.packages, assets: state.assets, bookings: state.bookings, reviews: state.reviews };
    const blob = new Blob([JSON.stringify(snap, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `halvi-events-os-${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  window.__ulSnap = async (input) => {
    const f = input.files?.[0];
    if (!f) return;
    const snap = JSON.parse(await f.text());
    const res = await api().restoreStore(snap);
    if (res?.ok) {
      applyPortal(snap);
      renderAll();
      alert("Snapshot restored.");
    }
  };

  window.__wipeSnap = async () => {
    if (!confirm("Reset productions, asset yard, bookings, and reviews?")) return;
    const res = await api().resetStore();
    if (res?.ok) {
      state.packages = [];
      state.assets = [];
      state.bookings = [];
      state.reviews = [];
      renderAll();
      renderAdminBody();
    }
  };

  document.addEventListener("DOMContentLoaded", init);
})();
