
import React, { useState } from 'react';
import { Search, TrendingUp, BarChart2, Hash, AlertCircle, Copy, Check, Instagram, Facebook, Youtube, Linkedin, Ghost, Pin } from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { researchKeywords, generateHashtags } from '../services/geminiService';
import { KeywordResearchResponse, HashtagResponse, Platform } from '../types';
import { useLanguage } from '../contexts/LanguageContext';
import { useTheme } from '../contexts/ThemeContext';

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
};

export const KeywordTool: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'research' | 'hashtags'>('research');
  
  // Research State
  const [niche, setNiche] = useState('');
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState<KeywordResearchResponse | null>(null);
  
  // Hashtag State
  const [hashtagTopic, setHashtagTopic] = useState('');
  const [hashtagPlatform, setHashtagPlatform] = useState<Platform>(Platform.Instagram);
  const [hashtagResults, setHashtagResults] = useState<HashtagResponse | null>(null);
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);

  const [error, setError] = useState('');
  
  const { t, language, dir } = useLanguage();
  const { isDark } = useTheme();

  const handleResearch = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setData(null);

    const term = niche.trim();
    if (!term) return;

    if (term.length < 2) {
      setError(t.keywords.errorShort);
      return;
    }

    if (/[<>{}[\]\\\/]/.test(term)) {
      setError(t.keywords.errorInvalid);
      return;
    }

    setLoading(true);
    try {
      const results = await researchKeywords(term, language);
      if (results) {
        setData(results);
      } else {
         setError(language === 'ur' ? 'کی ورڈز تلاش کرنے میں ناکامی۔' : 'Failed to fetch keywords. Please try again.');
      }
    } catch (err) {
      console.error(err);
      setError('An unexpected error occurred.');
    } finally {
      setLoading(false);
    }
  };

  const handleHashtagGen = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setHashtagResults(null);
    
    if (!hashtagTopic.trim()) return;
    
    setLoading(true);
    try {
      const results = await generateHashtags(hashtagTopic, hashtagPlatform, language);
      if (results) {
        setHashtagResults(results);
      } else {
        setError('Failed to generate hashtags.');
      }
    } catch(err) {
      console.error(err);
      setError('An unexpected error occurred.');
    } finally {
      setLoading(false);
    }
  };

  const copyTags = (tags: string[], index: number) => {
    // For YouTube we typically want commas, for others spaces
    const separator = hashtagPlatform === Platform.YouTube ? ', ' : ' ';
    const text = tags.join(separator);
    navigator.clipboard.writeText(text);
    setCopiedIndex(index);
    setTimeout(() => setCopiedIndex(null), 2000);
  };

  const getDifficultyColor = (diff: string) => {
    const d = diff.toLowerCase();
    if (d.includes('easy') || d.includes('low')) return 'text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-900/20 border-emerald-100 dark:border-emerald-800';
    if (d.includes('medium')) return 'text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-900/20 border-amber-100 dark:border-amber-800';
    return 'text-rose-600 dark:text-rose-400 bg-rose-50 dark:bg-rose-900/20 border-rose-100 dark:border-rose-800';
  };

  return (
    <div className="max-w-5xl mx-auto space-y-10">
       <div className="text-center mb-10">
        <h2 className="text-4xl font-black text-slate-900 dark:text-white mb-3">{t.keywords.title}</h2>
        <p className="text-slate-500 dark:text-slate-400 text-lg">{t.keywords.subtitle}</p>
      </div>

      {/* Tabs */}
      <div className="flex justify-center mb-8">
        <div className="bg-slate-100 dark:bg-slate-800 p-1.5 rounded-2xl inline-flex gap-1">
          <button
            onClick={() => setActiveTab('research')}
            className={`px-6 py-3 rounded-xl font-bold text-sm transition-all ${
              activeTab === 'research'
                ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-md'
                : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            {t.keywords.tabs.research}
          </button>
          <button
            onClick={() => setActiveTab('hashtags')}
            className={`px-6 py-3 rounded-xl font-bold text-sm transition-all flex items-center gap-2 ${
              activeTab === 'hashtags'
                ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-md'
                : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <Hash size={16} />
            {t.keywords.tabs.hashtags}
          </button>
        </div>
      </div>

      {activeTab === 'research' ? (
        // KEYWORD RESEARCH VIEW
        <>
          <div className="relative max-w-2xl mx-auto">
            <form onSubmit={handleResearch} className="relative group">
              <div className="absolute inset-0 bg-gradient-to-r from-blue-500 to-purple-500 rounded-3xl blur opacity-20 group-hover:opacity-30 transition-opacity"></div>
              <input
                type="text"
                value={niche}
                onChange={(e) => {
                  setNiche(e.target.value);
                  if (error) setError('');
                }}
                placeholder={t.keywords.placeholder}
                className={`relative w-full py-5 rounded-3xl border shadow-lg transition-all text-lg
                  ${error 
                    ? 'border-red-300 dark:border-red-800 focus:ring-red-200 bg-white dark:bg-slate-900' 
                    : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 focus:ring-4 focus:ring-blue-500/20 focus:border-blue-500 text-slate-900 dark:text-white'
                  }
                  ${dir === 'rtl' ? 'pl-6 pr-16 text-right' : 'pl-16 pr-6 text-left'}
                `}
              />
              <button 
                type="submit"
                disabled={loading}
                className={`absolute top-2.5 bottom-2.5 bg-slate-900 dark:bg-white text-white dark:text-slate-900 px-8 rounded-2xl hover:shadow-lg hover:scale-105 active:scale-95 transition-all disabled:opacity-50 disabled:transform-none ${dir === 'rtl' ? 'left-2.5' : 'right-2.5'}`}
              >
                {loading ? <div className="w-5 h-5 border-2 border-current border-t-transparent rounded-full animate-spin"></div> : <Search size={22} />}
              </button>
            </form>
            
            {error && (
              <div className={`absolute -bottom-16 left-0 right-0 flex items-center justify-center gap-2 text-red-500 font-bold animate-in fade-in slide-in-from-top-1 bg-red-50 dark:bg-red-900/20 p-3 rounded-xl border border-red-100 dark:border-red-800 ${dir === 'rtl' ? 'flex-row-reverse' : ''}`}>
                <AlertCircle size={18} />
                <span>{error}</span>
              </div>
            )}
          </div>

          {data && (
            <div className="space-y-8 animate-in fade-in slide-in-from-bottom-8 duration-500 mt-12">
              {/* Keyword List */}
              <div className="bg-white dark:bg-slate-900 rounded-3xl shadow-xl shadow-slate-200/50 dark:shadow-slate-950/50 border border-slate-100 dark:border-slate-800 overflow-hidden">
                <div className="grid grid-cols-3 bg-slate-50 dark:bg-slate-800/50 p-5 border-b border-slate-100 dark:border-slate-800 font-bold text-slate-500 dark:text-slate-400 text-sm uppercase tracking-wider">
                  <div className="text-left">Difficulty</div>
                  <div className="text-center">Volume</div>
                  <div className="text-right">Keyword</div>
                </div>
                <div className="divide-y divide-slate-100 dark:divide-slate-800">
                  {data.keywords.map((kw, idx) => (
                    <div key={idx} className="grid grid-cols-3 p-5 items-center hover:bg-slate-50 dark:hover:bg-slate-800/30 transition-colors group">
                      <div className="text-left">
                        <span className={`px-4 py-1.5 rounded-full text-xs font-extrabold border ${getDifficultyColor(kw.difficulty)}`}>
                          {kw.difficulty}
                        </span>
                      </div>
                      <div className="flex items-center justify-center gap-1.5 text-slate-600 dark:text-slate-300 font-bold">
                        <BarChart2 size={16} className="text-slate-300 dark:text-slate-600 group-hover:text-blue-500 transition-colors" />
                        {kw.volume}
                      </div>
                      <div className="text-right font-bold text-slate-800 dark:text-white text-lg">{kw.keyword}</div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Advanced Analytics Section */}
              <h3 className="text-2xl font-bold text-slate-900 dark:text-white mt-12 mb-6">
                {t.keywords.analyticsTitle}
              </h3>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                {/* Trends Chart */}
                <div className="md:col-span-2 bg-white dark:bg-slate-900 p-8 rounded-3xl border border-slate-100 dark:border-slate-800 shadow-xl shadow-slate-200/50 dark:shadow-slate-950/50">
                  <h4 className={`text-sm font-bold text-slate-500 dark:text-slate-400 mb-8 flex items-center gap-2 uppercase tracking-wide ${dir === 'rtl' ? 'flex-row-reverse' : ''}`}>
                    <TrendingUp size={18} />
                    {t.keywords.searchTrends}
                  </h4>
                  <div className="h-[280px] w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={data.trends}>
                        <defs>
                          <linearGradient id="colorTrend" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#3b82f6" stopOpacity={isDark ? 0.4 : 0.3}/>
                            <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                          </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={isDark ? '#334155' : '#f1f5f9'} />
                        <XAxis 
                          dataKey="month" 
                          axisLine={false} 
                          tickLine={false} 
                          tick={{fill: isDark ? '#94a3b8' : '#64748b', fontSize: 12, fontWeight: 500}} 
                          dy={10} 
                        />
                        <YAxis 
                          axisLine={false} 
                          tickLine={false} 
                          tick={{fill: isDark ? '#94a3b8' : '#64748b', fontSize: 12, fontWeight: 500}} 
                        />
                        <Tooltip 
                          contentStyle={{ 
                            borderRadius: '12px', 
                            border: isDark ? '1px solid #334155' : 'none', 
                            backgroundColor: isDark ? '#1e293b' : '#fff',
                            boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)',
                            color: isDark ? '#fff' : '#1e293b'
                          }}
                          itemStyle={{ color: isDark ? '#e2e8f0' : '#334155' }}
                        />
                        <Area 
                          type="monotone" 
                          dataKey="volume" 
                          stroke="#3b82f6" 
                          strokeWidth={3} 
                          fillOpacity={1} 
                          fill="url(#colorTrend)" 
                        />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                {/* Related Keywords */}
                <div className="bg-slate-50 dark:bg-slate-800/30 p-8 rounded-3xl border border-slate-100 dark:border-slate-800 h-fit">
                  <h4 className={`text-sm font-bold text-slate-500 dark:text-slate-400 mb-6 flex items-center gap-2 uppercase tracking-wide ${dir === 'rtl' ? 'flex-row-reverse' : ''}`}>
                    <Hash size={18} />
                    {t.keywords.relatedKeywords}
                  </h4>
                  <div className="flex flex-wrap gap-3">
                    {data.relatedKeywords.map((tag, i) => (
                      <span 
                        key={i} 
                        className="px-4 py-2 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 rounded-xl text-sm font-semibold border border-slate-200 dark:border-slate-700 shadow-sm hover:shadow-md transition-shadow cursor-default"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}
        </>
      ) : (
        // HASHTAG GENERATOR VIEW
        <div className="max-w-4xl mx-auto">
          <div className="bg-white dark:bg-slate-900 rounded-3xl shadow-xl border border-slate-100 dark:border-slate-800 p-8">
             <form onSubmit={handleHashtagGen} className="space-y-6">
                <div>
                   <label className={`block text-xs font-bold text-slate-500 dark:text-slate-400 mb-2 uppercase tracking-wide ${dir === 'rtl' ? 'text-right' : 'text-left'}`}>
                     {t.keywords.hashtags.platformLabel}
                   </label>
                   <div className={`flex flex-wrap gap-2 ${dir === 'rtl' ? 'justify-end' : 'justify-start'}`}>
                      {Object.values(Platform)
                        .filter(p => [Platform.Instagram, Platform.TikTok, Platform.YouTube, Platform.X, Platform.Facebook, Platform.LinkedIn, Platform.Pinterest].includes(p))
                        .map((p) => (
                        <button
                          key={p}
                          type="button"
                          onClick={() => setHashtagPlatform(p)}
                          className={`flex items-center gap-2 px-4 py-3 rounded-xl border transition-all ${
                            hashtagPlatform === p 
                            ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-900 border-transparent shadow-lg' 
                            : 'bg-slate-50 dark:bg-slate-800 text-slate-500 dark:text-slate-400 border-slate-200 dark:border-slate-700 hover:border-slate-300'
                          }`}
                        >
                          {PLATFORM_ICONS[p] && React.cloneElement(PLATFORM_ICONS[p] as React.ReactElement, { size: 16 })}
                          <span className="text-sm font-bold">{p}</span>
                        </button>
                      ))}
                   </div>
                </div>

                <div className="relative">
                   <input
                    type="text"
                    value={hashtagTopic}
                    onChange={(e) => {
                      setHashtagTopic(e.target.value);
                      if (error) setError('');
                    }}
                    placeholder={t.keywords.hashtags.placeholder}
                    className={`w-full py-5 rounded-2xl border bg-slate-50 dark:bg-slate-800/50 text-slate-900 dark:text-white border-slate-200 dark:border-slate-700 focus:ring-4 focus:ring-blue-500/20 focus:border-blue-500 transition-all text-lg
                      ${dir === 'rtl' ? 'text-right pr-6 pl-4' : 'text-left pl-6 pr-4'}
                    `}
                   />
                   {error && (
                      <p className="absolute -bottom-6 left-0 text-red-500 text-sm font-bold">{error}</p>
                   )}
                </div>

                <button
                  type="submit"
                  disabled={loading || !hashtagTopic}
                  className="w-full py-4 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-2xl font-bold text-lg hover:shadow-lg shadow-blue-500/30 transition-all hover:-translate-y-1 disabled:opacity-50 disabled:transform-none flex justify-center items-center gap-2"
                >
                  {loading ? (
                    <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                  ) : (
                    <>
                      <Hash size={20} />
                      {t.keywords.hashtags.generateBtn}
                    </>
                  )}
                </button>
             </form>
          </div>

          {hashtagResults && (
             <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-8 animate-in fade-in slide-in-from-bottom-4">
                {hashtagResults.categories.map((cat, idx) => (
                   <div key={idx} className={`bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-100 dark:border-slate-800 shadow-sm ${idx === 0 ? 'md:col-span-2 bg-gradient-to-br from-indigo-50 to-white dark:from-slate-800 dark:to-slate-900' : ''}`}>
                      <div className="flex justify-between items-start mb-4">
                         <div>
                            <h4 className="text-lg font-bold text-slate-900 dark:text-white">{cat.title}</h4>
                            <p className="text-sm text-slate-500 dark:text-slate-400">{cat.description}</p>
                         </div>
                         <button
                           onClick={() => copyTags(cat.tags, idx)}
                           className="text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-900/30 px-3 py-1.5 rounded-lg text-xs font-bold hover:bg-indigo-100 dark:hover:bg-indigo-900/50 transition-colors flex items-center gap-1"
                         >
                           {copiedIndex === idx ? <Check size={14} /> : <Copy size={14} />}
                           {copiedIndex === idx ? t.keywords.hashtags.copied : t.keywords.hashtags.copy}
                         </button>
                      </div>
                      
                      <div className="flex flex-wrap gap-2">
                         {cat.tags.map((tag, tIdx) => (
                           <span 
                             key={tIdx} 
                             className="text-slate-600 dark:text-slate-300 bg-slate-100 dark:bg-slate-800 px-3 py-1.5 rounded-lg text-sm font-medium border border-transparent hover:border-slate-300 dark:hover:border-slate-600 transition-colors select-all"
                           >
                             {tag}
                           </span>
                         ))}
                      </div>
                   </div>
                ))}
             </div>
          )}
        </div>
      )}

      {/* Placeholder State for Research (Only show if on research tab and no data) */}
      {activeTab === 'research' && !loading && !data && !error && (
        <div className="text-center py-16">
          <div className="w-24 h-24 bg-slate-100 dark:bg-slate-800 rounded-full flex items-center justify-center mx-auto mb-6">
            <TrendingUp size={40} className="text-slate-300 dark:text-slate-600" />
          </div>
          <p className="text-slate-400 dark:text-slate-500 font-medium">{t.keywords.emptyState}</p>
        </div>
      )}
      
      {/* Placeholder State for Hashtags */}
      {activeTab === 'hashtags' && !loading && !hashtagResults && (
        <div className="text-center py-12">
           <div className="w-20 h-20 bg-slate-100 dark:bg-slate-800 rounded-full flex items-center justify-center mx-auto mb-6">
              <Hash size={32} className="text-slate-300 dark:text-slate-600" />
           </div>
           <p className="text-slate-400 dark:text-slate-500 font-medium">Select a platform and topic to generate tags.</p>
        </div>
      )}
    </div>
  );
};
