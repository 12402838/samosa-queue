'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { MENU, STATUS, itemById, orderTotal, orderPrep, waitFor, activeQueue, useStore } from '../../lib/store';

const SLOTS = [
  { label: 'ASAP', min: 0 },
  { label: 'In 5 min', min: 5 },
  { label: 'In 10 min', min: 10 },
  { label: 'In 15 min', min: 15 },
];
const CATS = ['All', 'Snacks', 'Meals', 'Drinks'];
const STEPS = [
  { key: 'placed', ico: '📝', label: 'Received' },
  { key: 'preparing', ico: '🍳', label: 'Preparing' },
  { key: 'ready', ico: '🛎️', label: 'Ready' },
  { key: 'completed', ico: '🎉', label: 'Picked up' },
];

export default function StudentPage() {
  const { orders, placeOrder, ready } = useStore();
  const [cat, setCat] = useState('All');
  const [cart, setCart] = useState({});
  const [name, setName] = useState('');
  const [slot, setSlot] = useState(SLOTS[0]);
  const [method, setMethod] = useState('UPI');
  const [myId, setMyId] = useState(null);

  useEffect(() => {
    try { const s = sessionStorage.getItem('my-order'); if (s) setMyId(s); } catch (e) {}
  }, []);

  const lines = useMemo(
    () => Object.entries(cart).filter(([, q]) => q > 0).map(([id, qty]) => ({ id, qty })),
    [cart]
  );
  const total = lines.length ? orderTotal(lines) : 0;
  const change = (id, d) => setCart((c) => ({ ...c, [id]: Math.max(0, (c[id] || 0) + d) }));

  const submit = () => {
    if (!lines.length) return;
    const id = placeOrder({
      name: name.trim(),
      items: lines,
      pickupMin: slot.min,
      pickupLabel: slot.label,
      method: method === 'UPI' ? 'UPI' : 'Cash at counter',
      paid: method === 'UPI',
    });
    try { sessionStorage.setItem('my-order', id); } catch (e) {}
    setMyId(id);
    setCart({});
  };

  const mine = orders.find((o) => o.id === myId);

  /* ------- Token / tracking view ------- */
  if (mine) {
    const idx = STEPS.findIndex((s) => s.key === mine.status);
    const ahead = activeQueue(orders).filter((o) => o.pickupAt < mine.pickupAt || (o.pickupAt === mine.pickupAt && o.createdAt < mine.createdAt)).length;
    const wait = waitFor(orders, mine.id);
    return (
      <div className="wrap">
        <div className="card token-card">
          <div className="token-top">
            <small>Your token</small>
            <div className="token-num">#{mine.token}</div>
            <div>{mine.name} · Pickup: <b>{mine.pickupLabel}</b></div>
          </div>
          <div className="token-cut" />
          <div className="token-body">
            <div className="tracker">
              {STEPS.map((s, i) => (
                <div key={s.key} className={'t-step ' + (i < idx || mine.status === 'completed' ? 'done' : i === idx ? 'now' : '')}>
                  <div className="t-dot">{s.ico}</div>
                  {s.label}
                </div>
              ))}
            </div>

            {mine.status === 'ready' && <div className="ready-banner">🔔 Token #{mine.token}, your order is ready. Collect it now!</div>}
            {(mine.status === 'placed' || mine.status === 'preparing') && (
              <div className="eta">
                <big>~{wait} min</big>
                {ahead === 0 ? 'You are next in the queue' : `${ahead} order${ahead > 1 ? 's' : ''} ahead of you`}
              </div>
            )}
            {mine.status === 'completed' && <div className="eta">Enjoy your food! 🥟</div>}

            <ul style={{ listStyle: 'none', margin: '20px 0 8px', textAlign: 'left' }}>
              {mine.items.map((i) => (
                <li key={i.id} style={{ display: 'flex', justifyContent: 'space-between', padding: '4px 0' }}>
                  <span>{i.qty} × {itemById(i.id).name}</span><b>₹{itemById(i.id).price * i.qty}</b>
                </li>
              ))}
            </ul>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', margin: '12px 0 20px' }}>
              <b style={{ fontSize: '1.2rem' }}>Total ₹{orderTotal(mine.items)}</b>
              <span className={'chip ' + mine.payment}>{mine.payment === 'paid' ? '✔ PAID · ' + mine.method : 'PAY AT COUNTER'}</span>
            </div>
            <div style={{ display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap' }}>
              <button className="btn" onClick={() => { setMyId(null); try { sessionStorage.removeItem('my-order'); } catch (e) {} }}>Order again</button>
              <Link href="/queue" className="btn ghost">See queue board</Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  /* ------- Ordering view ------- */
  const shown = MENU.filter((m) => cat === 'All' || m.cat === cat);
  const prep = lines.length ? orderPrep(lines) : 0;

  return (
    <div className="wrap">
      <div className="page-head">
        <div className="eyebrow">Module 1</div>
        <h2 className="section-title">Student Ordering</h2>
        <p className="section-sub">Pick your food, choose when you will collect it, and get a token. No shouting required.</p>
      </div>

      <div className="layout-2">
        <section>
          <div className="cats">
            {CATS.map((c) => (
              <button key={c} className={cat === c ? 'on' : ''} onClick={() => setCat(c)}>{c}</button>
            ))}
          </div>
          <div className="menu-grid">
            {shown.map((m) => {
              const q = cart[m.id] || 0;
              return (
                <article key={m.id} className="card dish">
                  <div className="dish-img">
                    <img src={m.img} alt={m.name} />
                    <span className="chip">{m.tag}</span>
                    <span className="time">⏱ {m.prep} min</span>
                  </div>
                  <div className="dish-body">
                    <h3>{m.name}</h3>
                    <p>{m.desc}</p>
                    <div className="dish-row">
                      <span className="price">₹{m.price}</span>
                      {q === 0 ? (
                        <button className="add-btn" onClick={() => change(m.id, 1)}>+ Add</button>
                      ) : (
                        <div className="qty">
                          <button className="minus" onClick={() => change(m.id, -1)}>−</button>
                          <b>{q}</b>
                          <button onClick={() => change(m.id, 1)}>+</button>
                        </div>
                      )}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </section>

        <aside className="card cart">
          <h3>🛒 Your order</h3>
          {lines.length === 0 ? (
            <div className="cart-empty"><span>🥟</span>Add something tasty to begin.</div>
          ) : (
            <>
              {lines.map((l) => {
                const m = itemById(l.id);
                return (
                  <div key={l.id} className="cart-line">
                    <img src={m.img} alt="" />
                    <span className="nm">{m.name}<br /><small style={{ color: 'var(--muted)' }}>{l.qty} × ₹{m.price}</small></span>
                    <b>₹{m.price * l.qty}</b>
                  </div>
                );
              })}
              <div className="field">
                <label>Your name</label>
                <input type="text" placeholder="e.g. Aarav" value={name} onChange={(e) => setName(e.target.value)} />
              </div>
              <div className="field">
                <label>Pickup time</label>
                <div className="slots">
                  {SLOTS.map((s) => (
                    <button key={s.label} className={slot.label === s.label ? 'on' : ''} onClick={() => setSlot(s)}>{s.label}</button>
                  ))}
                </div>
              </div>
              <div className="field">
                <label>Payment</label>
                <div className="methods">
                  <button className={method === 'UPI' ? 'on' : ''} onClick={() => setMethod('UPI')}>📲 Pay now (UPI)</button>
                  <button className={method === 'CASH' ? 'on' : ''} onClick={() => setMethod('CASH')}>💵 Cash at counter</button>
                </div>
              </div>
              <div className="total-row"><span>Total</span><span>₹{total}</span></div>
              <p style={{ fontSize: '0.8rem', color: 'var(--muted)', marginBottom: 12 }}>Estimated preparation: ~{prep} min</p>
              <button className="btn" disabled={!ready} onClick={submit}>
                {method === 'UPI' ? `Pay ₹${total} & get token` : 'Place order & get token'}
              </button>
            </>
          )}
        </aside>
      </div>
    </div>
  );
}
