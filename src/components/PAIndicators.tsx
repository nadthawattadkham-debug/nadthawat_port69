import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Sparkles, CheckCircle2, Star, Link2, HardDrive, 
  Youtube, FileText, ChevronRight, BarChart3, ArrowUpRight 
} from 'lucide-react';
import { PADimension, PAIndicator, Evidence } from '../types';

interface PAIndicatorsProps {
  dimensions: PADimension[];
  isDarkMode: boolean;
}

export default function PAIndicators({ dimensions, isDarkMode }: PAIndicatorsProps) {
  const [activeTab, setActiveTab] = useState<string>('all');

  // Calculate scores/metrics
  const totalIndicators = dimensions.reduce((acc, dim) => acc + dim.indicators.length, 0);
  
  const getDimensionAverage = (dim: PADimension) => {
    if (dim.indicators.length === 0) return 0;
    const sum = dim.indicators.reduce((acc, ind) => acc + ind.score, 0);
    return parseFloat((sum / dim.indicators.length).toFixed(2));
  };

  const getEvidenceIcon = (type: Evidence['type']) => {
    switch (type) {
      case 'google-drive': return <HardDrive className="w-3.5 h-3.5 text-emerald-500" />;
      case 'youtube': return <Youtube className="w-3.5 h-3.5 text-rose-500" />;
      case 'document': return <FileText className="w-3.5 h-3.5 text-blue-500" />;
      default: return <Link2 className="w-3.5 h-3.5 text-slate-500" />;
    }
  };

  // Score description mapping for PA
  const getScoreDescription = (score: number) => {
    switch (score) {
      case 4: return "ดีเยี่ยม (ริเริ่ม พัฒนา)";
      case 3: return "ดีมาก (ปรับประยุกต์)";
      case 2: return "ดี (แก้ไขปัญหา)";
      case 1: return "พอใช้ (ปฏิบัติและเรียนรู้)";
      default: return "รอการประเมิน";
    }
  };

  return (
    <section 
      id="indicators" 
      className={`py-24 px-4 sm:px-6 lg:px-8 transition-colors duration-300 ${
        isDarkMode ? 'bg-slate-950' : 'bg-slate-50'
      }`}
    >
      <div className="max-w-6xl mx-auto">
        
        {/* Section Title */}
        <div className="text-center mb-16">
          <h2 className="text-xs font-mono font-bold tracking-widest text-emerald-500 uppercase mb-2">
            PA PERFORMANCE INDICATORS
          </h2>
          <p className={`text-3xl sm:text-4xl font-black tracking-tight ${
            isDarkMode ? 'text-white' : 'text-slate-900'
          }`}>
            ผลการปฏิบัติงาน 3 ด้าน 15 ตัวชี้วัด วPA
          </p>
          <div className="w-12 h-1 bg-gradient-to-r from-emerald-500 to-teal-500 mx-auto mt-4 rounded-full" />
        </div>

        {/* Dashboard Dimension Scores Summary Card */}
        <div className={`grid grid-cols-1 md:grid-cols-3 gap-6 mb-12 p-6 rounded-3xl border transition-all ${
          isDarkMode 
            ? 'bg-slate-900/40 border-slate-850 shadow-lg' 
            : 'bg-white border-slate-200/80 shadow-sm'
        }`}>
          {dimensions.map((dim, idx) => {
            const avg = getDimensionAverage(dim);
            const percentage = (avg / 4) * 100;
            return (
              <div 
                key={dim.id} 
                className={`p-5 rounded-2xl border transition-all ${
                  isDarkMode 
                    ? 'bg-slate-950 border-slate-850 hover:border-slate-800' 
                    : 'bg-slate-50 border-slate-200/60 hover:shadow-md'
                }`}
              >
                <div className="flex items-center justify-between mb-4">
                  <span className={`text-[11px] font-bold font-mono tracking-wide px-2.5 py-1 rounded-lg ${
                    idx === 0 
                      ? 'bg-emerald-500/10 text-emerald-500 border border-emerald-500/20' 
                      : idx === 1 
                        ? 'bg-blue-500/10 text-blue-500 border border-blue-500/20'
                        : 'bg-amber-500/10 text-amber-500 border border-amber-500/20'
                  }`}>
                    ด้านที่ {idx + 1}
                  </span>
                  <BarChart3 className="w-4 h-4 text-slate-400 opacity-60" />
                </div>

                <h3 className={`text-sm font-bold truncate mb-3 ${isDarkMode ? 'text-slate-200' : 'text-slate-800'}`}>
                  {dim.title.split(' ').slice(2).join(' ')}
                </h3>

                <div className="flex items-baseline gap-2 mb-2">
                  <span className={`text-4xl font-black ${isDarkMode ? 'text-white' : 'text-slate-900'}`}>{avg}</span>
                  <span className={`text-xs font-bold ${isDarkMode ? 'text-slate-500' : 'text-slate-400'}`}>/ 4.00 คะแนนเฉลี่ย</span>
                </div>

                {/* Progress bar */}
                <div className="space-y-1">
                  <div className={`h-1.5 w-full rounded-full overflow-hidden ${
                    isDarkMode ? 'bg-slate-900' : 'bg-slate-200'
                  }`}>
                    <div 
                      className={`h-full rounded-full bg-gradient-to-r ${
                        idx === 0 
                          ? 'from-emerald-500 to-teal-500' 
                          : idx === 1 
                            ? 'from-blue-500 to-indigo-500' 
                            : 'from-amber-500 to-orange-500'
                      }`}
                      style={{ width: `${percentage}%` }}
                    />
                  </div>
                  <div className="flex justify-between text-[10px] font-mono font-bold text-slate-400 pt-0.5">
                    <span>ระดับความพร้อม</span>
                    <span>{percentage.toFixed(0)}%</span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Tab switch Navigation filters */}
        <div className={`flex flex-wrap p-1.5 rounded-2xl mb-10 max-w-2xl gap-1 border ${
          isDarkMode ? 'bg-slate-900/60 border-slate-850' : 'bg-slate-100 border-slate-200'
        }`}>
          <button
            onClick={() => setActiveTab('all')}
            className={`flex-1 min-w-[90px] text-center px-4 py-2.5 rounded-xl text-xs font-bold transition-all ${
              activeTab === 'all'
                ? isDarkMode 
                  ? 'bg-slate-950 text-emerald-400 border border-slate-800 shadow-sm' 
                  : 'bg-white text-emerald-600 shadow-sm'
                : 'text-slate-500 hover:text-slate-700'
            }`}
          >
            ตัวชี้วัดทั้งหมด
          </button>
          
          {dimensions.map((dim, idx) => (
            <button
              key={dim.id}
              onClick={() => setActiveTab(dim.id)}
              className={`flex-1 min-w-[90px] text-center px-4 py-2.5 rounded-xl text-xs font-bold transition-all ${
                activeTab === dim.id
                  ? isDarkMode 
                    ? 'bg-slate-950 text-emerald-400 border border-slate-800 shadow-sm' 
                    : 'bg-white text-emerald-600 shadow-sm'
                  : 'text-slate-500 hover:text-slate-700'
              }`}
            >
              ด้านที่ {idx + 1}
            </button>
          ))}
        </div>

        {/* Indicators List display */}
        <div className="grid grid-cols-1 gap-6">
          <AnimatePresence mode="wait">
            {dimensions
              .filter(dim => activeTab === 'all' || dim.id === activeTab)
              .map((dim, dimIdx) => (
                <motion.div
                  key={dim.id}
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -15 }}
                  transition={{ duration: 0.3, delay: dimIdx * 0.05 }}
                  className="space-y-4"
                >
                  {/* Category Title Header */}
                  <div className="flex items-center gap-2 pt-2 pb-1">
                    <Sparkles className="w-4 h-4 text-emerald-500" />
                    <h3 className={`text-base font-bold ${isDarkMode ? 'text-slate-300' : 'text-slate-700'}`}>
                      {dim.title}
                    </h3>
                  </div>

                  {/* Indicator Cards Grid */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    {dim.indicators.map((ind) => (
                      <div
                        key={ind.id}
                        className={`p-6 rounded-3xl border flex flex-col justify-between transition-all duration-350 relative overflow-hidden group ${
                          isDarkMode 
                            ? 'bg-slate-900/30 border-slate-850 hover:bg-slate-900/50 hover:border-slate-800 hover:shadow-lg hover:shadow-black/20' 
                            : 'bg-white border-slate-200 hover:shadow-md hover:border-slate-300'
                        }`}
                      >
                        {/* Circle pattern behind in dark mode */}
                        <div className="absolute -top-10 -right-10 w-32 h-32 bg-emerald-500/5 rounded-full blur-xl group-hover:bg-emerald-500/10 transition-colors pointer-events-none" />

                        <div>
                          {/* Card Header: Indicator ID & Score badges */}
                          <div className="flex items-start justify-between gap-3 mb-4">
                            <div className="flex items-center gap-2">
                              <span className="w-8 h-8 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-500 flex items-center justify-center text-xs font-black text-slate-950 shadow-md">
                                {ind.id}
                              </span>
                              <h4 className={`text-sm font-bold ${isDarkMode ? 'text-white' : 'text-slate-850'}`}>
                                {ind.name}
                              </h4>
                            </div>
                            
                            {/* Star Evaluation Indicators */}
                            <div className="flex flex-col items-end gap-1 flex-shrink-0">
                              <div className="flex gap-0.5">
                                {[1, 2, 3, 4].map((star) => (
                                  <Star 
                                    key={star} 
                                    className={`w-3.5 h-3.5 ${
                                      star <= ind.score 
                                        ? 'text-amber-500 fill-amber-500' 
                                        : isDarkMode ? 'text-slate-800' : 'text-slate-200'
                                    }`} 
                                  />
                                ))}
                              </div>
                              <span className="text-[9px] font-bold font-mono text-slate-400 uppercase">
                                {getScoreDescription(ind.score)}
                              </span>
                            </div>
                          </div>

                          {/* Description box */}
                          <p className={`text-xs sm:text-sm leading-relaxed mb-6 whitespace-pre-line ${
                            isDarkMode ? 'text-slate-300' : 'text-slate-600'
                          }`}>
                            {ind.description || "ยังไม่ได้ระบุข้อมูลกิจกรรมผลการปฏิบัติงาน"}
                          </p>
                        </div>

                        {/* Evidence Chips footer */}
                        <div>
                          <div className={`text-[10px] font-bold font-mono uppercase tracking-wider mb-2.5 ${
                            isDarkMode ? 'text-slate-500' : 'text-slate-400'
                          }`}>
                            เอกสาร / หลักฐานอ้างอิง ({ind.evidence.length})
                          </div>

                          <div className="flex flex-wrap gap-2">
                            {ind.evidence.length === 0 ? (
                              <span className={`text-xs font-mono italic ${isDarkMode ? 'text-slate-600' : 'text-slate-400'}`}>
                                ไม่มีหลักฐานแนบ
                              </span>
                            ) : (
                              ind.evidence.map((ev, evIdx) => (
                                <a
                                  key={evIdx}
                                  href={ev.url}
                                  target="_blank"
                                  referrerPolicy="no-referrer"
                                  rel="noopener noreferrer"
                                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs border font-medium transition-all ${
                                    isDarkMode 
                                      ? 'bg-slate-950 border-slate-850 text-slate-300 hover:border-emerald-500/40 hover:text-emerald-400' 
                                      : 'bg-slate-50 border-slate-200 text-slate-600 hover:border-emerald-500/30 hover:text-emerald-600 hover:bg-emerald-50/20'
                                  }`}
                                  title={`เปิดลิงก์หลักฐาน: ${ev.name}`}
                                >
                                  {getEvidenceIcon(ev.type)}
                                  <span className="max-w-[150px] truncate">{ev.name}</span>
                                  <ArrowUpRight className="w-3 h-3 opacity-40 flex-shrink-0" />
                                </a>
                              ))
                            )}
                          </div>
                        </div>

                      </div>
                    ))}
                  </div>
                </motion.div>
              ))}
          </AnimatePresence>
        </div>

      </div>
    </section>
  );
}
