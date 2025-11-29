
import React, { useState, useEffect } from 'react';
import { Menu, LayoutDashboard, PenTool, Search, TrendingUp, Target, X as XIcon, ChevronDown, Moon, Sun, Monitor, Type, ShieldCheck, Palette, Settings, Download, Users } from 'lucide-react';
import { NavItem, Language, BrandColor } from '../types';
import { useLanguage } from '../contexts/LanguageContext';
import { useTheme, BRAND_COLORS } from '../contexts/ThemeContext';
import { GrowthChatbot } from './GrowthChatbot';
import { useAccounts } from '../contexts/AccountContext';

interface LayoutProps {
  children: React.ReactNode;
  activeTab: string;
  setActiveTab: (id: string) => void;
}

const LANGUAGES: { code: Language; label: string; flag: string }[] = [
  { code: 'ur', label: 'اردو', flag: '🇵🇰' },
  { code: 'en', label: 'English', flag: '🇺🇸' },
  { code: 'ar', label: 'العربية', flag: '🇸🇦' },
  { code: 'es', label: 'Español', flag: '🇪🇸' },
  { code: 'fr', label: 'Français', flag: '🇫🇷' },
  { code: 'hi', label: 'हिंदी', flag: '🇮🇳' },
  { code: 'zh', label: '中文', flag: '🇨🇳' },
  { code: 'ru', label: 'Русский', flag: '🇷🇺' },
  { code: 'ja', label: '日本語', flag: '🇯🇵' },
  { code: 'ko', label: '한국어', flag: '🇰🇷' },
];

const AVAILABLE_COLORS: { code: BrandColor; bg: string }[] = [
  { code: 'violet', bg: 'bg-violet-600' },
  { code: 'blue', bg: 'bg-blue-600' },
  { code: 'emerald', bg: 'bg-emerald-600' },
  { code: 'rose', bg: 'bg-rose-600' },
  { code: 'amber', bg: 'bg-amber-600' },
  { code: 'cyan', bg: 'bg-cyan-600' },
];

export const Layout: React.FC<LayoutProps> = ({ children, activeTab, setActiveTab }) => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [showAppearance, setShowAppearance] = useState(false);
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);
  
  const { language, setLanguage, t, dir } = useLanguage();
  const { theme, setTheme, fontScale, setFontScale, brandColor, setBrandColor, brandClasses } = useTheme();
  const { accounts } = useAccounts();

  // Calculate real stats for sidebar graph
  const totalFollowers = accounts.reduce((acc, curr) => acc + curr.followers, 0);
  
  // Format large numbers
  const displayTotal = totalFollowers >= 1000000 
    ? (totalFollowers / 1000000).toFixed(1) + 'M'
    : totalFollowers >= 1000 
      ? (totalFollowers / 1000).toFixed(1) + 'K'
      : totalFollowers.toLocaleString();

  // Generate dynamic bar heights based on top 5 accounts
  const chartBars = React.useMemo(() => {
    if (accounts.length === 0) return [40, 60, 30, 70, 50]; // Default animation if no accounts
    
    // Sort by followers and take top 5
    const topAccounts = [...accounts].sort((a, b) => b.followers - a.followers).slice(0, 5);
    const max = topAccounts[0]?.followers || 1;
    
    // Pad with 0 if less than 5 accounts to keep visual balance
    const bars = topAccounts.map(acc => Math.max(20, Math.round((acc.followers / max) * 90))); // Min 20% height for visibility
    while (bars.length < 5) bars.push(Math.round(Math.random() * 40 + 20));
    
    return bars;
  }, [accounts]);

  const NAV_ITEMS: NavItem[] = [
    { id: 'dashboard', label: t.nav.dashboard, icon: <LayoutDashboard size={20} /> },
    { id: 'accounts', label: t.nav.accounts, icon: <ShieldCheck size={20} /> },
    { id: 'content', label: t.nav.content, icon: <PenTool size={20} /> },
    { id: 'competitor', label: t.nav.competitor, icon: <Target size={20} /> },
    { id: 'keywords', label: t.nav.keywords, icon: <Search size={20} /> },
    { id: 'analytics', label: t.nav.growth, icon: <TrendingUp size={20} /> },
  ];

  useEffect(() => {
    const handleBeforeInstallPrompt = (e: any) => {
      e.preventDefault();
      setDeferredPrompt(e);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    };
  }, []);

  const handleInstallClick = () => {
    if (!deferredPrompt) return;
    deferredPrompt.prompt();
    deferredPrompt.userChoice.then((choiceResult: any) => {
      if (choiceResult.outcome === 'accepted') {
        setDeferredPrompt(null);
      }
    });
  };

  return (
    <div className={`flex h-screen bg-slate-50 dark:bg-slate-950 overflow-hidden transition-colors duration-500 ${dir === 'rtl' ? 'flex-row-reverse' : 'flex-row'}`}>
      {/* Mobile Sidebar Overlay */}
      {isSidebarOpen && (
        <div 
          className="fixed inset-0 bg-black/60 backdrop-blur-sm z-20 md:hidden"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside className={`
        fixed inset-y-0 z-30 w-72 transform transition-transform duration-300 ease-in-out md:relative
        bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl border-r border-slate-200 dark:border-slate-800
        ${dir === 'rtl' ? 'right-0 border-l border-r-0' : 'left-0 border-r'}
        ${isSidebarOpen 
          ? 'translate-x-0' 
          : dir === 'rtl' ? 'translate-x-full md:translate-x-0' : '-translate-x-full md:translate-x-0'
        }
        flex flex-col
      `}>
        <div className="p-8 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
             {/* H Logo */}
             <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${brandClasses.from} ${brandClasses.to} flex items-center justify-center text-white font-black text-2xl shadow-lg shrink-0`}>
               H
             </div>
             <h1 className={`text-xl font-black bg-gradient-to-r ${brandClasses.from} ${brandClasses.via} ${brandClasses.to} bg-clip-text text-transparent leading-none`}>
               {t.appTitle}
             </h1>
          </div>
          <button onClick={() => setIsSidebarOpen(false)} className="md:hidden text-slate-500 hover:text-slate-800 dark:hover:text-white">
            <XIcon size={24} />
          </button>
        </div>
        
        <div className="px-4 mb-2 shrink-0">
           {/* Language Switcher */}
           <div className="relative group mb-4">
             <select
               value={language}
               onChange={(e) => setLanguage(e.target.value as Language)}
               className="w-full appearance-none bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-200 py-3 px-4 rounded-2xl border border-transparent hover:border-slate-200 dark:hover:border-slate-700 focus:outline-none focus:ring-2 focus:ring-opacity-50 transition-all cursor-pointer font-medium"
               style={{ '--tw-ring-color': `var(--${brandColor}-500)` } as React.CSSProperties}
             >
               {LANGUAGES.map((lang) => (
                 <option key={lang.code} value={lang.code}>
                   {lang.flag} {lang.label}
                 </option>
               ))}
             </select>
             <div className={`absolute top-1/2 -translate-y-1/2 pointer-events-none text-slate-400 ${dir === 'rtl' ? 'left-4' : 'right-4'}`}>
               <ChevronDown size={16} />
             </div>
           </div>
        </div>

        {/* Scrollable Nav Area */}
        <nav className="px-4 space-y-2 flex-1 overflow-y-auto custom-scrollbar">
          {NAV_ITEMS.map((item) => (
            <button
              key={item.id}
              onClick={() => {
                setActiveTab(item.id);
                setIsSidebarOpen(false);
              }}
              className={`w-full flex items-center gap-4 px-5 py-3.5 rounded-2xl transition-all duration-300 group ${dir === 'rtl' ? 'text-right' : 'text-left'}
                ${activeTab === item.id 
                  ? `${brandClasses.bg} text-white shadow-lg ${brandClasses.shadow}` 
                  : 'text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-white'
                }
              `}
            >
              <span className={`transition-transform duration-300 ${activeTab === item.id ? 'scale-110' : 'group-hover:scale-110'}`}>
                {item.icon}
              </span>
              <span className="flex-1 font-semibold text-sm">{item.label}</span>
              {activeTab === item.id && (
                <div className={`w-1.5 h-1.5 rounded-full bg-white/50 ${dir === 'rtl' ? 'mr-auto' : 'ml-auto'}`} />
              )}
            </button>
          ))}

          {/* Customize Divider */}
          <div className="pt-4 pb-2">
             <div className="h-px bg-slate-200 dark:bg-slate-800 w-full" />
          </div>

          <button
             onClick={() => setShowAppearance(!showAppearance)}
             className={`w-full flex items-center gap-4 px-5 py-3.5 rounded-2xl transition-all duration-300 group ${dir === 'rtl' ? 'text-right' : 'text-left'}
               text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-white
             `}
          >
             <Settings size={20} className="group-hover:rotate-90 transition-transform duration-500" />
             <span className="flex-1 font-semibold text-sm">{t.nav.customize}</span>
             <ChevronDown size={16} className={`transition-transform duration-300 ${showAppearance ? 'rotate-180' : ''}`} />
          </button>

          {/* Appearance Settings Section */}
          <div className={`space-y-4 overflow-hidden transition-all duration-500 ease-in-out ${showAppearance ? 'max-h-[500px] opacity-100 pb-4' : 'max-h-0 opacity-0'}`}>
             
             {/* Theme Switcher */}
             <div className="bg-slate-50 dark:bg-slate-800/50 p-3 rounded-2xl border border-slate-100 dark:border-slate-800">
                <div className="grid grid-cols-3 gap-1">
                  {(['light', 'system', 'dark'] as const).map((tMode) => (
                    <button
                      key={tMode}
                      onClick={() => setTheme(tMode)}
                      className={`flex items-center justify-center py-2 rounded-xl transition-all duration-300 ${
                        theme === tMode 
                          ? 'bg-white dark:bg-slate-700 shadow-sm ' + brandClasses.text
                          : 'text-slate-400 hover:text-slate-600 dark:hover:text-slate-200'
                      }`}
                    >
                      {tMode === 'light' && <Sun size={18} />}
                      {tMode === 'dark' && <Moon size={18} />}
                      {tMode === 'system' && <Monitor size={18} />}
                    </button>
                  ))}
                </div>
             </div>

             {/* Theme Color Picker */}
             <div className="bg-slate-50 dark:bg-slate-800/50 p-3 rounded-2xl border border-slate-100 dark:border-slate-800">
                <span className={`text-xs font-bold text-slate-400 block mb-3 px-1 ${dir === 'rtl' ? 'text-right' : 'text-left'}`}>
                  {t.nav.themeColor}
                </span>
                <div className="flex flex-wrap gap-2 justify-center">
                   {AVAILABLE_COLORS.map((color) => (
                     <button
                       key={color.code}
                       onClick={() => setBrandColor(color.code)}
                       className={`w-8 h-8 rounded-full ${color.bg} transition-all duration-300 flex items-center justify-center ${
                         brandColor === color.code ? 'ring-2 ring-offset-2 ring-offset-white dark:ring-offset-slate-900 scale-110' : 'hover:scale-105 opacity-80 hover:opacity-100'
                       }`}
                       style={{ '--tw-ring-color': `var(--${color.code}-500)` } as React.CSSProperties}
                     >
                       {brandColor === color.code && <div className="w-2.5 h-2.5 bg-white rounded-full" />}
                     </button>
                   ))}
                </div>
             </div>

             {/* Font Size Slider */}
             <div className="bg-slate-50 dark:bg-slate-800/50 p-4 rounded-2xl border border-slate-100 dark:border-slate-800">
                <div className="flex justify-between items-center mb-2">
                   <span className="text-xs font-bold text-slate-400">{t.nav.fontSize}</span>
                   <span className="text-xs font-bold text-slate-500 dark:text-slate-300">{fontScale}%</span>
                </div>
                <div className="flex items-center gap-3">
                   <span className="text-xs font-bold text-slate-400">A</span>
                   <input 
                     type="range" 
                     min="85" 
                     max="115" 
                     value={fontScale}
                     onChange={(e) => setFontScale(parseInt(e.target.value))}
                     className="w-full h-2 bg-slate-200 dark:bg-slate-700 rounded-lg appearance-none cursor-pointer accent-current"
                     style={{ accentColor: `var(--${brandColor}-600)` }}
                   />
                   <span className="text-lg font-bold text-slate-400">A</span>
                </div>
             </div>
          </div>
          
          {/* PWA Install Button */}
          {deferredPrompt && (
            <button
              onClick={handleInstallClick}
              className={`w-full flex items-center gap-4 px-5 py-3.5 rounded-2xl transition-all duration-300 group ${dir === 'rtl' ? 'text-right' : 'text-left'}
                bg-slate-900 dark:bg-white text-white dark:text-slate-900 shadow-xl mt-4
              `}
            >
              <Download size={20} className="animate-bounce" />
              <span className="flex-1 font-bold text-sm">{t.nav.install}</span>
            </button>
          )}

        </nav>
        
        {/* Footer Promo - Connected to Real Account Data */}
        <div className="p-6 shrink-0 mt-auto">
          <div className="p-6 rounded-3xl bg-gradient-to-br from-slate-900 to-slate-800 dark:from-slate-800 dark:to-slate-900 text-white relative overflow-hidden shadow-2xl group">
            <div className={`absolute top-0 right-0 w-32 h-32 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2 ${brandClasses.bg} opacity-20`}></div>
            <p className="text-xs text-slate-400 text-center mb-3 font-medium uppercase tracking-wider flex items-center justify-center gap-2">
              <Users size={12} />
              {t.accounts.totalAudience}
            </p>
            <div className="flex justify-center items-end gap-1.5 h-10 mb-2">
              {chartBars.map((h, i) => (
                <div 
                  key={i} 
                  className={`w-2.5 rounded-full ${brandClasses.bg} transition-all duration-700 ease-out`} 
                  style={{ height: `${h}%`, opacity: 0.6 + (i * 0.1) }}
                ></div>
              ))}
            </div>
            <p className={`text-center text-xl font-black ${brandClasses.text} bg-clip-text text-transparent bg-gradient-to-r ${brandClasses.from} ${brandClasses.to}`}>
              {displayTotal} 🚀
            </p>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col h-full overflow-hidden relative">
        <header className="bg-white/80 dark:bg-slate-900/80 backdrop-blur-md border-b border-slate-200 dark:border-slate-800 p-4 flex justify-between items-center md:hidden z-10 sticky top-0">
           <div className="flex items-center gap-2">
             <div className={`w-8 h-8 rounded-lg bg-gradient-to-br ${brandClasses.from} ${brandClasses.to} flex items-center justify-center text-white font-black text-lg shadow-md`}>
               H
             </div>
             <h1 className="text-lg font-bold text-slate-800 dark:text-white">{t.appTitle}</h1>
           </div>
           <button onClick={() => setIsSidebarOpen(true)} className="p-2 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition-colors">
             <Menu size={24} />
           </button>
        </header>

        <main className="flex-1 overflow-y-auto p-4 md:p-10 scroll-smooth">
          <div className="max-w-6xl mx-auto w-full animate-in fade-in slide-in-from-bottom-4 duration-700">
            {children}
          </div>
        </main>
      </div>

      {/* Global Bot Widget */}
      <GrowthChatbot />
    </div>
  );
};
