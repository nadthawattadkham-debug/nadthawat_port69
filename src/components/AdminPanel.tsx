import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  X, Save, RotateCcw, Cloud, CloudOff, FileJson, 
  User, Briefcase, Cpu, HelpCircle, Check, Key,
  Plus, Trash2, ArrowRight, ShieldAlert, Star, Link, FileText,
  GraduationCap, Award, Compass, Eye, EyeOff, BarChart3, AlertCircle,
  LogOut, Lock, AlignJustify, Landmark, Calendar, Image as ImageIcon,
  CheckCircle2, Layers, Trophy, Database, Flame
} from 'lucide-react';
import { 
  getFirebaseConfig, 
  saveCustomFirebaseConfig, 
  isFirebaseConfigured, 
  FirebaseConfig,
  loadPortfolioFromFirestore
} from '../lib/firebase';
import { 
  PATeacherData, PAIndicator, Evidence, TeacherProfile, 
  ChallengeProposal, EducationItem, AwardItem, CustomSection, 
  NavItem, CustomChartDataPoint 
} from '../types';

interface AdminPanelProps {
  data: PATeacherData;
  isOpen: boolean;
  onClose: () => void;
  onSave: (newData: PATeacherData) => Promise<{ success: boolean; error?: string }>;
  onReset: () => void;
  onExport: () => void;
  onImport: (file: File) => void;
  
  // Google Drive Integration properties
  gdriveConnected: boolean;
  gdriveClientId: string | null;
  onConnectGDrive: (clientId: string) => void;
  onDisconnectGDrive: () => void;
}

type TabType = 'firebase' | 'gdrive' | 'profile' | 'dimensions' | 'challenge' | 'awards' | 'custom-sections' | 'graphs' | 'nav' | 'backup';

export default function AdminPanel({
  data,
  isOpen,
  onClose,
  onSave,
  onReset,
  onExport,
  onImport,
  gdriveConnected,
  gdriveClientId,
  onConnectGDrive,
  onDisconnectGDrive
}: AdminPanelProps) {
  // Passcode login verification state
  const [isVerified, setIsVerified] = useState(() => {
    return sessionStorage.getItem('admin_portfolio_verified') === 'true';
  });
  const [passwordInput, setPasswordInput] = useState('');
  const [loginError, setLoginError] = useState(false);

  const [activeTab, setActiveTab] = useState<TabType>('profile');
  const [isSaving, setIsSaving] = useState(false);
  
  // Initialize edited data with safe fallback structures
  const [editedData, setEditedData] = useState<PATeacherData>(() => {
    const cloned = JSON.parse(JSON.stringify(data));
    if (!cloned.education) cloned.education = [];
    if (!cloned.awards) cloned.awards = [];
    if (!cloned.customSections) cloned.customSections = [];
    if (!cloned.chartData) cloned.chartData = [];
    if (!cloned.navItems || cloned.navItems.length === 0) {
      cloned.navItems = [
        { id: "profile", label: "ประวัติส่วนตัว", isVisible: true },
        { id: "education", label: "ประวัติการศึกษา", isVisible: true },
        { id: "dim-1", label: "1.1 ด้านการจัดการเรียนรู้", isVisible: true },
        { id: "dim-2", label: "1.2 ด้านส่งเสริมสนับสนุน", isVisible: true },
        { id: "dim-3", label: "1.3 ด้านพัฒนาวิชาชีพ", isVisible: true },
        { id: "challenge", label: "2.1 ประเด็นท้าทาย", isVisible: true },
        { id: "learnerResults", label: "2.2 ผลลัพธ์ผู้เรียน", isVisible: true },
        { id: "awards", label: "รางวัลที่ภาคภูมิใจ", isVisible: true },
        { id: "contact", label: "ช่องทางการติดต่อ", isVisible: true }
      ];
    }
    if (!cloned.learnerResults) {
      cloned.learnerResults = { description: '', evidence: [] };
    }
    return cloned;
  });

  const [clientIdInput, setClientIdInput] = useState(gdriveClientId || '');
  const [showGuide, setShowGuide] = useState(false);

  // Firebase state & handlers
  const [firebaseInputs, setFirebaseInputs] = useState<FirebaseConfig>(() => {
    const existing = getFirebaseConfig();
    return existing || {
      apiKey: '',
      authDomain: '',
      projectId: '',
      storageBucket: '',
      messagingSenderId: '',
      appId: ''
    };
  });
  const [firebaseStatusMsg, setFirebaseStatusMsg] = useState<{ type: 'success' | 'error' | 'info'; text: string } | null>(null);
  const [isTestingFirebase, setIsTestingFirebase] = useState(false);

  const handleSaveFirebaseConfig = () => {
    if (!firebaseInputs.apiKey || !firebaseInputs.projectId) {
      setFirebaseStatusMsg({ type: 'error', text: 'กรุณากรอก API Key และ Project ID เป็นอย่างน้อย' });
      return;
    }
    saveCustomFirebaseConfig(firebaseInputs);
    setFirebaseStatusMsg({ type: 'success', text: 'บันทึกการตั้งค่า Firebase เรียบร้อยแล้ว! ระบบจะเริ่มโหลดและบันทึกข้อมูลผ่าน Firebase Cloud Firestore' });
  };

  const handleClearFirebaseConfig = () => {
    saveCustomFirebaseConfig(null);
    setFirebaseInputs({
      apiKey: '',
      authDomain: '',
      projectId: '',
      storageBucket: '',
      messagingSenderId: '',
      appId: ''
    });
    setFirebaseStatusMsg({ type: 'info', text: 'ลบการตั้งค่า Firebase แล้ว ระบบจะกลับไปใช้ฐานข้อมูลของเซิร์ฟเวอร์' });
  };

  const handleTestFirebaseConnection = async () => {
    setIsTestingFirebase(true);
    setFirebaseStatusMsg(null);
    try {
      const data = await loadPortfolioFromFirestore();
      if (data) {
        setFirebaseStatusMsg({ type: 'success', text: 'เชื่อมต่อ Firebase Firestore สำเร็จ! พบข้อมูลพอร์ตโฟลิโอในระบบ' });
      } else {
        setFirebaseStatusMsg({ type: 'info', text: 'เชื่อมต่อ Firebase Firestore ได้เรียบร้อย (พร้อมสำหรับการบันทึกข้อมูลครั้งแรก)' });
      }
    } catch (err: any) {
      setFirebaseStatusMsg({ type: 'error', text: `การเชื่อมต่อล้มเหลว: ${err.message || 'ตรวจสอบ API Key หรือ Security Rules ของ Firestore'}` });
    } finally {
      setIsTestingFirebase(false);
    }
  };

  // Sync state if prop changes
  React.useEffect(() => {
    const cloned = JSON.parse(JSON.stringify(data));
    if (!cloned.education) cloned.education = [];
    if (!cloned.awards) cloned.awards = [];
    if (!cloned.customSections) cloned.customSections = [];
    if (!cloned.chartData) cloned.chartData = [];
    if (!cloned.navItems || cloned.navItems.length === 0) {
      cloned.navItems = [
        { id: "profile", label: "ประวัติส่วนตัว", isVisible: true },
        { id: "education", label: "ประวัติการศึกษา", isVisible: true },
        { id: "dim-1", label: "1.1 ด้านการจัดการเรียนรู้", isVisible: true },
        { id: "dim-2", label: "1.2 ด้านส่งเสริมสนับสนุน", isVisible: true },
        { id: "dim-3", label: "1.3 ด้านพัฒนาวิชาชีพ", isVisible: true },
        { id: "challenge", label: "2.1 ประเด็นท้าทาย", isVisible: true },
        { id: "learnerResults", label: "2.2 ผลลัพธ์ผู้เรียน", isVisible: true },
        { id: "awards", label: "รางวัลที่ภาคภูมิใจ", isVisible: true },
        { id: "contact", label: "ช่องทางการติดต่อ", isVisible: true }
      ];
    }
    if (!cloned.learnerResults) {
      cloned.learnerResults = { description: '', evidence: [] };
    }
    setEditedData(cloned);
  }, [data]);

  if (!isOpen) return null;

  // Login handler
  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    const correctPassword = editedData.adminPassword || '1234';
    if (passwordInput === correctPassword) {
      setIsVerified(true);
      sessionStorage.setItem('admin_portfolio_verified', 'true');
      sessionStorage.setItem('admin_portfolio_password', passwordInput);
      setLoginError(false);
    } else {
      setLoginError(true);
      setTimeout(() => setLoginError(false), 2000);
    }
  };

  const handleLogout = () => {
    setIsVerified(false);
    sessionStorage.removeItem('admin_portfolio_verified');
    sessionStorage.removeItem('admin_portfolio_password');
    setPasswordInput('');
  };

  const handleSaveData = async () => {
    setIsSaving(true);
    try {
      const res = await onSave(editedData);
      if (res.success) {
        alert("🎉 บันทึกข้อมูลเรียบร้อยแล้ว! ระบบทำการอัปเดตข้อมูลและซิงก์ไปยังหน้าแสดงผลเรียบร้อยแล้ว");
      } else {
        alert(`❌ บันทึกข้อมูลไม่สำเร็จ: ${res.error || "เกิดข้อผิดพลาดในการบันทึก"}`);
      }
    } catch (err) {
      console.error("Save error:", err);
      alert("❌ เกิดข้อผิดพลาดที่ไม่คาดคิดขณะทำการบันทึกข้อมูล");
    } finally {
      setIsSaving(false);
    }
  };

  const handleResetData = () => {
    if (window.confirm("⚠️ คำเตือน: คุณต้องการรีเซ็ตข้อมูลทั้งหมดกลับเป็นค่าเริ่มต้นใช่หรือไม่? การเปลี่ยนแปลงทั้งหมดที่ยังไม่ได้สำรองจะสูญหาย")) {
      onReset();
      sessionStorage.removeItem('admin_portfolio_verified');
      setIsVerified(false);
      onClose();
    }
  };

  // Helper to update profile fields
  const handleProfileChange = (field: keyof TeacherProfile | string, value: any, isStat = false, isSocial = false) => {
    setEditedData(prev => {
      const updated = { ...prev };
      if (isStat) {
        updated.profile.stats = {
          ...updated.profile.stats,
          [field]: Number(value)
        };
      } else if (isSocial) {
        updated.profile.socials = {
          ...updated.profile.socials,
          [field]: value
        };
      } else {
        updated.profile = {
          ...updated.profile,
          [field]: value
        };
      }
      return updated;
    });
  };

  // Education Helpers
  const handleAddEducation = () => {
    const newEdu: EducationItem = {
      id: `edu-${Date.now()}`,
      degree: "ระดับการศึกษาใหม่",
      major: "สาขาวิชา/วิชาเอก",
      institution: "สถาบันการศึกษา",
      year: "2569"
    };
    setEditedData(prev => ({
      ...prev,
      education: [...(prev.education || []), newEdu]
    }));
  };

  const handleEditEducation = (id: string, field: keyof EducationItem, value: string) => {
    setEditedData(prev => ({
      ...prev,
      education: prev.education.map(edu => edu.id === id ? { ...edu, [field]: value } : edu)
    }));
  };

  const handleDeleteEducation = (id: string) => {
    setEditedData(prev => ({
      ...prev,
      education: prev.education.filter(edu => edu.id !== id)
    }));
  };

  // Award Helpers
  const handleAddAward = () => {
    const newAward: AwardItem = {
      id: `award-${Date.now()}`,
      title: "รางวัลหรือเกียรติยศใหม่",
      issuer: "หน่วยงานที่แต่งตั้งหรือมอบรางวัล",
      year: "2569",
      description: "รายละเอียดการเข้าร่วมกิจกรรมหรือเกณฑ์การประเมินรางวัล",
      imageUrl: ""
    };
    setEditedData(prev => ({
      ...prev,
      awards: [...(prev.awards || []), newAward]
    }));
  };

  const handleEditAward = (id: string, field: keyof AwardItem, value: string) => {
    setEditedData(prev => ({
      ...prev,
      awards: prev.awards.map(aw => aw.id === id ? { ...aw, [field]: value } : aw)
    }));
  };

  const handleDeleteAward = (id: string) => {
    setEditedData(prev => ({
      ...prev,
      awards: prev.awards.filter(aw => aw.id !== id)
    }));
  };

  // Custom Section Helpers
  const handleAddCustomSection = () => {
    const id = `sec-${Date.now()}`;
    const newSec: CustomSection = {
      id,
      title: "หัวข้อใหม่เพิ่มเติม",
      content: "เขียนสรุปรายละเอียดหรือผลงานในส่วนนี้...",
      evidence: []
    };
    setEditedData(prev => {
      const updated = { ...prev };
      updated.customSections = [...(updated.customSections || []), newSec];
      
      // Auto add to nav items
      const hasNav = updated.navItems.some(n => n.id === id);
      if (!hasNav) {
        updated.navItems = [
          ...updated.navItems,
          { id, label: "หัวข้อใหม่เพิ่มเติม", isVisible: true }
        ];
      }
      return updated;
    });
  };

  const handleEditCustomSection = (id: string, field: keyof CustomSection, value: string) => {
    setEditedData(prev => {
      const updated = { ...prev };
      updated.customSections = updated.customSections.map(sec => {
        if (sec.id === id) {
          return { ...sec, [field]: value };
        }
        return sec;
      });

      // Sync name in navItems as well
      if (field === 'title') {
        updated.navItems = updated.navItems.map(nav => 
          nav.id === id ? { ...nav, label: value } : nav
        );
      }
      return updated;
    });
  };

  const handleDeleteCustomSection = (id: string) => {
    if (window.confirm("คุณต้องการลบหัวข้อเนื้อหาและหลักฐานประกอบส่วนนี้ทิ้งใช่หรือไม่?")) {
      setEditedData(prev => ({
        ...prev,
        customSections: prev.customSections.filter(sec => sec.id !== id),
        navItems: prev.navItems.filter(nav => nav.id !== id)
      }));
    }
  };

  const handleAddCustomEvidence = (secId: string) => {
    const newEv: Evidence = {
      name: "เอกสารประกอบหัวข้อใหม่.pdf",
      url: "https://drive.google.com",
      type: "google-drive"
    };
    setEditedData(prev => ({
      ...prev,
      customSections: prev.customSections.map(sec => {
        if (sec.id === secId) {
          return { ...sec, evidence: [...(sec.evidence || []), newEv] };
        }
        return sec;
      })
    }));
  };

  const handleEditCustomEvidence = (secId: string, evIdx: number, field: keyof Evidence, value: string) => {
    setEditedData(prev => ({
      ...prev,
      customSections: prev.customSections.map(sec => {
        if (sec.id === secId) {
          const newEvs = [...sec.evidence];
          newEvs[evIdx] = { ...newEvs[evIdx], [field]: value };
          return { ...sec, evidence: newEvs };
        }
        return sec;
      })
    }));
  };

  const handleDeleteCustomEvidence = (secId: string, evIdx: number) => {
    setEditedData(prev => ({
      ...prev,
      customSections: prev.customSections.map(sec => {
        if (sec.id === secId) {
          return { ...sec, evidence: sec.evidence.filter((_, idx) => idx !== evIdx) };
        }
        return sec;
      })
    }));
  };

  // Nav Items Helpers
  const handleEditNavLabel = (id: string, label: string) => {
    setEditedData(prev => ({
      ...prev,
      navItems: prev.navItems.map(nav => nav.id === id ? { ...nav, label } : nav)
    }));
  };

  const handleToggleNavVisibility = (id: string) => {
    setEditedData(prev => ({
      ...prev,
      navItems: prev.navItems.map(nav => nav.id === id ? { ...nav, isVisible: !nav.isVisible } : nav)
    }));
  };

  // Chart Data Helpers
  const handleAddChartPoint = () => {
    const newPoint: CustomChartDataPoint = {
      id: `point-${Date.now()}`,
      name: "ตัวบ่งชี้สถิติใหม่",
      value: 50,
      unit: "%"
    };
    setEditedData(prev => ({
      ...prev,
      chartData: [...(prev.chartData || []), newPoint]
    }));
  };

  const handleEditChartPoint = (id: string, field: keyof CustomChartDataPoint, value: any) => {
    setEditedData(prev => ({
      ...prev,
      chartData: prev.chartData.map(pt => {
        if (pt.id === id) {
          return { 
            ...pt, 
            [field]: field === 'value' ? Number(value) : value 
          };
        }
        return pt;
      })
    }));
  };

  const handleDeleteChartPoint = (id: string) => {
    setEditedData(prev => ({
      ...prev,
      chartData: prev.chartData.filter(pt => pt.id !== id)
    }));
  };

  // OLD indicator helper routines
  const handleIndicatorChange = (dimId: string, indId: string, field: keyof PAIndicator, value: any) => {
    setEditedData(prev => {
      const updated = { ...prev };
      const dim = updated.dimensions.find(d => d.id === dimId);
      if (dim) {
        const ind = dim.indicators.find(i => i.id === indId);
        if (ind) {
          (ind as any)[field] = value;
        }
      }
      return updated;
    });
  };

  const handleAddEvidence = (dimId: string, indId: string) => {
    const newEv: Evidence = {
      name: "เอกสารหลักสูตร/แผนการสอนใหม่.pdf",
      url: "https://drive.google.com",
      type: "google-drive"
    };
    setEditedData(prev => {
      const updated = { ...prev };
      const dim = updated.dimensions.find(d => d.id === dimId);
      if (dim) {
        const ind = dim.indicators.find(i => i.id === indId);
        if (ind) {
          ind.evidence = [...ind.evidence, newEv];
        }
      }
      return updated;
    });
  };

  const handleDeleteEvidence = (dimId: string, indId: string, evIdx: number) => {
    setEditedData(prev => {
      const updated = { ...prev };
      const dim = updated.dimensions.find(d => d.id === dimId);
      if (dim) {
        const ind = dim.indicators.find(i => i.id === indId);
        if (ind) {
          ind.evidence = ind.evidence.filter((_, idx) => idx !== evIdx);
        }
      }
      return updated;
    });
  };

  const handleEditEvidence = (dimId: string, indId: string, evIdx: number, field: keyof Evidence, value: string) => {
    setEditedData(prev => {
      const updated = { ...prev };
      const dim = updated.dimensions.find(d => d.id === dimId);
      if (dim) {
        const ind = dim.indicators.find(i => i.id === indId);
        if (ind) {
          const ev = { ...ind.evidence[evIdx], [field]: value };
          const newEvs = [...ind.evidence];
          newEvs[evIdx] = ev;
          ind.evidence = newEvs;
        }
      }
      return updated;
    });
  };

  const handleChallengeChange = (field: keyof ChallengeProposal, value: any) => {
    setEditedData(prev => ({
      ...prev,
      challenge: {
        ...prev.challenge,
        [field]: value
      }
    }));
  };

  // Section 2.2 Learner Results helper routines
  const handleLearnerResultsChange = (value: string) => {
    setEditedData(prev => ({
      ...prev,
      learnerResults: {
        description: value,
        evidence: prev.learnerResults?.evidence || []
      }
    }));
  };

  const handleAddLearnerResultsEvidence = () => {
    const newEv: Evidence = {
      name: "เอกสารรายงานคะแนนผู้เรียน.pdf",
      url: "https://drive.google.com",
      type: "document"
    };
    setEditedData(prev => ({
      ...prev,
      learnerResults: {
        description: prev.learnerResults?.description || '',
        evidence: [...(prev.learnerResults?.evidence || []), newEv]
      }
    }));
  };

  const handleEditLearnerResultsEvidence = (evIdx: number, field: keyof Evidence, value: string) => {
    setEditedData(prev => {
      const currentEv = prev.learnerResults?.evidence || [];
      const updatedEv = [...currentEv];
      updatedEv[evIdx] = { ...updatedEv[evIdx], [field]: value };
      return {
        ...prev,
        learnerResults: {
          description: prev.learnerResults?.description || '',
          evidence: updatedEv
        }
      };
    });
  };

  const handleDeleteLearnerResultsEvidence = (evIdx: number) => {
    setEditedData(prev => {
      const currentEv = prev.learnerResults?.evidence || [];
      return {
        ...prev,
        learnerResults: {
          description: prev.learnerResults?.description || '',
          evidence: currentEv.filter((_, idx) => idx !== evIdx)
        }
      };
    });
  };

  return (
    <div className="fixed inset-0 z-50 overflow-hidden flex items-center justify-center bg-slate-950/80 backdrop-blur-sm p-4">
      
      {/* 1. Login Verification Gate */}
      <AnimatePresence mode="wait">
        {!isVerified ? (
          <motion.div 
            initial={{ opacity: 0, scale: 0.92 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.92 }}
            className="w-full max-w-md bg-slate-900 border border-slate-800 rounded-3xl p-8 shadow-2xl space-y-6 relative overflow-hidden"
          >
            {/* Background ambient light */}
            <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-500/10 rounded-full blur-2xl" />
            <div className="absolute bottom-0 left-0 w-32 h-32 bg-teal-500/10 rounded-full blur-2xl" />

            <div className="text-center space-y-2 relative">
              <div className="mx-auto w-12 h-12 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 rounded-2xl flex items-center justify-center">
                <Lock className="w-6 h-6 animate-pulse" />
              </div>
              <h2 className="text-xl font-black text-white">ระบบจัดการหลังบ้าน (Back-Office)</h2>
              <p className="text-xs text-slate-400">กรุณาป้อนรหัสผ่านผู้แลระบบเพื่อยืนยันสิทธิ์การเข้าถึงข้อมูล</p>
            </div>

            <form onSubmit={handleLogin} className="space-y-4 relative">
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-400 uppercase tracking-wider block">Admin Passcode</label>
                <input 
                  type="password"
                  value={passwordInput}
                  onChange={(e) => setPasswordInput(e.target.value)}
                  placeholder="ป้อนรหัสผ่าน (รหัสเริ่มต้นคือ 1234)"
                  className="w-full px-4 py-3 bg-slate-950 border border-slate-800 rounded-xl text-white text-center text-lg tracking-widest focus:outline-none focus:border-emerald-500"
                  autoFocus
                />
              </div>

              {loginError && (
                <motion.div 
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="p-3 bg-rose-500/10 border border-rose-500/20 text-rose-400 text-xs text-center font-semibold rounded-xl flex items-center justify-center gap-1.5"
                >
                  <AlertCircle className="w-4 h-4" />
                  รหัสผ่านผู้ดูแลระบบไม่ถูกต้อง ลองใหม่อีกครั้ง!
                </motion.div>
              )}

              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={onClose}
                  className="flex-1 px-4 py-3 border border-slate-800 text-slate-400 font-bold rounded-xl text-xs hover:bg-slate-850 active:scale-95 transition-all"
                >
                  ยกเลิก/ปิด
                </button>
                <button
                  type="submit"
                  className="flex-1 px-4 py-3 bg-gradient-to-r from-emerald-500 to-teal-500 text-slate-950 font-black rounded-xl text-xs shadow-md shadow-emerald-500/10 active:scale-95 transition-all flex items-center justify-center gap-1.5"
                >
                  เข้าสู่ระบบ
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </form>
          </motion.div>
        ) : (
          
          /* 2. Main Admin Panel Container */
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            className="w-full max-w-6xl h-[92vh] bg-slate-900 border border-slate-850 rounded-3xl flex flex-col overflow-hidden shadow-2xl"
          >
            {/* Panel Header bar */}
            <div className="p-4 sm:p-5 border-b border-slate-850 flex items-center justify-between bg-slate-950">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-emerald-500/10 rounded-xl text-emerald-400 border border-emerald-500/20">
                  <Cpu className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-sm sm:text-base font-black text-white">ระบบจัดการหลังบ้านพอร์ตโฟลิโอ วPA</h2>
                  <p className="text-[10px] text-slate-450 font-mono">Teacher: {editedData.profile.name}</p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={handleSaveData}
                  disabled={isSaving}
                  className={`px-4 py-2 bg-gradient-to-r from-emerald-500 to-teal-600 hover:opacity-90 text-slate-950 text-xs font-black rounded-xl shadow-md active:scale-95 transition-all flex items-center gap-1.5 cursor-pointer ${isSaving ? 'opacity-50 cursor-not-allowed' : ''}`}
                >
                  {isSaving ? (
                    <span className="w-3.5 h-3.5 border-2 border-slate-950 border-t-transparent rounded-full animate-spin" />
                  ) : (
                    <Save className="w-3.5 h-3.5" />
                  )}
                  {isSaving ? 'กำลังบันทึก...' : 'บันทึกข้อมูล'}
                </button>
                
                <button
                  onClick={handleLogout}
                  className="p-2 border border-slate-800 text-slate-400 hover:text-white rounded-xl hover:bg-slate-900"
                  title="ออกจากระบบจัดการหลังบ้าน"
                >
                  <LogOut className="w-4 h-4" />
                </button>

                <button
                  onClick={onClose}
                  className="p-2 border border-slate-800 text-slate-400 hover:text-white rounded-xl hover:bg-slate-900"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Panel Body Workspace */}
            <div className="flex-1 flex flex-col md:flex-row overflow-hidden bg-slate-900">
              
              {/* Sidebar Tabs control */}
              <div className="w-full md:w-60 border-r border-slate-850 bg-slate-950 overflow-y-auto flex md:flex-col gap-1 p-2 md:p-3 scrollbar-none">
                <div className="hidden md:block pb-2 mb-2 px-3 border-b border-slate-850">
                  <span className="text-[10px] font-bold font-mono text-slate-500 tracking-widest uppercase">Editor Sections</span>
                </div>
                {[
                  { id: 'profile', label: 'ข้อมูลส่วนตัว/การศึกษา', icon: <User className="w-4 h-4" /> },
                  { id: 'dimensions', label: 'ส่วนที่ 1: มาตรฐานตำแหน่ง', icon: <Compass className="w-4 h-4" /> },
                  { id: 'challenge', label: 'ส่วนที่ 2: ประเด็นท้าทาย & ผลสัมฤทธิ์', icon: <GraduationCap className="w-4 h-4" /> },
                  { id: 'awards', label: 'รางวัลที่ภาคภูมิใจ', icon: <Award className="w-4 h-4" /> },
                  { id: 'custom-sections', label: 'เพิ่ม/ลบ หัวข้อเนื้อหา', icon: <Layers className="w-4 h-4" /> },
                  { id: 'graphs', label: 'จัดการกราฟตัวเลข', icon: <BarChart3 className="w-4 h-4" /> },
                  { id: 'nav', label: 'จัดการเมนูนำทาง (Nav)', icon: <AlignJustify className="w-4 h-4" /> },
                  { id: 'gdrive', label: 'วิธีที่ 2: เซิร์ฟเวอร์ + Google Drive', icon: <Cloud className="w-4 h-4 text-emerald-400" /> },
                  { id: 'firebase', label: 'วิธีที่ 1: Firebase Firestore', icon: <Flame className="w-4 h-4 text-amber-400" /> },
                  { id: 'backup', label: 'รหัสผ่าน & สำรองข้อมูล', icon: <Key className="w-4 h-4" /> },
                ].map((tab) => (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id as TabType)}
                    className={`flex items-center gap-2 px-3 py-2.5 rounded-xl text-xs font-bold transition-all whitespace-nowrap md:w-full cursor-pointer ${
                      activeTab === tab.id
                        ? 'bg-emerald-500 text-slate-950 shadow shadow-emerald-500/10'
                        : 'text-slate-400 hover:text-white hover:bg-slate-900'
                    }`}
                  >
                    {tab.icon}
                    <span>{tab.label}</span>
                  </button>
                ))}
              </div>

              {/* Main Content Fields Editor Workspace */}
              <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-6">
                
                {/* 2.0 Tab FIREBASE CLOUD FIRESTORE */}
                {activeTab === 'firebase' && (
                  <div className="space-y-6">
                    <div className="border-b border-slate-800 pb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                      <div>
                        <div className="flex items-center gap-2">
                          <Flame className="w-5 h-5 text-amber-500" />
                          <h3 className="text-base font-black text-white">Firebase Cloud Firestore</h3>
                        </div>
                        <p className="text-xs text-slate-400 mt-1">
                          จัดเก็บข้อมูลพอร์ตโฟลิโอบนคลาวด์ถาวร พร้อมระบบ Real-time Sync แสดงผลทันทีโดยไม่ต้องรีเฟรชหน้าเว็บ
                        </p>
                      </div>

                      {/* Connection status badge */}
                      <div className="flex items-center">
                        {isFirebaseConfigured() ? (
                          <span className="px-3 py-1.5 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-bold rounded-xl flex items-center gap-1.5">
                            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                            Firestore พร้อมใช้งาน
                          </span>
                        ) : (
                          <span className="px-3 py-1.5 bg-amber-500/10 border border-amber-500/20 text-amber-400 text-xs font-bold rounded-xl flex items-center gap-1.5">
                            <AlertCircle className="w-3.5 h-3.5" />
                            ใช้อยู่กับ Server Storage
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Status Message Alert */}
                    {firebaseStatusMsg && (
                      <div className={`p-4 rounded-2xl text-xs font-medium border flex items-start gap-2.5 ${
                        firebaseStatusMsg.type === 'success' ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300' :
                        firebaseStatusMsg.type === 'error' ? 'bg-rose-500/10 border-rose-500/30 text-rose-300' :
                        'bg-slate-800/80 border-slate-700 text-slate-300'
                      }`}>
                        {firebaseStatusMsg.type === 'success' && <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />}
                        {firebaseStatusMsg.type === 'error' && <AlertCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />}
                        {firebaseStatusMsg.type === 'info' && <Flame className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />}
                        <div className="flex-1">{firebaseStatusMsg.text}</div>
                      </div>
                    )}

                    {/* Firebase Credentials Form */}
                    <div className="bg-slate-950 border border-slate-800 rounded-2xl p-5 space-y-4">
                      <div className="flex items-center justify-between border-b border-slate-850 pb-3">
                        <h4 className="text-xs font-black text-white uppercase tracking-wider flex items-center gap-2">
                          <Database className="w-4 h-4 text-emerald-400" />
                          ตั้งค่า Firebase Web App Credentials
                        </h4>
                        <span className="text-[10px] text-slate-500 font-mono">Collection: portfolio / Doc: teacher_pa</span>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div className="space-y-1.5">
                          <label className="text-xs font-bold text-slate-400 uppercase tracking-wide">API Key <span className="text-rose-400">*</span></label>
                          <input 
                            type="text"
                            value={firebaseInputs.apiKey}
                            onChange={(e) => setFirebaseInputs({ ...firebaseInputs, apiKey: e.target.value })}
                            placeholder="AIzaSy..."
                            className="w-full px-3.5 py-2.5 bg-slate-900 border border-slate-800 rounded-xl text-xs text-white font-mono focus:outline-none focus:border-emerald-500"
                          />
                        </div>

                        <div className="space-y-1.5">
                          <label className="text-xs font-bold text-slate-400 uppercase tracking-wide">Project ID <span className="text-rose-400">*</span></label>
                          <input 
                            type="text"
                            value={firebaseInputs.projectId}
                            onChange={(e) => setFirebaseInputs({ ...firebaseInputs, projectId: e.target.value })}
                            placeholder="my-portfolio-app"
                            className="w-full px-3.5 py-2.5 bg-slate-900 border border-slate-800 rounded-xl text-xs text-white font-mono focus:outline-none focus:border-emerald-500"
                          />
                        </div>

                        <div className="space-y-1.5">
                          <label className="text-xs font-bold text-slate-400 uppercase tracking-wide">Auth Domain</label>
                          <input 
                            type="text"
                            value={firebaseInputs.authDomain}
                            onChange={(e) => setFirebaseInputs({ ...firebaseInputs, authDomain: e.target.value })}
                            placeholder="my-portfolio-app.firebaseapp.com"
                            className="w-full px-3.5 py-2.5 bg-slate-900 border border-slate-800 rounded-xl text-xs text-white font-mono focus:outline-none focus:border-emerald-500"
                          />
                        </div>

                        <div className="space-y-1.5">
                          <label className="text-xs font-bold text-slate-400 uppercase tracking-wide">Storage Bucket</label>
                          <input 
                            type="text"
                            value={firebaseInputs.storageBucket}
                            onChange={(e) => setFirebaseInputs({ ...firebaseInputs, storageBucket: e.target.value })}
                            placeholder="my-portfolio-app.appspot.com"
                            className="w-full px-3.5 py-2.5 bg-slate-900 border border-slate-800 rounded-xl text-xs text-white font-mono focus:outline-none focus:border-emerald-500"
                          />
                        </div>

                        <div className="space-y-1.5">
                          <label className="text-xs font-bold text-slate-400 uppercase tracking-wide">Messaging Sender ID</label>
                          <input 
                            type="text"
                            value={firebaseInputs.messagingSenderId}
                            onChange={(e) => setFirebaseInputs({ ...firebaseInputs, messagingSenderId: e.target.value })}
                            placeholder="1234567890"
                            className="w-full px-3.5 py-2.5 bg-slate-900 border border-slate-800 rounded-xl text-xs text-white font-mono focus:outline-none focus:border-emerald-500"
                          />
                        </div>

                        <div className="space-y-1.5">
                          <label className="text-xs font-bold text-slate-400 uppercase tracking-wide">App ID</label>
                          <input 
                            type="text"
                            value={firebaseInputs.appId}
                            onChange={(e) => setFirebaseInputs({ ...firebaseInputs, appId: e.target.value })}
                            placeholder="1:1234567890:web:abc123def456"
                            className="w-full px-3.5 py-2.5 bg-slate-900 border border-slate-800 rounded-xl text-xs text-white font-mono focus:outline-none focus:border-emerald-500"
                          />
                        </div>
                      </div>

                      {/* Action buttons */}
                      <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-slate-850">
                        <div className="flex gap-2">
                          <button
                            type="button"
                            onClick={handleSaveFirebaseConfig}
                            className="px-4 py-2.5 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black rounded-xl text-xs transition-all active:scale-95 flex items-center gap-1.5 cursor-pointer"
                          >
                            <Save className="w-4 h-4" />
                            บันทึกการตั้งค่า Firebase
                          </button>

                          <button
                            type="button"
                            onClick={handleTestFirebaseConnection}
                            disabled={isTestingFirebase}
                            className="px-4 py-2.5 bg-slate-800 hover:bg-slate-700 text-white font-bold rounded-xl text-xs transition-all active:scale-95 flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                          >
                            {isTestingFirebase ? (
                              <span className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                            ) : (
                              <Database className="w-4 h-4 text-emerald-400" />
                            )}
                            ทดสอบการเชื่อมต่อ
                          </button>
                        </div>

                        {getFirebaseConfig() && (
                          <button
                            type="button"
                            onClick={handleClearFirebaseConfig}
                            className="px-3.5 py-2 bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 font-bold rounded-xl text-xs transition-all active:scale-95 flex items-center gap-1.5"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            ลบการตั้งค่า
                          </button>
                        )}
                      </div>
                    </div>

                    {/* How-to Guide Card */}
                    <div className="p-5 bg-slate-950/60 border border-slate-850 rounded-2xl space-y-3">
                      <h4 className="text-xs font-black text-amber-400 uppercase tracking-wider flex items-center gap-2">
                        <HelpCircle className="w-4 h-4" />
                        วิธีรับคีย์ Firebase Configuration จาก Google Firebase Console
                      </h4>
                      <ol className="list-decimal list-inside space-y-1.5 text-xs text-slate-300 leading-relaxed">
                        <li>ไปที่เว็บไซต์ <a href="https://console.firebase.google.com" target="_blank" rel="noreferrer" className="text-emerald-400 hover:underline inline-flex items-center gap-1 font-bold">Firebase Console <Link className="w-3 h-3" /></a> แล้วสร้างโปรเจกต์ใหม่</li>
                        <li>สร้าง <strong className="text-white">Firestore Database</strong> และตั้งค่า Security Rules ให้เปิดอ่าน/เขียนได้</li>
                        <li>ไปที่ <strong className="text-white">Project Settings</strong> -&gt; หัวข้อ <strong className="text-white">Your apps</strong> -&gt; เลือก <strong className="text-white">Web App (Icon &lt;/&gt;)</strong></li>
                        <li>คัดลอกค่าในวัตถุ <code className="bg-slate-900 px-1.5 py-0.5 rounded text-amber-300 font-mono">firebaseConfig</code> มาวางลงในช่องด้านบนแล้วกด <strong className="text-emerald-400">บันทึกการตั้งค่า</strong></li>
                      </ol>
                    </div>
                  </div>
                )}

                {/* 2.1 Tab PROFILE, EDUCATION, SOCIALS */}
                {activeTab === 'profile' && (
                  <div className="space-y-6">
                    <div className="border-b border-slate-800 pb-4">
                      <h3 className="text-base font-black text-white">ข้อมูลส่วนตัวและประวัติการศึกษา</h3>
                      <p className="text-xs text-slate-400">แก้ไขประวัติทั่วไป สังกัด ผลงานเบื้องต้น ประวัติการเรียนรู้ และช่องทางการติดต่อ</p>
                    </div>

                    {/* Profile Fields Group */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="space-y-1.5">
                        <label className="text-xs font-bold text-slate-400 uppercase tracking-wide">ชื่อ - นามสกุลครู</label>
                        <input 
                          type="text"
                          value={editedData.profile.name}
                          onChange={(e) => handleProfileChange('name', e.target.value)}
                          className="w-full px-4 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white focus:outline-none focus:border-emerald-500"
                        />
                      </div>
                      <div className="space-y-1.5">
                        <label className="text-xs font-bold text-slate-400 uppercase tracking-wide">วิทยฐานะ / ตำแหน่ง</label>
                        <input 
                          type="text"
                          value={editedData.profile.position}
                          onChange={(e) => handleProfileChange('position', e.target.value)}
                          className="w-full px-4 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white focus:outline-none focus:border-emerald-500"
                        />
                      </div>
                      <div className="space-y-1.5">
                        <label className="text-xs font-bold text-slate-400 uppercase tracking-wide">โรงเรียน / สถานศึกษา</label>
                        <input 
                          type="text"
                          value={editedData.profile.school}
                          onChange={(e) => handleProfileChange('school', e.target.value)}
                          className="w-full px-4 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white focus:outline-none focus:border-emerald-500"
                        />
                      </div>
                      <div className="space-y-1.5">
                        <label className="text-xs font-bold text-slate-400 uppercase tracking-wide">กลุ่มสาระการเรียนรู้</label>
                        <input 
                          type="text"
                          value={editedData.profile.department}
                          onChange={(e) => handleProfileChange('department', e.target.value)}
                          className="w-full px-4 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white focus:outline-none focus:border-emerald-500"
                        />
                      </div>
                      <div className="space-y-1.5">
                        <label className="text-xs font-bold text-slate-400 uppercase tracking-wide">ลิงก์รูปโปรไฟล์ (URL)</label>
                        <input 
                          type="text"
                          value={editedData.profile.profileImage}
                          onChange={(e) => handleProfileChange('profileImage', e.target.value)}
                          className="w-full px-4 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white focus:outline-none focus:border-emerald-500"
                        />
                      </div>
                      <div className="space-y-1.5">
                        <label className="text-xs font-bold text-slate-400 uppercase tracking-wide">ปีการศึกษาที่จัดทำข้อตกลง</label>
                        <input 
                          type="text"
                          value={editedData.profile.academicYear}
                          onChange={(e) => handleProfileChange('academicYear', e.target.value)}
                          className="w-full px-4 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white focus:outline-none focus:border-emerald-500"
                        />
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-xs font-bold text-slate-400 uppercase tracking-wide">ประวัติความเป็นมาและผลสัมฤทธิ์เด่น (Bio)</label>
                      <textarea 
                        rows={4}
                        value={editedData.profile.bio || ''}
                        onChange={(e) => handleProfileChange('bio', e.target.value)}
                        placeholder="แนะนำตนเองหรือสรุปวิสัยทัศน์ความเป็นครู..."
                        className="w-full px-4 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white focus:outline-none focus:border-emerald-500 whitespace-pre-wrap"
                      />
                    </div>

                    {/* Socials Subsections */}
                    <div className="border-t border-slate-800 pt-5 space-y-4">
                      <h4 className="text-xs font-extrabold text-white uppercase tracking-wider">ช่องทางติดต่อครูผู้สอน</h4>
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                        <div className="space-y-1.5">
                          <label className="text-[10px] font-bold text-slate-500 uppercase">เบอร์โทรศัพท์</label>
                          <input 
                            type="text"
                            value={editedData.profile.socials.phone || ''}
                            onChange={(e) => handleProfileChange('phone', e.target.value, false, true)}
                            className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-xs text-white focus:outline-none focus:border-emerald-500"
                          />
                        </div>
                        <div className="space-y-1.5">
                          <label className="text-[10px] font-bold text-slate-500 uppercase">อีเมล</label>
                          <input 
                            type="text"
                            value={editedData.profile.socials.email || ''}
                            onChange={(e) => handleProfileChange('email', e.target.value, false, true)}
                            className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-xs text-white focus:outline-none focus:border-emerald-500"
                          />
                        </div>
                        <div className="space-y-1.5">
                          <label className="text-[10px] font-bold text-slate-500 uppercase">เว็บไซต์ส่วนตัว/บทเรียน</label>
                          <input 
                            type="text"
                            value={editedData.profile.socials.website || ''}
                            onChange={(e) => handleProfileChange('website', e.target.value, false, true)}
                            className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-xs text-white focus:outline-none focus:border-emerald-500"
                          />
                        </div>
                      </div>
                    </div>

                    {/* EDUCATION HISTORY EDITOR */}
                    <div className="border-t border-slate-800 pt-5 space-y-4">
                      <div className="flex items-center justify-between">
                        <h4 className="text-xs font-extrabold text-white uppercase tracking-wider flex items-center gap-1.5">
                          <GraduationCap className="w-4 h-4 text-emerald-400" />
                          ประวัติการศึกษา ({editedData.education?.length || 0})
                        </h4>
                        <button
                          type="button"
                          onClick={handleAddEducation}
                          className="px-3 py-1.5 bg-emerald-500/10 border border-emerald-500/25 text-emerald-400 text-[10px] font-bold rounded-lg hover:bg-emerald-500/20 flex items-center gap-1 cursor-pointer"
                        >
                          <Plus className="w-3 h-3" />
                          เพิ่มประวัติการศึกษา
                        </button>
                      </div>

                      {(!editedData.education || editedData.education.length === 0) ? (
                        <p className="text-xs text-slate-500 py-3 text-center bg-slate-950 rounded-xl">ไม่มีข้อมูลประวัติการศึกษา คลิกปุ่มเพิ่มประวัติการศึกษาเพื่อสร้างข้อมูล</p>
                      ) : (
                        <div className="space-y-4">
                          {editedData.education.map((edu, index) => (
                            <div 
                              key={edu.id || index}
                              className="p-4 bg-slate-950 rounded-2xl border border-slate-800 relative space-y-3"
                            >
                              <button
                                type="button"
                                onClick={() => handleDeleteEducation(edu.id)}
                                className="absolute top-3 right-3 p-1.5 text-slate-500 hover:text-rose-500 rounded-lg hover:bg-slate-900"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>

                              <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 pr-8">
                                <div className="sm:col-span-5 space-y-1">
                                  <label className="text-[10px] font-bold text-slate-500">ระดับการศึกษา / วุฒิบัตร (Degree)</label>
                                  <input 
                                    type="text"
                                    value={edu.degree}
                                    onChange={(e) => handleEditEducation(edu.id, 'degree', e.target.value)}
                                    className="w-full px-3 py-2 bg-slate-900 border border-slate-800 rounded-lg text-xs text-white focus:outline-none"
                                  />
                                </div>
                                <div className="sm:col-span-4 space-y-1">
                                  <label className="text-[10px] font-bold text-slate-500">วิชาเอก / สาขา (Major)</label>
                                  <input 
                                    type="text"
                                    value={edu.major}
                                    onChange={(e) => handleEditEducation(edu.id, 'major', e.target.value)}
                                    className="w-full px-3 py-2 bg-slate-900 border border-slate-800 rounded-lg text-xs text-white focus:outline-none"
                                  />
                                </div>
                                <div className="sm:col-span-2 space-y-1">
                                  <label className="text-[10px] font-bold text-slate-500">สถาบัน (Institution)</label>
                                  <input 
                                    type="text"
                                    value={edu.institution}
                                    onChange={(e) => handleEditEducation(edu.id, 'institution', e.target.value)}
                                    className="w-full px-3 py-2 bg-slate-900 border border-slate-800 rounded-lg text-xs text-white focus:outline-none"
                                  />
                                </div>
                                <div className="sm:col-span-1 space-y-1">
                                  <label className="text-[10px] font-bold text-slate-500">ปี พ.ศ.</label>
                                  <input 
                                    type="text"
                                    value={edu.year}
                                    onChange={(e) => handleEditEducation(edu.id, 'year', e.target.value)}
                                    className="w-full px-2 py-2 bg-slate-900 border border-slate-800 rounded-lg text-xs text-white text-center focus:outline-none"
                                  />
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>

                  </div>
                )}

                {/* 2.2 Tab DIMENSIONS / 15 Indicators */}
                {activeTab === 'dimensions' && (
                  <div className="space-y-8">
                    <div className="border-b border-slate-800 pb-4">
                      <h3 className="text-base font-black text-white">ส่วนที่ 1: ข้อตกลงในการพัฒนางานตามมาตรฐานตำแหน่ง</h3>
                      <p className="text-xs text-slate-400">ระบุรายละเอียดการบันทึกคะแนนสะสม และ อัปโหลดหลักฐานเอกสารแนบรายตัวชี้วัด (15 ตัวชี้วัด วPA)</p>
                    </div>

                    {editedData.dimensions.map((dim) => (
                      <div key={dim.id} className="space-y-4 p-5 bg-slate-950 border border-slate-850 rounded-3xl">
                        <div className="border-b border-slate-800 pb-2">
                          <h4 className="text-sm font-bold text-emerald-400">{dim.title}</h4>
                        </div>

                        <div className="space-y-6 pt-2">
                          {dim.indicators.map((ind) => (
                            <div key={ind.id} className="p-4 bg-slate-900/60 rounded-2xl border border-slate-800 relative space-y-3">
                              
                              {/* Indicator Header */}
                              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-800 pb-2">
                                <div className="flex items-baseline gap-1.5">
                                  <span className="text-emerald-400 font-black text-sm">{ind.id}</span>
                                  <span className="text-xs font-black text-white">{ind.name}</span>
                                </div>

                                {/* Score Slider field */}
                                <div className="flex items-center gap-3">
                                  <span className="text-[10px] font-bold text-slate-450">ผลประเมินตนเอง:</span>
                                  <div className="flex items-center gap-1.5 bg-slate-950 border border-slate-850 rounded-xl p-1 px-2">
                                    {[1, 2, 3, 4].map((scoreValue) => (
                                      <button
                                        type="button"
                                        key={scoreValue}
                                        onClick={() => handleIndicatorChange(dim.id, ind.id, 'score', scoreValue)}
                                        className={`w-5 h-5 rounded-md text-[10px] font-extrabold transition-all cursor-pointer ${
                                          ind.score === scoreValue
                                            ? 'bg-emerald-500 text-slate-950 font-black'
                                            : 'text-slate-400 hover:text-white'
                                        }`}
                                      >
                                        {scoreValue}
                                      </button>
                                    ))}
                                    <span className="text-[10px] font-mono font-bold text-emerald-400 ml-1.5">{ind.score} คะแนน</span>
                                  </div>
                                </div>
                              </div>

                              {/* Description Textarea */}
                              <div className="space-y-1.5">
                                <label className="text-[10px] font-bold text-slate-550 block">สรุปการดำเนินงานและผลลัพธ์ (Description)</label>
                                <textarea 
                                  rows={3}
                                  value={ind.description}
                                  onChange={(e) => handleIndicatorChange(dim.id, ind.id, 'description', e.target.value)}
                                  className="w-full px-3 py-2 bg-slate-950 border border-slate-850 rounded-xl text-xs text-slate-200 focus:outline-none"
                                />
                              </div>

                              {/* Evidence attachments editor inside indicator */}
                              <div className="space-y-2 pt-2">
                                <div className="flex items-center justify-between">
                                  <span className="text-[10px] font-bold text-slate-450">ลิงก์ / เอกสารประกอบการปฏิบัติภารกิจ</span>
                                  <button
                                    type="button"
                                    onClick={() => handleAddEvidence(dim.id, ind.id)}
                                    className="text-[10px] font-bold text-emerald-400 hover:text-emerald-300 flex items-center gap-1"
                                  >
                                    <Plus className="w-3 h-3" />
                                    เพิ่มหลักฐานประกอบ
                                  </button>
                                </div>

                                {ind.evidence.length === 0 ? (
                                  <p className="text-[11px] text-slate-550 italic py-1">ยังไม่มีการเพิ่มเอกสารหลักฐานอ้างอิง</p>
                                ) : (
                                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                                    {ind.evidence.map((ev, evIdx) => (
                                      <div key={evIdx} className="p-3 bg-slate-950 rounded-xl border border-slate-850 space-y-2 relative">
                                        <button
                                          type="button"
                                          onClick={() => handleDeleteEvidence(dim.id, ind.id, evIdx)}
                                          className="absolute top-2 right-2 p-1 text-slate-500 hover:text-rose-450 hover:bg-slate-900 rounded"
                                        >
                                          <Trash2 className="w-3.5 h-3.5" />
                                        </button>

                                        <div className="space-y-1">
                                          <label className="text-[9px] font-bold text-slate-500 block">ชื่อเอกสารอ้างอิง</label>
                                          <input 
                                            type="text"
                                            value={ev.name}
                                            onChange={(e) => handleEditEvidence(dim.id, ind.id, evIdx, 'name', e.target.value)}
                                            className="w-full px-2 py-1 bg-slate-900 border border-slate-800 rounded-md text-[10px] text-white focus:outline-none"
                                          />
                                        </div>

                                        <div className="grid grid-cols-2 gap-2">
                                          <div className="space-y-1">
                                            <label className="text-[9px] font-bold text-slate-500 block">ลิงก์เอกสาร (URL)</label>
                                            <input 
                                              type="text"
                                              value={ev.url}
                                              onChange={(e) => handleEditEvidence(dim.id, ind.id, evIdx, 'url', e.target.value)}
                                              className="w-full px-2 py-1 bg-slate-900 border border-slate-800 rounded-md text-[10px] text-white focus:outline-none"
                                            />
                                          </div>
                                          <div className="space-y-1">
                                            <label className="text-[9px] font-bold text-slate-500 block">ประเภทไฟล์</label>
                                            <select
                                              value={ev.type}
                                              onChange={(e) => handleEditEvidence(dim.id, ind.id, evIdx, 'type', e.target.value as any)}
                                              className="w-full px-1.5 py-1 bg-slate-900 border border-slate-800 rounded-md text-[10px] text-white focus:outline-none"
                                            >
                                              <option value="google-drive">Google Drive</option>
                                              <option value="document">เอกสาร (.docx/.pdf)</option>
                                              <option value="youtube">YouTube Video</option>
                                              <option value="image">รูปภาพ / อัลบั้ม</option>
                                              <option value="website">เว็บไซต์ทั่วไป</option>
                                            </select>
                                          </div>
                                        </div>
                                      </div>
                                    ))}
                                  </div>
                                )}
                              </div>

                            </div>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {/* 2.3 Tab CHALLENGE & LEARNER RESULTS */}
                {activeTab === 'challenge' && (
                  <div className="space-y-8">
                    <div className="border-b border-slate-800 pb-4">
                      <h3 className="text-base font-black text-white">ส่วนที่ 2: ข้อตกลงในการพัฒนางานที่เป็นประเด็นท้าทาย</h3>
                      <p className="text-xs text-slate-400">แก้ไขเป้าหมาย นวัตกรรม วิธีดำเนินการ ตลอดจนสถิติผลลัพธ์ที่ตอบสนองผู้เรียนเชิงปริมาณ/เชิงคุณภาพ (2.1 และ 2.2)</p>
                    </div>

                    {/* Section 2.1: Challenge Proposal fields */}
                    <div className="p-5 bg-slate-950 border border-slate-850 rounded-3xl space-y-4">
                      <div className="border-b border-slate-800 pb-2">
                        <h4 className="text-sm font-bold text-emerald-400">ส่วนที่ 2.1: ประเด็นท้าทายในการพัฒนานวัตกรรมผู้เรียน</h4>
                      </div>

                      <div className="space-y-4 pt-1">
                        <div className="space-y-1.5">
                          <label className="text-xs font-bold text-slate-400 uppercase tracking-wide">ชื่อเรื่องประเด็นท้าทาย</label>
                          <input 
                            type="text"
                            value={editedData.challenge.title}
                            onChange={(e) => handleChallengeChange('title', e.target.value)}
                            className="w-full px-4 py-2.5 bg-slate-900 border border-slate-800 rounded-xl text-xs text-white focus:outline-none focus:border-emerald-500"
                          />
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          <div className="space-y-1.5">
                            <label className="text-xs font-bold text-slate-400 uppercase tracking-wide">สภาพปัญหาของการจัดการเรียนรู้</label>
                            <textarea 
                              rows={4}
                              value={editedData.challenge.background}
                              onChange={(e) => handleChallengeChange('background', e.target.value)}
                              className="w-full px-4 py-2.5 bg-slate-900 border border-slate-800 rounded-xl text-xs text-white focus:outline-none focus:border-emerald-500"
                            />
                          </div>
                          <div className="space-y-1.5">
                            <label className="text-xs font-bold text-slate-400 uppercase tracking-wide">วิธีดำเนินการแก้ปัญหาและพัฒนา</label>
                            <textarea 
                              rows={4}
                              value={editedData.challenge.methodology}
                              onChange={(e) => handleChallengeChange('methodology', e.target.value)}
                              className="w-full px-4 py-2.5 bg-slate-900 border border-slate-800 rounded-xl text-xs text-white focus:outline-none focus:border-emerald-500"
                            />
                          </div>
                          <div className="space-y-1.5">
                            <label className="text-xs font-bold text-slate-400 uppercase tracking-wide">ผลลัพธ์การเรียนรู้เชิงปริมาณ</label>
                            <textarea 
                              rows={3}
                              value={editedData.challenge.resultsQuantitative}
                              onChange={(e) => handleChallengeChange('resultsQuantitative', e.target.value)}
                              className="w-full px-4 py-2.5 bg-slate-900 border border-slate-800 rounded-xl text-xs text-white focus:outline-none focus:border-emerald-500"
                            />
                          </div>
                          <div className="space-y-1.5">
                            <label className="text-xs font-bold text-slate-400 uppercase tracking-wide">ผลลัพธ์การเรียนรู้เชิงคุณภาพ</label>
                            <textarea 
                              rows={3}
                              value={editedData.challenge.resultsQualitative}
                              onChange={(e) => handleChallengeChange('resultsQualitative', e.target.value)}
                              className="w-full px-4 py-2.5 bg-slate-900 border border-slate-800 rounded-xl text-xs text-white focus:outline-none focus:border-emerald-500"
                            />
                          </div>
                        </div>

                        <div className="p-4 bg-slate-900 rounded-2xl space-y-2 border border-slate-800">
                          <div className="flex justify-between items-center text-xs">
                            <span className="font-bold text-slate-450">ความคืบหน้าโครงการประเด็นท้าทาย:</span>
                            <span className="font-mono font-bold text-emerald-400">{editedData.challenge.progress}% สำเร็จ</span>
                          </div>
                          <input 
                            type="range"
                            min="0"
                            max="100"
                            value={editedData.challenge.progress}
                            onChange={(e) => handleChallengeChange('progress', Number(e.target.value))}
                            className="w-full h-1.5 bg-slate-950 rounded-lg appearance-none cursor-pointer accent-emerald-500"
                          />
                        </div>
                      </div>
                    </div>

                    {/* Section 2.2: Learner Results edit box */}
                    <div className="p-5 bg-slate-950 border border-slate-850 rounded-3xl space-y-4">
                      <div className="border-b border-slate-800 pb-2">
                        <h4 className="text-sm font-bold text-emerald-400">ส่วนที่ 2.2: ผลลัพธ์การเรียนรู้ที่เกิดขึ้นจริงแก่ผู้เรียน</h4>
                      </div>

                      <div className="space-y-3 pt-1">
                        <div className="space-y-1.5">
                          <label className="text-xs font-bold text-slate-400 uppercase tracking-wide">สรุปผลสัมฤทธิ์ปลายทางและทักษะที่ผู้เรียนพัฒนาได้ (Description)</label>
                          <textarea 
                            rows={4}
                            value={editedData.learnerResults?.description || ''}
                            onChange={(e) => handleLearnerResultsChange(e.target.value)}
                            placeholder="ระบุตัวสถิติสะสม เช่น คะแนนผู้เรียนเพิ่มขึ้นร้อยละเท่าไหร่ ความพึงพอใจ ทักษะการปฏิบัติงานที่เกิดขึ้น..."
                            className="w-full px-4 py-2.5 bg-slate-900 border border-slate-800 rounded-xl text-xs text-white focus:outline-none focus:border-emerald-500"
                          />
                        </div>

                        {/* Evidence attachments for Learner Results */}
                        <div className="space-y-3 pt-2">
                          <div className="flex items-center justify-between">
                            <h5 className="text-[10px] font-extrabold text-slate-450 uppercase tracking-wider">เอกสารหลักฐานประกอบความสำเร็จผู้เรียน</h5>
                            <button
                              type="button"
                              onClick={handleAddLearnerResultsEvidence}
                              className="text-[10px] font-bold text-emerald-400 hover:text-emerald-300 flex items-center gap-1 cursor-pointer"
                            >
                              <Plus className="w-3 h-3" />
                              เพิ่มหลักฐานผู้เรียน
                            </button>
                          </div>

                          {(!editedData.learnerResults?.evidence || editedData.learnerResults.evidence.length === 0) ? (
                            <p className="text-[11px] text-slate-500 py-2 italic text-center bg-slate-900 rounded-lg">ยังไม่มีการเพิ่มเอกสารหลักฐานอ้างอิง</p>
                          ) : (
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                              {editedData.learnerResults.evidence.map((ev, evIdx) => (
                                <div key={evIdx} className="p-3 bg-slate-900 rounded-xl border border-slate-800 space-y-2 relative">
                                  <button
                                    type="button"
                                    onClick={() => handleDeleteLearnerResultsEvidence(evIdx)}
                                    className="absolute top-2 right-2 p-1 text-slate-500 hover:text-rose-450 hover:bg-slate-950 rounded"
                                  >
                                    <Trash2 className="w-3.5 h-3.5" />
                                  </button>

                                  <div className="space-y-1">
                                    <label className="text-[9px] font-bold text-slate-500 block">ชื่อชื่อรายงาน/หลักฐานผู้เรียน</label>
                                    <input 
                                      type="text"
                                      value={ev.name}
                                      onChange={(e) => handleEditLearnerResultsEvidence(evIdx, 'name', e.target.value)}
                                      className="w-full px-2 py-1 bg-slate-950 border border-slate-800 rounded-md text-[10px] text-white"
                                    />
                                  </div>

                                  <div className="grid grid-cols-2 gap-2">
                                    <div className="space-y-1">
                                      <label className="text-[9px] font-bold text-slate-500 block">ลิงก์แนบ (URL)</label>
                                      <input 
                                        type="text"
                                        value={ev.url}
                                        onChange={(e) => handleEditLearnerResultsEvidence(evIdx, 'url', e.target.value)}
                                        className="w-full px-2 py-1 bg-slate-950 border border-slate-800 rounded-md text-[10px] text-white"
                                      />
                                    </div>
                                    <div className="space-y-1">
                                      <label className="text-[9px] font-bold text-slate-500 block">ประเภทไฟล์</label>
                                      <select
                                        value={ev.type}
                                        onChange={(e) => handleEditLearnerResultsEvidence(evIdx, 'type', e.target.value as any)}
                                        className="w-full px-1.5 py-1 bg-slate-955 border border-slate-800 rounded-md text-[10px] text-white"
                                      >
                                        <option value="google-drive">Google Drive</option>
                                        <option value="document">เอกสาร (.pdf/.docx)</option>
                                        <option value="youtube">YouTube</option>
                                        <option value="image">รูปภาพประกอบ</option>
                                      </select>
                                    </div>
                                  </div>
                                </div>
                              ))}
                            </div>
                          )}
                        </div>

                      </div>
                    </div>

                  </div>
                )}

                {/* 2.4 Tab PROUD AWARDS */}
                {activeTab === 'awards' && (
                  <div className="space-y-6">
                    <div className="border-b border-slate-800 pb-4 flex items-center justify-between">
                      <div>
                        <h3 className="text-base font-black text-white">รางวัลที่ภาคภูมิใจ</h3>
                        <p className="text-xs text-slate-400">เพิ่ม ลบ แก้ไขรางวัล เกียรติยศ และเกียรติบัตรประกอบพอร์ตโฟลิโอสะสมผลงานครู</p>
                      </div>

                      <button
                        type="button"
                        onClick={handleAddAward}
                        className="px-3 py-2 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-bold rounded-xl hover:bg-emerald-500/20 flex items-center gap-1.5 cursor-pointer"
                      >
                        <Plus className="w-4 h-4" />
                        เพิ่มรางวัลที่ภาคภูมิใจ
                      </button>
                    </div>

                    {(!editedData.awards || editedData.awards.length === 0) ? (
                      <div className="p-12 text-center bg-slate-950 rounded-3xl border border-slate-850 space-y-3">
                        <Award className="w-12 h-12 text-slate-650 mx-auto" />
                        <p className="text-sm text-slate-500 font-semibold">ยังไม่มีข้อมูลรางวัลที่ภาคภูมิใจในขณะนี้</p>
                        <p className="text-xs text-slate-650">คลิกปุ่ม "เพิ่มรางวัลที่ภาคภูมิใจ" ด้านบนขวาเพื่อบันทึกเกียรติประวัติ</p>
                      </div>
                    ) : (
                      <div className="space-y-6">
                        {editedData.awards.map((award, idx) => (
                          <div 
                            key={award.id || idx}
                            className="p-5 bg-slate-950 rounded-3xl border border-slate-850 relative space-y-4"
                          >
                            {/* Delete button */}
                            <button
                              type="button"
                              onClick={() => handleDeleteAward(award.id)}
                              className="absolute top-4 right-4 p-2 text-slate-500 hover:text-rose-500 hover:bg-slate-900 rounded-xl"
                              title="ลบรางวัลนี้"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>

                            <div className="flex items-center gap-2 text-emerald-400 font-bold text-xs pb-2 border-b border-slate-850 pr-10">
                              <Trophy className="w-4 h-4" />
                              <span>เกียรติบัตร / รางวัลอันดับที่ {idx + 1}</span>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-12 gap-4">
                              <div className="sm:col-span-8 space-y-1.5">
                                <label className="text-xs font-bold text-slate-400 block">ชื่อรางวัล / ชนะเลิศการประกวด</label>
                                <input 
                                  type="text"
                                  value={award.title}
                                  onChange={(e) => handleEditAward(award.id, 'title', e.target.value)}
                                  className="w-full px-3 py-2 bg-slate-900 border border-slate-800 rounded-lg text-xs text-white"
                                />
                              </div>
                              <div className="sm:col-span-3 space-y-1.5">
                                <label className="text-xs font-bold text-slate-400 block">หน่วยงานที่แต่งตั้ง/มอบรางวัล</label>
                                <input 
                                  type="text"
                                  value={award.issuer}
                                  onChange={(e) => handleEditAward(award.id, 'issuer', e.target.value)}
                                  className="w-full px-3 py-2 bg-slate-900 border border-slate-800 rounded-lg text-xs text-white"
                                />
                              </div>
                              <div className="sm:col-span-1 space-y-1.5">
                                <label className="text-xs font-bold text-slate-400 block">ปี พ.ศ.</label>
                                <input 
                                  type="text"
                                  value={award.year}
                                  onChange={(e) => handleEditAward(award.id, 'year', e.target.value)}
                                  className="w-full px-2 py-2 bg-slate-900 border border-slate-800 rounded-lg text-xs text-white text-center"
                                />
                              </div>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                              <div className="space-y-1.5">
                                <label className="text-xs font-bold text-slate-400 block">รายละเอียดรางวัลเพิ่มเติม</label>
                                <textarea 
                                  rows={3}
                                  value={award.description}
                                  onChange={(e) => handleEditAward(award.id, 'description', e.target.value)}
                                  className="w-full px-3 py-2 bg-slate-900 border border-slate-800 rounded-lg text-xs text-white focus:outline-none"
                                />
                              </div>
                              <div className="space-y-1.5">
                                <label className="text-xs font-bold text-slate-400 block">ลิงก์รูปถ่ายเกียรติบัตร / ถ้วยรางวัล (URL)</label>
                                <input 
                                  type="text"
                                  value={award.imageUrl || ''}
                                  onChange={(e) => handleEditAward(award.id, 'imageUrl', e.target.value)}
                                  placeholder="https://example.com/certificate.jpg (เว้นว่างไว้หากไม่มีรูป)"
                                  className="w-full px-3 py-2 bg-slate-900 border border-slate-800 rounded-lg text-xs text-white"
                                />
                                {award.imageUrl && award.imageUrl.trim() !== '' && (
                                  <div className="text-[10px] text-emerald-400 font-mono mt-1 flex items-center gap-1">
                                    <ImageIcon className="w-3 h-3" />
                                    <span>ลิงก์รูปภาพอ้างอิงถูกต้อง พร้อมแสดงผลเป็นแกลเลอรี</span>
                                  </div>
                                )}
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                {/* 2.5 Tab CUSTOM ADDITIONAL SECTIONS */}
                {activeTab === 'custom-sections' && (
                  <div className="space-y-6">
                    <div className="border-b border-slate-800 pb-4 flex items-center justify-between">
                      <div>
                        <h3 className="text-base font-black text-white">จัดการเพิ่มเติมหัวข้อในเนื้อหา</h3>
                        <p className="text-xs text-slate-400">คุณสามารถ เพิ่ม ลบ หรือแก้ไขหัวข้อเนื้อหาภายนอกอื่นๆ ได้ตามใจชอบ ระบบจะนำไปสร้างเป็นเมนูในหน้าแรกโดยอัตโนมัติ!</p>
                      </div>

                      <button
                        type="button"
                        onClick={handleAddCustomSection}
                        className="px-3 py-2 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-bold rounded-xl hover:bg-emerald-500/20 flex items-center gap-1.5 cursor-pointer"
                      >
                        <Plus className="w-4 h-4" />
                        เพิ่มหัวข้อเนื้อหาใหม่
                      </button>
                    </div>

                    {(!editedData.customSections || editedData.customSections.length === 0) ? (
                      <div className="p-12 text-center bg-slate-950 rounded-3xl border border-slate-850 space-y-3">
                        <Layers className="w-12 h-12 text-slate-650 mx-auto" />
                        <p className="text-sm text-slate-500 font-semibold">ไม่มีการเพิ่มหัวข้อเนื้อหาเสริมใดๆ ในพอร์ตโฟลิโอ</p>
                        <p className="text-xs text-slate-650">คลิกปุ่ม "เพิ่มหัวข้อเนื้อหาใหม่" เพื่อเพิ่มเนื้อหาหรือเอกสารอ้างอิงพิเศษในแบบฉบับของคุณเอง</p>
                      </div>
                    ) : (
                      <div className="space-y-6">
                        {editedData.customSections.map((sec, idx) => (
                          <div 
                            key={sec.id || idx}
                            className="p-5 bg-slate-950 rounded-3xl border border-slate-850 relative space-y-4"
                          >
                            <button
                              type="button"
                              onClick={() => handleDeleteCustomSection(sec.id)}
                              className="absolute top-4 right-4 p-2 text-slate-500 hover:text-rose-500 hover:bg-slate-900 rounded-xl"
                              title="ลบหัวข้อนี้"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                              <div className="space-y-1.5">
                                <label className="text-xs font-bold text-slate-400 block">ชื่อหัวข้อ / หัวข้อเนื้อหารายการ</label>
                                <input 
                                  type="text"
                                  value={sec.title}
                                  onChange={(e) => handleEditCustomSection(sec.id, 'title', e.target.value)}
                                  className="w-full px-3 py-2.5 bg-slate-900 border border-slate-800 rounded-xl text-xs text-white focus:outline-none"
                                />
                              </div>
                              <div className="space-y-1.5">
                                <label className="text-xs font-bold text-slate-400 block">รหัสอ้างอิง (ID ของเมนู)</label>
                                <input 
                                  type="text"
                                  value={sec.id}
                                  disabled
                                  className="w-full px-3 py-2.5 bg-slate-900/40 border border-slate-800 text-slate-500 rounded-xl text-xs font-mono"
                                />
                              </div>
                            </div>

                            <div className="space-y-1.5">
                              <label className="text-xs font-bold text-slate-400 block">รายละเอียดเนื้อความอธิบาย</label>
                              <textarea 
                                rows={4}
                                value={sec.content}
                                onChange={(e) => handleEditCustomSection(sec.id, 'content', e.target.value)}
                                className="w-full px-3 py-2 bg-slate-900 border border-slate-800 rounded-xl text-xs text-white focus:outline-none"
                              />
                            </div>

                            {/* Evidence files inside Custom Section */}
                            <div className="space-y-3 border-t border-slate-800/60 pt-4">
                              <div className="flex items-center justify-between">
                                <span className="text-[10px] font-extrabold text-slate-450 uppercase tracking-wider">เอกสารหลักฐานแนบประกอบหัวข้อนี้</span>
                                <button
                                  type="button"
                                  onClick={() => handleAddCustomEvidence(sec.id)}
                                  className="text-[10px] font-bold text-emerald-400 hover:text-emerald-300 flex items-center gap-1 cursor-pointer"
                                >
                                  <Plus className="w-3 h-3" />
                                  เพิ่มไฟล์หลักฐานแนบ
                                </button>
                              </div>

                              {!sec.evidence || sec.evidence.length === 0 ? (
                                <p className="text-[11px] text-slate-550 italic">ยังไม่ได้เพิ่มลิงก์หรือเอกสารแนบประกอบ</p>
                              ) : (
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                  {sec.evidence.map((ev, evIdx) => (
                                    <div key={evIdx} className="p-3 bg-slate-900 rounded-2xl border border-slate-800 space-y-2 relative">
                                      <button
                                        type="button"
                                        onClick={() => handleDeleteCustomEvidence(sec.id, evIdx)}
                                        className="absolute top-2 right-2 p-1 text-slate-500 hover:text-rose-450 hover:bg-slate-950 rounded"
                                      >
                                        <Trash2 className="w-3.5 h-3.5" />
                                      </button>

                                      <div className="space-y-1">
                                        <label className="text-[9px] font-bold text-slate-500 block">ชื่อสิ่งแนบ</label>
                                        <input 
                                          type="text"
                                          value={ev.name}
                                          onChange={(e) => handleEditCustomEvidence(sec.id, evIdx, 'name', e.target.value)}
                                          className="w-full px-2 py-1 bg-slate-950 border border-slate-800 rounded-md text-[10px] text-white"
                                        />
                                      </div>

                                      <div className="grid grid-cols-2 gap-2">
                                        <div className="space-y-1">
                                          <label className="text-[9px] font-bold text-slate-500 block">ลิงก์เอกสาร (URL)</label>
                                          <input 
                                            type="text"
                                            value={ev.url}
                                            onChange={(e) => handleEditCustomEvidence(sec.id, evIdx, 'url', e.target.value)}
                                            className="w-full px-2 py-1 bg-slate-955 border border-slate-800 rounded-md text-[10px] text-white"
                                          />
                                        </div>
                                        <div className="space-y-1">
                                          <label className="text-[9px] font-bold text-slate-500 block">ประเภทไฟล์</label>
                                          <select
                                            value={ev.type}
                                            onChange={(e) => handleEditCustomEvidence(sec.id, evIdx, 'type', e.target.value as any)}
                                            className="w-full px-1 py-1 bg-slate-955 border border-slate-800 rounded-md text-[10px] text-white"
                                          >
                                            <option value="google-drive">Google Drive</option>
                                            <option value="document">เอกสารทั่วไป (.pdf/.docx)</option>
                                            <option value="youtube">YouTube</option>
                                            <option value="image">รูปภาพประกอบ</option>
                                          </select>
                                        </div>
                                      </div>
                                    </div>
                                  ))}
                                </div>
                              )}
                            </div>

                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                {/* 2.6 Tab NUMERIC CHARTS / STATISTICS DATA */}
                {activeTab === 'graphs' && (
                  <div className="space-y-6">
                    <div className="border-b border-slate-800 pb-4 flex items-center justify-between">
                      <div>
                        <h3 className="text-base font-black text-white">จัดการสถิติข้อมูลตัวเลข (สำหรับประมวลผลกราฟ)</h3>
                        <p className="text-xs text-slate-400">แก้ไขข้อมูลสะสมสถิติ ตัวชี้วัด หรือข้อมูลเชิงวิเคราะห์เพื่อแสดงผลเป็นแผนภูมิกราฟวงกลม/แท่ง/เส้นแบบตอบโต้บนเว็บไซต์</p>
                      </div>

                      <button
                        type="button"
                        onClick={handleAddChartPoint}
                        className="px-3 py-2 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-bold rounded-xl hover:bg-emerald-500/20 flex items-center gap-1.5 cursor-pointer"
                      >
                        <Plus className="w-4 h-4" />
                        เพิ่มรายการข้อมูลตัวเลข
                      </button>
                    </div>

                    {(!editedData.chartData || editedData.chartData.length === 0) ? (
                      <div className="p-12 text-center bg-slate-950 rounded-3xl border border-slate-850 space-y-2">
                        <BarChart3 className="w-12 h-12 text-slate-650 mx-auto" />
                        <p className="text-sm text-slate-500 font-semibold">ไม่มีรายการข้อมูลตัวเลขสำหรับประมวลผลกราฟ</p>
                        <p className="text-xs text-slate-650">คลิกปุ่มเพื่อเพิ่มข้อมูลสถิติตัวเลขรายด้านของคุณ</p>
                      </div>
                    ) : (
                      <div className="space-y-3">
                        {editedData.chartData.map((pt, idx) => (
                          <div 
                            key={pt.id || idx}
                            className="p-4 bg-slate-950 border border-slate-850 rounded-2xl flex flex-col sm:flex-row items-center gap-4 relative"
                          >
                            <button
                              type="button"
                              onClick={() => handleDeleteChartPoint(pt.id)}
                              className="absolute top-4 right-4 sm:static p-2 text-slate-500 hover:text-rose-500 rounded-xl"
                              title="ลบสถิตินี้"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>

                            <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 flex-1 w-full pr-8 sm:pr-0">
                              <div className="sm:col-span-6 space-y-1">
                                <label className="text-[10px] font-bold text-slate-500">หัวข้อสถิติตัวเลข (เช่น อัตราผู้สำเร็จการศึกษา)</label>
                                <input 
                                  type="text"
                                  value={pt.name}
                                  onChange={(e) => handleEditChartPoint(pt.id, 'name', e.target.value)}
                                  className="w-full px-3 py-2 bg-slate-900 border border-slate-800 rounded-lg text-xs text-white"
                                />
                              </div>
                              <div className="sm:col-span-3 space-y-1">
                                <label className="text-[10px] font-bold text-slate-500">ค่าตัวเลข (Value)</label>
                                <input 
                                  type="number"
                                  value={pt.value}
                                  onChange={(e) => handleEditChartPoint(pt.id, 'value', e.target.value)}
                                  className="w-full px-3 py-2 bg-slate-900 border border-slate-800 rounded-lg text-xs text-white font-mono text-center"
                                />
                              </div>
                              <div className="sm:col-span-3 space-y-1">
                                <label className="text-[10px] font-bold text-slate-500">หน่วยนับ (เช่น ชั่วโมง, %)</label>
                                <input 
                                  type="text"
                                  value={pt.unit}
                                  onChange={(e) => handleEditChartPoint(pt.id, 'unit', e.target.value)}
                                  className="w-full px-3 py-2 bg-slate-900 border border-slate-800 rounded-lg text-xs text-white text-center"
                                />
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                {/* 2.7 Tab NAVIGATION LIST EDITOR */}
                {activeTab === 'nav' && (
                  <div className="space-y-6">
                    <div className="border-b border-slate-800 pb-4">
                      <h3 className="text-base font-black text-white">จัดการหัวข้อเมนูนำทาง (Main Navbar Structure)</h3>
                      <p className="text-xs text-slate-400">คุณสามารถปรับชื่อเมนูที่ปรากฏบนแถบด้านบนของเว็บไซต์ หรือ เลือก ปิด-เปิด เมนูต่างๆ ได้ตามต้องการ</p>
                    </div>

                    <div className="space-y-3">
                      {editedData.navItems.map((nav, idx) => (
                        <div 
                          key={nav.id || idx}
                          className="p-4 bg-slate-950 border border-slate-850 rounded-2xl flex items-center justify-between gap-4"
                        >
                          <div className="flex items-center gap-3">
                            <button
                              type="button"
                              onClick={() => handleToggleNavVisibility(nav.id)}
                              className={`p-2 rounded-xl transition-colors ${
                                nav.isVisible 
                                  ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' 
                                  : 'bg-slate-900 text-slate-550 border border-slate-850'
                              }`}
                              title={nav.isVisible ? "คลิกเพื่อซ่อนเมนูนำทางนี้" : "คลิกเพื่อเปิดแสดงเมนูนำทางนี้"}
                            >
                              {nav.isVisible ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
                            </button>
                            
                            <div className="flex flex-col">
                              <span className="text-[10px] font-mono text-slate-500 uppercase font-extrabold">Section ID: {nav.id}</span>
                              <span className="text-xs font-bold text-white">ประเภทเมนูนำทางระบบ</span>
                            </div>
                          </div>

                          <div className="flex items-center gap-3">
                            <div className="space-y-1">
                              <label className="text-[9px] font-bold text-slate-550 block">คำที่ปรากฏบนแถบ Nav</label>
                              <input 
                                type="text"
                                value={nav.label}
                                onChange={(e) => handleEditNavLabel(nav.id, e.target.value)}
                                className="px-3 py-1.5 bg-slate-900 border border-slate-800 rounded-lg text-xs text-white w-48 sm:w-64"
                              />
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* 2.8 Tab GDRIVE INTEGRATION */}
                {activeTab === 'gdrive' && (
                  <div className="space-y-6">
                    <div className="border-b border-slate-800 pb-4">
                      <div className="flex items-center gap-2">
                        <Cloud className="w-5 h-5 text-emerald-400" />
                        <h3 className="text-base font-black text-white">วิธีที่ 2: ระบบบันทึกของเซิร์ฟเวอร์ + Google Drive Sync</h3>
                      </div>
                      <p className="text-xs text-slate-400 mt-1">
                        บันทึกข้อมูลถาวรผ่าน Express Server API โดยตรง (ไม่ต้องตั้งค่า Firebase) พร้อมระบบเชื่อมต่อ Google Drive
                      </p>
                    </div>

                    {/* Server Database Info Card */}
                    <div className="p-5 bg-slate-950 border border-emerald-500/30 rounded-3xl space-y-3">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <Database className="w-4 h-4 text-emerald-400" />
                          <span className="text-xs font-extrabold text-white uppercase tracking-wider">ฐานข้อมูลเซิร์ฟเวอร์หลัก (Server Database)</span>
                        </div>
                        <span className="px-3 py-1 rounded-full text-[10px] font-mono font-bold bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 flex items-center gap-1.5">
                          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                          ACTIVE (พร้อมใช้งานทันที)
                        </span>
                      </div>
                      <p className="text-xs text-slate-300 leading-relaxed">
                        เมื่อคุณครูกดปุ่ม <strong className="text-emerald-400 font-bold">"บันทึกข้อมูล"</strong> ที่มุมขวาบน ข้อมูลทั้งหมดจะถูกส่งไปบันทึกลงฐานข้อมูลเซิร์ฟเวอร์ (<code className="bg-slate-900 px-1.5 py-0.5 rounded text-emerald-300 font-mono">data/portfolio.json</code>) โดยอัตโนมัติ ทำให้ผู้เข้าชมเว็บไซต์ทุกคนมองเห็นข้อมูลล่าสุดหน้าเว็บได้ทันที <strong className="text-white">โดยไม่ต้องพึ่งพา LocalStorage หรือ Firebase</strong>
                      </p>
                    </div>

                    {/* Google Drive credentials input */}
                    <div className="p-5 bg-slate-950 border border-slate-850 rounded-3xl space-y-4">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-extrabold text-white uppercase tracking-wider">การซิงค์สำรองข้อมูลไปยัง Google Drive</span>
                        <span className={`px-3 py-1 rounded-full text-[10px] font-mono font-bold border ${
                          gdriveConnected 
                            ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400' 
                            : 'bg-slate-900 border-slate-800 text-slate-400'
                        }`}>
                          {gdriveConnected ? "DRIVE CONNECTED" : "DRIVE OPTIONAL"}
                        </span>
                      </div>

                      {gdriveConnected ? (
                        <div className="space-y-3 pt-2 text-xs">
                          <p className="text-slate-350">ระบบทำการเชื่อมต่อบัญชีเก็บข้อมูล Google Drive ของท่านและทำการซิงค์ไฟล์สำรองแบบคลาวด์ร่วมกับระบบเซิร์ฟเวอร์เรียบร้อยแล้ว</p>
                          <button
                            type="button"
                            onClick={onDisconnectGDrive}
                            className="px-4 py-2 bg-rose-500/10 border border-rose-500/20 text-rose-400 font-bold rounded-xl text-xs hover:bg-rose-500/20 active:scale-95 transition-all cursor-pointer"
                          >
                            ตัดการเชื่อมต่อคลาวด์ไดรฟ์
                          </button>
                        </div>
                      ) : (
                        <div className="space-y-4 pt-2">
                          <p className="text-xs text-slate-400 leading-relaxed">
                            ต้องการสร้างไฟล์สำรองข้อมูลพอร์ตโฟลิโอเก็บไว้ใน Google Drive ของท่านเองด้วยหรือไม่? ป้อน Google OAuth Client ID ด้านล่างเพื่อเปิดใช้งานการซิงค์ 2 ทาง:
                          </p>
                          
                          <div className="space-y-1.5">
                            <label className="text-[10px] font-bold text-slate-500 uppercase block">Google OAuth Client ID</label>
                            <input 
                              type="text"
                              placeholder="เช่น 1234567890-abcdefg.apps.googleusercontent.com"
                              value={clientIdInput}
                              onChange={(e) => setClientIdInput(e.target.value)}
                              className="w-full px-3 py-2 bg-slate-900 border border-slate-800 rounded-lg text-xs text-white font-mono focus:outline-none focus:border-emerald-500"
                            />
                          </div>

                          <div className="flex gap-2">
                            <button
                              type="button"
                              onClick={() => onConnectGDrive(clientIdInput)}
                              className="px-4 py-2 bg-emerald-500 text-slate-950 font-bold rounded-xl text-xs active:scale-95 transition-all cursor-pointer"
                            >
                              ยืนยันเพื่อทำการเชื่อมต่อ GDrive
                            </button>
                            <button
                              type="button"
                              onClick={() => setShowGuide(!showGuide)}
                              className="px-3 py-2 border border-slate-800 text-slate-400 rounded-xl text-xs hover:bg-slate-900 flex items-center gap-1 cursor-pointer"
                            >
                              <HelpCircle className="w-4 h-4" />
                              คู่มือการสร้าง Client ID
                            </button>
                          </div>

                          {showGuide && (
                            <motion.div 
                              initial={{ opacity: 0, y: 10 }}
                              animate={{ opacity: 1, y: 0 }}
                              className="p-4 bg-slate-900 border border-slate-800 rounded-2xl text-[11px] text-slate-350 space-y-3 leading-relaxed"
                            >
                              <div>
                                <p className="font-bold text-white text-xs">วิธีรับ Google OAuth Client ID:</p>
                                <p>1. เข้าไปที่ <a href="https://console.cloud.google.com/" target="_blank" rel="noreferrer" className="text-emerald-400 hover:underline inline">Google Cloud Console</a> แล้วสร้างโครงการใหม่</p>
                                <p>2. ไปที่เมนู APIs & Services &gt; Credentials แล้วคลิกที่ Create Credentials &gt; OAuth client ID</p>
                                <p>3. กำหนดประเภทแอปพลิเคชันเป็น Web Application</p>
                                <p>4. ในช่อง "Authorized JavaScript origins" ให้วาง URL ของแอปนี้ (คัดลอกจากที่อยู่หน้าเว็บ) ตัวอย่าง: <code className="bg-slate-950 p-1 rounded font-mono text-[10px] text-white">{window.location.origin}</code></p>
                                <p>5. ในช่อง "Authorized redirect URIs" ให้วาง URL เดียวกัน</p>
                                <p>6. บันทึกและคัดลอก Client ID ยาวๆ มาป้อนลงในช่องด้านบน</p>
                              </div>

                              <div className="p-3 bg-amber-500/10 border border-amber-500/20 text-amber-300 rounded-xl space-y-1.5">
                                <p className="font-bold text-xs flex items-center gap-1">
                                  ⚠️ สรุปวิธีแก้ปัญหาที่พบบ่อย (สำหรับบัญชีโรงเรียนและบัญชีส่วนตัว):
                                </p>
                                
                                <div className="space-y-1 pl-1">
                                  <p className="font-bold text-white text-[11px] underline">1. กรณีบัญชีส่วนตัว ขึ้นข้อผิดพลาด "403 คุณไม่มีสิทธิ์เข้าถึงหน้านี้" ขณะล็อกอิน:</p>
                                  <p className="pl-2">เกิดจากโปรเจกต์ของท่านอยู่ในสถานะ <strong>"Testing (กำลังทดสอบ)"</strong> ทำให้ Google อนุญาตเฉพาะอีเมลที่ระบุไว้เท่านั้น</p>
                                  <p className="pl-2 text-white"><strong>วิธีแก้ไข:</strong> เข้าไปที่ <a href="https://console.cloud.google.com/" target="_blank" rel="noreferrer" className="underline text-emerald-400">Google Cloud Console</a> &gt; เมนู <strong>APIs & Services</strong> &gt; <strong>OAuth consent screen</strong> &gt; เลื่อนลงมาที่หัวข้อ <strong>"Test users"</strong> &gt; กดปุ่ม <strong>"+ ADD USERS"</strong> แล้วพิมพ์อีเมลส่วนตัวของท่านลงไป จากนั้นกด Save</p>
                                </div>

                                <div className="space-y-1 pl-1 pt-1.5 border-t border-slate-800">
                                  <p className="font-bold text-white text-[11px] underline">2. กรณีบัญชีโรงเรียน/องค์กร ไม่มีเมนู "Project creation" ในหน้า Admin:</p>
                                  <p className="pl-2">ในระบบ Google Workspace รุ่นปัจจุบัน ปุ่มควบคุมนี้จะย้ายไปจัดการผ่าน IAM ใน Cloud Console แทน</p>
                                  <p className="pl-2 text-white"><strong>วิธีแก้ไขสำหรับแอดมิน:</strong> ให้เข้าหน้า <a href="https://console.cloud.google.com/" target="_blank" rel="noreferrer" className="underline text-emerald-400">Google Cloud Console</a> ด้วยบัญชีแอดมิน &gt; เลือกขอบเขตเป็นระดับ <strong>Organization (องค์กร)</strong> &gt; ไปที่เมนู <strong>IAM & Admin</strong> &gt; ค้นหาและมอบบทบาท (Role) ชื่อ <strong>"Project Creator (ผู้สร้างโครงการ)"</strong> ให้กับกลุ่มผู้ใช้หรืออีเมลที่ต้องการสร้างโครงการ</p>
                                </div>

                                <div className="space-y-1 pl-1 pt-1.5 border-t border-slate-800">
                                  <p className="font-bold text-white text-[11px] underline">3. กรณีโดนบล็อก "Google Cloud access blocked" (ให้เปิด MFA/2SV):</p>
                                  <p className="pl-2">เนื่องจากมาตรการความปลอดภัยใหม่ของ Google บังคับให้บัญชีที่เข้าใช้งาน Google Cloud ต้องเปิดใช้งานการยืนยันตัวตนแบบ 2 ขั้นตอน (2-Step Verification) เสมอ</p>
                                  <p className="pl-2 text-white"><strong>วิธีแก้ไข:</strong> ให้ไปที่การตั้งค่าบัญชี Google ของท่าน (myaccount.google.com) &gt; เมนู <strong>Security (ความปลอดภัย)</strong> &gt; เปิดใช้งาน <strong>2-Step Verification (การยืนยันตัวตนแบบสองขั้นตอน)</strong> ให้เรียบร้อย แล้วจะเข้าหน้าคลาวด์ได้ตามปกติ</p>
                                </div>
                              </div>

                              <div className="p-3 bg-emerald-500/10 border border-emerald-500/20 text-emerald-300 rounded-xl space-y-1">
                                <p className="font-bold text-xs">💡 คำแนะนำเสริมที่ง่ายและปลอดภัย 100%:</p>
                                <p>หากท่านไม่ต้องการตั้งค่าคลาวด์ Google Drive ให้ยุ่งยาก ท่านสามารถใช้ฟังก์ชัน <strong>"ส่งออก/นำเข้าไฟล์สำรอง (JSON Backup)"</strong> ที่แถบถัดไปเพื่อสำรองข้อมูลและนำไปเปิดบนเครื่องอื่นๆ ได้ทันที โดยไม่ต้องตั้งค่าใดๆ ทั้งสิ้น!</p>
                              </div>
                            </motion.div>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {/* 2.9 Tab BACKUP, RESET, PASSCODE CHANGE */}
                {activeTab === 'backup' && (
                  <div className="space-y-6">
                    <div className="border-b border-slate-800 pb-4">
                      <h3 className="text-base font-black text-white">ตั้งค่าความปลอดภัยและการจัดการสำรองข้อมูล</h3>
                      <p className="text-xs text-slate-400">แก้ไขรหัสผ่านเข้าหน้าจัดการ หรือ ทำการนำเข้า/ส่งออกแฟ้มสำรองข้อมูลเป็นไฟล์ JSON เพื่อย้ายเครื่องคอมพิวเตอร์อย่างปลอดภัย</p>
                    </div>

                    {/* Visitor Link Section */}
                    <div className="p-5 bg-gradient-to-br from-emerald-950/40 to-teal-950/40 border border-emerald-800/30 rounded-3xl space-y-4">
                      <div className="border-b border-emerald-800/20 pb-2">
                        <h4 className="text-xs font-extrabold text-emerald-400 uppercase tracking-wider flex items-center gap-1.5">
                          <Link className="w-4 h-4" />
                          ลิงก์สำหรับผู้เยี่ยมชมเว็บไซต์ (Visitor URL)
                        </h4>
                      </div>

                      <p className="text-xs text-slate-350 leading-normal">
                        คุณสามารถคัดลอกลิงก์ด้านล่างนี้เพื่อส่งต่อให้คณะกรรมการ, ผู้เยี่ยมชม หรือเพื่อนครู เพื่อเข้ามาเปิดชมพอร์ตโฟลิโอของคุณได้ทันทีโดยไม่ต้องเข้าสู่ระบบผู้ดูแลระบบ
                      </p>

                      <div className="space-y-3">
                        <div className="space-y-1.5">
                          <div className="flex items-center justify-between">
                            <span className="text-[10px] font-bold text-slate-400 uppercase">🔗 ลิงก์สำหรับผู้เยี่ยมชมทั่วไป (แชร์ต่อได้ทันที)</span>
                            <span className="text-[10px] text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-2 py-0.5 rounded-md font-bold">แนะนำ</span>
                          </div>
                          <div className="flex gap-2">
                            <input 
                              type="text"
                              readOnly
                              value={typeof window !== 'undefined' ? window.location.href.replace('-dev-', '-pre-') : ''}
                              className="flex-1 px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-slate-300 font-mono focus:outline-none"
                              onClick={(e) => (e.target as HTMLInputElement).select()}
                            />
                            <button
                              type="button"
                              onClick={() => {
                                const url = window.location.href.replace('-dev-', '-pre-');
                                navigator.clipboard.writeText(url);
                                alert("คัดลอกลิงก์สำหรับผู้เยี่ยมชมเรียบร้อยแล้ว!");
                              }}
                              className="px-4 py-2 bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-extrabold rounded-xl active:scale-95 transition-all cursor-pointer"
                            >
                              คัดลอกลิงก์
                            </button>
                          </div>
                        </div>

                        <div className="space-y-1.5">
                          <span className="text-[10px] font-bold text-slate-400 uppercase block">🛠️ ลิงก์สำหรับผู้แก้ไขระบบ (Development Link)</span>
                          <div className="flex gap-2">
                            <input 
                              type="text"
                              readOnly
                              value={typeof window !== 'undefined' ? window.location.href.replace('-pre-', '-dev-') : ''}
                              className="flex-1 px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-slate-400 font-mono focus:outline-none"
                              onClick={(e) => (e.target as HTMLInputElement).select()}
                            />
                            <button
                              type="button"
                              onClick={() => {
                                const url = window.location.href.replace('-pre-', '-dev-');
                                navigator.clipboard.writeText(url);
                                alert("คัดลอกลิงก์สำหรับผู้แก้ไขเรียบร้อยแล้ว!");
                              }}
                              className="px-4 py-2 border border-slate-850 hover:bg-slate-900 text-slate-300 text-xs font-bold rounded-xl active:scale-95 transition-all cursor-pointer"
                            >
                              คัดลอกลิงก์
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Change password field */}
                    <div className="p-5 bg-slate-950 border border-slate-850 rounded-3xl space-y-4">
                      <div className="border-b border-slate-800 pb-2">
                        <h4 className="text-xs font-extrabold text-white uppercase tracking-wider flex items-center gap-1.5">
                          <Lock className="w-4 h-4 text-emerald-400" />
                          เปลี่ยนรหัสผ่านผู้ดูแลระบบ (Admin Passcode)
                        </h4>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-end">
                        <div className="space-y-1.5">
                          <label className="text-xs font-bold text-slate-450">รหัสผ่านสำหรับเข้าหน้าจัดการ (ปัจจุบัน: {editedData.adminPassword || '1234'})</label>
                          <input 
                            type="text"
                            placeholder="ป้อนรหัสผ่านใหม่"
                            value={editedData.adminPassword || ''}
                            onChange={(e) => setEditedData(prev => ({ ...prev, adminPassword: e.target.value }))}
                            className="w-full px-3 py-2 bg-slate-900 border border-slate-800 rounded-lg text-xs text-white font-mono"
                          />
                        </div>

                        <div className="text-[11px] text-slate-450 italic pb-1 leading-normal">
                          * แนะนำให้ป้อนรหัสผ่านที่จดจำได้ง่าย เช่น วันเกิด หรือรหัสเบอร์ติดต่อส่วนตัวเพื่อป้องกันการลืม
                        </div>
                      </div>
                    </div>

                    {/* Export/Import block */}
                    <div className="p-5 bg-slate-950 border border-slate-850 rounded-3xl space-y-4">
                      <div className="border-b border-slate-800 pb-2">
                        <h4 className="text-xs font-extrabold text-white uppercase tracking-wider flex items-center gap-1.5">
                          <FileJson className="w-4 h-4 text-emerald-400" />
                          แฟ้มสำรองข้อมูลพอร์ตโฟลิโอ (Import / Export JSON)
                        </h4>
                      </div>

                      <p className="text-xs text-slate-400 leading-normal">
                        คุณสามารถบันทึกข้อมูลของพอร์ตโฟลิโอนี้ออกมาเป็นไฟล์แฟ้มข้อมูลดิบสำรอง (.json) เก็บไว้ในคอมพิวเตอร์ หรือนำไฟล์ที่สำรองไว้แล้วมาอัปโหลดเข้าสู่พอร์ตโฟลิโอเครื่องใหม่ได้ทันที
                      </p>

                      <div className="flex flex-wrap items-center gap-3">
                        <button
                          type="button"
                          onClick={onExport}
                          className="px-4 py-2 bg-gradient-to-r from-emerald-500 to-teal-500 text-slate-950 text-xs font-bold rounded-xl active:scale-95 transition-all cursor-pointer flex items-center gap-1"
                        >
                          <FileJson className="w-3.5 h-3.5" />
                          ส่งออกไฟล์สำรอง (Export)
                        </button>

                        <label className="px-4 py-2 border border-slate-800 hover:bg-slate-900 text-slate-300 text-xs font-bold rounded-xl active:scale-95 transition-all cursor-pointer flex items-center gap-1">
                          <Plus className="w-3.5 h-3.5" />
                          นำเข้าไฟล์สำรอง (Import)
                          <input 
                            type="file" 
                            accept=".json"
                            onChange={(e) => {
                              if (e.target.files && e.target.files[0]) {
                                onImport(e.target.files[0]);
                                alert("นำเข้าแฟ้มข้อมูลพอร์ตโฟลิโอสำเร็จ! กรุณาตรวจสอบข้อมูล");
                              }
                            }}
                            className="hidden" 
                          />
                        </label>
                      </div>
                    </div>

                    {/* Dangerous zone: reset */}
                    <div className="p-5 bg-slate-950 border border-rose-900/30 rounded-3xl space-y-4">
                      <div className="border-b border-slate-800 pb-2">
                        <h4 className="text-xs font-extrabold text-rose-450 uppercase tracking-wider flex items-center gap-1.5">
                          <ShieldAlert className="w-4 h-4 text-rose-500" />
                          พื้นที่อันตราย (Danger Zone)
                        </h4>
                      </div>

                      <p className="text-xs text-rose-450">
                        การดำเนินการในหมวดหมู่นี้ไม่สามารถย้อนคืนได้ จะส่งผลให้ระบบล้างข้อมูลการเขียนหรือการอัปโหลดหลักฐานทั้งหมดออกจากเครื่องของท่านทันที และกลับไปใช้พอร์ตค่าตั้งต้นของครูสริตา วงศ์สุวรรณ
                      </p>

                      <button
                        type="button"
                        onClick={handleResetData}
                        className="px-4 py-2 bg-rose-650 hover:bg-rose-600 text-white text-xs font-bold rounded-xl active:scale-95 transition-all cursor-pointer flex items-center gap-1"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                        รีเซ็ตล้างข้อมูลทั้งหมดในระบบ
                      </button>
                    </div>

                  </div>
                )}

              </div>
            </div>

            {/* Panel footer bar */}
            <div className="p-4 bg-slate-950 border-t border-slate-850 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500">
              <span className="font-semibold font-mono">PA-PORTFOLIO-ADMIN v2.0 - SECURED PASSCODE PROTECTED</span>
              <span className="text-slate-450 font-bold bg-slate-900 px-3 py-1 rounded-lg border border-slate-850">
                วิทยฐานะ: ครูชำนาญการพิเศษ (PA ประเมินวิทยฐานะ)
              </span>
            </div>

          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
