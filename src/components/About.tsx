import React from 'react';
import { motion } from 'motion/react';
import { BookOpen, Users, Award, Mail, Phone, ExternalLink } from 'lucide-react';
import { TeacherProfile } from '../types';

interface AboutProps {
  profile: TeacherProfile;
  isDarkMode: boolean;
}

export default function About({ profile, isDarkMode }: AboutProps) {
  const statCards = [
    {
      label: "ชั่วโมงการสอน/สัปดาห์",
      value: profile.stats.teachingHours,
      unit: "ชั่วโมง",
      color: "from-emerald-500 to-teal-500",
      icon: <BookOpen className="w-5 h-5 text-emerald-500" />
    },
    {
      label: "ชั่วโมงกิจกรรม PLC",
      value: profile.stats.plcHours,
      unit: "ชั่วโมง",
      color: "from-blue-500 to-indigo-500",
      icon: <Users className="w-5 h-5 text-blue-500" />
    },
    {
      label: "ชั่วโมงการพัฒนาตนเอง",
      value: profile.stats.trainingHours,
      unit: "ชั่วโมง",
      color: "from-amber-500 to-orange-500",
      icon: <Award className="w-5 h-5 text-amber-500" />
    }
  ];

  return (
    <section 
      id="profile" 
      className={`py-24 px-4 sm:px-6 lg:px-8 transition-colors duration-300 ${
        isDarkMode ? 'bg-slate-900 border-y border-slate-850' : 'bg-white border-y border-slate-100'
      }`}
    >
      <div className="max-w-6xl mx-auto">
        
        {/* Section Header */}
        <div className="text-center mb-16">
          <h2 className="text-xs font-mono font-bold tracking-widest text-emerald-500 uppercase mb-2">
            GENERAL PROFILE
          </h2>
          <p className={`text-3xl sm:text-4xl font-black tracking-tight ${
            isDarkMode ? 'text-white' : 'text-slate-900'
          }`}>
            ข้อมูลทั่วไปและสถิติภารกิจ
          </p>
          <div className="w-12 h-1 bg-gradient-to-r from-emerald-500 to-teal-500 mx-auto mt-4 rounded-full" />
        </div>

        {/* Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
          
          {/* Left Column: Image Card */}
          <div className="lg:col-span-5 flex">
            <div className={`w-full rounded-3xl p-6 flex flex-col justify-between transition-all ${
              isDarkMode 
                ? 'bg-slate-950 border border-slate-850 shadow-xl' 
                : 'bg-slate-50 border border-slate-200/80 shadow-sm'
            }`}>
              <div>
                {/* Image Wrap */}
                <div className="relative aspect-[4/5] w-full rounded-2xl overflow-hidden mb-6 border border-slate-200/20 group">
                  <img
                    src={profile.profileImage || "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&q=80&w=600"}
                    alt={profile.name}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover group-hover:scale-103 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950/70 via-transparent to-transparent opacity-80" />
                </div>

                <div className="text-center sm:text-left space-y-1">
                  <h3 className={`text-2xl font-black ${isDarkMode ? 'text-white' : 'text-slate-900'}`}>
                    {profile.name}
                  </h3>
                  <p className="text-sm text-emerald-500 font-bold font-mono uppercase tracking-wide">
                    {profile.position}
                  </p>
                  <p className={`text-xs ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>
                    {profile.school}
                  </p>
                </div>
              </div>

              {/* Social Contacts list */}
              <div className={`mt-6 pt-6 border-t ${isDarkMode ? 'border-slate-850' : 'border-slate-200'} space-y-3`}>
                <h4 className={`text-xs font-bold uppercase tracking-wider font-mono ${
                  isDarkMode ? 'text-slate-400' : 'text-slate-500'
                }`}>
                  ช่องทางติดต่อผู้สอน
                </h4>
                
                <div className="grid grid-cols-1 gap-2 text-xs">
                  {profile.socials.email && (
                    <a 
                      href={`mailto:${profile.socials.email}`}
                      className={`flex items-center gap-2.5 p-2 rounded-lg border transition-all ${
                        isDarkMode 
                          ? 'border-slate-850 bg-slate-900/40 text-slate-300 hover:border-emerald-500/30 hover:text-emerald-400' 
                          : 'border-slate-200 bg-white text-slate-650 hover:border-emerald-500/30 hover:text-emerald-600'
                      }`}
                    >
                      <Mail className="w-4 h-4 text-emerald-500 flex-shrink-0" />
                      <span className="truncate">{profile.socials.email}</span>
                    </a>
                  )}

                  {profile.socials.phone && (
                    <div 
                      className={`flex items-center gap-2.5 p-2 rounded-lg border ${
                        isDarkMode 
                          ? 'border-slate-850 bg-slate-900/40 text-slate-300' 
                          : 'border-slate-200 bg-white text-slate-650'
                      }`}
                    >
                      <Phone className="w-4 h-4 text-teal-500 flex-shrink-0" />
                      <span>{profile.socials.phone}</span>
                    </div>
                  )}

                  {profile.socials.website && (
                    <a 
                      href={profile.socials.website}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={`flex items-center justify-between p-2 rounded-lg border transition-all ${
                        isDarkMode 
                          ? 'border-slate-850 bg-slate-900/40 text-slate-300 hover:border-emerald-500/30 hover:text-emerald-400' 
                          : 'border-slate-200 bg-white text-slate-650 hover:border-emerald-500/30 hover:text-emerald-600'
                      }`}
                    >
                      <span className="flex items-center gap-2.5">
                        <ExternalLink className="w-4 h-4 text-indigo-500 flex-shrink-0" />
                        <span className="truncate">เว็บไซต์ชั้นเรียน / แหล่งเรียนรู้</span>
                      </span>
                      <ExternalLink className="w-3.5 h-3.5 opacity-60" />
                    </a>
                  )}
                </div>
              </div>

            </div>
          </div>

          {/* Right Column: Bio text & stats counter metrics */}
          <div className="lg:col-span-7 flex flex-col justify-between gap-6">
            
            {/* Biography container */}
            <div className={`p-6 sm:p-8 rounded-3xl border flex-1 flex flex-col justify-center ${
              isDarkMode 
                ? 'bg-slate-950 border-slate-850 shadow-xl' 
                : 'bg-slate-50 border-slate-200/85 shadow-sm'
            }`}>
              <h3 className={`text-xl font-bold mb-4 flex items-center gap-2 ${
                isDarkMode ? 'text-white' : 'text-slate-900'
              }`}>
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
                ประวัติความเป็นมาและผลสัมฤทธิ์เด่น
              </h3>
              <p className={`text-sm sm:text-base leading-relaxed whitespace-pre-line ${
                isDarkMode ? 'text-slate-300' : 'text-slate-650'
              }`}>
                {profile.bio || "ยังไม่ได้บันทึกประวัติการทำงาน หรือรายละเอียดภารกิจเสริม"}
              </p>
            </div>

            {/* Stats Cards Section */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {statCards.map((card, idx) => (
                <div 
                  key={idx}
                  className={`p-5 rounded-2xl border transition-all hover:-translate-y-1 duration-200 ${
                    isDarkMode 
                      ? 'bg-slate-950 border-slate-850 hover:border-slate-700/60 shadow-xl' 
                      : 'bg-white border-slate-200 shadow-sm hover:shadow-md'
                  }`}
                >
                  <div className="flex items-center justify-between mb-3">
                    <span className={`p-2 rounded-lg ${isDarkMode ? 'bg-slate-900' : 'bg-slate-50'}`}>
                      {card.icon}
                    </span>
                    <span className="text-[10px] font-bold font-mono uppercase text-emerald-500">
                      ปีการศึกษา {profile.academicYear}
                    </span>
                  </div>

                  <div className="space-y-1">
                    <h4 className={`text-xs font-bold leading-tight ${isDarkMode ? 'text-slate-400' : 'text-slate-600'}`}>
                      {card.label}
                    </h4>
                    <div className="flex items-baseline gap-1.5 pt-1">
                      <span className={`text-3xl font-black bg-gradient-to-r ${card.color} bg-clip-text text-transparent`}>
                        {card.value}
                      </span>
                      <span className={`text-xs font-bold ${isDarkMode ? 'text-slate-500' : 'text-slate-400'}`}>
                        {card.unit}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>

          </div>
        </div>

      </div>
    </section>
  );
}
