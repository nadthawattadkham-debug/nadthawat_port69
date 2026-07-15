import React from 'react';
import { motion } from 'motion/react';
import { FileText, ExternalLink, GraduationCap, CheckCircle2, Award, FolderOpen, Youtube, FileCheck } from 'lucide-react';
import { Evidence } from '../types';

interface LearnerResultsProps {
  learnerResults?: {
    description: string;
    evidence: Evidence[];
  };
  isDarkMode: boolean;
}

export default function LearnerResults({ learnerResults, isDarkMode }: LearnerResultsProps) {
  if (!learnerResults || !learnerResults.description) return null;

  const getEvidenceIcon = (type: string) => {
    switch (type) {
      case 'google-drive':
        return <FolderOpen className="w-5 h-5 text-emerald-400" />;
      case 'youtube':
        return <Youtube className="w-5 h-5 text-rose-500" />;
      case 'document':
        return <FileCheck className="w-5 h-5 text-teal-400" />;
      case 'image':
        return <FileCheck className="w-5 h-5 text-amber-400" />;
      default:
        return <FileText className="w-5 h-5 text-blue-400" />;
    }
  };

  return (
    <section 
      id="learnerResults" 
      className={`py-24 px-4 sm:px-6 lg:px-8 transition-colors duration-300 ${
        isDarkMode ? 'bg-slate-950 border-b border-slate-900' : 'bg-slate-50 border-b border-slate-200'
      }`}
    >
      <div className="max-w-5xl mx-auto">
        
        {/* Section Header */}
        <div className="text-center mb-16">
          <h2 className="text-xs font-mono font-bold tracking-widest text-emerald-500 uppercase mb-2">
            SECTION 2.2: LEARNER LEARNING OUTCOMES
          </h2>
          <p className={`text-3xl sm:text-4xl font-black tracking-tight ${
            isDarkMode ? 'text-white' : 'text-slate-900'
          }`}>
            ส่วนที่ 2.2: ผลลัพธ์ที่เกิดกับผู้เรียน
          </p>
          <div className="w-12 h-1 bg-gradient-to-r from-emerald-500 to-teal-500 mx-auto mt-4 rounded-full" />
        </div>

        {/* Content Container */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          
          {/* Summary Card */}
          <div className="lg:col-span-7 flex">
            <motion.div
              initial={{ opacity: 0, x: -30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.4 }}
              className={`w-full p-6 sm:p-8 rounded-3xl border flex flex-col justify-between ${
                isDarkMode 
                  ? 'bg-slate-900/50 border-slate-850 shadow-xl' 
                  : 'bg-white border-slate-200 shadow-sm'
              }`}
            >
              <div className="space-y-4">
                <div className="flex items-center gap-2.5">
                  <div className="p-2 rounded-xl bg-emerald-500/10 text-emerald-500 border border-emerald-500/20">
                    <GraduationCap className="w-5 h-5" />
                  </div>
                  <h3 className={`text-lg font-black ${isDarkMode ? 'text-white' : 'text-slate-900'}`}>
                    สรุปผลลัพธ์การพัฒนายานเรียนรู้ของนักเรียน
                  </h3>
                </div>

                <div className={`p-4 rounded-2xl ${isDarkMode ? 'bg-slate-950/45' : 'bg-slate-50'} border border-slate-250/10`}>
                  <p className={`text-xs sm:text-sm leading-relaxed whitespace-pre-line ${
                    isDarkMode ? 'text-slate-300' : 'text-slate-650'
                  }`}>
                    {learnerResults.description}
                  </p>
                </div>
              </div>

              {/* Bottom quality checklist badge */}
              <div className="mt-6 pt-5 border-t border-slate-200/10 flex items-center gap-2 text-[11px] font-bold font-mono text-emerald-500">
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                <span>ยืนยันโดยรายงานสถิติผลสัมฤทธิ์ปลายภาคเรียนเรียบร้อย</span>
              </div>
            </motion.div>
          </div>

          {/* Evidence Card Grid Column */}
          <div className="lg:col-span-5 flex flex-col justify-center">
            <motion.div
              initial={{ opacity: 0, x: 30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.4 }}
              className="space-y-4 w-full"
            >
              <h4 className={`text-xs font-black uppercase tracking-wider font-mono ${
                isDarkMode ? 'text-slate-400' : 'text-slate-500'
              }`}>
                เอกสาร / หลักฐานสะสมผลงานผู้เรียน ({learnerResults.evidence.length})
              </h4>

              {learnerResults.evidence.length === 0 ? (
                <div className={`p-6 rounded-2xl text-center border text-xs text-slate-500 ${
                  isDarkMode ? 'bg-slate-900/30 border-slate-850' : 'bg-slate-100 border-slate-200'
                }`}>
                  ไม่มีเอกสารหลักฐานอ้างอิงเพิ่มเติม
                </div>
              ) : (
                <div className="space-y-3">
                  {learnerResults.evidence.map((ev, idx) => (
                    <a
                      key={idx}
                      href={ev.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={`flex items-center justify-between p-4 rounded-2xl border transition-all duration-200 hover:-translate-x-1 group ${
                        isDarkMode 
                          ? 'border-slate-850 bg-slate-900/30 hover:border-emerald-500/30 hover:bg-slate-900 text-slate-300 hover:text-emerald-400' 
                          : 'border-slate-200 bg-white hover:border-emerald-500/25 hover:shadow-sm text-slate-650 hover:text-emerald-600 shadow-xs'
                      }`}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div className={`p-2 rounded-xl ${isDarkMode ? 'bg-slate-950' : 'bg-slate-50'}`}>
                          {getEvidenceIcon(ev.type)}
                        </div>
                        <div className="min-w-0">
                          <p className={`text-xs font-bold truncate ${isDarkMode ? 'text-white' : 'text-slate-900'} group-hover:text-emerald-500`}>
                            {ev.name}
                          </p>
                          <p className="text-[10px] text-slate-500 font-mono capitalize">
                            {ev.type === 'google-drive' ? 'Google Drive Link' : ev.type}
                          </p>
                        </div>
                      </div>

                      <ExternalLink className="w-3.5 h-3.5 opacity-60 flex-shrink-0 ml-2 group-hover:scale-105" />
                    </a>
                  ))}
                </div>
              )}
            </motion.div>
          </div>

        </div>

      </div>
    </section>
  );
}
