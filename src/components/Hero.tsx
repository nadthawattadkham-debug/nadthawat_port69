import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { Mail, Phone, FileDown, ArrowDown, GraduationCap, School, BookOpen } from 'lucide-react';
import { TeacherProfile } from '../types';
import RobotInnovation from './RobotInnovation';

interface HeroProps {
  profile: TeacherProfile;
  isDarkMode: boolean;
}

export default function Hero({ profile, isDarkMode }: HeroProps) {
  const titles = [
    "ระบบประเมินข้อตกลงในการพัฒนางาน (วPA)",
    "พอร์ตโฟลิโอเก็บข้อมูลและตัวชี้วัดของครู",
    "สรุปผลการปฏิบัติงาน 3 ด้าน 15 ตัวชี้วัด",
    "ประเด็นท้าทายเพื่อยกระดับผู้เรียน"
  ];

  const [titleIndex, setTitleIndex] = useState(0);
  const [currentText, setCurrentText] = useState('');
  const [isDeleting, setIsDeleting] = useState(false);
  const [typingSpeed, setTypingSpeed] = useState(100);

  useEffect(() => {
    const handleType = () => {
      const fullTitle = titles[titleIndex];
      
      if (!isDeleting) {
        setCurrentText(fullTitle.substring(0, currentText.length + 1));
        setTypingSpeed(80);

        if (currentText === fullTitle) {
          setTypingSpeed(2000); // Hold at full text
          setIsDeleting(true);
        }
      } else {
        setCurrentText(fullTitle.substring(0, currentText.length - 1));
        setTypingSpeed(40);

        if (currentText === '') {
          setIsDeleting(false);
          setTitleIndex((prev) => (prev + 1) % titles.length);
        }
      }
    };

    const timer = setTimeout(handleType, typingSpeed);
    return () => clearTimeout(timer);
  }, [currentText, isDeleting, titleIndex, typingSpeed]);

  const scrollToSection = (id: string) => {
    const element = document.getElementById(id);
    if (element) {
      const offset = 80;
      const bodyRect = document.body.getBoundingClientRect().top;
      const elementRect = element.getBoundingClientRect().top;
      const elementPosition = elementRect - bodyRect;
      const offsetPosition = elementPosition - offset;

      window.scrollTo({
        top: offsetPosition,
        behavior: 'smooth'
      });
    }
  };

  return (
    <section
      id="home"
      className={`relative min-h-screen flex items-center justify-center overflow-hidden py-24 px-4 sm:px-6 lg:px-8 transition-colors duration-300 ${
        isDarkMode ? 'bg-slate-950' : 'bg-slate-50'
      }`}
    >
      {/* Background blobs for premium appearance */}
      <div className="absolute inset-0 z-0">
        <div className={`absolute top-1/4 left-1/4 w-96 h-96 rounded-full blur-3xl animate-pulse transition-colors ${
          isDarkMode ? 'bg-emerald-500/10' : 'bg-emerald-500/5'
        }`} />
        <div className={`absolute bottom-1/3 right-1/4 w-[30rem] h-[30rem] rounded-full blur-3xl transition-colors ${
          isDarkMode ? 'bg-teal-500/10' : 'bg-teal-500/5'
        }`} />
        
        {/* Subtle dot pattern */}
        <div className={`absolute inset-0 pointer-events-none [background-size:24px_24px] ${
          isDarkMode 
            ? 'bg-[radial-gradient(#ffffff04_1px,transparent_1px)]' 
            : 'bg-[radial-gradient(#00000004_1px,transparent_1px)]'
        }`} />
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-4 w-full">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          
          {/* Left Column: Text Content and Actions */}
          <div className="lg:col-span-7 text-center lg:text-left flex flex-col items-center lg:items-start">
            
            {/* Top Tag */}
            <motion.div
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              className={`inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full border text-xs font-bold tracking-wider mb-6 font-mono ${
                isDarkMode 
                  ? 'border-emerald-500/30 bg-emerald-500/5 text-emerald-400' 
                  : 'border-emerald-500/20 bg-emerald-50 text-emerald-600'
              }`}
            >
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              ระบบบันทึกข้อตกลงในการพัฒนางาน (วPA)
            </motion.div>

            {/* Hero Title */}
            <motion.h1
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.1 }}
              className={`text-3xl sm:text-5xl lg:text-6xl font-black tracking-tight mb-4 ${
                isDarkMode ? 'text-white' : 'text-slate-900'
              }`}
            >
              ยินดีต้อนรับสู่พอร์ตโฟลิโอ{" "}
              <span className="block mt-2 bg-gradient-to-r from-emerald-500 via-teal-500 to-emerald-600 bg-clip-text text-transparent">
                {profile.name}
              </span>
            </motion.h1>

            {/* Dynamic Text Typing */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className={`h-12 text-base sm:text-xl font-bold font-mono mb-8 flex items-center justify-center lg:justify-start gap-1 ${
                isDarkMode ? 'text-slate-300' : 'text-slate-600'
              }`}
            >
              <span>{currentText}</span>
              <span className="w-1 h-5 sm:h-6 bg-emerald-500 animate-ping" />
            </motion.div>

            {/* School / Meta info */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.3 }}
              className="grid grid-cols-1 sm:grid-cols-3 gap-4 w-full mb-10"
            >
              <div className={`p-4 rounded-2xl border flex flex-col items-center justify-center gap-1.5 transition-all ${
                isDarkMode 
                  ? 'bg-slate-900/40 border-slate-800/80 hover:border-slate-700/60' 
                  : 'bg-white border-slate-200 shadow-sm hover:shadow-md'
              }`}>
                <GraduationCap className="w-5 h-5 text-emerald-500" />
                <span className={`text-[11px] font-mono font-bold ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>ตำแหน่ง / วิทยฐานะ</span>
                <span className={`text-xs font-bold text-center ${isDarkMode ? 'text-white' : 'text-slate-850'}`}>{profile.position}</span>
              </div>

              <div className={`p-4 rounded-2xl border flex flex-col items-center justify-center gap-1.5 transition-all ${
                isDarkMode 
                  ? 'bg-slate-900/40 border-slate-800/80 hover:border-slate-700/60' 
                  : 'bg-white border-slate-200 shadow-sm hover:shadow-md'
              }`}>
                <School className="w-5 h-5 text-teal-500" />
                <span className={`text-[11px] font-mono font-bold ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>สถานศึกษา</span>
                <span className={`text-xs font-bold text-center ${isDarkMode ? 'text-white' : 'text-slate-850'}`}>{profile.school}</span>
              </div>

              <div className={`p-4 rounded-2xl border flex flex-col items-center justify-center gap-1.5 transition-all ${
                isDarkMode 
                  ? 'bg-slate-900/40 border-slate-800/80 hover:border-slate-700/60' 
                  : 'bg-white border-slate-200 shadow-sm hover:shadow-md'
              }`}>
                <BookOpen className="w-5 h-5 text-emerald-500" />
                <span className={`text-[11px] font-mono font-bold ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>กลุ่มสาระการเรียนรู้</span>
                <span className={`text-xs font-bold text-center ${isDarkMode ? 'text-white' : 'text-slate-850'}`}>{profile.department}</span>
              </div>
            </motion.div>

            {/* Call to Actions */}
            <motion.div
              initial={{ opacity: 0, y: 25 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.4 }}
              className="flex flex-col sm:flex-row gap-4 w-full sm:w-auto"
            >
              <button
                onClick={() => scrollToSection('indicators')}
                className="px-8 py-3.5 bg-gradient-to-r from-emerald-500 to-teal-600 hover:opacity-95 text-slate-950 font-extrabold rounded-2xl shadow-lg active:scale-95 transition-all duration-150 cursor-pointer text-sm"
              >
                ดูผลการประเมิน 15 ตัวชี้วัด
              </button>
            </motion.div>

          </div>

          {/* Right Column: Robot and Innovation interactive graphics */}
          <div className="lg:col-span-5 w-full flex justify-center">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.8, delay: 0.3 }}
              className="w-full"
            >
              <RobotInnovation />
            </motion.div>
          </div>

        </div>
      </div>

      {/* Down indicator */}
      <div className="absolute bottom-8 left-1/2 -translate-x-1/2 z-10 flex flex-col items-center gap-1">
        <span className={`text-[10px] font-mono tracking-widest uppercase ${isDarkMode ? 'text-slate-500' : 'text-slate-400'}`}>
          เลื่อนลงเพื่อดูข้อมูล
        </span>
        <motion.button
          onClick={() => scrollToSection('profile')}
          animate={{ y: [0, 6, 0] }}
          transition={{ repeat: Infinity, duration: 1.5, ease: "easeInOut" }}
          className={`p-1.5 border rounded-full transition-colors ${
            isDarkMode 
              ? 'border-slate-800 bg-slate-900/40 text-slate-400 hover:text-emerald-400' 
              : 'border-slate-200 bg-white text-slate-500 hover:text-emerald-500 shadow-sm'
          }`}
        >
          <ArrowDown className="w-4 h-4" />
        </motion.button>
      </div>
    </section>
  );
}
