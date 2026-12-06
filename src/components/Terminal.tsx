'use client';

import { useState, useRef, useEffect } from 'react';
import { createClient } from '@supabase/supabase-js';

// مقادیر لوکال یا خالی (باید در .env پروژه‌ات تعریف بشن)
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://placeholder.supabase.co';
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || 'placeholder_key';
const supabase = createClient(supabaseUrl, supabaseKey);

interface Log {
  id: number;
  text: string;
  type: 'user' | 'system' | 'error' | 'success' | 'prompt';
}

export default function Terminal() {
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState('');
  const [logs, setLogs] = useState<Log[]>([
    { id: 1, text: 'RaamOS v2.1.0 initialized.', type: 'system' },
    { id: 2, text: 'Type "help" to see available commands.', type: 'system' }
  ]);
  
  // سیستم استیت (State Machine) برای دیالوگ‌های مرحله به مرحله
  const [sessionState, setSessionState] = useState<'idle' | 'awaiting_email' | 'awaiting_message'>('idle');
  const [contactData, setContactData] = useState({ email: '', message: '' });
  
  const endOfLogsRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (endOfLogsRef.current) {
      endOfLogsRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [logs, isOpen]);

  const handleCommand = async (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && input.trim()) {
      const cmd = input.trim();
      setInput('');
      
      const newLogs = [...logs, { id: Date.now(), text: `> ${cmd}`, type: 'user' as const }];
      setLogs(newLogs);

      // هندل کردن استیت‌های وسط دیالوگ
      if (sessionState === 'awaiting_email') {
        if (!cmd.includes('@')) {
          setLogs([...newLogs, { id: Date.now()+1, text: 'Error: Invalid email format. Try again:', type: 'error' }]);
          return;
        }
        setContactData({ ...contactData, email: cmd });
        setSessionState('awaiting_message');
        setLogs([...newLogs, { id: Date.now()+1, text: 'Email saved. What would you like to discuss? (e.g. Hiring, Collaboration, App Audit)', type: 'prompt' }]);
        return;
      }

      if (sessionState === 'awaiting_message') {
        setContactData({ ...contactData, message: cmd });
        setSessionState('idle');
        
        setLogs([...newLogs, { id: Date.now()+1, text: 'Transmitting data to Raam secure server...', type: 'system' }]);
        
        // شبیه‌سازی ارسال یا ارسال واقعی به دیتابیس
        try {
          // خط زیر رو از کامنت در بیار تا دیتابیس سوپابیس کار کنه
          /*
          await supabase.from('terminal_contacts').insert([
            { email: contactData.email, message: cmd, timestamp: new Date().toISOString() }
          ]);
          */
          
          setTimeout(() => {
            setLogs(prev => [...prev, { id: Date.now()+2, text: 'Success! Transmission complete. Raam will reply shortly.', type: 'success' }]);
          }, 800);
        } catch (error) {
          setLogs(prev => [...prev, { id: Date.now()+2, text: 'Transmission failed due to network error.', type: 'error' }]);
        }
        return;
      }

      // هندل کردن دستورات عادی
      const [action] = cmd.toLowerCase().split(' ');

      switch (action) {
        case 'help':
          setLogs([...newLogs, 
            { id: Date.now()+1, text: 'Available commands:', type: 'system' },
            { id: Date.now()+2, text: '  contact  - Initiate a secure message sequence', type: 'system' },
            { id: Date.now()+3, text: '  resume   - Download Raam\'s comprehensive CV', type: 'system' },
            { id: Date.now()+4, text: '  clear    - Clear terminal window', type: 'system' }
          ]);
          break;

        case 'clear':
          setLogs([]);
          break;

        case 'resume':
          setLogs([...newLogs, { id: Date.now()+1, text: 'Initiating secure download...', type: 'success' }]);
          window.open('/resume.pdf', '_blank');
          break;

        case 'contact':
        case 'audit':
          setSessionState('awaiting_email');
          setLogs([...newLogs, { id: Date.now()+1, text: 'Initiating contact protocol. Please enter your email address:', type: 'prompt' }]);
          break;

        default:
          setLogs([...newLogs, { id: Date.now()+1, text: `Command not found: ${action}. Type "help" for options.`, type: 'error' }]);
      }
    }
  };

  return (
    <div className="fixed bottom-6 left-6 md:left-auto md:right-6 z-50 flex flex-col items-end">
      {isOpen && (
        <div className="w-[calc(100vw-3rem)] md:w-[420px] h-72 bg-[#050505]/95 backdrop-blur-xl border border-gray-800 rounded-xl shadow-[0_10px_40px_rgba(0,0,0,0.8)] flex flex-col mb-4 overflow-hidden font-mono text-xs md:text-sm transition-all">
          
          <div className="bg-gray-900/50 px-4 py-3 flex justify-between items-center border-b border-gray-800">
            <div className="flex gap-2 items-center">
              <div className="w-3 h-3 rounded-full bg-red-500/80 cursor-pointer" onClick={() => setIsOpen(false)}></div>
              <div className="w-3 h-3 rounded-full bg-yellow-500/80"></div>
              <div className="w-3 h-3 rounded-full bg-green-500/80"></div>
              <span className="ml-3 text-gray-400 text-xs">guest@raam-network: ~</span>
            </div>
            <button onClick={() => setIsOpen(false)} className="text-gray-500 hover:text-white font-sans text-lg leading-none">&times;</button>
          </div>
          
          <div className="flex-1 p-4 overflow-y-auto space-y-3 scrollbar-thin scrollbar-thumb-gray-800">
            {logs.map(log => (
              <div key={log.id} className={`leading-relaxed
                ${log.type === 'user' ? 'text-gray-300 font-bold' : ''}
                ${log.type === 'system' ? 'text-blue-400' : ''}
                ${log.type === 'error' ? 'text-red-400' : ''}
                ${log.type === 'success' ? 'text-emerald-400' : ''}
                ${log.type === 'prompt' ? 'text-yellow-400' : ''}
              `}>
                {log.text}
              </div>
            ))}
            <div ref={endOfLogsRef} />
          </div>

          <div className="p-4 border-t border-gray-800 flex items-center bg-black">
            <span className="text-emerald-500 mr-3 animate-pulse">❯</span>
            <input 
              type="text" 
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleCommand}
              className="bg-transparent border-none outline-none text-gray-200 w-full font-mono placeholder-gray-700"
              placeholder="Type a command..."
              autoFocus
            />
          </div>
        </div>
      )}

      {!isOpen && (
        <button 
          onClick={() => setIsOpen(true)}
          className="group bg-black/80 backdrop-blur-md border border-gray-800 hover:border-emerald-500/50 hover:bg-emerald-950/30 text-emerald-500 px-5 py-3.5 rounded-xl font-mono text-sm shadow-[0_0_20px_rgba(0,0,0,0.6)] transition-all flex items-center gap-3"
        >
          <span className="animate-pulse">❯_</span> 
          <span>Terminal</span>
        </button>
      )}
    </div>
  );
}