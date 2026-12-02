'use client';

import { createContext, useCallback, useContext, useEffect, useState } from 'react';

/* ---------- Menu data ---------- */
export const MENU = [
  { id: 'samosa', name: 'Crispy Samosa', price: 15, prep: 2, cat: 'Snacks', img: '/images/samosa.svg', tag: 'Bestseller', desc: 'Two golden pockets with mint chutney.' },
  { id: 'vadapav', name: 'Vada Pav', price: 20, prep: 3, cat: 'Snacks', img: '/images/vadapav.svg', tag: 'Spicy', desc: 'Fried potato vada in a soft pav.' },
  { id: 'sandwich', name: 'Veg Grill Sandwich', price: 40, prep: 5, cat: 'Meals', img: '/images/sandwich.svg', tag: 'Filling', desc: 'Grilled with cheese and veggies.' },
  { id: 'maggi', name: 'Masala Maggi', price: 35, prep: 5, cat: 'Meals', img: '/images/maggi.svg', tag: 'Hot', desc: 'Classic noodles, extra masala.' },
  { id: 'chai', name: 'Kulhad Chai', price: 10, prep: 1, cat: 'Drinks', img: '/images/chai.svg', tag: 'Quick', desc: 'Ginger-cardamom tea.' },
  { id: 'coffee', name: 'Cold Coffee', price: 30, prep: 2, cat: 'Drinks', img: '/images/coffee.svg', tag: 'Chilled', desc: 'Thick, creamy and iced.' },
];

export const STATUS = {
  placed: { label: 'Order Received', color: '#F4A261', next: 'preparing', action: 'Start Preparing' },
  preparing: { label: 'Preparing', color: '#E76F51', next: 'ready', action: 'Mark Ready' },
  ready: { label: 'Ready for Pickup', color: '#2A9D8F', next: 'completed', action: 'Complete Pickup' },
  completed: { label: 'Picked Up', color: '#6C757D', next: null, action: null },
};

export const itemById = (id) => MENU.find((m) => m.id === id);
export const orderTotal = (items) => items.reduce((s, i) => s + itemById(i.id).price * i.qty, 0);
export const orderQty = (items) => items.reduce((s, i) => s + i.qty, 0);
export const orderPrep = (items) => {
  const max = Math.max(...items.map((i) => itemById(i.id).prep));
  return Math.ceil(max + 0.5 * (orderQty(items) - 1));
};

/* Queue sequence: orders still to be prepared, by pickup time then arrival */
export function activeQueue(orders) {
  return orders
    .filter((o) => o.status === 'placed' || o.status === 'preparing')
    .sort((a, b) => a.pickupAt - b.pickupAt || a.createdAt - b.createdAt);
}

/* Minutes until this order will be ready, based on the orders ahead of it */
export function waitFor(orders, id) {
  const q = activeQueue(orders);
  let total = 0;
  for (const o of q) {
    total += orderPrep(o.items);
    if (o.id === id) return total;
  }
  return 0;
}

/* ---------- Store ---------- */
const KEY = 'samosa-queue-v1';
const Ctx = createContext(null);
const EMPTY = { orders: [], nextToken: 101 };

export function StoreProvider({ children }) {
  const [state, setState] = useState(EMPTY);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) setState(JSON.parse(raw));
    } catch (e) {}
    setReady(true);
    // Keeps student / vendor / queue tabs in sync with each other
    const onStorage = (e) => {
      if (e.key === KEY && e.newValue) {
        try { setState(JSON.parse(e.newValue)); } catch (err) {}
      }
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  const commit = useCallback((fn) => {
    setState((prev) => {
      const next = fn(prev);
      try { localStorage.setItem(KEY, JSON.stringify(next)); } catch (e) {}
      return next;
    });
  }, []);

  const placeOrder = useCallback(({ name, items, pickupMin, pickupLabel, method, paid }) => {
    const id = 'o' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5);
    commit((prev) => ({
      nextToken: prev.nextToken + 1,
      orders: [
        ...prev.orders,
        {
          id,
          token: prev.nextToken,
          name: name || 'Student',
          items,
          createdAt: Date.now(),
          pickupAt: Date.now() + pickupMin * 60000,
          pickupLabel,
          method,
          payment: paid ? 'paid' : 'unpaid',
          status: 'placed',
        },
      ],
    }));
    return id;
  }, [commit]);

  const setStatus = useCallback((id, status) => {
    commit((prev) => ({ ...prev, orders: prev.orders.map((o) => (o.id === id ? { ...o, status } : o)) }));
  }, [commit]);

  const markPaid = useCallback((id) => {
    commit((prev) => ({ ...prev, orders: prev.orders.map((o) => (o.id === id ? { ...o, payment: 'paid' } : o)) }));
  }, [commit]);

  const reset = useCallback(() => commit(() => EMPTY), [commit]);

  const seedDemo = useCallback(() => {
    const now = Date.now();
    const demo = [
      { name: 'Aarav', items: [{ id: 'samosa', qty: 2 }, { id: 'chai', qty: 1 }], status: 'completed', payment: 'paid', method: 'UPI', m: -9, label: 'ASAP' },
      { name: 'Meera', items: [{ id: 'vadapav', qty: 1 }], status: 'ready', payment: 'paid', method: 'UPI', m: -4, label: 'ASAP' },
      { name: 'Kabir', items: [{ id: 'maggi', qty: 1 }, { id: 'coffee', qty: 1 }], status: 'preparing', payment: 'paid', method: 'UPI', m: 3, label: 'In 5 min' },
      { name: 'Ishita', items: [{ id: 'samosa', qty: 3 }], status: 'placed', payment: 'unpaid', method: 'Cash at counter', m: 6, label: 'In 10 min' },
      { name: 'Rohan', items: [{ id: 'sandwich', qty: 1 }, { id: 'chai', qty: 2 }], status: 'placed', payment: 'paid', method: 'UPI', m: 9, label: 'In 10 min' },
    ];
    commit(() => ({
      nextToken: 101 + demo.length,
      orders: demo.map((d, i) => ({
        id: 'demo' + i,
        token: 101 + i,
        name: d.name,
        items: d.items,
        createdAt: now - (demo.length - i) * 60000,
        pickupAt: now + d.m * 60000,
        pickupLabel: d.label,
        method: d.method,
        payment: d.payment,
        status: d.status,
      })),
    }));
  }, [commit]);

  return (
    <Ctx.Provider value={{ ...state, ready, placeOrder, setStatus, markPaid, reset, seedDemo }}>
      {children}
    </Ctx.Provider>
  );
}

export const useStore = () => useContext(Ctx);
