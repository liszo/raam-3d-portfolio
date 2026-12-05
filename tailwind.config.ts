import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['var(--font-inter)', 'sans-serif'],
        // اضافه کردن فونت وزیرمتن با استفاده از متغیر تعریف شده در layout.tsx
        vazirmatn: ['var(--font-vazirmatn)', 'sans-serif'], 
      },
    },
  },
  plugins: [],
};
export default config;