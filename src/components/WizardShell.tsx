'use client';

import type { ReactNode } from "react";
import { useTheme } from '@/context/ThemeContext';
import { BarButton, PhoneFrame } from "./PhoneFrame";

const toFarsiDigits = (num: number) => {
  const farsiDigits = ['۰', '۱', '۲', '۳', '۴', '۵', '۶', '۷', '۸', '۹'];
  return num.toString().replace(/\d/g, (x) => farsiDigits[parseInt(x)]);
};

export function WizardShell({
  step,
  total,
  question,
  hint,
  children,
  next = "ادامه",
  enabled,
  onNext,
  onBack,
}: {
  step: number;
  total: number;
  question?: ReactNode;
  hint?: ReactNode;
  children: ReactNode;
  next?: string;
  enabled: boolean;
  onNext?: () => void;
  onBack?: () => void;
}) {
  const { isDarkMode, language } = useTheme();
  const textMain = isDarkMode ? "text-gray-100" : "text-gray-900";
  const textMuted = isDarkMode ? "text-gray-400" : "text-gray-500";
  const borderCol = isDarkMode ? "border-gray-800" : "border-gray-200";

  return (
    <PhoneFrame bar={<BarButton enabled={enabled} onClick={onNext}>{next}</BarButton>}>
      <div className={`flex flex-col gap-3 border-b ${borderCol} px-6 pb-4 pt-6 transition-colors duration-500`}>
        <div className="flex h-8 items-center justify-between">
          <button 
            type="button" 
            onClick={onBack}
            className={`flex items-center gap-2 text-sm font-medium ${textMuted} hover:${textMain} transition-colors`}
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={language === 'fa' ? '' : 'rotate-180'}><path d="m15 18-6-6 6-6"/></svg>
            {language === 'fa' ? 'بازگشت' : 'Back'}
          </button>
          <span className={`text-xs font-bold font-mono tracking-wider ${textMuted}`}>
            {language === 'fa' 
              ? `مرحله ${toFarsiDigits(step)} از ${toFarsiDigits(total)}` 
              : `Step ${step} of ${total}`
            }
          </span>
        </div>
        <div className={`h-1.5 w-full rounded-full ${isDarkMode ? 'bg-gray-800' : 'bg-gray-100'} overflow-hidden`}>
          <div 
            className="h-full rounded-full bg-blue-500 transition-all duration-500 ease-out" 
            style={{ width: `${(step / total) * 100}%` }} 
          />
        </div>
      </div>

      <div className="flex flex-col gap-4 px-6 pt-8 pb-8">
        {question && <h2 className={`text-xl font-bold leading-9 ${textMain}`}>{question}</h2>}
        {hint && <p className={`-mt-1 text-sm leading-7 ${textMuted}`}>{hint}</p>}
        <div className="flex flex-col gap-3 mt-2">
          {children}
        </div>
      </div>
    </PhoneFrame>
  );
}

// ... OptionRow remains unchanged ...
export function OptionRow({
  label,
  hint,
  selected = false,
  onClick,
  multi = false,
}: {
  label: string;
  hint?: string;
  selected?: boolean;
  onClick?: () => void;
  multi?: boolean;
}) {
  const { isDarkMode } = useTheme();
  
  const baseBox = `flex min-h-[4rem] items-center gap-4 rounded-2xl px-5 py-3 border-2 cursor-pointer transition-all duration-200`;
  const stateBox = selected
    ? `border-blue-500 ${isDarkMode ? 'bg-blue-500/10' : 'bg-blue-50'}`
    : `${isDarkMode ? 'border-gray-800 hover:border-gray-700 bg-transparent' : 'border-gray-200 hover:border-gray-300 bg-white'}`;
    
  const textMain = selected 
    ? "text-blue-600 dark:text-blue-400 font-bold" 
    : (isDarkMode ? "text-gray-200 font-medium" : "text-gray-700 font-medium");
    
  const textHint = selected 
    ? "text-blue-500/80 dark:text-blue-400/80" 
    : (isDarkMode ? "text-gray-500" : "text-gray-400");

  return (
    <div onClick={onClick} className={`${baseBox} ${stateBox}`}>
      <div className={`flex items-center justify-center shrink-0 border-2 transition-colors ${multi ? 'w-5 h-5 rounded-md' : 'w-5 h-5 rounded-full'} ${selected ? 'border-blue-500 bg-blue-500' : (isDarkMode ? 'border-gray-600' : 'border-gray-300')}`}>
        {selected && <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>}
      </div>
      
      <div className="flex flex-col">
        <span className={`text-[15px] leading-relaxed ${textMain}`}>{label}</span>
        {hint && <span className={`text-xs mt-0.5 ${textHint}`}>{hint}</span>}
      </div>
    </div>
  );
}