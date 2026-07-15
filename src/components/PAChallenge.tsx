import React from 'react';
import { motion } from 'motion/react';
import { 
  Flame, HelpCircle, ClipboardCheck, ArrowUpRight, 
  Sparkles, CheckCircle, FileText, Globe, ExternalLink, Play 
} from 'lucide-react';
import { ChallengeProposal } from '../types';

interface PAChallengeProps {
  challenge: ChallengeProposal;
  isDarkMode: boolean;
}

export default function PAChallenge({ challenge, isDarkMode }: PAChallengeProps) {
  // Parsing methodology steps if they are formatted as numbered lists
  const steps = challenge.methodology.split('\n').filter(s => s.trim().length > 0);

  return (
    <section 
      id="challenge" 
      className={`py-24 px-4 sm:px-6 lg:px-8 transition-colors duration-300 ${
        isDarkMode ? 'bg-slate-900 border-t border-slate-850' : 'bg-white border-t border-slate-100'
      }`}
    >
      <div className="max-w-6xl mx-auto">
        
        {/* Section Title */}
        <div className="text-center mb-16">
          <h2 className="text-xs font-mono font-bold tracking-widest text-emerald-500 uppercase mb-2">
            PA CHALLENGE PROPOSAL (PART 2)
          </h2>
          <p className={`text-3xl sm:text-4xl font-black tracking-tight ${
            isDarkMode ? 'text-white' : 'text-slate-900'
          }`}>
            ข้อตกลงในการพัฒนางานที่เป็นประเด็นท้าทาย
          </p>
          <div className="w-12 h-1 bg-gradient-to-r from-emerald-500 to-teal-500 mx-auto mt-4 rounded-full" />
        </div>

        {/* Challenge Headline Block */}
        <div className={`p-6 sm:p-8 rounded-3xl border mb-10 transition-all ${
          isDarkMode 
            ? 'bg-slate-950 border-slate-850 shadow-xl' 
            : 'bg-slate-50 border-slate-200 shadow-sm'
        }`}>
          <div className="flex items-center gap-2 mb-4">
            <span className="p-2 rounded-xl bg-amber-500/10 text-amber-500 border border-amber-500/20">
              <Flame className="w-5 h-5 animate-bounce" />
            </span>
            <span className="text-xs font-bold font-mono text-amber-500 uppercase">
              หัวข้อประเด็นท้าทายเด่นประจำปีการศึกษา
            </span>
          </div>

          <h3 className={`text-lg sm:text-2xl font-black leading-snug ${
            isDarkMode ? 'text-white' : 'text-slate-850'
          }`}>
            {challenge.title}
          </h3>

          {/* Progress Tracker Bar */}
          <div className={`mt-8 pt-6 border-t ${isDarkMode ? 'border-slate-900' : 'border-slate-200'} space-y-2`}>
            <div className="flex justify-between items-baseline text-xs font-bold">
              <span className={isDarkMode ? 'text-slate-400' : 'text-slate-500'}>ความสำเร็จของการดำเนินงาน</span>
              <span className="text-emerald-500 font-mono font-black text-sm">{challenge.progress}%</span>
            </div>
            <div className={`h-3 w-full rounded-full overflow-hidden p-0.5 border ${
              isDarkMode ? 'bg-slate-900 border-slate-800' : 'bg-slate-200 border-slate-300/40'
            }`}>
              <div 
                className="h-full rounded-full bg-gradient-to-r from-emerald-500 via-teal-500 to-emerald-600 shadow"
                style={{ width: `${challenge.progress}%` }}
              />
            </div>
          </div>
        </div>

        {/* Core details Split layout */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
          
          {/* Left: Background problem & Methodology */}
          <div className="space-y-6">
            {/* Background Problem Card */}
            <div className={`p-6 sm:p-8 rounded-3xl border ${
              isDarkMode ? 'bg-slate-950/60 border-slate-850' : 'bg-white border-slate-250 shadow-sm'
            }`}>
              <h4 className={`text-base font-bold mb-3.5 flex items-center gap-2 ${
                isDarkMode ? 'text-white' : 'text-slate-800'
              }`}>
                <HelpCircle className="w-5 h-5 text-emerald-500" />
                สภาพปัญหาการจัดการเรียนรู้และคุณภาพ
              </h4>
              <p className={`text-xs sm:text-sm leading-relaxed whitespace-pre-line ${
                isDarkMode ? 'text-slate-350' : 'text-slate-600'
              }`}>
                {challenge.background}
              </p>
            </div>

            {/* Methodology Progress steps */}
            <div className={`p-6 sm:p-8 rounded-3xl border ${
              isDarkMode ? 'bg-slate-950/60 border-slate-850' : 'bg-white border-slate-250 shadow-sm'
            }`}>
              <h4 className={`text-base font-bold mb-4 flex items-center gap-2 ${
                isDarkMode ? 'text-white' : 'text-slate-800'
              }`}>
                <ClipboardCheck className="w-5 h-5 text-emerald-500" />
                วิธีดำเนินการให้บรรลุผล (Methodology)
              </h4>
              
              <div className="space-y-4">
                {steps.map((step, idx) => (
                  <div key={idx} className="flex gap-3 items-start">
                    <span className="w-5 h-5 rounded-lg bg-emerald-500/10 text-emerald-500 flex items-center justify-center text-xs font-mono font-bold flex-shrink-0 mt-0.5">
                      {idx + 1}
                    </span>
                    <p className={`text-xs sm:text-sm leading-relaxed ${
                      isDarkMode ? 'text-slate-350' : 'text-slate-650'
                    }`}>
                      {step.replace(/^\d+[\)\.]\s*/, '')}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Right: Results (Quantitative & Qualitative) & Evidence */}
          <div className="space-y-6">
            
            {/* Outcomes container */}
            <div className={`p-6 sm:p-8 rounded-3xl border space-y-6 ${
              isDarkMode ? 'bg-slate-950/60 border-slate-850' : 'bg-white border-slate-250 shadow-sm'
            }`}>
              <h4 className={`text-base font-bold flex items-center gap-2 border-b pb-3 ${
                isDarkMode ? 'text-white border-slate-900' : 'text-slate-800 border-slate-100'
              }`}>
                <Sparkles className="w-5 h-5 text-amber-500" />
                ผลลัพธ์การเรียนรู้ที่คาดหวัง
              </h4>

              {/* Quantitative */}
              <div className="space-y-2">
                <span className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-500 font-mono">
                  <CheckCircle className="w-3.5 h-3.5" /> เชิงปริมาณ (Quantitative)
                </span>
                <p className={`text-xs sm:text-sm leading-relaxed ${
                  isDarkMode ? 'text-slate-350' : 'text-slate-650'
                }`}>
                  {challenge.resultsQuantitative}
                </p>
              </div>

              {/* Qualitative */}
              <div className={`space-y-2 pt-4 border-t ${
                isDarkMode ? 'border-slate-900' : 'border-slate-100'
              }`}>
                <span className="inline-flex items-center gap-1.5 text-xs font-bold text-teal-500 font-mono">
                  <CheckCircle className="w-3.5 h-3.5" /> เชิงคุณภาพ (Qualitative)
                </span>
                <p className={`text-xs sm:text-sm leading-relaxed ${
                  isDarkMode ? 'text-slate-350' : 'text-slate-650'
                }`}>
                  {challenge.resultsQualitative}
                </p>
              </div>
            </div>

            {/* Evidence items specifically for the Challenge */}
            <div className={`p-6 sm:p-8 rounded-3xl border ${
              isDarkMode ? 'bg-slate-950/60 border-slate-850' : 'bg-white border-slate-250 shadow-sm'
            }`}>
              <h4 className={`text-base font-bold mb-4 ${
                isDarkMode ? 'text-white' : 'text-slate-850'
              }`}>
                หลักฐานและรูปเล่มรายงานประเด็นท้าทาย ({challenge.evidence.length})
              </h4>

              <div className="grid grid-cols-1 gap-2.5">
                {challenge.evidence.length === 0 ? (
                  <p className="text-xs italic text-slate-500 font-mono">ยังไม่มีรายงานแนบในระบบ</p>
                ) : (
                  challenge.evidence.map((ev, idx) => (
                    <a
                      key={idx}
                      href={ev.url}
                      target="_blank"
                      referrerPolicy="no-referrer"
                      rel="noopener noreferrer"
                      className={`flex items-center justify-between p-3 rounded-2xl border transition-all text-xs font-medium ${
                        isDarkMode 
                          ? 'bg-slate-950 border-slate-850 hover:border-emerald-500/40 text-slate-300 hover:text-emerald-400' 
                          : 'bg-slate-50 border-slate-200 text-slate-600 hover:border-emerald-500/30 hover:text-emerald-600 hover:bg-emerald-50/25'
                      }`}
                      title={ev.name}
                    >
                      <div className="flex items-center gap-2.5 truncate">
                        <FileText className="w-4 h-4 text-emerald-500 flex-shrink-0" />
                        <span className="truncate font-semibold">{ev.name}</span>
                      </div>
                      <ArrowUpRight className="w-4 h-4 opacity-50 flex-shrink-0" />
                    </a>
                  ))
                )}
              </div>
            </div>

          </div>
        </div>

      </div>
    </section>
  );
}
