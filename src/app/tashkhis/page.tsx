'use client';

import { useState, useMemo, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useTheme } from '@/context/ThemeContext';
import { WizardShell, OptionRow } from '@/components/WizardShell';
// فرض می‌کنیم کلاینت Supabase را قبلاً در این مسیر ایجاد کرده‌اید. اگر مسیر متفاوت است، آن را اصلاح کنید:
import { supabase } from '@/lib/supabase';

// --- Type Definitions ---
type Option = { id: string; label: string; hint?: string };
type StepData = { title: string; hint?: string; options: Option[] };
type ChoiceQuestion = { id: string; question: string; hint?: string; options: Option[] };

type ReportData = {
  diagnosisTitle: string;
  diagnosisText: string;
  solutionTitle: string;
  solutions: string[];
  hookTitle: string;
  hookText: string;
};

type LanguageData = {
  btnNext: string;
  btnBuildPlan: string;
  btnShowResults: string;
  limitReached: string;
  q1: StepData;
  q2_G1: StepData;
  q2_G2: StepData;
  q3_Standard: StepData;
  q3_G4: StepData;
  q4_SB: StepData;
  q4_Org: StepData;
  q5_SB: StepData;
  q5_Org: StepData;
  insight: {
    sb: (problem: string) => string;
    org: (problem: string) => string;
    g3: (problem: string) => string;
  };
  q6_SB: StepData;
  q6_G3: StepData;
  q6_Org: StepData;
  q7_SB: StepData;
  q7_G3: StepData;
  q7_Org: {
    invoice: ChoiceQuestion;
    decisionMakers: ChoiceQuestion;
    timeline: ChoiceQuestion;
    accounting: ChoiceQuestion;
  };
  q8: {
    budgetQuestion: string;
    budgetHint: string;
    budgetG1: Option[];
    budgetG3G4: Option[];
    budgetOrg: Option[];
    startQuestion: string;
    startOptions: Option[];
    cityQuestion: string;
    cityOptions: Option[];
  };
  q9: {
    title: string;
    subtitle: string;
    nameLabel: string;
    phoneLabel: string;
    orgNameLabel: string;
    whyPhoneTitle: string;
    whyPhoneDesc: string;
  };
  result: {
    scoreTitle: string;
    scoreSubtitle: string;
    weakestTitle: string;
    pillars: string[];
    reportSectionTitle: string;
    btnTelegram: string;
    btnWhatsapp: string;
    ctaNote: string;
    reports: {
      leads: ReportData;
      retention: ReportData;
      systems: ReportData;
      foundation: ReportData;
    };
  };
};

const wizardData: Record<'fa' | 'en', LanguageData> = {
  fa: {
    btnNext: "ادامه",
    btnBuildPlan: "ساخت پلن من",
    btnShowResults: "تحلیل و دیدن پلن",
    limitReached: "به سقف رسیده‌اید. برای انتخاب مورد دیگر، یکی را بردارید.",
    q1: {
      title: "کدام توصیف به شما نزدیک‌تر است؟",
      hint: "این پاسخ فقط برای تنظیم سؤال‌های بعدی است.",
      options: [
        { id: 'G1', label: "صاحب کسب‌وکار کوچک هستم", hint: "۱ تا ۱۹ نفر کارکنان" },
        { id: 'G2', label: "مدیر یا کارمند سازمان هستم", hint: "۲۰ تا ۲۰۰ نفر کارکنان" },
        { id: 'G3', label: "در حال راه‌اندازی کسب‌وکارم", hint: "ایده دارم یا تازه شروع کرده‌ام" },
        { id: 'G4', label: "برای خودم کار می‌کنم", hint: "پزشک، مشاور، طراح، فریلنسر" },
      ]
    },
    q2_G1: {
      title: "نقش شما در این کسب‌وکار چیست؟",
      options: [
        { id: 'R-OWN', label: "صاحب کسب‌وکار هستم" },
        { id: 'R-STF', label: "برای صاحب کسب‌وکار کار می‌کنم" },
        { id: 'R-PRT', label: "همسر یا شریک صاحب کسب‌وکار هستم" }
      ]
    },
    q2_G2: {
      title: "نقش شما در سازمان چیست؟",
      hint: "نقش شما فقط جمله‌بندی و ترتیب سؤال‌ها را تغییر می‌دهد. قیمت برای همهٔ همکاران شما یکی است.",
      options: [
        { id: 'R-CEO', label: "مالک یا مدیرعامل" },
        { id: 'R-OPS', label: "مدیر عملیات" },
        { id: 'R-SAL', label: "مدیر فروش یا بازاریابی" },
        { id: 'R-HR', label: "مدیر منابع انسانی" },
        { id: 'R-IT', label: "مدیر فناوری یا دیجیتال" },
        { id: 'R-FIN', label: "مدیر مالی" }
      ]
    },
    q3_Standard: {
      title: "حوزهٔ فعالیت کسب‌وکارتان کدام است؟",
      options: [
        { id: 'I-MED', label: "پزشکی و دندانپزشکی" },
        { id: 'I-BEA', label: "زیبایی و آرایشگاه" },
        { id: 'I-RES', label: "رستوران و کافه" },
        { id: 'I-SHO', label: "فروشگاه" },
        { id: 'I-ECO', label: "فروشگاه اینترنتی" },
        { id: 'I-EDU', label: "مدرسه و آموزشگاه" },
        { id: 'I-REA', label: "املاک" },
        { id: 'I-PRO', label: "خدمات حرفه‌ای", hint: "حقوقی، حسابداری، مشاوره" },
        { id: 'I-MAN', label: "تولید و پخش" },
        { id: 'I-TOU', label: "گردشگری و هتل" },
        { id: 'I-CAR', label: "خدمات خودرو" },
        { id: 'I-BUI', label: "ساختمان و خدمات ساختمانی" },
        { id: 'I-OTH', label: "سایر" }
      ]
    },
    q3_G4: {
      title: "حرفهٔ شما کدام است؟",
      options: [
        { id: 'P-MED', label: "پزشکی و درمان" },
        { id: 'P-LAW', label: "حقوقی" },
        { id: 'P-CON', label: "مشاوره" },
        { id: 'P-DES', label: "طراحی" },
        { id: 'P-EDU', label: "آموزش" },
        { id: 'P-OTH', label: "سایر" }
      ]
    },
    q4_SB: {
      title: "مهم‌ترین هدف شما برای کسب‌وکارتان چیست؟",
      hint: "تا ۲ مورد. بر اساس نقش شما، گزینهٔ رایج را از قبل انتخاب کرده‌ایم. می‌توانید عوضش کنید.",
      options: [
        { id: 'O-NEW', label: "مشتری جدید بیشتر" },
        { id: 'O-REP', label: "مشتری تکراری بیشتر" },
        { id: 'O-ECO', label: "فروش اینترنتی" },
        { id: 'O-TIM', label: "صرفه‌جویی در زمان" },
        { id: 'O-PRO', label: "حرفه‌ای‌تر دیده شدن" },
        { id: 'O-NUM', label: "شناخت اعداد کسب‌وکار", hint: "عددهای کسب‌وکارم را بدانم" }
      ]
    },
    q4_Org: {
      title: "مهم‌ترین هدف‌های سازمانتان کدام‌اند؟",
      hint: "تا ۲ مورد. بر اساس نقش شما، گزینهٔ رایج را از قبل انتخاب کرده‌ایم. می‌توانید عوضش کنید.",
      options: [
        { id: 'O-GRO', label: "رشد فروش" },
        { id: 'O-ORG', label: "نظم بیشتر، آشفتگی کمتر" },
        { id: 'O-DAT', label: "داده برای تصمیم‌گیری" },
        { id: 'O-HIR', label: "استخدام بهتر" },
        { id: 'O-MAN', label: "کار دستی کمتر" }
      ]
    },
    q5_SB: {
      title: "بزرگ‌ترین مشکل‌های کسب‌وکارتان کدام‌اند؟",
      hint: "تا ۳ مورد. مشکل‌هایی که برای نقش شما رایج‌ترند، اول آمده‌اند.",
      options: [
        { id: 'P-NEW', label: "مشتری جدید کافی نیست" },
        { id: 'P-FOL', label: "سرنخ‌ها در پیگیری گم می‌شوند" },
        { id: 'P-NO_SHO', label: "نوبت خالی یا غیبت مشتری" },
        { id: 'P-SEO', label: "در اینترنت پیدا نمی‌شوم" },
        { id: 'P-IG', label: "اینستاگرام فروش نمی‌آورد" },
        { id: 'P-RET', label: "مشتری‌ها برنمی‌گردند" },
        { id: 'P-CONV', label: "بازدید هست، سفارش کم است", hint: "برای فروشگاه اینترنتی" },
        { id: 'P-MAN', label: "کار دستی خیلی زیاد است" },
        { id: 'P-NUM', label: "اعداد کسب‌وکار را نمی‌دانم" },
        { id: 'P-FAQ', label: "پاسخ به سؤال‌های تکراری وقت می‌گیرد" },
        { id: 'P-PRO', label: "حرفه‌ای دیده نمی‌شوم" },
        { id: 'P-START', label: "نمی‌دانم از کجا شروع کنم" }
      ]
    },
    q5_Org: {
      title: "بزرگ‌ترین مشکل‌های سازمانتان کدام‌اند؟",
      hint: "تا ۳ مورد. مشکل‌هایی که برای نقش شما رایج‌ترند، اول آمده‌اند.",
      options: [
        { id: 'P-ORG', label: "کارها بی‌نظم است" },
        { id: 'P-NUM', label: "برای تصمیم‌گیری عدد نداریم" },
        { id: 'P-DEP', label: "کار به چند نفر وابسته است" },
        { id: 'P-HIR', label: "استخدام کند یا ضعیف است" },
        { id: 'P-SYS', label: "سیستم‌ها به هم وصل نیستند" },
        { id: 'P-ACC', label: "فروش و حسابداری جدا هستند", hint: "سپیدار، هلو، همکاران‌سیستم" },
        { id: 'P-MAN', label: "کار دستی خیلی زیاد است" },
        { id: 'P-FAQ', label: "پشتیبانی شلوغ است" },
        { id: 'P-LEAD', label: "سرنخ فروش کافی نیست" },
        { id: 'P-FOL', label: "سرنخ‌ها در پیگیری گم می‌شوند" },
        { id: 'P-START', label: "نمی‌دانم از کجا شروع کنم" }
      ]
    },
    insight: {
      sb: (p) => `شما «${p}» را بزرگ‌ترین مشکل کسب‌وکارتان دانستید. چند سؤال کوتاه مانده تا پلن را بر همین پایه بسازیم.`,
      org: (p) => `«${p}» مهم‌ترین موضوع شما در سازمانتان است. چند سؤال کوتاه دیگر برای ساخت پلن لازم است.`,
      g3: (p) => `شروع کار با «${p}» سخت شده. چند سؤال دیگر مانده تا اولین مسیرها را بسازیم.`,
    },
    q6_SB: {
      title: "از این‌ها چه چیزی دارید؟",
      hint: "هر چه دارید را علامت بزنید. اگر چیزی ندارید، ادامه دهید.",
      options: [
        { id: 'A-WEB', label: "وب‌سایت" },
        { id: 'A-ECO', label: "فروشگاه اینترنتی" },
        { id: 'A-BOK', label: "سیستم نوبت‌دهی" },
        { id: 'A-IG', label: "صفحهٔ اینستاگرام" },
        { id: 'A-MAP', label: "ثبت روی نقشه", hint: "نشان، بلد، گوگل‌مپ" },
        { id: 'A-CRM', label: "فهرست مشتریان یا CRM" },
      ]
    },
    q6_G3: {
      title: "از این‌ها چه چیزی آماده است؟",
      hint: "مواردی که آماده کرده‌اید را انتخاب کنید.",
      options: [
        { id: 'R-NAM', label: "نام کسب‌وکار" },
        { id: 'R-LOG', label: "لوگو" },
        { id: 'R-LOC', label: "مکان کار" },
        { id: 'R-PRD', label: "محصولات یا خدمات" },
      ]
    },
    q6_Org: {
      title: "سازمان شما اکنون از چه سیستم‌هایی استفاده می‌کند؟",
      hint: "هر موردی که فعال است را انتخاب کنید.",
      options: [
        { id: 'S-CRM', label: "CRM" },
        { id: 'S-XLS', label: "اکسل" },
        { id: 'S-MSG', label: "پیام‌رسان‌ها" },
      ]
    },
    q7_SB: {
      title: "مشتری‌هایتان از چه راهی می‌خرند؟",
      hint: "می‌توانید چند گزینه انتخاب کنید.",
      options: [
        { id: 'C-INP', label: "حضوری" },
        { id: 'C-PHN', label: "تلفنی" },
        { id: 'C-IG', label: "دایرکت اینستاگرام" },
        { id: 'C-WEB', label: "وب‌سایت" },
        { id: 'C-MKT', label: "بازارچه‌های اینترنتی", hint: "دیوار، ترب، دیجی‌کالا، باسلام" },
      ]
    },
    q7_G3: {
      title: "می‌خواهید از چه راهی بفروشید؟",
      hint: "می‌توانید چند گزینه انتخاب کنید.",
      options: [
        { id: 'C-INP', label: "حضوری" },
        { id: 'C-PHN', label: "تلفنی" },
        { id: 'C-IG', label: "دایرکت اینستاگرام" },
        { id: 'C-WEB', label: "وب‌سایت" },
        { id: 'C-MKT', label: "بازارچه‌های اینترنتی", hint: "دیوار، ترب، دیجی‌کالا، باسلام" },
      ]
    },
    q7_Org: {
      invoice: {
        id: 'invoice',
        question: "فاکتور رسمی لازم دارید؟",
        hint: "اگر فاکتور رسمی لازم است، در پلن یادداشتی برای آن می‌گذاریم.",
        options: [
          { id: 'yes', label: "بله" },
          { id: 'no', label: "خیر" },
        ]
      },
      decisionMakers: {
        id: 'decisionMakers',
        question: "چند نفر در تصمیم‌گیری نقش دارند؟",
        options: [
          { id: '1', label: "فقط خودم" },
          { id: '2-3', label: "۲ تا ۳ نفر" },
          { id: '3+', label: "بیش از ۳ نفر" },
        ]
      },
      timeline: {
        id: 'timeline',
        question: "زمان‌بندی شما چیست؟",
        options: [
          { id: 'quarter', label: "همین فصل" },
          { id: '6months', label: "تا ۶ ماه آینده" },
          { id: 'exploring', label: "فقط بررسی می‌کنیم" },
        ]
      },
      accounting: {
        id: 'accounting',
        question: "نرم‌افزار حسابداری شما کدام است؟",
        options: [
          { id: 'sepidar', label: "سپیدار" },
          { id: 'holoo', label: "هلو" },
          { id: 'hamkaran', label: "همکاران‌سیستم" },
          { id: 'other', label: "نرم‌افزار دیگر" },
          { id: 'none', label: "ندارم" },
        ]
      }
    },
    q8: {
      budgetQuestion: "برای شروع، چه بودجه‌ای در نظر دارید؟",
      budgetHint: "این عدد فقط برای تقسیم پلن به فاز است. اگر پلن از بودجه بیشتر شد، فاز ۱ را در حد بودجه می‌نویسیم و بقیه را به فاز ۲ می‌بریم.",
      budgetG1: [
        { id: 'B1', label: "کمتر از ۱۰ میلیون تومان" },
        { id: 'B2', label: "۱۰ تا ۳۰ میلیون تومان" },
        { id: 'B3', label: "۳۰ تا ۸۰ میلیون تومان" },
        { id: 'B4', label: "بیشتر از ۸۰ میلیون تومان" },
      ],
      budgetG3G4: [
        { id: 'B1', label: "کمتر از ۵ میلیون تومان" },
        { id: 'B2', label: "۵ تا ۱۵ میلیون تومان" },
        { id: 'B3', label: "۱۵ تا ۴۰ میلیون تومان" },
        { id: 'B4', label: "بیشتر از ۴۰ میلیون تومان" },
      ],
      budgetOrg: [
        { id: 'B1', label: "کمتر از ۵۰ میلیون تومان" },
        { id: 'B2', label: "۵۰ تا ۱۵۰ میلیون تومان" },
        { id: 'B3', label: "۱۵۰ تا ۴۰۰ میلیون تومان" },
        { id: 'B4', label: "بیشتر از ۴۰۰ میلیون تومان" },
      ],
      startQuestion: "چه زمانی می‌خواهید شروع کنید؟",
      startOptions: [
        { id: 'this_month', label: "همین ماه" },
        { id: '3_months', label: "تا ۳ ماه دیگر" },
        { id: 'exploring', label: "فقط بررسی می‌کنم" },
      ],
      cityQuestion: "کسب‌وکار شما در کدام شهر است؟",
      cityOptions: [
        { id: 'tehran', label: "تهران" },
        { id: 'other', label: "شهر دیگر" },
      ]
    },
    q9: {
      title: "گزارش شما آماده است",
      subtitle: "برای دیدن تحلیل اختصاصی و پلن راهکارها، نام و شماره موبایل‌تان را وارد کنید.",
      nameLabel: "نام شما",
      phoneLabel: "شماره موبایل",
      orgNameLabel: "نام سازمان یا کسب‌وکار",
      whyPhoneTitle: "چرا شماره موبایل؟",
      whyPhoneDesc: "شماره شما فقط برای نگه‌داشتن و ساخت لینک اختصاصی پلن لازم است تا بعداً بتوانید به آن برگردید. ما پیامک تبلیغاتی نمی‌فرستیم."
    },
    result: {
      scoreTitle: "امتیاز سلامت کسب‌وکار",
      scoreSubtitle: "از ۱۰۰",
      weakestTitle: "ضعیف‌ترین بخش شما:",
      pillars: ["تحلیل رشد", "سیستم‌سازی", "اتوماسیون و هوش مصنوعی", "راهکارهای دیجیتال", "مارکتینگ نتیجه‌محور", "دیده‌شدن و برند"],
      reportSectionTitle: "تحلیل اختصاصی و راهکار رویان",
      btnTelegram: "دریافت پلن در تلگرام",
      btnWhatsapp: "دریافت پلن در واتس‌اپ",
      ctaNote: "این تنها یک نمای کلی از معماری راه‌حل شماست. برای دریافت فایل PDF شامل استراتژی دقیق، زمان‌بندی و برآورد هزینه‌ها روی یکی از دکمه‌های زیر کلیک کنید.",
      reports: {
        leads: {
          diagnosisTitle: "کالبدشکافی نشتی سرنخ‌ها",
          diagnosisText: "وقتی ورودی سرنخ (Lead) کم است یا اینستاگرام شما تبدیل به فروش نمی‌شود، شما در حال از دست دادن سهم بازار هستید. مشکل اصلی معمولاً نبود یک «قیف فروش» مشخص و اتکا به روش‌های سنتی جذب است.",
          solutionTitle: "پکیج پیشنهادی: موتور فروش",
          solutions: [
            "راه‌اندازی قیف جذب سرنخ (Landing + OTP Form)",
            "اتوماسیون پاسخ‌گویی دایرکت اینستاگرام و هدایت به سایت",
            "مدیریت کمپین‌های نتیجه‌محور (یکتانت/تبلیغات بومی)"
          ],
          hookTitle: "مدل همکاری: پرداخت برای سرنخ تأییدشده",
          hookText: "در این مدل شما هزینه اصلی را تنها به ازای هر «سرنخ تأییدشده پیامکی (U1)» پرداخت می‌کنید. ریسک تبلیغات بی‌هدف به صفر می‌رسد."
        },
        retention: {
          diagnosisTitle: "کالبدشکافی ریزش مشتریان",
          diagnosisText: "وقتی نوبت‌ها خالی می‌مانند یا مشتری فراموش می‌کند مراجعه کند، شما نه تنها درآمد آن ساعت را از دست می‌دهید، بلکه هزینه جذب آن مشتری هم سوخت می‌شود. مشکل اصلی نبودِ سیستم یادآوری خودکار و چرخه بازگشت است.",
          solutionTitle: "پکیج پیشنهادی: پر کردن تقویم / بازگشت مشتری",
          solutions: [
            "پیاده‌سازی سیستم نوبت‌دهی آنلاین یا باشگاه مشتریان",
            "اتصال به پنل پیامکی برای یادآوری خودکار و پیامک‌های بازگشتی",
            "کمپین‌های پیامکی مناسبتی برای لیست مشتریان قبلی"
          ],
          hookTitle: "مدل همکاری: پرداخت برای نتیجه نهایی",
          hookText: "شما بخش عمده هزینه را فقط به ازای «نوبت‌های رزرو شده (U2)» یا «خریدهای مجدد از طریق کد تخفیف (U5)» پرداخت می‌کنید."
        },
        systems: {
          diagnosisTitle: "کالبدشکافی آشفتگی عملیاتی",
          diagnosisText: "وابستگی شدید کسب‌وکار به چند نفر و کار دستی زیاد، مانع مقیاس‌پذیری شماست. وقتی سیستم‌ها به هم متصل نیستند، زمان تیم شما صرف کارهای تکراری (مثل انتقال دستی اطلاعات یا پاسخ به سؤالات تکراری) می‌شود.",
          solutionTitle: "پکیج پیشنهادی: سامان‌دادن به خانه",
          solutions: [
            "طراحی و استقرار CRM بومی (دیدار/پیام‌گستر) با اتوماسیون",
            "توسعه پایپ‌لاین‌های n8n برای حذف کامل انتقال دستی دیتا",
            "توسعه چت‌بات‌های هوش مصنوعی (RAG) برای پاسخ‌گویی خودکار"
          ],
          hookTitle: "تضمین پذیرش سازمانی",
          hookText: "سیستم‌سازی بدون آموزش بی‌فایده است. تمرکز ما در این پلن، فراتر از پیاده‌سازی فنی، روی آموزش پرسنل و یکپارچه‌سازی فرآیندهاست."
        },
        foundation: {
          diagnosisTitle: "کالبدشکافی زیرساخت دیجیتال",
          diagnosisText: "نداشتن حضور حرفه‌ای در فضای وب یا نداشتن داده‌های دقیق برای تصمیم‌گیری، باعث می‌شود در تاریکی حرکت کنید و در برابر رقبا غیرحرفه‌ای به نظر برسید.",
          solutionTitle: "پکیج پیشنهادی: بسته راه‌اندازی / شناخت اعداد",
          solutions: [
            "توسعه وب‌سایت سازمانی یا فروشگاهی با استانداردهای پرفورمنس",
            "راه‌اندازی داشبوردهای هوش تجاری (BI) متصل به دیتابیس شما",
            "ثبت در نقشه‌ها و پایه‌ریزی ساختار سئوی تکنیکال"
          ],
          hookTitle: "شفافیت مطلق در خروجی",
          hookText: "در این مدل با تعرفه ثابت (Fixed) یا ماهانه، شما دقیقاً می‌دانید چه چیزی را، با چه کیفیتی و در چه تاریخی تحویل می‌گیرید."
        }
      }
    }
  },
  en: {
    btnNext: "Continue",
    btnBuildPlan: "Analyze & Build Plan",
    btnShowResults: "View Diagnostics",
    limitReached: "Limit reached. To choose another option, deselect one.",
    q1: {
      title: "Which best describes you?",
      hint: "This helps us tailor the following questions.",
      options: [
        { id: 'G1', label: "Small business owner", hint: "1–19 employees" },
        { id: 'G2', label: "Organization manager/employee", hint: "20–200 employees" },
        { id: 'G3', label: "Starting a new business", hint: "I have an idea or just launched" },
        { id: 'G4', label: "I work for myself", hint: "Doctor, consultant, designer, freelancer" },
      ]
    },
    q2_G1: {
      title: "What is your role in this business?",
      options: [
        { id: 'R-OWN', label: "I am the owner" },
        { id: 'R-STF', label: "I work for the owner" },
        { id: 'R-PRT', label: "I am the owner's partner or spouse" }
      ]
    },
    q2_G2: {
      title: "What is your role in the organization?",
      hint: "Your role only changes the wording. The pricing is the same for everyone.",
      options: [
        { id: 'R-CEO', label: "Owner or CEO" },
        { id: 'R-OPS', label: "Operations Manager" },
        { id: 'R-SAL', label: "Sales or Marketing Manager" },
        { id: 'R-HR', label: "HR Manager" },
        { id: 'R-IT', label: "IT or Digital Manager" },
        { id: 'R-FIN', label: "Finance Manager" }
      ]
    },
    q3_Standard: {
      title: "What is your business industry?",
      options: [
        { id: 'I-MED', label: "Medical & Dental" },
        { id: 'I-BEA', label: "Beauty & Salons" },
        { id: 'I-RES', label: "Restaurants & Cafés" },
        { id: 'I-SHO', label: "Retail Shops" },
        { id: 'I-ECO', label: "E-Commerce / Online Store" },
        { id: 'I-EDU', label: "Schools & Institutes" },
        { id: 'I-REA', label: "Real Estate" },
        { id: 'I-PRO', label: "Professional Services", hint: "Legal, Accounting, Consulting" },
        { id: 'I-MAN', label: "Manufacturing & Distribution" },
        { id: 'I-TOU', label: "Tourism & Hotels" },
        { id: 'I-CAR', label: "Car Services" },
        { id: 'I-BUI', label: "Construction & Building" },
        { id: 'I-OTH', label: "Other" }
      ]
    },
    q3_G4: {
      title: "What is your profession?",
      options: [
        { id: 'P-MED', label: "Medical & Healthcare" },
        { id: 'P-LAW', label: "Legal" },
        { id: 'P-CON', label: "Consulting" },
        { id: 'P-DES', label: "Design" },
        { id: 'P-EDU', label: "Education" },
        { id: 'P-OTH', label: "Other" }
      ]
    },
    q4_SB: {
      title: "What is your main goal for your business?",
      hint: "Up to 2. Based on your role, we have pre-selected common goals. You can change them.",
      options: [
        { id: 'O-NEW', label: "More new customers" },
        { id: 'O-REP', label: "More repeat customers" },
        { id: 'O-ECO', label: "Sell online" },
        { id: 'O-TIM', label: "Save time" },
        { id: 'O-PRO', label: "Look more professional" },
        { id: 'O-NUM', label: "Know my numbers", hint: "Understand business metrics" }
      ]
    },
    q4_Org: {
      title: "What are the main goals for your organization?",
      hint: "Up to 2. Based on your role, we have pre-selected common goals. You can change them.",
      options: [
        { id: 'O-GRO', label: "Grow sales" },
        { id: 'O-ORG', label: "Less chaos, more order" },
        { id: 'O-DAT', label: "Data for decisions" },
        { id: 'O-HIR', label: "Better hiring" },
        { id: 'O-MAN', label: "Less manual work" }
      ]
    },
    q5_SB: {
      title: "What are the biggest problems in your business?",
      hint: "Up to 3. Problems most common for your role are listed first.",
      options: [
        { id: 'P-NEW', label: "Not enough new customers" },
        { id: 'P-FOL', label: "Leads lost in follow-up" },
        { id: 'P-NO_SHO', label: "Empty slots or no-shows" },
        { id: 'P-SEO', label: "Hard to find online" },
        { id: 'P-IG', label: "Instagram not selling" },
        { id: 'P-RET', label: "Customers don't come back" },
        { id: 'P-CONV', label: "Visits, but few orders", hint: "For online stores" },
        { id: 'P-MAN', label: "Too much manual work" },
        { id: 'P-NUM', label: "Don't know my numbers" },
        { id: 'P-FAQ', label: "Support takes too much time" },
        { id: 'P-PRO', label: "Looks unprofessional" },
        { id: 'P-START', label: "Not sure where to start" }
      ]
    },
    q5_Org: {
      title: "What are the biggest problems in your organization?",
      hint: "Up to 3. Problems most common for your role are listed first.",
      options: [
        { id: 'P-ORG', label: "Things are chaotic" },
        { id: 'P-NUM', label: "No data for decisions" },
        { id: 'P-DEP', label: "Depends on a few people" },
        { id: 'P-HIR', label: "Hiring is slow or poor" },
        { id: 'P-SYS', label: "Disconnected systems" },
        { id: 'P-ACC', label: "Sales & accounting disconnected", hint: "Sepidar, Holoo, etc." },
        { id: 'P-MAN', label: "Too much manual work" },
        { id: 'P-FAQ', label: "Support is overloaded" },
        { id: 'P-LEAD', label: "Not enough sales leads" },
        { id: 'P-FOL', label: "Leads lost in follow-up" },
        { id: 'P-START', label: "Not sure where to start" }
      ]
    },
    insight: {
      sb: (p) => `You identified "${p}" as your biggest challenge. Just a few quick questions left to tailor your plan around this.`,
      org: (p) => `"${p}" is your top priority. A few short questions remain to structure your organization's roadmap.`,
      g3: (p) => `Starting out with "${p}" can be tough. A few more questions to map your launch path.`,
    },
    q6_SB: {
      title: "What do you already have?",
      hint: "Select everything you currently have. If none, simply continue.",
      options: [
        { id: 'A-WEB', label: "Website" },
        { id: 'A-ECO', label: "Online store" },
        { id: 'A-BOK', label: "Booking system" },
        { id: 'A-IG', label: "Instagram page" },
        { id: 'A-MAP', label: "Map listing", hint: "Neshan, Balad, Google Maps" },
        { id: 'A-CRM', label: "Customer list or CRM" },
      ]
    },
    q6_G3: {
      title: "What is already ready?",
      hint: "Check the items you have prepared so far.",
      options: [
        { id: 'R-NAM', label: "Business name" },
        { id: 'R-LOG', label: "Logo" },
        { id: 'R-LOC', label: "Physical location" },
        { id: 'R-PRD', label: "Products or services" },
      ]
    },
    q6_Org: {
      title: "Which systems does your organization currently use?",
      hint: "Select all active tools.",
      options: [
        { id: 'S-CRM', label: "CRM" },
        { id: 'S-XLS', label: "Excel" },
        { id: 'S-MSG', label: "Messengers" },
      ]
    },
    q7_SB: {
      title: "Where do your customers buy from you?",
      hint: "Select all applicable channels.",
      options: [
        { id: 'C-INP', label: "In person" },
        { id: 'C-PHN', label: "By phone" },
        { id: 'C-IG', label: "Instagram DM" },
        { id: 'C-WEB', label: "Website" },
        { id: 'C-MKT', label: "Marketplaces", hint: "Divar, Torob, Digikala, Basalam" },
      ]
    },
    q7_G3: {
      title: "Where do you plan to sell?",
      hint: "Select all intended channels.",
      options: [
        { id: 'C-INP', label: "In person" },
        { id: 'C-PHN', label: "By phone" },
        { id: 'C-IG', label: "Instagram DM" },
        { id: 'C-WEB', label: "Website" },
        { id: 'C-MKT', label: "Marketplaces", hint: "Divar, Torob, Digikala, Basalam" },
      ]
    },
    q7_Org: {
      invoice: {
        id: 'invoice',
        question: "Do you require an official tax invoice?",
        hint: "If yes, we will include a note regarding official invoicing in your plan.",
        options: [
          { id: 'yes', label: "Yes" },
          { id: 'no', label: "No" },
        ]
      },
      decisionMakers: {
        id: 'decisionMakers',
        question: "How many people are involved in the decision?",
        options: [
          { id: '1', label: "Just me" },
          { id: '2-3', label: "2 to 3 people" },
          { id: '3+', label: "More than 3 people" },
        ]
      },
      timeline: {
        id: 'timeline',
        question: "What is your expected timeline?",
        options: [
          { id: 'quarter', label: "This quarter" },
          { id: '6months', label: "Within 6 months" },
          { id: 'exploring', label: "Just exploring" },
        ]
      },
      accounting: {
        id: 'accounting',
        question: "Which accounting software do you use?",
        options: [
          { id: 'sepidar', label: "Sepidar" },
          { id: 'holoo', label: "Holoo" },
          { id: 'hamkaran', label: "Hamkaran System" },
          { id: 'other', label: "Other software" },
          { id: 'none', label: "None" },
        ]
      }
    },
    q8: {
      budgetQuestion: "What initial budget range do you have in mind?",
      budgetHint: "Used strictly to phase your plan. If the full plan exceeds your budget, Phase 1 will fit your budget and the rest moves to Phase 2.",
      budgetG1: [
        { id: 'B1', label: "Under 10M Toman" },
        { id: 'B2', label: "10M – 30M Toman" },
        { id: 'B3', label: "30M – 80M Toman" },
        { id: 'B4', label: "Over 80M Toman" },
      ],
      budgetG3G4: [
        { id: 'B1', label: "Under 5M Toman" },
        { id: 'B2', label: "5M – 15M Toman" },
        { id: 'B3', label: "15M – 40M Toman" },
        { id: 'B4', label: "Over 40M Toman" },
      ],
      budgetOrg: [
        { id: 'B1', label: "Under 50M Toman" },
        { id: 'B2', label: "50M – 150M Toman" },
        { id: 'B3', label: "150M – 400M Toman" },
        { id: 'B4', label: "Over 400M Toman" },
      ],
      startQuestion: "When do you want to start?",
      startOptions: [
        { id: 'this_month', label: "This month" },
        { id: '3_months', label: "Within 3 months" },
        { id: 'exploring', label: "Just exploring" },
      ],
      cityQuestion: "Which city is your business located in?",
      cityOptions: [
        { id: 'tehran', label: "Tehran" },
        { id: 'other', label: "Other city" },
      ]
    },
    q9: {
      title: "Your Report is Ready",
      subtitle: "Enter your name and mobile number to see your diagnostic analysis.",
      nameLabel: "Your Name",
      phoneLabel: "Mobile Number",
      orgNameLabel: "Organization Name",
      whyPhoneTitle: "Why do we need this?",
      whyPhoneDesc: "We use your number solely to generate a dedicated link for your plan so you can return to it later. We will not send you promotional SMS."
    },
    result: {
      scoreTitle: "Business Health Score",
      scoreSubtitle: "out of 100",
      weakestTitle: "Weakest Pillar:",
      pillars: ["Growth Analysis", "Systematization", "AI & Automation", "Digital Solutions", "Performance Marketing", "Visibility & Brand"],
      reportSectionTitle: "Diagnostic Analysis & Solution",
      btnTelegram: "Get the Plan via Telegram",
      btnWhatsapp: "Get the Plan via WhatsApp",
      ctaNote: "This is a high-level overview. Message me to receive your full PDF plan including exact timelines, base fees, and per-result pricing.",
      reports: {
        leads: {
          diagnosisTitle: "Lead Generation Leak",
          diagnosisText: "When lead inflow is low or Instagram fails to convert, you are losing market share. The core issue is typically the lack of a structured 'Sales Funnel' and relying on passive acquisition.",
          solutionTitle: "Proposed Package: Sales Engine",
          solutions: [
            "Build a robust Lead-Gen Funnel (Landing + OTP Form)",
            "Automate Instagram DMs and direct to web capture",
            "Manage performance-based ad campaigns"
          ],
          hookTitle: "Collaboration Model: Pay per Verified Lead",
          hookText: "In this model, you only pay the main fee for each 'Verified SMS Lead (U1)'. The risk of untargeted advertising drops to zero."
        },
        retention: {
          diagnosisTitle: "Customer Retention Leak",
          diagnosisText: "When slots remain empty or customers forget to return, you not only lose that hour's revenue but also burn the original acquisition cost. The root cause is the absence of an automated recall system.",
          solutionTitle: "Proposed Package: Fill the Calendar",
          solutions: [
            "Implement an online booking system or loyalty club",
            "Integrate SMS panels for automated reminders",
            "Run event-based SMS campaigns for previous customers"
          ],
          hookTitle: "Collaboration Model: Pay per Outcome",
          hookText: "You pay the bulk of the cost exclusively for 'Booked Appointments (U2)' or 'Redeemed Coupons (U5)'."
        },
        systems: {
          diagnosisTitle: "Operational Chaos Leak",
          diagnosisText: "Heavy reliance on a few individuals and manual work limits your scalability. When systems aren't connected, your team's time is wasted on repetitive tasks and manual data entry.",
          solutionTitle: "Proposed Package: Get the House in Order",
          solutions: [
            "Design and deploy localized CRM with automations",
            "Develop n8n pipelines to eliminate manual data transfers",
            "Deploy AI chatbots (RAG) for automated support"
          ],
          hookTitle: "Organizational Adoption Guarantee",
          hookText: "Systematization is useless without training. Our focus goes beyond technical implementation to staff onboarding and process integration."
        },
        foundation: {
          diagnosisTitle: "Digital Infrastructure Leak",
          diagnosisText: "Lacking a professional web presence or accurate data for decision-making means you are operating in the dark and appearing unprofessional to competitors.",
          solutionTitle: "Proposed Package: Launch Kit / Know the Numbers",
          solutions: [
            "Develop a corporate or e-commerce website with performance standards",
            "Set up Business Intelligence (BI) dashboards connected to your DB",
            "Register on maps and establish Technical SEO foundations"
          ],
          hookTitle: "Absolute Output Transparency",
          hookText: "In this fixed or monthly retainer model, you know exactly what you will receive, at what quality, and on what date."
        }
      }
    }
  }
};

const toFarsiDigits = (num: number) => {
  const farsiDigits = ['۰', '۱', '۲', '۳', '۴', '۵', '۶', '۷', '۸', '۹'];
  return num.toString().replace(/\d/g, (x) => farsiDigits[parseInt(x)]);
};

function getDefaultGoals(group: string | null, role: string | null): string[] {
  if (group === 'G3') return ['O-PRO', 'O-NEW'];
  if (group === 'G4') return ['O-NEW', 'O-TIM'];
  if (group === 'G1') {
    if (role === 'R-STF') return ['O-TIM'];
    return ['O-NEW'];
  }
  if (group === 'G2') {
    switch (role) {
      case 'R-CEO': return ['O-GRO', 'O-ORG'];
      case 'R-OPS': return ['O-ORG', 'O-MAN'];
      case 'R-SAL': return ['O-GRO'];
      case 'R-HR': return ['O-HIR'];
      case 'R-IT': return ['O-DAT', 'O-MAN'];
      case 'R-FIN': return ['O-DAT'];
      default: return ['O-GRO'];
    }
  }
  return [];
}

function getReportArchetype(problemId: string): 'leads' | 'retention' | 'systems' | 'foundation' {
  const leads = ['P-NEW', 'P-LEAD', 'P-IG'];
  const retention = ['P-NO_SHO', 'P-RET', 'P-CONV', 'P-FOL'];
  const systems = ['P-ORG', 'P-MAN', 'P-FAQ', 'P-SYS', 'P-DEP', 'P-HIR'];
  
  if (leads.includes(problemId)) return 'leads';
  if (retention.includes(problemId)) return 'retention';
  if (systems.includes(problemId)) return 'systems';
  return 'foundation'; 
}

function ChoiceGroup({
  question,
  hint,
  options,
  selected,
  onSelect,
  isDarkMode,
}: {
  question: string;
  hint?: string;
  options: Option[];
  selected: string | null;
  onSelect: (id: string) => void;
  isDarkMode: boolean;
}) {
  return (
    <div className="flex flex-col gap-2">
      <h3 className={`text-base font-bold leading-7 ${isDarkMode ? 'text-gray-100' : 'text-gray-900'}`}>
        {question}
      </h3>
      {hint && (
        <p className={`-mt-1 text-xs leading-6 ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>
          {hint}
        </p>
      )}
      <div className="flex flex-wrap gap-2 mt-1">
        {options.map((opt) => {
          const isSelected = selected === opt.id;
          return (
            <button
              key={opt.id}
              type="button"
              onClick={() => onSelect(opt.id)}
              className={`min-h-[44px] rounded-xl px-4 py-2 text-sm border-2 transition-all duration-200 cursor-pointer
                ${isSelected
                  ? 'border-blue-500 bg-blue-500/10 text-blue-600 dark:text-blue-400 font-bold'
                  : isDarkMode
                    ? 'border-gray-800 hover:border-gray-700 text-gray-300 bg-transparent'
                    : 'border-gray-200 hover:border-gray-300 text-gray-700 bg-white'
                }`}
            >
              {opt.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}

export default function TashkhisWizard() {
  const router = useRouter();
  const { isDarkMode, setIsDarkMode, language, setLanguage } = useTheme();
  const langKey = language === 'fa' ? 'fa' : 'en';
  const dir = langKey === 'fa' ? 'rtl' : 'ltr';
  const t = wizardData[langKey];

  const [step, setStep] = useState<number>(1);
  const [selectedGroup, setSelectedGroup] = useState<string | null>(null);
  const [selectedRole, setSelectedRole] = useState<string | null>(null);
  const [selectedIndustry, setSelectedIndustry] = useState<string | null>(null);
  const [selectedGoals, setSelectedGoals] = useState<string[]>([]);
  const [selectedProblems, setSelectedProblems] = useState<string[]>([]);
  const [selectedAssets, setSelectedAssets] = useState<string[]>([]);
  const [selectedChannels, setSelectedChannels] = useState<string[]>([]);
  const [orgDetails, setOrgDetails] = useState<{ invoice: string | null; decisionMakers: string | null; timeline: string | null; accounting: string | null; }>({ invoice: null, decisionMakers: null, timeline: null, accounting: null });
  const [selectedBudget, setSelectedBudget] = useState<string | null>(null);
  const [selectedStart, setSelectedStart] = useState<string | null>(null);
  const [selectedCity, setSelectedCity] = useState<string | null>(null);
  const [userName, setUserName] = useState('');
  const [userPhone, setUserPhone] = useState('');
  const [orgName, setOrgName] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

// Generate a random 6-character plan code for this session
  const [planCode, setPlanCode] = useState('');

  const isSkipRole = selectedGroup === 'G3' || selectedGroup === 'G4';
  const totalSteps = isSkipRole ? 8 : 9;
  const rawStep = Math.floor(step);
  const displayStep = isSkipRole && rawStep >= 3 ? rawStep - 1 : rawStep;

  const mockScore = useMemo(() => {
    let score = 85;
    if (selectedProblems.length === 1) score = 72;
    if (selectedProblems.length === 2) score = 61;
    if (selectedProblems.length >= 3) score = 48;
    return score;
  }, [selectedProblems]);

  const mockPillars = [70, 58, 31, 72, 64, 76];
  
  const archetype = getReportArchetype(selectedProblems[0] || 'P-START');
  let weakestIndex = 5; 
  if (archetype === 'leads') weakestIndex = 4; 
  if (archetype === 'retention') weakestIndex = 3; 
  if (archetype === 'systems') weakestIndex = 2; 

  const handleNext = async () => {
    if (step === 1 && isSkipRole) {
      const autoRole = 'R-OWN';
      setSelectedRole(autoRole);
      setSelectedGoals(getDefaultGoals(selectedGroup, autoRole));
      setStep(3);
    } else if (step === 2) {
      setSelectedGoals(getDefaultGoals(selectedGroup, selectedRole));
      setStep(3);
    } else if (step === 5) {
      setStep(5.5);
    } else if (step === 5.5) {
      setStep(6);
    } else if (step === 8) {
      setStep(9);
    } else if (step === 9) {
      // User clicked "View Results" on the Phone Gate
      setIsSubmitting(true);
      
      // ۱. کد تصادفی را دقیقاً در لحظه سابمیت تولید می‌کنیم
      const newPlanCode = Math.random().toString(36).substring(2, 8).toUpperCase();
      setPlanCode(newPlanCode);

      try {
        const payload = {
          code: newPlanCode, // ۲. اینجا کد جدید را برای دیتابیس می‌فرستیم
          name: userName,
          phone: userPhone,
          org_name: orgName,
          answers: {
            group: selectedGroup,
            role: selectedRole,
            industry: selectedIndustry,
            goals: selectedGoals,
            problems: selectedProblems,
            assets: selectedAssets,
            channels: selectedChannels,
            orgDetails: selectedGroup === 'G2' ? orgDetails : null,
            budget: selectedBudget,
            startTimeline: selectedStart,
            city: selectedCity
          }
        };

        const { error } = await supabase.from('leads').insert(payload);
        if (error) {
          console.error("Error saving lead to Supabase:", error);
          // Proceed to step 10 anyway so user is not stuck, but log the error
        }
      } catch (err) {
        console.error("Unexpected error saving lead:", err);
      } finally {
        setIsSubmitting(false);
        setStep(10);
      }
    } else {
      setStep((s) => Math.min(Math.floor(s) + 1, 10));
    }
  };

  const handleBack = () => {
    if (step === 3 && isSkipRole) {
      setStep(1);
    } else if (step === 5.5) {
      setStep(5);
    } else if (step === 6) {
      setStep(5.5);
    } else {
      setStep((s) => Math.max(Math.floor(s) - 1, 1));
    }
  };

  const toggleMultiSelect = (currentList: string[], itemId: string, limit: number, setter: React.Dispatch<React.SetStateAction<string[]>>) => {
    if (currentList.includes(itemId)) {
      setter(currentList.filter((id) => id !== itemId));
    } else if (currentList.length < limit) {
      setter([...currentList, itemId]);
    }
  };

  const renderStepContent = () => {
    switch (step) {
      case 1:
        return (
          <WizardShell step={displayStep} total={totalSteps} question={t.q1.title} hint={t.q1.hint} enabled={selectedGroup !== null} next={t.btnNext} onNext={handleNext} onBack={() => router.push('/')}>
            {t.q1.options.map((g) => (
              <OptionRow key={g.id} label={g.label} hint={g.hint} selected={selectedGroup === g.id} onClick={() => { setSelectedGroup(g.id); setSelectedRole(null); }} />
            ))}
          </WizardShell>
        );

      case 2: {
        const roleData = selectedGroup === 'G2' ? t.q2_G2 : t.q2_G1;
        return (
          <WizardShell step={displayStep} total={totalSteps} question={roleData.title} hint={roleData.hint} enabled={selectedRole !== null} next={t.btnNext} onNext={handleNext} onBack={handleBack}>
            {roleData.options.map((r) => (
              <OptionRow key={r.id} label={r.label} hint={r.hint} selected={selectedRole === r.id} onClick={() => setSelectedRole(r.id)} />
            ))}
          </WizardShell>
        );
      }

      case 3: {
        const industryData = selectedGroup === 'G4' ? t.q3_G4 : t.q3_Standard;
        return (
          <WizardShell step={displayStep} total={totalSteps} question={industryData.title} enabled={selectedIndustry !== null} next={t.btnNext} onNext={handleNext} onBack={handleBack}>
            <div className="grid grid-cols-2 gap-3">
              {industryData.options.map((ind) => (
                <div key={ind.id} onClick={() => setSelectedIndustry(ind.id)} className={`flex flex-col justify-center min-h-[4rem] rounded-xl px-3 py-2 text-center border-2 cursor-pointer transition-colors duration-200 ${selectedIndustry === ind.id ? 'border-blue-500 bg-blue-500/10 text-blue-600 dark:text-blue-400 font-bold' : 'border-gray-200 dark:border-gray-800 hover:border-gray-300 dark:hover:border-gray-700 bg-white dark:bg-transparent text-gray-700 dark:text-gray-200'}`}>
                  <span className="text-sm font-medium leading-6">{ind.label}</span>
                  {ind.hint && <span className="text-[11px] leading-5 text-gray-500">{ind.hint}</span>}
                </div>
              ))}
            </div>
          </WizardShell>
        );
      }

      case 4: {
        const goalData = selectedGroup === 'G2' ? t.q4_Org : t.q4_SB;
        return (
          <WizardShell step={displayStep} total={totalSteps} question={goalData.title} hint={goalData.hint} enabled={selectedGoals.length > 0} next={t.btnNext} onNext={handleNext} onBack={handleBack}>
            {goalData.options.map((g) => (
              <div key={g.id}>
                <OptionRow label={g.label} hint={g.hint} multi selected={selectedGoals.includes(g.id)} onClick={() => toggleMultiSelect(selectedGoals, g.id, 2, setSelectedGoals)} />
                {selectedGoals.length === 2 && !selectedGoals.includes(g.id) && (
                  <p role="status" className={`mt-2 rounded-xl border border-neutral-500/40 ${isDarkMode ? 'bg-neutral-900 text-neutral-300' : 'bg-neutral-100 text-neutral-700'} px-3 py-2 text-xs leading-6`}>{t.limitReached}</p>
                )}
              </div>
            ))}
          </WizardShell>
        );
      }

      case 5: {
        const problemData = selectedGroup === 'G2' ? t.q5_Org : t.q5_SB;
        return (
          <WizardShell step={displayStep} total={totalSteps} question={problemData.title} hint={problemData.hint} enabled={selectedProblems.length > 0} next={t.btnNext} onNext={handleNext} onBack={handleBack}>
            {problemData.options.map((p) => (
              <div key={p.id}>
                <OptionRow label={p.label} hint={p.hint} multi selected={selectedProblems.includes(p.id)} onClick={() => toggleMultiSelect(selectedProblems, p.id, 3, setSelectedProblems)} />
                {selectedProblems.length === 3 && !selectedProblems.includes(p.id) && (
                  <p role="status" className={`mt-2 rounded-xl border border-neutral-500/40 ${isDarkMode ? 'bg-neutral-900 text-neutral-300' : 'bg-neutral-100 text-neutral-700'} px-3 py-2 text-xs leading-6`}>{t.limitReached}</p>
                )}
              </div>
            ))}
          </WizardShell>
        );
      }

      case 5.5: {
        const problemList = selectedGroup === 'G2' ? t.q5_Org.options : t.q5_SB.options;
        const firstProblemLabel = problemList.find((p) => p.id === selectedProblems[0])?.label || '';
        const insightText = selectedGroup === 'G2' ? t.insight.org(firstProblemLabel) : selectedGroup === 'G3' ? t.insight.g3(firstProblemLabel) : t.insight.sb(firstProblemLabel);
        return (
          <WizardShell step={displayStep} total={totalSteps} enabled={true} next={t.btnNext} onNext={handleNext} onBack={handleBack}>
            <div className={`mt-6 rounded-2xl border p-6 shadow-sm ${isDarkMode ? 'border-gray-800 bg-gray-900/70 text-gray-100' : 'border-gray-200 bg-white text-gray-900'}`}>
              <p className="text-lg font-medium leading-9 text-center">{insightText}</p>
            </div>
          </WizardShell>
        );
      }

      case 6: {
        const assetsData = selectedGroup === 'G2' ? t.q6_Org : selectedGroup === 'G3' ? t.q6_G3 : t.q6_SB;
        return (
          <WizardShell step={displayStep} total={totalSteps} question={assetsData.title} hint={assetsData.hint} enabled={true} next={t.btnNext} onNext={handleNext} onBack={handleBack}>
            {assetsData.options.map((item) => (
              <OptionRow key={item.id} label={item.label} hint={item.hint} multi selected={selectedAssets.includes(item.id)} onClick={() => toggleMultiSelect(selectedAssets, item.id, 10, setSelectedAssets)} />
            ))}
          </WizardShell>
        );
      }

      case 7: {
        if (selectedGroup === 'G2') {
          const allOrgAnswered = orgDetails.invoice !== null && orgDetails.decisionMakers !== null && orgDetails.timeline !== null && orgDetails.accounting !== null;
          const invoiceFirst = selectedRole === 'R-FIN' || selectedRole === 'R-CEO';
          return (
            <WizardShell step={displayStep} total={totalSteps} enabled={allOrgAnswered} next={t.btnNext} onNext={handleNext} onBack={handleBack}>
              <div className="flex flex-col gap-8 pb-4">
                {invoiceFirst && <ChoiceGroup {...t.q7_Org.invoice} selected={orgDetails.invoice} onSelect={(val) => setOrgDetails((prev) => ({ ...prev, invoice: val }))} isDarkMode={isDarkMode} />}
                <ChoiceGroup {...t.q7_Org.decisionMakers} selected={orgDetails.decisionMakers} onSelect={(val) => setOrgDetails((prev) => ({ ...prev, decisionMakers: val }))} isDarkMode={isDarkMode} />
                {!invoiceFirst && <ChoiceGroup {...t.q7_Org.invoice} selected={orgDetails.invoice} onSelect={(val) => setOrgDetails((prev) => ({ ...prev, invoice: val }))} isDarkMode={isDarkMode} />}
                <ChoiceGroup {...t.q7_Org.timeline} selected={orgDetails.timeline} onSelect={(val) => setOrgDetails((prev) => ({ ...prev, timeline: val }))} isDarkMode={isDarkMode} />
                <ChoiceGroup {...t.q7_Org.accounting} selected={orgDetails.accounting} onSelect={(val) => setOrgDetails((prev) => ({ ...prev, accounting: val }))} isDarkMode={isDarkMode} />
              </div>
            </WizardShell>
          );
        }
        const sellData = selectedGroup === 'G3' ? t.q7_G3 : t.q7_SB;
        return (
          <WizardShell step={displayStep} total={totalSteps} question={sellData.title} hint={sellData.hint} enabled={selectedChannels.length > 0} next={t.btnNext} onNext={handleNext} onBack={handleBack}>
            {sellData.options.map((ch) => (
              <OptionRow key={ch.id} label={ch.label} hint={ch.hint} multi selected={selectedChannels.includes(ch.id)} onClick={() => toggleMultiSelect(selectedChannels, ch.id, 10, setSelectedChannels)} />
            ))}
          </WizardShell>
        );
      }

      case 8: {
        const isOrg = selectedGroup === 'G2';
        const budgetOptions = isOrg ? t.q8.budgetOrg : selectedGroup === 'G1' ? t.q8.budgetG1 : t.q8.budgetG3G4;
        const isStep8Ready = isOrg ? selectedBudget !== null : selectedBudget !== null && selectedStart !== null && selectedCity !== null;
        return (
          <WizardShell step={displayStep} total={totalSteps} enabled={isStep8Ready} next={t.btnBuildPlan} onNext={handleNext} onBack={handleBack}>
            <div className="flex flex-col gap-8 pb-4">
              <ChoiceGroup question={t.q8.budgetQuestion} hint={t.q8.budgetHint} options={budgetOptions} selected={selectedBudget} onSelect={setSelectedBudget} isDarkMode={isDarkMode} />
              {!isOrg && (
                <>
                  <ChoiceGroup question={t.q8.startQuestion} options={t.q8.startOptions} selected={selectedStart} onSelect={setSelectedStart} isDarkMode={isDarkMode} />
                  <ChoiceGroup question={t.q8.cityQuestion} options={t.q8.cityOptions} selected={selectedCity} onSelect={setSelectedCity} isDarkMode={isDarkMode} />
                </>
              )}
            </div>
          </WizardShell>
        );
      }

      case 9: {
        const isReadyToSubmit = userName.trim() !== '' && userPhone.trim().length >= 10 && (!selectedGroup?.includes('G2') || orgName.trim() !== '');
        return (
          <div className="relative w-full h-full max-w-[375px] mx-auto overflow-hidden">
            <div aria-hidden className="absolute inset-0 pt-20 px-6 opacity-30 blur-[4px] pointer-events-none flex flex-col gap-4 select-none">
               <div className={`h-24 rounded-2xl ${isDarkMode ? 'bg-gray-800' : 'bg-gray-300'}`}></div>
               <div className={`h-40 rounded-2xl ${isDarkMode ? 'bg-gray-800' : 'bg-gray-300'}`}></div>
               <div className={`h-16 rounded-2xl ${isDarkMode ? 'bg-gray-800' : 'bg-gray-300'}`}></div>
            </div>
            
            <div className="relative w-full h-full flex flex-col items-center justify-center p-6 z-10">
              <div className={`w-full rounded-[2rem] border shadow-2xl p-6 flex flex-col gap-5 ${isDarkMode ? 'bg-[#0a0a0a]/95 border-gray-800' : 'bg-white/95 border-gray-200'}`}>
                <div>
                  <h2 className={`text-2xl font-bold mb-1 ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>{t.q9.title}</h2>
                  <p className={`text-sm leading-6 ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>{t.q9.subtitle}</p>
                </div>

                <div className="flex flex-col gap-4">
                  <label className="flex flex-col gap-1.5">
                    <span className={`text-sm font-medium ${isDarkMode ? 'text-gray-300' : 'text-gray-700'}`}>{t.q9.nameLabel}</span>
                    <input type="text" value={userName} onChange={(e) => setUserName(e.target.value)} className={`h-12 px-4 rounded-xl border focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none transition-colors ${isDarkMode ? 'bg-gray-900 border-gray-700 text-white' : 'bg-gray-50 border-gray-300 text-gray-900'}`} />
                  </label>

                  {selectedGroup === 'G2' && (
                    <label className="flex flex-col gap-1.5">
                      <span className={`text-sm font-medium ${isDarkMode ? 'text-gray-300' : 'text-gray-700'}`}>{t.q9.orgNameLabel}</span>
                      <input type="text" value={orgName} onChange={(e) => setOrgName(e.target.value)} className={`h-12 px-4 rounded-xl border focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none transition-colors ${isDarkMode ? 'bg-gray-900 border-gray-700 text-white' : 'bg-gray-50 border-gray-300 text-gray-900'}`} />
                    </label>
                  )}

                  <label className="flex flex-col gap-1.5">
                    <span className={`text-sm font-medium ${isDarkMode ? 'text-gray-300' : 'text-gray-700'}`}>{t.q9.phoneLabel}</span>
                    <input type="tel" dir="ltr" placeholder="09123456789" value={userPhone} onChange={(e) => setUserPhone(e.target.value)} className={`h-12 px-4 rounded-xl border focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none transition-colors text-left ${isDarkMode ? 'bg-gray-900 border-gray-700 text-white' : 'bg-gray-50 border-gray-300 text-gray-900'}`} />
                  </label>
                </div>

                <div className={`p-4 rounded-xl ${isDarkMode ? 'bg-blue-500/10 border-blue-500/20' : 'bg-blue-50 border-blue-100'} border`}>
                   <h4 className={`text-xs font-bold mb-1 ${isDarkMode ? 'text-blue-400' : 'text-blue-700'}`}>{t.q9.whyPhoneTitle}</h4>
                   <p className={`text-[11px] leading-5 ${isDarkMode ? 'text-blue-200/70' : 'text-blue-900/70'}`}>{t.q9.whyPhoneDesc}</p>
                </div>

                <button
                  type="button"
                  disabled={!isReadyToSubmit || isSubmitting}
                  onClick={handleNext}
                  className={`h-12 w-full rounded-xl text-base font-bold transition-all duration-300 mt-2 ${isReadyToSubmit && !isSubmitting ? "bg-blue-600 hover:bg-blue-500 text-white shadow-[0_4px_14px_0_rgba(37,99,235,0.39)]" : "bg-gray-200 dark:bg-gray-800 text-gray-400 cursor-not-allowed"}`}
                >
                  {isSubmitting ? (langKey === 'fa' ? 'در حال ثبت...' : 'Saving...') : t.btnShowResults}
                </button>
              </div>
            </div>
          </div>
        );
      }

      case 10: {
        const reportData = t.result.reports[archetype];
        
        // Smart CTAs pre-filled texts
        const waMessage = langKey === 'fa' 
          ? `سلام رام، من تشخیص سایتت رو انجام دادم. کد پلن من: ${planCode}` 
          : `Hi Raam, I completed the diagnosis. My plan code is: ${planCode}`;
        const tgMessage = encodeURIComponent(waMessage);
        
        return (
          <div className="w-full h-full max-w-[400px] mx-auto overflow-y-auto pb-24 pt-6 pointer-events-auto scrollbar-hide">
            <div className="flex items-center justify-between px-6 mb-6">
               <button onClick={() => router.push('/')} className={`p-2 rounded-full border ${isDarkMode ? 'border-gray-800 bg-gray-900 text-white' : 'border-gray-200 bg-white text-gray-900'}`}>
                 <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={langKey === 'fa' ? '' : 'rotate-180'}><path d="m15 18-6-6 6-6"/></svg>
               </button>
               <span className={`text-sm font-bold ${isDarkMode ? 'text-gray-300' : 'text-gray-600'}`}>{userName}</span>
            </div>

            <div className={`min-h-full px-4 flex flex-col gap-6`}>
               {/* 1. Score Card */}
               <div className={`p-6 rounded-[2rem] border shadow-sm flex flex-col gap-5 ${isDarkMode ? 'bg-[#0a0a0a] border-gray-800' : 'bg-white border-gray-200'}`}>
                 <div className="flex items-center justify-between">
                    <span className={`text-sm font-bold ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>{t.result.scoreTitle}</span>
                 </div>
                 
                 <div className="flex items-baseline gap-2">
                    <span className={`text-6xl font-black ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                      {langKey === 'fa' ? toFarsiDigits(mockScore) : mockScore}
                    </span>
                    <span className={`text-lg font-medium ${isDarkMode ? 'text-gray-500' : 'text-gray-400'}`}>{t.result.scoreSubtitle}</span>
                 </div>

                 <div className="flex flex-col gap-3">
                   {t.result.pillars.map((pillar, idx) => {
                     const isWeak = idx === weakestIndex;
                     const pScore = mockPillars[idx];
                     return (
                       <div key={pillar} className={`flex flex-col gap-1.5 p-2 rounded-xl transition-colors ${isWeak ? (isDarkMode ? 'bg-gray-800/80' : 'bg-gray-100') : ''}`}>
                          <div className="flex justify-between items-center text-xs">
                             <span className={`${isWeak ? (isDarkMode ? 'text-white font-bold' : 'text-gray-900 font-bold') : (isDarkMode ? 'text-gray-400' : 'text-gray-600')}`}>
                               {pillar}
                             </span>
                             <span className={isWeak ? 'font-bold' : ''}>
                               {langKey === 'fa' ? toFarsiDigits(pScore) : pScore}
                             </span>
                          </div>
                          <div className={`h-1.5 w-full rounded-full overflow-hidden ${isDarkMode ? 'bg-gray-800' : 'bg-gray-200'}`}>
                             <div className={`h-full rounded-full ${isWeak ? 'bg-blue-500' : (isDarkMode ? 'bg-gray-600' : 'bg-gray-400')}`} style={{ width: `${pScore}%` }}></div>
                          </div>
                       </div>
                     )
                   })}
                 </div>

                 <div className="mt-2">
                    <h3 className={`text-base font-bold mb-1 ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                      {t.result.weakestTitle} <span className="text-blue-500">{t.result.pillars[weakestIndex]}</span>
                    </h3>
                 </div>
               </div>

               {/* 2. Diagnostic Report */}
               <div className={`p-6 rounded-[2rem] border shadow-sm flex flex-col gap-6 ${isDarkMode ? 'bg-[#0a0a0a] border-gray-800' : 'bg-white border-gray-200'}`}>
                  <h3 className={`text-xl font-bold border-b pb-4 ${isDarkMode ? 'border-gray-800 text-white' : 'border-gray-100 text-gray-900'}`}>{t.result.reportSectionTitle}</h3>
                  
                  {/* Diagnosis */}
                  <div className="flex flex-col gap-2">
                    <div className="flex items-center gap-2 text-orange-500">
                      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
                      <h4 className="font-bold">{reportData.diagnosisTitle}</h4>
                    </div>
                    <p className={`text-sm leading-7 ${isDarkMode ? 'text-gray-300' : 'text-gray-600'}`}>
                      {reportData.diagnosisText}
                    </p>
                  </div>

                  {/* Proposed Solutions */}
                  <div className={`p-4 rounded-xl border ${isDarkMode ? 'bg-blue-500/5 border-blue-500/20' : 'bg-blue-50 border-blue-100'}`}>
                    <div className="flex items-center gap-2 text-blue-600 dark:text-blue-400 mb-3">
                      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg>
                      <h4 className="font-bold">{reportData.solutionTitle}</h4>
                    </div>
                    <ul className={`text-sm leading-7 flex flex-col gap-2 ${isDarkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                      {reportData.solutions.map((sol, i) => (
                        <li key={i} className="flex gap-2">
                          <svg className="w-5 h-5 text-emerald-500 shrink-0 mt-1" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="3"><path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7"></path></svg>
                          <span>{sol}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Collaboration Hook (RaaS) */}
                  <div className={`p-4 rounded-xl border ${isDarkMode ? 'bg-emerald-500/5 border-emerald-500/20' : 'bg-emerald-50 border-emerald-100'}`}>
                    <div className="flex items-center gap-2 text-emerald-600 dark:text-emerald-400 mb-2">
                      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="m9 12 2 2 4-4"/></svg>
                      <h4 className="font-bold text-sm">{reportData.hookTitle}</h4>
                    </div>
                    <p className={`text-xs leading-6 ${isDarkMode ? 'text-emerald-200/70' : 'text-emerald-900/70'}`}>
                      {reportData.hookText}
                    </p>
                  </div>
               </div>

               {/* CTA Buttons - Telegram / WhatsApp */}
               <div className="flex flex-col gap-3 mt-2">
                  <p className={`text-xs text-center leading-6 mb-1 ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>
                    {t.result.ctaNote}
                  </p>
                  <a 
                    href={`https://t.me/lisztomaniac?text=${tgMessage}`} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="flex items-center justify-center gap-2 h-14 rounded-xl bg-[#2AABEE] hover:bg-[#2298D6] text-white font-bold shadow-[0_4px_14px_0_rgba(42,171,238,0.39)] transition-all"
                  >
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m22 2-7 20-4-9-9-4Z"/><path d="M22 2 11 13"/></svg>
                    {t.result.btnTelegram}
                  </a>
                  <a 
                    href={`https://wa.me/989363093986?text=${encodeURIComponent(waMessage)}`} 
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`flex items-center justify-center gap-2 h-14 rounded-xl border-2 font-bold transition-all ${isDarkMode ? 'border-[#25D366] text-[#25D366] hover:bg-[#25D366]/10' : 'border-[#25D366] text-[#25D366] hover:bg-[#25D366]/5'}`}
                  >
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/></svg>
                    {t.result.btnWhatsapp}
                  </a>
               </div>
            </div>
          </div>
        );
      }

      default:
        return null;
    }
  };

  return (
    <main
      dir={dir}
      className={`fixed inset-0 z-[100] flex items-center justify-center bg-gray-100 dark:bg-[#050505] ${langKey === 'fa' ? 'font-vazirmatn' : 'font-sans'}`}
    >
      <div className="absolute inset-0 bg-blue-500/5 dark:bg-blue-500/10 pointer-events-none" />

      {step < 9 && (
        <div dir="ltr" className="fixed top-5 right-6 z-[110] flex items-center gap-3">
          <button
            type="button"
            onClick={() => setLanguage(langKey === 'en' ? 'fa' : 'en')}
            className={`px-3 py-1.5 rounded-full text-xs font-mono font-bold border transition-colors ${isDarkMode ? 'bg-gray-900 border-gray-700 text-gray-200 hover:bg-gray-800' : 'bg-white border-gray-200 text-gray-700 hover:bg-gray-50'}`}
          >
            {langKey === 'en' ? 'FA' : 'EN'}
          </button>
          <button
            type="button"
            onClick={() => setIsDarkMode(!isDarkMode)}
            className={`w-9 h-9 rounded-full border flex items-center justify-center transition-colors ${isDarkMode ? 'bg-gray-900 border-gray-700 text-yellow-400 hover:bg-gray-800' : 'bg-white border-gray-200 text-indigo-500 hover:bg-gray-50'}`}
          >
            {isDarkMode ? '🌙' : '☀️'}
          </button>
        </div>
      )}

      {renderStepContent()}
    </main>
  );
}