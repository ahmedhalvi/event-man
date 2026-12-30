/**
 * Halvi Events & Gatherings — Packages + Custom Configurator + Negotiation OS (app.js)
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

  const DEFAULT_PACKAGES = [
    { id: "PKG-BD-1", title: "Birthday PKG 1", category: "Celebration", eventType: "Birthday", guestTier: "75 Guests", basePrice: 85000, tagline: "Backdrop, seating, tables, plates & cups.", active: true },
    { id: "PKG-BD-2", title: "Birthday PKG 2", category: "Celebration", eventType: "Birthday", guestTier: "150 Guests", basePrice: 155000, tagline: "Stage arch, sound & lighting, seating & crockery.", active: true },
    { id: "PKG-MH-1", title: "Mehndi / Mayun PKG 1", category: "Celebration", eventType: "Mehndi / Mayun", guestTier: "150 Guests", basePrice: 195000, tagline: "Marigold seating, carpets, kanaatain & warm lights.", active: true },
    { id: "PKG-MH-2", title: "Mehndi / Mayun PKG 2", category: "Celebration", eventType: "Mehndi / Mayun", guestTier: "300 Guests", basePrice: 340000, tagline: "Full courtyard tenting, PA sound & catering ready.", active: true },
    { id: "PKG-WL-1", title: "Walima PKG 1", category: "Celebration", eventType: "Walima", guestTier: "200 Guests", basePrice: 275000, tagline: "Royal sofa set, banquet seating, crockery & wash.", active: true },
    { id: "PKG-WL-2", title: "Walima PKG 2", category: "Celebration", eventType: "Walima", guestTier: "400 Guests", basePrice: 490000, tagline: "Grand canopy, lighting rig, full crockery & VIP lounge.", active: true },
  ];

  const DEFAULT_ASSETS = [
    { assetId: "Y-SOFA", name: "Special Stage / Lounge Sofas", category: "Seating", pricingUnit: "unit", totalQty: 24, damagedQty: 0, rentalRate: 4500, yardZone: "Bay A" },
    { assetId: "Y-CHR", name: "Event Chairs", category: "Seating", pricingUnit: "unit", totalQty: 600, damagedQty: 10, rentalRate: 250, yardZone: "Bay A" },
    { assetId: "Y-TBL", name: "Banquet / Buffet Tables", category: "Tables", pricingUnit: "unit", totalQty: 60, damagedQty: 2, rentalRate: 1200, yardZone: "Bay B" },
    { assetId: "Y-TNT", name: "Canopy Tents", category: "Structure", pricingUnit: "unit", totalQty: 20, damagedQty: 0, rentalRate: 9500, yardZone: "Yard 1" },
    { assetId: "Y-KAN", name: "Kanaatain (Side Panels)", category: "Structure", pricingUnit: "unit", totalQty: 80, damagedQty: 2, rentalRate: 1100, yardZone: "Yard 1" },
    { assetId: "Y-CRP", name: "Floor Carpets / Runners", category: "Structure", pricingUnit: "unit", totalQty: 50, damagedQty: 1, rentalRate: 1600, yardZone: "Yard 2" },
    { assetId: "Y-DSH", name: "Serving Dishes", category: "Crockery", pricingUnit: "dozen", totalQty: 120, damagedQty: 0, rentalRate: 1800, yardZone: "Wash Bay" },
    { assetId: "Y-PLT", name: "Dinner Plates", category: "Crockery", pricingUnit: "hundred", totalQty: 900, damagedQty: 12, rentalRate: 3200, yardZone: "Wash Bay" },
    { assetId: "Y-SPN", name: "Spoons & Chamchas", category: "Crockery", pricingUnit: "hundred", totalQty: 1200, damagedQty: 0, rentalRate: 1900, yardZone: "Wash Bay" },
    { assetId: "Y-GLS", name: "Glasses", category: "Crockery", pricingUnit: "dozen", totalQty: 360, damagedQty: 6, rentalRate: 950, yardZone: "Wash Bay" },
    { assetId: "Y-DSP", name: "Water Dispensers", category: "Crockery", pricingUnit: "unit", totalQty: 18, damagedQty: 0, rentalRate: 1500, yardZone: "Wash Bay" },
    { assetId: "Y-CUP", name: "Disposable Chai / Coffee Cups", category: "Crockery", pricingUnit: "hundred", totalQty: 2500, damagedQty: 0, rentalRate: 1100, yardZone: "Store" },
  ];

  const CATERING_OPTIONS = [
    { key: "desi", label: "Desi", perGuest: 1450 },
    { key: "bbq", label: "BBQ", perGuest: 1850 },
    { key: "seafood", label: "Sea Food", perGuest: 2400 },
    { key: "sweets", label: "Sweets", perGuest: 420 },
    { key: "beverages", label: "Drinks & Beverages", perGuest: 360 },
  ];

  const state = {
    packages: DEFAULT_PACKAGES.slice(),
    pkgFilter: "All",
    activePkg: null, // null = custom configurator
    eventTypes: [],
    assets: DEFAULT_ASSETS.slice(),
    bookings: [],
    reviews: [],
    users: [],
    settings: { brandName: cfg().brandName || "Halvi Events & Gatherings", coreZoneFee: 0, outskirtsZoneFee: 8500, whatsapp: "+923000000000" },
    availabilityMap: {},
    selectedCategory: "Celebration",
    yardItems: [],
    soundItems: [],
    selectedCateringKeys: ["desi", "beverages"],
    cateringItems: [],
    user: null,
    adminTab: "packages",
  };

  const money = (n) => `Rs. ${Number(n || 0).toLocaleString()}`;
  const esc = (s) => String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  const calcUnitPrice = (rate, qty, unit) => {
    const q = Math.max(0, Number(qty || 0));
    const r = Math.max(0, Number(rate || 0));
    if (unit === "dozen") return (q / 12) * r;
    if (unit === "hundred") return (q / 100) * r;
    return q * r;
  };
  const isStaff = () => state.user && (state.user.role === "admin" || state.user.role === "superuser");
  const isSuperUser = () => state.user && state.user.role === "superuser";

  function saveSession() {
    try { sessionStorage.setItem(cfg().sessionStorageKey || "halvi_events_os_session_v3", JSON.stringify({ user: state.user })); } catch (_) {}
  }
  function loadSession() {
    try {
      const raw = sessionStorage.getItem(cfg().sessionStorageKey || "halvi_events_os_session_v3");
      if (raw) state.user = JSON.parse(raw).user || null;
    } catch (_) {}
  }

  function applyPortal(res) {
    if (!res || !res.ok) return;
    if (Array.isArray(res.packages) && res.packages.length) state.packages = res.packages;
    if (Array.isArray(res.assets) && res.assets.length) state.assets = res.assets;
    if (Array.isArray(res.eventTypes)) state.eventTypes = res.eventTypes;
    if (Array.isArray(res.bookings)) state.bookings = res.bookings;
    if (Array.isArray(res.reviews)) state.reviews = res.reviews;
    if (Array.isArray(res.users)) state.users = res.users;
    if (res.settings) state.settings = { ...state.settings, ...res.settings };
  }

  function buildAutoYard(guests, category, eventName) {
    const g = Math.max(10, Number(guests || 150));
    const isTragedy = category === "Tragedy" || /funeral|chehlum|majlis|niyaz|langar/i.test(eventName);
    const isOffice = category === "Office";
    const ratios = {
      "Y-SOFA": isTragedy ? 0.04 : isOffice ? 0.05 : 0.1,
      "Y-CHR": isTragedy ? 1.0 : 0.9,
      "Y-TBL": isTragedy ? 0.06 : 0.14,
      "Y-TNT": Math.max(0.02, g / 1000),
      "Y-KAN": isTragedy ? 0.35 : 0.25,
      "Y-CRP": isTragedy ? 0.35 : 0.18,
      "Y-DSH": isTragedy ? 0.25 : 0.2,
      "Y-PLT": 1.15,
      "Y-SPN": 1.4,
      "Y-GLS": 1.1,
      "Y-DSP": Math.max(0.03, g / 1500),
      "Y-CUP": isOffice ? 1.8 : 1.2,
    };
    state.yardItems = state.assets.map((a, idx) => ({
      assetId: a.assetId || `Y-${idx}`,
      name: a.name,
      pricingUnit: a.pricingUnit || "unit",
      rentalRate: Number(a.rentalRate || 0),
      qty: Math.max(1, Math.round(g * (ratios[a.assetId] ?? 0.1))),
    }));
  }

  function buildAutoSound(guests, category) {
    const g = Math.max(10, Number(guests || 150));
    const isTragedy = category === "Tragedy";
    state.soundItems = [
      { id: "SND-PA", name: isTragedy ? "Speech PA & Mic Array" : "Line-Array Sound System", pricingUnit: "unit", rentalRate: isTragedy ? 12000 : 28000, qty: Math.max(1, Math.ceil(g / 250)) },
      { id: "SND-LGT", name: isTragedy ? "White Flood & Perimeter Lights" : "Stage Wash, Uplights & Festoon", pricingUnit: "unit", rentalRate: isTragedy ? 9000 : 24000, qty: Math.max(1, Math.ceil(g / 200)) },
    ];
  }

  function buildAutoCatering(guests) {
    const g = Math.max(10, Number(guests || 150));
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
    renderPackages();
    window.__recalcAll();
    renderYardRef();
    bindForms();
    applyBrand();

    const res = await api().getPortal(Boolean(isStaff()));
    if (res && res.ok) {
      applyPortal(res);
      initCategories();
      renderPackages();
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

  function renderPackages() {
    const tabsEl = document.getElementById("pkg-filter-tabs");
    const gridEl = document.getElementById("packages-grid");
    const activePkgs = state.packages.filter((p) => p.active !== false);
    const groups = ["All", "Birthday", "Mehndi / Mayun", "Walima", ...new Set(activePkgs.map((p) => p.eventType).filter(Boolean))];
    const uniqueGroups = [...new Set(groups)];

    tabsEl.innerHTML = uniqueGroups
      .map((g) => `<button type="button" onclick="window.__setPkgFilter('${esc(g)}')" class="px-3.5 py-1.5 rounded-full text-xs font-semibold ${state.pkgFilter === g ? "bg-[#121417] text-[#E5C98B]" : "bg-white border border-stone-300 text-stone-700"}">${esc(g)}</button>`)
      .join("");

    const list = activePkgs.filter((p) => state.pkgFilter === "All" || p.eventType === state.pkgFilter || String(p.title).toLowerCase().includes(state.pkgFilter.toLowerCase()));
    gridEl.innerHTML = list
      .map((p) => `
        <article class="bg-white border border-stone-200 rounded-2xl p-5 flex flex-col justify-between">
          <div>
            <div class="flex items-center justify-between text-[11px] font-bold uppercase tracking-wider text-[#8C6A23]">
              <span>${esc(p.eventType || p.category || "Event")}</span>
              <span>${esc(p.guestTier || "")}</span>
            </div>
            <h3 class="font-editorial text-3xl font-bold text-[#121417] mt-1">${esc(p.title)}</h3>
            <p class="text-xs text-stone-600 mt-1.5">${esc(p.tagline || "")}</p>
          </div>
          <div class="mt-5 pt-3 border-t border-stone-100 flex items-center justify-between">
            <span class="text-base font-extrabold text-[#121417]">${money(p.basePrice)}</span>
            <button type="button" onclick="window.__selectPkg('${esc(p.id)}')" class="px-4 py-2 rounded-xl bg-[#121417] text-[#E5C98B] text-xs font-bold">Select PKG</button>
          </div>
        </article>
      `)
      .join("");
  }

  window.__setPkgFilter = (g) => { state.pkgFilter = g; renderPackages(); };

  window.__selectPkg = (id) => {
    const pkg = state.packages.find((p) => p.id === id);
    if (!pkg) return;
    state.activePkg = pkg;
    const guests = parseInt(pkg.guestTier, 10) || 150;
    document.getElementById("cfg-guests").value = guests;
    document.getElementById("cfg-mode-badge").textContent = `Selected Package: ${pkg.title}`;
    document.getElementById("sum-pkg-line").textContent = `${pkg.title} (Base ${money(pkg.basePrice)})`;
    window.__recalcAll();
    document.getElementById("configurator").scrollIntoView({ behavior: "smooth" });
  };

  window.__openCustomPkg = () => {
    state.activePkg = null;
    document.getElementById("cfg-mode-badge").textContent = "Custom Package Builder";
    document.getElementById("sum-pkg-line").textContent = "Custom Package";
    window.__recalcAll();
    document.getElementById("configurator").scrollIntoView({ behavior: "smooth" });
  };

  function getMergedCategories() {
    const map = { ...DEFAULT_CATALOG };
    state.eventTypes.filter((e) => e.active !== false).forEach((e) => {
      const cat = e.category || "Celebration";
      map[cat] = map[cat] || [];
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
    const guests = Math.max(10, Number(document.getElementById("cfg-guests").value || 150));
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
      res.assets.forEach((a) => (m[a.assetId] = Number(a.freeOnDate || 0)));
      state.availabilityMap = m;
      renderYardRows();
    }
  };

  function renderYardRows() {
    document.getElementById("cfg-yard-rows").innerHTML = state.yardItems
      .map((it, i) => {
        const free = state.availabilityMap[it.assetId];
        const line = calcUnitPrice(it.rentalRate, it.qty, it.pricingUnit);
        return `<div class="flex flex-wrap items-center justify-between gap-2 border border-stone-200 rounded-xl px-3.5 py-2.5 text-xs">
          <div><div class="font-bold">${esc(it.name)}</div><div class="text-[11px] text-stone-500">${money(it.rentalRate)} / ${esc(it.pricingUnit)}${free !== undefined ? ` • ${free} free` : ""}</div></div>
          <div class="flex items-center gap-2"><input type="number" min="0" value="${it.qty}" onchange="window.__setYardQty(${i},this.value)" class="w-20 px-2 py-1 rounded border text-right font-bold" /><span class="w-24 text-right font-bold">${money(line)}</span></div>
        </div>`;
      })
      .join("");
  }
  window.__setYardQty = (i, v) => { state.yardItems[i].qty = Math.max(0, Number(v || 0)); renderYardRows(); window.__renderSummary(); };

  window.__renderSound = () => {
    const on = document.getElementById("cfg-sound-enabled").checked;
    const el = document.getElementById("cfg-sound-rows");
    if (!on) { el.innerHTML = `<p class="text-xs text-stone-400">Sound &amp; lighting disabled.</p>`; return window.__renderSummary(); }
    el.innerHTML = state.soundItems.map((it, i) => `<div class="flex items-center justify-between gap-2 border border-stone-200 rounded-xl px-3.5 py-2.5 text-xs"><div><div class="font-bold">${esc(it.name)}</div><div class="text-[11px] text-stone-500">${money(it.rentalRate)} / unit</div></div><div class="flex items-center gap-2"><input type="number" min="0" value="${it.qty}" onchange="window.__setSoundQty(${i},this.value)" class="w-20 px-2 py-1 rounded border text-right font-bold" /><span class="w-24 text-right font-bold">${money(it.qty * it.rentalRate)}</span></div></div>`).join("");
    window.__renderSummary();
  };
  window.__setSoundQty = (i, v) => { state.soundItems[i].qty = Math.max(0, Number(v || 0)); window.__renderSound(); };

  window.__renderCatering = () => {
    const on = document.getElementById("cfg-catering-enabled").checked;
    const subs = document.getElementById("cfg-catering-subs");
    const rows = document.getElementById("cfg-catering-rows");
    if (!on) { subs.innerHTML = ""; rows.innerHTML = `<p class="text-xs text-stone-400">Catering disabled.</p>`; return window.__renderSummary(); }
    subs.innerHTML = CATERING_OPTIONS.map((o) => `<button type="button" onclick="window.__toggleCatKey('${o.key}')" class="px-3 py-1.5 rounded-full text-xs font-semibold ${state.selectedCateringKeys.includes(o.key) ? "bg-[#121417] text-[#E5C98B]" : "bg-stone-100 border"}">${esc(o.label)}</button>`).join("");
    const guests = Math.max(10, Number(document.getElementById("cfg-guests").value || 150));
    state.cateringItems = CATERING_OPTIONS.filter((o) => state.selectedCateringKeys.includes(o.key)).map((o) => {
      const prev = state.cateringItems.find((x) => x.key === o.key);
      return { key: o.key, name: o.label, pricingUnit: "unit", rentalRate: o.perGuest, qty: prev ? prev.qty : guests };
    });
    rows.innerHTML = state.cateringItems.map((it, i) => `<div class="flex items-center justify-between gap-2 border border-stone-200 rounded-xl px-3.5 py-2.5 text-xs"><div><div class="font-bold">${esc(it.name)}</div><div class="text-[11px] text-stone-500">${money(it.rentalRate)} / guest</div></div><div class="flex items-center gap-2"><input type="number" min="0" value="${it.qty}" onchange="window.__setCatQty(${i},this.value)" class="w-20 px-2 py-1 rounded border text-right font-bold" /><span class="w-24 text-right font-bold">${money(it.qty * it.rentalRate)}</span></div></div>`).join("");
    window.__renderSummary();
  };
  window.__toggleCatKey = (k) => { state.selectedCateringKeys = state.selectedCateringKeys.includes(k) ? state.selectedCateringKeys.filter((x) => x !== k) : [...state.selectedCateringKeys, k]; window.__renderCatering(); };
  window.__setCatQty = (i, v) => { state.cateringItems[i].qty = Math.max(0, Number(v || 0)); window.__renderCatering(); };

  window.__renderSummary = () => {
    const yard = state.activePkg ? Number(state.activePkg.basePrice || 0) : state.yardItems.reduce((s, x) => s + calcUnitPrice(x.rentalRate, x.qty, x.pricingUnit), 0);
    const sound = document.getElementById("cfg-sound-enabled").checked ? state.soundItems.reduce((s, x) => s + calcUnitPrice(x.rentalRate, x.qty, x.pricingUnit), 0) : 0;
    const catering = document.getElementById("cfg-catering-enabled").checked ? state.cateringItems.reduce((s, x) => s + calcUnitPrice(x.rentalRate, x.qty, x.pricingUnit), 0) : 0;
    const subtotal = yard + sound + catering;
    const zoneFee = document.getElementById("cfg-zone").value === "outskirts" ? Number(state.settings.outskirtsZoneFee || 8500) : Number(state.settings.coreZoneFee || 0);
    const reqDisc = Math.max(0, Number(document.getElementById("cfg-discount").value || 0));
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
      const yard = state.activePkg ? Number(state.activePkg.basePrice || 0) : state.yardItems.reduce((s, x) => s + calcUnitPrice(x.rentalRate, x.qty, x.pricingUnit), 0);
      const sound = document.getElementById("cfg-sound-enabled").checked ? state.soundItems.reduce((s, x) => s + calcUnitPrice(x.rentalRate, x.qty, x.pricingUnit), 0) : 0;
      const catering = document.getElementById("cfg-catering-enabled").checked ? state.cateringItems.reduce((s, x) => s + calcUnitPrice(x.rentalRate, x.qty, x.pricingUnit), 0) : 0;
      const subtotal = yard + sound + catering;
      const zoneFee = document.getElementById("cfg-zone").value === "outskirts" ? Number(state.settings.outskirtsZoneFee || 8500) : Number(state.settings.coreZoneFee || 0);
      const requestedDiscount = Math.max(0, Number(document.getElementById("cfg-discount").value || 0));
      const eventName = document.getElementById("cfg-custom-name").value.trim() || document.getElementById("cfg-event").value;

      const booking = {
        createdAt: new Date().toISOString(),
        eventDate: document.getElementById("event-date").value || "",
        eventCategory: state.selectedCategory,
        eventName,
        packageTitle: state.activePkg ? state.activePkg.title : "Custom Package",
        guests: Number(document.getElementById("cfg-guests").value || 150),
        status: "Pending Review",
        approvalStatus: requestedDiscount > 0 ? "Negotiation Pending" : "Auto-Quoted",
        client: { name: String(fd.get("name")).trim(), phone: String(fd.get("phone")).trim(), venue: String(fd.get("venue")).trim(), userId: state.user?.id || "guest" },
        yardItems: state.yardItems.filter((x) => x.qty > 0),
        soundItems: document.getElementById("cfg-sound-enabled").checked ? state.soundItems.filter((x) => x.qty > 0) : [],
        cateringItems: document.getElementById("cfg-catering-enabled").checked ? state.cateringItems.filter((x) => x.qty > 0) : [],
        subtotal,
        requestedDiscount,
        negotiationNote: String(document.getElementById("cfg-neg-note").value || "").trim(),
        zoneFee,
        finalTotal: Math.max(0, subtotal - requestedDiscount + zoneFee),
      };
      const res = await api().createBooking(booking);
      if (res && res.ok) {
        state.bookings.unshift({ id: res.id, ...booking });
        e.target.reset();
        alert(`Sent for manager approval (${res.id}).`);
      } else alert(res?.error || "Could not submit brief.");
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
      e.preventDefault();
      const fd = new FormData(e.target);
      const res = await api().login(String(fd.get("email")).trim(), String(fd.get("password")));
      if (!res?.ok) return alert(res?.error || "Login failed.");
      state.user = res.user;
      applyPortal(res.portal);
      saveSession();
      applyBrand();
      renderPackages();
      renderYardRef();
      renderAuth();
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
    const tabs = [
      { id: "packages", label: "Packages" },
      { id: "bookings", label: "Negotiations" },
      { id: "events", label: "Event Catalog" },
      { id: "yard", label: "Asset Yard" },
    ];
    if (isSuperUser()) tabs.push({ id: "users", label: "Users" });
    document.getElementById("admin-tabs").innerHTML = tabs.map((t) => `<button type="button" onclick="window.__admTab('${t.id}')" class="px-3.5 py-2.5 rounded-xl text-xs font-bold text-left ${state.adminTab === t.id ? "bg-[#121417] text-[#E5C98B]" : "text-stone-700 hover:bg-stone-200"}">${t.label}</button>`).join("");
  }
  window.__admTab = (t) => { state.adminTab = t; renderAdminTabs(); renderAdminBody(); };

  function renderAdminBody() {
    const el = document.getElementById("admin-content");
    if (state.adminTab === "packages") return renderAdminPackages(el);
    if (state.adminTab === "bookings") return renderAdminBookings(el);
    if (state.adminTab === "events") return renderAdminEvents(el);
    if (state.adminTab === "yard") return renderAdminYard(el);
    if (state.adminTab === "users" && isSuperUser()) return renderAdminUsers(el);
  }

  function renderAdminPackages(el) {
    el.innerHTML = `
      <form id="adm-pkg-form" class="grid grid-cols-1 sm:grid-cols-5 gap-2 mb-5">
        <input name="title" required placeholder="e.g. Birthday PKG 3" class="px-3 py-2 rounded-xl border text-xs" />
        <input name="eventType" value="Birthday" placeholder="Event type" class="px-3 py-2 rounded-xl border text-xs" />
        <input name="guestTier" value="200 Guests" placeholder="Guest tier" class="px-3 py-2 rounded-xl border text-xs" />
        <input name="basePrice" type="number" required placeholder="Price (PKR)" class="px-3 py-2 rounded-xl border text-xs" />
        <button type="submit" class="px-4 py-2 rounded-xl bg-[#121417] text-[#E5C98B] text-xs font-bold">Save PKG</button>
      </form>
      <div class="space-y-2">${state.packages.map((p) => `<div class="border rounded-xl p-3 flex justify-between items-center text-xs"><div><b>${esc(p.title)}</b> • ${esc(p.eventType)} • ${esc(p.guestTier)} • ${money(p.basePrice)}</div><button type="button" onclick="window.__delPkg('${esc(p.id)}')" class="text-rose-700 font-bold">Delete</button></div>`).join("")}</div>
    `;
    document.getElementById("adm-pkg-form").addEventListener("submit", async (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      const pkg = { title: String(fd.get("title")).trim(), category: "Celebration", eventType: String(fd.get("eventType")).trim(), guestTier: String(fd.get("guestTier")).trim(), basePrice: Number(fd.get("basePrice") || 0), active: true };
      const res = await api().upsertPackage(pkg);
      if (res?.ok) { pkg.id = res.id; state.packages.unshift(pkg); renderPackages(); renderAdminBody(); }
    });
  }
  window.__delPkg = async (id) => { const res = await api().deletePackage(id); if (res?.ok) { state.packages = state.packages.filter((x) => x.id !== id); renderPackages(); renderAdminBody(); } };

  function renderAdminBookings(el) {
    if (!state.bookings.length) return (el.innerHTML = `<p class="text-sm text-stone-500">No bookings yet.</p>`);
    el.innerHTML = state.bookings.map((b) => `<div class="border rounded-xl p-4 mb-3 text-xs space-y-2"><div class="flex justify-between"><b>${esc(b.id)} — ${esc(b.packageTitle || b.eventName)}</b><span class="font-bold text-amber-800">${esc(b.approvalStatus)}</span></div><div>Subtotal: <b>${money(b.subtotal)}</b> • Ask: <b>-${money(b.requestedDiscount)}</b> • Final: <b>${money(b.finalTotal)}</b></div><div class="flex gap-2"><input id="disc-${esc(b.id)}" type="number" value="${Number(b.approvedDiscount || b.requestedDiscount || 0)}" class="w-28 px-2 py-1 border rounded" /><input id="mnote-${esc(b.id)}" value="${esc(b.managerNote || "")}" class="flex-1 px-2 py-1 border rounded" placeholder="Manager note" /><button type="button" onclick="window.__approveNeg('${esc(b.id)}','Approved','Confirmed')" class="px-3 py-1 rounded bg-[#121417] text-[#E5C98B] font-bold">Approve</button></div></div>`).join("");
  }
  window.__approveNeg = async (id, approvalStatus, status) => {
    const approvedDiscount = Number(document.getElementById(`disc-${id}`).value || 0);
    const managerNote = document.getElementById(`mnote-${id}`).value || "";
    const res = await api().reviewBookingNegotiation({ id, approvedDiscount, managerNote, approvalStatus, status });
    if (res?.ok) { const b = state.bookings.find((x) => x.id === id); if (b) { b.approvedDiscount = res.approvedDiscount; b.managerNote = managerNote; b.approvalStatus = approvalStatus; b.status = status; b.finalTotal = res.finalTotal; } renderAdminBody(); }
  };

  function renderAdminEvents(el) {
    el.innerHTML = `<form id="adm-ev-form" class="flex gap-2 mb-4"><select name="category" class="px-3 py-2 border rounded-xl text-xs">${Object.keys(DEFAULT_CATALOG).map((c) => `<option value="${c}">${c}</option>`).join("")}</select><input name="name" required placeholder="Event type" class="flex-1 px-3 py-2 border rounded-xl text-xs" /><button class="px-4 py-2 rounded-xl bg-[#121417] text-[#E5C98B] text-xs font-bold">Add</button></form><div class="space-y-2">${state.eventTypes.map((e) => `<div class="border rounded-xl p-3 text-xs flex justify-between"><span><b>${esc(e.category)}</b> — ${esc(e.name)}</span><button type="button" onclick="window.__delEv('${esc(e.id)}')" class="text-rose-700 font-bold">Del</button></div>`).join("")}</div>`;
    document.getElementById("adm-ev-form").addEventListener("submit", async (e) => {
      e.preventDefault(); const fd = new FormData(e.target);
      const et = { category: String(fd.get("category")), name: String(fd.get("name")).trim(), active: true };
      const res = await api().upsertEventType(et);
      if (res?.ok) { state.eventTypes.unshift({ id: res.id, ...et }); initCategories(); renderAdminBody(); }
    });
  }
  window.__delEv = async (id) => { const res = await api().deleteEventType(id); if (res?.ok) { state.eventTypes = state.eventTypes.filter((x) => x.id !== id); initCategories(); renderAdminBody(); } };

  function renderAdminYard(el) {
    el.innerHTML = `<form id="adm-asset-form" class="grid grid-cols-1 sm:grid-cols-5 gap-2 mb-4"><input name="name" required placeholder="Asset name" class="px-3 py-2 border rounded-xl text-xs" /><select name="pricingUnit" class="px-3 py-2 border rounded-xl text-xs"><option value="unit">unit</option><option value="dozen">dozen</option><option value="hundred">hundred</option></select><input name="rentalRate" type="number" required placeholder="Rate" class="px-3 py-2 border rounded-xl text-xs" /><input name="totalQty" type="number" required placeholder="Qty" class="px-3 py-2 border rounded-xl text-xs" /><button class="px-4 py-2 rounded-xl bg-[#121417] text-[#E5C98B] text-xs font-bold">Add</button></form><div class="space-y-2">${state.assets.map((a) => `<div class="border rounded-xl p-3 text-xs flex justify-between"><b>${esc(a.name)}</b><span>${money(a.rentalRate)} / ${esc(a.pricingUnit || "unit")} • Qty: ${a.totalQty}</span></div>`).join("")}</div>`;
    document.getElementById("adm-asset-form").addEventListener("submit", async (e) => {
      e.preventDefault(); const fd = new FormData(e.target);
      const asset = { name: String(fd.get("name")).trim(), category: "Custom", pricingUnit: String(fd.get("pricingUnit")), rentalRate: Number(fd.get("rentalRate") || 0), totalQty: Number(fd.get("totalQty") || 0), damagedQty: 0, condition: "Ready", yardZone: "Bay A" };
      const res = await api().upsertAsset(asset);
      if (res?.ok) { asset.assetId = res.assetId; state.assets.unshift(asset); renderYardRef(); window.__recalcAll(); renderAdminBody(); }
    });
  }

  function renderAdminUsers(el) {
    el.innerHTML = state.users.map((u) => `<div class="border rounded-xl p-3 mb-2 text-xs flex justify-between"><span><b>${esc(u.name || u.email)}</b> (${esc(u.role)})</span><button type="button" onclick="window.__toggleUser('${esc(u.id)}')" class="px-3 py-1 border rounded">${u.active === false ? "Enable" : "Disable"}</button></div>`).join("");
  }
  window.__toggleUser = async (id) => { const res = await api().toggleUserActive(id); if (res?.ok) { const u = state.users.find((x) => x.id === id); if (u) u.active = res.active; renderAdminBody(); } };

  document.addEventListener("DOMContentLoaded", init);
})();
