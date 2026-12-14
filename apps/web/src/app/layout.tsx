import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import AppToaster from '@/components/app-toaster';
import './globals.css';

const inter = Inter({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-inter',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'Glamora — Salon Management',
  description: 'Salon Owner dashboard for Glamora Salon Management',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className={`${inter.variable} font-sans antialiased`}>
        {children}
        <AppToaster />
      </body>
    </html>
  );
}
