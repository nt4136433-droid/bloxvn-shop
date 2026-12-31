import type { Metadata } from 'next';
import { Suspense } from 'react';
import { Geist, Geist_Mono } from 'next/font/google';
import './globals.css';
import { ShopProvider } from '@/context/ShopContext';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import ToastContainer from '@/components/ToastContainer';
import QuickSearchModal from '@/components/QuickSearchModal';
import FloatingSupport from '@/components/FloatingSupport';
import MobileBottomBar from '@/components/MobileBottomBar';
import Snowfall from '@/components/Snowfall';

const geist = Geist({
  variable: '--font-geist',
  subsets: ['latin'],
  weight: ['400', '500', '600', '700', '800'],
});

const geistMono = Geist_Mono({
  variable: '--font-geist-mono',
  subsets: ['latin'],
});

export const metadata: Metadata = {
  title: 'Tigon Shop — Gamepass, Trái Ác Quỷ & Cày Thuê Blox Fruits Uy Tín',
  description:
    'Tigon Shop chuyên cung cấp Gamepass, Trái Ác Quỷ Vĩnh Viễn, Trái Vật Lý và dịch vụ Cày Thuê Blox Fruits giao dịch tự động 24/7.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="vi"
      data-font="geist"
      style={{ colorScheme: 'light' }}
      className={`${geist.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-[#f4f5f7] text-slate-900">
        <ShopProvider>
          <Snowfall />
          <Suspense fallback={<div className="h-[68px] border-b border-slate-200 bg-white" />}>
            <Navbar />
          </Suspense>
          <main className="flex-1 pb-16 md:pb-0">{children}</main>
          <Footer />
          <Suspense fallback={null}>
            <MobileBottomBar />
          </Suspense>
          <QuickSearchModal />
          <FloatingSupport />
          <ToastContainer />
        </ShopProvider>
      </body>
    </html>
  );
}
