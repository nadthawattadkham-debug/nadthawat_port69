import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Eye, Users, Shield, RefreshCw } from 'lucide-react';

interface VisitorStatsProps {
  isDarkMode: boolean;
}

export default function VisitorStats({ isDarkMode }: VisitorStatsProps) {
  const [isOpen, setIsOpen] = useState(true);
  const [visitorCount, setVisitorCount] = useState({ today: 42, total: 1248 });
  const [activeUsers, setActiveUsers] = useState(3);

  useEffect(() => {
    // Read from localStorage to persist mock-realistic statistics for the session/user
    const localToday = localStorage.getItem('pa_stats_today');
    const localTotal = localStorage.getItem('pa_stats_total');
    
    let today = localToday ? parseInt(localToday) : 42;
    let total = localTotal ? parseInt(localTotal) : 1248;

    // Increment slightly to make it look dynamic on reload/visit
    today += 1;
    total += 1;

    localStorage.setItem('pa_stats_today', today.toString());
    localStorage.setItem('pa_stats_total', total.toString());
    
    setVisitorCount({ today, total });

    // Periodically change active users between 2-6 to simulate real-time live activity
    const interval = setInterval(() => {
      setActiveUsers(Math.floor(Math.random() * 5) + 2);
    }, 8000);

    return () => clearInterval(interval);
  }, []);

  return (
    <div className="fixed bottom-4 right-4 z-50 select-none">
      <AnimatePresence mode="wait">
        {isOpen ? (
          <motion.div
            initial={{ opacity: 0, scale: 0.85, y: 15 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.85, y: 15 }}
            className={`p-3.5 rounded-2xl border shadow-xl flex flex-col gap-2.5 backdrop-blur-md max-w-[210px] sm:max-w-[230px] transition-all cursor-pointer ${
              isDarkMode 
                ? 'bg-slate-950/90 border-emerald-500/20 shadow-emerald-500/5 text-slate-200' 
                : 'bg-white/95 border-emerald-200 shadow-emerald-200/25 text-slate-700'
            }`}
            onClick={() => setIsOpen(false)}
            title="คลิกเพื่อย่อสถิติการเข้าชม"
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b border-dashed pb-2 border-emerald-500/20">
              <span className="text-[10px] font-black uppercase tracking-widest text-emerald-400 font-mono flex items-center gap-1.5">
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
                </span>
                LIVE TRAFFIC
              </span>
              <span className={`text-[9px] font-mono font-bold px-1.5 py-0.5 rounded ${
                isDarkMode ? 'bg-slate-900 text-slate-400' : 'bg-slate-100 text-slate-500'
              }`}>
                {activeUsers} ออนแอร์
              </span>
            </div>

            {/* Stats list */}
            <div className="grid grid-cols-2 gap-2 text-left">
              <div className="flex flex-col">
                <span className={`text-[9px] font-semibold ${isDarkMode ? 'text-slate-500' : 'text-slate-400'}`}>เข้าชมวันนี้</span>
                <span className="text-sm font-extrabold font-mono text-emerald-500">
                  {visitorCount.today.toLocaleString()} <span className="text-[9px] font-normal text-slate-450">คน</span>
                </span>
              </div>
              <div className="flex flex-col border-l border-emerald-500/10 pl-2">
                <span className={`text-[9px] font-semibold ${isDarkMode ? 'text-slate-500' : 'text-slate-400'}`}>ยอดชมสะสม</span>
                <span className={`text-sm font-extrabold font-mono ${isDarkMode ? 'text-white' : 'text-slate-900'}`}>
                  {visitorCount.total.toLocaleString()} <span className="text-[9px] font-normal text-slate-450">ครั้ง</span>
                </span>
              </div>
            </div>

            {/* Footer timestamp */}
            <div className="flex items-center justify-between text-[8px] font-mono text-slate-400 pt-0.5">
              <span className="flex items-center gap-0.5">
                <Shield className="w-2.5 h-2.5 text-emerald-500" />
                วPA SECURED
              </span>
              <span>อัปเดตล่าสุด: วันนี้</span>
            </div>
          </motion.div>
        ) : (
          <motion.button
            initial={{ opacity: 0, scale: 0.85 }}
            animate={{ opacity: 1, scale: 1 }}
            className={`p-2.5 rounded-full border shadow-lg flex items-center justify-center transition-all active:scale-95 cursor-pointer ${
              isDarkMode 
                ? 'bg-slate-950/90 border-emerald-500/20 text-emerald-400 hover:bg-slate-900 shadow-emerald-500/5' 
                : 'bg-white/95 border-emerald-200 text-emerald-600 hover:bg-slate-50 shadow-emerald-200/25'
            }`}
            onClick={() => setIsOpen(true)}
            title="คลิกเพื่อแสดงสถิติการเข้าชม"
          >
            <Users className="w-4 h-4 animate-pulse" />
          </motion.button>
        )}
      </AnimatePresence>
    </div>
  );
}
