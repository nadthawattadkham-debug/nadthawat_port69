import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Menu, X, Settings2, Cloud, CloudOff, Sun, Moon, GraduationCap } from 'lucide-react';
import { NavItem } from '../types';

interface NavbarProps {
  name: string;
  onOpenAdmin: () => void;
  gdriveConnected: boolean;
  hasUnsavedChanges?: boolean;
  isDarkMode: boolean;
  onToggleDarkMode: () => void;
  navItems?: NavItem[];
}

export default function Navbar({
  name,
  onOpenAdmin,
  gdriveConnected,
  hasUnsavedChanges = false,
  isDarkMode,
  onToggleDarkMode,
  navItems = []
}: NavbarProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [activeSection, setActiveSection] = useState('home');

  // Fallback if navItems are not loaded or empty
  const defaultNavs: NavItem[] = [
    { id: "profile", label: "ประวัติส่วนตัว", isVisible: true },
    { id: "education", label: "ประวัติการศึกษา", isVisible: true },
    { id: "dim-1", label: "ด้านการจัดการเรียนรู้", isVisible: true },
    { id: "challenge", label: "ประเด็นท้าทาย", isVisible: true },
    { id: "awards", label: "รางวัลที่ภาคภูมิใจ", isVisible: true },
    { id: "contact", label: "ช่องทางการติดต่อ", isVisible: true }
  ];

  const activeNavItems = navItems.length > 0 
    ? navItems.filter(item => item.isVisible) 
    : defaultNavs.filter(item => item.isVisible);

  // Add Home as default first item if not present
  const fullNavItems = [
    { id: 'home', label: 'หน้าแรก', isVisible: true },
    ...activeNavItems.filter(item => item.id !== 'home')
  ];

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);

      // Active section detection
      const sections = fullNavItems.map(item => document.getElementById(item.id));
      const scrollPosition = window.scrollY + 120;

      for (let i = sections.length - 1; i >= 0; i--) {
        const section = sections[i];
        if (section && section.offsetTop <= scrollPosition) {
          setActiveSection(fullNavItems[i].id);
          break;
        }
      }
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, [fullNavItems]);

  const scrollToSection = (id: string) => {
    setIsOpen(false);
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

  const displayName = name || "ครูสริตา";

  return (
    <nav
      id="main-navbar"
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        scrolled
          ? isDarkMode
            ? 'bg-slate-950/80 backdrop-blur-md border-b border-slate-850/80 py-3 shadow-lg shadow-black/10'
            : 'bg-white/80 backdrop-blur-md border-b border-slate-200 py-3 shadow-sm'
          : 'bg-transparent py-5'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-14">
          {/* Logo */}
          <div className="flex-shrink-0 flex items-center gap-2">
            <a
              href="#home"
              onClick={(e) => {
                e.preventDefault();
                scrollToSection('home');
              }}
              className="text-lg font-extrabold tracking-tight flex items-center gap-2.5 group"
            >
              <div className="p-1.5 rounded-lg bg-emerald-500/10 text-emerald-500 border border-emerald-500/20 group-hover:scale-105 transition-transform">
                <GraduationCap className="w-5 h-5" />
              </div>
              <div className="flex flex-col">
                <span className="text-base font-bold leading-none bg-gradient-to-r from-emerald-500 to-teal-500 bg-clip-text text-transparent">
                  {displayName}
                </span>
                <span className={`text-[10px] font-mono font-medium ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>
                  PA PORTFOLIO
                </span>
              </div>
            </a>

            {/* Storage Status indicator */}
            <div className={`hidden sm:flex items-center gap-1.5 ml-3 px-2.5 py-0.5 rounded-full text-[10px] font-mono border ${
              isDarkMode ? 'bg-slate-900 border-slate-800' : 'bg-slate-50 border-slate-200'
            }`}>
              {gdriveConnected ? (
                <>
                  <Cloud className="w-3.5 h-3.5 text-emerald-500 animate-pulse" />
                  <span className="text-emerald-500 font-bold">Drive Active</span>
                </>
              ) : (
                <>
                  <CloudOff className={`w-3.5 h-3.5 ${isDarkMode ? 'text-slate-500' : 'text-slate-400'}`} />
                  <span className={isDarkMode ? 'text-slate-400' : 'text-slate-500'}>Local Storage</span>
                </>
              )}
              {hasUnsavedChanges && (
                <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse" title="มีข้อมูลรออัปโหลด" />
              )}
            </div>
          </div>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center space-x-1">
            {fullNavItems.map((item) => (
              <a
                key={item.id}
                href={`#${item.id}`}
                onClick={(e) => {
                  e.preventDefault();
                  scrollToSection(item.id);
                }}
                className={`relative px-3 py-2 rounded-xl text-xs font-semibold transition-all duration-200 ${
                  activeSection === item.id
                    ? isDarkMode
                      ? 'text-emerald-400 bg-emerald-950/20'
                      : 'text-emerald-600 bg-emerald-50'
                    : isDarkMode
                      ? 'text-slate-300 hover:text-white hover:bg-slate-900/60'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                }`}
              >
                {item.label}
                {activeSection === item.id && (
                  <motion.div
                    layoutId="activeIndicator"
                    className="absolute bottom-0 left-4 right-4 h-0.5 bg-gradient-to-r from-emerald-400 to-teal-500"
                    transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                  />
                )}
              </a>
            ))}

            {/* Dark/Light mode toggle */}
            <button
              onClick={onToggleDarkMode}
              className={`p-2 rounded-xl border ml-2 transition-colors active:scale-95 cursor-pointer ${
                isDarkMode 
                  ? 'border-slate-850 bg-slate-900 text-amber-400 hover:bg-slate-800' 
                  : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
              }`}
              title={isDarkMode ? "เปลี่ยนเป็นโหมดสว่าง" : "เปลี่ยนเป็นโหมดมืด"}
            >
              {isDarkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>

            <button
              onClick={onOpenAdmin}
              className="ml-3 flex items-center gap-1.5 px-4 py-2 bg-gradient-to-r from-emerald-500 to-teal-600 hover:opacity-90 text-slate-950 text-xs font-bold rounded-xl shadow-md active:scale-95 transition-all duration-150 cursor-pointer"
            >
              <Settings2 className="w-3.5 h-3.5" />
              จัดการหลังบ้าน
            </button>
          </div>

          {/* Mobile menu action bar */}
          <div className="flex items-center gap-1.5 md:hidden">
            {/* Dark/Light mode toggle for mobile */}
            <button
              onClick={onToggleDarkMode}
              className={`p-2 rounded-lg border transition-colors ${
                isDarkMode 
                  ? 'border-slate-800 bg-slate-900 text-amber-400' 
                  : 'border-slate-200 bg-slate-50 text-slate-700'
              }`}
            >
              {isDarkMode ? <Sun className="w-4.5 h-4.5" /> : <Moon className="w-4.5 h-4.5" />}
            </button>

            <button
              onClick={onOpenAdmin}
              className={`p-2 rounded-lg border transition-all ${
                isDarkMode 
                  ? 'bg-slate-900 border-slate-800 text-emerald-400' 
                  : 'bg-slate-50 border-slate-200 text-emerald-600'
              }`}
              title="จัดการหลังบ้าน"
            >
              <Settings2 className="w-4.5 h-4.5" />
            </button>
            
            <button
              onClick={() => setIsOpen(!isOpen)}
              className={`p-2 rounded-lg border focus:outline-none ${
                isDarkMode 
                  ? 'text-slate-400 hover:text-white bg-slate-900 border-slate-800' 
                  : 'text-slate-600 hover:text-slate-900 bg-slate-50 border-slate-200'
              }`}
            >
              {isOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className={`md:hidden border-b overflow-hidden ${
              isDarkMode 
                ? 'border-slate-800 bg-slate-950/95 backdrop-blur-md' 
                : 'border-slate-200 bg-white/95 backdrop-blur-md'
            }`}
          >
            <div className="px-3 pt-2 pb-5 space-y-1">
              {fullNavItems.map((item) => (
                <button
                  key={item.id}
                  onClick={() => scrollToSection(item.id)}
                  className={`block w-full text-left px-4 py-2.5 rounded-xl text-sm font-semibold transition-colors ${
                    activeSection === item.id
                      ? isDarkMode
                        ? 'text-emerald-400 bg-emerald-950/30'
                        : 'text-emerald-600 bg-emerald-50'
                      : isDarkMode
                        ? 'text-slate-300 hover:text-white hover:bg-slate-900'
                        : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                  }`}
                >
                  {item.label}
                </button>
              ))}

              <div className={`pt-3 mt-3 px-4 flex flex-col gap-3 border-t ${isDarkMode ? 'border-slate-800' : 'border-slate-200'}`}>
                {/* Storage Status in mobile menu */}
                <div className="flex items-center justify-between py-1">
                  <span className={`text-[11px] font-semibold font-mono ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>
                    ระบบจัดเก็บข้อมูล
                  </span>
                  <span className={`flex items-center gap-1.5 text-[11px] font-mono font-bold px-2 py-1 rounded-lg border ${
                    isDarkMode ? 'bg-slate-900 border-slate-800 text-slate-300' : 'bg-slate-50 border-slate-200 text-slate-700'
                  }`}>
                    {gdriveConnected ? (
                      <>
                        <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                        Google Drive Cloud
                      </>
                    ) : (
                      <>
                        <span className="w-2 h-2 rounded-full bg-slate-400" />
                        Local Storage
                      </>
                    )}
                  </span>
                </div>

                <button
                  onClick={() => {
                    setIsOpen(false);
                    onOpenAdmin();
                  }}
                  className="w-full flex items-center justify-center gap-2 py-3 px-4 bg-gradient-to-r from-emerald-500 to-teal-600 text-slate-950 font-bold rounded-xl text-sm shadow"
                >
                  <Settings2 className="w-4 h-4" />
                  จัดการข้อมูลระบบหลังบ้าน (Admin)
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
}
