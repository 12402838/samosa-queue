import './globals.css';
import Nav from '../components/Nav';
import { StoreProvider } from '../lib/store';

export const metadata = {
  title: 'Fifteen Minutes, One Samosa — Canteen Ordering & Queue Management',
  description: 'Pre-order, get a token, skip the shouting. Smart canteen queue system.',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <StoreProvider>
          <Nav />
          <main>{children}</main>
          <footer className="footer">
            🥟 Fifteen Minutes, One Samosa · Canteen Ordering &amp; Queue Management · Built with Next.js &amp; React
          </footer>
        </StoreProvider>
      </body>
    </html>
  );
}
