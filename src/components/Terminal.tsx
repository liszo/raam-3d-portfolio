'use client';

import { useState, useRef, useEffect } from 'react';
import { supabase } from '@/lib/supabase';

interface Log {
  id: number;
  text: string;
  type: 'user' | 'system' | 'error' | 'success' | 'prompt' | 'info';
}

export default function Terminal() {
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState('');
  const [logs, setLogs] = useState<Log[]>([
    { id: 1, text: 'RaamOS v3.0.0 initialized.', type: 'system' },
    { id: 2, text: 'Type "help" to see available commands.', type: 'info' }
  ]);
  
  // State Machine for interactive commands
  const [sessionState, setSessionState] = useState<'idle' | 'awaiting_email' | 'awaiting_message' | 'awaiting_audit'>('idle');
  const [contactData, setContactData] = useState({ email: '', command: '' });
  
  const endOfLogsRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (endOfLogsRef.current) {
      endOfLogsRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [logs, isOpen]);

  // Helper to add logs with a small delay for realistic terminal feel
  const pushLog = (text: string, type: Log['type'], delay = 0) => {
    return new Promise<void>(resolve => {
      setTimeout(() => {
        setLogs(prev => [...prev, { id: Date.now() + Math.random(), text, type }]);
        resolve();
      }, delay);
    });
  };

  const handleCommand = async (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && input.trim()) {
      const cmd = input.trim();
      setInput('');
      
      setLogs(prev => [...prev, { id: Date.now(), text: `> ${cmd}`, type: 'user' }]);

      // --- Contact Flow ---
      if (sessionState === 'awaiting_email') {
        if (!cmd.includes('@') || !cmd.includes('.')) {
          await pushLog('Error: Invalid email format. Try again:', 'error');
          return;
        }
        setContactData({ ...contactData, email: cmd });
        setSessionState('awaiting_message');
        await pushLog('Email verified. Please enter your message or inquiry:', 'prompt');
        return;
      }

      if (sessionState === 'awaiting_message') {
        setSessionState('idle');
        await pushLog('Transmitting secure data to Raam...', 'system');
        
        try {
          const { error } = await supabase.from('terminal_logs').insert([
            { command: 'contact', sender_info: `Email: ${contactData.email} | Msg: ${cmd}` }
          ]);
          if (error) throw error;
          await pushLog('Success! Transmission complete. Raam will reply shortly.', 'success', 800);
        } catch (error) {
          await pushLog('Transmission failed due to network error.', 'error', 800);
        }
        return;
      }

      // --- Audit Flow ---
      if (sessionState === 'awaiting_audit') {
        setSessionState('idle');
        const url = cmd.replace(/^https?:\/\//, '');
        
        await pushLog(`Initializing audit sequence for [${url}]...`, 'system');
        await pushLog('Analyzing DOM structure...', 'info', 600);
        await pushLog('Checking Core Web Vitals...', 'info', 1200);
        await pushLog('Detecting tracking pixels and Revenue Leaks...', 'info', 1800);
        
        try {
          await supabase.from('terminal_logs').insert([{ command: 'audit', sender_info: url }]);
          await pushLog('Scan complete! Target saved to DB. Raam will review the architecture.', 'success', 2500);
        } catch (error) {
          await pushLog('Database connection error.', 'error', 2500);
        }
        return;
      }

      // --- Main Commands ---
      const [action, ...args] = cmd.toLowerCase().split(' ');
      const argument = args.join(' ');

      switch (action) {
        case 'help':
          await pushLog('Available commands:', 'system');
          await pushLog('  whoami   - Display Raam\'s current identity & stack', 'info');
          await pushLog('  audit    - Request a technical audit for a domain', 'info');
          await pushLog('  contact  - Initiate a secure message sequence', 'info');
          await pushLog('  resume   - Download comprehensive CV', 'info');
          await pushLog('  clear    - Clear terminal window', 'info');
          break;

        case 'clear':
          setLogs([]);
          break;

        case 'whoami':
          await pushLog('Querying identity matrix...', 'system');
          await pushLog('USER: Ramin (Raam) Ahmadi', 'success', 400);
          await pushLog('ROLES: Frontend Developer | Senior WP Engineer | Product Manager', 'info', 800);
          await pushLog('CORE STACK: Next.js, React, PHP, WooCommerce, GA4, n8n, LLMs', 'info', 1200);
          await pushLog('STATUS: Building revenue-driving products. Open to relocation.', 'success', 1600);
          break;

        case 'resume':
          await pushLog('Initiating secure download...', 'success');
          window.open('/resume-en.pdf', '_blank');
          break;

        case 'contact':
          setContactData({ email: '', command: 'contact' });
          setSessionState('awaiting_email');
          await pushLog('Initiating contact protocol. Please enter your email address:', 'prompt');
          break;

        case 'audit':
          if (argument) {
            // User typed 'audit domain.com' directly
            const url = argument.replace(/^https?:\/\//, '');
            await pushLog(`Initializing audit sequence for [${url}]...`, 'system');
            await pushLog('Analyzing DOM structure...', 'info', 600);
            await pushLog('Detecting Revenue Leaks...', 'info', 1200);
            try {
              await supabase.from('terminal_logs').insert([{ command: 'audit', sender_info: url }]);
              await pushLog('Scan complete! Target saved to DB. Raam will review the architecture.', 'success', 2000);
            } catch (error) {
              await pushLog('Database connection error.', 'error', 2000);
            }
          } else {
            // User just typed 'audit'
            setSessionState('awaiting_audit');
            await pushLog('Enter the domain/URL you want me to analyze (e.g. example.com):', 'prompt');
          }
          break;

        default:
          await pushLog(`Command not found: ${action}. Type "help" for options.`, 'error');
      }
    }
  };

  return (
    <div className="fixed bottom-6 left-6 md:left-auto md:right-6 z-50 flex flex-col items-end">
      {isOpen && (
        <div className="w-[calc(100vw-3rem)] md:w-[460px] h-80 bg-[#050505]/95 backdrop-blur-2xl border border-gray-800 rounded-xl shadow-[0_10px_50px_rgba(0,0,0,0.9)] flex flex-col mb-4 overflow-hidden font-mono text-xs md:text-sm transition-all duration-300 ease-out">
          
          <div className="bg-gray-900/80 px-4 py-3 flex justify-between items-center border-b border-gray-800">
            <div className="flex gap-2 items-center">
              <div className="w-3 h-3 rounded-full bg-red-500/80 cursor-pointer hover:bg-red-400 transition-colors" onClick={() => setIsOpen(false)}></div>
              <div className="w-3 h-3 rounded-full bg-yellow-500/80"></div>
              <div className="w-3 h-3 rounded-full bg-green-500/80"></div>
              <span className="ml-3 text-gray-400 text-xs font-bold tracking-widest uppercase">guest@raam-network: ~</span>
            </div>
            <button onClick={() => setIsOpen(false)} className="text-gray-500 hover:text-white font-sans text-lg leading-none transition-colors">&times;</button>
          </div>
          
          <div className="flex-1 p-4 overflow-y-auto space-y-2.5 scrollbar-thin scrollbar-thumb-gray-700 scrollbar-track-transparent">
            {logs.map(log => (
              <div key={log.id} className={`leading-relaxed break-words
                ${log.type === 'user' ? 'text-gray-300 font-bold' : ''}
                ${log.type === 'system' ? 'text-blue-400' : ''}
                ${log.type === 'info' ? 'text-gray-400' : ''}
                ${log.type === 'error' ? 'text-red-400' : ''}
                ${log.type === 'success' ? 'text-emerald-400' : ''}
                ${log.type === 'prompt' ? 'text-yellow-400' : ''}
              `}>
                {log.text}
              </div>
            ))}
            <div ref={endOfLogsRef} />
          </div>

          <div className="p-4 border-t border-gray-800 flex items-center bg-black/50">
            <span className="text-emerald-500 mr-3 animate-pulse font-bold">❯</span>
            <input 
              type="text" 
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleCommand}
              className="bg-transparent border-none outline-none text-gray-200 w-full font-mono placeholder-gray-700"
              placeholder="Type a command..."
              autoFocus
              autoComplete="off"
              spellCheck="false"
            />
          </div>
        </div>
      )}

      {!isOpen && (
        <button 
          onClick={() => setIsOpen(true)}
          className="group bg-black/90 backdrop-blur-md border border-gray-800 hover:border-emerald-500/50 hover:bg-emerald-950/40 text-emerald-500 px-5 py-3.5 rounded-xl font-mono text-sm font-bold shadow-[0_0_30px_rgba(0,0,0,0.7)] transition-all flex items-center gap-3"
        >
          <span className="animate-pulse">❯_</span> 
          <span>Terminal</span>
        </button>
      )}
    </div>
  );
}