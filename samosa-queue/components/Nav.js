'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

const LINKS = [
  { href: '/', label: 'Home' },
  { href: '/student', label: '1 · Student' },
  { href: '/vendor', label: '2 · Vendor' },
  { href: '/queue', label: '3 · Queue & Pay' },
];

export default function Nav() {
  const path = usePathname();
  return (
    <header className="nav">
      <Link href="/" className="brand">
        <span className="brand-dot">🥟</span>
        <span>
          Fifteen Minutes<small>One Samosa</small>
        </span>
      </Link>
      <nav>
        {LINKS.map((l) => (
          <Link key={l.href} href={l.href} className={path === l.href ? 'active' : ''}>
            {l.label}
          </Link>
        ))}
      </nav>
    </header>
  );
}
