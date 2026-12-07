import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';
import { ThemeProvider } from '@/context/ThemeContext';

const inter = Inter({ subsets: ['latin'], variable: '--font-inter' });
// ایمپورت Vazirmatn از گوگل حذف شد تا با globals.css تداخل نکند

export const metadata: Metadata = {
  title: 'Raam Ahmadi | Product Engineer',
  description: 'Frontend Developer, WP Expert & Product Manager',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      {/* فقط متغیر inter پاس داده می‌شود؛ وزیرمتن از globals.css اعمال می‌شود */}
      <body className={`${inter.variable} font-sans`}>
        <ThemeProvider>
          {children}
        </ThemeProvider>
      </body>
    </html>
  );
}