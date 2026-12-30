/**
 * Halvi Events & Gatherings — Event Cards (1/2/3 tabs) + Compact Custom PKG OS (app.js)
 */
(function () {
  const cfg = () => window.HALVI_CONFIG || {};
  const api = () => window.HALVI_API;

  const DEFAULT_CATALOG = {
    Celebration: [
      "Birthday", "Engagement", "Mehndi / Mayun", "Baraat", "Walima",
      "Aqeeqa", "Hajj Return Celebration", "Melad", "New Home",
      "Friendly Get-Together", "Qawwali", "Custom",
    ],
    Office: ["Meeting", "Inauguration", "New Launch", "Promotion", "Farewell", "Custom"],
    Tragedy: ["Funeral", "Chehlum / Barsi", "Majlis", "Niyaz / Langar", "Custom"],
    "Seasonal & Cultural": ["Eid", "Jashn", "Christmas", "Ghazal Night", "Music Concert", "Sports Competition / Match", "Custom"],
  };

  const DEFAULT_EVENT_PACKAGES = [
    { eventKey: "birthday", category: "Celebration", eventName: "Birthday", active: true, tiers: [
      { tier: 1, title: "Tier 1", guests: 75, price: 85000, note: "Backdrop, seating, tables, plates & cups." },
      { tier: 2, title: "Tier 2", guests: 150, price: 155000, note: "Stage arch, sound & lighting, seating & crockery." },
      { tier: 3, title: "Tier 3", guests: 250, price: 245000, note: "Full decor, DJ/PA, photo zone & wash bay." },
    ]},
    { eventKey: "mehndi", category: "Celebration", eventName: "Mehndi / Mayun", active: true, tiers: [
      { tier: 1, title: "Tier 1", guests: 150, price: 195000, note: "Marigold seating, carpets, kanaatain & warm lights." },
      { tier: 2, title: "Tier 2", guests: 300, price: 340000, note: "Courtyard tenting, PA sound & lounge sofas." },
      { tier: 3, title: "Tier 3", guests: 500, price: 520000, note: "Grand canopy, lighting rig, VIP stage & full crockery." },
    ]},
    { eventKey: "baraat", category: "Celebration", eventName: "Baraat", active: true, tiers: [
      { tier: 1, title: "Tier 1", guests: 250, price: 320000, note: "Stage seating, tents, kanaatain & crockery." },
      { tier: 2, title: "Tier 2", guests: 450, price: 540000, note: "Royal canopy, uplights, sound & bridal lounge." },
      { tier: 3, title: "Tier 3", guests: 800, price: 890000, note: "Full yard production, truss lighting & wash crew." },
    ]},
    { eventKey: "walima", category: "Celebration", eventName: "Walima", active: true, tiers: [
      { tier: 1, title: "Tier 1", guests: 200, price: 275000, note: "Sofa set, banquet seating, crockery & wash." },
      { tier: 2, title: "Tier 2", guests: 400, price: 490000, note: "Canopy, lighting rig, full crockery & VIP lounge." },
      { tier: 3, title: "Tier 3", guests: 700, price: 780000, note: "Flagship staging, sound, carpets & full yard crew." },
    ]},
  ];

  const DEFAULT_ASSETS = [
    { assetId: "Y-SOFA", name: "Special Stage / Lounge Sofas", category: "Seating", pricingUnit: "unit", totalQty: 24, damagedQty: 0, rentalRate: 4500, yardZone: "Bay A", condition: "Ready" },
    { assetId: "Y-CHR", name: "Event Chairs", category: "Seating", pricingUnit: "unit", totalQty: 600, damagedQty: 10, rentalRate: 250, yardZone: "Bay A", condition: "Ready" },
    { assetId: "Y-TBL", name: "Banquet / Buffet Tables", category: "Tables", pricingUnit: "unit", totalQty: 60, damagedQty: 2, rentalRate: 1200, yardZone: "Bay B", condition: "Ready" },
    { assetId: "Y-TNT", name: "Canopy Tents", category: "Structure", pricingUnit: "unit", totalQty: 20, damagedQty: 0, rentalRate: 9500, yardZone: "Yard 1", condition: "Ready" },
    { assetId: "Y-KAN", name: "Kanaatain (Side Panels)", category: "Structure", pricingUnit: "unit", totalQty: 80, damagedQty: 2, rentalRate: 1100, yardZone: "Yard 1", condition: "Ready" },
    { assetId: "Y-CRP", name: "Floor Carpets / Runners", category: "Structure", pricingUnit: "unit", totalQty: 50, damagedQty: 1, rentalRate: 1600, yardZone: "Yard 2", condition: "Ready" },
    { assetId: "Y-DSH", name: "Serving Dishes", category: "Crockery", pricingUnit: "dozen", totalQty: 120, damagedQty: 0, rentalRate: 1800, yardZone: "Wash Bay", condition: "Ready" },
    { assetId: "Y-PLT", name: "Dinner Plates", category: "Crockery", pricingUnit: "hundred", totalQty: 900, damagedQty: 12, rentalRate: 3200, yardZone: "Wash Bay", condition: "Ready" },
    { assetId: "Y-SPN", name: "Spoons & Chamchas", category: "Crockery", pricingUnit: "hundred", totalQty: 1200, damagedQty: 0, rentalRate: 1900, yardZone: "Wash Bay", condition: "Ready" },
    { assetId: "Y-GLS", name: "Glasses", category: "Crockery", pricingUnit: "dozen", totalQty: 360, damagedQty: 6, rentalRate: 950, yardZone: "Wash Bay", condition: "Ready" },
    { assetId: "Y-DSP", name: "Water Dispensers", category: "Crockery", pricingUnit: "unit", totalQty: 18, damagedQty: 0, rentalRate: 1500, yardZone: "Wash Bay", condition: "Ready" },
    { assetId: "Y-CUP", name: "Disposable Chai / Coffee Cups", category: "Crockery", pricingUnit: "hundred", totalQty: 2500, damagedQty: 0, rentalRate: 1100, yardZone: "Store", condition: "Ready" },
  ];

  const CATERING_OPTIONS = [
    { key: "desi", label: "Desi", perGuest: 1450 },
    { key: "bbq", label: "BBQ", perGuest: 1850 },
    { key: "seafood", label: "Sea Food", perGuest: 2400 },
    { key: "sweets", label: "Sweets", perGuest: 420 },
    { key: "beverages", label: "Drinks & Beverages", perGuest: 360 },
  ];

  const state = {
    eventPackages: DEFAULT_EVENT_PACKAGES.slice(),
    activeTierByEvent: { birthday: 0, mehndi: 0, baraat: 0, walima: 0 },
    selectedPackageQuote: null,
    customOpen: false,
    cfgStep: 1,
    eventTypes: [],
    editingEventId: null,
    editingBuiltInKey: null, // "Category::Name"
    hiddenBuiltInEvents: [],
    evFilterCategory: "All",
    evFilterSource: "All", // All | custom | builtin | hidden
    evSearch: "",
    assets: DEFAULT_ASSETS.slice(),
    editingAssetId: null,
    bookings: [],
    orderStatusFilter: "All",
    orderApprovalFilter: "All",
    orderSearch: "",
    users: [],
    settings: {
      brandName: cfg().brandName || "Halvi Events & Gatherings",
      tagline: cfg().tagline || "Event Packages, Custom Configurator & Manager Negotiation OS",
      areasCovered: "Clifton, DHA, PECHS, Saddar, Shahrah-e-Faisal, North Nazimabad",
      coreZoneFee: 0,
      outskirtsZoneFee: 8500,
      whatsapp: "+923000000000",
    },
    availabilityMap: {},
    selectedCategory: "Celebration",
    yardItems: [],
    soundItems: [],
    selectedCateringKeys: ["desi", "beverages"],
    cateringItems: [],
    user: null,
    adminTab: "packages",
  };

  const num = (v, fallback = 0) => {
    const n = Number(v);
    return Number.isFinite(n) ? n : fallback;
  };
  const money = (n) => `Rs. ${num(n).toLocaleString()}`;
  const esc = (s) => String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  const calcUnitPrice = (rate, qty, unit) => {
    const q = Math.max(0, num(qty));
    const r = Math.max(0, num(rate));
    if (unit === "dozen") return (q / 12) * r;
    if (unit === "hundred") return (q / 100) * r;
    return q * r;
  };
  const isStaff = () => state.user && (state.user.role === "admin" || state.user.role === "superuser");
  const isSuperUser = () => state.user && state.user.role === "superuser";

  function saveSession() {
    try { sessionStorage.setItem(cfg().sessionStorageKey || "halvi_events_os_session_v7", JSON.stringify({ user: state.user })); } catch (_) {}
  }
  function loadSession() {
    try { const raw = sessionStorage.getItem(cfg().sessionStorageKey || "halvi_events_os_session_v7"); if (raw) state.user = JSON.parse(raw).user || null; } catch (_) {}
  }

  function normalizeAsset(a, idx = 0) {
    const totalQty = num(a.totalQty, 0);
    const damagedQty = num(a.damagedQty, 0);
    const rentalRate = num(a.rentalRate, 0);
    const pricingUnit = ["unit", "dozen", "hundred"].includes(a.pricingUnit) ? a.pricingUnit : "unit";
    return {
      assetId: a.assetId || `Y-${idx}`,
      name: a.name || "Yard Asset",
      category: a.category || "General",
      pricingUnit,
      totalQty,
      damagedQty,
      condition: a.condition || (damagedQty > 0 ? "Needs Check" : "Ready"),
      rentalRate,
      yardZone: a.yardZone || "Bay A",
      notes: a.notes || "",
    };
  }

  function applyPortal(res) {
    if (!res || !res.ok) return;
    if (Array.isArray(res.eventPackages) && res.eventPackages.length) state.eventPackages = res.eventPackages;
    if (Array.isArray(res.assets) && res.assets.length) state.assets = res.assets.map(normalizeAsset);
    if (Array.isArray(res.eventTypes)) state.eventTypes = res.eventTypes;
    if (Array.isArray(res.bookings)) state.bookings = res.bookings;
    if (Array.isArray(res.users)) state.users = res.users;
    if (res.settings) {
      state.settings = { ...state.settings, ...res.settings };
      if (res.settings._hiddenBuiltInEvents) {
        try {
          state.hiddenBuiltInEvents = Array.isArray(res.settings._hiddenBuiltInEvents)
            ? res.settings._hiddenBuiltInEvents
            : JSON.parse(res.settings._hiddenBuiltInEvents || "[]");
        } catch (_) {
          state.hiddenBuiltInEvents = [];
        }
      }
    }
  }

  function buildAutoYard(guests, category, eventName) {
    const g = Math.max(10, num(guests, 150));
    const isTragedy = category === "Tragedy" || /funeral|chehlum|majlis|niyaz|langar/i.test(eventName);
    const isOffice = category === "Office";
    const ratios = { "Y-SOFA": isTragedy ? 0.04 : isOffice ? 0.05 : 0.1, "Y-CHR": isTragedy ? 1.0 : 0.9, "Y-TBL": isTragedy ? 0.06 : 0.14, "Y-TNT": Math.max(0.02, g / 1000), "Y-KAN": isTragedy ? 0.35 : 0.25, "Y-CRP": isTragedy ? 0.35 : 0.18, "Y-DSH": isTragedy ? 0.25 : 0.2, "Y-PLT": 1.15, "Y-SPN": 1.4, "Y-GLS": 1.1, "Y-DSP": Math.max(0.03, g / 1500), "Y-CUP": isOffice ? 1.8 : 1.2 };
    state.yardItems = state.assets.map((a, idx) => ({
      assetId: a.assetId || `Y-${idx}`,
      name: a.name,
      pricingUnit: a.pricingUnit || "unit",
      rentalRate: num(a.rentalRate),
      qty: Math.max(1, Math.round(g * (ratios[a.assetId] ?? 0.1))),
    }));
  }

  function buildAutoSound(guests, category) {
    const g = Math.max(10, num(guests, 150));
    const isTragedy = category === "Tragedy";
    state.soundItems = [
      { id: "SND-PA", name: isTragedy ? "Speech PA & Mic Array" : "Line-Array Sound System", pricingUnit: "unit", rentalRate: isTragedy ? 12000 : 28000, qty: Math.max(1, Math.ceil(g / 250)) },
      { id: "SND-LGT", name: isTragedy ? "White Flood & Perimeter Lights" : "Stage Wash, Uplights & Festoon", pricingUnit: "unit", rentalRate: isTragedy ? 9000 : 24000, qty: Math.max(1, Math.ceil(g / 200)) },
    ];
  }

  function buildAutoCatering(guests) {
    const g = Math.max(10, num(guests, 150));
    state.cateringItems = CATERING_OPTIONS.filter((o) => state.selectedCateringKeys.includes(o.key)).map((o) => {
      const prev = state.cateringItems.find((x) => x.key === o.key);
      return { key: o.key, name: o.label, pricingUnit: "unit", rentalRate: o.perGuest, qty: prev ? prev.qty : g };
    });
  }

  async function init() {
    loadSession();
    const d = document.getElementById("event-date");
    if (d) d.min = new Date().toISOString().slice(0, 10);

    initCategories();
    renderEventCards();
    window.__recalcAll();
    renderYardRef();
    bindForms();
    applyBrand();

    const res = await api().getPortal(Boolean(isStaff()));
    if (res && res.ok) {
      applyPortal(res);
      initCategories();
      renderEventCards();
      window.__recalcAll();
      renderYardRef();
      applyBrand();
    }
  }

  function applyBrand() {
    document.getElementById("brand-name").textContent = state.settings.brandName || "Halvi Events & Gatherings";
    const wa = String(state.settings.whatsapp || "+923000000000").replace(/[^\d]/g, "");
    document.getElementById("whatsapp-fab").href = `https://wa.me/${wa}`;
    document.getElementById("admin-btn").classList.toggle("hidden", !isStaff());
    document.getElementById("auth-btn").textContent = state.user ? state.user.name || "Client Portal" : "Client Login";
  }

  function renderEventCards() {
    const grid = document.getElementById("event-cards-grid");
    const pkgs = state.eventPackages.filter((p) => p.active !== false);
    grid.innerHTML = pkgs.map((p) => {
      const tiers = Array.isArray(p.tiers) && p.tiers.length ? p.tiers : [{ tier: 1, title: "Tier 1", guests: 150, price: 150000, note: "" }];
      const idx = Math.min(state.activeTierByEvent[p.eventKey] || 0, tiers.length - 1);
      const t = tiers[idx];
      return `
        <article class="bg-white border border-stone-200 rounded-2xl p-5 min-h-[380px] flex flex-col justify-between gap-5">
          <div class="space-y-4">
            <div class="flex items-center justify-between gap-2">
              <span class="text-[10px] uppercase tracking-[0.2em] text-[#8C6A23] font-bold">${esc(p.category || "Celebration")}</span>
              <div class="flex gap-1">
                ${tiers.map((ti, i) => `<button type="button" onclick="window.__setCardTier('${esc(p.eventKey)}',${i})" class="w-7 h-7 rounded-lg text-xs font-extrabold ${i === idx ? "bg-[#121417] text-[#E5C98B]" : "bg-stone-100 text-stone-700 hover:bg-stone-200"}">${ti.tier || i + 1}</button>`).join("")}
              </div>
            </div>
            <div>
              <h3 class="font-editorial text-3xl font-bold text-[#121417] leading-tight">${esc(p.eventName)}</h3>
              <div class="mt-2 inline-block px-2.5 py-1 rounded-full bg-[#F7F4EE] border border-stone-200 text-[11px] font-semibold text-stone-700">
                ${esc(t.title || `Tier ${idx + 1}`)} • ${num(t.guests)} Guests
              </div>
            </div>
            <p class="text-xs text-stone-600 leading-relaxed min-h-[72px]">${esc(t.note || "")}</p>
          </div>
          <div class="pt-4 border-t border-stone-100 space-y-3">
            <div>
              <div class="text-[10px] uppercase tracking-[0.16em] text-stone-400 font-bold">Package Estimate</div>
              <div class="text-xl font-extrabold text-[#121417]">${money(t.price)}</div>
            </div>
            <button type="button" onclick="window.__useTierInBuilder('${esc(p.eventKey)}',${idx})" class="w-full py-2.5 rounded-xl bg-[#121417] text-[#E5C98B] text-xs font-bold">Select &amp; Negotiate</button>
          </div>
        </article>
      `;
    }).join("");
  }

  window.__setCardTier = (eventKey, idx) => { state.activeTierByEvent[eventKey] = idx; renderEventCards(); };

  window.__useTierInBuilder = (eventKey, idx) => {
    const pkg = state.eventPackages.find((p) => p.eventKey === eventKey);
    if (!pkg) return;
    const t = (pkg.tiers || [])[idx] || {};
    state.selectedPackageQuote = { eventName: pkg.eventName, tierTitle: t.title || `Tier ${idx + 1}`, guests: num(t.guests, 150), price: num(t.price) };
    state.selectedCategory = pkg.category || "Celebration";
    document.getElementById("cfg-category").value = state.selectedCategory;
    window.__onCategoryChange();
    document.getElementById("cfg-event").value = pkg.eventName;
    document.getElementById("cfg-guests").value = state.selectedPackageQuote.guests;
    document.getElementById("sum-pkg-line").textContent = `${pkg.eventName} — ${state.selectedPackageQuote.tierTitle}`;
    state.customOpen = true;
    syncCustomDrawer();
    window.__recalcAll();
    document.getElementById("configurator-section").scrollIntoView({ behavior: "smooth" });
  };

  window.__openCustomPkg = () => {
    state.selectedPackageQuote = null;
    document.getElementById("sum-pkg-line").textContent = "Custom PKG";
    state.customOpen = true;
    syncCustomDrawer();
    window.__recalcAll();
    document.getElementById("configurator-section").scrollIntoView({ behavior: "smooth" });
  };
  window.__toggleCustomPkg = () => { state.customOpen = !state.customOpen; syncCustomDrawer(); };
  function syncCustomDrawer() {
    document.getElementById("cfg-drawer").classList.toggle("hidden", !state.customOpen);
    document.getElementById("cfg-toggle-btn").textContent = state.customOpen ? "Collapse" : "Open Configurator";
  }

  window.__setCfgStep = (step) => {
    state.cfgStep = step;
    [1, 2, 3].forEach((n) => {
      document.getElementById(`cfg-step-${n}`).classList.toggle("hidden", n !== step);
      const btn = document.querySelector(`[data-cfg-step="${n}"]`);
      if (btn) btn.className = `px-3.5 py-1.5 rounded-full text-xs font-bold ${n === step ? "bg-[#121417] text-[#E5C98B]" : "bg-stone-100 text-stone-700"}`;
    });
  };

  function getMergedCategories() {
    const map = {};
    Object.entries(DEFAULT_CATALOG).forEach(([cat, list]) => {
      map[cat] = list.filter((name) => !state.hiddenBuiltInEvents.includes(`${cat}::${name}`));
    });
    state.eventTypes.filter((e) => e.active !== false).forEach((e) => {
      const cat = e.category || "Celebration";
      map[cat] = map[cat] || [];
      if (e.preset && e.preset.replacesBuiltIn) {
        const idx = map[cat].indexOf(e.preset.replacesBuiltIn);
        if (idx >= 0) map[cat].splice(idx, 1);
      }
      if (!map[cat].includes(e.name)) map[cat].push(e.name);
    });
    return map;
  }

  function initCategories() {
    const map = getMergedCategories();
    const catSel = document.getElementById("cfg-category");
    catSel.innerHTML = Object.keys(map).map((c) => `<option value="${esc(c)}">${esc(c)}</option>`).join("");
    catSel.value = state.selectedCategory;
    window.__onCategoryChange();
  }

  window.__onCategoryChange = () => {
    const map = getMergedCategories();
    state.selectedCategory = document.getElementById("cfg-category").value;
    const evSel = document.getElementById("cfg-event");
    const list = map[state.selectedCategory] || ["Custom"];
    evSel.innerHTML = list.map((n) => `<option value="${esc(n)}">${esc(n)}</option>`).join("");
    if (state.selectedCategory === "Tragedy") {
      state.selectedCateringKeys = ["desi", "beverages"];
      document.getElementById("cfg-catering-enabled").checked = true;
    }
    window.__recalcAll();
  };

  window.__recalcAll = () => {
    const guests = Math.max(10, num(document.getElementById("cfg-guests").value, 150));
    const evName = document.getElementById("cfg-event").value;
    buildAutoYard(guests, state.selectedCategory, evName);
    buildAutoSound(guests, state.selectedCategory);
    buildAutoCatering(guests);
    renderYardRows();
    window.__renderSound();
    window.__renderCatering();
    window.__renderSummary();
  };

  window.__onDateChange = async () => {
    const dateVal = document.getElementById("event-date").value;
    if (!dateVal) return (state.availabilityMap = {});
    const res = await api().getAvailability(dateVal);
    if (res && res.ok && Array.isArray(res.assets)) {
      const m = {};
      res.assets.forEach((a) => (m[a.assetId] = num(a.freeOnDate)));
      state.availabilityMap = m;
      renderYardRows();
    }
  };

  function renderYardRows() {
    document.getElementById("cfg-yard-rows").innerHTML = state.yardItems.map((it, i) => {
      const free = state.availabilityMap[it.assetId];
      const line = calcUnitPrice(it.rentalRate, it.qty, it.pricingUnit);
      return `<div class="flex items-center justify-between gap-2 border border-stone-200 rounded-xl px-3 py-2 text-xs">
        <div><div class="font-bold">${esc(it.name)}</div><div class="text-[11px] text-stone-500">${money(it.rentalRate)} / ${esc(it.pricingUnit)}${free !== undefined ? ` • ${free} free` : ""}</div></div>
        <div class="flex items-center gap-2"><input type="number" min="0" value="${it.qty}" onchange="window.__setYardQty(${i},this.value)" class="w-20 px-2 py-1 rounded border text-right font-bold" /><span class="w-24 text-right font-bold">${money(line)}</span></div>
      </div>`;
    }).join("");
  }
  window.__setYardQty = (i, v) => { state.yardItems[i].qty = Math.max(0, num(v)); renderYardRows(); window.__renderSummary(); };

  window.__renderSound = () => {
    const on = document.getElementById("cfg-sound-enabled").checked;
    const el = document.getElementById("cfg-sound-rows");
    if (!on) { el.innerHTML = `<p class="text-xs text-stone-400">Disabled.</p>`; return window.__renderSummary(); }
    el.innerHTML = state.soundItems.map((it, i) => `<div class="flex items-center justify-between gap-2 border border-stone-200 rounded-xl px-3 py-2 text-xs"><div><b>${esc(it.name)}</b> <span class="text-stone-500">(${money(it.rentalRate)}/unit)</span></div><div class="flex items-center gap-2"><input type="number" min="0" value="${it.qty}" onchange="window.__setSoundQty(${i},this.value)" class="w-20 px-2 py-1 rounded border text-right font-bold" /><span class="w-24 text-right font-bold">${money(it.qty * it.rentalRate)}</span></div></div>`).join("");
    window.__renderSummary();
  };
  window.__setSoundQty = (i, v) => { state.soundItems[i].qty = Math.max(0, num(v)); window.__renderSound(); };

  window.__renderCatering = () => {
    const on = document.getElementById("cfg-catering-enabled").checked;
    const subs = document.getElementById("cfg-catering-subs");
    const rows = document.getElementById("cfg-catering-rows");
    if (!on) { subs.innerHTML = ""; rows.innerHTML = `<p class="text-xs text-stone-400">Disabled.</p>`; return window.__renderSummary(); }
    subs.innerHTML = CATERING_OPTIONS.map((o) => `<button type="button" onclick="window.__toggleCatKey('${o.key}')" class="px-3 py-1 rounded-full text-xs font-semibold ${state.selectedCateringKeys.includes(o.key) ? "bg-[#121417] text-[#E5C98B]" : "bg-stone-100 border"}">${esc(o.label)}</button>`).join("");
    const guests = Math.max(10, num(document.getElementById("cfg-guests").value, 150));
    state.cateringItems = CATERING_OPTIONS.filter((o) => state.selectedCateringKeys.includes(o.key)).map((o) => {
      const prev = state.cateringItems.find((x) => x.key === o.key);
      return { key: o.key, name: o.label, pricingUnit: "unit", rentalRate: o.perGuest, qty: prev ? prev.qty : guests };
    });
    rows.innerHTML = state.cateringItems.map((it, i) => `<div class="flex items-center justify-between gap-2 border border-stone-200 rounded-xl px-3 py-2 text-xs"><div><b>${esc(it.name)}</b> <span class="text-stone-500">(${money(it.rentalRate)}/guest)</span></div><div class="flex items-center gap-2"><input type="number" min="0" value="${it.qty}" onchange="window.__setCatQty(${i},this.value)" class="w-20 px-2 py-1 rounded border text-right font-bold" /><span class="w-24 text-right font-bold">${money(it.qty * it.rentalRate)}</span></div></div>`).join("");
    window.__renderSummary();
  };
  window.__toggleCatKey = (k) => { state.selectedCateringKeys = state.selectedCateringKeys.includes(k) ? state.selectedCateringKeys.filter((x) => x !== k) : [...state.selectedCateringKeys, k]; window.__renderCatering(); };
  window.__setCatQty = (i, v) => { state.cateringItems[i].qty = Math.max(0, num(v)); window.__renderCatering(); };

  window.__renderSummary = () => {
    const yard = state.selectedPackageQuote ? num(state.selectedPackageQuote.price) : state.yardItems.reduce((s, x) => s + calcUnitPrice(x.rentalRate, x.qty, x.pricingUnit), 0);
    const sound = document.getElementById("cfg-sound-enabled").checked ? state.soundItems.reduce((s, x) => s + calcUnitPrice(x.rentalRate, x.qty, x.pricingUnit), 0) : 0;
    const catering = document.getElementById("cfg-catering-enabled").checked ? state.cateringItems.reduce((s, x) => s + calcUnitPrice(x.rentalRate, x.qty, x.pricingUnit), 0) : 0;
    const subtotal = yard + sound + catering;
    const zoneFee = document.getElementById("cfg-zone").value === "outskirts" ? num(state.settings.outskirtsZoneFee, 8500) : num(state.settings.coreZoneFee, 0);
    const reqDisc = Math.max(0, num(document.getElementById("cfg-discount").value));
    document.getElementById("sum-yard").textContent = money(yard);
    document.getElementById("sum-sound").textContent = money(sound);
    document.getElementById("sum-catering").textContent = money(catering);
    document.getElementById("sum-subtotal").textContent = money(subtotal);
    document.getElementById("sum-proposed").textContent = money(Math.max(0, subtotal - reqDisc + zoneFee));
  };

  function renderYardRef() {
    document.getElementById("yard-ref-grid").innerHTML = state.assets.map((a) => `<div class="border border-stone-200 rounded-xl p-3 text-xs"><div class="font-bold">${esc(a.name)}</div><div class="text-stone-500 mt-0.5">${money(a.rentalRate)} / ${esc(a.pricingUnit || "unit")}</div></div>`).join("");
  }

  function bindForms() {
    document.getElementById("submit-brief-form").addEventListener("submit", async (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      const yard = state.selectedPackageQuote ? num(state.selectedPackageQuote.price) : state.yardItems.reduce((s, x) => s + calcUnitPrice(x.rentalRate, x.qty, x.pricingUnit), 0);
      const sound = document.getElementById("cfg-sound-enabled").checked ? state.soundItems.reduce((s, x) => s + calcUnitPrice(x.rentalRate, x.qty, x.pricingUnit), 0) : 0;
      const catering = document.getElementById("cfg-catering-enabled").checked ? state.cateringItems.reduce((s, x) => s + calcUnitPrice(x.rentalRate, x.qty, x.pricingUnit), 0) : 0;
      const subtotal = yard + sound + catering;
      const zoneFee = document.getElementById("cfg-zone").value === "outskirts" ? num(state.settings.outskirtsZoneFee, 8500) : num(state.settings.coreZoneFee, 0);
      const requestedDiscount = Math.max(0, num(document.getElementById("cfg-discount").value));
      const eventName = document.getElementById("cfg-custom-name").value.trim() || document.getElementById("cfg-event").value;

      const booking = {
        createdAt: new Date().toISOString(),
        eventDate: document.getElementById("event-date").value || "",
        eventCategory: state.selectedCategory,
        eventName,
        packageLabel: state.selectedPackageQuote ? `${state.selectedPackageQuote.eventName} (${state.selectedPackageQuote.tierTitle})` : "Custom PKG",
        guests: num(document.getElementById("cfg-guests").value, 150),
        status: "Pending Review",
        approvalStatus: requestedDiscount > 0 ? "Negotiation Pending" : "Auto-Quoted",
        client: { name: String(fd.get("name")).trim(), phone: String(fd.get("phone")).trim(), venue: String(fd.get("venue")).trim(), userId: state.user?.id || "guest" },
        yardItems: state.yardItems.filter((x) => x.qty > 0),
        soundItems: document.getElementById("cfg-sound-enabled").checked ? state.soundItems.filter((x) => x.qty > 0) : [],
        cateringItems: document.getElementById("cfg-catering-enabled").checked ? state.cateringItems.filter((x) => x.qty > 0) : [],
        subtotal, requestedDiscount, negotiationNote: String(document.getElementById("cfg-neg-note").value || "").trim(),
        zoneFee, finalTotal: Math.max(0, subtotal - requestedDiscount + zoneFee),
      };
      const res = await api().createBooking(booking);
      if (res && res.ok) { state.bookings.unshift({ id: res.id, ...booking }); e.target.reset(); alert(`Order sent for approval (${res.id}).`); }
      else alert(res?.error || "Could not submit order.");
    });
  }

  // Auth & Admin
  window.openAuthModal = () => { const m = document.getElementById("auth-modal"); m.classList.remove("hidden"); m.classList.add("flex"); renderAuth(); };
  window.closeAuthModal = () => { const m = document.getElementById("auth-modal"); m.classList.add("hidden"); m.classList.remove("flex"); };

  function renderAuth() {
    const body = document.getElementById("auth-body");
    if (state.user) {
      body.innerHTML = `<div class="space-y-3"><div class="bg-white border rounded-xl p-4 text-xs"><div class="font-bold text-sm">${esc(state.user.name || state.user.email)}</div><div class="text-stone-500">Role: ${esc(state.user.role)}</div></div><div class="flex gap-2">${isStaff() ? `<button type="button" onclick="closeAuthModal();openAdminModal();" class="flex-1 py-2.5 rounded-xl bg-[#121417] text-[#E5C98B] text-xs font-bold">Operations Console</button>` : ""}<button type="button" onclick="window.__signOut()" class="flex-1 py-2.5 rounded-xl border border-rose-300 text-rose-700 text-xs font-bold">Sign Out</button></div></div>`;
      return;
    }
    body.innerHTML = `<form id="portal-login" class="space-y-3"><input name="email" type="email" required placeholder="Email" class="w-full px-3.5 py-2.5 rounded-xl border bg-white text-sm" /><input name="password" type="password" required placeholder="Password" class="w-full px-3.5 py-2.5 rounded-xl border bg-white text-sm" /><button type="submit" class="w-full py-2.5 rounded-xl bg-[#121417] text-[#E5C98B] text-xs font-bold">Sign In</button></form>`;
    document.getElementById("portal-login").addEventListener("submit", async (e) => {
      e.preventDefault(); const fd = new FormData(e.target);
      const res = await api().login(String(fd.get("email")).trim(), String(fd.get("password")));
      if (!res?.ok) return alert(res?.error || "Login failed.");
      state.user = res.user; applyPortal(res.portal); saveSession(); applyBrand(); renderEventCards(); renderYardRef(); renderAuth();
    });
  }
  window.__signOut = () => { state.user = null; saveSession(); applyBrand(); renderAuth(); };

  window.openAdminModal = async () => {
    if (!isStaff()) return openAuthModal();
    const fresh = await api().getPortal(true);
    if (fresh && fresh.ok) applyPortal(fresh);
    const m = document.getElementById("admin-modal");
    document.getElementById("admin-role-badge").textContent = state.user.role.toUpperCase();
    m.classList.remove("hidden"); m.classList.add("flex");
    renderAdminTabs(); renderAdminBody();
  };
  window.closeAdminModal = () => { const m = document.getElementById("admin-modal"); m.classList.add("hidden"); m.classList.remove("flex"); };

  function renderAdminTabs() {
    const pendingNeg = state.bookings.filter((b) => b.approvalStatus === "Negotiation Pending").length;
    const tabs = [
      { id: "packages", label: "Event Cards (1/2/3)" },
      { id: "orders", label: `Orders (${state.bookings.length})` },
      { id: "bookings", label: `Negotiations${pendingNeg ? ` (${pendingNeg})` : ""}` },
      { id: "events", label: "Event Catalog" },
      { id: "yard", label: "Asset Yard" },
      { id: "settings", label: "Settings & Brand" },
    ];
    if (isSuperUser()) tabs.push({ id: "users", label: "Users" });
    document.getElementById("admin-tabs").innerHTML = tabs.map((t) => `<button type="button" onclick="window.__admTab('${t.id}')" class="px-3.5 py-2.5 rounded-xl text-xs font-bold text-left ${state.adminTab === t.id ? "bg-[#121417] text-[#E5C98B]" : "text-stone-700 hover:bg-stone-200"}">${t.label}</button>`).join("");
  }
  window.__admTab = (t) => { state.adminTab = t; renderAdminTabs(); renderAdminBody(); };

  function renderAdminBody() {
    const el = document.getElementById("admin-content");
    if (state.adminTab === "packages") return renderAdminPackages(el);
    if (state.adminTab === "orders") return renderAdminOrders(el);
    if (state.adminTab === "bookings") return renderAdminBookings(el);
    if (state.adminTab === "events") return renderAdminEvents(el);
    if (state.adminTab === "yard") return renderAdminYard(el);
    if (state.adminTab === "settings") return renderAdminSettings(el);
    if (state.adminTab === "users" && isSuperUser()) return renderAdminUsers(el);
  }

  function renderAdminOrders(el) {
    const q = state.orderSearch.trim().toLowerCase();
    const filtered = state.bookings.filter((b) => {
      if (state.orderStatusFilter !== "All" && (b.status || "Pending Review") !== state.orderStatusFilter) return false;
      if (state.orderApprovalFilter !== "All" && (b.approvalStatus || "Auto-Quoted") !== state.orderApprovalFilter) return false;
      if (!q) return true;
      const hay = `${b.id} ${b.eventName} ${b.packageLabel} ${b.client?.name || ""} ${b.client?.phone || ""} ${b.client?.venue || ""}`.toLowerCase();
      return hay.includes(q);
    });

    const totalRev = filtered.reduce((s, b) => s + num(b.finalTotal), 0);

    el.innerHTML = `
      <div class="flex flex-wrap items-center justify-between gap-3 mb-4">
        <div class="flex flex-wrap gap-2 text-xs">
          <input value="${esc(state.orderSearch)}" oninput="window.__setOrderSearch(this.value)" placeholder="Search ID, client, phone, venue..." class="px-3 py-2 border rounded-xl w-60" />
          <select onchange="window.__setOrderStatusFilter(this.value)" class="px-3 py-2 border rounded-xl bg-white">
            ${["All", "Pending Review", "Confirmed", "In Progress", "Completed", "Cancelled"].map((s) => `<option value="${s}" ${state.orderStatusFilter === s ? "selected" : ""}>Status: ${s}</option>`).join("")}
          </select>
          <select onchange="window.__setOrderApprovalFilter(this.value)" class="px-3 py-2 border rounded-xl bg-white">
            ${["All", "Auto-Quoted", "Negotiation Pending", "Approved", "Rejected"].map((s) => `<option value="${s}" ${state.orderApprovalFilter === s ? "selected" : ""}>Approval: ${s}</option>`).join("")}
          </select>
        </div>
        <div class="text-xs font-extrabold bg-[#F7F4EE] border px-3.5 py-2 rounded-xl">
          ${filtered.length} Orders • ${money(totalRev)}
        </div>
      </div>

      ${!filtered.length ? `<p class="text-sm text-stone-500">No matching orders.</p>` : filtered.map((b) => `
        <div class="border rounded-2xl p-4 mb-3 text-xs space-y-2.5 bg-white">
          <div class="flex flex-wrap justify-between items-start gap-2">
            <div>
              <div class="font-bold text-sm">${esc(b.id)} — ${esc(b.packageLabel || b.eventName)} <span class="text-stone-400 font-normal">(${esc(b.eventCategory || "")})</span></div>
              <div class="text-stone-500 mt-0.5">Client: <b>${esc(b.client?.name || "—")}</b> • ${esc(b.client?.phone || "—")} • Date: <b>${esc(b.eventDate || "TBD")}</b> • Guests: <b>${num(b.guests)}</b></div>
              <div class="text-stone-500">Venue: ${esc(b.client?.venue || "—")}</div>
            </div>
            <div class="flex gap-1.5">
              <span class="px-2.5 py-1 rounded-full font-bold bg-stone-100">${esc(b.status || "Pending Review")}</span>
              <span class="px-2.5 py-1 rounded-full font-bold ${b.approvalStatus === "Approved" ? "bg-emerald-100 text-emerald-800" : b.approvalStatus === "Rejected" ? "bg-rose-100 text-rose-800" : "bg-amber-100 text-amber-800"}">${esc(b.approvalStatus || "Auto-Quoted")}</span>
            </div>
          </div>
          <div class="flex flex-wrap gap-4 border-t pt-2">
            <span>Subtotal: <b>${money(b.subtotal)}</b></span>
            <span>Zone Fee: <b>${money(b.zoneFee)}</b></span>
            <span>Req Disc: <b>-${money(b.requestedDiscount)}</b></span>
            <span>Approved Disc: <b>-${money(b.approvedDiscount)}</b></span>
            <span class="text-sm font-extrabold text-[#121417]">Final: ${money(b.finalTotal)}</span>
          </div>
          ${b.negotiationNote ? `<div class="bg-stone-50 border rounded-lg px-3 py-1.5 text-stone-600">Note: ${esc(b.negotiationNote)}</div>` : ""}
          <div class="flex flex-wrap gap-1.5 pt-1">
            ${["Confirmed", "In Progress", "Completed", "Cancelled"].map((st) => `
              <button type="button" onclick="window.__setOrderStatus('${esc(b.id)}','${st}')" class="px-3 py-1 rounded-lg border font-bold ${b.status === st ? "bg-[#121417] text-[#E5C98B]" : "hover:bg-stone-100"}">${st}</button>
            `).join("")}
          </div>
        </div>
      `).join("")}
    `;
  }
  window.__setOrderSearch = (v) => { state.orderSearch = v; renderAdminBody(); };
  window.__setOrderStatusFilter = (v) => { state.orderStatusFilter = v; renderAdminBody(); };
  window.__setOrderApprovalFilter = (v) => { state.orderApprovalFilter = v; renderAdminBody(); };
  window.__setOrderStatus = async (id, status) => {
    const res = await api().updateBookingStatus(id, status);
    if (res?.ok) { const b = state.bookings.find((x) => x.id === id); if (b) b.status = status; renderAdminTabs(); renderAdminBody(); }
  };

  function renderAdminPackages(el) {
    el.innerHTML = state.eventPackages.map((p) => {
      const tiers = p.tiers || [];
      return `
        <div class="border rounded-xl p-4 mb-3 space-y-2 text-xs">
          <div class="font-bold text-sm">${esc(p.eventName)} <span class="text-stone-400">(${esc(p.eventKey)})</span></div>
          <div class="grid grid-cols-1 md:grid-cols-3 gap-2">
            ${[0, 1, 2].map((i) => {
              const t = tiers[i] || { tier: i + 1, title: `Tier ${i + 1}`, guests: 150, price: 0, note: "" };
              return `<div class="bg-stone-50 p-2.5 rounded-lg space-y-1">
                <div class="font-bold">Tier ${i + 1}</div>
                <input id="pkg-${esc(p.eventKey)}-g-${i}" type="number" value="${num(t.guests)}" class="w-full px-2 py-1 border rounded bg-white" placeholder="Guests" />
                <input id="pkg-${esc(p.eventKey)}-p-${i}" type="number" value="${num(t.price)}" class="w-full px-2 py-1 border rounded bg-white" placeholder="Price" />
                <input id="pkg-${esc(p.eventKey)}-n-${i}" value="${esc(t.note || "")}" class="w-full px-2 py-1 border rounded bg-white" placeholder="Note" />
              </div>`;
            }).join("")}
          </div>
          <button type="button" onclick="window.__savePkgTiers('${esc(p.eventKey)}')" class="px-3.5 py-1.5 rounded-lg bg-[#121417] text-[#E5C98B] font-bold">Save Tiers</button>
        </div>
      `;
    }).join("");
  }

  window.__savePkgTiers = async (eventKey) => {
    const pkg = state.eventPackages.find((p) => p.eventKey === eventKey);
    if (!pkg) return;
    const tiers = [0, 1, 2].map((i) => ({
      tier: i + 1, title: `Tier ${i + 1}`,
      guests: num(document.getElementById(`pkg-${eventKey}-g-${i}`).value),
      price: num(document.getElementById(`pkg-${eventKey}-p-${i}`).value),
      note: document.getElementById(`pkg-${eventKey}-n-${i}`).value || "",
    }));
    const payload = { eventKey: pkg.eventKey, category: pkg.category, eventName: pkg.eventName, tiers, active: true };
    const res = await api().upsertEventPackage(payload);
    if (res?.ok) { pkg.tiers = tiers; renderEventCards(); alert(`${pkg.eventName} tiers saved.`); }
  };

  function renderAdminBookings(el) {
    const list = state.bookings.filter((b) => num(b.requestedDiscount) > 0 || b.approvalStatus === "Negotiation Pending");
    if (!list.length) return (el.innerHTML = `<p class="text-sm text-stone-500">No negotiation requests right now. Check the <b>Orders</b> tab for all bookings.</p>`);
    el.innerHTML = list.map((b) => `<div class="border rounded-xl p-4 mb-3 text-xs space-y-2"><div class="flex justify-between"><b>${esc(b.id)} — ${esc(b.packageLabel || b.eventName)}</b><span class="font-bold text-amber-800">${esc(b.approvalStatus)}</span></div><div>Subtotal: <b>${money(b.subtotal)}</b> • Ask: <b>-${money(b.requestedDiscount)}</b> • Final: <b>${money(b.finalTotal)}</b></div><div class="flex gap-2"><input id="disc-${esc(b.id)}" type="number" value="${num(b.approvedDiscount || b.requestedDiscount)}" class="w-28 px-2 py-1 border rounded" /><input id="mnote-${esc(b.id)}" value="${esc(b.managerNote || "")}" class="flex-1 px-2 py-1 border rounded" placeholder="Manager note" /><button type="button" onclick="window.__approveNeg('${esc(b.id)}','Approved','Confirmed')" class="px-3 py-1 rounded bg-[#121417] text-[#E5C98B] font-bold">Approve</button><button type="button" onclick="window.__approveNeg('${esc(b.id)}','Rejected','Pending Review')" class="px-3 py-1 rounded border border-rose-300 text-rose-700 font-bold">Reject</button></div></div>`).join("");
  }
  window.__approveNeg = async (id, approvalStatus, status) => {
    const approvedDiscount = approvalStatus === "Rejected" ? 0 : num(document.getElementById(`disc-${id}`).value);
    const managerNote = document.getElementById(`mnote-${id}`).value || "";
    const res = await api().reviewBookingNegotiation({ id, approvedDiscount, managerNote, approvalStatus, status });
    if (res?.ok) { const b = state.bookings.find((x) => x.id === id); if (b) { b.approvedDiscount = res.approvedDiscount; b.managerNote = managerNote; b.approvalStatus = approvalStatus; b.status = status; b.finalTotal = res.finalTotal; } renderAdminTabs(); renderAdminBody(); }
  };

  function renderAdminEvents(el) {
    const editingCustom = state.editingEventId ? state.eventTypes.find((e) => e.id === state.editingEventId) : null;
    let editingBuiltIn = null;
    if (state.editingBuiltInKey) {
      const [cat, name] = state.editingBuiltInKey.split("::");
      editingBuiltIn = { category: cat, name };
    }

    const customRows = state.eventTypes.map((e) => ({
      kind: "custom",
      id: e.id,
      key: `custom::${e.id}`,
      category: e.category || "Celebration",
      name: e.name,
      hidden: e.active === false,
      replacesBuiltIn: e.preset?.replacesBuiltIn || "",
    }));

    const builtInRows = Object.entries(DEFAULT_CATALOG).flatMap(([category, names]) =>
      names.map((name) => {
        const key = `${category}::${name}`;
        const override = state.eventTypes.find((e) => e.preset && e.preset.replacesBuiltIn === key);
        return {
          kind: "builtin",
          id: override ? override.id : null,
          key,
          category: override ? override.category : category,
          name: override ? override.name : name,
          originalName: name,
          originalCategory: category,
          hasOverride: Boolean(override),
          hidden: state.hiddenBuiltInEvents.includes(key),
        };
      })
    );

    const allRows = [...customRows, ...builtInRows].filter((r) => {
      if (state.evFilterCategory !== "All" && r.category !== state.evFilterCategory) return false;
      if (state.evFilterSource === "custom" && r.kind !== "custom") return false;
      if (state.evFilterSource === "builtin" && r.kind !== "builtin") return false;
      if (state.evFilterSource === "hidden" && !r.hidden) return false;
      if (state.evSearch.trim()) {
        const q = state.evSearch.trim().toLowerCase();
        if (!`${r.name} ${r.category}`.toLowerCase().includes(q)) return false;
      }
      return true;
    });

    const formCategory = editingCustom?.category || editingBuiltIn?.category || "Celebration";
    const formName = editingCustom?.name || editingBuiltIn?.name || "";
    const isEditing = Boolean(editingCustom || editingBuiltIn);

    el.innerHTML = `
      <form id="adm-ev-form" class="grid grid-cols-1 sm:grid-cols-4 gap-2 mb-4 bg-stone-50 p-3.5 rounded-xl border text-xs">
        <div>
          <label class="block font-bold mb-1">Category</label>
          <select name="category" class="w-full px-3 py-2 border rounded-xl bg-white">
            ${Object.keys(DEFAULT_CATALOG).map((c) => `<option value="${esc(c)}" ${formCategory === c ? "selected" : ""}>${esc(c)}</option>`).join("")}
          </select>
        </div>
        <div class="sm:col-span-2">
          <label class="block font-bold mb-1">Event Type Name ${editingBuiltIn ? `(Editing built-in: ${esc(editingBuiltIn.name)})` : ""}</label>
          <input name="name" required value="${esc(formName)}" placeholder="e.g. Dawat-e-Walima, Sports Gala" class="w-full px-3 py-2 border rounded-xl bg-white" />
        </div>
        <div class="flex items-end gap-1.5">
          <button class="flex-1 px-4 py-2 rounded-xl bg-[#121417] text-[#E5C98B] font-bold">${isEditing ? "Update" : "Add"}</button>
          ${isEditing ? `<button type="button" onclick="window.__cancelEditEv()" class="px-3 py-2 rounded-xl border bg-white">Cancel</button>` : ""}
        </div>
      </form>

      <div class="flex flex-wrap items-center justify-between gap-2 mb-4 text-xs">
        <div class="flex flex-wrap gap-1.5">
          ${["All", ...Object.keys(DEFAULT_CATALOG)].map((c) => `
            <button type="button" onclick="window.__setEvCatFilter('${esc(c)}')" class="px-3 py-1.5 rounded-full font-bold ${state.evFilterCategory === c ? "bg-[#121417] text-[#E5C98B]" : "bg-stone-100 hover:bg-stone-200"}">${esc(c)}</button>
          `).join("")}
        </div>
        <div class="flex gap-2">
          <select onchange="window.__setEvSourceFilter(this.value)" class="px-3 py-1.5 border rounded-xl bg-white">
            <option value="All" ${state.evFilterSource === "All" ? "selected" : ""}>All Types</option>
            <option value="custom" ${state.evFilterSource === "custom" ? "selected" : ""}>Custom Only</option>
            <option value="builtin" ${state.evFilterSource === "builtin" ? "selected" : ""}>Built-in Only</option>
            <option value="hidden" ${state.evFilterSource === "hidden" ? "selected" : ""}>Hidden Only</option>
          </select>
          <input value="${esc(state.evSearch)}" oninput="window.__setEvSearch(this.value)" placeholder="Search event..." class="px-3 py-1.5 border rounded-xl w-44" />
        </div>
      </div>

      <div class="space-y-2">
        ${allRows.length ? allRows.map((r) => `
          <div class="border rounded-xl p-3 text-xs flex flex-wrap justify-between items-center gap-2 bg-white">
            <div>
              <b class="${r.hidden ? "line-through text-stone-400" : ""}">${esc(r.name)}</b>
              <span class="text-stone-500">• ${esc(r.category)}</span>
              <span class="ml-2 px-2 py-0.5 rounded-full text-[10px] font-bold ${r.kind === "custom" ? "bg-[#C8A252]/20 text-[#8C6A23]" : "bg-stone-100 text-stone-600"}">${r.kind === "custom" ? "Custom" : "Built-in"}</span>
              ${r.hidden ? `<span class="ml-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-rose-100 text-rose-700">Hidden</span>` : ""}
            </div>
            <div class="flex gap-1.5">
              ${r.kind === "custom" ? `
                <button type="button" onclick="window.__editEv('${esc(r.id)}')" class="px-2.5 py-1 border rounded font-bold">Edit</button>
                <button type="button" onclick="window.__toggleEv('${esc(r.id)}')" class="px-2.5 py-1 border rounded font-bold">${r.hidden ? "Enable" : "Disable"}</button>
                <button type="button" onclick="window.__delEv('${esc(r.id)}')" class="px-2.5 py-1 border border-rose-300 text-rose-700 rounded font-bold">Delete</button>
              ` : `
                <button type="button" onclick="window.__editBuiltInEv('${esc(r.originalCategory)}','${esc(r.originalName)}')" class="px-2.5 py-1 border rounded font-bold">Edit</button>
                <button type="button" onclick="window.__toggleBuiltInEv('${esc(r.originalCategory)}','${esc(r.originalName)}')" class="px-2.5 py-1 border rounded font-bold ${r.hidden ? "text-emerald-700" : "text-rose-700"}">${r.hidden ? "Show" : "Hide"}</button>
                ${r.hasOverride ? `<button type="button" onclick="window.__delEv('${esc(r.id)}')" class="px-2.5 py-1 border rounded text-stone-600 font-bold">Reset</button>` : ""}
              `}
            </div>
          </div>
        `).join("") : `<div class="text-xs text-stone-400">No events match filter.</div>`}
      </div>
    `;

    document.getElementById("adm-ev-form").addEventListener("submit", async (e) => {
      e.preventDefault(); const fd = new FormData(e.target);
      const category = String(fd.get("category"));
      const name = String(fd.get("name")).trim();

      if (editingBuiltIn) {
        const existingOverride = state.eventTypes.find((x) => x.preset && x.preset.replacesBuiltIn === state.editingBuiltInKey);
        const et = {
          id: existingOverride?.id || "",
          category,
          name,
          preset: { replacesBuiltIn: state.editingBuiltInKey },
          active: true,
        };
        const res = await api().upsertEventType(et);
        if (res?.ok) {
          et.id = res.id || et.id;
          const idx = state.eventTypes.findIndex((x) => x.id === et.id);
          if (idx >= 0) state.eventTypes[idx] = et;
          else state.eventTypes.unshift(et);
          state.editingBuiltInKey = null;
          initCategories(); renderAdminBody();
        }
        return;
      }

      const et = {
        id: editingCustom?.id || "",
        category,
        name,
        preset: editingCustom?.preset || {},
        active: editingCustom?.active !== false,
      };
      const res = await api().upsertEventType(et);
      if (res?.ok) {
        et.id = res.id || et.id;
        const idx = state.eventTypes.findIndex((x) => x.id === et.id);
        if (idx >= 0) state.eventTypes[idx] = { ...state.eventTypes[idx], ...et };
        else state.eventTypes.unshift(et);
        state.editingEventId = null;
        initCategories(); renderAdminBody();
      }
    });
  }
  window.__setEvCatFilter = (c) => { state.evFilterCategory = c; renderAdminBody(); };
  window.__setEvSourceFilter = (s) => { state.evFilterSource = s; renderAdminBody(); };
  window.__setEvSearch = (q) => { state.evSearch = q; renderAdminBody(); };
  window.__editEv = (id) => { state.editingBuiltInKey = null; state.editingEventId = id; renderAdminBody(); };
  window.__editBuiltInEv = (cat, name) => { state.editingEventId = null; state.editingBuiltInKey = `${cat}::${name}`; renderAdminBody(); };
  window.__cancelEditEv = () => { state.editingEventId = null; state.editingBuiltInKey = null; renderAdminBody(); };
  window.__toggleEv = async (id) => {
    const et = state.eventTypes.find((x) => x.id === id);
    if (!et) return;
    const nextActive = et.active === false;
    const res = await api().upsertEventType({ ...et, active: nextActive });
    if (res?.ok) { et.active = nextActive; initCategories(); renderAdminBody(); }
  };
  window.__delEv = async (id) => {
    if (!confirm("Remove this event type?")) return;
    const res = await api().deleteEventType(id);
    if (res?.ok) { state.eventTypes = state.eventTypes.filter((x) => x.id !== id); initCategories(); renderAdminBody(); }
  };
  window.__toggleBuiltInEv = async (category, name) => {
    const key = `${category}::${name}`;
    state.hiddenBuiltInEvents = state.hiddenBuiltInEvents.includes(key)
      ? state.hiddenBuiltInEvents.filter((x) => x !== key)
      : [...state.hiddenBuiltInEvents, key];
    await api().saveSettings({ _hiddenBuiltInEvents: JSON.stringify(state.hiddenBuiltInEvents) });
    initCategories(); renderAdminBody();
  };

  function renderAdminYard(el) {
    const editing = state.editingAssetId ? state.assets.find((a) => a.assetId === state.editingAssetId) : null;
    el.innerHTML = `
      <div class="mb-3 text-xs text-stone-600 bg-[#F7F4EE] border border-stone-200 rounded-xl px-3.5 py-2.5">
        <b>Dmg (Damaged):</b> Stock jo toota, phata, ya wash/repair bay mein ho. Wo usable availability se minus hota hai.
      </div>
      <form id="adm-asset-form" class="grid grid-cols-1 sm:grid-cols-6 gap-2 mb-5 text-xs">
        <div class="sm:col-span-2">
          <label class="block font-bold mb-1">Asset Name</label>
          <input name="name" required value="${esc(editing?.name || "")}" placeholder="e.g. Banquet Chairs" class="w-full px-3 py-2 border rounded-xl" />
        </div>
        <div>
          <label class="block font-bold mb-1">Pricing Unit</label>
          <select name="pricingUnit" class="w-full px-3 py-2 border rounded-xl bg-white">
            <option value="unit" ${editing?.pricingUnit === "unit" ? "selected" : ""}>per unit</option>
            <option value="dozen" ${editing?.pricingUnit === "dozen" ? "selected" : ""}>per dozen</option>
            <option value="hundred" ${editing?.pricingUnit === "hundred" ? "selected" : ""}>per 100</option>
          </select>
        </div>
        <div>
          <label class="block font-bold mb-1">Rate (PKR)</label>
          <input name="rentalRate" type="number" required value="${num(editing?.rentalRate)}" class="w-full px-3 py-2 border rounded-xl" />
        </div>
        <div>
          <label class="block font-bold mb-1">Total Stock</label>
          <input name="totalQty" type="number" required value="${num(editing?.totalQty)}" class="w-full px-3 py-2 border rounded-xl" />
        </div>
        <div>
          <label class="block font-bold mb-1">Damaged (Dmg)</label>
          <input name="damagedQty" type="number" min="0" value="${num(editing?.damagedQty)}" class="w-full px-3 py-2 border rounded-xl" />
        </div>
        <div class="sm:col-span-6 flex gap-2">
          <button class="px-5 py-2 rounded-xl bg-[#121417] text-[#E5C98B] font-bold">${editing ? "Update Asset" : "Add Asset"}</button>
          ${editing ? `<button type="button" onclick="window.__cancelEditAsset()" class="px-4 py-2 rounded-xl border">Cancel</button>` : ""}
        </div>
      </form>
      <div class="space-y-2">${state.assets.map((a) => `
        <div class="border rounded-xl p-3 text-xs flex flex-wrap justify-between items-center gap-2">
          <div>
            <b>${esc(a.name)}</b>
            <div class="text-stone-500">${money(a.rentalRate)} / ${esc(a.pricingUnit || "unit")} • Total: ${num(a.totalQty)} • Dmg: ${num(a.damagedQty)} • Zone: ${esc(a.yardZone || "Bay A")}</div>
          </div>
          <div class="flex gap-1.5">
            <button type="button" onclick="window.__adjAsset('${esc(a.assetId)}','totalQty',1)" class="px-2.5 py-1 border rounded font-bold" title="Add 1 to Total Stock">+1</button>
            <button type="button" onclick="window.__adjAsset('${esc(a.assetId)}','damagedQty',1)" class="px-2.5 py-1 border rounded text-amber-800 font-bold" title="Mark 1 unit Damaged">+Dmg</button>
            <button type="button" onclick="window.__editAsset('${esc(a.assetId)}')" class="px-2.5 py-1 border rounded font-bold">Edit</button>
            <button type="button" onclick="window.__delAsset('${esc(a.assetId)}')" class="px-2.5 py-1 border border-rose-300 text-rose-700 rounded font-bold">Delete</button>
          </div>
        </div>
      `).join("")}</div>
    `;
    document.getElementById("adm-asset-form").addEventListener("submit", async (e) => {
      e.preventDefault(); const fd = new FormData(e.target);
      const asset = {
        assetId: editing?.assetId || "",
        name: String(fd.get("name")).trim(),
        category: editing?.category || "Custom",
        pricingUnit: String(fd.get("pricingUnit")),
        rentalRate: num(fd.get("rentalRate")),
        totalQty: num(fd.get("totalQty")),
        damagedQty: num(fd.get("damagedQty")),
        condition: num(fd.get("damagedQty")) > 0 ? "Needs Check" : "Ready",
        yardZone: editing?.yardZone || "Bay A",
      };
      const res = await api().upsertAsset(asset);
      if (res?.ok) {
        asset.assetId = res.assetId || asset.assetId;
        const idx = state.assets.findIndex((x) => x.assetId === asset.assetId);
        if (idx >= 0) state.assets[idx] = { ...state.assets[idx], ...asset };
        else state.assets.unshift(asset);
        state.editingAssetId = null;
        renderYardRef(); window.__recalcAll(); renderAdminBody();
      }
    });
  }
  window.__editAsset = (assetId) => { state.editingAssetId = assetId; renderAdminBody(); };
  window.__cancelEditAsset = () => { state.editingAssetId = null; renderAdminBody(); };
  window.__adjAsset = async (assetId, field, delta) => {
    const res = await api().adjustAssetStock(assetId, field, delta);
    if (res?.ok) { const a = state.assets.find((x) => x.assetId === assetId); if (a) a[field] = Math.max(0, num(a[field]) + delta); renderAdminBody(); }
  };
  window.__delAsset = async (assetId) => {
    if (!confirm("Delete this asset?")) return;
    const res = await api().deleteAsset(assetId);
    if (res?.ok) { state.assets = state.assets.filter((x) => x.assetId !== assetId); renderYardRef(); window.__recalcAll(); renderAdminBody(); }
  };

  function renderAdminSettings(el) {
    el.innerHTML = `
      <form id="adm-set-form" class="space-y-3 max-w-xl text-xs">
        <div><label class="block font-bold mb-1">Brand Name</label><input name="brandName" value="${esc(state.settings.brandName || "")}" class="w-full px-3 py-2 rounded-xl border" /></div>
        <div><label class="block font-bold mb-1">Tagline</label><input name="tagline" value="${esc(state.settings.tagline || "")}" class="w-full px-3 py-2 rounded-xl border" /></div>
        <div><label class="block font-bold mb-1">WhatsApp / Contact</label><input name="whatsapp" value="${esc(state.settings.whatsapp || "")}" class="w-full px-3 py-2 rounded-xl border" /></div>
        <div><label class="block font-bold mb-1">Areas Covered</label><input name="areasCovered" value="${esc(state.settings.areasCovered || "")}" class="w-full px-3 py-2 rounded-xl border" /></div>
        <div class="grid grid-cols-2 gap-2">
          <div><label class="block font-bold mb-1">Core Zone Fee (PKR)</label><input name="coreZoneFee" type="number" value="${num(state.settings.coreZoneFee)}" class="w-full px-3 py-2 rounded-xl border" /></div>
          <div><label class="block font-bold mb-1">Outskirts Fee (PKR)</label><input name="outskirtsZoneFee" type="number" value="${num(state.settings.outskirtsZoneFee, 8500)}" class="w-full px-3 py-2 rounded-xl border" /></div>
        </div>
        <button type="submit" class="px-5 py-2.5 rounded-xl bg-[#121417] text-[#E5C98B] font-bold">Save Settings</button>
      </form>
    `;
    document.getElementById("adm-set-form").addEventListener("submit", async (e) => {
      e.preventDefault(); const fd = new FormData(e.target);
      const next = {
        brandName: String(fd.get("brandName")).trim(),
        tagline: String(fd.get("tagline")).trim(),
        whatsapp: String(fd.get("whatsapp")).trim(),
        areasCovered: String(fd.get("areasCovered")).trim(),
        coreZoneFee: num(fd.get("coreZoneFee")),
        outskirtsZoneFee: num(fd.get("outskirtsZoneFee"), 8500),
      };
      const res = await api().saveSettings(next);
      if (res?.ok) { state.settings = { ...state.settings, ...next }; applyBrand(); window.__renderSummary(); alert("Settings saved."); }
    });
  }

  function renderAdminUsers(el) {
    el.innerHTML = state.users.map((u) => `<div class="border rounded-xl p-3 mb-2 text-xs flex justify-between"><span><b>${esc(u.name || u.email)}</b> (${esc(u.role)})</span><button type="button" onclick="window.__toggleUser('${esc(u.id)}')" class="px-3 py-1 border rounded">${u.active === false ? "Enable" : "Disable"}</button></div>`).join("");
  }
  window.__toggleUser = async (id) => { const res = await api().toggleUserActive(id); if (res?.ok) { const u = state.users.find((x) => x.id === id); if (u) u.active = res.active; renderAdminBody(); } };

  document.addEventListener("DOMContentLoaded", init);
})();
