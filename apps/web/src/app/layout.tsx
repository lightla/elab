import type { Metadata } from 'next';
import { Geist, Geist_Mono } from 'next/font/google';
import './globals.css';
import { SiteHeader } from '@/components/layout/site-header';
import { SiteSidebar } from '@/components/layout/site-sidebar';
import { SiteFooter } from '@/components/layout/site-footer';

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: { default: 'Moka · Learning Workspace', template: '%s · Moka' },
  description: 'Bắt đầu từ project bạn muốn xây, học kiến thức cần thiết và thực hành từng bước cùng Moka.'
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="vi" className={`${geistSans.variable} ${geistMono.variable}`}>
      <body>
        {/* Khung chung được giữ lại khi chuyển giữa các page bên trong src/app. */}
        <div className="min-h-screen bg-background">
          <SiteHeader />
          <div className="mx-auto flex max-w-7xl flex-col md:flex-row">
            <SiteSidebar />
            <div className="min-w-0 flex-1 p-6 md:p-10">
              <main>{children}</main>
              <SiteFooter />
            </div>
          </div>
        </div>
      </body>
    </html>
  );
}
