'use client';

import { useEffect, useState } from 'react';
import { STATUS, itemById, orderTotal, activeQueue, waitFor, useStore } from '../../lib/store';

function useTick(ms = 20000) {
  const [, set] = useState(0);
  useEffect(() => { const t = setInterval(() => set((n) => n + 1), ms); return () => clearInterval(t); }, [ms]);
}

export default function QueuePage() {
  const { orders, markPaid, setStatus, reset, seedDemo } = useStore();
  useTick();

  const ready = orders.filter((o) => o.status === 'ready').sort((a, b) => a.token - b.token);
  const preparing = orders.filter((o) => o.status === 'preparing').sort((a, b) => a.token - b.token);
  const queue = activeQueue(orders);
  const done = orders.filter((o) => o.status === 'completed').length;
  const unpaid = orders.filter((o) => o.payment === 'unpaid' && o.status !== 'completed');
  const collected = orders.filter((o) => o.payment === 'paid').reduce((s, o) => s + orderTotal(o.items), 0);
  const pendingCash = unpaid.reduce((s, o) => s + orderTotal(o.items), 0);

  return (
    <div className="wrap">
      <div className="page-head">
        <div className="eyebrow">Module 3</div>
        <h2 className="section-title">Queue &amp; Payment Management</h2>
        <p className="section-sub">Tokens are issued automatically and served in a fair sequence. Payment and completion status stay linked to every order.</p>
      </div>

      <div className="now-serving">
        <div className="led">
          <h3>🔔 Now serving, please collect</h3>
          <div className="led-tokens">
            {ready.length === 0 ? <span className="none">No orders ready yet</span> : ready.map((o) => <span key={o.id} className="led-token">{o.token}</span>)}
          </div>
        </div>
        <div className="led prep-tokens">
          <h3>🍳 Being prepared</h3>
          <div className="led-tokens">
            {preparing.length === 0 ? <span className="none">Kitchen is idle</span> : preparing.map((o) => <span key={o.id} className="led-token">{o.token}</span>)}
          </div>
        </div>
      </div>

      <div className="kpis">
        <div className="card kpi"><span className="ico">🎟️</span><div><b>{orders.length}</b><span>Tokens issued</span></div></div>
        <div className="card kpi"><span className="ico">⏳</span><div><b>{queue.length}</b><span>Waiting in queue</span></div></div>
        <div className="card kpi"><span className="ico">✅</span><div><b>{done}</b><span>Pickups complete</span></div></div>
        <div className="card kpi"><span className="ico">💵</span><div><b>₹{pendingCash}</b><span>Cash to collect</span></div></div>
      </div>

      <div className="now-serving" style={{ gridTemplateColumns: '1fr 1.4fr', alignItems: 'start' }}>
        <section className="card queue-list">
          <h3 style={{ color: 'var(--maroon)', marginBottom: 6 }}>📋 Queue sequence</h3>
          <p style={{ color: 'var(--muted)', fontSize: '0.85rem', marginBottom: 8 }}>Ordered by pickup time, then arrival.</p>
          {queue.length === 0 && <div className="empty">The queue is empty. 🎉</div>}
          {queue.map((o, i) => (
            <div key={o.id} className="q-row">
              <div className="q-pos">{i + 1}</div>
              <div>
                <div className="q-tk">#{o.token} <span style={{ fontSize: '0.85rem', color: 'var(--ink)' }}>{o.name}</span></div>
                <div className="q-meta">{o.items.map((x) => `${x.qty} ${itemById(x.id).name}`).join(', ')}</div>
              </div>
              <div style={{ textAlign: 'right' }}>
                <b style={{ color: 'var(--chilli)' }}>~{waitFor(orders, o.id)} min</b>
                <div className="q-meta">{o.pickupLabel}</div>
              </div>
            </div>
          ))}
        </section>

        <section className="card queue-list">
          <h3 style={{ color: 'var(--maroon)', marginBottom: 12 }}>💳 Payment &amp; completion log</h3>
          {orders.length === 0 ? (
            <div className="empty">No orders yet. Place one from the Student page.</div>
          ) : (
            <div className="table-wrap">
              <table>
                <thead>
                  <tr><th>Token</th><th>Student</th><th>Amount</th><th>Payment</th><th>Status</th><th>Action</th></tr>
                </thead>
                <tbody>
                  {[...orders].sort((a, b) => b.token - a.token).map((o) => (
                    <tr key={o.id}>
                      <td><b style={{ fontFamily: 'Courier New, monospace', color: 'var(--chilli)' }}>#{o.token}</b></td>
                      <td>{o.name}</td>
                      <td>₹{orderTotal(o.items)}</td>
                      <td>
                        <span className={'chip ' + o.payment}>{o.payment === 'paid' ? 'PAID' : 'UNPAID'}</span>
                        <div className="q-meta">{o.method}</div>
                      </td>
                      <td><span className="status-pill" style={{ background: STATUS[o.status].color }}>{STATUS[o.status].label}</span></td>
                      <td>
                        {o.payment === 'unpaid' && <button className="btn sm" onClick={() => markPaid(o.id)}>Mark paid</button>}
                        {o.payment === 'paid' && o.status === 'ready' && <button className="btn sm alt" onClick={() => setStatus(o.id, 'completed')}>Complete pickup</button>}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          <p style={{ marginTop: 14, color: 'var(--muted)', fontSize: '0.88rem' }}>Collected so far: <b style={{ color: 'var(--chutney)' }}>₹{collected}</b></p>
        </section>
      </div>

      <div className="admin-bar">
        <button className="btn sm alt" onClick={seedDemo}>Load sample orders</button>
        <button className="btn sm ghost" onClick={reset}>Clear all orders</button>
      </div>
    </div>
  );
}
