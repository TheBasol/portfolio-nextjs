import type { ReactNode } from 'react';
import { Pixelify_Sans } from 'next/font/google';
import './services.css';

const pixelifySans = Pixelify_Sans({
  subsets: ['latin'],
  weight: ['400', '600', '700'],
  variable: '--font-pixel',
});

export default function ServicesLayout({ children }: { children: ReactNode }) {
  return (
    <div className={`services-pixel-theme ${pixelifySans.variable}`}>
      {children}
    </div>
  );
}
