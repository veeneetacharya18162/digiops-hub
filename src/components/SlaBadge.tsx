"use client";

import { useEffect, useState } from "react";

export default function SlaBadge({ deadline, resolvedAt }: { deadline: Date | null, resolvedAt?: Date | null }) {
  const [timeRemaining, setTimeRemaining] = useState<string>("CALCULATING...");
  const [isBreached, setIsBreached] = useState(false);

  const formatMs = (ms: number) => {
    const totalSeconds = Math.floor(ms / 1000);
    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;
    return `${hours}h ${minutes}m ${seconds}s`;
  };

  useEffect(() => {
    if (!deadline) {
      setTimeRemaining("NO SLA BOUND");
      return;
    }

    const targetDate = new Date(deadline).getTime();
    const resolvedDate = resolvedAt ? new Date(resolvedAt).getTime() : null;

    const interval = setInterval(() => {
      const now = resolvedDate || new Date().getTime();
      const difference = targetDate - now;

      if (difference <= 0) {
        setIsBreached(true);
        const overBy = Math.abs(difference);
        setTimeRemaining(`BREACHED BY ${formatMs(overBy)}`);
        
        // If it's already resolved and breached, we don't need to keep ticking
        if (resolvedDate) clearInterval(interval);
      } else {
        setIsBreached(false);
        setTimeRemaining(`${formatMs(difference)} REMAINING`);
        if (resolvedDate) clearInterval(interval);
      }
    }, 1000);

    return () => clearInterval(interval);
  }, [deadline, resolvedAt]);

  if (!deadline) return null;

  if (resolvedAt) {
    return (
      <div className={`px-2 py-1 rounded inline-flex items-center text-[9px] font-black tracking-widest border shadow-sm ${isBreached ? 'bg-rose-100 text-rose-800 border-rose-300' : 'bg-emerald-100 text-emerald-800 border-emerald-300'}`}>
        {isBreached ? "⚠️ RESOLVED (SLA FAILED)" : "✅ RESOLVED (IN SLA)"}
      </div>
    );
  }

  return (
    <div className={`px-2 py-1 rounded inline-flex items-center text-[10px] font-black tracking-wider transition-colors duration-1000 border shadow-sm ${
      isBreached ? 'bg-red-600 text-white border-red-700 animate-pulse' : 'bg-slate-100 text-slate-700 border-slate-300'
    }`}>
      {isBreached && <svg className="w-3 h-3 mr-1 animate-spin" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>}
      {!isBreached && <svg className="w-3 h-3 mr-1 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>}
      {timeRemaining}
    </div>
  );
}
