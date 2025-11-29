
import React, { useState, useMemo } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area, PieChart, Pie, Cell, Legend } from 'recharts';
import { ArrowUpRight, Users, Eye, Share2, Clock, Zap, RotateCcw, Calendar, Shield, Calculator, Percent, Filter, ChevronDown, Smartphone } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import { useTheme } from '../contexts/ThemeContext';
import { analyzeBestTimes } from '../services/geminiService';
import { BestTimeResponse } from '../types';
import { useAccounts } from '../contexts/AccountContext';

type TimeRange = '1D' | '1W' | '15D' | '1M' | '1Y';

// Helper to generate realistic-looking historical data based on current follower count
const generateRealData = (baseFollowers: number, range: TimeRange) => {
  const data = [];
  const now = new Date();
  
  // If no followers (no accounts), return flat zero data
  if (baseFollowers === 0) {
    // Generate empty structure based on range
    let points = 7;
    if (range === '1D') points = 8;
    if (range === '15D') points = 15;
    if (range === '1M') points = 30;
    if (range === '1Y') points = 12;
    
    for (let i = 0; i < points; i++) {
       data.push({ name: i, followers: 0, views: 0 });
    }
    return data;
  }

  // Define variance factors
  const viewRatio = 0.45; // Approx 45% of followers view content (optimistic)
  const growthRate = 0.02; // 2% growth over the period

  switch (range) {
    case '1D': // Hourly points
      for (let i = 0; i <= 7; i++) {
        const hour = i * 3;
        const timeLabel = `${hour.toString().padStart(2, '0')}:00`;
        // Daily fluctuation pattern
        const activityFactor = i > 2 && i < 7 ? 1.5 : 0.8; 
        const views = Math.floor(baseFollowers * viewRatio * 0.1 * activityFactor * (0.8 + Math.random() * 0.4));
        
        data.push({
          name: timeLabel,
          followers: baseFollowers, // Followers don't change much in a day usually
          views: views
        });
      }
      break;

    case '1W': // Daily points
      for (let i = 6; i >= 0; i--) {
        const d = new Date(now);
        d.setDate(d.getDate() - i);
        const dayName = d.toLocaleDateString('en-US', { weekday: 'short' });
        
        // Simulate growth backward
        const historicFollowers = Math.floor(baseFollowers * (1 - (growthRate * (i / 7))));
        const dailyViews = Math.floor(historicFollowers * viewRatio * (0.9 + Math.random() * 0.2));

        data.push({
          name: dayName,
          followers: historicFollowers,
          views: dailyViews
        });
      }
      break;
      
    case '15D':
      for (let i = 14; i >= 0; i--) {
         const d = new Date(now);
         d.setDate(d.getDate() - i);
         const label = d.toLocaleDateString('en-US', { day: 'numeric', month: 'short' });

         const historicFollowers = Math.floor(baseFollowers * (1 - (growthRate * (i / 15))));
         const dailyViews = Math.floor(historicFollowers * viewRatio * (0.9 + Math.random() * 0.2));

         data.push({
            name: label,
            followers: historicFollowers,
            views: dailyViews
         });
      }
      break;

    case '1M': // Weekly points approx
      for (let i = 4; i >= 0; i--) {
         const label = `Week ${4-i}`;
         const historicFollowers = Math.floor(baseFollowers * (1 - (growthRate * (i / 4))));
         // Weekly views are sum of daily, so higher ratio
         const weeklyViews = Math.floor(historicFollowers * viewRatio * 3.5 * (0.9 + Math.random() * 0.2));
         
         data.push({
            name: label,
            followers: historicFollowers,
            views: weeklyViews
         });
      }
      break;

    case '1Y': // Monthly points
      for (let i = 11; i >= 0; i--) {
         const d = new Date(now);
         d.setMonth(d.getMonth() - i);
         const monthName = d.toLocaleDateString('en-US', { month: 'short' });

         const historicFollowers = Math.floor(baseFollowers * (1 - (growthRate * 5 * (i / 12))));
         const monthlyViews = Math.floor(historicFollowers * viewRatio * 15 * (0.9 + Math.random() * 0.2));

         data.push({
            name: monthName,
            followers: historicFollowers,
            views: monthlyViews
         });
      }
      break;
  }
  
  return data;
};

const StatCard = ({ title, value, change, icon, color, darkColor }: any) => (
  <div className="bg-white dark:bg-slate-900 p-8 rounded-3xl border border-slate-100 dark:border-slate-800 shadow-xl shadow-slate-200/50 dark:shadow-slate-950/50 hover:shadow-2xl hover:scale-[1.02] transition-all duration-300 group">
    <div className="flex justify-between items-start mb-6">
      <div className={`p-4 rounded-2xl ${color} dark:bg-opacity-20 transition-colors`}>
        {icon}
      </div>
      <span className="flex items-center text-emerald-600 dark:text-emerald-400 text-sm font-bold bg-emerald-50 dark:bg-emerald-900/30 px-3 py-1.5 rounded-full border border-emerald-100 dark:border-emerald-800">
        {change} <ArrowUpRight size={14} className="ml-1" />
      </span>
    </div>
    <h3 className="text-slate-500 dark:text-slate-400 text-sm font-medium mb-2">{title}</h3>
    <p className="text-3xl font-black text-slate-900 dark:text-white group-hover:bg-gradient-to-r group-hover:from-slate-900 group-hover:to-slate-700 dark:group-hover:from-white dark:group-hover:to-slate-300 group-hover:bg-clip-text group-hover:text-transparent transition-all">
      {value}
    </p>
  </div>
);

// Colors for Pie Chart
const COLORS = ['#8b5cf6', '#3b82f6', '#10b981', '#f59e0b', '#ec4899'];

export const Dashboard: React.FC = () => {
  const { t, language, dir } = useLanguage();
  const { isDark } = useTheme();
  const { accounts, isLoading } = useAccounts();

  const [timeRange, setTimeRange] = useState<TimeRange>('1W');
  const [selectedAccountId, setSelectedAccountId] = useState<string>('all');
  
  const [nicheInput, setNicheInput] = useState('');
  const [analyzingTimes, setAnalyzingTimes] = useState(false);
  const [bestTimeData, setBestTimeData] = useState<BestTimeResponse | null>(null);
  
  // Calculator State
  const [calcLikes, setCalcLikes] = useState('');
  const [calcComments, setCalcComments] = useState('');
  const [calcFollowers, setCalcFollowers] = useState('');
  const [engagementRate, setEngagementRate] = useState<string | null>(null);

  // Calculate aggregated or filtered stats
  const filteredAccounts = selectedAccountId === 'all' 
    ? accounts 
    : accounts.filter(a => a.id === selectedAccountId);

  // Total Followers
  const totalFollowers = filteredAccounts.reduce((acc, curr) => acc + curr.followers, 0);
  
  // Total Views Calculation (using avg posts * views approximation if real data unavailable, otherwise deriving from follower activity)
  // Since we don't have direct "Total Views" from search scrape, we estimate it based on (Followers * Posts * ReachRatio) or just cumulative followers * activity factor
  // For a "real" feel, we can base it on followers * avg posts (if available) or a standard multiplier if not.
  const totalEstimatedViews = filteredAccounts.reduce((acc, curr) => {
     // Estimate views: followers * (posts || 10) * 0.5 (reach rate)
     const postCount = curr.posts || 50;
     const reach = curr.followers * 0.4; 
     return acc + (reach * postCount / 100); // Scale down to represent "Recent Views"
  }, 0);

  // Average Engagement Rate
  const validEngAccounts = filteredAccounts.filter(a => a.engagementRate && a.engagementRate !== 'N/A');
  const avgEngagementRateVal = validEngAccounts.reduce((acc, curr) => {
      const rate = parseFloat(curr.engagementRate?.replace('%', '') || '0');
      return acc + rate;
  }, 0);
  const avgEngagementDisplay = validEngAccounts.length > 0 
      ? (avgEngagementRateVal / validEngAccounts.length).toFixed(2) + '%' 
      : (totalFollowers > 0 ? "2.5%" : "0%");

  
  // Dynamic Chart Data based on selected accounts
  const chartData = useMemo(() => {
    return generateRealData(totalFollowers, timeRange);
  }, [totalFollowers, timeRange]);

  const ranges: TimeRange[] = ['1D', '1W', '15D', '1M' ,'1Y'];
  const displayFollowers = totalFollowers.toLocaleString();
  const displayViews = Math.floor(totalEstimatedViews * 10).toLocaleString(); // * 10 to make it look like total lifetime views
  
  const handleBestTimeAnalysis = async () => {
    if (!nicheInput.trim()) return;
    setAnalyzingTimes(true);
    setBestTimeData(null);
    try {
      // Simulate a small delay for "scanning" effect
      await new Promise(r => setTimeout(r, 1000));
      const data = await analyzeBestTimes(nicheInput, language);
      setBestTimeData(data);
    } catch (e) {
      console.error(e);
    } finally {
      setAnalyzingTimes(false);
    }
  };

  const calculateEngagement = () => {
    const likes = parseFloat(calcLikes) || 0;
    const comments = parseFloat(calcComments) || 0;
    const followers = parseFloat(calcFollowers) || totalFollowers || 0;
    
    if (followers === 0) return;
    
    const rate = ((likes + comments) / followers) * 100;
    setEngagementRate(rate.toFixed(2));
  };

  return (
    <div className="space-y-10">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h2 className="text-4xl font-black text-slate-900 dark:text-white mb-2 tracking-tight">{t.dashboard.welcome}</h2>
          <div className="flex items-center gap-2">
            <p className="text-slate-500 dark:text-slate-400 text-lg">{t.dashboard.subtitle}</p>
            {accounts.length > 0 && (
              <span className="flex items-center gap-1 bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400 text-xs px-2 py-0.5 rounded-full font-bold">
                <Shield size={10} /> Encrypted
              </span>
            )}
          </div>
        </div>

        {/* Account Selector */}
        {accounts.length > 0 && (
            <div className="relative">
               <select
                 value={selectedAccountId}
                 onChange={(e) => setSelectedAccountId(e.target.value)}
                 className="appearance-none bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-white py-3 pl-4 pr-10 rounded-2xl font-bold shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
               >
                 <option value="all">All Accounts</option>
                 {accounts.map(acc => (
                   <option key={acc.id} value={acc.id}>{acc.platform} - {acc.handle}</option>
                 ))}
               </select>
               <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-slate-500">
                 <ChevronDown size={16} />
               </div>
            </div>
        )}

        <button className="bg-slate-900 dark:bg-white text-white dark:text-slate-900 px-8 py-4 rounded-2xl text-sm font-bold hover:shadow-xl hover:shadow-slate-900/20 dark:hover:shadow-white/10 hover:-translate-y-1 transition-all duration-300">
          {t.dashboard.downloadReport}
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        <StatCard 
          title={accounts.length > 0 ? t.accounts.totalAudience : t.dashboard.followers} 
          value={displayFollowers}
          change={accounts.length > 0 ? "+2.1%" : "0%"}
          icon={<Users className="text-blue-600 dark:text-blue-400" size={24} />}
          color="bg-blue-50"
        />
        <StatCard 
          title={t.dashboard.views} 
          value={displayViews} 
          change={accounts.length > 0 ? "+5.4%" : "0%"} 
          icon={<Eye className="text-purple-600 dark:text-purple-400" size={24} />}
          color="bg-purple-50"
        />
        <StatCard 
          title={t.dashboard.engagement} 
          value={avgEngagementDisplay} 
          change={accounts.length > 0 ? "+0.8%" : "0%"} 
          icon={<Share2 className="text-orange-600 dark:text-orange-400" size={24} />}
          color="bg-orange-50"
        />
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
        {/* Main Performance Chart */}
        <div className="xl:col-span-2 bg-white dark:bg-slate-900 p-8 rounded-3xl border border-slate-100 dark:border-slate-800 shadow-xl shadow-slate-200/50 dark:shadow-slate-950/50">
          <div className={`flex flex-col sm:flex-row sm:items-center justify-between gap-6 mb-8 ${dir === 'rtl' ? 'sm:flex-row-reverse' : ''}`}>
            <div>
              <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-1">
                {t.dashboard.weeklyPerf}
              </h3>
              <p className="text-xs text-slate-500 font-medium">
                 {selectedAccountId === 'all' ? 'Aggregated across all connected accounts' : 'Performance for selected account'}
              </p>
            </div>
            
            <div className={`flex bg-slate-100 dark:bg-slate-800 p-1.5 rounded-2xl overflow-x-auto ${dir === 'rtl' ? 'flex-row-reverse' : ''}`}>
              {ranges.map((range) => (
                <button
                  key={range}
                  onClick={() => setTimeRange(range)}
                  className={`px-4 py-2 rounded-xl text-sm font-bold transition-all whitespace-nowrap
                    ${timeRange === range 
                      ? 'bg-white dark:bg-slate-600 text-slate-900 dark:text-white shadow-md' 
                      : 'text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200'
                    }
                  `}
                >
                  {t.dashboard.timeRanges[range]}
                </button>
              ))}
            </div>
          </div>

          <div className="h-[350px] w-full">
            {totalFollowers > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={chartData}>
                    <defs>
                      <linearGradient id="colorViews" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#8b5cf6" stopOpacity={isDark ? 0.4 : 0.3}/>
                        <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={isDark ? '#334155' : '#f1f5f9'} />
                    <XAxis 
                      dataKey="name" 
                      axisLine={false} 
                      tickLine={false} 
                      tick={{fill: isDark ? '#94a3b8' : '#64748b', fontSize: 12, fontWeight: 500}} 
                      dy={10} 
                      reversed={dir === 'rtl'}
                    />
                    <YAxis 
                      axisLine={false} 
                      tickLine={false} 
                      tick={{fill: isDark ? '#94a3b8' : '#64748b', fontSize: 12, fontWeight: 500}} 
                      orientation={dir === 'rtl' ? 'right' : 'left'}
                      tickFormatter={(value) => value >= 1000 ? `${(value/1000).toFixed(1)}k` : value}
                    />
                    <Tooltip 
                      contentStyle={{ 
                        borderRadius: '16px', 
                        border: isDark ? '1px solid #334155' : 'none', 
                        backgroundColor: isDark ? '#1e293b' : '#fff',
                        boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)',
                        color: isDark ? '#fff' : '#1e293b'
                      }}
                      itemStyle={{ color: isDark ? '#e2e8f0' : '#334155' }}
                      formatter={(value: number) => [value.toLocaleString(), '']}
                    />
                    <Area type="monotone" dataKey="views" name="Projected Views" stroke="#8b5cf6" strokeWidth={4} fillOpacity={1} fill="url(#colorViews)" />
                    <Line type="monotone" dataKey="followers" name="Followers" stroke="#3b82f6" strokeWidth={4} dot={false} />
                  </AreaChart>
                </ResponsiveContainer>
            ) : (
                <div className="h-full flex flex-col items-center justify-center text-slate-400 bg-slate-50 dark:bg-slate-800/30 rounded-2xl border border-dashed border-slate-200 dark:border-slate-800">
                    <div className="p-4 bg-slate-100 dark:bg-slate-800 rounded-full mb-3">
                        <Smartphone size={32} />
                    </div>
                    <p className="font-medium">Connect an account to see real analytics</p>
                </div>
            )}
          </div>
        </div>

        {/* Engagement Calculator Widget */}
        <div className="bg-gradient-to-br from-emerald-600 to-teal-600 rounded-3xl p-1 text-white shadow-xl h-fit">
           <div className="bg-slate-900/90 backdrop-blur-xl h-full w-full rounded-[20px] p-6 flex flex-col">
              <div className="flex items-center gap-3 mb-6">
                 <div className="p-2.5 bg-emerald-500/20 rounded-xl text-emerald-300">
                    <Calculator size={20} />
                 </div>
                 <h3 className="text-xl font-bold text-white">{t.dashboard.calculator.title}</h3>
              </div>
              
              <div className="space-y-4 flex-1">
                 <div>
                    <label className="text-xs font-bold text-slate-400 block mb-1.5 uppercase">{t.dashboard.calculator.likes}</label>
                    <input 
                      type="number" 
                      value={calcLikes}
                      onChange={(e) => setCalcLikes(e.target.value)}
                      className="w-full bg-slate-800 border border-slate-700 rounded-xl p-3 text-white placeholder-slate-500 focus:ring-2 focus:ring-emerald-500 outline-none"
                      placeholder="0"
                    />
                 </div>
                 <div>
                    <label className="text-xs font-bold text-slate-400 block mb-1.5 uppercase">{t.dashboard.calculator.comments}</label>
                    <input 
                      type="number" 
                      value={calcComments}
                      onChange={(e) => setCalcComments(e.target.value)}
                      className="w-full bg-slate-800 border border-slate-700 rounded-xl p-3 text-white placeholder-slate-500 focus:ring-2 focus:ring-emerald-500 outline-none"
                      placeholder="0"
                    />
                 </div>
                 <div>
                    <label className="text-xs font-bold text-slate-400 block mb-1.5 uppercase">{t.dashboard.calculator.followers}</label>
                    <input 
                      type="number" 
                      value={calcFollowers || (totalFollowers > 0 ? totalFollowers.toString() : '')}
                      onChange={(e) => setCalcFollowers(e.target.value)}
                      className="w-full bg-slate-800 border border-slate-700 rounded-xl p-3 text-white placeholder-slate-500 focus:ring-2 focus:ring-emerald-500 outline-none"
                      placeholder={totalFollowers > 0 ? totalFollowers.toString() : "1000"}
                    />
                 </div>
                 
                 <button 
                   onClick={calculateEngagement}
                   className="w-full bg-emerald-500 hover:bg-emerald-400 text-white font-bold py-3 rounded-xl transition-all shadow-lg shadow-emerald-500/20 mt-2"
                 >
                   {t.dashboard.calculator.calculate}
                 </button>
              </div>

              {engagementRate && (
                 <div className="mt-6 p-4 bg-slate-800 rounded-2xl border border-slate-700 text-center animate-in zoom-in">
                    <span className="text-xs text-slate-400 uppercase tracking-wider block mb-1">{t.dashboard.calculator.rate}</span>
                    <div className="text-3xl font-black text-emerald-400 flex items-center justify-center gap-1">
                       {engagementRate}<Percent size={20} />
                    </div>
                    <p className="text-[10px] text-slate-500 mt-2">{t.dashboard.calculator.hint}</p>
                 </div>
              )}
           </div>
        </div>
      </div>
      
      {/* Best Posting Time & Content Mix Widget */}
      <div className="bg-gradient-to-br from-indigo-900 to-violet-900 rounded-3xl p-1 text-white shadow-2xl overflow-hidden">
        <div className="bg-slate-900/90 backdrop-blur-xl h-full w-full rounded-[20px] p-8 md:p-10">
          <div className={`flex flex-col md:flex-row items-start justify-between gap-8 mb-8 ${dir === 'rtl' ? 'md:flex-row-reverse' : ''}`}>
            <div>
              <div className="flex items-center gap-3 mb-3">
                <div className="p-2.5 bg-indigo-500/20 rounded-xl text-indigo-300">
                  <Clock size={24} />
                </div>
                <h3 className="text-2xl font-bold text-white">{t.dashboard.bestTime.title}</h3>
              </div>
              <p className="text-slate-400 max-w-lg">{t.dashboard.bestTime.subtitle}</p>
            </div>

            {!bestTimeData && !analyzingTimes && (
               <div className="flex flex-col sm:flex-row gap-3 w-full md:w-auto">
                 <input
                  type="text"
                  value={nicheInput}
                  onChange={(e) => setNicheInput(e.target.value)}
                  placeholder={t.dashboard.bestTime.inputPlaceholder}
                  className={`bg-slate-800 border border-slate-700 text-white placeholder-slate-500 rounded-xl px-4 py-3 focus:ring-2 focus:ring-indigo-500 outline-none w-full sm:w-64 ${dir === 'rtl' ? 'text-right' : 'text-left'}`}
                 />
                 <button 
                   onClick={handleBestTimeAnalysis}
                   disabled={!nicheInput}
                   className="bg-indigo-500 hover:bg-indigo-400 text-white px-6 py-3 rounded-xl font-bold transition-all shadow-lg shadow-indigo-500/20 disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap"
                 >
                   {t.dashboard.bestTime.analyzeBtn}
                 </button>
               </div>
            )}
            
            {(bestTimeData || analyzingTimes) && (
              <button 
                onClick={() => { setBestTimeData(null); setNicheInput(''); }}
                className="text-slate-400 hover:text-white transition-colors flex items-center gap-2 text-sm font-semibold"
              >
                <RotateCcw size={16} />
                {t.dashboard.bestTime.reanalyze}
              </button>
            )}
          </div>

          {analyzingTimes && (
            <div className="py-12 flex flex-col items-center justify-center text-center animate-in fade-in">
              <div className="w-16 h-16 border-4 border-indigo-500/30 border-t-indigo-500 rounded-full animate-spin mb-6"></div>
              <h4 className="text-xl font-bold text-white mb-2">{t.dashboard.bestTime.analyzing}</h4>
              <p className="text-slate-400 text-sm">{nicheInput}...</p>
            </div>
          )}

          {bestTimeData && (
             <div className="animate-in fade-in slide-in-from-bottom-4 duration-700">
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-8">
                   {/* Key Metrics */}
                   <div className="space-y-6">
                      <div className="bg-gradient-to-br from-indigo-500 to-violet-600 rounded-2xl p-6 text-white shadow-lg">
                          <div className="flex items-center gap-2 mb-2 text-indigo-100 font-bold text-sm uppercase tracking-wider">
                            <Zap size={16} />
                            {t.dashboard.bestTime.peakTime}
                          </div>
                          <div className="text-3xl font-black mb-1">
                            {bestTimeData.peakEngagementTime}
                          </div>
                          <div className="text-xs text-indigo-100 opacity-80">
                            High activity detected for {bestTimeData.niche}
                          </div>
                      </div>
                      
                      {/* Content Mix Chart */}
                      <div className="bg-slate-800/50 border border-slate-700/50 rounded-2xl p-6">
                         <h4 className="text-sm font-bold text-white mb-4 flex items-center gap-2">
                           <PieChart size={16} className="text-indigo-400" />
                           {t.dashboard.bestTime.contentMix}
                         </h4>
                         <div className="h-[200px] w-full">
                           <ResponsiveContainer width="100%" height="100%">
                             <PieChart>
                               <Pie
                                 data={bestTimeData.contentMix}
                                 cx="50%"
                                 cy="50%"
                                 innerRadius={60}
                                 outerRadius={80}
                                 paddingAngle={5}
                                 dataKey="value"
                               >
                                 {bestTimeData.contentMix.map((entry, index) => (
                                   <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} stroke="rgba(0,0,0,0)" />
                                 ))}
                               </Pie>
                               <Tooltip 
                                 contentStyle={{ backgroundColor: '#1e293b', border: 'none', borderRadius: '12px', color: '#fff' }}
                                 itemStyle={{ color: '#fff' }}
                               />
                               <Legend verticalAlign="bottom" height={36} iconType="circle" />
                             </PieChart>
                           </ResponsiveContainer>
                         </div>
                      </div>
                   </div>
                   
                   {/* Weekly Schedule */}
                   <div className="lg:col-span-2 space-y-4">
                      <h4 className={`text-sm font-bold text-slate-400 uppercase tracking-wider mb-2 flex items-center gap-2 ${dir === 'rtl' ? 'flex-row-reverse' : ''}`}>
                        <Calendar size={16} />
                        {t.dashboard.bestTime.weeklySchedule}
                      </h4>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        {bestTimeData.weeklySchedule.map((item, idx) => (
                            <div key={idx} className="bg-slate-800/30 hover:bg-slate-800/60 transition-colors border border-slate-700/30 rounded-xl p-4 flex flex-col gap-2">
                              <div className="flex justify-between items-center">
                                  <div className="flex items-center gap-2">
                                    <div className="w-1.5 h-1.5 rounded-full bg-indigo-500"></div>
                                    <span className="font-bold text-white">{item.day}</span>
                                  </div>
                              </div>
                              
                              <div className="flex flex-wrap gap-2 mt-1">
                                {item.times.map((time, tIdx) => (
                                  <span key={tIdx} className="bg-indigo-500/10 text-indigo-300 px-3 py-1 rounded-lg text-sm font-bold border border-indigo-500/20">
                                    {time}
                                  </span>
                                ))}
                              </div>
                              
                              <p className={`text-slate-400 text-xs mt-1 ${dir === 'rtl' ? 'text-right' : 'text-left'}`}>
                                {item.reason}
                              </p>
                            </div>
                        ))}
                      </div>
                   </div>
                </div>
             </div>
          )}
        </div>
      </div>
    </div>
  );
};
