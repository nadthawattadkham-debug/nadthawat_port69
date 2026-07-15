import React from 'react';
import { motion } from 'motion/react';
import { FileText, FolderOpen, Youtube, FileCheck, ExternalLink, Bookmark } from 'lucide-react';
import { CustomSection, Evidence } from '../types';

interface CustomSectionsProps {
  customSections: CustomSection[];
  isDarkMode: boolean;
}

export default function CustomSections({ customSections = [], isDarkMode }: CustomSectionsProps) {
  if (customSections.length === 0) return null;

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
    <>
      {customSections.map((section, index) => (
        <section
          key={section.id || index}
          id={section.id}
          className={`py-24 px-4 sm:px-6 lg:px-8 border-b transition-colors duration-300 ${
            isDarkMode 
              ? 'bg-slate-900/40 border-slate-950/80' 
              : 'bg-white border-slate-150'
          }`}
        >
          <div className="max-w-4xl mx-auto">
            
            {/* Section Header */}
            <div className="text-center mb-16">
              <h2 className="text-xs font-mono font-bold tracking-widest text-emerald-500 uppercase mb-2">
                ADDITIONAL INFORMATION SECTION
              </h2>
              <p className={`text-2xl sm:text-3xl font-black tracking-tight ${
                isDarkMode ? 'text-white' : 'text-slate-900'
              }`}>
                {section.title}
              </p>
              <div className="w-12 h-1 bg-gradient-to-r from-emerald-500 to-teal-500 mx-auto mt-4 rounded-full" />
            </div>

            {/* Content Body Grid */}
            <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
              
              {/* Text Description Box */}
              <div className={section.evidence && section.evidence.length > 0 ? "md:col-span-7" : "md:col-span-12"}>
                <motion.div
                  initial={{ opacity: 0, y: 15 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  className={`p-6 sm:p-8 rounded-3xl border ${
                    isDarkMode 
                      ? 'bg-slate-950 border-slate-850 shadow-xl' 
                      : 'bg-slate-50 border-slate-200/80 shadow-sm'
                  }`}
                >
                  <p className={`text-sm sm:text-base leading-relaxed whitespace-pre-line ${
                    isDarkMode ? 'text-slate-300' : 'text-slate-650'
                  }`}>
                    {section.content}
                  </p>
                </motion.div>
              </div>

              {/* Related Evidence Box */}
              {section.evidence && section.evidence.length > 0 && (
                <div className="md:col-span-5 space-y-4">
                  <h4 className={`text-xs font-black uppercase tracking-wider font-mono ${
                    isDarkMode ? 'text-slate-400' : 'text-slate-500'
                  }`}>
                    เอกสารแนบประกอบหัวข้อ ({section.evidence.length})
                  </h4>

                  <div className="space-y-3">
                    {section.evidence.map((ev, idx) => (
                      <a
                        key={idx}
                        href={ev.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={`flex items-center justify-between p-4 rounded-2xl border transition-all duration-200 hover:-translate-x-1 group ${
                          isDarkMode 
                            ? 'border-slate-850 bg-slate-950 hover:border-emerald-500/30 text-slate-300 hover:text-emerald-400 shadow-lg' 
                            : 'border-slate-200 bg-slate-50 hover:border-emerald-500/25 hover:bg-white hover:shadow-sm text-slate-650 hover:text-emerald-600'
                        }`}
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <div className={`p-2 rounded-xl ${isDarkMode ? 'bg-slate-900' : 'bg-white'}`}>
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
                </div>
              )}

            </div>

          </div>
        </section>
      ))}
    </>
  );
}
