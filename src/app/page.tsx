'use client';

import { useState, useRef, useEffect, useCallback, Suspense } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Environment, Float } from '@react-three/drei';
import { EffectComposer, Bloom, Vignette, Noise } from '@react-three/postprocessing';
import * as THREE from 'three';
import Image from 'next/image';
import Link from 'next/link';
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
      { label: "Intro", icon: "👋" },
      { label: "Product Arch", icon: "📐" },
      { label: "B2B Commerce", icon: "🛒" },
      { label: "Data & Infra", icon: "📊" },
      { label: "AI Workflows", icon: "🤖" },
      { label: "Frontend", icon: "⚛️" },
      { label: "WP Debugging", icon: "🐛" },
      { label: "Growth & SEO", icon: "📈" },
      { label: "Agency Scale", icon: "🏢" }
    ],
    contactWays: "Contact Ways",
    introTitle: "BUILDING DIGITAL PRODUCTS THAT DRIVE REVENUE.",
    introSub: "Over the past 5 years, I've transformed complex business challenges into scalable web architectures.",
    introHighlights: [
      { text: "€15.8M", desc: "Leak Detection" },
      { text: "Zero-Cost", desc: "AI Agents" },
      { text: "90+", desc: "Performance Score" }
    ],
    introCTA: "Explore the 3D Nodes Below"
  },
  fa: {
    heroTag: "رامین (رام) احمدی",
    heroTitle: "Product Engineer",
    heroSkills: ["توسعه‌دهنده فرانت‌اند", "متخصص وردپرس", "مدیر محصول"],
    heroDescStart: "متخصص در ",
    heroDescNext: "معماری Next.js",
    heroDescMiddle: "، ",
    heroDescData: "Data Pipelines",
    heroDescAnd: " و ",
    heroDescAI: "AI Workflows",
    btnTLDR: "خلاصه رزومه (TL;DR)",
    btnPDF: "دانلود PDF",
    scrollHint: "برای دیدن پروژه‌ها اسکرول کنید",
    chapterEnd: "پایان بخش",
    status: "وضعیت: آماده همکاری و جابجایی",
    modalSubtitle: "تهران، ایران | آماده جابجایی",
    modalClose: "بستن",
    targetRoles: "موقعیت‌های هدف",
    coreStack: "Tech Stack اصلی",
    topImpact: "دستاوردها و تاثیرات برتر",
    roles: ["توسعه‌دهنده فرانت‌اند", "مهندس ارشد وردپرس/ووکامرس", "مدیر محصول"],
    navLabels: [
      { label: "مقدمه", icon: "👋" },
      { label: "Product Arch", icon: "📐" },
      { label: "B2B Commerce", icon: "🛒" },
      { label: "Data & Infra", icon: "📊" },
      { label: "AI Workflows", icon: "🤖" },
      { label: "Frontend", icon: "⚛️" },
      { label: "WP Debugging", icon: "🐛" },
      { label: "Growth & SEO", icon: "📈" },
      { label: "Agency Scale", icon: "🏢" }
    ],
    contactWays: "راه‌های ارتباطی",
    introTitle: "توسعه محصولاتی که مستقیماً باعث افزایش درآمد می‌شوند.",
    introSub: "طی ۵ سال گذشته، چالش‌های پیچیده کسب‌وکارها را به معماری‌های مقیاس‌پذیر و اتوماسیون‌های هوشمند تبدیل کرده‌ام.",
    introHighlights: [
      { text: "۱۵.۸M€", desc: "کشف نشت داده" },
      { text: "Zero-Cost", desc: "ایجنت‌های AI" },
      { text: "۹۰+", desc: "امتیاز پرفورمنس" }
    ],
    introCTA: "نُدهای سه‌بعدی را در ادامه کاوش کنید"
  }
};

const caseStudies = [
  {
    id: 1, title: { en: "Product Architecture", fa: "Product Architecture" }, subtitle: { en: "End-to-End SaaS & UI/UX Systems", fa: "طراحی سیستم‌های SaaS و رابط کاربری" }, color: "blue",
    stories: [
      { title: { en: "Data-Driven UI Redesign", fa: "طراحی مجدد مبتنی بر داده (UI Redesign)" }, text: { en: "Audited GA4 analytics (identifying 5.7k untracked calls) for U-ID's e-KYC platform. Led homepage and 11 service-page redesigns. Result: +82% call conversions in 3 weeks.", fa: "بررسی دقیق GA4 و شناسایی ۵۷۰۰ تماس ترکینگ‌نشده در سامانه U-ID. طراحی مجدد صفحه اصلی و ۱۱ صفحه خدمات که منجر به افزایش ۸۲ درصدی Conversion تماس در ۳ هفته شد." }, tags: { en: ["UX Research", "Conversion Optimization"], fa: ["تحقیقات UX", "CRO"] } },
      { title: { en: "SANA Portal Component System", fa: "سیستم کامپوننت پورتال ثنا" }, text: { en: "Rebuilt core UI components for U-ID. Shifted the mega menu to a 4-column intent grid and collapsed mobile footer height from 1310px to 843px.", fa: "بازنویسی کامپوننت‌های اصلی UI برای U-ID. تغییر مگامنو به یک گرید ۴ ستونه و کاهش ارتفاع فوتر موبایل از ۱۳۱۰ به ۸۴۳ پیکسل برای جلوگیری از خستگی کاربر." }, tags: { en: ["Component Architecture", "Mobile First"], fa: ["معماری کامپوننت", "Mobile First"] } },
      { title: { en: "RTL Geometry Debugging", fa: "دیباگینگ چیدمان RTL" }, text: { en: "Fixed deep RTL layout bugs across U-ID where offsetLeft logic in JavaScript conflicted with CSS logical properties during hover animations.", fa: "رفع باگ‌های عمیق چیدمان RTL در سراسر U-ID، جایی که لاجیک offsetLeft در جاوا اسکریپت با Logical Properties در CSS تداخل داشت." }, tags: { en: ["Debugging", "RTL Persian"], fa: ["Debugging", "RTL"] } },
      { title: { en: "SaaS Go-To-Market & CRM", fa: "استراتژی Go-To-Market برای SaaS" }, text: { en: "Designed the launch strategy (1-month trial, VIP tiers) for a beauty salon marketplace. Set up a comprehensive Notion CRM, sprint hub, and financial tracker for the startup team.", fa: "طراحی استراتژی عرضه (نسخه آزمایشی یک‌ماهه، سطوح VIP) برای پلتفرم تایمام. راه‌اندازی CRM جامع، هاب اسپرینت‌ها و سیستم پیگیری مالی در Notion برای تیم." }, tags: { en: ["Product Management", "Notion API"], fa: ["مدیریت محصول", "Notion API"] } },
      { title: { en: "Brand Identity & Design System", fa: "هویت برند و Design System" }, text: { en: "Established a scalable brand identity for Timeam. Transformed the visual system with a custom brand mark, locked Vazirmatn typography, and native RTL component libraries.", fa: "ایجاد یک هویت برند مقیاس‌پذیر برای تایمام. توسعه دیزاین سیستم با یک نشان تجاری سفارشی، تثبیت تایپوگرافی و ایجاد کتابخانه کامپوننت‌های Native RTL." }, tags: { en: ["Figma", "Design Systems"], fa: ["Figma", "Design System"] } },
      { title: { en: "Interactive Product Demos", fa: "دموهای تعاملی محصول" }, text: { en: "Built hero demo widgets replacing fake output with real validation math (e.g., 3D flipping card-to-IBAN, Luhn validation) to build developer trust before the pricing section.", fa: "ساخت ویجت‌های دموی Hero و جایگزینی خروجی‌های Fake با ریاضیات اعتبارسنجی واقعی (مانند کارت سه‌بعدی به شبا و الگوریتم Luhn) برای جلب اعتماد توسعه‌دهندگان." }, tags: { en: ["Interactive UI", "Fintech"], fa: ["Interactive UI", "Fintech"] } }
    ]
  },
  {
    id: 2, title: { en: "B2B E-Commerce", fa: "B2B E-Commerce" }, subtitle: { en: "Enterprise WooCommerce Mechanics", fa: "توسعه مکانیزم‌های سازمانی WooCommerce" }, color: "purple",
    stories: [
      { title: { en: "Offline B2B Wholesale Engine", fa: "موتور سفارشات عمده آفلاین (B2B Engine)" }, text: { en: "Built a complete offline B2B ordering system via custom plugins, replacing retail pricing bugs with a secure 'locked quote' system scoped strictly to bulk orders.", fa: "توسعه یک سیستم کامل سفارش‌گیری B2B به صورت آفلاین با پلاگین‌های کاستوم، جایگزین کردن باگ‌های قیمت‌گذاری خرد با سیستم امن «پیش‌فاکتور قفل‌شده» در یکجاپک." }, tags: { en: ["WooCommerce", "B2B Architecture"], fa: ["WooCommerce", "B2B Architecture"] } },
      { title: { en: "Custom Payment Gateways", fa: "درگاه‌های پرداخت کاستوم (Payment Gateways)" }, text: { en: "Engineered a WC_Payment_Gateway handling bank transfers, secure receipt uploads with randomized filenames, and a dedicated Sayadi cheque credit subsystem.", fa: "مهندسی درگاه‌های پرداخت اختصاصی برای انتقال بانکی، آپلود امن رسید با نام‌های رندوم و توسعه ساب‌سیستم اختصاصی برای ثبت و اعتبارسنجی چک‌های صیادی." }, tags: { en: ["PHP", "Payment APIs"], fa: ["PHP", "Payment APIs"] } },
      { title: { en: "ERP Sync & Pack-Size Fix", fa: "همگام‌سازی ERP (نرم‌افزار هلو)" }, text: { en: "Mapped Holoo accounting item codes to 600+ products. Diagnosed and fixed a critical sync bug overriding pack prices with single-unit prices by rebuilding the data model at the integration level.", fa: "مپینگ کدهای حسابداری نرم‌افزار هلو به بیش از ۶۰۰ محصول. شناسایی و دیباگِ کریتیکال باگی که قیمت بسته‌های عمده را با قیمت تکی جایگزین می‌کرد." }, tags: { en: ["ERP Integration", "Data Modeling"], fa: ["ERP Integration", "Data Modeling"] } },
      { title: { en: "Retention & Ticketing Dashboard", fa: "داشبورد اختصاصی My Account" }, text: { en: "Replaced the default 'My Account' with a custom AJAX dashboard featuring an inbox-style support ticket system with drag-and-drop attachments and wholesale tabs.", fa: "بازنویسی حساب کاربری پیش‌فرض WooCommerce به یک داشبورد AJAX کاستوم دارای سیستم تیکتینگ مشابه Inbox با قابلیت آپلود Drag & Drop فایل‌ها." }, tags: { en: ["React", "AJAX"], fa: ["React", "AJAX"] } },
      { title: { en: "IPPanel SMS Automation", fa: "اتوماسیون SMS مارکتینگ" }, text: { en: "Deployed a custom SMS retention plugin bypassing email entirely. Automated abandoned-cart reminders, cashback rewards, and occasion-based campaigns on a Jalali calendar.", fa: "توسعه یک افزونه کاستوم برای نگهداشت پیامکی با دور زدن کامل ایمیل. اتوماسیون یادآوری Abandoned Cart، کش‌بک و کمپین‌های مبتنی بر تقویم جلالی." }, tags: { en: ["SMS Automation", "CRM"], fa: ["SMS Automation", "CRM"] } },
      { title: { en: "Address Book & Bulk UI", fa: "دفترچه آدرس و Bulk UI" }, text: { en: "Integrated a multi-address book via Neshan Maps APIs. Built a fast bulk-order screen with SKU/name search-as-you-type and live totals replacing native WooCommerce loops.", fa: "یکپارچه‌سازی دفترچه آدرس چندگانه با API نقشه نشان. توسعه فرم Bulk Order سریع با قابلیت سرچ زنده SKU و جایگزینی لوپ‌های پیش‌فرض ووکامرس." }, tags: { en: ["React UI", "Maps API"], fa: ["React UI", "Maps API"] } }
    ]
  },
  {
    id: 3, title: { en: "Data Infrastructure", fa: "Data Infrastructure" }, subtitle: { en: "Analytics, Leaks & Migrations", fa: "آنالیتیکس، دیتابیس و مهاجرت‌ها" }, color: "orange",
    stories: [
      { title: { en: "€15.8M Revenue Leak Detection", fa: "تشخیص نشت ۱۵.۸ میلیون یورویی درآمد" }, text: { en: "Data leaks are revenue leaks. Ran a 3-month GA4/Shopify funnel analysis for Bodylab24 GmbH and discovered a critical €15.8M quarterly revenue tracking gap.", fa: "نشت دیتا مساوی با نشت درآمد است. اجرای تحلیل ۳ ماهه قیف فروش GA4/Shopify برای برند آلمانی Bodylab24 و کشف گپِ ترکینگ ۱۵.۸ میلیون یورویی." }, tags: { en: ["GA4", "Shopify"], fa: ["Data Analysis", "Shopify"] } },
      { title: { en: "Order Capture Restoration", fa: "ترمیم Order Capture در GA4" }, text: { en: "Restored GA4 order capture from ~39% to ~94% on Yekjapack by writing a priority-1 mu-plugin that bypassed a bank gateway's 17-second synchronous sync delay.", fa: "بازیابی نرخ ثبت سفارشات در GA4 از ۳۹٪ به ۹۴٪ با توسعه یک MU-Plugin که تاخیر ۱۷ ثانیه‌ایِ همگام‌سازی درگاه بانکی را By-pass می‌کرد." }, tags: { en: ["Google Tag Manager", "PHP"], fa: ["GTM", "PHP"] } },
      { title: { en: "Basket Co-Occurrence Analysis", fa: "آنالیز Basket Co-Occurrence" }, text: { en: "Ran SQL basket analysis across WooCommerce HPOS order tables to find genuine product relations (e.g., 9.2% attach rate for specific bundles) to power cross-sell plugins.", fa: "اجرای کوئری‌های آنالیز سبد خرید (SQL) در جداول HPOS برای یافتن Product Relation های واقعی (مثلا ۹.۲٪ Attach Rate برای باندل‌های خاص) جهت تغذیه سیستم Cross-sell." }, tags: { en: ["SQL", "Data Mining"], fa: ["SQL", "Data Mining"] } },
      { title: { en: "Free-Shipping Engine Rewrite", fa: "بازنویسی موتور Free-Shipping" }, text: { en: "Redesigned a complex token-based shipping grant system into a universal policy logic, deploying custom JS injection for dynamic progress bars across Elementor widgets.", fa: "طراحی مجدد سیستم پیچیده اعطای هزینه ارسال مبتنی بر توکن به یک لاجیک جامع. تزریق کاستوم JS برای نمایش Progress Bar های پویا در ویجت‌های Elementor." }, tags: { en: ["Logic Optimization", "JS"], fa: ["Logic Optimization", "JS"] } },
      { title: { en: "Zero-Collision Database Migration", fa: "مهاجرت دیتابیس (Zero-Collision)" }, text: { en: "When LiteSpeed hosting killed API importers during a site migration, executed a flawless direct database migration via phpMyAdmin (+70000 ID offset) avoiding all collisions.", fa: "زمانی که هاستینگ پروسه‌ی API Importer را حین مهاجرت متوقف کرد، یک Database Migration مستقیم و بدون نقص انجام دادم (با آفست ۷۰۰۰۰ آیدی) تا از هرگونه تداخل دوری شود." }, tags: { en: ["MySQL", "Data Migration"], fa: ["MySQL", "Data Migration"] } },
      { title: { en: "Abuse-Protection Pipelines", fa: "پایپ‌لاین‌های Abuse-Protection" }, text: { en: "Built signup-abuse protection blocking fraudulent free-shipping claims. Shifted logic from easily spoofed names to historical postcode and order data directly via HPOS queries.", fa: "توسعه پروتکشنِ ثبت‌نام برای مسدود کردن درخواست‌های کلاهبرداری ارسال رایگان. انتقال لاجیک از نام‌های قابل جعل به دیتای کدپستی و سوابق سفارش از طریق کوئری‌های HPOS." }, tags: { en: ["Fraud Prevention", "HPOS"], fa: ["Fraud Prevention", "HPOS"] } }
    ]
  },
  {
    id: 4, title: { en: "AI Workflows", fa: "AI Workflows" }, subtitle: { en: "LLM Agents & Process Automation", fa: "LLM Agents و اتوماسیون فرآیندها" }, color: "emerald",
    stories: [
      { title: { en: "AsanYar AI Agent", fa: "AI Agent آسان‌یار" }, text: { en: "Shipped a zero-cost Telegram bot linking Gemini to Notion for startup operations. Team can log tasks, expenses, and salon visits in Persian without opening Notion.", fa: "عرضه یک ربات تلگرامیِ بدون هزینه که Gemini را به Notion متصل می‌کند. تیم استارتاپ تسک‌ها و هزینه‌ها را با فرامین متنی/صوتی فارسی بدون باز کردن نوشن ثبت می‌کنند." }, tags: { en: ["Gemini API", "Webhooks"], fa: ["Gemini API", "Webhooks"] } },
      { title: { en: "LLM Validation Guards", fa: "LLM Validation Guards" }, text: { en: "Engineered strict validation guards to prevent AI hallucinations. The bot is programmatically blocked from claiming 'done' (✅) without executing a verified Notion write.", fa: "مهندسی گاردهای اعتبارسنجی دقیق برای جلوگیری از Hallucination هوش مصنوعی. ربات به صورت برنامه‌نویسی‌شده بلاک شده تا بدون اجرای یک رایت تأیید شده در Notion نتواند پیغام ✅ بدهد." }, tags: { en: ["AI Safety", "Debugging"], fa: ["AI Safety", "Debugging"] } },
      { title: { en: "Voiceflow RAG Deployments", fa: "استقرار RAG با Voiceflow" }, text: { en: "Deployed Voiceflow support chatbots for UAE WordPress sites resulting in a 40% drop in repetitive support emails for regional SMB clients.", fa: "توسعه و استقرار چت‌بات‌های پشتیبانی با پلتفرم Voiceflow برای سایت‌های شرکتی امارات که منجر به کاهش ۴۰ درصدی ایمیل‌های پشتیبانی تکراری در بخش B2B شد." }, tags: { en: ["RAG", "Voiceflow"], fa: ["RAG", "Voiceflow"] } },
      { title: { en: "Zero-Touch Booking Chatbot", fa: "چت‌بات رزرو Zero-Touch" }, text: { en: "Built a full RAG chatbot with Cal.com integration taking cold visitors to booked calls with zero human manual steps using Supabase pgvector.", fa: "توسعه یک چت‌بات RAG کامل با یکپارچه‌سازی Cal.com که بازدیدکنندگان سرد را با استفاده از دیتابیس برداری Supabase تبدیل به وقت رزروشده می‌کند." }, tags: { en: ["pgvector", "Groq API"], fa: ["pgvector", "Groq API"] } },
      { title: { en: "n8n Data Pipelines", fa: "Data Pipelines در n8n" }, text: { en: "Built 5-phase n8n lead enrichment pipelines cutting 2+ hours of manual work weekly. Discovered and patched silent HTTP node data overwrites during development.", fa: "توسعه پایپ‌لاین‌های ۵ فازی Lead Enrichment در n8n که بیش از ۲ ساعت کار دستی هفتگی را کاهش داد. کشف و پچ کردن Data Overwrite های خاموش در نودهای HTTP." }, tags: { en: ["n8n", "API Integration"], fa: ["n8n", "API Integration"] } },
      { title: { en: "Edge-Case Resilience", fa: "Edge-Case Resilience" }, text: { en: "Hardened AI pipelines against timeouts and LLM latency. Handled Telegram webhook limits by acknowledging requests instantly and processing queries in the background.", fa: "مقاوم‌سازی پایپ‌لاین‌های AI در برابر Timeouts و تاخیر LLM. مدیریت محدودیت‌های وب‌هوک تلگرام با تأیید فوری درخواست‌ها و پردازش کوئری‌ها در Background." }, tags: { en: ["System Resilience", "Cloudflare Workers"], fa: ["System Resilience", "Cloudflare Workers"] } }
    ]
  },
  {
    id: 5, title: { en: "Frontend Engineering", fa: "Frontend Engineering" }, subtitle: { en: "React, Next.js & WebGL", fa: "React، Next.js و WebGL" }, color: "teal",
    stories: [
      { title: { en: "Real-Time Browser Voice AI", fa: "Real-Time Browser Voice AI" }, text: { en: "Built a personal German study app. Engineered a real-time browser voice tutor evading Google's 10-minute WebSocket limits via context-window compression and session resumption.", fa: "توسعه اپلیکیشن شخصی آموزش آلمانی. مهندسیِ یک Voice Tutor درلحظه روی مرورگر که محدودیتِ ۱۰ دقیقه‌ایِ WebSocket گوگل را با فشرده‌سازیِ Context-window دور می‌زند." }, tags: { en: ["Next.js", "WebSockets"], fa: ["Next.js", "WebSockets"] } },
      { title: { en: "Adaptive Learning Algorithm", fa: "الگوریتم Adaptive Learning" }, text: { en: "Implemented spaced repetition (Dunlosky method) generating daily study plans from user error logs, replacing static curriculums with adaptive learning.", fa: "پیاده‌سازی Spaced Repetition (متد دانلوسکی) برای تولید Study Plans روزانه از ارور لاگ‌های کاربر. جایگزینی برنامه‌های درسی ثابت با یادگیری انطباقی." }, tags: { en: ["Supabase", "Algorithm"], fa: ["Supabase", "Algorithm"] } },
      { title: { en: "Generative AI Variants", fa: "Generative AI Variants" }, text: { en: "Built a Gemini 'variants' mode (temp 0.8) dynamically generating new distractors and memory hooks to prevent users from memorizing the test instead of the vocabulary.", fa: "توسعه حالت Variants با جمینای (دمای ۰.۸) که به صورت پویا گزینه‌های انحرافی جدید و Memory Hooks تولید می‌کند تا مانع از حفظ کردن آزمون توسط کاربران شود." }, tags: { en: ["Generative AI", "LLM Tuning"], fa: ["Generative AI", "LLM Tuning"] } },
      { title: { en: "Levion Studio Next.js Rebuild", fa: "بازنویسی Levion Studio در Next.js" }, text: { en: "Passed a strict technical test for a Madrid studio by rebuilding a complex animated website (biosoil.tech) in Next.js using design tokens extracted via Claude Code.", fa: "موفقیت در تست فنی سخت‌گیرانه یک استودیوی مادریدی با بازنویسی یک سایتِ پیچیده انیمیشن‌دار در Next.js با استفاده از Design Tokens استخراج شده توسط Claude Code." }, tags: { en: ["React", "CSS Animation"], fa: ["React", "CSS Animation"] } },
      { title: { en: "Automated Testing Harness", fa: "Automated Testing Harness" }, text: { en: "Set up automated browser tests (Playwright) simulating Gemini Live WebSocket drops, testing difficult failure paths like reconnecting with intact conversation history.", fa: "ست‌آپ تست‌های خودکار مرورگر (Playwright) برای شبیه‌سازی قطعی ارتباط Gemini Live. تست مسیرهای دشوارِ خرابی مانند اتصال مجدد با تاریخچه مکالمه دست‌نخورده." }, tags: { en: ["Playwright", "CI/CD"], fa: ["Playwright", "CI/CD"] } },
      { title: { en: "Responsive Scroll Architecture", fa: "معماری Responsive Scroll" }, text: { en: "Built layered mobile architectures using CSS sticky progress bars, 3D card decks, and swipe rails to compress 10,000px landing pages without losing conversion paths.", fa: "ساخت معماری‌های لایه‌ای موبایل با استفاده از Progress Bar های CSS Sticky و Swipe Rails برای فشرده‌سازی لندینگ‌پیج‌های ۱۰۰۰۰ پیکسلی بدون افت Conversion." }, tags: { en: ["Mobile UI", "Performance"], fa: ["Mobile UI", "Performance"] } }
    ]
  },
  {
    id: 6, title: { en: "WP Core Debugging", fa: "WP Core Debugging" }, subtitle: { en: "Diagnostics & Overrides", fa: "عیب‌یابی عمیق و Overrides" }, color: "yellow",
    stories: [
      { title: { en: "SearchYar Core Audit", fa: "آدیت هسته SearchYar" }, text: { en: "Debugged a commercial Elementor Pro search add-on. Fixed SQL string normalization bugs where RTL numeral encoding (۱۸۰۶ vs 1806) broke SKU searches.", fa: "دیباگ کردن یک Add-on تجاری Elementor Pro. فیکس کردن باگ‌های String Normalization در SQL جایی که اینکودینگ اعداد فارسی باعث شکستنِ سرچ SKU می‌شدند." }, tags: { en: ["PHP Debugging", "Regex"], fa: ["PHP Debugging", "Regex"] } },
      { title: { en: "SQL Deduplication Optimization", fa: "بهینه‌سازی SQL Deduplication" }, text: { en: "Re-engineered fragile plugin queries. Applied targeted DISTINCT clauses to eliminate duplicate postmeta SQL returns after bulk product imports.", fa: "مهندسی مجدد کوئری‌های شکننده پلاگین‌ها. اعمال کلوزهای DISTINCT تارگت‌شده برای حذف ریترن‌های تکراری postmeta در SQL پس از Bulk Import." }, tags: { en: ["Raw SQL", "MariaDB"], fa: ["Raw SQL", "MariaDB"] } },
      { title: { en: "WooCommerce API Overrides", fa: "WooCommerce API Overrides" }, text: { en: "Replaced default cart mechanics with a custom AJAX fetch system. Root-caused silent variable-product failures to WordPress core's sanitize_title() stripping percent-encoding.", fa: "جایگزین کردن Cart Mechanics پیش‌فرض با سیستم کاستوم AJAX Fetch. دیباگ و کشف ریشه خطای خاموشِ محصولات متغیر که به خاطر متد sanitize_title وردپرس بود." }, tags: { en: ["REST API", "WP Core"], fa: ["REST API", "WP Core"] } },
      { title: { en: "Resolving Fatal Errors", fa: "رفع Fatal Errors" }, text: { en: "Diagnosed WP Rocket's Cloudflare integration passing integer IDs into substr(), causing 604 fatal errors in a single day. Patched with strict string casting.", fa: "تشخیص علت خطای اتصال WP Rocket به Cloudflare (پاس دادن Integer به تابع substr) که باعث ۶۰۴ خطای Fatal در یک روز شده بود و پچ کردن آن با String Casting." }, tags: { en: ["Sysadmin", "PHP 8.1"], fa: ["Sysadmin", "PHP 8.1"] } },
      { title: { en: "JetSmartFilters Indexing Fix", fa: "اصلاح Indexing در JetSmartFilters" }, text: { en: "Diagnosed and fixed third-party page-builder indexer issues where global indexers were silently overriding local custom JetEngine Listing Grid queries.", fa: "تشخیص و رفع مشکلات Indexer های Third-party، جایی که ایندکسرهای Global بی‌سروصدا کوئری‌های لوکال در JetEngine Listing Grid را Override می‌کردند." }, tags: { en: ["JetEngine", "Architecture"], fa: ["JetEngine", "Architecture"] } },
      { title: { en: "Silent Failure Mapping", fa: "نقشه‌برداری Silent Failures" }, text: { en: "Documented WordPress boundary failures (e.g., register_post_type failing silently over 20 chars, nested forms breaking meta boxes) to cut debugging time across agency projects.", fa: "مستندسازی خرابی‌های مرزی وردپرس (مثلا خرابی خاموشِ register_post_type بالای ۲۰ کاراکتر، یا Nested Forms) برای کاهش زمان دیباگ در پروژه‌های آژانس." }, tags: { en: ["Diagnostics", "WordPress API"], fa: ["Diagnostics", "WordPress API"] } }
    ]
  },
  {
    id: 7, title: { en: "Growth & SEO", fa: "Growth & SEO" }, subtitle: { en: "Technical Content Architecture", fa: "معماری Technical Content" }, color: "pink",
    stories: [
      { title: { en: "Technical SEO Scaling", fa: "اسکیل کردن Technical SEO" }, text: { en: "Built a 30-term identity-verification glossary from a Python script, generating both page markup and JSON-LD schema to prevent content drift.", fa: "توسعه یک واژه‌نامه ۳۰ عبارتیِ تایید هویت با اسکریپت Python، که کدهای Markup صفحه و اسکیما JSON-LD را به صورت خودکار تولید می‌کرد." }, tags: { en: ["JSON-LD", "Python"], fa: ["JSON-LD", "Python"] } },
      { title: { en: "Legacy-URL Redirect Engine", fa: "موتور Legacy-URL Redirect" }, text: { en: "Built an mu-plugin handling 145 URL migrations with 8 resolution strategies, including mojibake repair for double-encoded RTL URLs.", fa: "توسعه یک MU-Plugin اختصاصی برای مدیریت ۱۴۵ انتقال URL با ۸ استراتژی Resolution مختلف، از جمله ترمیم باگِ Double-encoded آدرس‌های RTL." }, tags: { en: ["Migration", "Technical SEO"], fa: ["Migration", "Technical SEO"] } },
      { title: { en: "Custom WordPress Hubs", fa: "کاستوم WordPress Hubs" }, text: { en: "Built a custom WordPress magazine theme natively in RTL (Jalali dates, no heavy page builders) plus a companion plugin connecting articles to bookings with UTM tracking.", fa: "توسعه یک تم مجله‌ای اختصاصی وردپرس به صورت Native RTL (بدون صفحه‌سازهای سنگین، تاریخ جلالی) و یک پلاگین جانبی برای اتصال مقالات به رزروها با UTM Tracking." }, tags: { en: ["Theme Dev", "GSC"], fa: ["Theme Dev", "GSC"] } },
      { title: { en: "Farsi B2B Landing Pages", fa: "لندینگ‌پیج‌های B2B" }, text: { en: "Built B2B content hubs utilizing 16 months of Google Search Console query data, deliberately filtering impressions to avoid keyword cannibalization with existing content.", fa: "توسعه هاب‌های محتوایی B2B با استفاده از ۱۶ ماه کوئری دیتای Google Search Console، و فیلتر کردنِ عمدی ایمپرشن‌ها برای جلوگیری از Keyword Cannibalization." }, tags: { en: ["Data Analysis", "Content Strategy"], fa: ["Data Analysis", "Content Strategy"] } },
      { title: { en: "Category Page Experimentation", fa: "Category Page Experimentation" }, text: { en: "Measured a category-page content program using 28-day splits. Proved a +37.9% click increase in Batch 1 while the untouched control group fell by 10.4%.", fa: "اجرای Content Program برای صفحات Category با متد تستِ ۲۸ روزه. اثبات افزایش کلیکِ ۳۷.۹+ درصدی در Batch اول در حالی که گروهِ کنترلِ دست‌نخورده ۱۰.۴٪ افت کرد." }, tags: { en: ["A/B Testing", "CRO"], fa: ["A/B Testing", "CRO"] } },
      { title: { en: "Schema Geometry Repair", fa: "تعمیر هندسه Schema" }, text: { en: "Ran technical SEO passes fixing schema errors like priceValidUntil emitting Jalali dates where Google expects Gregorian, and paginated self-canonicals for loop grids.", fa: "اجرای پاس‌های سئوی فنی برای رفع خطاهای اسکیما مانند priceValidUntil (تولید تاریخ جلالی به جای میلادی) و اصلاح تگ‌های Canonical برای گرید محصولات." }, tags: { en: ["Structured Data", "Crawling"], fa: ["Structured Data", "Crawling"] } }
    ]
  },
  {
    id: 8, title: { en: "Agency Scale", fa: "Agency Scale" }, subtitle: { en: "Performance & Reliability", fa: "پرفورمنس و Reliability" }, color: "red",
    stories: [
      { title: { en: "50+ Projects Shipped", fa: "Ship کردن بیش از ۵۰ پروژه" }, text: { en: "Consistently achieved 90+ Google PageSpeed scores across more than 50 delivered client websites through meticulous performance auditing and asset management.", fa: "دستیابی مستمر به امتیاز بالای ۹۰ در Google PageSpeed در بیش از ۵۰ وب‌سایتِ تحویل داده‌شده به کلاینت‌ها از طریق Performance Auditing دقیق و مدیریت فایل‌ها." }, tags: { en: ["Core Web Vitals", "Optimization"], fa: ["Core Web Vitals", "Optimization"] } },
      { title: { en: "High-Traffic E-Commerce Perf", fa: "پرفورمنس E-Commerce پرترافیک" }, text: { en: "Slashed mobile checkout times from 4.8s to 2.1s (PageSpeed 52 to 84) by diagnosing severe plugin bloat and writing conditional loading logic.", fa: "کاهش زمان بارگذاری Mobile Checkout از ۴.۸ به ۲.۱ ثانیه (ارتقا PageSpeed از ۵۲ به ۸۴) با تشخیصِ Plugin Bloat و توسعه Conditional Loading Logic." }, tags: { en: ["JavaScript", "Load Time"], fa: ["JavaScript", "Load Time"] } },
      { title: { en: "Server Ops & Reliability", fa: "Server Ops & Reliability" }, text: { en: "Maintained zero post-launch downtime incidents across 20+ client VPS/Cloudflare environments during tenure at NitaWeb agency.", fa: "حفظ رکورد Zero Downtime پس از لانچ برای محیط‌های VPS و Cloudflare کلاینت‌ها (بیش از ۲۰ سرور) در طول دوره فعالیت در آژانس." }, tags: { en: ["Cloudflare", "VPS"], fa: ["Cloudflare", "VPS"] } },
      { title: { en: "Agency API Tooling", fa: "توسعه Agency API Tooling" }, text: { en: "Engineered internal agency REST APIs and n8n workflows that successfully cut repetitive developer setup and maintenance tasks by 40%.", fa: "مهندسی REST API های داخلی و n8n Workflows که با موفقیت کارهای تکراری Developer Setup و نگهداری را تا ۴۰ درصد برای برنامه‌نویسان کاهش داد." }, tags: { en: ["Internal Tools", "Efficiency"], fa: ["Internal Tools", "Efficiency"] } },
      { title: { en: "Shopify CRO Audits", fa: "آدیت‌های CRO برای Shopify" }, text: { en: "Ran Shopify CRO audits across multiple UAE Digital Solutions clients, establishing a repeatable system driving 20-30% conversion improvements post-launch.", fa: "اجرای CRO Audits روی چندین فروشگاه Shopify کلاینت‌های اماراتی، و ایجاد سیستمی قابل تکرار که باعث بهبود ۲۰-۳۰ درصدیِ Conversion Rate پس از لانچ شد." }, tags: { en: ["Shopify", "CRO"], fa: ["Shopify", "CRO"] } },
      { title: { en: "Multi-Channel Outreach Engine", fa: "موتور Outreach چندکاناله" }, text: { en: "Designed a 14-day outreach sequence mapping Iranian freelancer sourcing channels, defining AED pricing tiers (Starter/Pro/Enterprise) backed by 25-40% proposal-to-close rates.", fa: "طراحی Outreach Sequence ۱۴ روزه برای سورسینگ، تعریف سطوح قیمت‌گذاری بر اساس درهم امارات (Starter/Pro/Enterprise) با تضمین Close Rate ۲۵-۴۰ درصدی." }, tags: { en: ["Sales Operations", "Outreach"], fa: ["Sales Operations", "Outreach"] } }
    ]
  }
];

// 3D Scene Controller - Dedicated only to 3D smooth scrolling animation.
function SceneController({ isMobile, scrollContainerRef }: { isMobile: boolean, scrollContainerRef: React.RefObject<HTMLElement | null> }) {
  const scrollRef = useRef<THREE.Group>(null);
  
  useFrame((state, delta) => {
    if (scrollContainerRef.current && scrollRef.current) {
      const { scrollTop, clientHeight } = scrollContainerRef.current;
      const pageIndex = scrollTop / clientHeight;
      // Smoothly animate the group based on scroll position
      scrollRef.current.position.y = THREE.MathUtils.damp(scrollRef.current.position.y, pageIndex * 10, 4, delta);
    }
  });

  return (
    <group ref={scrollRef}>
      <Float speed={1.5} rotationIntensity={0.2} floatIntensity={0.5}><ProductNode position={[isMobile ? 0 : 4, -20, -2]} color="#3b82f6" /></Float>
      <Float speed={2} rotationIntensity={0.2} floatIntensity={0.5}><MarketplaceNode position={[isMobile ? 0 : -4, -30, 1]} color="#8b5cf6" /></Float>
      <Float speed={1.2} rotationIntensity={0.2} floatIntensity={0.5}><InfraNode position={[isMobile ? 0 : 4, -40, -1]} color="#f97316" /></Float>
      <Float speed={1.8} rotationIntensity={0.1} floatIntensity={0.4}><AINode position={[isMobile ? 0 : -4, -50, 0]} color="#10b981" /></Float>
      <Float speed={1.5} rotationIntensity={0.2} floatIntensity={0.5}><ReactNode position={[isMobile ? 0 : 4, -60, -2]} color="#14b8a6" /></Float>
      <Float speed={1.4} rotationIntensity={0.3} floatIntensity={0.6}><DebugNode position={[isMobile ? 0 : -4, -70, -2]} color="#eab308" /></Float>
      <Float speed={1.2} rotationIntensity={0.2} floatIntensity={0.5}><SeoNode position={[isMobile ? 0 : 4, -80, -1]} color="#ec4899" /></Float>
      <Float speed={1.1} rotationIntensity={0.2} floatIntensity={0.5}><ScaleNode position={[isMobile ? 0 : -4, -90, 1]} color="#ef4444" /></Float>
    </group>
  );
}

export default function Home() {
  const { isDarkMode, setIsDarkMode, language, setLanguage } = useTheme(); 
  const t = translations[language]; 
  
  // Mobile detection for optimization
  const [isMobile, setIsMobile] = useState(false);
  useEffect(() => {
    const checkMobile = () => setIsMobile(window.innerWidth < 1024);
    checkMobile(); // Check immediately on mount
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  const [activePage, setActivePage] = useState(0);
  const [showTLDR, setShowTLDR] = useState(false);
  const [isContactOpen, setIsContactOpen] = useState(false);
  const [isNavOpen, setIsNavOpen] = useState(false); 
  const [showWizardModal, setShowWizardModal] = useState(false);
  
  const containerRef = useRef<HTMLElement>(null);
  const contactMenuRef = useRef<HTMLDivElement>(null);
  const navMenuRef = useRef<HTMLDivElement>(null);
  const hasShownWizardRef = useRef(false); // Track if wizard was shown to prevent re-opening

  const bgMain = isDarkMode ? 'bg-[#050505]' : 'bg-[#f4f4f5]';
  const textMain = isDarkMode ? 'text-gray-200' : 'text-gray-800';
  const textHeading = isDarkMode ? 'text-white' : 'text-gray-900';
  const textMuted = isDarkMode ? 'text-gray-400' : 'text-gray-500';
  const heroGradient = isDarkMode ? 'from-white via-gray-200 to-gray-800' : 'from-gray-900 via-gray-700 to-gray-400';
  const tagBg = isDarkMode ? 'bg-gray-800 text-gray-300' : 'bg-gray-200 text-gray-700';
  
  // Adjusted for mobile transparency to see 3D objects behind the card
  const cardBg = isDarkMode 
    ? 'bg-[#0a0a0a]/65 border border-gray-800 shadow-[0_0_50px_rgba(255,255,255,0.02)]' 
    : 'bg-white/70 border border-white/40 shadow-xl';

  const jumpToPage = useCallback((index: number) => {
    if (containerRef.current) {
      const targetTop = index * window.innerHeight;
      containerRef.current.scrollTo({ top: targetTop, behavior: 'smooth' });
      setIsNavOpen(false); 
    }
  }, []);

  // Handle Scroll to update active page state for UI elements naturally
  const handleScroll = (e: React.UIEvent<HTMLElement>) => {
    const { scrollTop, clientHeight } = e.currentTarget;
    const pageIndex = Math.round(scrollTop / clientHeight);
    
    if (pageIndex !== activePage) {
      setActivePage(pageIndex);
    }
    
    // Trigger Wizard exactly once on page 7
    if (pageIndex === 7 && !hasShownWizardRef.current) {
      setShowWizardModal(true);
      hasShownWizardRef.current = true;
    }
  };

  const dir = language === 'fa' ? 'rtl' : 'ltr';

  const contactLinks = [
    { label: "Email", url: "mailto:ahmadiramin0@gmail.com", icon: "✉️", color: isDarkMode ? 'hover:bg-red-500/20 text-red-400' : 'hover:bg-red-100 text-red-600' },
    { label: "Telegram", url: "https://t.me/lisztomaniac", icon: "✈️", color: isDarkMode ? 'hover:bg-blue-500/20 text-blue-400' : 'hover:bg-blue-100 text-blue-600' },
    { label: "WhatsApp", url: "https://wa.me/989363093986", icon: "💬", color: isDarkMode ? 'hover:bg-green-500/20 text-green-400' : 'hover:bg-green-100 text-green-600' },
    { label: "LinkedIn", url: "https://linkedin.com/in/raam-ahmadi", icon: "💼", color: isDarkMode ? 'hover:bg-blue-700/20 text-blue-500' : 'hover:bg-blue-200 text-blue-800' },
    { label: "GitHub", url: "https://github.com/liszo", icon: "🐙", color: isDarkMode ? 'hover:bg-gray-500/20 text-gray-300' : 'hover:bg-gray-200 text-gray-700' }
  ];

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (contactMenuRef.current && !contactMenuRef.current.contains(event.target as Node)) {
        setIsContactOpen(false);
      }
      if (navMenuRef.current && !navMenuRef.current.contains(event.target as Node)) {
        setIsNavOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const downloadResume = () => {
    const filename = language === 'en' ? 'resume-en.pdf' : 'resume-fa.pdf';
    const link = document.createElement('a');
    link.href = `/${filename}`;
    link.download = `Raam_Ahmadi_CV_${language.toUpperCase()}.pdf`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <main dir={dir} className={`w-full h-screen ${bgMain} ${textMain} ${language === 'fa' ? 'font-vazirmatn' : 'font-sans'} relative overflow-hidden selection:bg-blue-500/30 selection:text-blue-600 transition-colors duration-500`}>
      
      {/* 3D Canvas Background */}
      <div className="absolute inset-0 z-0 pointer-events-auto">
        <Canvas camera={{ position: [0, 0, 15], fov: 35 }} dpr={isMobile ? 1 : [1, 2]}>
          <ambientLight intensity={isDarkMode ? 0.1 : 0.8} />
          <directionalLight position={[5, 10, 5]} intensity={isDarkMode ? 1.5 : 2} color="#ffffff" />
          
          <Suspense fallback={null}>
            {/* Disable heavy post-processing on mobile */}
            {!isMobile && (
              <EffectComposer>
                <Bloom luminanceThreshold={isDarkMode ? 0.1 : 0.7} mipmapBlur intensity={isDarkMode ? 2 : 1} />
                <Noise opacity={isDarkMode ? 0.04 : 0.02} />
                <Vignette eskil={false} offset={0.1} darkness={isDarkMode ? 1.2 : 0.7} />
              </EffectComposer>
            )}
            
            <DataParticles count={isMobile ? 300 : 1500} />
            
            {/* Always load the scene controller so 3D objects are available on both mobile and desktop */}
            <SceneController 
              isMobile={isMobile}
              scrollContainerRef={containerRef} 
            />
          </Suspense>
        </Canvas>
      </div>

      {/* Main Content Overlay */}
      <section 
        ref={containerRef} 
        onScroll={handleScroll}
        className="absolute inset-0 z-10 overflow-y-auto overflow-x-hidden scroll-smooth snap-y snap-mandatory pointer-events-auto"
      >
        
        {/* Page 0: Hero Section */}
        <div className="w-full h-screen snap-start flex flex-col justify-center items-center text-center px-4 md:px-6 pointer-events-none relative z-20 mt-8 md:mt-0">
          <div className="inline-block mb-4 px-4 py-1.5 rounded-full border border-blue-500/30 bg-blue-500/10 backdrop-blur-md pointer-events-auto">
              <span className={`text-[10px] md:text-[11px] uppercase tracking-widest font-bold ${language==='en'?'font-mono':''} ${isDarkMode ? 'text-blue-300' : 'text-blue-600'}`}>
                {t.heroTag}
              </span>
          </div>
          
          <h1 className={`text-4xl sm:text-5xl md:text-7xl lg:text-8xl font-black tracking-tighter text-transparent bg-clip-text bg-gradient-to-b ${heroGradient} mb-4 drop-shadow-2xl transition-colors duration-500 pointer-events-auto leading-[1.1]`}>
            {t.heroTitle}
          </h1>
          
          <h2 className={`text-xs sm:text-sm md:text-lg lg:text-xl ${language==='en'?'font-mono':''} ${textMuted} mb-6 flex flex-wrap justify-center gap-1.5 md:gap-4 transition-colors pointer-events-auto`}>
            <span>{t.heroSkills[0]}</span> 
            <span className="text-blue-500 hidden sm:inline">|</span> 
            <span>{t.heroSkills[1]}</span> 
            <span className="text-orange-500 hidden sm:inline">|</span> 
            <span>{t.heroSkills[2]}</span>
          </h2>
          
          <p className={`text-sm md:text-base font-light ${textMuted} max-w-2xl leading-relaxed mb-8 transition-colors pointer-events-auto`}>
            {t.heroDescStart} <strong className="text-blue-500 font-medium">{t.heroDescNext}</strong>{t.heroDescMiddle} <strong className="text-orange-500 font-medium">{t.heroDescData}</strong>{t.heroDescAnd} <strong className="text-emerald-500 font-medium">{t.heroDescAI}</strong>.
          </p>

          <div className="flex flex-col sm:flex-row gap-3 md:gap-4 pointer-events-auto w-full max-w-[280px] sm:max-w-none justify-center">
             <button onClick={() => setShowTLDR(true)} className={`w-full sm:w-auto px-6 md:px-8 py-3 md:py-3.5 font-bold text-sm rounded-lg transition-all shadow-lg hover:scale-105 ${isDarkMode ? 'bg-white text-black hover:bg-gray-200' : 'bg-gray-900 text-white hover:bg-gray-800'}`}>
                {t.btnTLDR}
             </button>
             <button onClick={downloadResume} className={`w-full sm:w-auto px-6 md:px-8 py-3 md:py-3.5 border font-bold text-sm rounded-lg transition-all backdrop-blur-md ${isDarkMode ? 'border-gray-600 bg-black/50 text-white hover:bg-gray-800' : 'border-gray-300 bg-white/50 text-gray-900 hover:bg-gray-100'}`}>
                {t.btnPDF}
             </button>
          </div>
        </div>

        {/* Page 1: Intro Section */}
        <div className="w-full h-screen snap-start flex flex-col justify-center items-center px-4 md:px-24 pointer-events-none relative z-20">
          <div className={`w-full max-w-5xl ${cardBg} p-8 md:p-16 rounded-3xl md:rounded-[3rem] backdrop-blur-xl pointer-events-auto transition-colors duration-500 text-center shadow-2xl mt-12 md:mt-0 max-h-[85vh] overflow-y-auto scrollbar-hide`}>
            
            <h2 className={`text-2xl sm:text-3xl md:text-6xl font-black ${textHeading} mb-4 md:mb-6 tracking-tighter uppercase leading-tight`}>
              {t.introTitle}
            </h2>
            
            <p className={`text-sm sm:text-base md:text-2xl font-light ${textMuted} mb-8 md:mb-12 max-w-3xl mx-auto leading-relaxed`}>
              {t.introSub}
            </p>

            <div className={`grid grid-cols-1 sm:grid-cols-3 gap-6 md:gap-12 mb-8 md:mb-12 ${language === 'fa' ? 'rtl' : 'ltr'}`}>
              {t.introHighlights.map((highlight, index) => (
                <div key={index} className="flex flex-col items-center justify-center pt-4 md:pt-6 border-t border-gray-500/20">
                  <span className={`text-3xl md:text-5xl font-black text-transparent bg-clip-text bg-gradient-to-r from-blue-500 to-emerald-500 mb-1 md:mb-2 font-mono`}>
                    {highlight.text}
                  </span>
                  <span className={`text-[10px] sm:text-xs md:text-base font-medium ${textMuted} uppercase tracking-widest`}>
                    {highlight.desc}
                  </span>
                </div>
              ))}
            </div>
            
            <div className="flex flex-col items-center gap-3 md:gap-4 pb-4">
              <span className={`text-[10px] md:text-xs font-mono uppercase tracking-[0.2em] ${textMuted}`}>{t.introCTA}</span>
              <button onClick={() => jumpToPage(2)} className="w-12 h-12 md:w-14 md:h-14 rounded-full bg-blue-600 text-white flex items-center justify-center shadow-[0_0_20px_rgba(37,99,235,0.6)] hover:bg-blue-50 hover:scale-110 transition-all cursor-pointer">
                <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5 md:w-6 md:h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 14l-7 7m0 0l-7-7m7 7V3" />
                </svg>
              </button>
            </div>
          </div>
        </div>

        {/* Pages 2-9: Case Studies */}
        {caseStudies.map((study, index) => {
          const isRightSide = index % 2 !== 0; 
          const theme = themeColors[study.color];
          
          // Force single column on mobile, alternate right/left on desktop. Fixed logic for proper half-width on large screens.
          const flexLayoutDesktop = language === 'fa' 
            ? (isRightSide ? 'lg:flex-row' : 'lg:flex-row-reverse') 
            : (isRightSide ? 'lg:flex-row-reverse' : 'lg:flex-row');

          return (
            <div key={study.id} className="w-full h-screen snap-start flex items-center justify-center pointer-events-none relative z-20 overflow-hidden pt-32 pb-24 lg:pt-0 lg:pb-0">
              <div className={`w-full h-full max-w-[95vw] lg:max-w-[92vw] 2xl:max-w-[100rem] mx-auto flex flex-col ${flexLayoutDesktop} items-center`}>
                
                {/* Content Box (1/2 width on desktop, full on mobile) */}
                <div className="w-full lg:w-1/2 px-2 lg:px-12 flex items-center justify-center pointer-events-auto h-full lg:h-auto z-10">
                  <div className={`w-full max-h-[75vh] lg:max-h-[80vh] flex flex-col ${cardBg} p-5 lg:p-8 rounded-2xl lg:rounded-3xl backdrop-blur-xl overflow-hidden group ${theme.hover} transition-colors duration-500 shadow-xl`}>
                    
                    <div className={`absolute top-0 w-full h-1 ${language === 'fa' ? 'right-0 bg-gradient-to-l' : 'left-0 bg-gradient-to-r'} ${theme.grad} opacity-50`}></div>
                    
                    <div className={`flex items-center gap-2 lg:gap-3 mb-4 lg:mb-6 shrink-0`}>
                        <span className={`${language==='en'?'font-mono':''} text-xs lg:text-sm ${theme.text}`}>0{study.id}.</span>
                        <h2 className={`text-xl lg:text-3xl font-bold ${textHeading} tracking-tight`}>{study.title[language as 'en' | 'fa']}</h2>
                    </div>
                    
                    <div className={`space-y-6 lg:space-y-8 flex-1 overflow-y-auto pr-3 pl-3 scrollbar-thin ${isDarkMode ? 'scrollbar-thumb-gray-700' : 'scrollbar-thumb-gray-300'} scrollbar-track-transparent pb-4`}>
                      {study.stories.map((story, sIndex) => (
                        <div key={sIndex} className={`relative ${language==='fa' ? 'border-r pr-4 lg:pr-6 pl-0' : 'border-l pl-4 lg:pl-6 pr-0'} ${isDarkMode ? 'border-gray-700' : 'border-gray-300'} ${theme.hover} transition-colors duration-500`}>
                          <div className={`absolute ${language==='fa' ? '-right-[5px]' : '-left-[5px]'} top-1.5 w-2 h-2 rounded-full ${sIndex === 0 ? theme.bg : (isDarkMode ? 'bg-gray-600' : 'bg-gray-300')} shadow-[0_0_10px_rgba(0,0,0,0.2)]`}></div>
                          <h3 className={`${textHeading} font-medium mb-1.5 lg:mb-2 text-base lg:text-lg`}>{story.title[language as 'en' | 'fa']}</h3>
                          <p className={`${textMuted} text-xs lg:text-sm leading-relaxed font-light mb-3 lg:mb-4`}>
                            {story.text[language as 'en' | 'fa']}
                          </p>
                          <div className="flex flex-wrap gap-1.5 lg:gap-2">
                            {story.tags[language as 'en' | 'fa'].map((tag: string, tIndex: number) => (
                              <span key={tIndex} className={`px-2 py-1 text-[9px] lg:text-[10px] ${language==='en'?'font-mono':''} rounded ${tIndex === 0 ? `${theme.badgeBg} ${theme.text} border ${theme.badgeBorder}` : tagBg}`}>
                                {tag}
                              </span>
                            ))}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
                
                {/* Empty space for 3D object on Desktop only (w-1/2 forces layout balance) */}
                <div className="hidden lg:block w-1/2 h-full pointer-events-none"></div>

              </div>
            </div>
          );
        })}
      </section>

      {/* Header - Fixed dark mode gradient issue using explicit Tailwind dark: classes */}
      <header className={`fixed top-0 left-0 w-full p-4 lg:p-6 lg:px-12 z-50 flex justify-between items-center pointer-events-none bg-gradient-to-b ${isDarkMode ? 'from-[#050505] via-[#050505]/90' : 'from-[#f4f4f5] via-[#f4f4f5]/90'} to-transparent pb-8`} dir="ltr">        <div className="flex flex-col gap-1 shrink-0">
          <div className="flex items-center gap-2 md:gap-3">
             <div className={`w-6 h-6 md:w-8 md:h-8 rounded relative flex items-center justify-center pointer-events-auto bg-transparent`}>
                <Image src="/54439597.png" alt="Raam Logo" width={32} height={32} className={`object-contain ${isDarkMode ? 'invert opacity-90' : 'opacity-80'}`} />
             </div>
             <span className={`text-xl md:text-2xl font-black tracking-tighter ${textHeading}`}>RAAM<span className="text-gray-500">.DEV</span></span>
          </div>
        </div>
        
        <div className="pointer-events-auto flex items-center gap-2 md:gap-6 shrink-0">
          <Link href="/tashkhis" className={`hidden sm:flex items-center gap-2 px-3 md:px-4 py-1.5 md:py-2 rounded-full text-[10px] md:text-xs font-bold border backdrop-blur-md transition-all ${isDarkMode ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400 hover:bg-emerald-500/20 shadow-[0_0_15px_rgba(16,185,129,0.15)]' : 'bg-emerald-50 border-emerald-200 text-emerald-700 hover:bg-emerald-100 shadow-[0_4px_10px_rgba(16,185,129,0.1)]'}`}>
             <span className="relative flex h-1.5 w-1.5 md:h-2 md:w-2">
               <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
               <span className="relative inline-flex rounded-full h-1.5 w-1.5 md:h-2 md:w-2 bg-emerald-500"></span>
             </span>
             {language === 'fa' ? 'تشخیص رایگان' : 'Free Diagnosis'}
          </Link>

          <nav className="flex items-center gap-1 md:gap-4 text-[10px] md:text-xs font-mono tracking-widest uppercase">
            <button 
              onClick={() => setLanguage(language === 'en' ? 'fa' : 'en')} 
              className={`font-bold transition-colors px-2 py-1 ${textMuted} hover:${textHeading}`}
            >
              {language === 'en' ? 'FA' : 'EN'}
            </button>
            <button 
              onClick={() => setIsDarkMode(!isDarkMode)} 
              className={`flex items-center justify-center w-8 h-8 md:w-9 md:h-9 rounded-full border transition-all duration-300 shadow-md hover:scale-105 ${isDarkMode ? 'bg-gray-800 border-gray-700 text-yellow-400 hover:bg-gray-700' : 'bg-white border-gray-300 text-indigo-500 hover:bg-gray-50'}`}
            >
              {isDarkMode ? '🌙' : '☀️'}
            </button>
          </nav>
        </div>
      </header>

      {/* Dynamic Pop-up Navigation */}
      <div className={`fixed z-50 ${language === 'fa' ? 'right-4 md:right-8' : 'left-4 md:left-8'} bottom-6 md:top-1/2 md:-translate-y-1/2 md:bottom-auto pointer-events-auto`} dir="ltr">
        
        <button 
          onClick={() => setIsNavOpen(!isNavOpen)}
          className="md:hidden flex items-center justify-center w-12 h-12 bg-blue-600 text-white rounded-full shadow-lg hover:scale-105 transition-transform"
        >
          <span className="text-xl">
            {activePage === 0 ? "🏠" : 
             activePage === 1 ? "👋" : 
             t.navLabels[activePage - 1]?.icon || "☰"}
          </span>
        </button>

        <nav 
          ref={navMenuRef}
          className={`
            absolute md:static bottom-full md:bottom-auto mb-3 md:mb-0 
            ${language === 'fa' ? 'right-0 md:right-auto' : 'left-0 md:left-auto'} 
            flex flex-col gap-1.5 md:gap-2 p-1.5 md:p-2 rounded-2xl md:rounded-full shadow-2xl transition-all duration-300 origin-bottom md:origin-center
            ${isDarkMode ? 'bg-gray-900 border border-gray-700' : 'bg-white/90 backdrop-blur-xl border border-gray-200'}
            ${isNavOpen ? 'scale-100 opacity-100' : 'scale-0 opacity-0 md:scale-100 md:opacity-100'}
          `}
        >
          <button
            onClick={() => jumpToPage(0)}
            className={`group relative flex items-center justify-center w-9 h-9 md:w-12 md:h-12 rounded-full outline-none transition-all duration-300
              ${activePage === 0 ? 'bg-blue-600 text-white shadow-md' : (isDarkMode ? 'hover:bg-gray-800 text-gray-400' : 'hover:bg-gray-100 text-gray-500')}
            `}
          >
            <div className={`hidden md:block absolute top-1/2 -translate-y-1/2 ${language === 'fa' ? 'right-full mr-3' : 'left-full ml-3'} whitespace-nowrap px-3 py-1.5 rounded-lg text-xs font-bold text-white shadow-lg opacity-0 pointer-events-none group-hover:opacity-100 transition-opacity duration-300 ${isDarkMode ? 'bg-gray-800 border border-gray-700' : 'bg-gray-900'} ${language === 'fa' ? 'font-vazirmatn' : 'font-sans'}`}>
              {language === 'fa' ? 'خانه' : 'Home'}
            </div>
            <span className="text-base md:text-xl">🏠</span>
          </button>

          {t.navLabels.map((item, index) => {
            const pageIndex = index + 1; 
            return (
              <button
                key={pageIndex}
                onClick={() => jumpToPage(pageIndex)}
                className={`group relative flex items-center justify-center w-9 h-9 md:w-12 md:h-12 rounded-full outline-none transition-all duration-300
                  ${activePage === pageIndex ? 'bg-blue-600 text-white shadow-md' : (isDarkMode ? 'hover:bg-gray-800 text-gray-400' : 'hover:bg-gray-100 text-gray-500')}
                `}
              >
                <div className={`hidden md:block absolute top-1/2 -translate-y-1/2 ${language === 'fa' ? 'right-full mr-3' : 'left-full ml-3'} whitespace-nowrap px-3 py-1.5 rounded-lg text-xs font-bold text-white shadow-lg opacity-0 pointer-events-none group-hover:opacity-100 transition-opacity duration-300 ${isDarkMode ? 'bg-gray-800 border border-gray-700' : 'bg-gray-900'} ${language === 'fa' ? 'font-vazirmatn' : 'font-sans'}`}>
                  {item.label}
                </div>
                <span className="text-base md:text-xl">{item.icon}</span>
              </button>
            )
          })}
        </nav>
      </div>

      {/* Floating "Get in Touch" Button */}
      <div className={`fixed bottom-6 ${language === 'fa' ? 'left-4 md:left-12' : 'right-4 md:left-12'} z-50 pointer-events-auto flex items-center gap-3`} dir="ltr">
        
        {/* Mobile Wizard Button */}
        <Link href="/tashkhis" className={`sm:hidden flex items-center justify-center w-12 h-12 rounded-full border shadow-lg transition-transform hover:scale-105 ${isDarkMode ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400' : 'bg-emerald-50 border-emerald-200 text-emerald-700'}`}>
          <span className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
          </span>
        </Link>

        <div className="relative" ref={contactMenuRef}>
          <button 
            onClick={() => setIsContactOpen(!isContactOpen)}
            className="w-12 h-12 md:w-14 md:h-14 bg-indigo-600 hover:bg-indigo-500 text-white rounded-full flex items-center justify-center shadow-[0_10px_20px_rgba(79,70,229,0.4)] transition-transform hover:scale-110"
          >
             <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5 md:w-6 md:h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
               <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" />
             </svg>
          </button>
          
          <div className={`absolute bottom-full mb-3 md:mb-4 ${language === 'fa' ? 'left-0 origin-bottom-left' : 'right-0 origin-bottom-right md:left-0 md:right-auto md:origin-bottom-left'} w-44 md:w-48 rounded-2xl shadow-2xl transition-all duration-300 ${isDarkMode ? 'bg-[#0a0a0a]/95 border border-gray-800' : 'bg-white border border-gray-200'} ${isContactOpen ? 'scale-100 opacity-100' : 'scale-90 opacity-0 pointer-events-none'}`}>
            <div className="p-2 flex flex-col gap-1">
              <div className={`px-3 py-2 text-[10px] md:text-xs font-bold text-gray-400 uppercase tracking-wider ${language === 'fa' ? 'font-vazirmatn text-right' : 'text-left'}`}>
                {t.contactWays}
              </div>
              {contactLinks.map((link, i) => (
                <a key={i} href={link.url} target="_blank" rel="noopener noreferrer" 
                   className={`flex items-center gap-3 px-3 py-2 md:py-2.5 rounded-xl transition-colors ${isDarkMode ? 'hover:bg-gray-800' : 'hover:bg-gray-100'} ${link.color}`}>
                  <span className="text-lg md:text-xl">{link.icon}</span>
                  <span className="text-xs md:text-sm font-medium">{link.label}</span>
                </a>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="pointer-events-auto hidden xl:block">
        <Terminal />
      </div>

      {/* Modal TL;DR - Fully isolated events */}
      {showTLDR && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6 pointer-events-auto">
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setShowTLDR(false)}></div>
          
          <div onClick={(e) => e.stopPropagation()} className={`relative w-full max-w-3xl border rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh] ${isDarkMode ? 'bg-[#0a0a0a] border-gray-800' : 'bg-white border-gray-200'}`}>
            <div className={`flex justify-between items-start p-4 md:p-6 border-b ${isDarkMode ? 'border-gray-800 bg-gray-900/50' : 'border-gray-200 bg-gray-50/80'}`}>
              <div>
                 <h3 className={`text-xl md:text-2xl font-bold ${textHeading} tracking-tight`}>{t.heroTag}</h3>
                 <p className={`text-xs md:text-sm ${textMuted} ${language==='en'?'font-mono':''} mt-1`}>{t.modalSubtitle}</p>
              </div>
              <button onClick={() => setShowTLDR(false)} className={`${textMuted} hover:${isDarkMode ? 'text-white' : 'text-gray-900'} p-2 outline-none`}>
                 <svg width="24" height="24" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
              </button>
            </div>
            
            <div className="p-4 md:p-6 overflow-y-auto space-y-6 md:space-y-8 flex-1 scroll-smooth">
               <div>
                  <h4 className={`text-[9px] md:text-[10px] ${language==='en'?'font-mono':''} text-blue-500 uppercase tracking-widest mb-2 md:mb-3`}>{t.targetRoles}</h4>
                  <div className="flex flex-wrap gap-2">
                     {t.roles.map((role, idx) => (
                       <span key={idx} className={`px-2.5 md:px-3 py-1 md:py-1.5 border rounded-md text-xs md:text-sm ${tagBg}`}>{role}</span>
                     ))}
                  </div>
               </div>
               
               <div>
                  <h4 className={`text-[9px] md:text-[10px] ${language==='en'?'font-mono':''} text-purple-500 uppercase tracking-widest mb-2 md:mb-3`}>{t.coreStack}</h4>
                  <div className="flex flex-wrap gap-1.5 md:gap-2" dir="ltr">
                     <span className="px-2 md:px-3 py-1 bg-purple-500/10 border border-purple-500/20 text-purple-500 rounded text-[10px] md:text-xs font-mono">Next.js 16</span>
                     <span className="px-2 md:px-3 py-1 bg-purple-500/10 border border-purple-500/20 text-purple-500 rounded text-[10px] md:text-xs font-mono">React & TS</span>
                     <span className="px-2 md:px-3 py-1 bg-purple-500/10 border border-purple-500/20 text-purple-500 rounded text-[10px] md:text-xs font-mono">PHP & Woo</span>
                     <span className="px-2 md:px-3 py-1 bg-purple-500/10 border border-purple-500/20 text-purple-500 rounded text-[10px] md:text-xs font-mono">Tailwind CSS</span>
                     <span className="px-2 md:px-3 py-1 bg-purple-500/10 border border-purple-500/20 text-purple-500 rounded text-[10px] md:text-xs font-mono">GA4 & GTM</span>
                     <span className="px-2 md:px-3 py-1 bg-purple-500/10 border border-purple-500/20 text-purple-500 rounded text-[10px] md:text-xs font-mono">n8n Automation</span>
                     <span className="px-2 md:px-3 py-1 bg-purple-500/10 border border-purple-500/20 text-purple-500 rounded text-[10px] md:text-xs font-mono">Gemini / LLMs</span>
                  </div>
               </div>
               
               <div>
                  <h4 className={`text-[9px] md:text-[10px] ${language==='en'?'font-mono':''} text-emerald-500 uppercase tracking-widest mb-2 md:mb-3`}>{t.topImpact}</h4>
                  <ul className={`space-y-2.5 md:space-y-3 text-xs md:text-sm ${isDarkMode ? 'text-gray-200' : 'text-gray-700'} font-light leading-relaxed`}>
                    <li className="flex gap-2.5 items-start">
                      <span className="text-emerald-500 mt-0.5">■</span> 
                      {language === 'fa' ? 'کشف نشت ۱۵.۸ میلیون یورویی با تحلیل قیف فروش شاپیفای' : 'Discovered €15.8M revenue tracking leak via Shopify funnel analysis.'}
                    </li>
                    <li className="flex gap-2.5 items-start">
                      <span className="text-emerald-500 mt-0.5">■</span> 
                      {language === 'fa' ? 'افزایش ۸۲ درصدی تبدیل تماس از طریق بازطراحی UI پلتفرم e-KYC' : 'Drove +82% call conversions by rebuilding e-KYC UI components.'}
                    </li>
                    <li className="flex gap-2.5 items-start">
                      <span className="text-emerald-500 mt-0.5">■</span> 
                      {language === 'fa' ? 'طراحی سیستم کامل سفارشات B2B آفلاین با افزونه‌های کاستوم' : 'Built complete B2B offline checkout logic & dashboards.'}
                    </li>
                    <li className="flex gap-2.5 items-start">
                      <span className="text-emerald-500 mt-0.5">■</span> 
                      {language === 'fa' ? 'کاهش اتکای تیم به نرم‌افزار با ساخت ربات تلگرامی جمینای+نوشن' : 'Shipped zero-cost AI Telegram bots bypassing hard API limits.'}
                    </li>
                  </ul>
               </div>
            </div>
            
            <div className={`p-4 md:p-5 border-t flex justify-end items-center gap-4 ${isDarkMode ? 'border-gray-800 bg-gray-900/50' : 'border-gray-200 bg-gray-50/80'}`}>
               <button onClick={() => setShowTLDR(false)} className={`${textMuted} hover:${isDarkMode ? 'text-white' : 'text-gray-900'} text-xs md:text-sm font-medium transition-colors`}>{t.modalClose}</button>
               <button onClick={downloadResume} className="px-4 md:px-5 py-2 md:py-2.5 bg-blue-600 hover:bg-blue-500 text-white rounded-lg text-xs md:text-sm font-bold transition-all shadow-[0_0_15px_rgba(37,99,235,0.4)]">
                 {t.btnPDF}
               </button>
            </div>
          </div>
        </div>
      )}

      {/* Wizard Call-to-Action Modal - Fully isolated events */}
      {showWizardModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6 pointer-events-auto">
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setShowWizardModal(false)}></div>
          
          <div onClick={(e) => e.stopPropagation()} className={`relative w-full max-w-2xl border rounded-2xl shadow-2xl overflow-hidden flex flex-col ${isDarkMode ? 'bg-[#0a0a0a] border-gray-800' : 'bg-white border-gray-200'}`}>
            <div className={`flex justify-between items-start p-4 md:p-6 border-b ${isDarkMode ? 'border-gray-800 bg-gray-900/50' : 'border-gray-200 bg-gray-50/80'}`}>
              <div>
                 <h3 className={`text-lg md:text-2xl font-bold ${textHeading} tracking-tight`}>
                   {language === 'fa' ? 'کسب‌وکار شما کجا مشتری و زمان از دست می‌دهد؟' : 'Where is your business losing time and customers?'}
                 </h3>
              </div>
              <button onClick={() => setShowWizardModal(false)} className={`${textMuted} hover:${isDarkMode ? 'text-white' : 'text-gray-900'} p-2 outline-none shrink-0`}>
                 <svg width="24" height="24" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
              </button>
            </div>
            
            <div className="p-4 md:p-6 space-y-4 md:space-y-6">
              <p className={`text-sm md:text-base leading-7 md:leading-8 ${textMuted}`}>
                {language === 'fa' 
                  ? 'بیشتر کسب‌وکارها در پیگیری‌ها یا زیرساخت داده خود نشتی دارند. با پاسخ به چند سؤال کوتاه (کمتر از ۴ دقیقه)، مشخص می‌کنیم دقیقاً کجا هزینه اضافه می‌پردازید یا درآمد از دست می‌دهید.' 
                  : 'Most businesses have revenue leaks in their data infrastructure or follow-up processes. Answer a few short questions (under 4 minutes) to find out exactly where you are losing money.'}
              </p>
              
              <div className={`p-3 md:p-4 rounded-xl border ${isDarkMode ? 'bg-gray-900/50 border-gray-800' : 'bg-blue-50 border-blue-100'} flex items-start gap-3 md:gap-4`}>
                <span className="text-xl md:text-2xl mt-0.5 md:mt-1">🎯</span>
                <div>
                  <h4 className={`text-xs md:text-sm font-bold mb-1 md:mb-1.5 ${textHeading}`}>
                    {language === 'fa' ? 'چه چیزی دریافت می‌کنید؟' : 'What do you get?'}
                  </h4>
                  <ul className={`text-xs md:text-sm space-y-1.5 md:space-y-2 ${textMuted}`}>
                    <li className="flex gap-2"><span>•</span> {language === 'fa' ? 'امتیاز سلامت/آمادگی کسب‌وکارتان' : 'Your business health/readiness score'}</li>
                    <li className="flex gap-2"><span>•</span> {language === 'fa' ? 'شناسایی ضعیف‌ترین بخش که باید اول اصلاح شود' : 'Identification of your weakest pillar'}</li>
                    <li className="flex gap-2"><span>•</span> {language === 'fa' ? 'یک پلن اختصاصی رایگان بر پایه نیازهای واقعی شما' : 'A free, personalized action plan'}</li>
                  </ul>
                </div>
              </div>
            </div>
            
            <div className={`p-4 md:p-5 border-t flex justify-end items-center gap-3 md:gap-4 ${isDarkMode ? 'border-gray-800 bg-gray-900/50' : 'border-gray-200 bg-gray-50/80'}`}>
               <button onClick={() => setShowWizardModal(false)} className={`${textMuted} hover:${isDarkMode ? 'text-white' : 'text-gray-900'} text-xs md:text-sm font-medium transition-colors`}>
                 {t.modalClose}
               </button>
               <Link href="/tashkhis" className="px-4 md:px-6 py-2 md:py-3 bg-blue-600 hover:bg-blue-500 text-white rounded-lg text-xs md:text-sm font-bold transition-all shadow-[0_0_15px_rgba(37,99,235,0.4)] text-center">
                 {language === 'fa' ? 'شروع تشخیص رایگان' : 'Start Free Diagnosis'}
               </Link>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}