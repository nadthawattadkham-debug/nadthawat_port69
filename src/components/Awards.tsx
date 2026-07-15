import React from 'react';
import { motion } from 'motion/react';
import { Award, ShieldCheck, Trophy, Landmark, Calendar, Image as ImageIcon } from 'lucide-react';
import { AwardItem } from '../types';

interface AwardsProps {
  awards: AwardItem[];
  isDarkMode: boolean;
}

export default function Awards({ awards = [], isDarkMode }: AwardsProps) {
  if (awards.length === 0) return null;

  return (
    <section 
      id="awards" 
      className={`py-24 px-4 sm:px-6 lg:px-8 transition-colors duration-300 ${
        isDarkMode ? 'bg-slate-900 border-y border-slate-850' : 'bg-white border-y border-slate-100'
      }`}
    >
      <div className="max-w-6xl mx-auto">
        
        {/* Section Header */}
        <div className="text-center mb-16">
          <h2 className="text-xs font-mono font-bold tracking-widest text-emerald-500 uppercase mb-2">
            PROUD AWARDS & CERTIFICATES
          </h2>
          <p className={`text-3xl sm:text-4xl font-black tracking-tight ${
            isDarkMode ? 'text-white' : 'text-slate-900'
          }`}>
            รางวัลที่ภาคภูมิใจ
          </p>
          <div className="w-12 h-1 bg-gradient-to-r from-emerald-500 to-teal-500 mx-auto mt-4 rounded-full" />
        </div>

        {/* Awards Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {awards.map((award, index) => (
            <motion.div
              key={award.id || index}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-100px" }}
              transition={{ duration: 0.45, delay: index * 0.1 }}
              className={`p-6 sm:p-8 rounded-3xl border flex flex-col justify-between h-full group transition-all duration-300 ${
                isDarkMode 
                  ? 'bg-slate-950 border-slate-850 hover:border-emerald-500/30 hover:bg-slate-950/80 shadow-xl' 
                  : 'bg-slate-50 border-slate-200/80 hover:border-emerald-500/25 hover:bg-white hover:shadow-md shadow-sm'
              }`}
            >
              <div className="space-y-4">
                {/* Badge Row */}
                <div className="flex items-center justify-between gap-3">
                  <div className="p-2.5 rounded-2xl bg-amber-500/10 text-amber-500 border border-amber-500/20 group-hover:scale-105 transition-transform">
                    <Trophy className="w-5 h-5 text-amber-500" />
                  </div>
                  
                  <span className="px-3 py-1 text-[11px] font-mono font-extrabold rounded-full bg-slate-900/10 dark:bg-slate-900 text-emerald-500 border border-emerald-500/25">
                    พ.ศ. {award.year}
                  </span>
                </div>

                {/* Title */}
                <h3 className={`text-lg font-black leading-snug group-hover:text-emerald-400 transition-colors ${
                  isDarkMode ? 'text-white' : 'text-slate-900'
                }`}>
                  {award.title}
                </h3>

                {/* Issuer with landmark icon */}
                <div className="flex items-center gap-2 text-xs font-semibold text-teal-500 bg-teal-500/5 px-2.5 py-1.5 rounded-xl border border-teal-500/10 w-fit">
                  <Landmark className="w-3.5 h-3.5 text-teal-400" />
                  หน่วยงานผู้มอบ: {award.issuer}
                </div>

                {/* Description */}
                <p className={`text-xs sm:text-sm leading-relaxed ${
                  isDarkMode ? 'text-slate-350' : 'text-slate-600'
                }`}>
                  {award.description}
                </p>
              </div>

              {/* Award Image Certificate Thumbnail if URL is present */}
              {award.imageUrl && award.imageUrl.trim() !== "" && (
                <div className="mt-6 rounded-xl overflow-hidden border border-slate-250/10 aspect-[4/3] relative group-inner bg-slate-900">
                  <img 
                    src={award.imageUrl} 
                    alt={award.title}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover group-hover:scale-102 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-slate-950/20" />
                </div>
              )}
            </motion.div>
          ))}
        </div>

      </div>
    </section>
  );
}
