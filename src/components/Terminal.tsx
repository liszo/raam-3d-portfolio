'use client';

import { useState, useRef, useEffect } from 'react';
import { createClient } from '@supabase/supabase-js';

// اتصال به سوپابیس
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';
const supabase = createClient(supabaseUrl, supabaseKey);

interface Log {
  id: number;
  text: string;
  type: 'user' | 'system' | 'error' | 'success';
}

export default function Terminal() {
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState('');
  const [logs, setLogs] = useState<Log[]>([
    { id: 0, text: 'RaamOS v2.0.1 initialized.', type: 'system' },
    { id: 1, text: 'Type "help" to see available commands.', type: 'system' }
  ]);
  const endOfLogsRef = useRef<HTMLDivElement>(null);

  // اسکرول خودکار به آخرین پیام
  useEffect(() => {
    if (endOfLogsRef.current) {
      endOfLogsRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [logs, isOpen]);

  const handleCommand = async (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && input.trim()) {
      const cmd = input.trim();
      setInput('');
      
      // اضافه کردن کامند کاربر به لاگ
      const newLogs = [...logs, { id: Date.now(), text: `> ${cmd}`, type: 'user' as const }];
      setLogs(newLogs);

      const [action, ...args] = cmd.split(' ');
      const argString = args.join(' ');

      // پردازش دستورات
      if (action.toLowerCase() === 'help') {
        setLogs([...newLogs, 
          { id: Date.now() + 1, text: 'Available commands:', type: 'system' },
          { id: Date.now() + 2, text: '  contact --email="your@email.com"', type: 'system' },
          { id: Date.now() + 3, text: '  audit --url="your-website.com"', type: 'system' },
          { id: Date.now() + 4, text: '  clear (clears terminal)', type: 'system' }
        ]);
        return;
      }

      if (action.toLowerCase() === 'clear') {
        setLogs([]);
        return;
      }

      if (action.toLowerCase() === 'contact' || action.toLowerCase() === 'audit') {
        if (!argString) {
          setLogs([...newLogs, { id: Date.now() + 1, text: `Error: Please provide arguments. Example: ${action} --value="xyz"`, type: 'error' }]);
          return;
        }

        // ارسال به Supabase
        setLogs([...newLogs, { id: Date.now() + 1, text: 'Transmitting data to Raam...', type: 'system' }]);
        
        const { error } = await supabase
          .from('terminal_logs')
          .insert([{ command: action, sender_info: argString }]);

        if (error) {
          setLogs([...newLogs, { id: Date.now() + 2, text: 'Connection failed. Try again.', type: 'error' }]);
        } else {
          setLogs([...newLogs, { id: Date.now() + 2, text: `Success! Raam has received your ${action} request.`, type: 'success' }]);
        }
        return;
      }

      // دستور ناشناخته
      setLogs([...newLogs, { id: Date.now() + 1, text: `Command not found: ${action}. Type "help" for options.`, type: 'error' }]);
    }
  };

  return (
    <div className="fixed bottom-6 right-6 z-50 flex flex-col items-end">
      {/* بدنه ترمینال */}
      {isOpen && (
        <div className="w-80 md:w-96 h-64 bg-[#0a0a0a]/90 backdrop-blur-md border border-gray-800 rounded-lg shadow-[0_0_20px_rgba(0,0,0,0.5)] flex flex-col mb-4 overflow-hidden font-mono text-xs">
          {/* هدر ترمینال */}
          <div className="bg-gray-900 px-4 py-2 flex justify-between items-center border-b border-gray-800">
            <span className="text-gray-400">guest@raam-network: ~</span>
            <button onClick={() => setIsOpen(false)} className="text-gray-500 hover:text-white">_</button>
          </div>
          
          {/* لاگ‌ها */}
          <div className="flex-1 p-4 overflow-y-auto space-y-2">
            {logs.map(log => (
              <div key={log.id} className={`
                ${log.type === 'user' ? 'text-gray-300' : ''}
                ${log.type === 'system' ? 'text-blue-400' : ''}
                ${log.type === 'error' ? 'text-red-400' : ''}
                ${log.type === 'success' ? 'text-green-400' : ''}
              `}>
                {log.text}
              </div>
            ))}
            <div ref={endOfLogsRef} />
          </div>

          {/* اینپوت تایپ */}
          <div className="p-4 border-t border-gray-800 flex items-center bg-black">
            <span className="text-green-500 mr-2">❯</span>
            <input 
              type="text" 
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleCommand}
              className="bg-transparent border-none outline-none text-white w-full font-mono"
              placeholder="Type command..."
              autoFocus
            />
          </div>
        </div>
      )}

      {/* دکمه شناور باز کردن ترمینال */}
      {!isOpen && (
        <button 
          onClick={() => setIsOpen(true)}
          className="bg-black/80 backdrop-blur-md border border-gray-700 hover:border-blue-500 text-green-500 px-4 py-3 rounded-full font-mono text-sm shadow-[0_0_15px_rgba(0,0,0,0.5)] transition-all flex items-center gap-2"
        >
          <span className="animate-pulse">❯_</span> Open Terminal
        </button>
      )}
    </div>
  );
}