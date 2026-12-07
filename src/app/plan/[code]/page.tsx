'use client';

import { useState, useMemo, useEffect, Suspense } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { useTheme } from '@/context/ThemeContext';
import { supabase } from '@/lib/supabase';

type LeadData = {
  id: string;
  code: string;
  name: string;
  phone: string;
  org_name: string | null;
  answers: {
    problems?: string[];
    admin_overrides?: {
      offCodes: string[];
      basePrice: number;
      fee: number;
      edited_at: string;
    };
    [key: string]: unknown;
  };
  created_at: string;
};

const SAMPLE_CREATED = "2026-10-19T09:00:00+03:30";

const toFarsiDigits = (num: number | string) => {
  const farsiDigits = ['۰', '۱', '۲', '۳', '۴', '۵', '۶', '۷', '۸', '۹'];
  return num.toString().replace(/\d/g, (x) => farsiDigits[parseInt(x)]);
};

const formatMoney = (num: number, lang: 'fa' | 'en') => {
  const formatted = new Intl.NumberFormat('en-US').format(num);
  return lang === 'fa' ? toFarsiDigits(formatted) : formatted;
};

const formatToman = (num: number, lang: 'fa' | 'en') => {
  return `${formatMoney(num, lang)} ${lang === 'fa' ? 'تومان' : 'Toman'}`;
};

const formatJalaliLong = (isoDate: string, lang: 'fa' | 'en') => {
  const date = new Date(isoDate);
  if (lang === 'en') {
    return new Intl.DateTimeFormat('en-US', { month: 'long', day: 'numeric', year: 'numeric' }).format(date);
  }
  return new Intl.DateTimeFormat('fa-IR-u-ca-persian', { month: 'long', day: 'numeric', year: 'numeric' }).format(date);
};

const M = 1_000_000;
const DEPOSIT_SHARE = 0.5;

const planData = {
  oneTime: [
    { code: "DS4", nameFa: "سیستم نوبت‌دهی اینترنتی", nameEn: "Online Booking System", price: 40 * M },
    { code: "AU2", nameFa: "یادآوری پیامکی", nameEn: "SMS Reminders", price: 10 * M, lockedFor: "DS4" },
    { code: "VB5", nameFa: "ثبت روی نقشه", nameEn: "Map Listing", price: 3 * M },
  ],
  monthly: [
    { code: "DS10", nameFa: "پلن نگهداری سایت", nameEn: "Website Care Plan", price: 4 * M, minMonths: 3 }
  ],
  outcome: {
    code: "PM3",
    nameFa: "برنامهٔ جذب نوبت",
    nameEn: "Appointment Generation Program",
    unitFa: "نوبت تأییدشده",
    unitEn: "Verified Booking",
    base: 10 * M,
    fee: 300_000,
    exampleCount: 30,
    minMonths: 3,
  },
  costs: [
    { nameFa: "بودجهٔ تبلیغات", nameEn: "Ad Spend Budget", min: 15 * M, max: 15 * M },
    { nameFa: "اعتبار پیامک", nameEn: "SMS Credit", min: 1 * M, max: 2 * M },
  ]
};

const copy = {
  fa: {
    title: "پلن شما",
    validity: (m: string) => `قیمت‌ها تا پایان ${m} معتبر است.`,
    snapshot: "این پلن با قیمت‌های روزی که ساخته شد ذخیره شده است. اگر قیمت‌ها بعداً عوض شود، این پلن تغییر نمی‌کند.",
    weakestTitle: "ضعیف‌ترین بخش شما",
    weakestText: (p: string) => `بر پایهٔ پاسخ‌های شما، ضعیف‌ترین بخش کسب‌وکارتان «${p}» است.`,
    blocks: {
      oneTime: { title: "کار یک‌باره", helper: "کار پس از پیش‌پرداخت شروع می‌شود." },
      monthly: { title: "پلن ماهانه", helper: "اول هر ماه پرداخت می‌شود. اگر موردی حداقل مدت دارد، کنارش نوشته شده است." },
      outcome: { title: "پرداخت برای نتیجه", helper: "یک هزینهٔ پایهٔ ماهانه، به‌علاوهٔ مبلغ جدا برای هر نتیجهٔ تأییدشده." },
      costs: { title: "هزینه‌های شما", helper: "هزینه‌هایی مثل بودجهٔ تبلیغات و اعتبار پیامک را مستقیم به ارائه‌دهنده‌ها می‌پردازید و در فاکتور ما نمی‌آید. عددها برآورد است." },
    },
    outcomeExplainer: "هزینهٔ پایه کار ما را پوشش می‌دهد. در ماهی که هیچ نتیجه‌ای ثبت نشود، فقط همین پایه را می‌پردازید.",
    outcomeRules: (u: string) => [
      "مبلغ نتیجه‌ها در هر ماه حداکثر سه برابر هزینهٔ پایه می‌شود.",
      "به هر نتیجه تا ۷۲ ساعت می‌توانید اعتراض کنید؛ بعد از آن شمرده می‌شود.",
      `پیش از شروع، می‌نویسیم یک «${u}» دقیقاً یعنی چه.`
    ],
    exampleLabel: "مثال",
    exampleNote: "این فقط مثالی از روش محاسبه است، نه پیش‌بینی نتیجه.",
    exampleCalc: (n: string, u: string, base: string, results: string, total: string) => 
      `اگر در یک ماه ${n} ${u} ثبت شود: ${base} پایه + ${results} برای نتیجه‌ها = ${total}.`,
    toggleOn: "در پلن",
    toggleOff: "بیرون از پلن",
    toStart: "برای شروع",
    toStartHelper: "پیش‌پرداخت کارهای یک‌باره، به‌علاوهٔ ماه اول پلن‌های ماهانه و هزینهٔ پایه",
    typical: "ماه معمول بعد از آن",
    typicalHelper: "پلن‌های ماهانه، هزینهٔ پایه و مبلغ نتیجه‌ها در مثال",
    totalsNote: "هزینه‌های شما در این مجموع‌ها نیست.",
    book: "رزرو تماس",
    download: "دانلود پلن (PDF)",
    scoreNote: "این امتیاز فقط از روی پاسخ‌های شما حساب شده است. برای تشخیص کامل‌تر، کسب‌وکار شما را دقیق‌تر بررسی می‌کنیم.",
    lockReason: (p: string) => `${p} بدون این خدمت کار نمی‌کند. اگر ${p} را از پلن بردارید، این یکی را هم می‌توانید بردارید.`,
    lockedFor: (p: string) => `لازم برای ${p}`,
    minMonths: (n: string) => `حداقل ${n} ماه`
  },
  en: {
    title: "Your Plan",
    validity: (m: string) => `Prices are valid until the end of ${m}.`,
    snapshot: "This plan is saved with the prices from the day it was created. If prices change later, this plan remains unaffected.",
    weakestTitle: "Your Weakest Area",
    weakestText: (p: string) => `Based on your answers, your primary bottleneck is "${p}".`,
    blocks: {
      oneTime: { title: "One-Time Work", helper: "Work begins after the deposit is paid." },
      monthly: { title: "Monthly Retainers", helper: "Paid at the start of each month. Minimum terms are noted if applicable." },
      outcome: { title: "Pay for Results (RaaS)", helper: "A monthly base fee, plus a separate fee for each verified result." },
      costs: { title: "Your Costs", helper: "Costs like ad spend and SMS credits are paid directly to providers and are not included in our invoice. These are estimates." },
    },
    outcomeExplainer: "The base fee covers our operational costs. In a month with zero registered results, you only pay the base fee.",
    outcomeRules: (u: string) => [
      "The result fee per month is capped at a maximum of 3x the base fee.",
      "You have 72 hours to dispute any result; after that, it is counted.",
      `Before we start, we will define exactly what a "${u}" entails.`
    ],
    exampleLabel: "Example",
    exampleNote: "This is just an example of the calculation method, not a prediction of results.",
    exampleCalc: (n: string, u: string, base: string, results: string, total: string) => 
      `If ${n} ${u} are registered in a month: ${base} base + ${results} for results = ${total}.`,
    toggleOn: "Included",
    toggleOff: "Excluded",
    toStart: "To Start",
    toStartHelper: "Deposit for one-time work, plus the first month of retainers and base fees",
    typical: "Typical Month After",
    typicalHelper: "Monthly retainers, base fees, and example result fees",
    totalsNote: "Your direct costs are not included in these totals.",
    book: "Book a Call",
    download: "Download Plan (PDF)",
    scoreNote: "This score is based solely on your answers. For a comprehensive diagnosis, we will review your business in detail.",
    lockReason: (p: string) => `${p} will not function without this service. If you remove ${p} from the plan, you can also remove this one.`,
    lockedFor: (p: string) => `Required for ${p}`,
    minMonths: (n: string) => `Minimum ${n} months`
  }
};

function PlanPageContent() {
  const router = useRouter();
  const params = useParams();
  const code = params?.code as string;
  const { isDarkMode, setIsDarkMode, language, setLanguage } = useTheme();
  
  const langKey = language === 'fa' ? 'fa' : 'en';
  const dir = langKey === 'fa' ? 'rtl' : 'ltr';
  const t = copy[langKey];
  const currentMonth = langKey === 'fa' ? 'آبان' : 'November';

  const [offCodes, setOffCodes] = useState<string[]>([]);
  const [openLocks, setOpenLocks] = useState<string[]>([]);
  const [leadData, setLeadData] = useState<LeadData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchPlan() {
      if (!code) return;
      try {
        const { data, error } = await supabase
          .from('leads')
          .select('*')
          .eq('code', code.toUpperCase())
          .single();
          
        if (error) {
          console.error("Error fetching plan:", error);
        } else {
          setLeadData(data);
          if (data.answers?.admin_overrides?.offCodes) {
            setOffCodes(data.answers.admin_overrides.offCodes);
          }
        }
      } catch (err) {
        console.error("Unexpected error:", err);
      } finally {
        setLoading(false);
      }
    }
    fetchPlan();
  }, [code]);

  const adminOverrides = leadData?.answers?.admin_overrides;
  const isV2 = !!adminOverrides;
  const planVersion = isV2 ? '۲' : '۱';
  const planDate = isV2 ? adminOverrides?.edited_at : leadData?.created_at;

  const outcomeBase = adminOverrides?.basePrice ?? planData.outcome.base;
  const outcomeFee = adminOverrides?.fee ?? planData.outcome.fee;

  const scoreData = useMemo(() => {
    let score = 85;
    let weakest = 5;
    
    if (leadData && leadData.answers) {
      const problems = leadData.answers.problems || [];
      if (problems.length === 1) score = 72;
      if (problems.length === 2) score = 61;
      if (problems.length >= 3) score = 48;

      const p0 = problems[0] || 'P-START';
      const leads = ['P-NEW', 'P-LEAD', 'P-IG'];
      const retention = ['P-NO_SHO', 'P-RET', 'P-CONV', 'P-FOL'];
      const systems = ['P-ORG', 'P-MAN', 'P-FAQ', 'P-SYS', 'P-DEP', 'P-HIR'];
      
      if (leads.includes(p0)) weakest = 4;
      else if (retention.includes(p0)) weakest = 3;
      else if (systems.includes(p0)) weakest = 2;
    }

    return {
      value: score,
      pillars: ["تحلیل رشد", "سیستم‌سازی", "اتوماسیون و هوش مصنوعی", "راهکارهای دیجیتال", "مارکتینگ نتیجه‌محور", "دیده‌شدن و برند"],
      enPillars: ["Growth Analysis", "Systematization", "AI & Automation", "Digital Solutions", "Performance Marketing", "Visibility & Brand"],
      pillarScores: [70, 58, 31, 72, 64, 76],
      weakestIndex: weakest
    };
  }, [leadData]);

  const totals = useMemo(() => {
    const oneTimeSum = planData.oneTime.reduce((sum, item) => {
      let isOff = offCodes.includes(item.code);
      if (item.lockedFor) {
        const parentCode = planData.oneTime.find(p => p.nameFa === item.lockedFor)?.code || '';
        const parentOn = !offCodes.includes(parentCode);
        if (parentOn) isOff = false;
      }
      return isOff ? sum : sum + item.price;
    }, 0);

    const monthlySum = planData.monthly.reduce((sum, item) => {
      return offCodes.includes(item.code) ? sum : sum + item.price;
    }, 0);

    const outcomeOn = !offCodes.includes(planData.outcome.code);
    const exampleResults = outcomeOn ? outcomeFee * planData.outcome.exampleCount : 0;
    const finalOutcomeBase = outcomeOn ? outcomeBase : 0;

    return {
      toStart: (oneTimeSum * DEPOSIT_SHARE) + monthlySum + finalOutcomeBase,
      typicalMonth: monthlySum + finalOutcomeBase + exampleResults,
    };
  }, [offCodes, outcomeBase, outcomeFee]);

  const toggleService = (serviceCode: string, isLockedByParent: boolean) => {
    if (isLockedByParent) return;
    setOffCodes(prev => prev.includes(serviceCode) ? prev.filter(c => c !== serviceCode) : [...prev, serviceCode]);
  };

  const toggleLockAccordion = (lockCode: string) => {
    setOpenLocks(prev => prev.includes(lockCode) ? prev.filter(c => c !== lockCode) : [...prev, lockCode]);
  };

  const ToggleSwitch = ({ on, disabled }: { on: boolean; disabled?: boolean }) => (
    <div className={`flex items-center gap-2 text-xs font-bold transition-opacity ${disabled ? 'opacity-50' : 'opacity-100'}`}>
      <span className={`relative h-6 w-11 rounded-full border-2 transition-colors duration-300 ${on ? 'border-blue-600 bg-blue-600' : isDarkMode ? 'border-gray-600 bg-gray-800' : 'border-gray-400 bg-gray-200'}`}>
        <span className={`absolute top-0.5 w-4 h-4 rounded-full bg-white transition-all duration-300 ${on ? (langKey === 'fa' ? 'left-0.5' : 'right-0.5') : (langKey === 'fa' ? 'right-0.5' : 'left-0.5')}`} />
      </span>
      <span className={on ? 'text-blue-600 dark:text-blue-400' : textMuted}>{on ? t.toggleOn : t.toggleOff}</span>
    </div>
  );

  const textMain = isDarkMode ? "text-gray-100" : "text-gray-900";
  const textMuted = isDarkMode ? "text-gray-400" : "text-gray-600";
  const borderCol = isDarkMode ? "border-gray-800" : "border-gray-200";
  const cardBg = isDarkMode ? "bg-[#0a0a0a]" : "bg-white";

  const renderItemRow = ({ name, price, sub, on, disabled, codeItem }: { name: string; price: string; sub?: string; on: boolean; disabled?: boolean; codeItem: string }) => (
    <div className={`flex items-start justify-between gap-4 p-5 border-b last:border-0 ${borderCol} transition-colors ${on ? '' : 'opacity-50 grayscale'}`}>
      <div className="flex flex-col gap-1.5">
        <span className={`text-base font-bold ${textMain} ${on ? '' : 'line-through'}`}>{name}</span>
        <span className={`text-sm font-medium ${isDarkMode ? 'text-gray-300' : 'text-gray-700'}`}>{price}</span>
        {sub && <span className={`text-xs mt-1 ${textMuted}`}>{sub}</span>}
      </div>
      <div className="cursor-pointer shrink-0 mt-1" onClick={() => toggleService(codeItem, disabled || false)}>
        <ToggleSwitch on={on} disabled={disabled} />
      </div>
    </div>
  );

  if (loading) {
    return <div className={`min-h-screen flex items-center justify-center ${isDarkMode ? 'bg-[#050505] text-white' : 'bg-gray-100 text-gray-900'}`}>در حال بارگذاری پلن...</div>;
  }

  if (!leadData) {
    return <div className={`min-h-screen flex flex-col gap-4 items-center justify-center ${isDarkMode ? 'bg-[#050505] text-white' : 'bg-gray-100 text-gray-900'}`}>
      <span className="text-xl font-bold">پلن یافت نشد.</span>
      <span className="text-sm text-gray-500">احتمالاً کد پلن معتبر نیست.</span>
      <button onClick={() => router.push('/')} className="mt-4 px-6 py-2 bg-blue-600 text-white rounded-xl">بازگشت به خانه</button>
    </div>;
  }

  return (
    <main dir={dir} className={`min-h-screen bg-gray-100 dark:bg-[#050505] pb-32 ${langKey === 'fa' ? 'font-vazirmatn' : 'font-sans'}`}>
      {isV2 && (
        <div className="fixed top-0 inset-x-0 z-[60] bg-emerald-500 text-white text-center py-2 text-xs font-bold font-mono tracking-widest shadow-md">
          {langKey === 'fa' ? 'نسخه ۲ — به‌روزشده توسط ادمین' : 'VERSION 2 — UPDATED BY ADMIN'}
        </div>
      )}
      
      <div className={`fixed inset-x-0 z-50 flex items-center justify-between p-4 backdrop-blur-xl border-b border-gray-200 dark:border-gray-800 bg-white/70 dark:bg-[#0a0a0a]/70 ${isV2 ? 'top-8' : 'top-0'}`}>
         <button onClick={() => router.push('/')} className={`p-2 rounded-full border ${isDarkMode ? 'border-gray-800 bg-gray-900 text-white hover:bg-gray-800' : 'border-gray-200 bg-white text-gray-900 hover:bg-gray-50'} transition-colors`}>
           <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={langKey === 'fa' ? '' : 'rotate-180'}><path d="m15 18-6-6 6-6"/></svg>
         </button>
         <div dir="ltr" className="flex items-center gap-3">
          <button onClick={() => setLanguage(langKey === 'en' ? 'fa' : 'en')} className={`px-3 py-1.5 rounded-full text-xs font-mono font-bold border transition-colors ${isDarkMode ? 'bg-gray-900 border-gray-700 text-gray-200 hover:bg-gray-800' : 'bg-white border-gray-200 text-gray-700 hover:bg-gray-50'}`}>
            {langKey === 'en' ? 'FA' : 'EN'}
          </button>
          <button onClick={() => setIsDarkMode(!isDarkMode)} className={`w-9 h-9 rounded-full border flex items-center justify-center transition-colors ${isDarkMode ? 'bg-gray-900 border-gray-700 text-yellow-400 hover:bg-gray-800' : 'bg-white border-gray-200 text-indigo-500 hover:bg-gray-50'}`}>
            {isDarkMode ? '🌙' : '☀️'}
          </button>
        </div>
      </div>

      <div className={`max-w-2xl mx-auto px-4 flex flex-col gap-6 ${isV2 ? 'pt-28' : 'pt-20'}`}>
        
        {/* Header */}
        <header className={`flex flex-col gap-2 p-6 rounded-[2rem] border shadow-sm ${cardBg} ${borderCol}`}>
          <div className="flex items-start justify-between gap-3">
            <h1 className={`text-3xl font-black ${textMain}`}>{t.title}</h1>
            <span className="inline-flex rounded-full border border-blue-500/30 bg-blue-500/10 px-2.5 py-1 text-xs font-bold text-blue-600 dark:text-blue-400">
              {leadData.name}
            </span>
          </div>
          <p dir="ltr" className={`text-end font-mono text-xs mt-2 ${textMuted}`}>
            roiyan.com/plan/{code?.toUpperCase()}
          </p>
          <div className={`text-sm font-medium flex items-center justify-between ${isDarkMode ? 'text-gray-300' : 'text-gray-700'}`}>
            <span>نسخه {langKey === 'fa' ? toFarsiDigits(planVersion) : planVersion} — {formatJalaliLong(planDate || SAMPLE_CREATED, langKey)}</span>
          </div>
          <p className={`text-sm font-bold text-emerald-600 dark:text-emerald-400 mt-1`}>
            {t.validity(currentMonth)}
          </p>
        </header>

        {/* Score Card */}
        <section className={`flex flex-col gap-5 p-6 rounded-[2rem] border shadow-sm ${cardBg} ${borderCol}`}>
          <div className="flex items-center justify-between">
            <span className={`text-sm font-bold ${textMuted}`}>
              {langKey === 'fa' ? 'امتیاز سلامت کسب‌وکار' : 'Business Health Score'}
            </span>
          </div>
          <p className={`text-6xl font-black ${textMain}`}>
            {langKey === 'fa' ? toFarsiDigits(scoreData.value) : scoreData.value}
            <span className={`text-xl font-medium ms-2 ${textMuted}`}>{langKey === 'fa' ? 'از ۱۰۰' : '/ 100'}</span>
          </p>
          <div className="flex flex-col gap-2 mt-2">
            {scoreData.pillars.map((p, i) => {
              const weak = i === scoreData.weakestIndex;
              const pScore = scoreData.pillarScores[i];
              const pName = langKey === 'fa' ? p : scoreData.enPillars[i];
              return (
                <div key={i} className={`flex flex-col gap-1.5 px-3 py-2 rounded-xl transition-colors ${weak ? (isDarkMode ? 'bg-gray-800' : 'bg-gray-100') : ''}`}>
                  <span className={`text-sm ${weak ? `font-bold ${textMain}` : textMuted}`}>
                    {pName} — {langKey === 'fa' ? toFarsiDigits(pScore) : pScore} {langKey === 'fa' ? 'از ۱۰۰' : '/ 100'}
                  </span>
                  <div className={`h-2 rounded-full overflow-hidden ${isDarkMode ? 'bg-gray-800' : 'bg-gray-200'}`}>
                    <div className={`h-full rounded-full ${weak ? 'bg-blue-600' : (isDarkMode ? 'bg-gray-600' : 'bg-gray-400')}`} style={{ width: `${pScore}%` }} />
                  </div>
                </div>
              );
            })}
          </div>
          <div className="mt-2">
            <h2 className={`text-lg font-bold mb-1 ${textMain}`}>{t.weakestTitle}</h2>
            <p className={`text-sm leading-7 ${textMuted}`}>
              {t.weakestText(langKey === 'fa' ? scoreData.pillars[scoreData.weakestIndex] : scoreData.enPillars[scoreData.weakestIndex])}
            </p>
          </div>
          <p className={`text-xs leading-6 p-4 rounded-xl border ${isDarkMode ? 'bg-blue-500/5 border-blue-500/20 text-blue-200/70' : 'bg-blue-50 border-blue-100 text-blue-900/70'}`}>
            {t.scoreNote}
          </p>
        </section>

        {/* 1. One Time Block */}
        <section className="flex flex-col gap-3">
          <div className="px-2">
            <h2 className={`text-xl font-bold ${textMain}`}>{t.blocks.oneTime.title}</h2>
            <p className={`text-sm mt-1 ${textMuted}`}>{t.blocks.oneTime.helper}</p>
          </div>
          <div className={`flex flex-col rounded-[2rem] border overflow-hidden shadow-sm ${cardBg} ${borderCol}`}>
            {planData.oneTime.map((item) => {
              const name = langKey === 'fa' ? item.nameFa : item.nameEn;
              let isLockedByParent = false;
              let parentName = '';
              let parentOn = false;
              let parentCode = '';
              
              if (item.lockedFor) {
                parentCode = planData.oneTime.find(p => p.nameFa === item.lockedFor)?.code || '';
                parentName = langKey === 'fa' ? item.lockedFor : (planData.oneTime.find(p => p.nameFa === item.lockedFor)?.nameEn || '');
                parentOn = !offCodes.includes(parentCode);
                isLockedByParent = parentOn;
              }

              const isOn = isLockedByParent ? true : !offCodes.includes(item.code);
              const isLockOpen = openLocks.includes(item.code);

              if (item.lockedFor) {
                return (
                  <div key={item.code} className={`flex flex-col gap-2 p-5 border-b last:border-0 ${borderCol} transition-colors ${isOn ? '' : 'opacity-50 grayscale'}`}>
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex flex-col gap-1.5">
                        <span className={`text-base font-bold ${textMain} ${isOn ? '' : 'line-through'}`}>{name}</span>
                        <span className={`text-sm font-medium ${isDarkMode ? 'text-gray-300' : 'text-gray-700'}`}>{formatToman(item.price, langKey)}</span>
                      </div>
                      <div className="cursor-pointer shrink-0 mt-1" onClick={() => toggleService(item.code, isLockedByParent)}>
                        <ToggleSwitch on={isOn} disabled={isLockedByParent} />
                      </div>
                    </div>
                    {isLockedByParent && (
                      <div className="mt-2">
                        <button 
                          onClick={() => toggleLockAccordion(item.code)}
                          className={`flex items-center gap-2 w-full min-h-[44px] px-4 rounded-xl border border-dashed transition-colors ${isDarkMode ? 'border-gray-700 text-gray-300 hover:bg-gray-800' : 'border-gray-300 text-gray-700 hover:bg-gray-50'}`}
                        >
                          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect width="18" height="11" x="3" y="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>
                          <span className="text-sm font-medium">{t.lockedFor(parentName)}</span>
                        </button>
                        {isLockOpen && (
                          <div className={`mt-2 p-3 text-sm leading-6 rounded-xl ${isDarkMode ? 'bg-gray-900 text-gray-400' : 'bg-gray-100 text-gray-600'}`}>
                            {t.lockReason(parentName)}
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                )
              }

              return renderItemRow({
                codeItem: item.code,
                name: name,
                price: formatToman(item.price, langKey),
                on: isOn
              });
            })}
          </div>
        </section>

        {/* 2. Monthly Block */}
        <section className="flex flex-col gap-3">
          <div className="px-2">
            <h2 className={`text-xl font-bold ${textMain}`}>{t.blocks.monthly.title}</h2>
            <p className={`text-sm mt-1 ${textMuted}`}>{t.blocks.monthly.helper}</p>
          </div>
          <div className={`flex flex-col rounded-[2rem] border overflow-hidden shadow-sm ${cardBg} ${borderCol}`}>
            {planData.monthly.map((item) => (
              renderItemRow({
                codeItem: item.code,
                name: langKey === 'fa' ? item.nameFa : item.nameEn,
                price: `${formatToman(item.price, langKey)} ${langKey === 'fa' ? 'در ماه' : '/ month'}`,
                sub: t.minMonths(langKey === 'fa' ? toFarsiDigits(item.minMonths) : String(item.minMonths)),
                on: !offCodes.includes(item.code)
              })
            ))}
          </div>
        </section>

        {/* 3. Outcome Block (RaaS) */}
        <section className="flex flex-col gap-3">
          <div className="px-2">
            <h2 className={`text-xl font-bold ${textMain}`}>{t.blocks.outcome.title}</h2>
            <p className={`text-sm mt-1 ${textMuted}`}>{t.blocks.outcome.helper}</p>
          </div>
          <div className={`flex flex-col rounded-[2rem] border overflow-hidden shadow-sm ${cardBg} ${borderCol}`}>
            <div className={`p-5 text-sm leading-7 ${isDarkMode ? 'bg-gray-900/50 text-gray-300' : 'bg-gray-50 text-gray-700'}`}>
              <p className="font-medium mb-3">{t.outcomeExplainer}</p>
              <ul className={`list-none flex flex-col gap-2 text-xs leading-6 ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                {t.outcomeRules(langKey === 'fa' ? planData.outcome.unitFa : planData.outcome.unitEn).map((rule, idx) => (
                  <li key={idx} className="flex gap-2">
                    <span className="text-blue-500 font-bold">•</span> {rule}
                  </li>
                ))}
              </ul>
            </div>
            
            {renderItemRow({
              codeItem: planData.outcome.code,
              name: langKey === 'fa' ? planData.outcome.nameFa : planData.outcome.nameEn,
              price: `${langKey === 'fa' ? 'پایهٔ ماهانه:' : 'Base:'} ${formatToman(outcomeBase, langKey)}`,
              sub: `${langKey === 'fa' ? 'هر' : 'Per'} ${langKey === 'fa' ? planData.outcome.unitFa : planData.outcome.unitEn}: ${formatToman(outcomeFee, langKey)}`,
              on: !offCodes.includes(planData.outcome.code)
            })}

            <div className={`p-5 m-5 mt-0 rounded-xl border ${isDarkMode ? 'bg-blue-900/10 border-blue-900/30' : 'bg-blue-50/50 border-blue-100'}`}>
              <span className={`inline-block mb-3 px-2 py-0.5 rounded-md text-xs font-bold border ${isDarkMode ? 'border-gray-700 text-gray-300' : 'border-gray-300 text-gray-700'}`}>
                {t.exampleLabel}
              </span>
              <p className={`text-sm leading-7 mb-2 ${textMain}`}>
                {t.exampleCalc(
                  langKey === 'fa' ? toFarsiDigits(planData.outcome.exampleCount) : String(planData.outcome.exampleCount),
                  langKey === 'fa' ? planData.outcome.unitFa : planData.outcome.unitEn,
                  formatMoney(outcomeBase, langKey),
                  formatMoney(outcomeFee * planData.outcome.exampleCount, langKey),
                  formatToman(outcomeBase + (outcomeFee * planData.outcome.exampleCount), langKey)
                )}
              </p>
              <p className={`text-xs leading-6 ${textMuted}`}>{t.exampleNote}</p>
            </div>
          </div>
        </section>

        {/* 4. Your Costs */}
        <section className="flex flex-col gap-3">
          <div className="px-2">
            <h2 className={`text-xl font-bold ${textMain}`}>{t.blocks.costs.title}</h2>
            <p className={`text-sm mt-1 ${textMuted}`}>{t.blocks.costs.helper}</p>
          </div>
          <div className={`flex flex-col rounded-[2rem] border overflow-hidden shadow-sm ${cardBg} ${borderCol}`}>
            {planData.costs.map((c, i) => (
              <div key={i} className={`flex flex-col gap-1 p-5 border-b last:border-0 ${borderCol}`}>
                <span className={`text-base font-bold ${textMain}`}>{langKey === 'fa' ? c.nameFa : c.nameEn}</span>
                <span className={`text-sm font-medium ${isDarkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                  {c.min === c.max 
                    ? `${langKey === 'fa' ? 'حدود' : 'Approx.'} ${formatToman(c.min, langKey)} ${langKey === 'fa' ? 'در ماه' : '/ month'}`
                    : `${langKey === 'fa' ? 'حدود' : 'Approx.'} ${formatMoney(c.min, langKey)} ${langKey === 'fa' ? 'تا' : 'to'} ${formatToman(c.max, langKey)} ${langKey === 'fa' ? 'در ماه' : '/ month'}`
                  }
                </span>
              </div>
            ))}
          </div>
        </section>

        {/* Exits */}
        <section className="flex flex-col gap-4 mt-4">
          <a href="https://t.me/lisztomaniac" target="_blank" className="flex items-center justify-center h-14 w-full rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-base font-bold shadow-[0_4px_14px_0_rgba(37,99,235,0.39)] transition-all">
            {t.book}
          </a>
          <button className={`h-14 w-full rounded-xl border-2 text-base font-bold transition-all ${isDarkMode ? 'border-gray-700 text-gray-300 hover:bg-gray-800' : 'border-gray-300 text-gray-700 hover:bg-gray-100'}`}>
            {t.download}
          </button>
          <p className={`text-xs leading-6 text-center px-4 ${textMuted}`}>
            {t.snapshot}
          </p>
        </section>

      </div>

      {/* Sticky Totals Bar */}
      <div className={`fixed bottom-0 inset-x-0 z-40 border-t backdrop-blur-xl px-4 py-4 md:py-6 shadow-[0_-10px_40px_rgba(0,0,0,0.1)] ${isDarkMode ? 'bg-[#0a0a0a]/90 border-gray-800' : 'bg-white/90 border-gray-200'}`}>
        <div className="max-w-2xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex w-full md:w-auto items-center justify-between md:gap-12">
            <div className="flex flex-col gap-1">
              <span className={`text-xs font-medium ${textMuted}`}>{t.toStart}</span>
              <span className={`text-xl md:text-2xl font-black ${textMain}`}>
                {formatToman(totals.toStart, langKey)}
              </span>
            </div>
            <div className="flex flex-col gap-1 text-end md:text-start">
              <span className={`text-xs font-medium ${textMuted}`}>{t.typical}</span>
              <span className={`text-base md:text-lg font-bold ${isDarkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                {formatToman(totals.typicalMonth, langKey)}
              </span>
            </div>
          </div>
          <a href="https://t.me/lisztomaniac" target="_blank" className="flex items-center justify-center w-full md:w-auto h-12 md:h-14 px-8 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-base font-bold shadow-[0_4px_14px_0_rgba(37,99,235,0.39)] transition-all shrink-0">
            {t.book}
          </a>
        </div>
      </div>
    </main>
  );
}

export default function PlanPage() {
  return (
    <Suspense fallback={<div className="min-h-screen flex items-center justify-center bg-gray-100 dark:bg-[#050505] text-gray-900 dark:text-gray-100 font-bold font-vazirmatn text-sm">در حال بارگذاری پلن...</div>}>
      <PlanPageContent />
    </Suspense>
  );
}