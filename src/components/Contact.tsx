import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Mail, Phone, MapPin, Send, CheckCircle, GraduationCap } from 'lucide-react';
import { TeacherProfile } from '../types';

interface ContactProps {
  profile: TeacherProfile;
  isDarkMode: boolean;
}

export default function Contact({ profile, isDarkMode }: ContactProps) {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    subject: '',
    message: ''
  });
  const [status, setStatus] = useState<'idle' | 'sending' | 'success'>('idle');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.email || !formData.message) return;

    setStatus('sending');
    
    setTimeout(() => {
      setStatus('success');
      setFormData({ name: '', email: '', subject: '', message: '' });
      
      setTimeout(() => {
        setStatus('idle');
      }, 5000);
    }, 1500);
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  return (
    <section 
      id="contact" 
      className={`py-24 px-4 sm:px-6 lg:px-8 transition-colors duration-300 ${
        isDarkMode ? 'bg-slate-950' : 'bg-slate-50'
      }`}
    >
      <div className="max-w-5xl mx-auto">
        
        {/* Section Header */}
        <div className="text-center mb-16">
          <h2 className="text-xs font-mono font-bold tracking-widest text-emerald-500 uppercase mb-2">
            CONTACT & CONNECTION
          </h2>
          <p className={`text-3xl sm:text-4xl font-black tracking-tight ${
            isDarkMode ? 'text-white' : 'text-slate-900'
          }`}>
            ติดต่อครูผู้รับการประเมิน
          </p>
          <div className="w-12 h-1 bg-gradient-to-r from-emerald-500 to-teal-500 mx-auto mt-4 rounded-full" />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 items-start">
          
          {/* Left Column: Contact Cards */}
          <div className="md:col-span-5 space-y-6">
            <div className="space-y-3">
              <h3 className={`text-xl font-bold ${isDarkMode ? 'text-white' : 'text-slate-900'}`}>
                ส่งข้อเสนอแนะหรือสอบถามข้อมูล
              </h3>
              <p className={`text-sm leading-relaxed ${isDarkMode ? 'text-slate-400' : 'text-slate-600'}`}>
                ท่านสามารถกรอกข้อมูลในแบบฟอร์มเพื่อติดต่อครูผู้สอนโดยตรง หรือติดต่อผ่านช่องทางการติดต่อที่เป็นทางการด้านล่างนี้
              </p>
            </div>

            {/* Email card */}
            {profile.socials.email && (
              <div className={`flex items-center gap-4 p-4 rounded-2xl border ${
                isDarkMode ? 'border-slate-850 bg-slate-900/40' : 'bg-white border-slate-200/80 shadow-sm'
              }`}>
                <div className="p-3 bg-emerald-500/10 text-emerald-500 rounded-xl flex-shrink-0">
                  <Mail className="w-5 h-5" />
                </div>
                <div className="overflow-hidden">
                  <p className={`text-[10px] font-bold font-mono uppercase ${isDarkMode ? 'text-slate-500' : 'text-slate-400'}`}>อีเมลติดต่อ</p>
                  <a href={`mailto:${profile.socials.email}`} className={`text-sm font-bold truncate block ${isDarkMode ? 'text-slate-200 hover:text-emerald-450' : 'text-slate-700 hover:text-emerald-650'}`}>
                    {profile.socials.email}
                  </a>
                </div>
              </div>
            )}

            {/* Phone card */}
            {profile.socials.phone && (
              <div className={`flex items-center gap-4 p-4 rounded-2xl border ${
                isDarkMode ? 'border-slate-850 bg-slate-900/40' : 'bg-white border-slate-200/80 shadow-sm'
              }`}>
                <div className="p-3 bg-teal-500/10 text-teal-500 rounded-xl flex-shrink-0">
                  <Phone className="w-5 h-5" />
                </div>
                <div>
                  <p className={`text-[10px] font-bold font-mono uppercase ${isDarkMode ? 'text-slate-500' : 'text-slate-400'}`}>เบอร์โทรศัพท์</p>
                  <span className={`text-sm font-bold block ${isDarkMode ? 'text-slate-200' : 'text-slate-700'}`}>
                    {profile.socials.phone}
                  </span>
                </div>
              </div>
            )}

            {/* Location card */}
            <div className={`flex items-center gap-4 p-4 rounded-2xl border ${
              isDarkMode ? 'border-slate-850 bg-slate-900/40' : 'bg-white border-slate-200/80 shadow-sm'
            }`}>
              <div className="p-3 bg-indigo-500/10 text-indigo-500 rounded-xl flex-shrink-0">
                <MapPin className="w-5 h-5" />
              </div>
              <div>
                <p className={`text-[10px] font-bold font-mono uppercase ${isDarkMode ? 'text-slate-500' : 'text-slate-400'}`}>สถานที่ปฏิบัติงาน</p>
                <p className={`text-sm font-bold ${isDarkMode ? 'text-slate-200' : 'text-slate-700'}`}>{profile.school}</p>
              </div>
            </div>
          </div>

          {/* Right Column: Form */}
          <div className="md:col-span-7">
            <div className={`border rounded-3xl p-6 sm:p-8 ${
              isDarkMode ? 'bg-slate-900/40 border-slate-850 shadow-xl' : 'bg-white border-slate-200 shadow-sm'
            }`}>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  
                  {/* Name field */}
                  <div className="space-y-1.5">
                    <label htmlFor="name" className={`text-xs font-bold font-mono uppercase ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>ชื่อผู้ติดต่อ *</label>
                    <input
                      type="text"
                      id="name"
                      name="name"
                      required
                      value={formData.name}
                      onChange={handleChange}
                      disabled={status === 'sending'}
                      className={`w-full px-4 py-2.5 rounded-xl border text-xs sm:text-sm font-semibold transition-all focus:outline-none focus:ring-1 focus:ring-emerald-500/30 ${
                        isDarkMode 
                          ? 'border-slate-800 bg-slate-950 text-white placeholder-slate-700 focus:border-emerald-500' 
                          : 'border-slate-200 bg-slate-50 text-slate-800 placeholder-slate-400 focus:border-emerald-500 focus:bg-white'
                      }`}
                      placeholder="เช่น คณะกรรมการประเมิน / เพื่อนครู"
                    />
                  </div>

                  {/* Email field */}
                  <div className="space-y-1.5">
                    <label htmlFor="email" className={`text-xs font-bold font-mono uppercase ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>อีเมลผู้ติดต่อ *</label>
                    <input
                      type="email"
                      id="email"
                      name="email"
                      required
                      value={formData.email}
                      onChange={handleChange}
                      disabled={status === 'sending'}
                      className={`w-full px-4 py-2.5 rounded-xl border text-xs sm:text-sm font-semibold transition-all focus:outline-none focus:ring-1 focus:ring-emerald-500/30 ${
                        isDarkMode 
                          ? 'border-slate-800 bg-slate-950 text-white placeholder-slate-700 focus:border-emerald-500' 
                          : 'border-slate-200 bg-slate-50 text-slate-800 placeholder-slate-400 focus:border-emerald-500 focus:bg-white'
                      }`}
                      placeholder="เช่น contact@school.go.th"
                    />
                  </div>
                </div>

                {/* Subject field */}
                <div className="space-y-1.5">
                  <label htmlFor="subject" className={`text-xs font-bold font-mono uppercase ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>หัวข้อข้อความ</label>
                  <input
                    type="text"
                    id="subject"
                    name="subject"
                    value={formData.subject}
                    onChange={handleChange}
                    disabled={status === 'sending'}
                    className={`w-full px-4 py-2.5 rounded-xl border text-xs sm:text-sm font-semibold transition-all focus:outline-none focus:ring-1 focus:ring-emerald-500/30 ${
                      isDarkMode 
                        ? 'border-slate-800 bg-slate-950 text-white placeholder-slate-700 focus:border-emerald-500' 
                        : 'border-slate-200 bg-slate-50 text-slate-800 placeholder-slate-400 focus:border-emerald-500 focus:bg-white'
                    }`}
                    placeholder="เช่น สอบถามตัวชี้วัด / แนะนำการทำรายงาน"
                  />
                </div>

                {/* Message field */}
                <div className="space-y-1.5">
                  <label htmlFor="message" className={`text-xs font-bold font-mono uppercase ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>รายละเอียดข้อความ *</label>
                  <textarea
                    id="message"
                    name="message"
                    required
                    rows={4}
                    value={formData.message}
                    onChange={handleChange}
                    disabled={status === 'sending'}
                    className={`w-full px-4 py-2.5 rounded-xl border text-xs sm:text-sm font-semibold transition-all focus:outline-none focus:ring-1 focus:ring-emerald-500/30 resize-none ${
                      isDarkMode 
                        ? 'border-slate-800 bg-slate-950 text-white placeholder-slate-700 focus:border-emerald-500' 
                        : 'border-slate-200 bg-slate-50 text-slate-800 placeholder-slate-400 focus:border-emerald-500 focus:bg-white'
                    }`}
                    placeholder="พิมพ์รายละเอียดข้อเสนอแนะหรือข้อความที่นี่..."
                  />
                </div>

                {/* Submit Button */}
                <button
                  type="submit"
                  disabled={status === 'sending' || status === 'success'}
                  className={`w-full flex items-center justify-center gap-2 py-3 px-4 rounded-xl font-bold text-xs cursor-pointer active:scale-[0.98] transition-all duration-150 ${
                    status === 'success'
                      ? 'bg-emerald-500/10 border border-emerald-500/20 text-emerald-500'
                      : 'bg-gradient-to-r from-emerald-500 to-teal-600 text-slate-950 hover:opacity-95 shadow'
                  }`}
                >
                  {status === 'idle' && (
                    <>
                      <Send className="w-4 h-4" />
                      ส่งข้อความติดต่อ
                    </>
                  )}
                  {status === 'sending' && (
                    <>
                      <span className="w-4 h-4 border-2 border-slate-950 border-t-transparent rounded-full animate-spin" />
                      กำลังส่งข้อมูล...
                    </>
                  )}
                  {status === 'success' && (
                    <>
                      <CheckCircle className="w-4 h-4" />
                      ส่งข้อความเรียบร้อยแล้ว! ขอบคุณสำหรับความคิดเห็น
                    </>
                  )}
                </button>
              </form>
            </div>
          </div>

        </div>

      </div>
    </section>
  );
}
