/**
 * Halvi Events & Gatherings — Event Configurator & Negotiation OS (app.js)
 */
(function () {
  const cfg = () => window.HALVI_CONFIG || {};
  const api = () => window.HALVI_API;

  const DEFAULT_CATALOG = {
    Celebration: [
      "Birthday",
      "Engagement",
      "Mehndi / Mayun",
      "Baraat",
      "Walima",
      "Aqeeqa",
      "Hajj Return Celebration",
      "Melad",
      "New Home",
      "Friendly Get-Together",
      "Qawwali",
      "Custom",
    ],
    Office: ["Meeting", "Inauguration", "New Launch", "Promotion", "Farewell", "Custom"],
    Tragedy: ["Funeral", "Chehlum / Barsi", "Majlis", "Niyaz / Langar", "Custom"],
    "Seasonal & Cultural": [
      "Eid",
      "Jashn",
      "Christmas",
      "Ghazal Night",
      "Music Concert",
      "Sports Competition / Match",
      "Custom",
    ],
  };

  const CATERING_OPTIONS = [
    { key: "desi", label: "Desi", perGuest: 1450, unitLabel: "per guest" },
    { key: "bbq", label: "BBQ", perGuest: 1850, unitLabel: "per guest" },
    { key: "seafood", label: "Sea Food", perGuest: 2400, unitLabel: "per guest" },
    { key: "sweets", label: "Sweets", perGuest: 420, unitLabel: "per guest" },
    { key: "beverages", label: "Drinks & Beverages", perGuest: 360, unitLabel: "per guest" },
  ];

  const state = {
    eventTypes: [],
    assets: [],
    bookings: [],
    reviews: [],
    users: [],
    settings: {
      brandName: cfg().brandName || "Halvi Events & Gatherings",
      areasCovered: (cfg().areasCovered || []).join(", "),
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
    adminTab: "bookings",
  };

  function money(n) {
    return `Rs. ${Number(n || 0).toLocaleString()}`;
  }

  function esc(s) {
    return String(s ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function calcUnitPrice(rate, qty, unit) {
    const q = Number(qty || 0);
    const r = Number(rate || 0);
    if (unit === "dozen") return (q / 12) * r;
    if (unit === "hundred") return (q / 100) * r;
    return q * r;
  }

  function isStaff() {
    return state.user && (state.user.role === "admin" || state.user.role === "superuser");
  }
  function isSuperUser() {
    return state.user && state.user.role === "superuser";
  }

  function saveSession() {
    try {
      sessionStorage.setItem(cfg().sessionStorageKey || "halvi_events_os_session_v2", JSON.stringify({ user: state.user }));
    } catch (_) {}
  }

  function loadSession() {
    try {
      const raw = sessionStorage.getItem(cfg().sessionStorageKey || "halvi_events_os_session_v2");
      if (raw) state.user = JSON.parse(raw).user || null;
    } catch (_) {}
  }

  function seedYardDefaults() {
    if (state.assets.length) return;
    state.assets = [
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
  }

  function buildAutoYard(guests, category, eventName) {
    const g = Math.max(10, Number(guests || 100));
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

    state.yardItems = state.assets.map((a) => {
      const ratio = ratios[a.assetId] ?? 0.1;
      const qty = Math.max(1, Math.round(g * ratio));
      return {
        assetId: a.assetId,
        name: a.name,
        pricingUnit: a.pricingUnit || "unit",
        rentalRate: Number(a.rentalRate || 0),
        qty,
      };
    });
  }

  function buildAutoSound(guests, category) {
    const g = Math.max(10, Number(guests || 100));
    const isTragedy = category === "Tragedy";
    state.soundItems = [
      { id: "SND-PA", name: isTragedy ? "Speech PA & Mic Array" : "Line-Array Sound System", pricingUnit: "unit", rentalRate: isTragedy ? 12000 : 28000, qty: Math.max(1, Math.ceil(g / 250)) },
      { id: "SND-LGT", name: isTragedy ? "White Flood & Perimeter Lights" : "Stage Wash, Uplights & Festoon", pricingUnit: "unit", rentalRate: isTragedy ? 9000 : 24000, qty: Math.max(1, Math.ceil(g / 200)) },
    ];
  }

  function buildAutoCatering(guests) {
    const g = Math.max(10, Number(guests || 100));
    state.cateringItems = CATERING_OPTIONS.filter((o) => state.selectedCateringKeys.includes(o.key)).map((o) => ({
      key: o.key,
      name: o.label,
      pricingUnit: "unit",
      rentalRate: o.perGuest,
      qty: g,
    }));
  }

  async function init() {
    loadSession();
    const dateEl = document.getElementById("event-date");
    if (dateEl) dateEl.min = new Date().toISOString().slice(0, 10);

    seedYardDefaults();
    initCategories();
    window.__recalcAll();
    renderYardRef();
    renderReviews();
    bindForms();

    const res = await api().getPortal(Boolean(isStaff()));
    if (res && res.ok) {
      if (Array.isArray(res.assets) && res.assets.length) state.assets = res.assets;
      if (Array.isArray(res.eventTypes)) state.eventTypes = res.eventTypes;
      if (Array.isArray(res.bookings)) state.bookings = res.bookings;
      if (Array.isArray(res.reviews)) state.reviews = res.reviews;
      if (Array.isArray(res.users)) state.users = res.users;
      if (res.settings) state.settings = { ...state.settings, ...res.settings };
      initCategories();
      window.__recalcAll();
      renderYardRef();
      renderReviews();
    }
    applyBrand();
  }

  function applyBrand() {
    document.getElementById("brand-name").textContent = state.settings.brandName || "Halvi Events & Gatherings";
    const wa = String(state.settings.whatsapp || "+923000000000").replace(/[^\d]/g, "");
    document.getElementById("whatsapp-fab").href = `https://wa.me/${wa}`;
    document.getElementById("admin-btn").classList.toggle("hidden", !isStaff());
    document.getElementById("auth-btn").textContent = state.user ? state.user.name || "Client Portal" : "Client Login";
  }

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
    const cats = Object.keys(map);
    catSel.innerHTML = cats.map((c) => `<option value="${esc(c)}">${esc(c)}</option>`).join("");
    catSel.value = state.selectedCategory;
    window.__onCategoryChange();
  }

  window.__onCategoryChange = () => {
    const map = getMergedCategories();
    state.selectedCategory = document.getElementById("cfg-category").value;
    const evSel = document.getElementById("cfg-event");
    const list = map[state.selectedCategory] || ["Custom"];
    evSel.innerHTML = list.map((n) => `<option value="${esc(n)}">${esc(n)}</option>`).join("");

    const catEl = document.getElementById("cfg-catering-enabled");
    if (state.selectedCategory === "Tragedy") {
      state.selectedCateringKeys = ["desi", "beverages"];
      catEl.checked = true;
    }
    window.__recalcAll();
  };

  window.__recalcAll = () => {
    const guests = Number(document.getElementById("cfg-guests").value || 100);
    const evName = document.getElementById("cfg-event").value;
    buildAutoYard(guests, state.selectedCategory, evName);
    buildAutoSound(guests, state.selectedCategory);
    buildAutoCatering(guests);
    renderYardRows();
    window.__renderSound();
    window.__renderCatering();
    window.__renderSummary();
  };

  window.__resetYardToAuto = () => window.__recalcAll();

  window.__onDateChange = async () => {
    const dateVal = document.getElementById("event-date").value;
    const status = document.getElementById("avail-status");
    if (!dateVal) {
      state.availabilityMap = {};
      status.textContent = "Any Date";
      return;
    }
    const res = await api().getAvailability(dateVal);
    if (res && res.ok && Array.isArray(res.assets)) {
      const m = {};
      res.assets.forEach((a) => (m[a.assetId] = Number(a.freeOnDate || 0)));
      state.availabilityMap = m;
      status.textContent = `Checked: ${dateVal}`;
    }
  };

  function renderYardRows() {
    const el = document.getElementById("cfg-yard-rows");
    el.innerHTML = state.yardItems
      .map((it, i) => {
        const free = state.availabilityMap[it.assetId];
        const line = calcUnitPrice(it.rentalRate, it.qty, it.pricingUnit);
        return `
          <div class="flex flex-wrap items-center justify-between gap-2 border border-stone-200 rounded-xl px-3.5 py-2.5 text-xs">
            <div class="min-w-[180px]">
              <div class="font-bold text-[#121417]">${esc(it.name)}</div>
              <div class="text-[11px] text-stone-500">${money(it.rentalRate)} / ${esc(it.pricingUnit)}${free !== undefined ? ` • ${free} free on date` : ""}</div>
            </div>
            <div class="flex items-center gap-2">
              <input type="number" min="0" value="${it.qty}" onchange="window.__setYardQty(${i},this.value)" class="w-20 px-2 py-1 rounded border border-stone-300 text-right font-bold" />
              <span class="w-24 text-right font-bold text-[#121417]">${money(line)}</span>
            </div>
          </div>
        `;
      })
      .join("");
  }

  window.__setYardQty = (i, v) => {
    state.yardItems[i].qty = Math.max(0, Number(v || 0));
    renderYardRows();
    window.__renderSummary();
  };

  window.__renderSound = () => {
    const on = document.getElementById("cfg-sound-enabled").checked;
    const el = document.getElementById("cfg-sound-rows");
    if (!on) {
      el.innerHTML = `<p class="text-xs text-stone-400">Sound &amp; lighting disabled.</p>`;
      return window.__renderSummary();
    }
    el.innerHTML = state.soundItems
      .map(
        (it, i) => `
          <div class="flex items-center justify-between gap-2 border border-stone-200 rounded-xl px-3.5 py-2.5 text-xs">
            <div><div class="font-bold">${esc(it.name)}</div><div class="text-[11px] text-stone-500">${money(it.rentalRate)} / unit</div></div>
            <div class="flex items-center gap-2">
              <input type="number" min="0" value="${it.qty}" onchange="window.__setSoundQty(${i},this.value)" class="w-20 px-2 py-1 rounded border border-stone-300 text-right font-bold" />
              <span class="w-24 text-right font-bold">${money(it.qty * it.rentalRate)}</span>
            </div>
          </div>
        `
      )
      .join("");
    window.__renderSummary();
  };

  window.__setSoundQty = (i, v) => {
    state.soundItems[i].qty = Math.max(0, Number(v || 0));
    window.__renderSound();
  };

  window.__renderCatering = () => {
    const on = document.getElementById("cfg-catering-enabled").checked;
    const subs = document.getElementById("cfg-catering-subs");
    const rows = document.getElementById("cfg-catering-rows");
    if (!on) {
      subs.innerHTML = "";
      rows.innerHTML = `<p class="text-xs text-stone-400">Catering disabled.</p>`;
      return window.__renderSummary();
    }
    subs.innerHTML = CATERING_OPTIONS.map((o) => {
      const active = state.selectedCateringKeys.includes(o.key);
      return `<button type="button" onclick="window.__toggleCatKey('${o.key}')" class="px-3 py-1.5 rounded-full text-xs font-semibold ${
        active ? "bg-[#121417] text-[#E5C98B]" : "bg-stone-100 text-stone-700 border border-stone-300"
      }">${esc(o.label)}</button>`;
    }).join("");

    const guests = Number(document.getElementById("cfg-guests").value || 100);
    state.cateringItems = CATERING_OPTIONS.filter((o) => state.selectedCateringKeys.includes(o.key)).map((o) => {
      const existing = state.cateringItems.find((x) => x.key === o.key);
      return { key: o.key, name: o.label, pricingUnit: "unit", rentalRate: o.perGuest, qty: existing ? existing.qty : guests };
    });

    rows.innerHTML = state.cateringItems
      .map(
        (it, i) => `
          <div class="flex items-center justify-between gap-2 border border-stone-200 rounded-xl px-3.5 py-2.5 text-xs">
            <div><div class="font-bold">${esc(it.name)}</div><div class="text-[11px] text-stone-500">${money(it.rentalRate)} / guest</div></div>
            <div class="flex items-center gap-2">
              <input type="number" min="0" value="${it.qty}" onchange="window.__setCatQty(${i},this.value)" class="w-20 px-2 py-1 rounded border border-stone-300 text-right font-bold" />
              <span class="w-24 text-right font-bold">${money(it.qty * it.rentalRate)}</span>
            </div>
          </div>
        `
      )
      .join("");
    window.__renderSummary();
  };

  window.__toggleCatKey = (k) => {
    if (state.selectedCateringKeys.includes(k)) state.selectedCateringKeys = state.selectedCateringKeys.filter((x) => x !== k);
    else state.selectedCateringKeys.push(k);
    window.__renderCatering();
  };
  window.__setCatQty = (i, v) => {
    state.cateringItems[i].qty = Math.max(0, Number(v || 0));
    window.__renderCatering();
  };

  window.__renderSummary = () => {
    const yard = state.yardItems.reduce((s, x) => s + calcUnitPrice(x.rentalRate, x.qty, x.pricingUnit), 0);
    const sound = document.getElementById("cfg-sound-enabled").checked
      ? state.soundItems.reduce((s, x) => s + calcUnitPrice(x.rentalRate, x.qty, x.pricingUnit), 0)
      : 0;
    const catering = document.getElementById("cfg-catering-enabled").checked
      ? state.cateringItems.reduce((s, x) => s + calcUnitPrice(x.rentalRate, x.qty, x.pricingUnit), 0)
      : 0;
    const subtotal = yard + sound + catering;
    const zone = document.getElementById("cfg-zone").value;
    const zoneFee = zone === "outskirts" ? Number(state.settings.outskirtsZoneFee || 8500) : Number(state.settings.coreZoneFee || 0);
    const reqDisc = Math.max(0, Number(document.getElementById("cfg-discount").value || 0));
    const proposed = Math.max(0, subtotal - reqDisc + zoneFee);

    document.getElementById("sum-yard").textContent = money(yard);
    document.getElementById("sum-sound").textContent = money(sound);
    document.getElementById("sum-catering").textContent = money(catering);
    document.getElementById("sum-subtotal").textContent = money(subtotal);
    document.getElementById("sum-proposed").textContent = money(proposed);
  };

  function renderYardRef() {
    document.getElementById("yard-ref-grid").innerHTML = state.assets
      .map(
        (a) => `<div class="border border-stone-200 rounded-xl p-3 text-xs">
          <div class="font-bold text-[#121417]">${esc(a.name)}</div>
          <div class="text-stone-500 mt-0.5">${money(a.rentalRate)} / ${esc(a.pricingUnit || "unit")} • ${esc(a.category)}</div>
        </div>`
      )
      .join("");
  }

  function renderReviews() {
    const grid = document.getElementById("reviews-grid");
    if (!state.reviews.length) {
      grid.innerHTML = `<p class="text-xs text-stone-500">No reviews yet.</p>`;
      return;
    }
    grid.innerHTML = state.reviews
      .slice(0, 6)
      .map(
        (r) => `<div class="bg-[#F7F4EE] border border-stone-200 rounded-xl p-3.5 text-xs">
          <div class="font-bold">${esc(r.clientName)} <span class="text-[#8C6A23]">• ${esc(r.eventType)}</span></div>
          <p class="text-stone-600 mt-1">"${esc(r.quote)}"</p>
        </div>`
      )
      .join("");
  }

  function bindForms() {
    document.getElementById("submit-brief-form").addEventListener("submit", async (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      const yard = state.yardItems.reduce((s, x) => s + calcUnitPrice(x.rentalRate, x.qty, x.pricingUnit), 0);
      const sound = document.getElementById("cfg-sound-enabled").checked
        ? state.soundItems.reduce((s, x) => s + calcUnitPrice(x.rentalRate, x.qty, x.pricingUnit), 0)
        : 0;
      const catering = document.getElementById("cfg-catering-enabled").checked
        ? state.cateringItems.reduce((s, x) => s + calcUnitPrice(x.rentalRate, x.qty, x.pricingUnit), 0)
        : 0;
      const subtotal = yard + sound + catering;
      const zone = document.getElementById("cfg-zone").value;
      const zoneFee = zone === "outskirts" ? Number(state.settings.outskirtsZoneFee || 8500) : Number(state.settings.coreZoneFee || 0);
      const requestedDiscount = Math.max(0, Number(document.getElementById("cfg-discount").value || 0));
      const customName = document.getElementById("cfg-custom-name").value.trim();
      const eventName = customName || document.getElementById("cfg-event").value;

      const booking = {
        createdAt: new Date().toISOString(),
        eventDate: document.getElementById("event-date").value || "",
        eventCategory: state.selectedCategory,
        eventName,
        guests: Number(document.getElementById("cfg-guests").value || 100),
        status: "Pending Review",
        approvalStatus: requestedDiscount > 0 ? "Negotiation Pending" : "Auto-Quoted",
        client: {
          name: String(fd.get("name") || "").trim(),
          phone: String(fd.get("phone") || "").trim(),
          venue: String(fd.get("venue") || "").trim(),
          zone,
          userId: state.user?.id || "guest",
        },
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
        alert(`Brief submitted (${res.id}). Status: ${booking.approvalStatus}`);
      } else {
        alert(res?.error || "Could not submit brief.");
      }
    });

    document.getElementById("review-form").addEventListener("submit", async (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      const rev = {
        clientName: String(fd.get("clientName") || "").trim(),
        eventType: String(fd.get("eventType") || "Event").trim(),
        rating: Number(fd.get("rating") || 5),
        quote: String(fd.get("quote") || "").trim(),
      };
      const res = await api().addReview(rev);
      if (res && res.ok) {
        state.reviews.unshift({ id: res.id, ...rev });
        e.target.reset();
        renderReviews();
      }
    });
  }

  // Auth
  window.openAuthModal = () => {
    const m = document.getElementById("auth-modal");
    m.classList.remove("hidden");
    m.classList.add("flex");
    renderAuth();
  };
  window.closeAuthModal = () => {
    const m = document.getElementById("auth-modal");
    m.classList.add("hidden");
    m.classList.remove("flex");
  };

  function renderAuth() {
    const body = document.getElementById("auth-body");
    if (state.user) {
      body.innerHTML = `
        <div class="space-y-3">
          <div class="bg-white border rounded-xl p-4 text-xs">
            <div class="font-bold text-sm">${esc(state.user.name || state.user.email)}</div>
            <div class="text-stone-500">Role: ${esc(state.user.role)}</div>
          </div>
          <div class="flex gap-2">
            ${isStaff() ? `<button type="button" onclick="closeAuthModal();openAdminModal();" class="flex-1 py-2.5 rounded-xl bg-[#121417] text-[#E5C98B] text-xs font-bold">Operations Console</button>` : ""}
            <button type="button" onclick="window.__signOut()" class="flex-1 py-2.5 rounded-xl border border-rose-300 text-rose-700 text-xs font-bold">Sign Out</button>
          </div>
        </div>
      `;
      return;
    }
    body.innerHTML = `
      <form id="portal-login" class="space-y-3">
        <input name="email" type="email" required placeholder="Email" class="w-full px-3.5 py-2.5 rounded-xl border bg-white text-sm" />
        <input name="password" type="password" required placeholder="Password" class="w-full px-3.5 py-2.5 rounded-xl border bg-white text-sm" />
        <button type="submit" class="w-full py-2.5 rounded-xl bg-[#121417] text-[#E5C98B] text-xs font-bold">Sign In</button>
      </form>
      <hr class="my-4" />
      <form id="portal-register" class="space-y-2.5">
        <div class="text-xs font-bold">Register Client</div>
        <input name="name" required placeholder="Name" class="w-full px-3 py-2 rounded-xl border bg-white text-xs" />
        <input name="email" type="email" required placeholder="Email" class="w-full px-3 py-2 rounded-xl border bg-white text-xs" />
        <input name="phone" placeholder="Phone" class="w-full px-3 py-2 rounded-xl border bg-white text-xs" />
        <input name="password" type="password" required placeholder="Password" class="w-full px-3 py-2 rounded-xl border bg-white text-xs" />
        <button type="submit" class="w-full py-2.5 rounded-xl bg-[#C8A252] text-[#121417] text-xs font-bold">Create Account</button>
      </form>
    `;
    document.getElementById("portal-login").addEventListener("submit", async (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      const res = await api().login(String(fd.get("email") || "").trim(), String(fd.get("password") || ""));
      if (!res?.ok) return alert(res?.error || "Login failed.");
      state.user = res.user;
      if (res.portal) {
        state.assets = res.portal.assets || state.assets;
        state.eventTypes = res.portal.eventTypes || state.eventTypes;
        state.bookings = res.portal.bookings || state.bookings;
        state.users = res.portal.users || state.users;
      }
      saveSession();
      applyBrand();
      renderAuth();
    });
    document.getElementById("portal-register").addEventListener("submit", async (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      const res = await api().register({
        name: String(fd.get("name") || ""),
        email: String(fd.get("email") || ""),
        phone: String(fd.get("phone") || ""),
        password: String(fd.get("password") || ""),
      });
      if (!res?.ok) return alert(res?.error || "Registration failed.");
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

  // Operations Console
  window.openAdminModal = () => {
    if (!isStaff()) return openAuthModal();
    const m = document.getElementById("admin-modal");
    document.getElementById("admin-role-badge").textContent = state.user.role.toUpperCase();
    m.classList.remove("hidden");
    m.classList.add("flex");
    renderAdminTabs();
    renderAdminBody();
  };
  window.closeAdminModal = () => {
    const m = document.getElementById("admin-modal");
    m.classList.add("hidden");
    m.classList.remove("flex");
  };

  function renderAdminTabs() {
    const tabs = [
      { id: "bookings", label: "Negotiations & Bookings" },
      { id: "events", label: "Event Catalog" },
      { id: "yard", label: "Asset Yard & Units" },
      { id: "settings", label: "Zones & Brand" },
    ];
    if (isSuperUser()) {
      tabs.push({ id: "users", label: "Users" });
      tabs.push({ id: "snapshots", label: "Snapshots" });
    }
    document.getElementById("admin-tabs").innerHTML = tabs
      .map((t) => `<button type="button" onclick="window.__admTab('${t.id}')" class="px-3.5 py-2.5 rounded-xl text-xs font-bold text-left whitespace-nowrap ${state.adminTab === t.id ? "bg-[#121417] text-[#E5C98B]" : "text-stone-700 hover:bg-stone-200"}">${t.label}</button>`)
      .join("");
  }
  window.__admTab = (t) => {
    state.adminTab = t;
    renderAdminTabs();
    renderAdminBody();
  };

  function renderAdminBody() {
    const el = document.getElementById("admin-content");
    if (state.adminTab === "bookings") return renderAdminBookings(el);
    if (state.adminTab === "events") return renderAdminEvents(el);
    if (state.adminTab === "yard") return renderAdminYard(el);
    if (state.adminTab === "settings") return renderAdminSettings(el);
    if (state.adminTab === "users" && isSuperUser()) return renderAdminUsers(el);
    if (state.adminTab === "snapshots" && isSuperUser()) return renderAdminSnapshots(el);
  }

  function renderAdminBookings(el) {
    if (!state.bookings.length) return (el.innerHTML = `<p class="text-sm text-stone-500">No bookings yet.</p>`);
    el.innerHTML = state.bookings
      .map(
        (b) => `
          <div class="border border-stone-200 rounded-xl p-4 mb-3 text-xs space-y-2.5">
            <div class="flex flex-wrap justify-between gap-2">
              <div>
                <span class="font-bold text-sm">${esc(b.id)}</span> • ${esc(b.eventCategory || "")} / ${esc(b.eventName || "")} (${Number(b.guests || 0)} guests)
                <div class="text-stone-500">Client: ${esc(b.client?.name || "")} (${esc(b.client?.phone || "")}) • Date: ${esc(b.eventDate || "-")}</div>
              </div>
              <span class="px-2.5 py-1 rounded-full bg-amber-100 text-amber-900 font-bold">${esc(b.approvalStatus || "Auto-Quoted")}</span>
            </div>
            <div class="grid grid-cols-2 sm:grid-cols-4 gap-2 bg-stone-50 p-2.5 rounded-lg">
              <div>Subtotal: <b>${money(b.subtotal)}</b></div>
              <div>Client Ask: <b>-${money(b.requestedDiscount)}</b></div>
              <div>Zone Fee: <b>${money(b.zoneFee)}</b></div>
              <div>Final Total: <b>${money(b.finalTotal)}</b></div>
            </div>
            ${b.negotiationNote ? `<div class="text-stone-600 italic">Note: "${esc(b.negotiationNote)}"</div>` : ""}
            <div class="flex flex-wrap gap-2 items-center">
              <input id="disc-${esc(b.id)}" type="number" value="${Number(b.approvedDiscount || b.requestedDiscount || 0)}" class="w-32 px-2.5 py-1.5 rounded-lg border" placeholder="Approved discount" />
              <input id="mnote-${esc(b.id)}" value="${esc(b.managerNote || "")}" class="flex-1 min-w-[180px] px-2.5 py-1.5 rounded-lg border" placeholder="Manager note" />
              <button type="button" onclick="window.__approveNeg('${esc(b.id)}','Approved','Confirmed')" class="px-3 py-1.5 rounded-lg bg-[#121417] text-[#E5C98B] font-bold">Approve &amp; Confirm</button>
              <button type="button" onclick="window.__approveNeg('${esc(b.id)}','Countered','Pending Review')" class="px-3 py-1.5 rounded-lg border font-bold">Counter</button>
              <button type="button" onclick="window.__approveNeg('${esc(b.id)}','Rejected','Cancelled')" class="px-3 py-1.5 rounded-lg border border-rose-300 text-rose-700 font-bold">Reject</button>
            </div>
          </div>
        `
      )
      .join("");
  }

  window.__approveNeg = async (id, approvalStatus, status) => {
    const approvedDiscount = Number(document.getElementById(`disc-${id}`).value || 0);
    const managerNote = document.getElementById(`mnote-${id}`).value || "";
    const res = await api().reviewBookingNegotiation({ id, approvedDiscount, managerNote, approvalStatus, status });
    if (res?.ok) {
      const b = state.bookings.find((x) => x.id === id);
      if (b) {
        b.approvedDiscount = res.approvedDiscount;
        b.managerNote = managerNote;
        b.approvalStatus = approvalStatus;
        b.status = status;
        b.finalTotal = res.finalTotal;
      }
      renderAdminBody();
    }
  };

  function renderAdminEvents(el) {
    el.innerHTML = `
      <form id="adm-ev-form" class="flex flex-wrap gap-2 mb-5">
        <select name="category" class="px-3 py-2 rounded-xl border text-xs bg-white">
          ${Object.keys(DEFAULT_CATALOG).map((c) => `<option value="${c}">${c}</option>`).join("")}
        </select>
        <input name="name" required placeholder="New event type name" class="flex-1 min-w-[200px] px-3 py-2 rounded-xl border text-xs" />
        <button type="submit" class="px-4 py-2 rounded-xl bg-[#121417] text-[#E5C98B] text-xs font-bold">Add Event Type</button>
      </form>
      <div class="space-y-2">${state.eventTypes
        .map((e) => `<div class="border rounded-xl p-3 flex justify-between text-xs"><span><b>${esc(e.category)}</b> — ${esc(e.name)}</span><button type="button" onclick="window.__delEv('${esc(e.id)}')" class="text-rose-700 font-bold">Delete</button></div>`)
        .join("")}</div>
    `;
    document.getElementById("adm-ev-form").addEventListener("submit", async (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      const et = { category: String(fd.get("category")), name: String(fd.get("name")).trim(), active: true };
      const res = await api().upsertEventType(et);
      if (res?.ok) {
        state.eventTypes.unshift({ id: res.id, ...et });
        initCategories();
        renderAdminBody();
      }
    });
  }
  window.__delEv = async (id) => {
    const res = await api().deleteEventType(id);
    if (res?.ok) {
      state.eventTypes = state.eventTypes.filter((x) => x.id !== id);
      initCategories();
      renderAdminBody();
    }
  };

  function renderAdminYard(el) {
    el.innerHTML = `
      <form id="adm-asset-form" class="grid grid-cols-1 sm:grid-cols-5 gap-2 mb-5">
        <input name="name" required placeholder="Asset name" class="px-3 py-2 rounded-xl border text-xs" />
        <select name="pricingUnit" class="px-3 py-2 rounded-xl border text-xs bg-white">
          <option value="unit">per unit</option><option value="dozen">per dozen</option><option value="hundred">per 100</option>
        </select>
        <input name="rentalRate" type="number" required placeholder="Rate" class="px-3 py-2 rounded-xl border text-xs" />
        <input name="totalQty" type="number" required placeholder="Total qty" class="px-3 py-2 rounded-xl border text-xs" />
        <button type="submit" class="px-4 py-2 rounded-xl bg-[#121417] text-[#E5C98B] text-xs font-bold">Add Asset</button>
      </form>
      <div class="space-y-2">${state.assets
        .map((a) => `<div class="border rounded-xl p-3 flex justify-between items-center text-xs"><div><b>${esc(a.name)}</b> • ${money(a.rentalRate)}/${esc(a.pricingUnit || "unit")} • Total: ${a.totalQty}</div><div class="flex gap-1"><button type="button" onclick="window.__adjAsset('${esc(a.assetId)}','totalQty',1)" class="px-2 py-1 border rounded">+1</button><button type="button" onclick="window.__adjAsset('${esc(a.assetId)}','damagedQty',1)" class="px-2 py-1 border rounded text-rose-700">+Dmg</button></div></div>`)
        .join("")}</div>
    `;
    document.getElementById("adm-asset-form").addEventListener("submit", async (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      const asset = {
        name: String(fd.get("name")).trim(),
        category: "Custom",
        pricingUnit: String(fd.get("pricingUnit")),
        rentalRate: Number(fd.get("rentalRate") || 0),
        totalQty: Number(fd.get("totalQty") || 0),
        damagedQty: 0,
        condition: "Ready",
        yardZone: "Bay A",
      };
      const res = await api().upsertAsset(asset);
      if (res?.ok) {
        asset.assetId = res.assetId;
        state.assets.unshift(asset);
        window.__recalcAll();
        renderYardRef();
        renderAdminBody();
      }
    });
  }
  window.__adjAsset = async (assetId, field, delta) => {
    const res = await api().adjustAssetStock(assetId, field, delta);
    if (res?.ok) {
      const a = state.assets.find((x) => x.assetId === assetId);
      if (a) a[field] = Math.max(0, Number(a[field] || 0) + delta);
      renderAdminBody();
    }
  };

  function renderAdminSettings(el) {
    el.innerHTML = `
      <form id="adm-set-form" class="space-y-3 max-w-lg">
        <input name="brandName" value="${esc(state.settings.brandName)}" class="w-full px-3 py-2 rounded-xl border text-xs" />
        <input name="whatsapp" value="${esc(state.settings.whatsapp)}" class="w-full px-3 py-2 rounded-xl border text-xs" />
        <input name="outskirtsZoneFee" type="number" value="${Number(state.settings.outskirtsZoneFee || 8500)}" class="w-full px-3 py-2 rounded-xl border text-xs" />
        <button type="submit" class="px-4 py-2 rounded-xl bg-[#121417] text-[#E5C98B] text-xs font-bold">Save</button>
      </form>
    `;
    document.getElementById("adm-set-form").addEventListener("submit", async (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      const next = { brandName: String(fd.get("brandName")), whatsapp: String(fd.get("whatsapp")), outskirtsZoneFee: Number(fd.get("outskirtsZoneFee") || 8500) };
      const res = await api().saveSettings(next);
      if (res?.ok) {
        state.settings = { ...state.settings, ...next };
        applyBrand();
        window.__renderSummary();
        alert("Saved.");
      }
    });
  }

  function renderAdminUsers(el) {
    el.innerHTML = state.users
      .map((u) => `<div class="border rounded-xl p-3 mb-2 flex justify-between text-xs"><span><b>${esc(u.name || u.email)}</b> (${esc(u.role)})</span><button type="button" onclick="window.__toggleUser('${esc(u.id)}')" class="px-3 py-1 border rounded">${u.active === false ? "Enable" : "Disable"}</button></div>`)
      .join("");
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
      <div class="flex flex-wrap gap-2">
        <button type="button" onclick="window.__dlSnap()" class="px-4 py-2.5 rounded-xl bg-[#121417] text-[#E5C98B] text-xs font-bold">Export JSON</button>
        <button type="button" onclick="window.__wipeSnap()" class="px-4 py-2.5 rounded-xl border border-rose-300 text-rose-700 text-xs font-bold">Reset Store</button>
      </div>
    `;
  }
  window.__dlSnap = async () => {
    const res = await api().backupStore();
    const snap = res?.snapshot || { eventTypes: state.eventTypes, assets: state.assets, bookings: state.bookings, reviews: state.reviews };
    const blob = new Blob([JSON.stringify(snap, null, 2)], { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `halvi-events-os-${Date.now()}.json`;
    a.click();
  };
  window.__wipeSnap = async () => {
    if (!confirm("Reset store?")) return;
    const res = await api().resetStore();
    if (res?.ok) {
      state.bookings = [];
      renderAdminBody();
    }
  };

  document.addEventListener("DOMContentLoaded", init);
})();
