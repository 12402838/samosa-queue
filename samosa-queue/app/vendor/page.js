'use client';

import { useEffect, useState } from 'react';
import { STATUS, itemById, orderTotal, orderQty, useStore } from '../../lib/store';

const COLS = ['placed', 'preparing', 'ready', 'completed'];
const ICON = { placed: '📥', preparing: '🍳', ready: '🛎️', completed: '✅' };

function useTick(ms = 20000) {
  const [, set] = useState(0);
  useEffect(() => { const t = setInterval(() => set((n) => n + 1), ms); return () => clearInterval(t); }, [ms]);
}

function minutesLabel(ts) {
  const d = Math.round((ts - Date.now()) / 60000);
  if (d <= 0) return 'Due now';
  return `Due in ${d} min`;
}

export default function VendorPage() {
  const { orders, setStatus, reset, seedDemo } = useStore();
  useTick();

  const by = (s) =>
    orders
      .filter((o) => o.status === s)
      .sort((a, b) => (s === 'completed' ? b.createdAt - a.createdAt : a.pickupAt - b.pickupAt || a.createdAt - b.createdAt));

  const revenue = orders.reduce((s, o) => s + orderTotal(o.items), 0);
  const pending = orders.filter((o) => o.status === 'placed' || o.status === 'preparing').length;
  const items = orders.reduce((s, o) => s + orderQty(o.items), 0);

  return (
    <div className="wrap" style={{ maxWidth: 1400 }}>
      <div className="page-head">
        <div className="eyebrow">Module 2</div>
        <h2 className="section-title">Vendor Order Management</h2>
        <p className="section-sub">New orders appear here the moment a student pays. Move each ticket forward with one tap.</p>
      </div>

      <div className="kpis">
        <div className="card kpi"><span className="ico">🧾</span><div><b>{orders.length}</b><span>Total orders</span></div></div>
        <div className="card kpi"><span className="ico">🔥</span><div><b>{pending}</b><span>In the kitchen</span></div></div>
        <div className="card kpi"><span className="ico">🥟</span><div><b>{items}</b><span>Items sold</span></div></div>
        <div className="card kpi"><span className="ico">💰</span><div><b>₹{revenue}</b><span>Sales today</span></div></div>
      </div>

      <div className="board">
        {COLS.map((s) => {
          const list = by(s);
          return (
            <section key={s} className="col">
              <div className="col-stripe" style={{ background: STATUS[s].color }} />
              <div className="col-head">
                <span>{ICON[s]} {STATUS[s].label}</span>
                <span className="count">{list.length}</span>
              </div>
              {list.length === 0 && <div className="empty">Nothing here yet</div>}
              {list.map((o) => (
                <article key={o.id} className="ticket" style={{ borderLeftColor: STATUS[s].color }}>
                  <div className="ticket-top">
                    <span className="tk">#{o.token}</span>
                    <span className={'chip ' + o.payment}>{o.payment === 'paid' ? 'PAID' : 'UNPAID'}</span>
                  </div>
                  <div className="who">{o.name} · {o.pickupLabel}{s !== 'completed' && ` · ${minutesLabel(o.pickupAt)}`}</div>
                  <ul>
                    {o.items.map((i) => (
                      <li key={i.id}><span>{i.qty} × {itemById(i.id).name}</span><span>₹{itemById(i.id).price * i.qty}</span></li>
                    ))}
                  </ul>
                  <div className="ticket-foot">
                    <b>₹{orderTotal(o.items)}</b>
                    {STATUS[s].next && (
                      <button className="btn sm alt" onClick={() => setStatus(o.id, STATUS[s].next)}>{STATUS[s].action} →</button>
                    )}
                  </div>
                </article>
              ))}
            </section>
          );
        })}
      </div>

      <div className="admin-bar">
        <button className="btn sm alt" onClick={seedDemo}>Load sample orders</button>
        <button className="btn sm ghost" onClick={reset}>Clear all orders</button>
      </div>
    </div>
  );
}
