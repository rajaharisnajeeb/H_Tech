
import React, { useState, useEffect } from 'react';
import { Layout } from './components/Layout';
import { Dashboard } from './components/Dashboard';
import { ContentGenerator } from './components/ContentGenerator';
import { KeywordTool } from './components/KeywordTool';
import { CompetitorAnalysis } from './components/CompetitorAnalysis';
import { AccountManager } from './components/AccountManager';
import { TrendingUp } from 'lucide-react';
import { LanguageProvider, useLanguage } from './contexts/LanguageContext';
import { ThemeProvider } from './contexts/ThemeContext';
import { ChatProvider } from './contexts/ChatContext';
import { AccountProvider } from './contexts/AccountContext';

// A simple Growth Strategy view component
const GrowthStrategy: React.FC = () => {
  const { t, language, dir } = useLanguage();
  return (
    <div className="space-y-6">
      <div className="text-center mb-8">
        <h2 className="text-3xl font-bold text-slate-900 dark:text-white mb-2">{t.growth.title}</h2>
        <p className="text-slate-500 dark:text-slate-400">{t.growth.subtitle}</p>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-gradient-to-br from-indigo-600 to-purple-700 dark:from-indigo-900 dark:to-purple-900 p-8 rounded-3xl text-white shadow-xl shadow-indigo-500/20">
          <div className="flex items-center gap-3 mb-6">
            <div className="p-2 bg-white/20 rounded-xl backdrop-blur-sm">
              <TrendingUp className="text-white" />
            </div>
            <h3 className="font-bold text-xl">{t.growth.viralChecklist}</h3>
          </div>
          <ul className="space-y-4 text-indigo-50">
            {t.growth.checklist.map((item, i) => (
              <li key={i} className={`flex items-center gap-3 ${dir === 'rtl' ? 'justify-end' : 'justify-start'}`}>
                {dir === 'ltr' && <div className="w-2 h-2 rounded-full bg-white shadow-[0_0_10px_white]"></div>}
                <span className="text-lg">{item}</span>
                {dir === 'rtl' && <div className="w-2 h-2 rounded-full bg-white shadow-[0_0_10px_white]"></div>}
              </li>
            ))}
          </ul>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-8 rounded-3xl shadow-sm">
           <h3 className={`font-bold text-xl text-slate-800 dark:text-white mb-6 ${dir === 'rtl' ? 'text-right' : 'text-left'}`}>{t.growth.weeklyPlan}</h3>
           <div className="space-y-4">
              {t.growth.planItems.map((item, i) => (
                <div key={i} className="flex justify-between items-center p-4 bg-slate-50 dark:bg-slate-800/50 rounded-2xl hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors border border-transparent dark:border-slate-700/50">
                   {dir === 'rtl' ? (
                     <>
                        <button className="text-xs font-bold bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 px-3 py-1.5 rounded-lg hover:bg-blue-200 dark:hover:bg-blue-900/50 transition-colors">Generate</button>
                        <span className="text-slate-700 dark:text-slate-300 font-medium">{item}</span>
                     </>
                   ) : (
                     <>
                        <span className="text-slate-700 dark:text-slate-300 font-medium">{item}</span>
                        <button className="text-xs font-bold bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 px-3 py-1.5 rounded-lg hover:bg-blue-200 dark:hover:bg-blue-900/50 transition-colors">Generate</button>
                     </>
                   )}
                </div>
              ))}
           </div>
        </div>
      </div>
    </div>
  );
};

const AppContent: React.FC = () => {
  const [activeTab, setActiveTab] = useState('dashboard');
  const { dir } = useLanguage();

  useEffect(() => {
    document.documentElement.dir = dir;
    document.documentElement.lang = dir === 'rtl' ? 'ur' : 'en';
  }, [dir]);

  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard':
        return <Dashboard />;
      case 'accounts':
        return <AccountManager />;
      case 'content':
        return <ContentGenerator />;
      case 'competitor':
        return <CompetitorAnalysis />;
      case 'keywords':
        return <KeywordTool />;
      case 'analytics':
        return <GrowthStrategy />;
      default:
        return <Dashboard />;
    }
  };

  return (
    <Layout activeTab={activeTab} setActiveTab={setActiveTab}>
      {renderContent()}
    </Layout>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <ChatProvider>
        <LanguageProvider>
          <AccountProvider>
            <AppContent />
          </AccountProvider>
        </LanguageProvider>
      </ChatProvider>
    </ThemeProvider>
  );
}
