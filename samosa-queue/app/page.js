'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { useStore } from '../lib/store';

const MARQUEE = ['NO SHOUTING', 'NO PUSHING', 'ORDER AHEAD', 'GET A TOKEN', 'PAY IN SECONDS', 'PICK UP HOT', 'MORE SAMOSAS SOLD'];

const MODULES = [
  {
    n: 1, title: 'Student Ordering', href: '/student', color: 'linear-gradient(120deg,#e63946,#ff9f1c)',
    sub: 'Browse · Order · Choose pickup',
    points: ['Visual menu with prep times', 'Cart with live total', 'Pick a pickup slot', 'Pay by UPI or at the counter', 'Instant token generated'],
    cta: 'Order a samosa',
  },
  {
    n: 2, title: 'Vendor Order Management', href: '/vendor', color: 'linear-gradient(120deg,#2d6a4f,#52b788)',
    sub: 'Receive · Prepare · Update',
    points: ['Live kanban of incoming orders', 'One-tap status updates', 'Payment badge on every ticket', 'Revenue and order counters', 'Orders sorted by pickup time'],
    cta: 'Open vendor desk',
  },
  {
    n: 3, title: 'Queue & Payment Management', href: '/queue', color: 'linear-gradient(120deg,#7a1f1f,#e76f51)',
    sub: 'Tokens · Sequence · Completion',
    points: ['"Now Serving" token board', 'Fair queue sequence with wait time', 'Payment status per order', 'Cash collection at the counter', 'Pickup completion log'],
    cta: 'See the queue board',
  },
];

const FLOW = [
  { ico: '📱', t: 'Student Order', d: 'Menu, cart, pickup slot, payment' },
  { ico: '👨‍🍳', t: 'Vendor Preparation', d: 'Receive, prepare, mark ready' },
  { ico: '🎟️', t: 'Queue & Token', d: 'Token, sequence, wait time' },
  { ico: '✅', t: 'Pickup Complete', d: 'Token called, order closed' },
];

export default function Home() {
  const { seedDemo, reset, orders } = useStore();
  const [sec, setSec] = useState(900);

  useEffect(() => {
    const t = setInterval(() => setSec((s) => (s <= 0 ? 900 : s - 1)), 1000);
    return () => clearInterval(t);
  }, []);
  const mm = String(Math.floor(sec / 60)).padStart(2, '0');
  const ss = String(sec % 60).padStart(2, '0');

  return (
    <>
      {/* HERO */}
      <section className="hero">
        <div>
          <div className="eyebrow">Smart Canteen · Project P20</div>
          <h1>
            Fifteen minutes. <em>One samosa.</em> Zero chaos.
          </h1>
          <p className="lead">
            A canteen ordering and queue management system that lets students order ahead, get a token, and pick up
            their food, so the break is spent eating, not waiting.
          </p>
          <div className="hero-cta">
            <Link href="/student" className="btn">🥟 Order Now</Link>
            <Link href="/vendor" className="btn alt">👨‍🍳 Vendor Desk</Link>
            <Link href="/queue" className="btn ghost">🎟️ Queue Board</Link>
          </div>
        </div>
        <div className="hero-img">
          <img src="/images/hero.svg" alt="Illustrated canteen counter with a queue of students holding tokens" />
          <div className="timer-badge"><b>{mm}:{ss}</b><span>break time left</span></div>
          <div className="float-token">Token #107</div>
        </div>
      </section>

      <div className="marquee">
        <div className="marquee-track">
          {[...MARQUEE, ...MARQUEE, ...MARQUEE, ...MARQUEE].map((m, i) => (
            <span key={i}>🥟 {m}</span>
          ))}
        </div>
      </div>

      {/* PROBLEM */}
      <section className="wrap">
        <div className="eyebrow">The Problem</div>
        <h2 className="section-title">Fifteen minutes disappear fast</h2>
        <p className="section-sub">
          During short class breaks, food counters are overwhelmed. Here is what goes wrong today, and what it costs.
        </p>
        <div className="problem-grid">
          <div className="card problem bad"><span className="emoji">🌀</span><h3>Unclear queues</h3><p>No one knows who came first, so people push and argue.</p></div>
          <div className="card problem bad"><span className="emoji">📣</span><h3>Shouted orders</h3><p>Orders are yelled over the noise and get mixed up.</p></div>
          <div className="card problem bad"><span className="emoji">⏳</span><h3>Payment delays</h3><p>Cash and change slow every single customer down.</p></div>
        </div>
        <div className="arrow-down">⬇</div>
        <div className="result-banner">Students abandon purchases · Vendors lose sales · Breaks end hungry 😞</div>
      </section>

      {/* MODULES */}
      <section className="wrap">
        <div className="eyebrow">The Solution</div>
        <h2 className="section-title">Three modules, one smooth flow</h2>
        <p className="section-sub">Every module works on the same live order data, so a change in one shows up everywhere instantly.</p>
        <div className="mod-grid">
          {MODULES.map((m) => (
            <article key={m.n} className="card mod">
              <div className="mod-head" style={{ background: m.color }}>
                <span className="num">{m.n}</span>
                <small>Module {m.n}</small>
                <h3>{m.title}</h3>
                <small>{m.sub}</small>
              </div>
              <div className="mod-body">
                <ul>{m.points.map((p) => <li key={p}>{p}</li>)}</ul>
                <Link href={m.href} className="btn sm">{m.cta} →</Link>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* INTEGRATION */}
      <section className="wrap">
        <div className="eyebrow">Integration</div>
        <h2 className="section-title">From tap to tray</h2>
        <p className="section-sub">One order travels through all three modules without anyone re-typing a thing.</p>
        <div className="flow">
          {FLOW.map((f, i) => (
            <div key={f.t} className="flow-step">
              <span className="step-no">{i + 1}</span>
              <span className="ico">{f.ico}</span>
              <h4>{f.t}</h4>
              <p>{f.d}</p>
            </div>
          ))}
        </div>
      </section>

      {/* BENEFITS */}
      <section className="wrap">
        <div className="eyebrow">Impact</div>
        <h2 className="section-title">Why it works</h2>
        <div className="stats">
          <div className="card stat"><b>0</b><span>shouted orders</span></div>
          <div className="card stat"><b>1</b><span>fair queue, visible to all</span></div>
          <div className="card stat"><b>~30s</b><span>to place an order</span></div>
          <div className="card stat"><b>100%</b><span>orders tracked to pickup</span></div>
        </div>
      </section>

      {/* DEMO + TECH */}
      <section className="wrap">
        <div className="demo-bar">
          <div style={{ flex: 1, minWidth: 260 }}>
            <h3 style={{ color: 'var(--maroon)' }}>🎬 Live demo helper</h3>
            <p style={{ color: 'var(--muted)' }}>
              Load sample orders for the presentation, or start clean. Tip: open Student, Vendor and Queue in three
              browser tabs and watch them sync live. ({orders.length} orders right now)
            </p>
          </div>
          <button className="btn alt" onClick={seedDemo}>Load sample orders</button>
          <button className="btn ghost" onClick={reset}>Clear all</button>
        </div>
        <div style={{ height: 30 }} />
        <div className="eyebrow">Built with</div>
        <div className="tech">
          <span>Next.js 14 (App Router)</span><span>React 18 Hooks</span><span>Context API state</span>
          <span>localStorage + storage events</span><span>Custom CSS &amp; SVG art</span>
        </div>
      </section>
    </>
  );
}
