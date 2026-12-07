'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useTheme } from '@/context/ThemeContext';
import { supabase } from '@/lib/supabase';

type Lead = {
  id: string;
  code: string;
  name: string;
  phone: string;
  org_name: string | null;
  created_at: string;
  answers: Record<string, unknown>;
};

type TerminalLog = {
  id: string;
  command: string;
  sender_info: string;
  created_at: string;
};

const formatJalaliShort = (isoDate: string, lang: 'fa' | 'en') => {
  const date = new Date(isoDate);
  if (lang === 'en') {
    return new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' }).format(date);
  }
  return new Intl.DateTimeFormat('fa-IR-u-ca-persian', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' }).format(date);
};

const ALL_SERVICES = [
  { code: "DS4", name: "سیستم نوبت‌دهی اینترنتی" },
  { code: "AU2", name: "یادآوری پیامکی" },
  { code: "VB5", name: "ثبت روی نقشه" },
  { code: "DS10", name: "پلن نگهداری سایت" },
  { code: "PM3", name: "برنامهٔ جذب نوبت" }
];

export default function AdminPanel() {
  const router = useRouter();
  const { isDarkMode, setIsDarkMode, language, setLanguage } = useTheme();
  const langKey = language === 'fa' ? 'fa' : 'en';
  const dir = langKey === 'fa' ? 'rtl' : 'ltr';

  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [pin, setPin] = useState('');
  const [authError, setAuthError] = useState(false);

  const [activeTab, setActiveTab] = useState<'leads' | 'terminal'>('leads');

  const [leads, setLeads] = useState<Lead[]>([]);
  const [terminalLogs, setTerminalLogs] = useState<TerminalLog[]>([]);
  const [loading, setLoading] = useState(false);

  const [editingLead, setEditingLead] = useState<Lead | null>(null);
  const [editOffCodes, setEditOffCodes] = useState<string[]>([]);
  const [editBase, setEditBase] = useState<number>(10000000);
  const [editFee, setEditFee] = useState<number>(300000);
  const [isSaving, setIsSaving] = useState(false);

  const adminPin = process.env.NEXT_PUBLIC_ADMIN_PIN;

  const fetchData = async () => {
    setLoading(true);
    try {
      const [leadsRes, logsRes] = await Promise.all([
        supabase.from('leads').select('*').order('created_at', { ascending: false }),
        supabase.from('terminal_logs').select('*').order('created_at', { ascending: false })
      ]);
      setLeads(leadsRes.data || []);
      setTerminalLogs(logsRes.data || []);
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
      fetchData();
    } else {
      setAuthError(true);
    }
  };

  const openEditor = (lead: Lead) => {
    setEditingLead(lead);
    const overrides = (lead.answers?.admin_overrides as Record<string, unknown>) || null;
    if (overrides) {
      setEditOffCodes((overrides.offCodes as string[]) || []);
      setEditBase((overrides.basePrice as number) ?? 10000000);
      setEditFee((overrides.fee as number) ?? 300000);
    } else {
      setEditOffCodes([]);
      setEditBase(10000000);
      setEditFee(300000);
    }
  };

  const toggleEditService = (code: string) => {
    setEditOffCodes(prev => prev.includes(code) ? prev.filter(c => c !== code) : [...prev, code]);
  };

  const saveV2Plan = async () => {
    if (!editingLead) return;
    setIsSaving(true);
    
    const adminOverrides = {
      offCodes: editOffCodes,
      basePrice: editBase,
      fee: editFee,
      edited_at: new Date().toISOString()
    };

    const newAnswers = { ...editingLead.answers, admin_overrides: adminOverrides };

    try {
      const { error } = await supabase.from('leads').update({ answers: newAnswers }).eq('id', editingLead.id);
      if (!error) {
        setEditingLead(null);
        fetchData();
      } else {
        console.error("Failed to save v2 plan:", error);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsSaving(false);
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
      
      {editingLead && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className={`w-full max-w-lg p-6 rounded-2xl border shadow-2xl flex flex-col gap-6 ${isDarkMode ? 'bg-[#0a0a0a] border-gray-800' : 'bg-white border-gray-200'}`}>
            
            <div className="flex items-start justify-between border-b pb-4 dark:border-gray-800">
              <div>
                <h3 className={`text-xl font-bold ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>ویرایش پلن (نسخه ۲)</h3>
                <p className="text-xs text-gray-500 mt-1">ویرایش پلنِ {editingLead.name} ({editingLead.code})</p>
              </div>
              <button onClick={() => setEditingLead(null)} className="text-gray-500 hover:text-gray-900 dark:hover:text-white text-xl leading-none">&times;</button>
            </div>
            
            <div className="flex flex-col gap-4 overflow-y-auto max-h-[50vh] pr-2">
              <div className="flex flex-col gap-2">
                <span className={`text-sm font-bold ${isDarkMode ? 'text-gray-300' : 'text-gray-700'}`}>خدمات پیشنهادی:</span>
                {ALL_SERVICES.map(srv => {
                  const isActive = !editOffCodes.includes(srv.code);
                  return (
                    <label key={srv.code} className={`flex items-center gap-3 p-3 rounded-lg border cursor-pointer transition-colors ${isActive ? 'border-blue-500 bg-blue-500/10' : 'border-gray-300 dark:border-gray-700'}`}>
                      <input 
                        type="checkbox" 
                        checked={isActive} 
                        onChange={() => toggleEditService(srv.code)} 
                        className="w-4 h-4 text-blue-600 rounded border-gray-300 focus:ring-blue-500"
                      />
                      <span className={`text-sm ${isDarkMode ? 'text-gray-200' : 'text-gray-700'}`}>{srv.name}</span>
                    </label>
                  );
                })}
              </div>

              <div className="flex flex-col gap-2 mt-2">
                <span className={`text-sm font-bold ${isDarkMode ? 'text-gray-300' : 'text-gray-700'}`}>مبالغ پرداخت برای نتیجه (H-Plan):</span>
                <label className="flex flex-col gap-1.5">
                  <span className={`text-xs ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>هزینه پایه ماهانه (تومان)</span>
                  <input type="number" dir="ltr" value={editBase} onChange={(e) => setEditBase(Number(e.target.value))} className={`h-10 px-3 rounded-lg border text-sm outline-none ${isDarkMode ? 'bg-gray-900 border-gray-700 text-white' : 'bg-gray-50 border-gray-300 text-gray-900'}`} />
                </label>
                <label className="flex flex-col gap-1.5">
                  <span className={`text-xs ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>مبلغ هر نتیجه (تومان)</span>
                  <input type="number" dir="ltr" value={editFee} onChange={(e) => setEditFee(Number(e.target.value))} className={`h-10 px-3 rounded-lg border text-sm outline-none ${isDarkMode ? 'bg-gray-900 border-gray-700 text-white' : 'bg-gray-50 border-gray-300 text-gray-900'}`} />
                </label>
              </div>
            </div>

            <div className="flex gap-3 pt-4 border-t dark:border-gray-800">
              <button onClick={() => setEditingLead(null)} className={`flex-1 h-12 rounded-xl font-bold transition-all ${isDarkMode ? 'bg-gray-800 text-white hover:bg-gray-700' : 'bg-gray-200 text-gray-800 hover:bg-gray-300'}`}>
                انصراف
              </button>
              <button onClick={saveV2Plan} disabled={isSaving} className="flex-1 h-12 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold shadow-lg transition-all disabled:opacity-50">
                {isSaving ? 'در حال ذخیره...' : 'ذخیره نسخه ۲'}
              </button>
            </div>
          </div>
        </div>
      )}

      <header className={`sticky top-0 z-40 px-6 py-4 flex items-center justify-between border-b backdrop-blur-xl ${isDarkMode ? 'bg-[#0a0a0a]/80 border-gray-800' : 'bg-white/80 border-gray-200'}`}>
        <div className="flex items-center gap-3 md:gap-6">
          <button onClick={() => router.push('/')} className={`p-2 rounded-full border ${isDarkMode ? 'border-gray-800 bg-gray-900 text-white hover:bg-gray-800' : 'border-gray-200 bg-white text-gray-900 hover:bg-gray-50'} transition-colors`}>
           <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={langKey === 'fa' ? '' : 'rotate-180'}><path d="m15 18-6-6 6-6"/></svg>
          </button>
          
          <div className="flex bg-gray-200 dark:bg-gray-900 p-1 rounded-xl">
            <button 
              onClick={() => setActiveTab('leads')} 
              className={`px-4 py-1.5 rounded-lg text-sm font-bold transition-all ${activeTab === 'leads' ? 'bg-white dark:bg-gray-700 text-blue-600 dark:text-blue-400 shadow' : 'text-gray-500 dark:text-gray-400'}`}
            >
              Leads
            </button>
            <button 
              onClick={() => setActiveTab('terminal')} 
              className={`px-4 py-1.5 rounded-lg text-sm font-bold transition-all ${activeTab === 'terminal' ? 'bg-white dark:bg-gray-700 text-emerald-600 dark:text-emerald-400 shadow' : 'text-gray-500 dark:text-gray-400'}`}
            >
              Terminal Logs
            </button>
          </div>
        </div>

        <div dir="ltr" className="flex items-center gap-3">
          <button onClick={fetchData} className={`w-9 h-9 rounded-full border flex items-center justify-center transition-colors ${isDarkMode ? 'bg-gray-900 border-gray-700 text-gray-300 hover:bg-gray-800' : 'bg-white border-gray-200 text-gray-600 hover:bg-gray-50'}`}>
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

      <div className="max-w-6xl mx-auto px-4 mt-8">
        {loading ? (
          <div className="flex justify-center p-12">
            <span className={`text-sm font-medium ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>
              {langKey === 'fa' ? 'در حال بارگذاری اطلاعات...' : 'Loading...'}
            </span>
          </div>
        ) : activeTab === 'terminal' ? (
          terminalLogs.length === 0 ? (
            <div className={`p-12 rounded-[2rem] border text-center ${isDarkMode ? 'bg-[#0a0a0a] border-gray-800 text-gray-400' : 'bg-white border-gray-200 text-gray-500'}`}>
              هنوز درخواستی در ترمینال ثبت نشده است.
            </div>
          ) : (
            <div className={`rounded-[2rem] border overflow-hidden shadow-sm ${isDarkMode ? 'bg-[#0a0a0a] border-gray-800' : 'bg-white border-gray-200'}`}>
              <div className="overflow-x-auto">
                <table className="w-full text-sm text-left rtl:text-right font-mono">
                  <thead className={`text-xs uppercase border-b ${isDarkMode ? 'bg-gray-900/50 text-gray-400 border-gray-800' : 'bg-gray-50 text-gray-500 border-gray-200'}`}>
                    <tr>
                      <th className="px-6 py-4">فرمان (Command)</th>
                      <th className="px-6 py-4">دیتای ارسال‌شده (Info)</th>
                      <th className="px-6 py-4">زمان ثبت (Date)</th>
                    </tr>
                  </thead>
                  <tbody className={`divide-y ${isDarkMode ? 'divide-gray-800' : 'divide-gray-200'}`}>
                    {terminalLogs.map((log) => (
                      <tr key={log.id} className={`transition-colors ${isDarkMode ? 'hover:bg-gray-900/50' : 'hover:bg-gray-50'}`}>
                        <td className="px-6 py-4">
                          <span className={`px-2 py-1 rounded text-xs font-bold ${log.command === 'audit' ? 'bg-purple-500/10 text-purple-500' : 'bg-emerald-500/10 text-emerald-500'}`}>
                            {log.command}
                          </span>
                        </td>
                        <td className={`px-6 py-4 ${isDarkMode ? 'text-gray-300' : 'text-gray-700'}`} dir="ltr">
                          {log.sender_info}
                        </td>
                        <td className={`px-6 py-4 text-xs ${isDarkMode ? 'text-gray-500' : 'text-gray-400'}`}>
                          {formatJalaliShort(log.created_at, langKey)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )
        ) : (
          leads.length === 0 ? (
            <div className={`p-12 rounded-[2rem] border text-center ${isDarkMode ? 'bg-[#0a0a0a] border-gray-800 text-gray-400' : 'bg-white border-gray-200 text-gray-500'}`}>
              هنوز هیچ سرنخی ثبت نشده است.
            </div>
          ) : (
            <div className={`rounded-[2rem] border overflow-hidden shadow-sm ${isDarkMode ? 'bg-[#0a0a0a] border-gray-800' : 'bg-white border-gray-200'}`}>
              <div className="overflow-x-auto">
                <table className="w-full text-sm text-left rtl:text-right">
                  <thead className={`text-xs uppercase border-b ${isDarkMode ? 'bg-gray-900/50 text-gray-400 border-gray-800' : 'bg-gray-50 text-gray-500 border-gray-200'}`}>
                    <tr>
                      <th className="px-6 py-4">نام و مشخصات</th>
                      <th className="px-6 py-4">کد پلن</th>
                      <th className="px-6 py-4">گروه / فرم</th>
                      <th className="px-6 py-4">تاریخ ثبت</th>
                      <th className="px-6 py-4 text-center">عملیات</th>
                    </tr>
                  </thead>
                  <tbody className={`divide-y ${isDarkMode ? 'divide-gray-800' : 'divide-gray-200'}`}>
                    {leads.map((lead) => (
                      <tr key={lead.id} className={`transition-colors ${isDarkMode ? 'hover:bg-gray-900/50' : 'hover:bg-gray-50'}`}>
                        <td className="px-6 py-4">
                          <div className="flex flex-col gap-1">
                            <span className={`font-bold text-base flex items-center gap-2 ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                              {lead.name}
                              {!!lead.answers?.admin_overrides && <span className="bg-emerald-500 text-white text-[10px] px-1.5 py-0.5 rounded uppercase">v2</span>}
                            </span>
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
                        <td className="px-6 py-4">
                          <div className="flex items-center justify-center gap-2">
                            <button 
                              onClick={() => openEditor(lead)}
                              className={`p-2 rounded-xl border transition-colors ${isDarkMode ? 'border-gray-700 text-gray-300 hover:bg-gray-800' : 'border-gray-300 text-gray-700 hover:bg-gray-50'}`}
                              title="ویرایش پلن (v2)"
                            >
                              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z"/><path d="m15 5 4 4"/></svg>
                            </button>
                            <a 
                              href={`/plan/${lead.code}`} 
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs transition-colors"
                            >
                              مشاهده پلن
                            </a>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )
        )}
      </div>
    </main>
  );
}