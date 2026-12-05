'use client';

import { useState, useRef, useEffect, useCallback } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Environment, Float } from '@react-three/drei';
import { EffectComposer, Bloom, Vignette, Noise } from '@react-three/postprocessing';
import * as THREE from 'three';
import Image from 'next/image';
import { useTheme } from '@/context/ThemeContext';
import ProductNode from '@/components/ProductNode';
import InfraNode from '@/components/InfraNode';
import AINode from '@/components/AINode';
import MarketplaceNode from '@/components/MarketplaceNode';
import DebugNode from '@/components/DebugNode';
import ScaleNode from '@/components/ScaleNode';
import ReactNode from '@/components/ReactNode';
import SeoNode from '@/components/SeoNode';
import DataParticles from '@/components/DataParticles';
import Terminal from '@/components/Terminal';

type ThemeColorProps = {
  text: string; bg: string; border: string; grad: string; hover: string; badgeBg: string; badgeBorder: string;
};

const themeColors: Record<string, ThemeColorProps> = {
  blue: { text: 'text-blue-500', bg: 'bg-blue-500', border: 'border-blue-500', grad: 'from-blue-500 via-blue-400', hover: 'hover:border-blue-500/30', badgeBg: 'bg-blue-500/10', badgeBorder: 'border-blue-500/20' },
  purple: { text: 'text-purple-500', bg: 'bg-purple-500', border: 'border-purple-500', grad: 'from-purple-500 via-purple-400', hover: 'hover:border-purple-500/30', badgeBg: 'bg-purple-500/10', badgeBorder: 'border-purple-500/20' },
  orange: { text: 'text-orange-500', bg: 'bg-orange-500', border: 'border-orange-500', grad: 'from-orange-500 via-orange-400', hover: 'hover:border-orange-500/30', badgeBg: 'bg-orange-500/10', badgeBorder: 'border-orange-500/20' },
  emerald: { text: 'text-emerald-500', bg: 'bg-emerald-500', border: 'border-emerald-500', grad: 'from-emerald-500 via-emerald-400', hover: 'hover:border-emerald-500/30', badgeBg: 'bg-emerald-500/10', badgeBorder: 'border-emerald-500/20' },
  teal: { text: 'text-teal-500', bg: 'bg-teal-500', border: 'border-teal-500', grad: 'from-teal-500 via-teal-400', hover: 'hover:border-teal-500/30', badgeBg: 'bg-teal-500/10', badgeBorder: 'border-teal-500/20' },
  yellow: { text: 'text-yellow-500', bg: 'bg-yellow-500', border: 'border-yellow-500', grad: 'from-yellow-500 via-yellow-400', hover: 'hover:border-yellow-500/30', badgeBg: 'bg-yellow-500/10', badgeBorder: 'border-yellow-500/20' },
  pink: { text: 'text-pink-500', bg: 'bg-pink-500', border: 'border-pink-500', grad: 'from-pink-500 via-pink-400', hover: 'hover:border-pink-500/30', badgeBg: 'bg-pink-500/10', badgeBorder: 'border-pink-500/20' },
  red: { text: 'text-red-500', bg: 'bg-red-500', border: 'border-red-500', grad: 'from-red-500 via-red-400', hover: 'hover:border-red-500/30', badgeBg: 'bg-red-500/10', badgeBorder: 'border-red-500/20' }
};

const translations = {
  en: {
    heroTag: "Ramin (Raam) Ahmadi",
    heroTitle: "PRODUCT ENGINEER",
    heroSkills: ["Frontend Developer", "WordPress Expert", "Product Manager"],
    heroDescStart: "Specializing in ",
    heroDescNext: "Next.js Architectures",
    heroDescMiddle: ", ",
    heroDescData: "Data Pipelines",
    heroDescAnd: ", and ",
    heroDescAI: "AI Workflows",
    btnTLDR: "TL;DR (Quick Resume)",
    btnPDF: "Download PDF",
    scrollHint: "Scroll for Storyline",
    chapterEnd: "End of Chapter",
    status: "Status: Open to relocation",
    modalSubtitle: "Tehran, Iran | Open to Relocation",
    modalClose: "Close",
    targetRoles: "Target Roles",
    coreStack: "Core Tech Stack",
    topImpact: "Top Impact & Wins",
    roles: ["Frontend Developer", "Senior WordPress/WooCommerce Engineer", "Product Manager"],
    navLabels: [
      "00 // ENTRY",
      "01 // PRODUCT ARCH",
      "02 // B2B COMMERCE",
      "03 // DATA & INFRA",
      "04 // AI WORKFLOWS",
      "05 // FULL-STACK DEV",
      "06 // WP DEBUGGING",
      "07 // GROWTH & SEO",
      "08 // AGENCY SCALE"
    ]
  },
  fa: {
    heroTag: "رامین (رام) احمدی",
    heroTitle: "مهندس محصـول",
    heroSkills: ["توسعه‌دهنده فرانت‌اند", "متخصص وردپرس", "مدیر محصول"],
    heroDescStart: "متخصص در ",
    heroDescNext: "معماری Next.js",
    heroDescMiddle: "، ",
    heroDescData: "پایپ‌لاین‌های داده",
    heroDescAnd: " و ",
    heroDescAI: "جریان‌های کاری هوش مصنوعی",
    btnTLDR: "خلاصه رزومه (TL;DR)",
    btnPDF: "دانلود PDF",
    scrollHint: "برای دیدن پروژه‌ها اسکرول کنید",
    chapterEnd: "پایان فصل",
    status: "وضعیت: آماده همکاری و جابجایی",
    modalSubtitle: "تهران، ایران | آماده جابجایی",
    modalClose: "بستن",
    targetRoles: "موقعیت‌های هدف",
    coreStack: "تکنولوژی‌های اصلی",
    topImpact: "دستاوردها و تاثیرات برتر",
    roles: ["توسعه‌دهنده فرانت‌اند", "مهندس ارشد وردپرس/ووکامرس", "مدیر محصول"],
    navLabels: [
      "۰۰ // شروع",
      "۰۱ // معماری محصول",
      "۰۲ // تجارت B2B",
      "۰۳ // زیرساخت داده",
      "۰۴ // هوش مصنوعی",
      "۰۵ // توسعه فول‌استک",
      "۰۶ // دیباگ وردپرس",
      "۰۷ // رشد و سئو",
      "۰۸ // مقیاس آژانس"
    ]
  }
};

const caseStudies = [
  {
    id: 1, title: { en: "Product Architecture", fa: "معماری محصول" }, subtitle: { en: "End-to-End SaaS & UI/UX Systems", fa: "سیستم‌های SaaS و رابط کاربری" }, color: "blue",
    stories: [
      { title: { en: "Data-Driven UI Redesign", fa: "طراحی مجدد مبتنی بر داده" }, text: { en: "Audited GA4 analytics (identifying 5.7k untracked calls) for U-ID's e-KYC platform. Led homepage and 11 service-page redesigns. Result: +82% call conversions in 3 weeks.", fa: "بررسی دقیق آنالیتیکس (GA4) و شناسایی ۵۷۰۰ تماس ردیابی‌نشده در سامانه U-ID. طراحی مجدد صفحه اصلی و ۱۱ صفحه خدمات که منجر به افزایش ۸۲ درصدی تبدیل تماس در ۳ هفته شد." }, tags: { en: ["UX Research", "Conversion Optimization"], fa: ["تحقیقات UX", "بهینه‌سازی تبدیل"] } },
      { title: { en: "SANA Portal Component System", fa: "سیستم کامپوننت پورتال ثنا" }, text: { en: "Rebuilt core UI components for U-ID. Shifted the mega menu to a 4-column intent grid and collapsed mobile footer height from 1310px to 843px.", fa: "بازنویسی کامپوننت‌های اصلی رابط کاربری. تغییر مگامنو به یک گرید ۴ ستونه و کاهش ارتفاع فوتر موبایل از ۱۳۱۰ به ۸۴۳ پیکسل برای جلوگیری از خستگی کاربر." }, tags: { en: ["Component Architecture", "Mobile First"], fa: ["معماری کامپوننت", "موبایل-فرست"] } },
      { title: { en: "RTL Geometry Debugging", fa: "دیباگینگ هندسه راست‌چین" }, text: { en: "Fixed deep RTL layout bugs across U-ID where offsetLeft logic in JavaScript conflicted with CSS logical properties during hover animations.", fa: "رفع باگ‌های عمیق چیدمان RTL در سراسر U-ID، جایی که منطق offsetLeft در جاوا اسکریپت با ویژگی‌های منطقی CSS در طول انیمیشن‌های هاور تداخل داشت." }, tags: { en: ["Debugging", "RTL Persian"], fa: ["دیباگینگ", "راست‌چین فارسی"] } },
      { title: { en: "SaaS Go-To-Market & CRM", fa: "استراتژی ورود به بازار SaaS" }, text: { en: "Designed the launch strategy (1-month trial, VIP tiers) for a beauty salon marketplace. Set up a comprehensive Notion CRM, sprint hub, and financial tracker for the startup team.", fa: "طراحی استراتژی عرضه (نسخه آزمایشی یک‌ماهه، سطوح VIP) برای پلتفرم تایمام. راه‌اندازی CRM جامع، هاب اسپرینت‌ها و سیستم پیگیری مالی در Notion برای تیم استارتاپ." }, tags: { en: ["Product Management", "Notion API"], fa: ["مدیریت محصول", "نوشن API"] } },
      { title: { en: "Brand Identity & Design System", fa: "هویت برند و دیزاین سیستم" }, text: { en: "Established a scalable brand identity for Timeam. Transformed the visual system with a custom brand mark, locked Vazirmatn typography, and native RTL component libraries.", fa: "ایجاد یک هویت برند مقیاس‌پذیر برای تایمام. تغییر سیستم بصری با یک نشان تجاری سفارشی، قفل کردن تایپوگرافی وزیرمتن و ایجاد کتابخانه کامپوننت‌های بومی RTL." }, tags: { en: ["Figma", "Design Systems"], fa: ["فیگما", "دیزاین سیستم"] } },
      { title: { en: "Interactive Product Demos", fa: "دموهای تعاملی محصول" }, text: { en: "Built hero demo widgets replacing fake output with real validation math (e.g., 3D flipping card-to-IBAN, Luhn validation) to build developer trust before the pricing section.", fa: "ساخت ویجت‌های دموی هیرو و جایگزینی خروجی‌های تقلبی با ریاضیات اعتبارسنجی واقعی (مانند کارت چرخشی سه بعدی به شبا، اعتبارسنجی الگوریتم لون) برای ایجاد اعتماد در توسعه‌دهندگان." }, tags: { en: ["Interactive UI", "Fintech"], fa: ["رابط کاربری تعاملی", "فین‌تک"] } }
    ]
  },
  {
    id: 2, title: { en: "B2B E-Commerce", fa: "تجارت الکترونیک B2B" }, subtitle: { en: "Enterprise WooCommerce Mechanics", fa: "مکانیک‌های سازمانی ووکامرس" }, color: "purple",
    stories: [
      { title: { en: "Offline B2B Wholesale Engine", fa: "موتور سفارشات عمده آفلاین" }, text: { en: "Built a complete offline B2B ordering system via custom plugins, replacing retail pricing bugs with a secure 'locked quote' system scoped strictly to bulk orders.", fa: "توسعه یک سیستم کامل سفارش‌گیری عمده (B2B) به صورت آفلاین با افزونه اختصاصی، جایگزین کردن باگ‌های قیمت‌گذاری خرد با سیستم امن «پیش‌فاکتور قفل‌شده» برای سفارشات حجیم در یکجاپک." }, tags: { en: ["WooCommerce", "B2B Architecture"], fa: ["ووکامرس", "معماری B2B"] } },
      { title: { en: "Custom Payment Gateways", fa: "درگاه‌های پرداخت سفارشی" }, text: { en: "Engineered a WC_Payment_Gateway handling bank transfers, secure receipt uploads with randomized filenames, and a dedicated Sayadi cheque credit subsystem.", fa: "مهندسی درگاه‌های پرداخت اختصاصی برای انتقال بانکی، آپلود امن رسید با نام‌های تصادفی و ساخت زیرسیستم اختصاصی برای ثبت و اعتبارسنجی چک‌های صیادی." }, tags: { en: ["PHP", "Payment APIs"], fa: ["PHP", "توسعه درگاه"] } },
      { title: { en: "ERP Sync & Pack-Size Fix", fa: "همگام‌سازی ERP (هلو)" }, text: { en: "Mapped Holoo accounting item codes to 600+ products. Diagnosed and fixed a critical sync bug overriding pack prices with single-unit prices by rebuilding the data model at the integration level.", fa: "اتصال کدهای نرم‌افزار هلو به بیش از ۶۰۰ محصول. تشخیص و رفع باگ خطرناکی که قیمت بسته‌های عمده را با قیمت تکی جایگزین می‌کرد از طریق بازنویسی مدل داده." }, tags: { en: ["ERP Integration", "Data Modeling"], fa: ["اتصال به ERP", "مدل‌سازی داده"] } },
      { title: { en: "Retention & Ticketing Dashboard", fa: "داشبورد نگهداشت و تیکتینگ" }, text: { en: "Replaced the default 'My Account' with a custom AJAX dashboard featuring an inbox-style support ticket system with drag-and-drop attachments and wholesale tabs.", fa: "جایگزینی حساب کاربری پیش فرض با یک داشبورد AJAX سفارشی دارای سیستم تیکت پشتیبانی به سبک صندوق ورودی، با قابلیت کشیدن و رها کردن فایل پیوست و تب‌های عمده‌فروشی." }, tags: { en: ["React", "AJAX"], fa: ["ریکت", "آژاکس"] } },
      { title: { en: "IPPanel SMS Automation", fa: "اتوماسیون پیامک IPPanel" }, text: { en: "Deployed a custom SMS retention plugin bypassing email entirely. Automated abandoned-cart reminders, cashback rewards, and occasion-based campaigns on a Jalali calendar.", fa: "استقرار یک افزونه سفارشی برای نگهداشت پیامکی بدون نیاز به ایمیل. اتوماسیون یادآوری‌های سبد خرید رها شده، پاداش‌های بازگشت نقدی، و کمپین‌های مناسبتی مبتنی بر تقویم جلالی." }, tags: { en: ["SMS Automation", "CRM"], fa: ["اتوماسیون پیامک", "مدیریت ارتباط با مشتری"] } },
      { title: { en: "Address Book & Bulk UI", fa: "دفترچه آدرس و رابط کاربری عمده" }, text: { en: "Integrated a multi-address book via Neshan Maps APIs. Built a fast bulk-order screen with SKU/name search-as-you-type and live totals replacing native WooCommerce loops.", fa: "ادغام یک دفترچه آدرس چندگانه از طریق API نقشه نشان. ساخت یک صفحه سفارش عمده سریع با قابلیت جستجوی زنده SKU/نام و محاسبه زنده مجموع، به عنوان جایگزین لوپ‌های اصلی ووکامرس." }, tags: { en: ["React UI", "Maps API"], fa: ["رابط کاربری ریکت", "API نقشه"] } }
    ]
  },
  {
    id: 3, title: { en: "Data Infrastructure", fa: "زیرساخت داده" }, subtitle: { en: "Analytics, Leaks & Migrations", fa: "آنالیتیکس، نشت‌ها و مهاجرت‌ها" }, color: "orange",
    stories: [
      { title: { en: "€15.8M Revenue Leak Detection", fa: "کشف نشت ۱۵.۸ میلیون یورویی" }, text: { en: "Data leaks are revenue leaks. Ran a 3-month GA4/Shopify funnel analysis for Bodylab24 GmbH and discovered a critical €15.8M quarterly revenue tracking gap.", fa: "نشت داده برابر با نشت درآمد است. اجرای تحلیل ۳ ماهه قیف فروش GA4/Shopify برای برند آلمانی بادی‌لب۲۴ و کشف خطای ردیابیِ وحشتناکِ ۱۵.۸ میلیون یورویی." }, tags: { en: ["GA4", "Shopify"], fa: ["تحلیل داده", "شاپیفای"] } },
      { title: { en: "Order Capture Restoration", fa: "ترمیم سیستم ثبت سفارشات" }, text: { en: "Restored GA4 order capture from ~39% to ~94% on Yekjapack by writing a priority-1 mu-plugin that bypassed a bank gateway's 17-second synchronous sync delay.", fa: "بازیابی نرخ ثبت سفارشات در GA4 از ۳۹٪ به ۹۴٪ در یکجاپک با نوشتن یک افزونه mu که تاخیر ۱۷ ثانیه‌ایِ همگام‌سازی درگاه بانکی را دور می‌زد." }, tags: { en: ["Google Tag Manager", "PHP"], fa: ["تگ‌منیجر", "PHP"] } },
      { title: { en: "Basket Co-Occurrence Analysis", fa: "تحلیل هم‌رخدادی سبد خرید" }, text: { en: "Ran SQL basket analysis across WooCommerce HPOS order tables to find genuine product relations (e.g., 9.2% attach rate for specific bundles) to power cross-sell plugins.", fa: "اجرای تحلیل سبد خرید SQL در جداول سفارشات HPOS ووکامرس برای یافتن روابط واقعی محصولات (مثلا نرخ اتصال ۹.۲٪ برای بسته‌های خاص) برای تغذیه افزونه‌های فروش مکمل." }, tags: { en: ["SQL", "Data Mining"], fa: ["SQL", "داده‌کاوی"] } },
      { title: { en: "Free-Shipping Engine Rewrite", fa: "بازنویسی موتور ارسال رایگان" }, text: { en: "Redesigned a complex token-based shipping grant system into a universal policy logic, deploying custom JS injection for dynamic progress bars across Elementor widgets.", fa: "طراحی مجدد سیستم پیچیده اعطای هزینه ارسال مبتنی بر توکن به یک منطق خط‌مشی همگانی. تزریق سفارشی JS برای نمایش نوارهای پیشرفت پویا در سراسر ویجت‌های المنتور." }, tags: { en: ["Logic Optimization", "JS"], fa: ["بهینه‌سازی منطق", "جاوا اسکریپت"] } },
      { title: { en: "Zero-Collision Database Migration", fa: "مهاجرت دیتابیس بدون تداخل" }, text: { en: "When LiteSpeed hosting killed API importers during a site migration, executed a flawless direct database migration via phpMyAdmin (+70000 ID offset) avoiding all collisions.", fa: "زمانی که هاستینگ واردکننده‌های API را حین مهاجرت متوقف کرد، یک مهاجرت بی‌نقصِ مستقیم روی دیتابیس انجام دادم (با آفست ۷۰۰۰۰ آیدی) که از هرگونه تداخل جلوگیری کرد." }, tags: { en: ["MySQL", "Data Migration"], fa: ["مای‌اس‌کیوال", "انتقال داده"] } },
      { title: { en: "Abuse-Protection Pipelines", fa: "پایپ‌لاین‌های ضدسوءاستفاده" }, text: { en: "Built signup-abuse protection blocking fraudulent free-shipping claims. Shifted logic from easily spoofed names to historical postcode and order data directly via HPOS queries.", fa: "ساخت محافظت در برابر سوءاستفاده از ثبت‌نام برای مسدود کردن درخواست‌های کلاهبرداری ارسال رایگان. انتقال منطق از نام‌های قابل جعل به داده‌های تاریخی کدپستی و سفارش از طریق جستجوهای مستقیم HPOS." }, tags: { en: ["Fraud Prevention", "HPOS"], fa: ["جلوگیری از تقلب", "جداول HPOS"] } }
    ]
  },
  {
    id: 4, title: { en: "AI Workflows", fa: "جریان‌های هوش مصنوعی" }, subtitle: { en: "LLM Agents & Process Automation", fa: "ایجنت‌ها و اتوماسیون فرآیندها" }, color: "emerald",
    stories: [
      { title: { en: "AsanYar AI Agent", fa: "دستیار هوش مصنوعی آسان‌یار" }, text: { en: "Shipped a zero-cost Telegram bot linking Gemini to Notion for startup operations. Team can log tasks, expenses, and salon visits in Persian without opening Notion.", fa: "عرضه یک ربات تلگرامیِ بدون هزینه که Gemini را به Notion وصل می‌کند. تیم استارتاپ تسک‌ها، هزینه‌ها و ویزیت‌ها را به زبان فارسی و بدون باز کردن نوشن ثبت می‌کنند." }, tags: { en: ["Gemini API", "Webhooks"], fa: ["جمینای", "وب‌هوک"] } },
      { title: { en: "LLM Validation Guards", fa: "گاردهای اعتبارسنجی LLM" }, text: { en: "Engineered strict validation guards to prevent AI hallucinations. The bot is programmatically blocked from claiming 'done' (✅) without executing a verified Notion write.", fa: "طراحی گاردهای اعتبارسنجی دقیق برای جلوگیری از توهم هوش مصنوعی. ربات از نظر برنامه‌نویسی مسدود شده است تا بدون اجرای یک رایت تأیید شده در Notion نتواند ادعای «انجام شد» (✅) کند." }, tags: { en: ["AI Safety", "Debugging"], fa: ["ایمنی هوش مصنوعی", "دیباگینگ"] } },
      { title: { en: "Voiceflow RAG Deployments", fa: "استقرار RAG ویس‌فلو" }, text: { en: "Deployed Voiceflow support chatbots for UAE WordPress sites resulting in a 40% drop in repetitive support emails for regional SMB clients.", fa: "استقرار چت‌بات‌های پشتیبانی با پلتفرم Voiceflow برای سایت‌های وردپرسی امارات متحده عربی که منجر به کاهش ۴۰ درصدی ایمیل‌های پشتیبانی تکراری برای مشتریان شرکتی منطقه‌ای شد." }, tags: { en: ["RAG", "Voiceflow"], fa: ["یادگیری بازیابی افزوده", "Voiceflow"] } },
      { title: { en: "Zero-Touch Booking Chatbot", fa: "چت‌بات رزرو بدون دخالت انسان" }, text: { en: "Built a full RAG chatbot with Cal.com integration taking cold visitors to booked calls with zero human manual steps using Supabase pgvector.", fa: "توسعه یک چت‌بات RAG کامل با اتصال به Cal.com که بازدیدکنندگان سرد را با استفاده از دیتابیس برداری Supabase تبدیل به وقت رزروشده می‌کند." }, tags: { en: ["pgvector", "Groq API"], fa: ["پایگاه برداری", "Groq"] } },
      { title: { en: "n8n Data Pipelines", fa: "پایپ‌لاین‌های داده n8n" }, text: { en: "Built 5-phase n8n lead enrichment pipelines cutting 2+ hours of manual work weekly. Discovered and patched silent HTTP node data overwrites during development.", fa: "ساخت پایپ‌لاین‌های ۵ مرحله‌ایِ غنی‌سازی لید در n8n که بیش از ۲ ساعت کار دستیِ هفتگی را کاهش داد. رفع مشکل جایگزینی پنهان داده در نودهای HTTP در طول توسعه." }, tags: { en: ["n8n", "API Integration"], fa: ["اتوماسیون", "API"] } },
      { title: { en: "Edge-Case Resilience", fa: "مقاومت در لبه‌های سیستم" }, text: { en: "Hardened AI pipelines against timeouts and LLM latency. Handled Telegram webhook limits by acknowledging requests instantly and processing queries in the background.", fa: "مقاوم سازی پایپ‌لاین‌های هوش مصنوعی در برابر تایم‌اوت و تاخیر LLM. مدیریت محدودیت‌های وب‌هوک تلگرام با تأیید فوری درخواست‌ها و پردازش کوئری‌ها در پس‌زمینه." }, tags: { en: ["System Resilience", "Cloudflare Workers"], fa: ["مقاومت سیستم", "Cloudflare Workers"] } }
    ]
  },
  {
    id: 5, title: { en: "Frontend Engineering", fa: "مهندسی فرانت‌اند" }, subtitle: { en: "React, Next.js & WebGL", fa: "ریکت، نکست‌جی‌اس و وب‌جی‌ال" }, color: "teal",
    stories: [
      { title: { en: "Real-Time Browser Voice AI", fa: "هوش مصنوعی صوتیِ درلحظه" }, text: { en: "Built a personal German study app. Engineered a real-time browser voice tutor evading Google's 10-minute WebSocket limits via context-window compression and session resumption.", fa: "توسعه اپلیکیشن شخصی آموزش آلمانی. مهندسیِ یک معلم صوتیِ درلحظه روی مرورگر که محدودیتِ ۱۰ دقیقه‌ایِ وب‌سوکت گوگل را با فشرده‌سازیِ کانتکست دور می‌زند." }, tags: { en: ["Next.js", "WebSockets"], fa: ["نکست", "وب‌سوکت"] } },
      { title: { en: "Adaptive Learning Algorithm", fa: "الگوریتم یادگیری انطباقی" }, text: { en: "Implemented spaced repetition (Dunlosky method) generating daily study plans from user error logs, replacing static curriculums with adaptive learning.", fa: "پیاده‌سازی تکرار با فاصله (روش دانلوسکی) برای تولید برنامه‌های مطالعه روزانه از گزارش خطاهای کاربر. جایگزینی برنامه‌های درسی ثابت با یادگیری انطباقی." }, tags: { en: ["Supabase", "Algorithm"], fa: ["Supabase", "الگوریتم"] } },
      { title: { en: "Generative AI Variants", fa: "جایگزین‌های هوش مصنوعی مولد" }, text: { en: "Built a Gemini 'variants' mode (temp 0.8) dynamically generating new distractors and memory hooks to prevent users from memorizing the test instead of the vocabulary.", fa: "ساخت حالت «variants» با هوش مصنوعی جمینای (دمای ۰.۸) که به صورت پویا گزینه‌های انحرافی جدید و قلاب‌های حافظه تولید می‌کند تا مانع از حفظ کردن آزمون توسط کاربران شود." }, tags: { en: ["Generative AI", "LLM Tuning"], fa: ["هوش مصنوعی مولد", "تنظیم LLM"] } },
      { title: { en: "Levion Studio Next.js Rebuild", fa: "بازنویسی سایت با Next.js" }, text: { en: "Passed a strict technical test for a Madrid studio by rebuilding a complex animated website (biosoil.tech) in Next.js using design tokens extracted via Claude Code.", fa: "موفقیت در تست فنی سخت‌گیرانه یک استودیوی مادریدی با بازنویسی یک سایتِ پیچیده انیمیشن‌دار (biosoil.tech) در Next.js با استفاده از توکن‌های طراحیِ Claude Code." }, tags: { en: ["React", "CSS Animation"], fa: ["ریکت", "انیمیشن"] } },
      { title: { en: "Automated Testing Harness", fa: "مهار تست خودکار" }, text: { en: "Set up automated browser tests (Playwright) simulating Gemini Live WebSocket drops, testing difficult failure paths like reconnecting with intact conversation history.", fa: "راه‌اندازی تست‌های خودکار مرورگر (Playwright) برای شبیه‌سازی قطعی وب‌سوکت جمینای لایو. تست مسیرهای دشوارِ خرابی مانند اتصال مجدد با تاریخچه مکالمه دست‌نخورده." }, tags: { en: ["Playwright", "CI/CD"], fa: ["Playwright", "تحویل مستمر"] } },
      { title: { en: "Responsive Scroll Architecture", fa: "معماری اسکرول ریسپانسیو" }, text: { en: "Built layered mobile architectures using CSS sticky progress bars, 3D card decks, and swipe rails to compress 10,000px landing pages without losing conversion paths.", fa: "ساخت معماری‌های لایه‌ای موبایل با استفاده از پراگرس‌بارهای CSS Sticky و دسته‌های کارت سه‌بعدی برای فشرده‌سازی لندینگ‌پیج‌های ۱۰۰۰۰ پیکسلی بدون افت نرخ تبدیل." }, tags: { en: ["Mobile UI", "Performance"], fa: ["رابط کاربری", "پرفورمنس"] } }
    ]
  },
  {
    id: 6, title: { en: "WP Core Debugging", fa: "دیباگ هسته وردپرس" }, subtitle: { en: "Diagnostics & Overrides", fa: "عیب‌یابی و بازنویسی کدها" }, color: "yellow",
    stories: [
      { title: { en: "SearchYar Core Audit", fa: "بازرسی هسته سرچ‌یار" }, text: { en: "Debugged a commercial Elementor Pro search add-on. Fixed SQL string normalization bugs where RTL numeral encoding (۱۸۰۶ vs 1806) broke SKU searches.", fa: "دیباگ کردن یک افزونه تجاری المنتور پرو. رفع باگ‌های نرمال‌سازی استرینگ‌های SQL جایی که اعداد فارسی (۱۸۰۶) باعث شکستنِ سرچ SKU کالاها می‌شدند." }, tags: { en: ["PHP Debugging", "Regex"], fa: ["دیباگ PHP", "رِجکس"] } },
      { title: { en: "SQL Deduplication Optimization", fa: "بهینه‌سازی حذف تکرار SQL" }, text: { en: "Re-engineered fragile plugin queries. Applied targeted DISTINCT clauses to eliminate duplicate postmeta SQL returns after bulk product imports.", fa: "مهندسی مجدد کوئری‌های شکننده افزونه‌ها. اعمال عبارت‌های DISTINCT هدفمند برای حذف بازگشتی‌های تکراری postmeta در SQL پس از وارد کردن انبوه محصولات." }, tags: { en: ["Raw SQL", "MariaDB"], fa: ["Raw SQL", "ماریادی‌بی"] } },
      { title: { en: "WooCommerce API Overrides", fa: "بازنویسی API ووکامرس" }, text: { en: "Replaced default cart mechanics with a custom AJAX fetch system. Root-caused silent variable-product failures to WordPress core's sanitize_title() stripping percent-encoding.", fa: "جایگزین کردن مکانیک‌های پیش‌فرض سبد خرید با یک سیستم اختصاصی AJAX. یافتن ریشه خطای خاموشِ محصولات متغیر که به خاطر تابع sanitize_title وردپرس بود." }, tags: { en: ["REST API", "WP Core"], fa: ["REST API", "هسته وردپرس"] } },
      { title: { en: "Resolving Fatal Errors", fa: "رفع خطاهای کشنده (Fatal)" }, text: { en: "Diagnosed WP Rocket's Cloudflare integration passing integer IDs into substr(), causing 604 fatal errors in a single day. Patched with strict string casting.", fa: "تشخیص علت خطای اتصال WP Rocket به Cloudflare (پاس دادن اعداد به عنوان استرینگ) که باعث ۶۰۴ خطای کشنده در یک روز شده بود و وصله کردن آن." }, tags: { en: ["Sysadmin", "PHP 8.1"], fa: ["سرور", "PHP"] } },
      { title: { en: "JetSmartFilters Indexing Fix", fa: "اصلاح ایندکسینگ JetSmartFilters" }, text: { en: "Diagnosed and fixed third-party page-builder indexer issues where global indexers were silently overriding local custom JetEngine Listing Grid queries.", fa: "تشخیص و رفع مشکلات ایندکسر صفحه‌سازهای جانبی، جایی که ایندکسرهای سراسری بی‌سروصدا کوئری‌های گریدِ لوکال در JetEngine را لغو می‌کردند." }, tags: { en: ["JetEngine", "Architecture"], fa: ["JetEngine", "معماری"] } },
      { title: { en: "Silent Failure Mapping", fa: "نقشه‌برداری خطاهای خاموش" }, text: { en: "Documented WordPress boundary failures (e.g., register_post_type failing silently over 20 chars, nested forms breaking meta boxes) to cut debugging time across agency projects.", fa: "مستندسازی خرابی‌های مرزی وردپرس (مثلا خرابی خاموشِ register_post_type بالای ۲۰ کاراکتر، فرم‌های تو در تو که متا باکس‌ها را می‌شکنند) برای کاهش زمان دیباگ پروژه‌های آژانس." }, tags: { en: ["Diagnostics", "WordPress API"], fa: ["عیب‌یابی", "WordPress API"] } }
    ]
  },
  {
    id: 7, title: { en: "Growth & SEO", fa: "رشد و سئو تکنیکال" }, subtitle: { en: "Technical Content Architecture", fa: "معماری محتوای فنی" }, color: "pink",
    stories: [
      { title: { en: "Technical SEO Scaling", fa: "توسعه ابعاد سئو تکنیکال" }, text: { en: "Built a 30-term identity-verification glossary from a Python script, generating both page markup and JSON-LD schema to prevent content drift.", fa: "ساخت یک واژه‌نامه ۳۰ کلمه‌ایِ تایید هویت با استفاده از اسکریپت پایتون، که کدهای HTML و اسکیما JSON-LD را به صورت خودکار تولید می‌کرد." }, tags: { en: ["JSON-LD", "Python"], fa: ["اسکیما", "پایتون"] } },
      { title: { en: "Legacy-URL Redirect Engine", fa: "موتور ریدایرکت آدرس‌های قدیمی" }, text: { en: "Built an mu-plugin handling 145 URL migrations with 8 resolution strategies, including mojibake repair for double-encoded RTL URLs.", fa: "توسعه افزونه‌ای اختصاصی برای مدیریت ۱۴۵ انتقال URL با ۸ استراتژی مختلف، از جمله ترمیم باگِ اینکودِ دوگانهِ آدرس‌های فارسی." }, tags: { en: ["Migration", "Technical SEO"], fa: ["مهاجرت سایت", "سئو تکنیکال"] } },
      { title: { en: "Custom WordPress Hubs", fa: "هاب‌های سفارشی وردپرس" }, text: { en: "Built a custom WordPress magazine theme natively in RTL (Jalali dates, no heavy page builders) plus a companion plugin connecting articles to bookings with UTM tracking.", fa: "توسعه یک قالب مجله‌ای اختصاصی وردپرس به صورت بومیِ راست‌چین (بدون صفحه‌سازهای سنگین، تاریخ جلالی) و یک افزونه جانبی برای اتصال مقالات به رزروها با ردیابی UTM." }, tags: { en: ["Theme Dev", "GSC"], fa: ["توسعه قالب", "سرچ کنسول"] } },
      { title: { en: "Farsi B2B Landing Pages", fa: "لندینگ‌پیج‌های B2B فارسی" }, text: { en: "Built B2B content hubs utilizing 16 months of Google Search Console query data, deliberately filtering impressions to avoid keyword cannibalization with existing content.", fa: "توسعه هاب‌های محتوایی B2B با استفاده از ۱۶ ماه داده سرچ‌کنسول، و فیلتر کردنِ عمدی کلمات کلیدی برای جلوگیری از همنوع‌خواری (Cannibalization) با صفحات قبلی." }, tags: { en: ["Data Analysis", "Content Strategy"], fa: ["تحلیل داده", "استراتژی محتوا"] } },
      { title: { en: "Category Page Experimentation", fa: "آزمایش روی صفحات دسته‌بندی" }, text: { en: "Measured a category-page content program using 28-day splits. Proved a +37.9% click increase in Batch 1 while the untouched control group fell by 10.4%.", fa: "اندازه‌گیری برنامه محتوایی دسته‌بندی با استفاده از تستِ اسپلیتِ ۲۸ روزه. اثبات افزایش کلیکِ ۳۷.۹+ درصدی در دسته اول در حالی که گروهِ کنترلِ دست‌نخورده ۱۰.۴٪ افت کرد." }, tags: { en: ["A/B Testing", "CRO"], fa: ["تست A/B", "بهینه‌سازی تبدیل"] } },
      { title: { en: "Schema Geometry Repair", fa: "تعمیر هندسه اسکیما" }, text: { en: "Ran technical SEO passes fixing schema errors like priceValidUntil emitting Jalali dates where Google expects Gregorian, and paginated self-canonicals for loop grids.", fa: "اجرای پاس‌های سئوی فنی برای رفع خطاهای اسکیما مانند priceValidUntil که به جای میلادی تاریخ جلالی می‌داد و تگ‌های کنونیکالِ صفحه‌بندی شده برای حلقه‌های محصولات." }, tags: { en: ["Structured Data", "Crawling"], fa: ["داده‌های ساختاریافته", "خزش موتورهای جستجو"] } }
    ]
  },
  {
    id: 8, title: { en: "Agency Scale", fa: "اسکیل آژانسی" }, subtitle: { en: "Performance & Reliability", fa: "پرفورمنس و پایداری" }, color: "red",
    stories: [
      { title: { en: "50+ Projects Shipped", fa: "تحویل بیش از ۵۰ پروژه" }, text: { en: "Consistently achieved 90+ Google PageSpeed scores across more than 50 delivered client websites through meticulous performance auditing and asset management.", fa: "دستیابی مستمر به امتیاز بالای ۹۰ در گوگل پیج‌اسپید در بیش از ۵۰ وب‌سایتِ تحویل داده‌شده به مشتریان از طریق ممیزی دقیق عملکرد و مدیریت فایل‌ها در نیتاوب." }, tags: { en: ["Core Web Vitals", "Optimization"], fa: ["هسته حیاتی گوگل", "بهینه‌سازی"] } },
      { title: { en: "High-Traffic E-Commerce Perf", fa: "پرفورمنس فروشگاه‌های پرترافیک" }, text: { en: "Slashed mobile checkout times from 4.8s to 2.1s (PageSpeed 52 to 84) by diagnosing severe plugin bloat and writing conditional loading logic.", fa: "کاهش زمان بارگذاری صفحه پرداخت موبایل از ۴.۸ به ۲.۱ ثانیه (ارتقا امتیاز از ۵۲ به ۸۴) با تشخیصِ سربار افزونه‌ها و نوشتن لاجیکِ بارگذاریِ مشروط." }, tags: { en: ["JavaScript", "Load Time"], fa: ["جاوااسکریپت", "سرعت لود"] } },
      { title: { en: "Server Ops & Reliability", fa: "پایداری سرورها" }, text: { en: "Maintained zero post-launch downtime incidents across 20+ client VPS/Cloudflare environments during tenure at NitaWeb agency.", fa: "حفظ رکورد «صفر قطعی» پس از لانچ برای محیط‌های ابری/VPS کلاینت‌ها (بیش از ۲۰ سرور) در طول دوره فعالیت در آژانس نیتاوب." }, tags: { en: ["Cloudflare", "VPS"], fa: ["کلودفلر", "سرور لینوکس"] } },
      { title: { en: "Agency API Tooling", fa: "توسعه ابزارهای API آژانسی" }, text: { en: "Engineered internal agency REST APIs and n8n workflows that successfully cut repetitive developer setup and maintenance tasks by 40%.", fa: "مهندسی API های داخلی REST و ورک‌فلوهای n8n که با موفقیت کارهای تکراری توسعه و نگهداری را تا ۴۰ درصد برای برنامه‌نویسانِ آژانس کاهش داد." }, tags: { en: ["Internal Tools", "Efficiency"], fa: ["ابزارهای داخلی", "بهره‌وری"] } },
      { title: { en: "Shopify CRO Audits", fa: "ممیزی نرخ تبدیل شاپیفای" }, text: { en: "Ran Shopify CRO audits across multiple UAE Digital Solutions clients, establishing a repeatable system driving 20-30% conversion improvements post-launch.", fa: "اجرای حسابرسی نرخ تبدیل (CRO) روی چندین فروشگاه شاپیفای برای مشتریان امارات، و ایجاد سیستمی قابل تکرار که باعث بهبود ۲۰ تا ۳۰ درصدیِ نرخ تبدیل پس از راه‌اندازی شد." }, tags: { en: ["Shopify", "CRO"], fa: ["شاپیفای", "CRO"] } },
      { title: { en: "Multi-Channel Outreach Engine", fa: "موتور دسترسی چندکاناله" }, text: { en: "Designed a 14-day outreach sequence mapping Iranian freelancer sourcing channels, defining AED pricing tiers (Starter/Pro/Enterprise) backed by 25-40% proposal-to-close rates.", fa: "طراحی سکانس ارتباطی ۱۴ روزه در کانال‌های استعدادیابی فریلنسر ایرانی، تعریف سطوح قیمت‌گذاری درهمی (Starter/Pro/Enterprise) با تضمین نرخ تبدیل ۲۵ تا ۴۰ درصدی از پروپوزال به فروش." }, tags: { en: ["Sales Operations", "Outreach"], fa: ["عملیات فروش", "ارتباطات"] } }
    ]
  }
];

const TOTAL_PAGES = caseStudies.length + 1;

function SceneController({ scrollContainerRef, onPageChange }: { scrollContainerRef: React.RefObject<HTMLElement | null>, onPageChange: (page: number) => void }) {
  const scrollRef = useRef<THREE.Group>(null);

  useFrame((state, delta) => {
    if (scrollContainerRef.current && scrollRef.current) {
      const { scrollTop, scrollHeight, clientHeight } = scrollContainerRef.current;
      const maxScroll = scrollHeight - clientHeight;
      const progress = maxScroll > 0 ? scrollTop / maxScroll : 0;
      
      const targetY = progress * 80;
      scrollRef.current.position.y = THREE.MathUtils.damp(scrollRef.current.position.y, targetY, 4, delta);

      const currentPage = Math.round(progress * (TOTAL_PAGES - 1));
      onPageChange(currentPage);
    }
  });

  return (
    <group ref={scrollRef}>
      <Float speed={1.5} rotationIntensity={0.2} floatIntensity={0.5}><ProductNode position={[4, -10, -2]} color="#3b82f6" /></Float>
      <Float speed={2} rotationIntensity={0.2} floatIntensity={0.5}><MarketplaceNode position={[-4, -20, 1]} color="#8b5cf6" /></Float>
      <Float speed={1.2} rotationIntensity={0.2} floatIntensity={0.5}><InfraNode position={[4, -30, -1]} color="#f97316" /></Float>
      <Float speed={1.8} rotationIntensity={0.1} floatIntensity={0.4}><AINode position={[-4, -40, 0]} color="#10b981" /></Float>
      <Float speed={1.5} rotationIntensity={0.2} floatIntensity={0.5}><ReactNode position={[4, -50, -2]} color="#14b8a6" /></Float>
      <Float speed={1.4} rotationIntensity={0.3} floatIntensity={0.6}><DebugNode position={[-4, -60, -2]} color="#eab308" /></Float>
      <Float speed={1.2} rotationIntensity={0.2} floatIntensity={0.5}><SeoNode position={[4, -70, -1]} color="#ec4899" /></Float>
      <Float speed={1.1} rotationIntensity={0.2} floatIntensity={0.5}><ScaleNode position={[-4, -80, 1]} color="#ef4444" /></Float>
    </group>
  );
}

export default function Home() {
  const { isDarkMode, setIsDarkMode, language, setLanguage } = useTheme(); 
  const t = translations[language]; 
  
  const [activePage, setActivePage] = useState(0);
  const [showTLDR, setShowTLDR] = useState(false);
  const containerRef = useRef<HTMLElement>(null);

  const bgMain = isDarkMode ? 'bg-[#050505]' : 'bg-[#f4f4f5]';
  const textMain = isDarkMode ? 'text-gray-200' : 'text-gray-800';
  const textHeading = isDarkMode ? 'text-white' : 'text-gray-900';
  const textMuted = isDarkMode ? 'text-gray-400' : 'text-gray-500';
  
  const heroGradient = isDarkMode ? 'from-white via-gray-200 to-gray-800' : 'from-gray-900 via-gray-700 to-gray-400';
  const tagBg = isDarkMode ? 'bg-gray-800 text-gray-300' : 'bg-gray-200 text-gray-700';
  const cardBg = isDarkMode ? 'bg-black/60 border-white/5 shadow-[0_30px_60px_rgba(0,0,0,0.5)]' : 'bg-white/70 border-white/40 shadow-xl';
  const timelineLine = isDarkMode ? 'border-gray-800' : 'border-gray-300';
  const timelineDot = isDarkMode ? 'bg-gray-700' : 'bg-gray-300';

  const jumpToPage = useCallback((index: number) => {
    if (containerRef.current) {
      const targetTop = index * window.innerHeight;
      containerRef.current.scrollTo({ top: targetTop, behavior: 'smooth' });
    }
  }, []);

  const dir = language === 'fa' ? 'rtl' : 'ltr';

  return (
    <main dir={dir} className={`w-full h-screen ${bgMain} ${textMain} relative overflow-hidden selection:bg-blue-500/30 selection:text-blue-600 transition-colors duration-500`}>
      
      {/* 3D Canvas - در پس‌زمینه با z-0 */}
      <div className="absolute inset-0 z-0 pointer-events-auto">
        <Canvas camera={{ position: [0, 0, 15], fov: 35 }}>
          <ambientLight intensity={isDarkMode ? 0.1 : 0.8} />
          <directionalLight position={[5, 10, 5]} intensity={isDarkMode ? 1.5 : 2} color="#ffffff" />
          <spotLight position={[-10, 10, -10]} intensity={isDarkMode ? 1 : 0.2} color="#3b82f6" />
          <Environment preset={isDarkMode ? "night" : "city"} />
          <EffectComposer>
            <Bloom luminanceThreshold={isDarkMode ? 0.1 : 0.7} mipmapBlur intensity={isDarkMode ? 2 : 1} />
            <Noise opacity={isDarkMode ? 0.04 : 0.02} />
            <Vignette eskil={false} offset={0.1} darkness={isDarkMode ? 1.2 : 0.7} />
          </EffectComposer>
          <DataParticles count={1500} />
          <SceneController scrollContainerRef={containerRef} onPageChange={setActivePage} />
        </Canvas>
      </div>

      {/* 
        لایه‌ی اسکرول کاملاً pointer-events-auto است.
        برای دسترسی به 3D پشتِ آن در جاهای خالی، از قابلیت‌های جدیدتر استفاده می‌شه، اما فعلاً اولویت با اسکرول بومیه.
      */}
      <section ref={containerRef} className="absolute inset-0 z-10 overflow-y-auto overflow-x-hidden scroll-smooth snap-y snap-mandatory pointer-events-auto">
        
        {/* Hero */}
        <div className="w-full h-screen snap-start flex flex-col justify-center items-center text-center px-6">
          <div className="inline-block mb-4 px-4 py-1.5 rounded-full border border-blue-500/30 bg-blue-500/10 backdrop-blur-md">
              <span className={`text-[11px] uppercase tracking-widest font-bold ${language==='en'?'font-mono':''} ${isDarkMode ? 'text-blue-300' : 'text-blue-600'}`}>
                {t.heroTag}
              </span>
          </div>
          
          <h1 className={`text-5xl md:text-7xl lg:text-8xl font-black tracking-tighter text-transparent bg-clip-text bg-linear-to-b ${heroGradient} mb-4 drop-shadow-2xl transition-colors duration-500`}>
            {t.heroTitle}
          </h1>
          
          <h2 className={`text-sm md:text-lg lg:text-xl ${language==='en'?'font-mono':''} ${textMuted} mb-6 flex flex-wrap justify-center gap-2 md:gap-4 transition-colors`}>
            <span>{t.heroSkills[0]}</span> 
            <span className="text-blue-500">|</span> 
            <span>{t.heroSkills[1]}</span> 
            <span className="text-orange-500">|</span> 
            <span>{t.heroSkills[2]}</span>
          </h2>
          
          <p className={`text-sm md:text-base font-light ${textMuted} max-w-2xl leading-relaxed mb-8 transition-colors`}>
            {t.heroDescStart} <strong className="text-blue-500 font-medium">{t.heroDescNext}</strong>{t.heroDescMiddle} <strong className="text-orange-500 font-medium">{t.heroDescData}</strong>{t.heroDescAnd} <strong className="text-emerald-500 font-medium">{t.heroDescAI}</strong>.
          </p>

          <div className="flex flex-col sm:flex-row gap-4">
             <button onClick={() => setShowTLDR(true)} className={`px-8 py-3.5 font-bold text-sm rounded-lg transition-all shadow-lg hover:scale-105 ${isDarkMode ? 'bg-white text-black hover:bg-gray-200' : 'bg-gray-900 text-white hover:bg-gray-800'}`}>
                {t.btnTLDR}
             </button>
             <a href="/resume.pdf" target="_blank" className={`px-8 py-3.5 border font-bold text-sm rounded-lg transition-all backdrop-blur-md ${isDarkMode ? 'border-gray-600 bg-black/50 text-white hover:bg-gray-800' : 'border-gray-300 bg-white/50 text-gray-900 hover:bg-gray-100'}`}>
                {t.btnPDF}
             </a>
          </div>

          <div className="mt-12 flex flex-col items-center gap-3 animate-pulse opacity-60">
            <div className={`w-px h-12 bg-linear-to-b from-transparent ${isDarkMode ? 'via-white' : 'via-black'} to-transparent`}></div>
            <span className={`${language==='en'?'font-mono':''} text-[9px] tracking-[0.3em] uppercase ${textHeading}`}>{t.scrollHint}</span>
          </div>
        </div>

        {/* Case Studies */}
        {caseStudies.map((study, index) => {
          const isRightSide = index % 2 !== 0; 
          const theme = themeColors[study.color];
          
          const alignClass = language === 'fa'
            ? (isRightSide ? 'items-start md:pl-20 lg:pl-32' : 'items-end md:pr-20 lg:pr-32')
            : (isRightSide ? 'items-end md:pr-20 lg:pr-32' : 'items-start md:pl-20 lg:pl-32');

          const lineDir = language === 'fa' ? 'border-r pr-6 pl-0' : 'border-l pl-6 pr-0';
          const dotPos = language === 'fa' ? '-right-[5px]' : '-left-[5px]';
          const gradDir = language === 'fa' 
            ? (isRightSide ? 'right-0 bg-linear-to-l' : 'left-0 bg-linear-to-r')
            : (isRightSide ? 'left-0 bg-linear-to-r' : 'right-0 bg-linear-to-l');

          return (
            <div key={study.id} className={`w-full h-screen snap-start flex flex-col justify-center px-6 pointer-events-none ${alignClass}`}>
              {/* کارت‌ها کلیک‌خور هستن */}
              <div className={`w-full max-w-2xl ${cardBg} p-8 rounded-3xl backdrop-blur-2xl relative overflow-hidden pointer-events-auto group ${theme.hover} transition-colors duration-500`}>
                <div className={`absolute top-0 w-full h-1 ${gradDir} ${theme.grad} opacity-50`}></div>
                
                <div className="flex items-center gap-3 mb-6">
                    <span className={`${language==='en'?'font-mono':''} text-sm ${theme.text}`}>0{study.id}.</span>
                    <h2 className={`text-3xl font-bold ${textHeading} tracking-tight`}>{study.title[language as 'en' | 'fa']}</h2>
                </div>
                
                <div className={`space-y-8 max-h-[50vh] overflow-y-auto ${language==='fa'?'pl-4':'pr-4'} scrollbar-thin ${isDarkMode ? 'scrollbar-thumb-gray-700' : 'scrollbar-thumb-gray-300'} scrollbar-track-transparent cursor-ns-resize`}>
                  {study.stories.map((story, sIndex) => (
                    <div key={sIndex} className={`relative ${lineDir} ${timelineLine} ${theme.hover} transition-colors duration-500`}>
                      <div className={`absolute ${dotPos} top-1.5 w-2 h-2 rounded-full ${sIndex === 0 ? theme.bg : timelineDot} shadow-[0_0_10px_rgba(0,0,0,0.2)]`}></div>
                      <h3 className={`${textHeading} font-medium mb-2 text-lg`}>{story.title[language as 'en' | 'fa']}</h3>
                      <p className={`${textMuted} text-sm leading-relaxed font-light mb-4`}>
                        {story.text[language as 'en' | 'fa']}
                      </p>
                      <div className="flex flex-wrap gap-2">
                        {story.tags[language as 'en' | 'fa'].map((tag: string, tIndex: number) => (
                          <span key={tIndex} className={`px-2 py-1 text-[10px] ${language==='en'?'font-mono':''} rounded ${tIndex === 0 ? `${theme.badgeBg} ${theme.text} border ${theme.badgeBorder}` : tagBg}`}>
                            {tag}
                          </span>
                        ))}
                      </div>
                    </div>
                  ))}
                  <div className={`py-4 text-center border-t ${timelineLine} mt-4`}>
                    <span className={`text-[9px] ${language==='en'?'font-mono':''} ${textMuted} tracking-widest uppercase`}>{t.chapterEnd} 0{study.id}</span>
                  </div>
                </div>

              </div>
            </div>
          );
        })}
      </section>

      {/* Header */}
      <header className="fixed top-0 left-0 w-full p-6 lg:px-12 z-40 flex justify-between items-start pointer-events-none" dir="ltr">
        <div className="flex flex-col gap-1">
          <div className="flex items-center gap-3">
             {/* فراخوانی لوگو */}
             <div className={`w-8 h-8 relative flex items-center justify-center pointer-events-auto bg-transparent`}>
                <Image src="/54439597.png" alt="Raam Logo" width={32} height={32} className={`object-contain ${isDarkMode ? 'invert opacity-90' : 'opacity-80'}`} />
             </div>
             <span className={`text-2xl font-black tracking-tighter ${textHeading}`}>RAAM<span className="text-gray-500">.DEV</span></span>
          </div>
          <div className="flex items-center gap-2 mt-2">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse shadow-[0_0_8px_rgba(16,185,129,0.8)]"></span>
            <span className={`text-[10px] ${textMuted} font-mono uppercase tracking-[0.2em]`}>System Active</span>
          </div>
        </div>
        
        <nav className="pointer-events-auto flex items-center gap-4 md:gap-8 text-xs font-mono tracking-widest uppercase">
          <button 
            onClick={() => setLanguage(language === 'en' ? 'fa' : 'en')} 
            className={`font-bold transition-colors ${textMuted} hover:${textHeading}`}
          >
            {language === 'en' ? 'FA' : 'EN'}
          </button>

          <button 
            onClick={() => setIsDarkMode(!isDarkMode)} 
            title="Toggle Theme"
            className={`flex items-center justify-center w-9 h-9 rounded-full border transition-all duration-300 shadow-md hover:scale-105 ${isDarkMode ? 'bg-gray-800 border-gray-700 text-yellow-400 hover:bg-gray-700' : 'bg-white border-gray-300 text-indigo-500 hover:bg-gray-50'}`}
          >
            {isDarkMode ? '🌙' : '☀️'}
          </button>
        </nav>
      </header>

      {/* Nav Menu */}
      <nav className={`fixed ${language==='fa'?'left-8':'right-8'} top-1/2 -translate-y-1/2 z-40 hidden lg:flex flex-col gap-5 pointer-events-auto`} dir="ltr">
        {t.navLabels.map((label, index) => (
          <button
            key={index}
            onClick={() => jumpToPage(index)}
            className={`group flex items-center gap-4 outline-none relative cursor-pointer ${language==='fa'?'justify-start':'justify-end'}`}
          >
            <span className={`${language==='en'?'font-mono':''} text-[9px] tracking-[0.2em] transition-all duration-500 absolute ${language==='fa'?'left-8':'right-8'} whitespace-nowrap
              ${activePage === index 
                ? `${textHeading} opacity-100 translate-x-0` 
                : `${textMuted} opacity-0 ${language==='fa'?'-translate-x-2':'translate-x-2'} group-hover:opacity-100 group-hover:translate-x-0 group-hover:${isDarkMode ? 'text-white' : 'text-gray-900'}`
              }`}
            >
              {label}
            </span>
            <div className="relative flex items-center justify-center w-4 h-4">
               {/* رفع مشکل نمایش خط */}
               <div className={`absolute w-px transition-all duration-500 ${
                  activePage === index ? 'h-8 bg-blue-500' : `h-4 ${isDarkMode ? 'bg-gray-800' : 'bg-gray-300'}`
               }`} />
               {activePage === index && (
                 <div className={`absolute w-2 h-2 rounded-full ${isDarkMode ? 'bg-white shadow-[0_0_15px_rgba(255,255,255,0.8)]' : 'bg-gray-900 shadow-[0_0_10px_rgba(0,0,0,0.5)]'} z-10`} />
               )}
            </div>
          </button>
        ))}
      </nav>

      <div className={`fixed bottom-8 ${language==='fa'?'right-6 md:right-12':'left-6 md:left-12'} z-40 pointer-events-none`} dir={dir}>
        <p className={`text-xs ${textMuted} ${language==='en'?'font-mono':''} flex items-center gap-2`}>
          <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse drop-shadow-[0_0_5px_rgba(34,197,94,1)]"></span>
          {t.status}
        </p>
      </div>

      <div className="pointer-events-auto">
        <Terminal />
      </div>

      {/* Modal TL;DR */}
      {showTLDR && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 pointer-events-auto">
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setShowTLDR(false)}></div>
          
          <div className={`relative w-full max-w-3xl border rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh] ${isDarkMode ? 'bg-[#0a0a0a] border-gray-800' : 'bg-white border-gray-200'}`}>
            <div className={`flex justify-between items-start p-6 border-b ${isDarkMode ? 'border-gray-800 bg-gray-900/50' : 'border-gray-200 bg-gray-50/80'}`}>
              <div>
                 <h3 className={`text-2xl font-bold ${textHeading} tracking-tight`}>{t.heroTag}</h3>
                 <p className={`text-sm ${textMuted} ${language==='en'?'font-mono':''} mt-1`}>{t.modalSubtitle}</p>
              </div>
              <button onClick={() => setShowTLDR(false)} className={`${textMuted} hover:${isDarkMode ? 'text-white' : 'text-gray-900'} p-2 outline-none`}>
                 <svg width="24" height="24" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
              </button>
            </div>
            
            <div className="p-6 overflow-y-auto space-y-8 flex-1 scroll-smooth">
               <div>
                  <h4 className={`text-[10px] ${language==='en'?'font-mono':''} text-blue-500 uppercase tracking-widest mb-3`}>{t.targetRoles}</h4>
                  <div className="flex flex-wrap gap-2">
                     {t.roles.map((role, idx) => (
                       <span key={idx} className={`px-3 py-1.5 border rounded-md text-sm ${tagBg}`}>{role}</span>
                     ))}
                  </div>
               </div>
               
               <div>
                  <h4 className={`text-[10px] ${language==='en'?'font-mono':''} text-purple-500 uppercase tracking-widest mb-3`}>{t.coreStack}</h4>
                  <div className="flex flex-wrap gap-2" dir="ltr">
                     <span className="px-3 py-1 bg-purple-500/10 border border-purple-500/20 text-purple-500 rounded text-xs font-mono">Next.js 16 (App Router)</span>
                     <span className="px-3 py-1 bg-purple-500/10 border border-purple-500/20 text-purple-500 rounded text-xs font-mono">React & TypeScript</span>
                     <span className="px-3 py-1 bg-purple-500/10 border border-purple-500/20 text-purple-500 rounded text-xs font-mono">PHP & WooCommerce</span>
                     <span className="px-3 py-1 bg-purple-500/10 border border-purple-500/20 text-purple-500 rounded text-xs font-mono">Tailwind CSS</span>
                     <span className="px-3 py-1 bg-purple-500/10 border border-purple-500/20 text-purple-500 rounded text-xs font-mono">GA4 & GTM</span>
                     <span className="px-3 py-1 bg-purple-500/10 border border-purple-500/20 text-purple-500 rounded text-xs font-mono">Supabase & SQL</span>
                     <span className="px-3 py-1 bg-purple-500/10 border border-purple-500/20 text-purple-500 rounded text-xs font-mono">n8n Automation</span>
                     <span className="px-3 py-1 bg-purple-500/10 border border-purple-500/20 text-purple-500 rounded text-xs font-mono">Gemini / AI Workflows</span>
                  </div>
               </div>
               
               <div>
                  <h4 className={`text-[10px] ${language==='en'?'font-mono':''} text-emerald-500 uppercase tracking-widest mb-3`}>{t.topImpact}</h4>
                  <ul className={`space-y-3 text-sm ${isDarkMode ? 'text-gray-200' : 'text-gray-700'} font-light leading-relaxed`}>
                    <li className="flex gap-3 items-start">
                      <span className="text-emerald-500 mt-0.5">■</span> 
                      {language === 'fa' ? 'کشف نشت ۱۵.۸ میلیون یورویی با تحلیل قیف فروش شاپیفای' : 'Discovered €15.8M revenue tracking leak via Shopify funnel analysis.'}
                    </li>
                    <li className="flex gap-3 items-start">
                      <span className="text-emerald-500 mt-0.5">■</span> 
                      {language === 'fa' ? 'افزایش ۸۲ درصدی تبدیل تماس از طریق بازطراحی UI پلتفرم e-KYC' : 'Drove +82% call conversions by rebuilding e-KYC UI components.'}
                    </li>
                    <li className="flex gap-3 items-start">
                      <span className="text-emerald-500 mt-0.5">■</span> 
                      {language === 'fa' ? 'طراحی سیستم کامل سفارشات B2B آفلاین با افزونه‌های کاستوم' : 'Built complete B2B offline checkout logic & dashboards.'}
                    </li>
                    <li className="flex gap-3 items-start">
                      <span className="text-emerald-500 mt-0.5">■</span> 
                      {language === 'fa' ? 'کاهش اتکای تیم به نرم‌افزار با ساخت ربات تلگرامی جمینای+نوشن' : 'Shipped zero-cost AI Telegram bots bypassing hard API limits.'}
                    </li>
                  </ul>
               </div>
            </div>
            
            <div className={`p-5 border-t flex justify-end items-center gap-4 ${isDarkMode ? 'border-gray-800 bg-gray-900/50' : 'border-gray-200 bg-gray-50/80'}`}>
               <button onClick={() => setShowTLDR(false)} className={`${textMuted} hover:${isDarkMode ? 'text-white' : 'text-gray-900'} text-sm font-medium transition-colors`}>{t.modalClose}</button>
               <a href="/resume.pdf" target="_blank" className="px-5 py-2.5 bg-blue-600 hover:bg-blue-500 text-white rounded-lg text-sm font-bold transition-all shadow-[0_0_15px_rgba(37,99,235,0.4)]">
                 {t.btnPDF}
               </a>
            </div>
          </div>
        </div>
      )}

    </main>
  );
}