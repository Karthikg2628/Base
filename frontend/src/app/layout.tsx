import type { Metadata } from 'next';
import './globals.css';
import { AuthProvider } from '@/context/AuthContext';
import { ConfigProvider } from '@/context/ConfigContext';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import WhatsAppButton from '@/components/WhatsAppButton';

export const metadata: Metadata = {
  title: 'SG Traders - Premium Quality Products',
  description: 'Discover our curated collection of premium spices, dry fruits, herbs, and gourmet products. Quality you can trust.',
  keywords: 'spices, dry fruits, herbs, grains, oils, premium quality, organic',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="min-h-screen flex flex-col">
        <ConfigProvider>
          <AuthProvider>
            <Header />
            <main className="flex-1">{children}</main>
            <Footer />
            <WhatsAppButton />
          </AuthProvider>
        </ConfigProvider>
      </body>
    </html>
  );
}
