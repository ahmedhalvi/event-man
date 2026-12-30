// frontend/js/api.js
import { APP_CONFIG } from './config.js';

const MOCK_DB = {
  items: [
    { item_id: 'DEC-01', category: 'Event & Space Décor', item_name: 'Stage Backdrop & Arch', total_qty: 8, available_for_date: 6, unit_price: 25000 },
    { item_id: 'DEC-02', category: 'Event & Space Décor', item_name: 'Chandani Canopy Setup', total_qty: 12, available_for_date: 10, unit_price: 12000 },
    { item_id: 'DEC-03', category: 'Event & Space Décor', item_name: 'Kanaat & Tambo Wall Set', total_qty: 40, available_for_date: 35, unit_price: 2500 },
    { item_id: 'DEC-04', category: 'Event & Space Décor', item_name: 'Sofas, Chairs & Entrance Stand', total_qty: 100, available_for_date: 80, unit_price: 1500 },
    { item_id: 'FOD-01', category: 'Food & Table Décor', item_name: 'Crockery, Plates & Chamchay Set (50 pax)', total_qty: 20, available_for_date: 16, unit_price: 9500 },
    { item_id: 'ELC-01', category: 'Electric', item_name: 'LED Strips, Focus & Disco Lights Rig', total_qty: 10, available_for_date: 8, unit_price: 18000 },
    { item_id: 'ELC-02', category: 'Electric', item_name: 'Silent Generator (Backup)', total_qty: 4, available_for_date: 3, unit_price: 22000 },
    { item_id: 'SND-01', category: 'Sound', item_name: 'Speakers, Mixer, Monitor & Mics', total_qty: 6, available_for_date: 5, unit_price: 20000 }
  ],
  catering_tiers: [
    { package_id: 'PKG-STD', label: 'Signature Event Catering (Standard)', cost_per_head_pkr: 1850 },
    { package_id: 'PKG-PRM', label: 'Royal Banquet Catering (Premium)', cost_per_head_pkr: 3200 }
  ],
  orders: []
};

export async function apiGet(action, params = {}) {
  if (APP_CONFIG.API_BASE_URL === 'LOCAL_MOCK') {
    if (action === 'getCatalog') {
      return { ok: true, data: { ...MOCK_DB, bundle_discount_pct: 15 } };
    }
    if (action === 'getOrders') {
      return { ok: true, data: MOCK_DB.orders };
    }
    if (action === 'getAdminSummary') {
      const revenue = MOCK_DB.orders.reduce((s, o) => s + o.total_amount, 0);
      return {
        ok: true,
        data: {
          total_orders: MOCK_DB.orders.length,
          pending_orders: MOCK_DB.orders.filter(o => o.status === 'Pending').length,
          revenue_pkr: revenue,
          low_stock_items: MOCK_DB.items.filter(i => i.available_for_date <= 3).length
        }
      };
    }
  }
  const qs = new URLSearchParams({ action, ...params }).toString();
  const res = await fetch(`${APP_CONFIG.API_BASE_URL}?${qs}`);
  return res.json();
}

export async function apiPost(payload) {
  if (APP_CONFIG.API_BASE_URL === 'LOCAL_MOCK') {
    if (payload.action === 'createOrder') {
      const itemsTotal = (payload.items || []).reduce((s, i) => s + i.qty_booked * i.unit_price, 0);
      const tier = MOCK_DB.catering_tiers.find(t => t.package_id === payload.catering_package_id) || MOCK_DB.catering_tiers[0];
      const needsCatering = ['CATERER_ONLY', 'ALL_IN_ONE'].includes(payload.setup_type) || payload.include_catering;
      const cateringTotal = needsCatering ? Number(payload.guest_count || 0) * tier.cost_per_head_pkr : 0;
      let total = itemsTotal + cateringTotal;
      if (payload.setup_type === 'ALL_IN_ONE') total = Math.round(total * 0.85);
      const order = {
        order_id: 'ORD-LOCAL-' + (MOCK_DB.orders.length + 1),
        setup_type: payload.setup_type,
        event_date: payload.event_date,
        guest_count: payload.guest_count,
        status: 'Pending',
        total_amount: total,
        advance_paid: Number(payload.advance_paid || 0),
        notes: payload.notes || ''
      };
      MOCK_DB.orders.unshift(order);
      return { ok: true, data: order };
    }
    if (payload.action === 'updateOrderStatus') {
      const ord = MOCK_DB.orders.find(o => o.order_id === payload.order_id);
      if (ord) ord.status = payload.status;
      return { ok: true, data: ord };
    }
    if (payload.action === 'upsertInventory') {
      const idx = MOCK_DB.items.findIndex(i => i.item_id === payload.item_id);
      const rec = { ...payload, available_for_date: Number(payload.total_qty) };
      if (idx >= 0) MOCK_DB.items[idx] = rec;
      else MOCK_DB.items.push(rec);
      return { ok: true, data: rec };
    }
  }
  const res = await fetch(APP_CONFIG.API_BASE_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'text/plain;charset=utf-8' },
    body: JSON.stringify(payload)
  });
  return res.json();
}
