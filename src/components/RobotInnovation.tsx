import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Cpu, Sparkles, Bot, GraduationCap, Award, Database, Lightbulb } from 'lucide-react';

export default function RobotInnovation() {
  const [expression, setExpression] = useState<'happy' | 'blink' | 'smart' | 'scan'>('happy');
  const [bubbleText, setBubbleText] = useState('สวัสดีครับคุณครู! ยินดีต้อนรับเข้าสู่พอร์ตโฟลิโออัจฉริยะ วPA ครับ');
  const [isScanning, setIsScanning] = useState(false);
  const [activeBadge, setActiveBadge] = useState(0);

  const expressions = {
    happy: (
      <>
        {/* Happy curved eyes */}
        <ellipse cx="115" cy="115" rx="10" ry="10" fill="#10b981" />
        <ellipse cx="185" cy="115" rx="10" ry="10" fill="#10b981" />
        <path d="M107 122 C 115 130, 123 122, 123 122" stroke="#06b6d4" strokeWidth="3" fill="none" strokeLinecap="round" />
        <path d="M177 122 C 185 130, 193 122, 193 122" stroke="#06b6d4" strokeWidth="3" fill="none" strokeLinecap="round" />
      </>
    ),
    blink: (
      <>
        {/* Closed/blinking eyes */}
        <path d="M102 115 Q 115 125 128 115" stroke="#10b981" strokeWidth="4" fill="none" strokeLinecap="round" />
        <path d="M172 115 Q 185 125 198 115" stroke="#10b981" strokeWidth="4" fill="none" strokeLinecap="round" />
      </>
    ),
    smart: (
      <>
        {/* Tech glowing square digital eyes */}
        <rect x="105" y="105" width="20" height="20" rx="4" fill="#06b6d4" className="animate-pulse" />
        <rect x="175" y="105" width="20" height="20" rx="4" fill="#06b6d4" className="animate-pulse" />
        {/* Smart eyebrows */}
        <path d="M102 98 L128 94" stroke="#34d399" strokeWidth="3" strokeLinecap="round" />
        <path d="M198 98 L172 94" stroke="#34d399" strokeWidth="3" strokeLinecap="round" />
      </>
    ),
    scan: (
      <>
        {/* Scanning laser line eyes */}
        <rect x="100" y="112" width="30" height="6" rx="3" fill="#f43f5e" />
        <rect x="170" y="112" width="30" height="6" rx="3" fill="#f43f5e" />
      </>
    )
  };

  const badges = [
    { text: 'PA Innovation 🚀', desc: 'นวัตกรรมจัดการสอน', icon: <Lightbulb className="w-4 h-4 text-amber-400" /> },
    { text: 'Active Learning 🧠', desc: 'การจัดการเรียนรู้เชิงรุก', icon: <Cpu className="w-4 h-4 text-cyan-400" /> },
    { text: 'Digital Classroom 💻', desc: 'ห้องเรียนแห่งอนาคต', icon: <Database className="w-4 h-4 text-emerald-400" /> },
    { text: 'Teacher 4.0 🎓', desc: 'ครูยุคใหม่วิชาการเลิศ', icon: <GraduationCap className="w-4 h-4 text-purple-400" /> },
  ];

  // Auto trigger blink and change expressions
  useEffect(() => {
    const interval = setInterval(() => {
      const exprs: ('happy' | 'blink' | 'smart' | 'scan')[] = ['happy', 'blink', 'smart'];
      const randomExpr = exprs[Math.floor(Math.random() * exprs.length)];
      setExpression(randomExpr);
      
      // Auto back to happy after a brief moment if blinking
      if (randomExpr === 'blink') {
        setTimeout(() => setExpression('happy'), 500);
      }
    }, 4000);

    return () => clearInterval(interval);
  }, []);

  // Rotate Holographic Badges
  useEffect(() => {
    const badgeInterval = setInterval(() => {
      setActiveBadge((prev) => (prev + 1) % badges.length);
    }, 5000);
    return () => clearInterval(badgeInterval);
  }, []);

  const triggerScan = () => {
    if (isScanning) return;
    setIsScanning(true);
    setExpression('scan');
    setBubbleText('กำลังสแกนวิเคราะห์มาตรฐานการเรียนรู้และแผนพัฒนารายบุคคล... ตัวชี้วัดของคุณครูอยู่ในเกณฑ์สมบูรณ์ดีเยี่ยม! 🌟');
    
    setTimeout(() => {
      setIsScanning(false);
      setExpression('smart');
      setTimeout(() => setExpression('happy'), 2000);
    }, 3000);
  };

  const talkRandomly = () => {
    const quotes = [
      'วPA ไม่ใช่เรื่องยากอย่างที่คิด! นวัตกรรมดีๆ มีครบ 15 ตัวชี้วัดแล้วครับ 📂',
      'สถิติผลสัมฤทธิ์ทางการเรียนของผู้เรียนเพิ่มสูงขึ้นถึง 85% เลยนะครู! 📈',
      'หากต้องการบันทึกข้อมูลหลักฐานเพิ่มเติม สามารถกดปุ่มแอดมินหลังบ้านได้เลย ⚙️',
      'ความสุขของผู้เรียนคือผลสัมฤทธิ์ที่แท้จริงของครูผู้สอนครับ ❤️',
      'นวัตกรรมหุ่นยนต์และสื่อ AI ช่วยกระตุ้นความสนใจของผู้เรียนได้เยี่ยมมาก! 🤖',
      'ยินดีต้อนรับสู่ห้องเรียนดิจิทัลครับ ผมพร้อมช่วยคุณครูเตรียมรับการประเมินแล้ว!',
      'การศึกษาไม่ได้มีไว้เตรียมตัวสำหรับชีวิต แต่การศึกษาคือตัวชีวิตเองครับ 📚',
      'คุณครูคือผู้สร้างแรงบันดาลใจ ปลุกพลังแห่งความคิด และจุดประกายจินตนาการให้เด็กๆ 💡',
      'ทุกความสำเร็จของผู้เรียน เริ่มต้นจากก้าวเล็กๆ ที่คุณครูมอบให้ด้วยความรักความเข้าใจ ✨',
      'การเรียนรู้เชิงรุก (Active Learning) ช่วยเปิดประตูบานใหญ่ให้ผู้เรียนได้ค้นพบศักยภาพตัวเอง 🚪',
      'ครูที่ดีที่สุดไม่ใช่ผู้ที่บอกคำตอบ แต่คือผู้ที่ชี้ทางและกระตุ้นให้ศิษย์คิดหาคำตอบเอง 🌟',
      'ไม่มีเด็กคนไหนที่เรียนรู้ไม่ได้ มีเพียงเด็กที่ยังไม่ได้รับการสอนในแบบที่เขาเข้าใจเท่านั้นครับ 🤝',
      'นวัตกรรมและสื่อสร้างสรรค์ คือสะพานเชื่อมโยงความรู้สู่หัวใจของผู้เรียนอย่างแท้จริง 🌉',
      'เป้าหมายสูงสุดของการสอน คือการทำให้ผู้เรียนรักที่จะเรียนรู้ไปตลอดชีวิต (Lifelong Learning) 🔄',
      'ผลสัมฤทธิ์ที่ดีที่สุดของวิชาชีพครู คือการได้เห็นผู้เรียนเติบโตเป็นมนุษย์ที่สมบูรณ์และมีความสุข 🌸',
      'เทคโนโลยีเป็นเพียงเครื่องมือ แต่หัวใจและวิญญาณความเป็นครูต่างหากที่เปลี่ยนชีวิตเด็กได้ 💖',
      'การจัดการเรียนรู้ที่เน้นผู้เรียนเป็นสำคัญ คือหัวใจที่ทำให้ห้องเรียนเปี่ยมชีวิตชีวาและมีความหมาย 🏫',
      'คุณครูเปรียบเสมือนแสงเทียนที่ส่องนำทางด้วยความรัก ความหวัง และความทุ่มเท 🕯️',
      'ความแตกต่างของนักเรียนคือความสวยงาม คุณครูคือศิลปินผู้เจียระไนอัญมณีแต่ละเม็ดให้เฉิดฉาย 💎',
      'การสอนที่มีประสิทธิภาพ เริ่มต้นจากความเชื่อมั่นในศักยภาพที่ไร้ขีดจำกัดของผู้เรียนทุกคน 🚀'
    ];
    const randQuote = quotes[Math.floor(Math.random() * quotes.length)];
    setBubbleText(randQuote);
    setExpression('smart');
    setTimeout(() => setExpression('happy'), 1500);
  };

  return (
    <div className="w-full max-w-md lg:max-w-xl mx-auto flex flex-col items-center justify-center p-2 relative select-none">
      
      {/* Decorative Outer High-Tech Frame Glow */}
      <div className="absolute inset-0 bg-radial-gradient from-emerald-500/10 to-transparent pointer-events-none blur-3xl" />

      {/* 1. Speech bubble above the robot */}
      <div className="w-full mb-6 relative min-h-[72px]">
        <AnimatePresence mode="wait">
          <motion.div
            key={bubbleText}
            initial={{ opacity: 0, scale: 0.9, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: -10 }}
            className="p-4 bg-slate-900/90 border border-emerald-500/30 text-xs sm:text-sm text-slate-200 rounded-2xl shadow-xl shadow-emerald-500/5 relative text-center flex items-center justify-center leading-relaxed backdrop-blur-md"
          >
            <div className="absolute bottom-[-8px] left-1/2 -translate-x-1/2 w-0 h-0 border-l-[8px] border-l-transparent border-r-[8px] border-r-transparent border-t-[8px] border-t-slate-900 border-t-emerald-500/30" />
            <Sparkles className="w-4 h-4 text-emerald-400 mr-2 flex-shrink-0 animate-bounce" />
            <span className="font-semibold text-slate-100">{bubbleText}</span>
          </motion.div>
        </AnimatePresence>
      </div>

      {/* 2. Main Floating Robot Container */}
      <motion.div
        animate={{ y: [0, -12, 0] }}
        transition={{ repeat: Infinity, duration: 4.5, ease: "easeInOut" }}
        className="relative w-[300px] h-[320px] flex items-center justify-center cursor-pointer"
        onClick={talkRandomly}
        title="คลิกที่ตัวหุ่นยนต์เพื่อพูดคุย!"
      >
        {/* Holographic glowing ring under the robot */}
        <div className="absolute bottom-2 w-48 h-8 bg-emerald-500/10 rounded-full blur-md border border-emerald-500/20 transform rotate-x-60 scale-75 animate-pulse" />

        {/* Dynamic Hologram Badge floating around */}
        <div className="absolute -right-6 top-8 z-20">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeBadge}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="p-3 bg-slate-950/90 border border-cyan-500/35 rounded-2xl shadow-lg flex items-center gap-2.5 backdrop-blur-md"
            >
              <div className="p-1.5 bg-cyan-950/80 rounded-lg border border-cyan-500/20">
                {badges[activeBadge].icon}
              </div>
              <div className="text-left">
                <p className="text-[10px] font-black tracking-widest text-cyan-400 font-mono uppercase">INNOVATIVE AI</p>
                <p className="text-xs font-extrabold text-white">{badges[activeBadge].text}</p>
                <p className="text-[9px] text-slate-400">{badges[activeBadge].desc}</p>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Scanning laser effect overlay */}
        {isScanning && (
          <motion.div
            initial={{ top: '30%' }}
            animate={{ top: ['30%', '80%', '30%'] }}
            transition={{ repeat: Infinity, duration: 1.5, ease: "linear" }}
            className="absolute left-1/2 -translate-x-1/2 w-[240px] h-0.5 bg-gradient-to-r from-transparent via-rose-500 to-transparent shadow-md shadow-rose-500 z-30"
          />
        )}

        {/* 3. The SVG Robot Illustration */}
        <svg
          viewBox="0 0 300 300"
          className="w-full h-full drop-shadow-[0_0_20px_rgba(16,185,129,0.2)]"
        >
          <defs>
            <linearGradient id="robotMetal" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#1e293b" />
              <stop offset="50%" stopColor="#0f172a" />
              <stop offset="100%" stopColor="#1e293b" />
            </linearGradient>
            <linearGradient id="neonEmerald" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#10b981" />
              <stop offset="100%" stopColor="#059669" />
            </linearGradient>
            <linearGradient id="neonTeal" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#06b6d4" />
              <stop offset="100%" stopColor="#14b8a6" />
            </linearGradient>
            <filter id="glow">
              <feGaussianBlur stdDeviation="3" result="coloredBlur"/>
              <feMerge>
                <feMergeNode in="coloredBlur"/>
                <feMergeNode in="SourceGraphic"/>
              </feMerge>
            </filter>
          </defs>

          {/* Neck Connections & Joints */}
          <rect x="138" y="152" width="24" height="20" rx="4" fill="url(#robotMetal)" stroke="#334155" strokeWidth="2" />
          <line x1="144" y1="158" x2="156" y2="158" stroke="#10b981" strokeWidth="2" className="animate-pulse" />
          <line x1="144" y1="164" x2="156" y2="164" stroke="#06b6d4" strokeWidth="2" />

          {/* Head & Antenna tilted interactive assembly */}
          <motion.g
            animate={{ 
              rotate: isScanning ? [-3, 3, -3] : [-1.5, 1.5, -1.5],
              y: isScanning ? [-1, 2, -1] : [0, -1, 0]
            }}
            transition={{ 
              repeat: Infinity, 
              duration: isScanning ? 1.5 : 4, 
              ease: "easeInOut" 
            }}
            style={{ transformOrigin: "150px 152px" }}
          >
            {/* Ears / Antennas */}
            {/* Left antenna */}
            <path d="M78 120 L55 110" stroke="url(#neonTeal)" strokeWidth="4" strokeLinecap="round" />
            <circle cx="55" cy="110" r="6" fill="#06b6d4" filter="url(#glow)" />
            {/* Right antenna */}
            <path d="M222 120 L245 110" stroke="url(#neonTeal)" strokeWidth="4" strokeLinecap="round" />
            <circle cx="245" cy="110" r="6" fill="#06b6d4" filter="url(#glow)" />

            {/* Main Antenna atop head */}
            <path d="M150 70 L150 42" stroke="url(#neonEmerald)" strokeWidth="4" strokeLinecap="round" />
            <circle cx="150" cy="42" r="8" fill="#10b981" filter="url(#glow)" />
            {/* Pulse Signal Waves from top antenna */}
            <circle cx="150" cy="42" r="16" fill="none" stroke="#10b981" strokeWidth="1.5" strokeDasharray="3 3" className="origin-center scale-150 animate-ping" />

            {/* Head Box */}
            <rect x="80" y="70" width="140" height="90" rx="25" fill="url(#robotMetal)" stroke="#334155" strokeWidth="3" />
            {/* Head Screen Border Glass */}
            <rect x="90" y="80" width="120" height="70" rx="15" fill="#020617" stroke="#06b6d4" strokeWidth="2.5" />

            {/* Eyes Panel (Renders active expression) */}
            {expressions[expression]}

            {/* Cheeks subtle neon dots */}
            <circle cx="102" cy="138" r="3" fill="#10b981" opacity="0.7" />
            <circle cx="198" cy="138" r="3" fill="#10b981" opacity="0.7" />

            {/* Mouth dynamic digital wave */}
            <path d="M130 138 Q 150 148 170 138" stroke="#10b981" strokeWidth="2" fill="none" strokeLinecap="round" />
          </motion.g>

          {/* Robot Body */}
          <path d="M100 170 L200 170 L215 250 L85 250 Z" fill="url(#robotMetal)" stroke="#334155" strokeWidth="3" />

          {/* Chest glowing core (Iron-man style) */}
          <circle cx="150" cy="210" r="22" fill="#020617" stroke="#10b981" strokeWidth="2" />
          <circle cx="150" cy="210" r="14" fill="url(#neonTeal)" filter="url(#glow)" className="animate-pulse" />
          {/* Microtech elements inside core */}
          <line x1="150" y1="198" x2="150" y2="222" stroke="#ffffff" strokeWidth="1.5" opacity="0.8" />
          <line x1="138" y1="210" x2="162" y2="210" stroke="#ffffff" strokeWidth="1.5" opacity="0.8" />

          {/* Decorative Digital Lines on Body */}
          <path d="M96 182 L120 182 L126 194" stroke="#334155" strokeWidth="2" fill="none" />
          <circle cx="126" cy="194" r="2" fill="#06b6d4" />

          <path d="M204 182 L180 182 L174 194" stroke="#334155" strokeWidth="2" fill="none" />
          <circle cx="174" cy="194" r="2" fill="#06b6d4" />

          {/* Battery / Power Indicator */}
          <rect x="135" y="240" width="30" height="6" rx="2" fill="#1e293b" stroke="#334155" strokeWidth="1" />
          <rect x="137" y="242" width="26" height="2" fill="#10b981" />

          {/* Left Arm and Hand (Gently bobbing and rotating at shoulder) */}
          <motion.g
            animate={{ rotate: isScanning ? [0, -15, 0] : [0, -5, 0] }}
            transition={{ repeat: Infinity, duration: 3, ease: "easeInOut" }}
            style={{ transformOrigin: "85px 185px" }}
          >
            <path d="M85 185 Q 55 195 45 220" fill="none" stroke="url(#robotMetal)" strokeWidth="12" strokeLinecap="round" />
            <path d="M45 220 L40 228" fill="none" stroke="url(#neonTeal)" strokeWidth="6" strokeLinecap="round" />
            <circle cx="40" cy="228" r="5" fill="#10b981" filter="url(#glow)" />
          </motion.g>

          {/* Right Arm waving or projecting (Rotating enthusiastically at shoulder) */}
          <motion.g
            animate={{ rotate: isScanning ? [-30, -55, -30] : [0, -25, 0] }}
            transition={{ repeat: Infinity, duration: isScanning ? 1.2 : 2.8, ease: "easeInOut" }}
            style={{ transformOrigin: "215px 185px" }}
          >
            <path d="M215 185 Q 245 195 255 220" fill="none" stroke="url(#robotMetal)" strokeWidth="12" strokeLinecap="round" />
            <path d="M255 220 L260 228" fill="none" stroke="url(#neonTeal)" strokeWidth="6" strokeLinecap="round" />
            <circle cx="260" cy="228" r="5" fill="#10b981" filter="url(#glow)" />
          </motion.g>
        </svg>
      </motion.div>

      {/* 4. Scanner Action Button & Micro Interactions */}
      <div className="flex gap-3 mt-4">
        <button
          onClick={triggerScan}
          disabled={isScanning}
          className={`px-4 py-2 rounded-xl text-xs font-black tracking-wide border flex items-center gap-1.5 transition-all shadow-md active:scale-95 ${
            isScanning
              ? 'bg-rose-500/20 border-rose-500/35 text-rose-400 cursor-not-allowed'
              : 'bg-emerald-500/10 hover:bg-emerald-500/20 border-emerald-500/25 hover:border-emerald-500/40 text-emerald-400'
          }`}
        >
          <Bot className="w-3.5 h-3.5 animate-bounce" />
          {isScanning ? 'กำลังวิเคราะห์แผน วPA...' : 'สั่งหุ่นยนต์สแกนข้อมูล 🔍'}
        </button>

        <button
          onClick={talkRandomly}
          className="px-4 py-2 bg-slate-950 hover:bg-slate-900 border border-slate-800 text-slate-350 hover:text-white rounded-xl text-xs font-bold transition-all active:scale-95 flex items-center gap-1.5"
        >
          <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
          สุ่มบทสนทนาอัจฉริยะ
        </button>
      </div>

    </div>
  );
}
