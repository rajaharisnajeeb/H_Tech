
import React, { useState, useEffect } from 'react';
import { Target, CheckCircle, XCircle, TrendingUp, Zap, BarChart, Facebook, Instagram, Video, AlertTriangle, AlertCircle, PieChart, Youtube, Linkedin, Ghost, Pin } from 'lucide-react';
import { Platform, CompetitorAnalysisResult } from '../types';
import { analyzeCompetitor } from '../services/geminiService';
import { useLanguage } from '../contexts/LanguageContext';

const XLogo = ({ size = 24, className }: { size?: number, className?: string }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" className={className}>
    <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
  </svg>
);

const TikTokLogo = ({ size = 24, className }: { size?: number, className?: string }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" className={className}>
    <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64 2.93 2.93 0 0 1 .88.13V9.4a6.84 6.84 0 0 0-1-.05A6.33 6.33 0 0 0 5 20.1a6.34 6.34 0 0 0 10.86-4.43v-7a8.16 8.16 0 0 0 4.77 1.52v-3.4a4.85 4.85 0 0 1-1-.1z"/>
  </svg>
);

const RedditLogo = ({ size = 24, className }: { size?: number, className?: string }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" className={className}>
    <path d="M12 22C6.477 22 2 17.523 2 12S6.477 2 12 2s10 4.477 10 10-4.477 10-10 10zm5.74-6.194a3.176 3.176 0 0 0-1.234-5.244 8.71 8.71 0 0 0-3.358-.84l.582-2.73 2.474.553a1.996 1.996 0 0 0 3.868.216 1.997 1.997 0 0 0-3.664-.817l-2.755-.616a.23.23 0 0 0-.275.176l-.689 3.235c-3.15.22-5.513 1.977-5.513 4.075 0 1.25.828 2.345 2.096 3.01a3.18 3.18 0 0 0 2.21 2.99 8.356 8.356 0 0 0 3.109.28 3.18 3.18 0 0 0 2.24-2.925 3.17 3.17 0 0 0 .906-1.363zM9.5 14.5a1.5 1.5 0 1 1 0-3 1.5 1.5 0 0 1 0 3zm4.995 3.167a3.864 3.864 0 0 1-4.99 0 .232.232 0 1 1 .317-.339 3.393 3.393 0 0 0 4.356 0 .231.231 0 0 1 .317.34zM14.5 14.5a1.5 1.5 0 1 1 0-3 1.5 1.5 0 0 1 0 3z"/>
  </svg>
);

const GoogleLogo = ({ size = 24, className }: { size?: number, className?: string }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" className={className}>
    <path d="M12.48 10.92v3.28h7.84c-.24 1.84-.853 3.187-1.787 4.133-1.147 1.147-2.933 2.4-6.053 2.4-4.827 0-8.6-3.893-8.6-8.72s3.773-8.72 8.6-8.72c2.6 0 4.507 1.027 5.907 2.347l2.307-2.307C18.747 1.44 16.133 0 12.48 0 5.867 0 .533 5.333.533 12S5.867 24 12.48 24c3.44 0 6.053-1.147 8.213-3.387 2.187-2.187 2.853-5.227 2.853-7.693 0-.76-.067-1.467-.173-2h-10.893z"/>
  </svg>
);

const PLATFORMS = [
  { id: Platform.Instagram, name: 'Instagram', icon: <Instagram size={18} />, color: 'bg-pink-600' },
  { id: Platform.TikTok, name: 'TikTok', icon: <TikTokLogo size={18} />, color: 'bg-black dark:bg-slate-800' },
  { id: Platform.Facebook, name: 'Facebook', icon: <Facebook size={18} />, color: 'bg-blue-600' },
  { id: Platform.X, name: 'X', icon: <XLogo size={18} />, color: 'bg-slate-900 dark:bg-slate-700' },
  { id: Platform.YouTube, name: 'YouTube', icon: <Youtube size={18} />, color: 'bg-red-600' },
  { id: Platform.LinkedIn, name: 'LinkedIn', icon: <Linkedin size={18} />, color: 'bg-blue-700' },
  { id: Platform.Pinterest, name: 'Pinterest', icon: <Pin size={18} />, color: 'bg-red-700' },
  { id: Platform.Snapchat, name: 'Snapchat', icon: <Ghost size={18} />, color: 'bg-yellow-400 text-slate-900' },
  { id: Platform.Reddit, name: 'Reddit', icon: <RedditLogo size={18} />, color: 'bg-orange-600' },
  { id: Platform.Google, name: 'Google', icon: <GoogleLogo size={18} />, color: 'bg-green-600' },
];

export const CompetitorAnalysis: React.FC = () => {
  const [handle, setHandle] = useState('');
  const [niche, setNiche] = useState('');
  const [selectedPlatform, setSelectedPlatform] = useState<Platform>(Platform.Instagram);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<CompetitorAnalysisResult | null>(null);
  const [loadingStep, setLoadingStep] = useState(0);
  const [currentIconIndex, setCurrentIconIndex] = useState(0);
  const [error, setError] = useState('');
  
  const { t, language, dir } = useLanguage();

  const loadingMessages = language === 'ur' ? [
    'پروفائل ڈیٹا اکٹھا کیا جا رہا ہے...',
    'مواد اور حکمت عملی کا تجزیہ...',
    'انگیجمنٹ میٹرکس کی جانچ...',
    'گروتھ رپورٹ تیار کی جا رہی ہے...'
  ] : [
    'Gathering profile data...',
    'Analyzing content strategy...',
    'Calculating engagement metrics...',
    'Finalizing growth report...'
  ];

  useEffect(() => {
    let interval: any;
    let iconInterval: any;
    if (loading) {
      setLoadingStep(0);
      setCurrentIconIndex(0);
      
      // Update message every 1.5s
      interval = setInterval(() => {
        setLoadingStep((prev) => (prev + 1) % loadingMessages.length);
      }, 1500);

      // Cycle platform icons every 400ms to simulate "scanning"
      iconInterval = setInterval(() => {
        setCurrentIconIndex((prev) => (prev + 1) % PLATFORMS.length);
      }, 400);
    }
    return () => {
      clearInterval(interval);
      clearInterval(iconInterval);
    };
  }, [loading, language]);

  const handleAnalyze = async () => {
    if (!handle || !niche) return;
    setLoading(true);
    setResult(null);
    setError('');
    
    try {
      const data = await analyzeCompetitor(handle, selectedPlatform, niche, language);
      if (data) {
        setResult(data);
      } else {
        setError(language === 'ur' ? 'تجزیہ ناکام رہا۔ براہ کرم دوبارہ کوشش کریں۔' : 'Analysis failed. Please try again.');
      }
    } catch (e) {
      console.error(e);
      setError(language === 'ur' ? 'ایک غیر متوقع خرابی پیش آگئی۔' : 'An unexpected error occurred.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-10 max-w-5xl mx-auto">
      <div className="text-center space-y-3">
        <h2 className="text-4xl font-black text-slate-900 dark:text-white">{t.competitor.title}</h2>
        <p className="text-slate-500 dark:text-slate-400 text-lg">{t.competitor.subtitle}</p>
      </div>

      <div className="bg-white dark:bg-slate-900 p-8 rounded-3xl shadow-xl shadow-slate-200/50 dark:shadow-slate-950/50 border border-slate-100 dark:border-slate-800 transition-all duration-300">
        {/* Input Section */}
        <div className={`mb-10 space-y-8 ${loading ? 'opacity-50 pointer-events-none grayscale' : ''}`}>
          <div className="space-y-4">
            <label className={`text-sm font-bold text-slate-700 dark:text-slate-300 block ${dir === 'rtl' ? 'text-right' : 'text-left'}`}>
              {t.competitor.platformLabel}
            </label>
            <div className={`flex flex-wrap gap-4 ${dir === 'rtl' ? 'justify-end' : 'justify-start'}`}>
              {PLATFORMS.map((p) => (
                <button
                  key={p.id}
                  onClick={() => setSelectedPlatform(p.id)}
                  className={`flex items-center gap-3 px-5 py-3.5 rounded-2xl transition-all border ${
                    selectedPlatform === p.id 
                      ? `${p.color} text-white border-transparent shadow-lg scale-105` 
                      : 'bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-400 border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-700'
                  }`}
                >
                  {p.icon}
                  <span className="font-bold text-sm">{p.name}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="space-y-3">
               <label className={`text-sm font-bold text-slate-700 dark:text-slate-300 block ${dir === 'rtl' ? 'text-right' : 'text-left'}`}>{t.competitor.nicheLabel}</label>
               <input
                type="text"
                value={niche}
                onChange={(e) => { setNiche(e.target.value); setError(''); }}
                placeholder={t.competitor.nichePlaceholder}
                className={`w-full p-4 rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/50 text-slate-900 dark:text-white focus:ring-4 focus:ring-purple-500/20 focus:border-purple-500 transition-all ${dir === 'rtl' ? 'text-right' : 'text-left'}`}
              />
            </div>
            <div className="space-y-3">
              <label className={`text-sm font-bold text-slate-700 dark:text-slate-300 block ${dir === 'rtl' ? 'text-right' : 'text-left'}`}>{t.competitor.handleLabel}</label>
              <input
                type="text"
                value={handle}
                onChange={(e) => { setHandle(e.target.value); setError(''); }}
                placeholder="@username"
                className={`w-full p-4 rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/50 text-slate-900 dark:text-white focus:ring-4 focus:ring-purple-500/20 focus:border-purple-500 transition-all ${dir === 'rtl' ? 'text-right' : 'text-left'}`}
              />
            </div>
          </div>
        </div>
        
        {/* Error Message */}
        {error && (
          <div className="mb-6 p-4 bg-red-50 dark:bg-red-900/20 border border-red-100 dark:border-red-800 rounded-2xl flex items-center justify-center gap-2 text-red-600 dark:text-red-400 font-bold animate-in fade-in slide-in-from-top-2">
            <AlertCircle size={20} />
            <span>{error}</span>
          </div>
        )}
        
        {/* Action / Loading Area */}
        <div className="mt-4">
          {!loading ? (
            <button
              onClick={handleAnalyze}
              disabled={!handle || !niche}
              className="w-full bg-slate-900 dark:bg-white text-white dark:text-slate-900 py-5 rounded-2xl font-bold text-lg hover:shadow-xl hover:shadow-slate-900/20 dark:hover:shadow-white/10 hover:-translate-y-1 transition-all flex justify-center items-center gap-3 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
            >
              <Target size={20} />
              <span>{t.competitor.analyzeBtn}</span>
            </button>
          ) : (
            <div className="w-full bg-slate-900 rounded-3xl p-10 relative overflow-hidden animate-in fade-in zoom-in-95 duration-300 shadow-2xl border border-slate-700">
               {/* Ambient Background Glow */}
               <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-80 h-80 bg-indigo-500/20 rounded-full blur-[80px] animate-pulse"></div>
               
               <div className="relative z-10 flex flex-col items-center justify-center">
                  {/* Radar/Scanner Animation */}
                  <div className="relative w-24 h-24 mb-8 flex items-center justify-center">
                     {/* Expanding Rings */}
                     <div className="absolute inset-0 border border-indigo-500/30 rounded-full animate-[ping_2s_linear_infinite]"></div>
                     <div className="absolute inset-0 border border-indigo-400/20 rounded-full animate-[ping_2s_linear_infinite_0.5s]"></div>
                     
                     {/* Central Icon Container */}
                     <div className="relative z-10 w-20 h-20 bg-slate-800 rounded-full flex items-center justify-center border border-slate-600 shadow-lg shadow-indigo-500/30">
                        <div className="text-indigo-400 transform transition-all duration-300 scale-110">
                           {PLATFORMS[currentIconIndex] && PLATFORMS[currentIconIndex].icon && React.cloneElement(PLATFORMS[currentIconIndex].icon as React.ReactElement, { size: 40 })}
                        </div>
                     </div>
                  </div>

                  {/* Status Text */}
                  <div className="text-center space-y-3 mb-10">
                     <h3 className="text-2xl font-black text-white tracking-tight">
                       {t.competitor.analyzing}
                     </h3>
                     <p className="text-slate-400 font-medium min-h-[1.5rem]">
                       {loadingMessages[loadingStep]}
                     </p>
                  </div>

                  {/* Step Progress Bar */}
                  <div className="flex items-center gap-2 w-full max-w-sm">
                    {loadingMessages.map((_, idx) => (
                       <div 
                         key={idx} 
                         className={`h-1.5 rounded-full transition-all duration-500 ease-out ${
                           idx <= loadingStep ? 'flex-1 bg-gradient-to-r from-indigo-500 to-purple-500 shadow-[0_0_8px_rgba(99,102,241,0.6)]' : 'w-2 bg-slate-700'
                         }`}
                       />
                    ))}
                  </div>
               </div>
            </div>
          )}
        </div>
      </div>

      {result && !loading && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 animate-in fade-in slide-in-from-bottom-8 duration-500">
          
          {/* Result Header with Platform Icon */}
          <div className={`md:col-span-2 ${PLATFORMS.find(p => p.id === selectedPlatform)?.color} text-white p-8 rounded-3xl shadow-xl relative overflow-hidden group`}>
             <div className="absolute top-0 right-0 p-4 opacity-10 transform rotate-12 scale-150 transition-transform group-hover:scale-175 duration-700">
               {PLATFORMS.find(p => p.id === selectedPlatform)?.icon && 
                React.cloneElement(PLATFORMS.find(p => p.id === selectedPlatform)?.icon as React.ReactElement, { size: 120 })}
             </div>
             
             <div className={`relative z-10 flex items-center gap-6 ${dir === 'rtl' ? 'flex-row-reverse' : ''}`}>
                <div className="p-4 bg-white/20 backdrop-blur-md rounded-2xl shadow-inner border border-white/10">
                  {PLATFORMS.find(p => p.id === selectedPlatform)?.icon && 
                   React.cloneElement(PLATFORMS.find(p => p.id === selectedPlatform)?.icon as React.ReactElement, { size: 40, className: "text-white" })}
                </div>
                <div className={dir === 'rtl' ? 'text-right' : 'text-left'}>
                   <p className="text-white/80 font-bold mb-1">{t.competitor.handleLabel}</p>
                   <h2 className="text-4xl font-black tracking-tight">{result.competitorName}</h2>
                </div>
             </div>
          </div>
          
          {/* Strategy & Frequency - Full Width */}
          <div className="bg-white dark:bg-slate-900 p-8 rounded-3xl shadow-sm border border-indigo-100 dark:border-slate-800 md:col-span-2">
             <div className="flex items-center gap-4 mb-8">
               <div className="p-3 bg-indigo-50 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400 rounded-2xl">
                 <BarChart size={24} />
               </div>
               <h3 className="text-xl font-bold text-slate-900 dark:text-white">{t.competitor.postingStrategy}</h3>
             </div>
             
             <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
               <div className="bg-slate-50 dark:bg-slate-800/50 p-6 rounded-2xl border border-slate-100 dark:border-slate-800">
                 <span className={`text-xs font-bold text-slate-400 uppercase block mb-2 tracking-wider ${dir === 'rtl' ? 'text-right' : 'text-left'}`}>{t.competitor.frequency}</span>
                 <p className={`font-black text-xl text-slate-800 dark:text-white ${dir === 'rtl' ? 'text-right' : 'text-left'}`}>{result.postingFrequency}</p>
               </div>
               <div className="bg-slate-50 dark:bg-slate-800/50 p-6 rounded-2xl border border-slate-100 dark:border-slate-800">
                 <span className={`text-xs font-bold text-slate-400 uppercase block mb-2 tracking-wider ${dir === 'rtl' ? 'text-right' : 'text-left'}`}>{t.competitor.contentStrategy}</span>
                 <p className={`text-slate-600 dark:text-slate-300 font-medium leading-relaxed ${dir === 'rtl' ? 'text-right' : 'text-left'}`}>{result.contentStrategy}</p>
               </div>
             </div>
          </div>

          {/* SWOT Analysis - Full Width 2x2 Grid */}
          <div className="bg-white dark:bg-slate-900 p-8 rounded-3xl shadow-sm border border-slate-200 dark:border-slate-800 md:col-span-2 relative overflow-hidden">
            <div className="absolute top-0 left-0 w-full h-1.5 bg-gradient-to-r from-green-400 via-blue-500 to-red-500 opacity-80"></div>
            
            <h3 className="text-2xl font-black text-slate-900 dark:text-white mb-8 flex items-center justify-center gap-3">
               <div className="p-2 bg-slate-100 dark:bg-slate-800 rounded-xl">
                 <PieChart size={24} className="text-slate-700 dark:text-slate-300" />
               </div>
               <span>{t.competitor.swot}</span>
            </h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Strengths */}
              <div className="border border-green-100 dark:border-green-900/50 bg-green-50/50 dark:bg-green-900/10 rounded-2xl p-6 hover:bg-green-50 dark:hover:bg-green-900/20 transition-all duration-300 hover:scale-[1.01] hover:shadow-lg hover:shadow-green-500/5">
                <h4 className={`flex items-center gap-2 font-bold text-green-700 dark:text-green-400 mb-4 pb-3 border-b border-green-200 dark:border-green-800/50 ${dir === 'rtl' ? 'flex-row-reverse' : ''}`}>
                  <div className="p-1.5 bg-green-100 dark:bg-green-900/50 rounded-lg">
                    <CheckCircle size={18} />
                  </div>
                  <span>{t.competitor.strengths}</span>
                </h4>
                <ul className="space-y-3">
                  {result.strengths.map((s, i) => (
                    <li key={i} className={`text-slate-700 dark:text-slate-300 font-medium text-sm flex items-start gap-3 group ${dir === 'rtl' ? 'flex-row-reverse text-right' : 'text-left'}`}>
                       <span className="w-1.5 h-1.5 rounded-full bg-green-400 mt-2 shrink-0 group-hover:scale-150 transition-transform"></span>
                       <span>{s}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Weaknesses */}
              <div className="border border-red-100 dark:border-red-900/50 bg-red-50/50 dark:bg-red-900/10 rounded-2xl p-6 hover:bg-red-50 dark:hover:bg-red-900/20 transition-all duration-300 hover:scale-[1.01] hover:shadow-lg hover:shadow-red-500/5">
                <h4 className={`flex items-center gap-2 font-bold text-red-600 dark:text-red-400 mb-4 pb-3 border-b border-red-200 dark:border-red-800/50 ${dir === 'rtl' ? 'flex-row-reverse' : ''}`}>
                  <div className="p-1.5 bg-red-100 dark:bg-red-900/50 rounded-lg">
                    <XCircle size={18} />
                  </div>
                  <span>{t.competitor.weaknesses}</span>
                </h4>
                <ul className="space-y-3">
                  {result.weaknesses.map((w, i) => (
                    <li key={i} className={`text-slate-700 dark:text-slate-300 font-medium text-sm flex items-start gap-3 group ${dir === 'rtl' ? 'flex-row-reverse text-right' : 'text-left'}`}>
                       <span className="w-1.5 h-1.5 rounded-full bg-red-400 mt-2 shrink-0 group-hover:scale-150 transition-transform"></span>
                       <span>{w}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Opportunities */}
              <div className="border border-blue-100 dark:border-blue-900/50 bg-blue-50/50 dark:bg-blue-900/10 rounded-2xl p-6 hover:bg-blue-50 dark:hover:bg-blue-900/20 transition-all duration-300 hover:scale-[1.01] hover:shadow-lg hover:shadow-blue-500/5">
                <h4 className={`flex items-center gap-2 font-bold text-blue-600 dark:text-blue-400 mb-4 pb-3 border-b border-blue-200 dark:border-blue-800/50 ${dir === 'rtl' ? 'flex-row-reverse' : ''}`}>
                  <div className="p-1.5 bg-blue-100 dark:bg-blue-900/50 rounded-lg">
                    <Zap size={18} />
                  </div>
                  <span>{t.competitor.opportunities}</span>
                </h4>
                <ul className="space-y-3">
                  {result.growthOpportunities.map((op, i) => (
                    <li key={i} className={`text-slate-700 dark:text-slate-300 font-medium text-sm flex items-start gap-3 group ${dir === 'rtl' ? 'flex-row-reverse text-right' : 'text-left'}`}>
                       <span className="w-1.5 h-1.5 rounded-full bg-blue-400 mt-2 shrink-0 group-hover:scale-150 transition-transform"></span>
                       <span>{op}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Threats */}
              <div className="border border-orange-100 dark:border-orange-900/50 bg-orange-50/50 dark:bg-orange-900/10 rounded-2xl p-6 hover:bg-orange-50 dark:hover:bg-orange-900/20 transition-all duration-300 hover:scale-[1.01] hover:shadow-lg hover:shadow-orange-500/5">
                <h4 className={`flex items-center gap-2 font-bold text-orange-600 dark:text-orange-400 mb-4 pb-3 border-b border-orange-200 dark:border-orange-800/50 ${dir === 'rtl' ? 'flex-row-reverse' : ''}`}>
                  <div className="p-1.5 bg-orange-100 dark:bg-orange-900/50 rounded-lg">
                    <AlertTriangle size={18} />
                  </div>
                  <span>{t.competitor.threats}</span>
                </h4>
                <ul className="space-y-3">
                  {result.threats.map((th, i) => (
                    <li key={i} className={`text-slate-700 dark:text-slate-300 font-medium text-sm flex items-start gap-3 group ${dir === 'rtl' ? 'flex-row-reverse text-right' : 'text-left'}`}>
                       <span className="w-1.5 h-1.5 rounded-full bg-orange-400 mt-2 shrink-0 group-hover:scale-150 transition-transform"></span>
                       <span>{th}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
          
           {/* Engagement Tactics - Refined Design */}
           <div className="md:col-span-2">
             <div className="bg-gradient-to-br from-indigo-900 to-purple-900 dark:from-indigo-950 dark:to-purple-950 rounded-3xl p-10 text-white shadow-2xl relative overflow-hidden">
               {/* Decorative background elements */}
               <div className="absolute top-0 right-0 w-80 h-80 bg-white/5 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2"></div>
               <div className="absolute bottom-0 left-0 w-40 h-40 bg-pink-500/20 rounded-full blur-2xl translate-y-1/2 -translate-x-1/2"></div>
               
               <div className="relative z-10">
                 <div className={`flex items-center gap-4 mb-8 ${dir === 'rtl' ? 'flex-row-reverse' : ''}`}>
                   <div className="p-3.5 bg-white/10 backdrop-blur-md rounded-2xl border border-white/20 shadow-inner">
                     <Zap size={28} className="text-yellow-300" fill="currentColor" />
                   </div>
                   <div>
                     <h3 className="text-3xl font-black text-white">{t.competitor.engagementTactics}</h3>
                     <p className="text-indigo-200 text-sm mt-1 font-medium">Proven methods to skyrocket interactions</p>
                   </div>
                 </div>
                 
                 <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    {result.engagementTactics.map((tactic, i) => (
                      <div key={i} className="group flex items-start gap-4 p-5 bg-white/10 backdrop-blur-md rounded-2xl border border-white/10 hover:bg-white/20 transition-all hover:-translate-y-1">
                        <div className="flex-shrink-0 w-8 h-8 flex items-center justify-center bg-indigo-500/50 rounded-lg text-white font-bold border border-white/10 group-hover:scale-110 transition-transform">
                          {i + 1}
                        </div>
                        <p className={`text-indigo-50 leading-relaxed font-medium ${dir === 'rtl' ? 'text-right' : 'text-left'}`}>
                          {tactic}
                        </p>
                      </div>
                    ))}
                 </div>
               </div>
             </div>
          </div>

        </div>
      )}
    </div>
  );
};
