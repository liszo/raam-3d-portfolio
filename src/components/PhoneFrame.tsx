'use client';

import type { ReactNode } from "react";
import { useTheme } from '@/context/ThemeContext';

export const FRAME_W = 375;
export const FRAME_H = 667;
export const BAR_H = 80;

export function PhoneFrame({
  children,
  bar,
  barHeight = BAR_H,
}: {
  children: ReactNode;
  bar?: ReactNode;
  barHeight?: number;
}) {
  const { isDarkMode } = useTheme();
  
  // استایل‌های پویا برای حالت تاریک و روشن
  const frameBg = isDarkMode ? "bg-[#0a0a0a]" : "bg-white";
  const frameBorder = isDarkMode ? "border-gray-800" : "border-gray-200";
  const barBg = isDarkMode ? "bg-[#0a0a0a]/90 border-t border-gray-800" : "bg-white/90 border-t border-gray-200";

  return (
    <div className="flex flex-col items-center justify-center w-full h-full p-4 pointer-events-auto">
      <div 
        className={`relative ${frameBg} ${frameBorder} border shadow-2xl rounded-[2rem] overflow-hidden transition-colors duration-500`}
        style={{ width: FRAME_W, height: FRAME_H }}
      >
        {/* محتوای اسکرول‌شونده ویزارد */}
        <div 
          className="w-full h-full overflow-y-auto scrollbar-hide"
          style={{ paddingBottom: bar ? barHeight : 0 }}
        >
          {children}
        </div>

        {/* نوار چسبان پایین (دکمه‌های ادامه/بازگشت) */}
        {bar && (
          <div 
            className={`absolute bottom-0 inset-x-0 backdrop-blur-md px-6 py-4 flex items-center justify-center ${barBg} transition-colors duration-500`}
            style={{ height: barHeight }}
          >
            {bar}
          </div>
        )}
      </div>
    </div>
  );
}

export function BarButton({ children, enabled, onClick }: { children: ReactNode; enabled: boolean; onClick?: () => void }) {
  return (
    <button
      type="button"
      disabled={!enabled}
      onClick={onClick}
      className={`
        h-12 w-full rounded-xl text-base font-bold transition-all duration-300
        ${enabled 
          ? "bg-blue-600 hover:bg-blue-500 text-white shadow-[0_4px_14px_0_rgba(37,99,235,0.39)] hover:shadow-[0_6px_20px_rgba(37,99,235,0.23)] hover:-translate-y-0.5" 
          : "bg-gray-200 dark:bg-gray-800 text-gray-400 cursor-not-allowed"}
      `}
    >
      {children}
    </button>
  );
}