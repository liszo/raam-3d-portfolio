'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useTheme } from '@/context/ThemeContext';
import { supabase } from '@/lib/supabase';

// جایگزین کردن any با یک نوع ساختاریافته و ایمن در تایپ‌اسکریپت
type Lead = {
  id: string;
  code: string;
  name: string;
  phone: string;
  org_name: string | null;
  created_at: string;
  answers: Record<string, unknown>;
};

const formatJalaliShort = (isoDate: string, lang: 'fa' | 'en') => {
  const date = new Date(isoDate);
  if (lang === 'en') {
    return new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' }).format(date);
  }
  return new Intl.DateTimeFormat('fa-IR-u-ca-persian', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' }).format(date);
};

export default function AdminPanel() {
  const router = useRouter();
  const { isDarkMode, setIsDarkMode, language, setLanguage } = useTheme();
  const langKey = language === 'fa' ? 'fa' : 'en';
  const dir = langKey === 'fa' ? 'rtl' : 'ltr';

  // Auth States
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [pin, setPin] = useState('');
  const [authError, setAuthError] = useState(false);

  // Data States
  const [leads, setLeads] = useState<Lead[]>([]);
  const [loading, setLoading] = useState(false); // در ابتدا لودینگ نداریم تا وقتی دکمه ورود زده شود

  const adminPin = process.env.NEXT_PUBLIC_ADMIN_PIN;

  const fetchLeads = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('leads')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) {
        console.error("Error fetching leads:", error);
      } else {
        setLeads(data || []);
      }
    } catch (err) {
      console.error("Unexpected error:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (pin === adminPin) {
      setIsAuthenticated(true);
      setAuthError(false);
      fetchLeads();
    } else {
      setAuthError(true);
    }
  };

  if (!isAuthenticated) {
    return (
      <main dir={dir} className={`min-h-screen flex items-center justify-center ${isDarkMode ? 'bg-[#050505]' : 'bg-gray-100'} ${langKey === 'fa' ? 'font-vazirmatn' : 'font-sans'}`}>
        <div className={`p-8 rounded-[2rem] border shadow-2xl max-w-sm w-full flex flex-col gap-6 ${isDarkMode ? 'bg-[#0a0a0a] border-gray-800' : 'bg-white border-gray-200'}`}>
          <div className="flex flex-col gap-2 text-center">
            <h1 className={`text-2xl font-black ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
              {langKey === 'fa' ? 'ورود به پنل مدیریت' : 'Admin Panel Login'}
            </h1>
            <p className={`text-sm ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>
              {langKey === 'fa' ? 'پین‌کد ادمین را وارد کنید.' : 'Enter the admin PIN.'}
            </p>
          </div>
          <form onSubmit={handleLogin} className="flex flex-col gap-4">
            <input
              type="password"
              value={pin}
              onChange={(e) => setPin(e.target.value)}
              dir="ltr"
              placeholder="•••••"
              className={`h-14 px-4 text-center tracking-widest text-xl rounded-xl border focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none transition-colors ${isDarkMode ? 'bg-gray-900 border-gray-700 text-white' : 'bg-gray-50 border-gray-300 text-gray-900'}`}
            />
            {authError && (
              <span className="text-xs text-red-500 text-center font-bold">
                {langKey === 'fa' ? 'پین‌کد اشتباه است' : 'Incorrect PIN'}
              </span>
            )}
            <button type="submit" className="h-14 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-base font-bold shadow-lg transition-all">
              {langKey === 'fa' ? 'ورود' : 'Login'}
            </button>
          </form>
        </div>
      </main>
    );
  }

  return (
    <main dir={dir} className={`min-h-screen pb-20 ${isDarkMode ? 'bg-[#050505]' : 'bg-gray-100'} ${langKey === 'fa' ? 'font-vazirmatn' : 'font-sans'}`}>
      {/* Header */}
      <header className={`sticky top-0 z-40 px-6 py-4 flex items-center justify-between border-b backdrop-blur-xl ${isDarkMode ? 'bg-[#0a0a0a]/80 border-gray-800' : 'bg-white/80 border-gray-200'}`}>
        <div className="flex items-center gap-3">
          <button onClick={() => router.push('/')} className={`p-2 rounded-full border ${isDarkMode ? 'border-gray-800 bg-gray-900 text-white hover:bg-gray-800' : 'border-gray-200 bg-white text-gray-900 hover:bg-gray-50'} transition-colors`}>
           <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={langKey === 'fa' ? '' : 'rotate-180'}><path d="m15 18-6-6 6-6"/></svg>
          </button>
          <h1 className={`text-xl font-black ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
            {langKey === 'fa' ? 'داشبورد سرنخ‌ها' : 'Leads Dashboard'}
          </h1>
        </div>
        <div dir="ltr" className="flex items-center gap-3">
          <button onClick={fetchLeads} className={`w-9 h-9 rounded-full border flex items-center justify-center transition-colors ${isDarkMode ? 'bg-gray-900 border-gray-700 text-gray-300 hover:bg-gray-800' : 'bg-white border-gray-200 text-gray-600 hover:bg-gray-50'}`}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/></svg>
          </button>
          <button onClick={() => setLanguage(langKey === 'en' ? 'fa' : 'en')} className={`px-3 py-1.5 rounded-full text-xs font-mono font-bold border transition-colors ${isDarkMode ? 'bg-gray-900 border-gray-700 text-gray-200 hover:bg-gray-800' : 'bg-white border-gray-200 text-gray-700 hover:bg-gray-50'}`}>
            {langKey === 'en' ? 'FA' : 'EN'}
          </button>
          <button onClick={() => setIsDarkMode(!isDarkMode)} className={`w-9 h-9 rounded-full border flex items-center justify-center transition-colors ${isDarkMode ? 'bg-gray-900 border-gray-700 text-yellow-400 hover:bg-gray-800' : 'bg-white border-gray-200 text-indigo-500 hover:bg-gray-50'}`}>
            {isDarkMode ? '🌙' : '☀️'}
          </button>
        </div>
      </header>

      {/* Table Section */}
      <div className="max-w-6xl mx-auto px-4 mt-8">
        {loading ? (
          <div className="flex justify-center p-12">
            <span className={`text-sm font-medium ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>
              {langKey === 'fa' ? 'در حال بارگذاری سرنخ‌ها...' : 'Loading leads...'}
            </span>
          </div>
        ) : leads.length === 0 ? (
          <div className={`p-12 rounded-[2rem] border text-center ${isDarkMode ? 'bg-[#0a0a0a] border-gray-800 text-gray-400' : 'bg-white border-gray-200 text-gray-500'}`}>
            {langKey === 'fa' ? 'هنوز هیچ سرنخی ثبت نشده است.' : 'No leads found yet.'}
          </div>
        ) : (
          <div className={`rounded-[2rem] border overflow-hidden shadow-sm ${isDarkMode ? 'bg-[#0a0a0a] border-gray-800' : 'bg-white border-gray-200'}`}>
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left rtl:text-right">
                <thead className={`text-xs uppercase border-b ${isDarkMode ? 'bg-gray-900/50 text-gray-400 border-gray-800' : 'bg-gray-50 text-gray-500 border-gray-200'}`}>
                  <tr>
                    <th className="px-6 py-4">{langKey === 'fa' ? 'نام و مشخصات' : 'Name & Details'}</th>
                    <th className="px-6 py-4">{langKey === 'fa' ? 'کد پلن' : 'Plan Code'}</th>
                    <th className="px-6 py-4">{langKey === 'fa' ? 'گروه / فرم' : 'Group / Form'}</th>
                    <th className="px-6 py-4">{langKey === 'fa' ? 'تاریخ ثبت' : 'Date'}</th>
                    <th className="px-6 py-4 text-center">{langKey === 'fa' ? 'عملیات' : 'Actions'}</th>
                  </tr>
                </thead>
                <tbody className={`divide-y ${isDarkMode ? 'divide-gray-800' : 'divide-gray-200'}`}>
                  {leads.map((lead) => (
                    <tr key={lead.id} className={`transition-colors ${isDarkMode ? 'hover:bg-gray-900/50' : 'hover:bg-gray-50'}`}>
                      <td className="px-6 py-4">
                        <div className="flex flex-col gap-1">
                          <span className={`font-bold text-base ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>{lead.name}</span>
                          <span className={`font-mono text-xs ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`} dir="ltr">{lead.phone}</span>
                          {lead.org_name && <span className={`text-xs mt-1 px-2 py-0.5 rounded-md w-fit ${isDarkMode ? 'bg-gray-800 text-gray-300' : 'bg-gray-100 text-gray-600'}`}>{lead.org_name}</span>}
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <span className="font-mono font-bold text-blue-500 bg-blue-500/10 px-2 py-1 rounded-md">{lead.code}</span>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex flex-col gap-1">
                          <span className={`font-medium ${isDarkMode ? 'text-gray-300' : 'text-gray-700'}`}>{String(lead.answers?.group || 'N/A')}</span>
                          <span className={`text-xs ${isDarkMode ? 'text-gray-500' : 'text-gray-400'}`}>{String(lead.answers?.role || 'R-OWN')}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-xs font-medium whitespace-nowrap">
                        {formatJalaliShort(lead.created_at, langKey)}
                      </td>
                      <td className="px-6 py-4 text-center">
                        <a 
                          href={`/plan/${lead.code}`} 
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs transition-colors"
                        >
                          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/></svg>
                          {langKey === 'fa' ? 'مشاهده پلن' : 'View Plan'}
                        </a>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}