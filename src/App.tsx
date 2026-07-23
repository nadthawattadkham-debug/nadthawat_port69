import React, { useState, useEffect } from 'react';
import { defaultPortfolioData } from './defaultData';
import { PATeacherData } from './types';

// Components
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import About from './components/About';
import Education from './components/Education';
import PAIndicators from './components/PAIndicators';
import StatsChart from './components/StatsChart';
import PAChallenge from './components/PAChallenge';
import LearnerResults from './components/LearnerResults';
import CustomSections from './components/CustomSections';
import Awards from './components/Awards';
import Contact from './components/Contact';
import AdminPanel from './components/AdminPanel';
import VisitorStats from './components/VisitorStats';
import { 
  isFirebaseConfigured, 
  savePortfolioToFirestore, 
  subscribePortfolioFromFirestore, 
  loadPortfolioFromFirestore 
} from './lib/firebase';

// Google Drive Helper Functions
import {
  getSavedClientId,
  saveClientIdSetting,
  removeClientIdSetting,
  getSavedFileId,
  saveFileIdSetting,
  getOAuthUrl,
  extractAccessTokenFromHash,
  findPortfolioFileInDrive,
  downloadPortfolioFromDrive,
  uploadPortfolioToDrive
} from './components/GoogleDriveHelper';

// Local storage keys
const PORTFOLIO_STORAGE_KEY = "teacher_pa_portfolio_config";
const THEME_STORAGE_KEY = "teacher_pa_theme_dark";

export default function App() {
  const [portfolioData, setPortfolioData] = useState<PATeacherData>(defaultPortfolioData);
  const [isAdminOpen, setIsAdminOpen] = useState(false);
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);
  const [isDarkMode, setIsDarkMode] = useState<boolean>(() => {
    const saved = localStorage.getItem(THEME_STORAGE_KEY);
    return saved !== "false"; // Default to dark mode (true)
  });

  // Google Drive states
  const [gdriveToken, setGdriveToken] = useState<string | null>(null);
  const [gdriveClientId, setGdriveClientId] = useState<string | null>(getSavedClientId());
  const [gdriveFileId, setGdriveFileId] = useState<string | null>(getSavedFileId());
  const [gdriveConnected, setGdriveConnected] = useState(false);
  const [gdriveSyncing, setGdriveSyncing] = useState(false);

  // Toggle Dark Mode
  const handleToggleDarkMode = () => {
    setIsDarkMode(prev => {
      const newVal = !prev;
      localStorage.setItem(THEME_STORAGE_KEY, String(newVal));
      return newVal;
    });
  };

  // 1. Initial Load and Auth Hash Parsing
  useEffect(() => {
    let unsubFirestore: (() => void) | null = null;

    // A. Real-time Firebase Firestore listener if configured
    if (isFirebaseConfigured()) {
      unsubFirestore = subscribePortfolioFromFirestore((firestoreData) => {
        if (firestoreData && firestoreData.profile) {
          setPortfolioData(firestoreData);
          localStorage.setItem(PORTFOLIO_STORAGE_KEY, JSON.stringify(firestoreData));
          console.log("Real-time portfolio synchronized from Firebase Cloud Firestore.");
        }
      });
    }

    // B. Fetch latest data from Firestore / Server backend
    const initData = async () => {
      let dataLoaded = false;

      if (isFirebaseConfigured()) {
        try {
          const fsData = await loadPortfolioFromFirestore();
          if (fsData && fsData.profile) {
            setPortfolioData(fsData);
            localStorage.setItem(PORTFOLIO_STORAGE_KEY, JSON.stringify(fsData));
            dataLoaded = true;
            console.log("Loaded initial portfolio from Firebase Cloud Firestore.");
          }
        } catch (err) {
          console.error("Failed to load from Firestore initially:", err);
        }
      }

      if (!dataLoaded) {
        try {
          const response = await fetch(`/api/portfolio?t=${Date.now()}`);
          if (response.ok) {
            const serverData = await response.json();
            if (serverData && serverData.profile) {
              setPortfolioData(serverData);
              localStorage.setItem(PORTFOLIO_STORAGE_KEY, JSON.stringify(serverData));
              dataLoaded = true;
              console.log("Successfully loaded portfolio from server backend database.");
            }
          }
        } catch (err) {
          console.error("Failed to fetch portfolio from server, using local fallback:", err);
        }
      }

      // Fallback to LocalStorage if both fail or empty
      if (!dataLoaded) {
        const localSaved = localStorage.getItem(PORTFOLIO_STORAGE_KEY);
        if (localSaved) {
          try {
            setPortfolioData(JSON.parse(localSaved));
          } catch (e) {
            console.error("Failed to parse local portfolio backup, falling back to static default.", e);
          }
        }
      }
    };

    initData();

    // C. Check URL hash for Google Drive Access Token
    const token = extractAccessTokenFromHash();
    if (token) {
      setGdriveToken(token);
      setGdriveConnected(true);
      sessionStorage.setItem("gdrive_access_token", token);
      synchroniseWithGoogleDrive(token);
    } else {
      const cachedToken = sessionStorage.getItem("gdrive_access_token");
      if (cachedToken) {
        setGdriveToken(cachedToken);
        setGdriveConnected(true);
        synchroniseWithGoogleDrive(cachedToken);
      }
    }

    return () => {
      if (unsubFirestore) unsubFirestore();
    };
  }, []);

  // 2. Load/Create portfolio_data.json inside user's Google Drive
  const synchroniseWithGoogleDrive = async (token: string) => {
    setGdriveSyncing(true);
    try {
      // Look for portfolio_data.json
      let fileId = getSavedFileId() || await findPortfolioFileInDrive(token);
      
      if (fileId) {
        setGdriveFileId(fileId);
        saveFileIdSetting(fileId);
        
        // File exists! Download latest changes
        const cloudData = await downloadPortfolioFromDrive(token, fileId);
        if (cloudData && cloudData.profile) {
          setPortfolioData(cloudData);
          localStorage.setItem(PORTFOLIO_STORAGE_KEY, JSON.stringify(cloudData));
          setHasUnsavedChanges(false);
          console.log("Successfully loaded portfolio configurations from Google Drive.");
        }
      } else {
        // File does not exist yet. Upload our current data as the initial file
        const currentData = localStorage.getItem(PORTFOLIO_STORAGE_KEY) 
          ? JSON.parse(localStorage.getItem(PORTFOLIO_STORAGE_KEY)!)
          : defaultPortfolioData;

        const newFileId = await uploadPortfolioToDrive(token, currentData, null);
        setGdriveFileId(newFileId);
        saveFileIdSetting(newFileId);
        console.log("Successfully initialised and uploaded portfolio config to Google Drive.");
      }
    } catch (err) {
      console.error("Google Drive synchronization error:", err);
      alert("การเชื่อมต่อระบบ Google Drive ไม่สำเร็จ! ระบบจะเปลี่ยนไปใช้งานฐานข้อมูลจำลอง (Local Storage) ในเครื่องแทน");
    } finally {
      setGdriveSyncing(false);
    }
  };

  // 3. Trigger Google OAuth redirect
  const handleConnectGDrive = (clientId: string) => {
    const trimmed = clientId.trim();
    if (!trimmed) return;

    saveClientIdSetting(trimmed);
    setGdriveClientId(trimmed);

    // Redirect to Google OAuth screen
    const redirectUri = window.location.origin;
    window.location.href = getOAuthUrl(trimmed, redirectUri);
  };

  // 4. Disconnect Google Drive
  const handleDisconnectGDrive = () => {
    removeClientIdSetting();
    sessionStorage.removeItem("gdrive_access_token");
    setGdriveToken(null);
    setGdriveClientId(null);
    setGdriveFileId(null);
    setGdriveConnected(false);
    alert("ยกเลิกการเชื่อมต่อเรียบร้อยแล้ว ระบบจะเปลี่ยนกลับมาจัดเก็บข้อมูลภายใน Local Storage ของเบราว์เซอร์นี้แทน");
  };

  // 5. Save changes from Admin Customiser
  const handleSaveData = async (newData: PATeacherData): Promise<{ success: boolean; error?: string }> => {
    let success = false;
    let errorMsg = "";

    // Save to Firebase Cloud Firestore if configured
    if (isFirebaseConfigured()) {
      const fsRes = await savePortfolioToFirestore(newData);
      if (fsRes.success) {
        success = true;
        setPortfolioData(newData);
        localStorage.setItem(PORTFOLIO_STORAGE_KEY, JSON.stringify(newData));
        console.log("Portfolio saved successfully to Firebase Cloud Firestore.");
      } else {
        console.warn("Firestore save failed, falling back to server backend save:", fsRes.error);
        errorMsg = fsRes.error || "Firebase save error";
      }
    }

    // Save to Server Backend
    try {
      const authPassword = sessionStorage.getItem('admin_portfolio_password') || newData.adminPassword || "1234";
      const response = await fetch("/api/portfolio", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-admin-password": authPassword
        },
        body: JSON.stringify(newData)
      });
      if (response.ok) {
        console.log("Portfolio saved successfully to server database.");
        
        // Update local state & cache on successful save
        setPortfolioData(newData);
        localStorage.setItem(PORTFOLIO_STORAGE_KEY, JSON.stringify(newData));
        
        // Update verified session password to the new one if updated
        if (newData.adminPassword) {
          sessionStorage.setItem('admin_portfolio_password', newData.adminPassword);
        }
        success = true;
        errorMsg = "";
      } else {
        if (!success) {
          const errData = await response.json().catch(() => ({}));
          errorMsg = errData.error || response.statusText;
          console.error("Server database save failed:", errorMsg);
        }
      }
    } catch (err: any) {
      if (!success) {
        errorMsg = err.message || "Network connection failed";
        console.error("Failed to save to server database:", err);
      }
    }

    // Save to Google Drive if connected and token is active
    if (success && gdriveConnected && gdriveToken) {
      setGdriveSyncing(true);
      try {
        await uploadPortfolioToDrive(gdriveToken, newData, gdriveFileId);
        setHasUnsavedChanges(false);
        console.log("Changes pushed to Google Drive successfully.");
      } catch (err) {
        console.error("Failed to upload changes to Google Drive:", err);
      } finally {
        setGdriveSyncing(false);
      }
    } else {
      setHasUnsavedChanges(!success);
    }

    return { success, error: errorMsg };
  };

  // 6. Reset portfolio config back to defaults
  const handleResetData = async () => {
    setPortfolioData(defaultPortfolioData);
    localStorage.removeItem(PORTFOLIO_STORAGE_KEY);
    setHasUnsavedChanges(false);
    
    // Reset on Server Backend
    try {
      await fetch("/api/portfolio", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-admin-password": defaultPortfolioData.adminPassword || "1234"
        },
        body: JSON.stringify(defaultPortfolioData)
      });
      console.log("Server database reset successfully.");
    } catch (err) {
      console.error("Failed to reset server database:", err);
    }
    
    // If connected to Google Drive, also reset on cloud
    if (gdriveConnected && gdriveToken && gdriveFileId) {
      uploadPortfolioToDrive(gdriveToken, defaultPortfolioData, gdriveFileId)
        .catch(err => console.error("Cloud reset failed:", err));
    }
  };

  // 7. Export backup JSON
  const handleExportJSON = () => {
    const dataStr = JSON.stringify(portfolioData, null, 2);
    const dataUri = 'data:application/json;charset=utf-8,'+ encodeURIComponent(dataStr);
    
    const exportFileDefaultName = 'teacher_pa_portfolio_backup.json';
    
    const linkElement = document.createElement('a');
    linkElement.setAttribute('href', dataUri);
    linkElement.setAttribute('download', exportFileDefaultName);
    linkElement.click();
  };

  // 8. Import configuration JSON
  const handleImportJSON = (file: File) => {
    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const parsed = JSON.parse(event.target?.result as string);
        if (parsed && parsed.profile && parsed.dimensions && parsed.challenge) {
          handleSaveData(parsed);
        } else {
          alert("รูปแบบไฟล์ข้อมูลสำรองไม่ถูกต้อง กรุณาตรวจสอบความสมบูรณ์ของไฟล์");
        }
      } catch (e) {
        alert("การนำเข้าข้อมูลล้มเหลว กรุณาอัปโหลดไฟล์ JSON ที่ถูกต้องสำหรับการประเมิน วPA");
      }
    };
    reader.readAsText(file);
  };

  // Helper to check section visibility in navbar customisations
  const isSectionVisible = (id: string) => {
    if (!portfolioData.navItems) return true;
    const item = portfolioData.navItems.find(n => n.id === id);
    return item ? item.isVisible : true;
  };

  return (
    <div className={`min-h-screen font-sans antialiased scroll-smooth transition-colors duration-300 ${
      isDarkMode 
        ? 'bg-slate-950 text-slate-100 selection:bg-emerald-500 selection:text-slate-950' 
        : 'bg-slate-50 text-slate-800 selection:bg-emerald-200 selection:text-slate-900'
    }`}>
      {/* Navbar with theme switch & storage connections */}
      <Navbar
        name={portfolioData.profile.name}
        navItems={portfolioData.navItems}
        onOpenAdmin={() => setIsAdminOpen(true)}
        gdriveConnected={gdriveConnected}
        hasUnsavedChanges={hasUnsavedChanges}
        isDarkMode={isDarkMode}
        onToggleDarkMode={handleToggleDarkMode}
      />

      {/* Main Content Sections */}
      <main className="relative">
        {/* Sync loading Overlay spinner if syncing is active */}
        {gdriveSyncing && (
          <div className="fixed bottom-6 right-6 z-40 bg-slate-950/90 border border-emerald-500/20 px-4 py-2.5 rounded-xl text-xs text-emerald-400 font-mono shadow-xl shadow-black/40 flex items-center gap-2 animate-pulse">
            <span className="w-3.5 h-3.5 border-2 border-emerald-400 border-t-transparent rounded-full animate-spin" />
            กำลังซิงค์ Google Drive...
          </div>
        )}

        <Hero 
          profile={portfolioData.profile} 
          isDarkMode={isDarkMode}
        />
        
        {isSectionVisible('profile') && (
          <About 
            profile={portfolioData.profile} 
            isDarkMode={isDarkMode}
          />
        )}

        {isSectionVisible('education') && (
          <Education
            education={portfolioData.education || []}
            isDarkMode={isDarkMode}
          />
        )}
        
        {portfolioData.dimensions && portfolioData.dimensions.some(dim => isSectionVisible(dim.id)) && (
          <PAIndicators 
            dimensions={portfolioData.dimensions.filter(dim => {
              if (dim.id === 'dim-1') return isSectionVisible('dim-1');
              if (dim.id === 'dim-2') return isSectionVisible('dim-2');
              if (dim.id === 'dim-3') return isSectionVisible('dim-3');
              return true;
            })} 
            isDarkMode={isDarkMode}
          />
        )}

        {portfolioData.chartData && portfolioData.chartData.length > 0 && (
          <StatsChart
            chartData={portfolioData.chartData}
            isDarkMode={isDarkMode}
          />
        )}
        
        {isSectionVisible('challenge') && (
          <PAChallenge 
            challenge={portfolioData.challenge} 
            isDarkMode={isDarkMode}
          />
        )}

        {isSectionVisible('learnerResults') && (
          <LearnerResults
            learnerResults={portfolioData.learnerResults || { description: '', evidence: [] }}
            isDarkMode={isDarkMode}
          />
        )}

        {portfolioData.customSections && portfolioData.customSections.length > 0 && (
          <CustomSections
            customSections={portfolioData.customSections.filter(sec => isSectionVisible(sec.id))}
            isDarkMode={isDarkMode}
          />
        )}

        {isSectionVisible('awards') && (
          <Awards
            awards={portfolioData.awards || []}
            isDarkMode={isDarkMode}
          />
        )}
        
        {isSectionVisible('contact') && (
          <Contact 
            profile={portfolioData.profile} 
            isDarkMode={isDarkMode}
          />
        )}
      </main>

      {/* Professional Localized Footer */}
      <footer className={`py-12 border-t text-center text-xs font-mono transition-colors duration-300 ${
        isDarkMode ? 'border-slate-900 bg-slate-950/80 text-slate-500' : 'border-slate-200 bg-white text-slate-400 shadow-sm'
      }`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-2">
          <p className="font-bold">© {new Date().getFullYear()} {portfolioData.profile.name}. ระบบประเมินวิทยฐานะ วPA ครูยุคดิจิทัล</p>
          <p className={isDarkMode ? 'text-slate-650' : 'text-slate-300'}>พัฒนาด้วยเทคโนโลยี React 19, Vite, Tailwind CSS & Motion. จัดเก็บข้อมูลแบบไฮบริดบนคลาวด์ Google Drive</p>
        </div>
      </footer>

      {/* Admin Panel Drawer Console */}
      <AdminPanel
        data={portfolioData}
        isOpen={isAdminOpen}
        onClose={() => setIsAdminOpen(false)}
        onSave={handleSaveData}
        onReset={handleResetData}
        onExport={handleExportJSON}
        onImport={handleImportJSON}
        
        gdriveConnected={gdriveConnected}
        gdriveClientId={gdriveClientId}
        onConnectGDrive={handleConnectGDrive}
        onDisconnectGDrive={handleDisconnectGDrive}
      />

      {/* Floating Visitor Stats Widget */}
      <VisitorStats isDarkMode={isDarkMode} />
    </div>
  );
}
