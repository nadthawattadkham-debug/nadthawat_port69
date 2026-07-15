import React from 'react';
import { motion } from 'motion/react';
import { GraduationCap, Calendar, Award, Landmark } from 'lucide-react';
import { EducationItem } from '../types';

interface EducationProps {
  education: EducationItem[];
  isDarkMode: boolean;
}

export default function Education({ education = [], isDarkMode }: EducationProps) {
  if (education.length === 0) return null;

  return (
    <section 
      id="education" 
      className={`py-20 px-4 sm:px-6 lg:px-8 transition-colors duration-300 ${
        isDarkMode ? 'bg-slate-950 text-slate-100' : 'bg-slate-50 text-slate-800'
      }`}
    >
      <div className="max-w-4xl mx-auto">
        
        {/* Section Header */}
        <div className="text-center mb-16">
          <h2 className="text-xs font-mono font-bold tracking-widest text-emerald-500 uppercase mb-2">
            EDUCATIONAL HISTORY
          </h2>
          <p className={`text-3xl sm:text-4xl font-black tracking-tight ${
            isDarkMode ? 'text-white' : 'text-slate-900'
          }`}>
            ประวัติการศึกษา
          </p>
          <div className="w-12 h-1 bg-gradient-to-r from-emerald-500 to-teal-500 mx-auto mt-4 rounded-full" />
        </div>

        {/* Timeline Layout */}
        <div className="relative border-l-2 border-slate-250/20 dark:border-slate-800/80 ml-4 md:ml-8 space-y-12 py-2">
          {education.map((item, index) => (
            <motion.div 
              key={item.id || index}
              initial={{ opacity: 0, x: -20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, margin: "-100px" }}
              transition={{ duration: 0.4, delay: index * 0.15 }}
              className="relative pl-8 md:pl-12 group"
            >
              {/* Icon Marker on line */}
              <div className="absolute -left-4 md:-left-5 top-1.5 w-8 h-8 rounded-full bg-slate-900 border-2 border-emerald-500 flex items-center justify-center text-emerald-400 group-hover:scale-110 transition-transform shadow shadow-emerald-500/20 z-10">
                <GraduationCap className="w-4 h-4" />
              </div>

              {/* Education Card Content */}
              <div className={`p-6 rounded-2xl border transition-all ${
                isDarkMode 
                  ? 'bg-slate-900/60 border-slate-850 hover:border-slate-750 hover:bg-slate-900 shadow-xl' 
                  : 'bg-white border-slate-200/80 hover:border-emerald-500/25 hover:shadow-md shadow-sm'
              }`}>
                {/* Year Badge */}
                <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
                  <span className="px-3 py-1 text-[11px] font-mono font-extrabold rounded-full bg-emerald-500/10 text-emerald-500 border border-emerald-500/20 flex items-center gap-1.5">
                    <Calendar className="w-3 h-3" />
                    ปีสำเร็จการศึกษา พ.ศ. {item.year}
                  </span>
                  
                  <span className={`text-[10px] font-mono uppercase tracking-wider font-bold ${
                    isDarkMode ? 'text-slate-500' : 'text-slate-400'
                  }`}>
                    Graduated
                  </span>
                </div>

                {/* Degree & Major Title */}
                <h3 className={`text-lg font-black leading-snug mb-1.5 ${
                  isDarkMode ? 'text-white' : 'text-slate-900'
                }`}>
                  {item.degree}
                </h3>
                
                <p className="text-sm font-semibold text-emerald-500 flex items-center gap-1.5 mb-4">
                  <Award className="w-4 h-4 text-emerald-400" />
                  สาขาวิชา: {item.major}
                </p>

                {/* Institution name with icon */}
                <div className="flex items-center gap-2 pt-3 border-t border-slate-200/10 text-xs text-slate-450">
                  <Landmark className={`w-4 h-4 ${isDarkMode ? 'text-slate-500' : 'text-slate-400'}`} />
                  <span className={`font-semibold ${isDarkMode ? 'text-slate-400' : 'text-slate-600'}`}>
                    {item.institution}
                  </span>
                </div>
              </div>
            </motion.div>
          ))}
        </div>

      </div>
    </section>
  );
}
