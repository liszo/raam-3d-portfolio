import type { Metadata } from 'next';
import { Inter, Vazirmatn } from 'next/font/google';
import './globals.css';
import { ThemeProvider } from '@/context/ThemeContext';

const inter = Inter({ subsets: ['latin'], variable: '--font-inter' });
// حتماً وزن‌های مختلف وزیرمتن رو ایمپورت کن
const vazirmatn = Vazirmatn({ subsets: ['arabic'], variable: '--font-vazirmatn', weight: ['300', '400', '500', '700', '900'] });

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
      {/* تزریق هر دو متغیر فونت به کلاس بادی */}
      <body className={`${inter.variable} ${vazirmatn.variable} font-sans`}>
        <ThemeProvider>
          {children}
        </ThemeProvider>
      </body>
    </html>
  );
}