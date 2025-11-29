
import React, { useState } from 'react';
import { Shield, Lock, Plus, Trash2, CheckCircle, Smartphone, Instagram, Facebook, Video, Youtube, Linkedin, Ghost, Pin, Link2, X, Zap, Loader2, Search, Server, Wifi, PenTool, Edit3, Users, Image as ImageIcon, Activity } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import { useAccounts } from '../contexts/AccountContext';
import { Platform, AccountAuditResult } from '../types';
import { auditAccount, getProfileStats } from '../services/geminiService';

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

const PLATFORM_ICONS: Record<string, React.ReactNode> = {
  [Platform.Instagram]: <Instagram size={18} />,
  [Platform.TikTok]: <TikTokLogo size={18} />,
  [Platform.Facebook]: <Facebook size={18} />,
  [Platform.X]: <XLogo size={18} />,
  [Platform.YouTube]: <Youtube size={18} />,
  [Platform.LinkedIn]: <Linkedin size={18} />,
  [Platform.Pinterest]: <Pin size={18} />,
  [Platform.Snapchat]: <Ghost size={18} />,
  [Platform.Reddit]: <RedditLogo size={18} />,
  [Platform.Google]: <GoogleLogo size={18} />,
};

const PLATFORM_COLORS: Record<string, string> = {
  [Platform.Instagram]: 'bg-gradient-to-tr from-yellow-400 via-red-500 to-purple-500',
  [Platform.TikTok]: 'bg-black',
  [Platform.Facebook]: 'bg-blue-600',
  [Platform.X]: 'bg-black',
  [Platform.YouTube]: 'bg-red-600',
  [Platform.LinkedIn]: 'bg-blue-700',
  [Platform.Pinterest]: 'bg-red-700',
  [Platform.Snapchat]: 'bg-yellow-400',
  [Platform.Reddit]: 'bg-orange-600',
  [Platform.Google]: 'bg-green-600',
};

export const AccountManager: React.FC = () => {
  const { t, language, dir } = useLanguage();
  const { accounts, addAccount, removeAccount } = useAccounts();
  
  const [handle, setHandle] = useState('');
  const [followers, setFollowers] = useState('');
  const [following, setFollowing] = useState('');
  const [posts, setPosts] = useState('');
  const [engagementRate, setEngagementRate] = useState('');
  
  const [platform, setPlatform] = useState<Platform>(Platform.Instagram);
  const [isAdding, setIsAdding] = useState(false);
  
  // Connection Flow State
  const [connectionStatus, setConnectionStatus] = useState<'idle' | 'connecting' | 'verified' | 'failed'>('idle');
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [authStep, setAuthStep] = useState(0); 
  
  const [auditLoading, setAuditLoading] = useState<string | null>(null);
  const [auditResults, setAuditResults] = useState<Record<string, AccountAuditResult>>({});

  const handleConnectServer = async () => {
    if (!handle) return;
    setConnectionStatus('connecting');
    setFollowers(''); 
    setFollowing('');
    setPosts('');
    setEngagementRate('');
    
    // Cleanup handle (remove @) for search
    const cleanHandle = handle.replace('@', '').trim();
    
    try {
      const stats = await getProfileStats(cleanHandle, platform);
      
      if (stats && stats.followers > 0) {
        setFollowers(stats.followers.toString());
        setFollowing(stats.following?.toString() || '0');
        setPosts(stats.posts?.toString() || '0');
        setEngagementRate(stats.engagementRate || 'N/A');
        
        if (stats.handle) setHandle(stats.handle); 
        setConnectionStatus('verified');
      } else {
        setConnectionStatus('failed');
      }
    } catch (e) {
      console.error(e);
      setConnectionStatus('failed');
    }
  };

  const handleConfirmAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!handle || !followers) return;
    
    setIsAdding(true);
    // Simulate encryption delay for effect
    await new Promise(r => setTimeout(r, 800));
    await addAccount(platform, handle, parseInt(followers), parseInt(following), parseInt(posts), engagementRate);
    
    // Reset Form
    setHandle('');
    setFollowers('');
    setFollowing('');
    setPosts('');
    setEngagementRate('');
    setConnectionStatus('idle');
    setIsAdding(false);
  };

  const handleQuickConnect = () => {
    setShowAuthModal(true);
    setAuthStep(0);
  };

  const performQuickAuth = async () => {
    setAuthStep(1);
    await new Promise(r => setTimeout(r, 2500));
    // Simulate connection
    await addAccount(platform, '@user_connected_via_app', Math.floor(Math.random() * 50000) + 1000, 500, 120, '2.4%');
    setAuthStep(2);
    setTimeout(() => {
        setShowAuthModal(false);
        setAuthStep(0);
    }, 1000);
  };

  const handleAudit = async (id: string, accountHandle: string, accountPlatform: Platform) => {
    setAuditLoading(id);
    const result = await auditAccount(accountHandle, accountPlatform, language);
    if (result) {
      setAuditResults(prev => ({ ...prev, [id]: result }));
    }
    setAuditLoading(null);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <div className="text-center space-y-4 mb-8">
         <div className="inline-flex items-center gap-2 bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400 px-4 py-2 rounded-full border border-emerald-200 dark:border-emerald-800">
            <Shield size={18} className="animate-pulse" />
            <span className="text-xs font-bold uppercase tracking-wider">{t.accounts.secureBadge}</span>
         </div>
         <h2 className="text-4xl font-black text-slate-900 dark:text-white">{t.accounts.title}</h2>
         <p className="text-slate-500 dark:text-slate-400 text-lg max-w-xl mx-auto">{t.accounts.subtitle}</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* Add Account Form */}
        <div className="bg-white dark:bg-slate-900 p-8 rounded-3xl shadow-xl border border-slate-100 dark:border-slate-800 relative overflow-hidden h-fit">
           <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-500/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2"></div>
           
           <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-6 flex items-center gap-2">
             <Plus className="bg-slate-100 dark:bg-slate-800 p-1 rounded-lg box-content" size={18} />
             {t.accounts.addAccount}
           </h3>

           <div className="space-y-6">
              <div>
                <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 mb-2 uppercase tracking-wide">{t.accounts.platform}</label>
                <div className="flex gap-2 flex-wrap">
                  {Object.values(Platform)
                    .filter(p => ![Platform.Google, Platform.Reddit, Platform.Pinterest, Platform.LinkedIn].includes(p))
                    .map((p) => (
                    <button
                      key={p}
                      onClick={() => { setPlatform(p); setConnectionStatus('idle'); }}
                      className={`p-2.5 rounded-xl border transition-all ${
                        platform === p 
                        ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-900 border-transparent shadow-md' 
                        : 'bg-slate-50 dark:bg-slate-800 text-slate-500 dark:text-slate-400 border-slate-200 dark:border-slate-700 hover:border-slate-300'
                      }`}
                      title={p}
                    >
                      {PLATFORM_ICONS[p]}
                    </button>
                  ))}
                </div>
              </div>

              {/* Quick Connect Button */}
              <button
                onClick={handleQuickConnect}
                className="w-full py-3 bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400 rounded-xl font-bold text-sm border border-blue-100 dark:border-blue-800 hover:bg-blue-100 dark:hover:bg-blue-900/40 transition-colors flex items-center justify-center gap-2"
              >
                <Link2 size={16} />
                Connect {platform} App
              </button>

              <div className="relative">
                 <div className="absolute inset-0 flex items-center">
                    <div className="w-full border-t border-slate-200 dark:border-slate-800"></div>
                 </div>
                 <div className="relative flex justify-center text-xs uppercase">
                    <span className="bg-white dark:bg-slate-900 px-2 text-slate-400">Or Server Connect</span>
                 </div>
              </div>

              {/* Server Connection Form */}
              <div className="space-y-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 mb-2 uppercase tracking-wide">{t.accounts.handle}</label>
                    <div className="flex gap-2">
                        <input 
                            type="text" 
                            value={handle}
                            onChange={(e) => { setHandle(e.target.value); setConnectionStatus('idle'); }}
                            placeholder="@username"
                            className="w-full p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 focus:ring-2 focus:ring-emerald-500/50 outline-none transition-all dark:text-white"
                        />
                    </div>
                  </div>
                  
                  {/* Step 1: Connect Button */}
                  {connectionStatus === 'idle' && (
                     <button
                       onClick={handleConnectServer}
                       disabled={!handle}
                       className="w-full py-4 bg-slate-800 hover:bg-slate-700 text-white rounded-xl font-bold shadow-lg transition-all flex items-center justify-center gap-2 disabled:opacity-50"
                     >
                        <Server size={18} />
                        Connect & Fetch Info
                     </button>
                  )}
                  
                  {/* Step 2: Connecting State */}
                  {connectionStatus === 'connecting' && (
                     <div className="w-full py-4 bg-slate-100 dark:bg-slate-800 text-slate-500 rounded-xl font-bold flex items-center justify-center gap-3 animate-pulse">
                        <Loader2 size={18} className="animate-spin" />
                        Connecting to {platform}...
                     </div>
                  )}

                  {/* Step 3: Verified / Failed State (Both show form now) */}
                  {(connectionStatus === 'verified' || connectionStatus === 'failed') && (
                     <form onSubmit={handleConfirmAdd} className="space-y-4 animate-in fade-in slide-in-from-top-2">
                        {connectionStatus === 'verified' ? (
                            <div className="bg-green-50 dark:bg-green-900/20 text-green-700 dark:text-green-300 p-3 rounded-xl flex items-center gap-2 text-sm font-bold border border-green-100 dark:border-green-800">
                                <CheckCircle size={16} />
                                Account Verified Successfully
                            </div>
                        ) : (
                            <div className="bg-amber-50 dark:bg-amber-900/20 text-amber-700 dark:text-amber-300 p-3 rounded-xl flex items-center gap-2 text-sm font-bold border border-amber-100 dark:border-amber-800">
                                <Edit3 size={16} />
                                Auto-detect failed. Please enter details manually.
                            </div>
                        )}

                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 mb-2 uppercase tracking-wide">{t.accounts.followers}</label>
                                <input 
                                type="number" 
                                value={followers}
                                onChange={(e) => setFollowers(e.target.value)}
                                placeholder="1000"
                                className="w-full p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 focus:ring-2 focus:ring-emerald-500/50 outline-none transition-all dark:text-white"
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 mb-2 uppercase tracking-wide">Following</label>
                                <input 
                                type="number" 
                                value={following}
                                onChange={(e) => setFollowing(e.target.value)}
                                placeholder="0"
                                className="w-full p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 focus:ring-2 focus:ring-emerald-500/50 outline-none transition-all dark:text-white"
                                />
                            </div>
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 mb-2 uppercase tracking-wide">Total Posts</label>
                                <input 
                                type="number" 
                                value={posts}
                                onChange={(e) => setPosts(e.target.value)}
                                placeholder="0"
                                className="w-full p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 focus:ring-2 focus:ring-emerald-500/50 outline-none transition-all dark:text-white"
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 mb-2 uppercase tracking-wide">Engagement Rate</label>
                                <input 
                                type="text" 
                                value={engagementRate}
                                onChange={(e) => setEngagementRate(e.target.value)}
                                placeholder="2.5%"
                                className="w-full p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 focus:ring-2 focus:ring-emerald-500/50 outline-none transition-all dark:text-white"
                                />
                            </div>
                        </div>

                        <button
                            type="submit"
                            disabled={isAdding || !followers}
                            className="w-full py-4 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl font-bold text-lg shadow-lg shadow-emerald-500/20 transition-all hover:-translate-y-1 flex items-center justify-center gap-2 disabled:opacity-50"
                        >
                            {isAdding ? <Loader2 size={18} className="animate-spin" /> : <Lock size={18} />}
                            {t.accounts.connect}
                        </button>
                     </form>
                  )}
              </div>
              
              <p className="text-[10px] text-center text-slate-400 flex items-center justify-center gap-1">
                <Shield size={10} />
                {t.accounts.securityNote}
              </p>
           </div>
        </div>

        {/* Connected Accounts List */}
        <div className="space-y-6">
           <h3 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
             <CheckCircle className="text-emerald-500" size={20} />
             {t.accounts.connected}
             <span className="bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 px-2 py-0.5 rounded-full text-xs">{accounts.length}</span>
           </h3>

           {accounts.length === 0 ? (
             <div className="h-64 flex flex-col items-center justify-center text-center p-8 bg-slate-50 dark:bg-slate-800/30 rounded-3xl border-2 border-dashed border-slate-200 dark:border-slate-800">
               <div className="w-16 h-16 bg-slate-200 dark:bg-slate-700 rounded-full flex items-center justify-center mb-4 opacity-50">
                 <Smartphone size={32} />
               </div>
               <p className="text-slate-500 font-medium">{t.accounts.noAccounts}</p>
             </div>
           ) : (
             <div className="space-y-4 max-h-[600px] overflow-y-auto custom-scrollbar">
               {accounts.map((acc) => (
                 <div key={acc.id} className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-100 dark:border-slate-800 shadow-sm transition-all hover:shadow-md">
                    <div className="flex items-center justify-between mb-4">
                       <div className="flex items-center gap-4">
                          <div className="w-12 h-12 rounded-xl bg-slate-50 dark:bg-slate-800 flex items-center justify-center text-slate-600 dark:text-slate-300 relative">
                             {PLATFORM_ICONS[acc.platform]}
                             <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-green-500 rounded-full border-2 border-white dark:border-slate-900"></div>
                          </div>
                          <div>
                             <h4 className="font-bold text-slate-900 dark:text-white text-lg">{acc.handle}</h4>
                             <div className="flex items-center gap-2 text-xs text-slate-500">
                                <span className="font-semibold">{acc.platform}</span>
                                <span>•</span>
                                <span>{acc.followers.toLocaleString()} {t.accounts.followers}</span>
                             </div>
                          </div>
                       </div>
                       <button 
                         onClick={() => removeAccount(acc.id)}
                         className="p-2 text-slate-300 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors"
                       >
                         <Trash2 size={18} />
                       </button>
                    </div>

                    <div className="grid grid-cols-3 gap-2 mb-4">
                       <div className="bg-slate-50 dark:bg-slate-800/50 p-2 rounded-lg text-center">
                          <span className="block text-[10px] text-slate-400 uppercase font-bold">Following</span>
                          <span className="block font-bold text-slate-700 dark:text-slate-200">{acc.following ? acc.following.toLocaleString() : '-'}</span>
                       </div>
                       <div className="bg-slate-50 dark:bg-slate-800/50 p-2 rounded-lg text-center">
                          <span className="block text-[10px] text-slate-400 uppercase font-bold">Posts</span>
                          <span className="block font-bold text-slate-700 dark:text-slate-200">{acc.posts ? acc.posts.toLocaleString() : '-'}</span>
                       </div>
                       <div className="bg-slate-50 dark:bg-slate-800/50 p-2 rounded-lg text-center">
                          <span className="block text-[10px] text-slate-400 uppercase font-bold">Eng. Rate</span>
                          <span className="block font-bold text-emerald-600 dark:text-emerald-400">{acc.engagementRate || '-'}</span>
                       </div>
                    </div>

                    {/* Audit Section */}
                    <div className="border-t border-slate-100 dark:border-slate-800 pt-4 mt-2">
                       {auditResults[acc.id] ? (
                          <div className="space-y-2 animate-in fade-in">
                             <div className="flex justify-between items-center">
                                <span className="text-xs font-bold uppercase text-slate-500">{t.accounts.audit.score}</span>
                                <span className={`text-sm font-black px-2 py-0.5 rounded-md ${
                                   auditResults[acc.id].healthScore > 70 ? 'bg-green-100 text-green-700 dark:bg-green-900/50 dark:text-green-300' : 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/50 dark:text-yellow-300'
                                }`}>{auditResults[acc.id].healthScore}/100</span>
                             </div>
                             <p className="text-xs text-slate-600 dark:text-slate-300 line-clamp-2">{auditResults[acc.id].summary}</p>
                             <div className="bg-indigo-50 dark:bg-indigo-900/20 p-2 rounded-lg text-xs text-indigo-700 dark:text-indigo-300 flex gap-2 items-start">
                                <Zap size={14} className="mt-0.5 shrink-0" />
                                <span>{auditResults[acc.id].topTip}</span>
                             </div>
                          </div>
                       ) : (
                          <button 
                            onClick={() => handleAudit(acc.id, acc.handle, acc.platform)}
                            disabled={!!auditLoading}
                            className="w-full py-2 bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 rounded-lg text-xs font-bold transition-colors flex items-center justify-center gap-2"
                          >
                             {auditLoading === acc.id ? <Loader2 size={14} className="animate-spin" /> : <Zap size={14} />}
                             {auditLoading === acc.id ? t.accounts.audit.analyzing : t.accounts.audit.btn}
                          </button>
                       )}
                    </div>
                 </div>
               ))}
             </div>
           )}
        </div>
      </div>

      {/* Simulated OAuth Modal */}
      {showAuthModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
           <div className="bg-white dark:bg-slate-900 w-full max-w-sm rounded-[32px] overflow-hidden shadow-2xl relative">
              
              {/* Fake Browser Header */}
              <div className="bg-slate-100 dark:bg-slate-800 p-3 flex items-center justify-center relative border-b border-slate-200 dark:border-slate-700">
                 <button onClick={() => setShowAuthModal(false)} className="absolute left-4 text-slate-400 hover:text-slate-600">
                    <X size={20} />
                 </button>
                 <div className="flex flex-col items-center">
                    <div className="flex items-center gap-1 text-xs font-bold text-slate-500">
                       <Lock size={10} />
                       secure-auth.social
                    </div>
                 </div>
              </div>

              {authStep === 0 && (
                 <div className="p-8 flex flex-col items-center text-center">
                    <div className={`w-20 h-20 ${PLATFORM_COLORS[platform] || 'bg-slate-500'} rounded-2xl flex items-center justify-center text-white mb-6 shadow-lg`}>
                       {React.cloneElement(PLATFORM_ICONS[platform] as React.ReactElement, { size: 40 })}
                    </div>
                    
                    <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-2">Connect {platform}</h3>
                    <p className="text-sm text-slate-500 dark:text-slate-400 mb-8">
                       Urdu AI Social Growth is requesting access to view your profile stats.
                    </p>
                    
                    <div className="w-full space-y-3">
                       <button 
                         onClick={performQuickAuth}
                         className={`w-full py-3.5 rounded-xl font-bold text-white shadow-lg transition-transform active:scale-95 ${PLATFORM_COLORS[platform] || 'bg-blue-600'}`}
                       >
                          Continue as User
                       </button>
                       <button 
                         onClick={() => setShowAuthModal(false)}
                         className="w-full py-3.5 rounded-xl font-bold text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                       >
                          Cancel
                       </button>
                    </div>
                 </div>
              )}

              {authStep === 1 && (
                 <div className="p-12 flex flex-col items-center justify-center h-[400px]">
                    <div className="relative w-16 h-16 mb-6">
                       <div className={`absolute inset-0 rounded-full border-4 border-slate-100 dark:border-slate-700`}></div>
                       <div className={`absolute inset-0 rounded-full border-4 border-t-transparent animate-spin ${platform === Platform.Instagram ? 'border-pink-500' : 'border-blue-500'}`}></div>
                    </div>
                    <p className="font-bold text-slate-600 dark:text-slate-300">Authenticating...</p>
                 </div>
              )}

              {authStep === 2 && (
                 <div className="p-12 flex flex-col items-center justify-center h-[400px]">
                    <div className="w-16 h-16 bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400 rounded-full flex items-center justify-center mb-6 animate-in zoom-in">
                       <CheckCircle size={32} />
                    </div>
                    <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-1">Success!</h3>
                    <p className="text-slate-500 dark:text-slate-400">Account connected securely.</p>
                 </div>
              )}

           </div>
        </div>
      )}
    </div>
  );
};
