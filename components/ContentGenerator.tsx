
import React, { useState, useEffect } from 'react';
import { Facebook, Instagram, Search, Copy, Check, Sparkles, Video, Calendar, Clock, Trash2, Plus, Save, FileText, RotateCcw, AlertCircle, Download, ExternalLink, Image as ImageIcon, Youtube, Linkedin, Ghost, Pin } from 'lucide-react';
import { Platform, GeneratedContent, ScheduledPost, DraftPost, VideoGenerationResult, ImageGenerationResult } from '../types';
import { generateSEOContent, generateVeoVideo, generateImage } from '../services/geminiService';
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
  { id: Platform.Facebook, icon: <Facebook />, color: 'bg-blue-600' },
  { id: Platform.Instagram, icon: <Instagram />, color: 'bg-pink-600' },
  { id: Platform.TikTok, icon: <TikTokLogo />, color: 'bg-black dark:bg-slate-800' },
  { id: Platform.X, icon: <XLogo />, color: 'bg-slate-900 dark:bg-slate-700' },
  { id: Platform.YouTube, icon: <Youtube />, color: 'bg-red-600' },
  { id: Platform.LinkedIn, icon: <Linkedin />, color: 'bg-blue-700' },
  { id: Platform.Pinterest, icon: <Pin />, color: 'bg-red-700' },
  { id: Platform.Snapchat, icon: <Ghost />, color: 'bg-yellow-400 text-slate-900' },
  { id: Platform.Reddit, icon: <RedditLogo />, color: 'bg-orange-600' },
  { id: Platform.Google, icon: <GoogleLogo />, color: 'bg-green-600' },
];

export const ContentGenerator: React.FC = () => {
  const [selectedPlatform, setSelectedPlatform] = useState<Platform>(Platform.Instagram);
  const [contentType, setContentType] = useState<'text' | 'video' | 'image'>('text');
  
  // Text Gen State
  const [topic, setTopic] = useState('');
  const [tone, setTone] = useState('Professional');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<GeneratedContent | null>(null);
  const [copied, setCopied] = useState(false);
  
  // Video Gen State
  const [videoPrompt, setVideoPrompt] = useState('');
  const [isVideoLoading, setIsVideoLoading] = useState(false);
  const [videoResult, setVideoResult] = useState<VideoGenerationResult | null>(null);
  const [apiKeySelected, setApiKeySelected] = useState(false);
  const [videoError, setVideoError] = useState('');

  // Image Gen State
  const [imagePrompt, setImagePrompt] = useState('');
  const [isImageLoading, setIsImageLoading] = useState(false);
  const [imageResult, setImageResult] = useState<ImageGenerationResult | null>(null);
  const [imageAspectRatio, setImageAspectRatio] = useState<'1:1' | '16:9' | '9:16' | '4:3' | '3:4'>('1:1');
  
  // Scheduling State
  const [isScheduling, setIsScheduling] = useState(false);
  const [scheduleDate, setScheduleDate] = useState('');
  const [scheduleTime, setScheduleTime] = useState('');
  const [scheduledPosts, setScheduledPosts] = useState<ScheduledPost[]>([]);

  // Drafts State
  const [drafts, setDrafts] = useState<DraftPost[]>([]);
  const [showDraftSaved, setShowDraftSaved] = useState(false);
  
  const { t, language, dir } = useLanguage();

  // Load drafts from local storage on mount
  useEffect(() => {
    const savedDrafts = localStorage.getItem('content_drafts');
    if (savedDrafts) {
      try {
        setDrafts(JSON.parse(savedDrafts));
      } catch (e) {
        console.error("Failed to parse drafts", e);
      }
    }
    
    // Check initial API key state for video
    checkApiKey();
  }, []);

  const checkApiKey = async () => {
    if ((window as any).aistudio && (window as any).aistudio.hasSelectedApiKey) {
      const hasKey = await (window as any).aistudio.hasSelectedApiKey();
      setApiKeySelected(hasKey);
    }
  };

  const handleSelectApiKey = async () => {
    if ((window as any).aistudio && (window as any).aistudio.openSelectKey) {
      await (window as any).aistudio.openSelectKey();
      // Assume success after dialog interaction or re-check
      await checkApiKey();
      setApiKeySelected(true); // Optimistic update
    }
  };

  const handleGenerate = async () => {
    if (contentType === 'text') {
        if (!topic) return;
        setLoading(true);
        setResult(null);
        setIsScheduling(false);
        try {
          const data = await generateSEOContent(topic, selectedPlatform, tone, language);
          setResult(data);
        } catch (e) {
          console.error(e);
        } finally {
          setLoading(false);
        }
    } else if (contentType === 'video') {
        // Video Generation
        if (!videoPrompt) return;
        
        // Ensure API key is selected
        if (!apiKeySelected) {
           handleSelectApiKey();
           return;
        }

        setIsVideoLoading(true);
        setVideoResult(null);
        setVideoError('');
        
        try {
           // Determine Aspect Ratio based on platform
           const isPortrait = [Platform.Instagram, Platform.TikTok, Platform.Snapchat].includes(selectedPlatform);
           const aspectRatio = isPortrait ? '9:16' : '16:9';
           
           const data = await generateVeoVideo(videoPrompt, aspectRatio);
           setVideoResult(data);
        } catch (e: any) {
           console.error("Video Gen Error", e);
           setVideoError(t.generator.apiKeyNote); // Generic error or fallback to key note
           if (e.message?.includes("Requested entity was not found")) {
             setApiKeySelected(false); // Reset if key invalid
           }
        } finally {
           setIsVideoLoading(false);
        }
    } else {
        // Image Generation
        if (!imagePrompt) return;
        setIsImageLoading(true);
        setImageResult(null);
        
        try {
            const data = await generateImage(imagePrompt, imageAspectRatio);
            setImageResult(data);
        } catch (e) {
            console.error("Image Gen Error", e);
        } finally {
            setIsImageLoading(false);
        }
    }
  };

  const copyToClipboard = () => {
    if (result) {
      navigator.clipboard.writeText(`${result.content}\n\n${result.hashtags.join(' ')}`);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleSchedulePost = () => {
    if (!result || !scheduleDate || !scheduleTime) return;

    const newPost: ScheduledPost = {
      id: Date.now().toString(),
      platform: selectedPlatform,
      content: result.content,
      topic: topic,
      date: scheduleDate,
      time: scheduleTime,
    };

    setScheduledPosts([...scheduledPosts, newPost]);
    setIsScheduling(false);
    setScheduleDate('');
    setScheduleTime('');
    alert(t.generator.successSchedule);
  };

  const deleteScheduledPost = (id: string) => {
    setScheduledPosts(scheduledPosts.filter(p => p.id !== id));
  };

  // Draft Functions
  const handleSaveDraft = () => {
    if (!result || !topic) return;
    
    const newDraft: DraftPost = {
      id: Date.now().toString(),
      platform: selectedPlatform,
      topic,
      tone,
      content: result,
      timestamp: Date.now()
    };
    
    const updatedDrafts = [newDraft, ...drafts];
    setDrafts(updatedDrafts);
    localStorage.setItem('content_drafts', JSON.stringify(updatedDrafts));
    
    setShowDraftSaved(true);
    setTimeout(() => setShowDraftSaved(false), 2000);
  };

  const handleLoadDraft = (draft: DraftPost) => {
    setContentType('text');
    setTopic(draft.topic);
    setSelectedPlatform(draft.platform);
    setTone(draft.tone);
    setResult(draft.content);
    // Scroll to top to see result
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDeleteDraft = (id: string) => {
    const updatedDrafts = drafts.filter(d => d.id !== id);
    setDrafts(updatedDrafts);
    localStorage.setItem('content_drafts', JSON.stringify(updatedDrafts));
  };

  return (
    <div className="space-y-10 max-w-5xl mx-auto">
      <div className="text-center space-y-3">
        <h2 className="text-4xl font-black text-slate-900 dark:text-white">{t.generator.title}</h2>
        <p className="text-slate-500 dark:text-slate-400 text-lg">{t.generator.subtitle}</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* Input Section */}
        <div className="space-y-8 bg-white dark:bg-slate-900 p-8 rounded-3xl shadow-xl shadow-slate-200/50 dark:shadow-slate-950/50 border border-slate-100 dark:border-slate-800 h-fit">
          <div>
            <label className={`block text-sm font-bold text-slate-700 dark:text-slate-300 mb-4 ${dir === 'rtl' ? 'text-right' : 'text-left'}`}>{t.generator.selectPlatform}</label>
            <div className={`flex gap-3 flex-wrap ${dir === 'rtl' ? 'justify-end' : 'justify-start'}`}>
              {PLATFORMS.map((p) => (
                <button
                  key={p.id}
                  onClick={() => setSelectedPlatform(p.id)}
                  className={`p-4 rounded-2xl transition-all duration-300 ${
                    selectedPlatform === p.id 
                      ? `${p.color} text-white shadow-lg scale-105 ring-4 ring-offset-2 ring-offset-white dark:ring-offset-slate-900 ring-${p.color.split('-')[1]}-200` 
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700'
                  }`}
                  title={p.id}
                >
                  {p.icon}
                </button>
              ))}
            </div>
          </div>

          {/* Content Type Switcher */}
          <div className="bg-slate-100 dark:bg-slate-800 p-1 rounded-2xl flex relative overflow-hidden">
             <button
                onClick={() => setContentType('text')}
                className={`flex-1 py-3 rounded-xl font-bold text-sm transition-all z-10 ${contentType === 'text' ? 'bg-white dark:bg-slate-700 shadow-md text-indigo-600 dark:text-white' : 'text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'}`}
             >
                {t.generator.typeText}
             </button>
             <button
                onClick={() => setContentType('video')}
                className={`flex-1 py-3 rounded-xl font-bold text-sm transition-all z-10 flex items-center justify-center gap-2 ${contentType === 'video' ? 'bg-white dark:bg-slate-700 shadow-md text-pink-600 dark:text-white' : 'text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'}`}
             >
                <Video size={16} />
                {t.generator.typeVideo}
             </button>
             <button
                onClick={() => setContentType('image')}
                className={`flex-1 py-3 rounded-xl font-bold text-sm transition-all z-10 flex items-center justify-center gap-2 ${contentType === 'image' ? 'bg-white dark:bg-slate-700 shadow-md text-emerald-600 dark:text-white' : 'text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'}`}
             >
                <ImageIcon size={16} />
                {t.generator.typeImage}
             </button>
          </div>

          {contentType === 'text' ? (
              <>
                <div>
                    <label className={`block text-sm font-bold text-slate-700 dark:text-slate-300 mb-3 ${dir === 'rtl' ? 'text-right' : 'text-left'}`}>{t.generator.topicLabel}</label>
                    <textarea
                    value={topic}
                    onChange={(e) => setTopic(e.target.value)}
                    className={`w-full p-5 rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/50 text-slate-900 dark:text-white focus:ring-4 focus:ring-purple-500/20 focus:border-purple-500 transition-all ${dir === 'rtl' ? 'text-right' : 'text-left'}`}
                    rows={4}
                    placeholder={t.generator.topicPlaceholder}
                    />
                </div>

                <div>
                    <label className={`block text-sm font-bold text-slate-700 dark:text-slate-300 mb-3 ${dir === 'rtl' ? 'text-right' : 'text-left'}`}>{t.generator.toneLabel}</label>
                    <div className="relative">
                    <select 
                        value={tone}
                        onChange={(e) => setTone(e.target.value)}
                        className={`w-full p-4 appearance-none rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/50 text-slate-900 dark:text-white focus:ring-4 focus:ring-purple-500/20 focus:border-purple-500 transition-all cursor-pointer ${dir === 'rtl' ? 'text-right pr-4 pl-10' : 'text-left pl-4 pr-10'}`}
                    >
                        {Object.entries(t.generator.tones).map(([key, label]) => (
                        <option key={key} value={key}>{label}</option>
                        ))}
                    </select>
                    </div>
                </div>
              </>
          ) : contentType === 'video' ? (
              <>
                 <div>
                    <label className={`block text-sm font-bold text-slate-700 dark:text-slate-300 mb-3 ${dir === 'rtl' ? 'text-right' : 'text-left'}`}>{t.generator.videoPromptLabel}</label>
                    <textarea
                        value={videoPrompt}
                        onChange={(e) => setVideoPrompt(e.target.value)}
                        className={`w-full p-5 rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/50 text-slate-900 dark:text-white focus:ring-4 focus:ring-pink-500/20 focus:border-pink-500 transition-all ${dir === 'rtl' ? 'text-right' : 'text-left'}`}
                        rows={6}
                        placeholder={t.generator.videoPromptPlaceholder}
                    />
                 </div>
                 
                 {!apiKeySelected && (
                    <div className="bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 rounded-2xl p-4">
                        <div className="flex items-start gap-3">
                            <AlertCircle className="text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" size={20} />
                            <div>
                                <h4 className="font-bold text-amber-800 dark:text-amber-300 text-sm mb-1">{t.generator.apiKeyRequired}</h4>
                                <p className="text-xs text-amber-700 dark:text-amber-400 mb-3">{t.generator.apiKeyNote}</p>
                                <div className="flex gap-2">
                                    <button 
                                      onClick={handleSelectApiKey}
                                      className="bg-amber-600 hover:bg-amber-500 text-white text-xs font-bold px-3 py-1.5 rounded-lg transition-colors"
                                    >
                                        {t.generator.selectKeyBtn}
                                    </button>
                                    <a 
                                      href="https://ai.google.dev/gemini-api/docs/billing" 
                                      target="_blank" 
                                      rel="noopener noreferrer"
                                      className="flex items-center gap-1 text-amber-700 dark:text-amber-400 text-xs font-bold px-3 py-1.5 hover:underline"
                                    >
                                        {t.generator.billingInfo} <ExternalLink size={10} />
                                    </a>
                                </div>
                            </div>
                        </div>
                    </div>
                 )}
              </>
          ) : (
              <>
                  {/* Image Generation Inputs */}
                  <div>
                    <label className={`block text-sm font-bold text-slate-700 dark:text-slate-300 mb-3 ${dir === 'rtl' ? 'text-right' : 'text-left'}`}>{t.generator.imagePromptLabel}</label>
                    <textarea
                        value={imagePrompt}
                        onChange={(e) => setImagePrompt(e.target.value)}
                        className={`w-full p-5 rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/50 text-slate-900 dark:text-white focus:ring-4 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all ${dir === 'rtl' ? 'text-right' : 'text-left'}`}
                        rows={4}
                        placeholder={t.generator.imagePromptPlaceholder}
                    />
                  </div>
                  
                  <div>
                    <label className={`block text-sm font-bold text-slate-700 dark:text-slate-300 mb-3 ${dir === 'rtl' ? 'text-right' : 'text-left'}`}>{t.generator.aspectRatio}</label>
                    <div className="grid grid-cols-5 gap-2">
                        {(['1:1', '16:9', '9:16', '4:3', '3:4'] as const).map(ratio => (
                            <button
                                key={ratio}
                                onClick={() => setImageAspectRatio(ratio)}
                                className={`py-2 rounded-xl text-xs font-bold border transition-all ${imageAspectRatio === ratio ? 'bg-emerald-600 text-white border-transparent' : 'bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-400 border-slate-200 dark:border-slate-700'}`}
                            >
                                {ratio}
                            </button>
                        ))}
                    </div>
                  </div>
              </>
          )}

          <button
            onClick={handleGenerate}
            disabled={loading || isVideoLoading || isImageLoading || (contentType === 'text' ? !topic : contentType === 'video' ? !videoPrompt : !imagePrompt)}
            className={`w-full py-5 rounded-2xl font-bold text-lg shadow-lg hover:-translate-y-1 transition-all disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none flex justify-center items-center gap-2 group
                ${contentType === 'text' 
                   ? 'bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 text-white shadow-indigo-500/30' 
                   : contentType === 'video'
                     ? 'bg-gradient-to-r from-pink-600 to-rose-600 hover:from-pink-500 hover:to-rose-500 text-white shadow-pink-500/30'
                     : 'bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white shadow-emerald-500/30'
                }
            `}
          >
            {loading || isVideoLoading || isImageLoading ? (
              <div className="flex items-center gap-2">
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                <span className="animate-pulse">
                    {contentType === 'text' ? t.generator.loading : contentType === 'video' ? t.generator.generatingVideo : t.generator.generatingImage}
                </span>
              </div>
            ) : (
              <>
                {contentType === 'text' ? <Sparkles size={20} className="group-hover:rotate-12 transition-transform" /> : contentType === 'video' ? <Video size={20} /> : <ImageIcon size={20} />}
                <span>
                    {contentType === 'text' ? t.generator.generateBtn : contentType === 'video' ? t.generator.generateVideoBtn : t.generator.generateImageBtn}
                </span>
              </>
            )}
          </button>
        </div>

        {/* Output Section */}
        <div className="space-y-6">
          {contentType === 'text' ? (
             result ? (
                <div className="bg-white dark:bg-slate-900 rounded-3xl shadow-2xl shadow-indigo-500/10 border border-slate-100 dark:border-slate-800 overflow-hidden animate-in fade-in slide-in-from-bottom-4 duration-500">
                  <div className="bg-gradient-to-r from-violet-50 to-indigo-50 dark:from-slate-800 dark:to-slate-800/50 p-5 border-b border-violet-100 dark:border-slate-700 flex justify-between items-center">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-bold text-violet-700 dark:text-violet-300 bg-violet-100 dark:bg-violet-900/30 px-4 py-1.5 rounded-full border border-violet-200 dark:border-violet-800">
                        SEO Score: {result.seoScore}/100
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                       <button
                        onClick={handleSaveDraft}
                        className="p-2.5 rounded-xl transition-colors text-slate-500 dark:text-slate-400 hover:text-green-600 dark:hover:text-green-400 hover:bg-green-50 dark:hover:bg-slate-700 relative"
                        title={t.generator.saveDraft}
                       >
                         {showDraftSaved ? <Check size={20} className="text-green-600 dark:text-green-400" /> : <Save size={20} />}
                       </button>
                       <button
                        onClick={() => setIsScheduling(!isScheduling)}
                        className={`p-2.5 rounded-xl transition-colors ${isScheduling ? 'bg-violet-100 dark:bg-violet-900/40 text-violet-600 dark:text-violet-300' : 'text-slate-500 dark:text-slate-400 hover:text-violet-600 dark:hover:text-violet-300 hover:bg-violet-50 dark:hover:bg-slate-700'}`}
                        title={t.generator.scheduleBtn}
                       >
                         <Calendar size={20} />
                       </button>
                       <button
                        onClick={copyToClipboard}
                        className="text-slate-500 dark:text-slate-400 hover:text-violet-600 dark:hover:text-violet-300 hover:bg-violet-50 dark:hover:bg-slate-700 transition-all p-2.5 rounded-xl"
                        title="Copy"
                      >
                        {copied ? <Check size={20} className="text-green-500" /> : <Copy size={20} />}
                      </button>
                    </div>
                  </div>
                  
                  {/* Draft Saved Notification */}
                  {showDraftSaved && (
                    <div className="bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300 p-2 text-center text-sm font-bold animate-in slide-in-from-top-2">
                       {t.generator.draftSaved}
                    </div>
                  )}
    
                  {/* Scheduling Panel */}
                  {isScheduling && (
                    <div className="bg-violet-50/50 dark:bg-slate-800/80 p-5 border-b border-violet-100 dark:border-slate-700 animate-in slide-in-from-top-2">
                      <h3 className={`text-sm font-bold text-slate-800 dark:text-white mb-3 ${dir === 'rtl' ? 'text-right' : 'text-left'}`}>
                        {t.generator.scheduleTitle}
                      </h3>
                      <div className="space-y-3">
                        <div className="grid grid-cols-2 gap-3">
                           <div>
                             <label className={`block text-xs font-bold text-slate-500 dark:text-slate-400 mb-1.5 ${dir === 'rtl' ? 'text-right' : 'text-left'}`}>{t.generator.dateLabel}</label>
                             <input 
                               type="date" 
                               value={scheduleDate}
                               onChange={(e) => setScheduleDate(e.target.value)}
                               className="w-full p-2.5 rounded-xl border border-slate-200 dark:border-slate-600 text-sm bg-white dark:bg-slate-700 text-slate-900 dark:text-white"
                             />
                           </div>
                           <div>
                             <label className={`block text-xs font-bold text-slate-500 dark:text-slate-400 mb-1.5 ${dir === 'rtl' ? 'text-right' : 'text-left'}`}>{t.generator.timeLabel}</label>
                             <input 
                               type="time" 
                               value={scheduleTime}
                               onChange={(e) => setScheduleTime(e.target.value)}
                               className="w-full p-2.5 rounded-xl border border-slate-200 dark:border-slate-600 text-sm bg-white dark:bg-slate-700 text-slate-900 dark:text-white"
                             />
                           </div>
                        </div>
                        <button 
                          onClick={handleSchedulePost}
                          disabled={!scheduleDate || !scheduleTime}
                          className="w-full bg-violet-600 text-white py-2.5 rounded-xl text-sm font-bold hover:bg-violet-700 transition-colors disabled:opacity-50"
                        >
                          {t.generator.confirmSchedule}
                        </button>
                      </div>
                    </div>
                  )}
    
                  <div className="p-8 space-y-8">
                    <div>
                      <h3 className={`text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-3 ${dir === 'rtl' ? 'text-right' : 'text-left'}`}>{t.generator.caption}</h3>
                      <div className={`text-lg text-slate-800 dark:text-slate-200 leading-loose whitespace-pre-wrap font-medium ${dir === 'rtl' ? 'text-right' : 'text-left'}`}>
                        {result.content}
                      </div>
                    </div>
    
                    <div className="bg-slate-50 dark:bg-slate-800/50 p-5 rounded-2xl border border-slate-100 dark:border-slate-700">
                      <h3 className={`text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-3 ${dir === 'rtl' ? 'text-right' : 'text-left'}`}>{t.generator.hashtags}</h3>
                      <div className={`flex flex-wrap gap-2 ${dir === 'rtl' ? 'justify-end' : 'justify-start'}`}>
                        {result.hashtags.map((tag, i) => (
                          <span key={i} className="text-blue-600 dark:text-blue-300 bg-blue-50 dark:bg-blue-900/30 border border-blue-100 dark:border-blue-800 px-3 py-1.5 rounded-lg text-sm font-semibold cursor-pointer hover:bg-blue-100 dark:hover:bg-blue-900/50 transition-colors">
                            {tag}
                          </span>
                        ))}
                      </div>
                    </div>
    
                    <div className={`flex items-center gap-3 text-sm text-amber-700 dark:text-amber-400 bg-amber-50 dark:bg-amber-900/20 p-4 rounded-xl border border-amber-100 dark:border-amber-800/50 ${dir === 'rtl' ? 'justify-end' : 'justify-start'}`}>
                      {dir === 'rtl' ? (
                        <>
                           <span className="font-bold text-lg">{result.bestTime}</span>
                           <span>:{t.generator.bestTime}</span>
                        </>
                      ) : (
                        <>
                          <Clock size={18} />
                          <span>{t.generator.bestTime}:</span>
                          <span className="font-bold text-lg">{result.bestTime}</span>
                        </>
                      )}
                    </div>
                  </div>
                </div>
              ) : (
                <div className="h-full min-h-[400px] flex flex-col items-center justify-center p-10 text-slate-400 dark:text-slate-600 border-2 border-dashed border-slate-200 dark:border-slate-800 rounded-3xl bg-slate-50/50 dark:bg-slate-900/50">
                  <div className="w-20 h-20 bg-slate-100 dark:bg-slate-800 rounded-full flex items-center justify-center mb-6">
                     <Search size={32} className="opacity-40" />
                  </div>
                  <p className="text-center whitespace-pre-line font-medium text-lg">{t.generator.emptyState}</p>
                </div>
             )
          ) : contentType === 'video' ? (
             // Video Result Section
             videoResult ? (
                <div className="bg-white dark:bg-slate-900 rounded-3xl shadow-2xl shadow-pink-500/10 border border-slate-100 dark:border-slate-800 overflow-hidden animate-in fade-in slide-in-from-bottom-4 duration-500">
                    <div className="bg-gradient-to-r from-pink-50 to-rose-50 dark:from-slate-800 dark:to-slate-800/50 p-5 border-b border-pink-100 dark:border-slate-700 flex justify-between items-center">
                        <span className="text-sm font-bold text-pink-700 dark:text-pink-300 bg-pink-100 dark:bg-pink-900/30 px-4 py-1.5 rounded-full border border-pink-200 dark:border-pink-800">
                            Generated with Veo
                        </span>
                        <a 
                          href={videoResult.videoUrl} 
                          download="generated_video.mp4"
                          className="flex items-center gap-2 text-slate-600 dark:text-slate-300 hover:text-pink-600 dark:hover:text-pink-400 font-bold text-sm bg-white dark:bg-slate-700 px-4 py-2 rounded-xl shadow-sm border border-slate-200 dark:border-slate-600 transition-colors"
                        >
                            <Download size={16} />
                            Download MP4
                        </a>
                    </div>
                    <div className="p-8">
                        <div className="aspect-video bg-black rounded-2xl overflow-hidden shadow-lg mb-6 flex items-center justify-center relative">
                            {/* Native Video Player */}
                            <video 
                              src={videoResult.videoUrl} 
                              controls 
                              autoPlay 
                              loop 
                              className="w-full h-full object-contain"
                            />
                        </div>
                        <div>
                            <h3 className={`text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-2 ${dir === 'rtl' ? 'text-right' : 'text-left'}`}>Prompt</h3>
                            <p className={`text-slate-700 dark:text-slate-300 font-medium ${dir === 'rtl' ? 'text-right' : 'text-left'}`}>
                                {videoResult.prompt}
                            </p>
                        </div>
                    </div>
                </div>
             ) : (
                <div className="h-full min-h-[400px] flex flex-col items-center justify-center p-10 text-slate-400 dark:text-slate-600 border-2 border-dashed border-slate-200 dark:border-slate-800 rounded-3xl bg-slate-50/50 dark:bg-slate-900/50">
                    {videoError ? (
                        <div className="text-center text-amber-500 max-w-sm">
                            <AlertCircle size={48} className="mx-auto mb-4 opacity-50" />
                            <p className="font-bold mb-2">Generation Failed</p>
                            <p className="text-sm opacity-80">{videoError}</p>
                            {!apiKeySelected && (
                                <button 
                                  onClick={handleSelectApiKey}
                                  className="mt-4 bg-amber-600 text-white px-4 py-2 rounded-xl font-bold text-sm hover:bg-amber-500"
                                >
                                    Select Key
                                </button>
                            )}
                        </div>
                    ) : (
                        <>
                            <div className="w-20 h-20 bg-slate-100 dark:bg-slate-800 rounded-full flex items-center justify-center mb-6">
                                <Video size={32} className="opacity-40" />
                            </div>
                            <p className="text-center whitespace-pre-line font-medium text-lg">{t.generator.emptyVideoState}</p>
                        </>
                    )}
                </div>
             )
          ) : (
             // Image Result Section
             imageResult ? (
                <div className="bg-white dark:bg-slate-900 rounded-3xl shadow-2xl shadow-emerald-500/10 border border-slate-100 dark:border-slate-800 overflow-hidden animate-in fade-in slide-in-from-bottom-4 duration-500">
                    <div className="bg-gradient-to-r from-emerald-50 to-teal-50 dark:from-slate-800 dark:to-slate-800/50 p-5 border-b border-emerald-100 dark:border-slate-700 flex justify-between items-center">
                        <span className="text-sm font-bold text-emerald-700 dark:text-emerald-300 bg-emerald-100 dark:bg-emerald-900/30 px-4 py-1.5 rounded-full border border-emerald-200 dark:border-emerald-800">
                            AI Generated Image
                        </span>
                        <a 
                          href={imageResult.imageUrl} 
                          download="generated_image.png"
                          className="flex items-center gap-2 text-slate-600 dark:text-slate-300 hover:text-emerald-600 dark:hover:text-emerald-400 font-bold text-sm bg-white dark:bg-slate-700 px-4 py-2 rounded-xl shadow-sm border border-slate-200 dark:border-slate-600 transition-colors"
                        >
                            <Download size={16} />
                            Download PNG
                        </a>
                    </div>
                    <div className="p-8">
                        <div className="flex justify-center mb-6">
                            <img 
                              src={imageResult.imageUrl} 
                              alt={imageResult.prompt}
                              className="rounded-2xl shadow-lg max-w-full h-auto object-contain bg-slate-100 dark:bg-slate-900"
                              style={{ maxHeight: '500px' }}
                            />
                        </div>
                        <div>
                            <h3 className={`text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-2 ${dir === 'rtl' ? 'text-right' : 'text-left'}`}>Prompt</h3>
                            <p className={`text-slate-700 dark:text-slate-300 font-medium ${dir === 'rtl' ? 'text-right' : 'text-left'}`}>
                                {imageResult.prompt}
                            </p>
                        </div>
                    </div>
                </div>
             ) : (
                <div className="h-full min-h-[400px] flex flex-col items-center justify-center p-10 text-slate-400 dark:text-slate-600 border-2 border-dashed border-slate-200 dark:border-slate-800 rounded-3xl bg-slate-50/50 dark:bg-slate-900/50">
                    <div className="w-20 h-20 bg-slate-100 dark:bg-slate-800 rounded-full flex items-center justify-center mb-6">
                        <ImageIcon size={32} className="opacity-40" />
                    </div>
                    <p className="text-center whitespace-pre-line font-medium text-lg">{t.generator.emptyImageState}</p>
                </div>
             )
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* Scheduled Posts List */}
        <div className="bg-white dark:bg-slate-900 rounded-3xl shadow-sm border border-slate-200 dark:border-slate-800 p-8">
          <div className={`flex justify-between items-center mb-8 ${dir === 'rtl' ? 'flex-row-reverse' : ''}`}>
            <div className="flex items-center gap-3">
              <div className="p-2.5 bg-purple-100 dark:bg-purple-900/30 text-purple-600 dark:text-purple-400 rounded-xl">
                <Calendar size={24} />
              </div>
              <h3 className="text-xl font-bold text-slate-900 dark:text-white">{t.generator.scheduledPosts}</h3>
            </div>
            <span className="bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-300 px-4 py-1 rounded-full text-sm font-bold border border-purple-200 dark:border-purple-800">
              {scheduledPosts.length}
            </span>
          </div>

          {scheduledPosts.length > 0 ? (
            <div className="space-y-4 max-h-[400px] overflow-y-auto custom-scrollbar">
              {scheduledPosts.map((post) => (
                <div key={post.id} className="border border-slate-100 dark:border-slate-800 rounded-2xl p-5 hover:shadow-lg transition-shadow bg-slate-50 dark:bg-slate-800/50 group">
                  <div className={`flex justify-between items-start mb-4 ${dir === 'rtl' ? 'flex-row-reverse' : ''}`}>
                    <div className={`flex items-center gap-2 ${dir === 'rtl' ? 'flex-row-reverse' : ''}`}>
                      {PLATFORMS.find(p => p.id === post.platform)?.icon && 
                        React.cloneElement(PLATFORMS.find(p => p.id === post.platform)?.icon as React.ReactElement, { size: 18, className: 'dark:text-slate-300' })}
                      <span className="text-xs font-bold text-slate-500 dark:text-slate-400">{post.platform}</span>
                    </div>
                    <button 
                      onClick={() => deleteScheduledPost(post.id)}
                      className="text-slate-400 hover:text-red-500 dark:hover:text-red-400 transition-colors bg-white dark:bg-slate-700 p-1.5 rounded-lg opacity-0 group-hover:opacity-100"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                  
                  <h4 className={`font-bold text-slate-800 dark:text-white mb-4 line-clamp-1 ${dir === 'rtl' ? 'text-right' : 'text-left'}`}>
                    {post.topic}
                  </h4>
                  
                  <div className={`flex items-center gap-4 text-xs font-medium text-slate-500 dark:text-slate-400 bg-white dark:bg-slate-900 p-3 rounded-xl border border-slate-100 dark:border-slate-700/50 ${dir === 'rtl' ? 'flex-row-reverse' : ''}`}>
                    <div className="flex items-center gap-1.5">
                        <Calendar size={14} />
                        {post.date}
                    </div>
                    <div className="w-px h-3 bg-slate-200 dark:bg-slate-700"></div>
                    <div className="flex items-center gap-1.5">
                        <Clock size={14} />
                        {post.time}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-12 text-slate-400 dark:text-slate-500 bg-slate-50 dark:bg-slate-900/50 rounded-2xl border border-dashed border-slate-200 dark:border-slate-800">
              <Calendar size={48} className="mx-auto mb-4 opacity-20" />
              <p className="font-medium">{t.generator.noScheduled}</p>
            </div>
          )}
        </div>

        {/* Drafts List */}
        <div className="bg-white dark:bg-slate-900 rounded-3xl shadow-sm border border-slate-200 dark:border-slate-800 p-8">
          <div className={`flex justify-between items-center mb-8 ${dir === 'rtl' ? 'flex-row-reverse' : ''}`}>
            <div className="flex items-center gap-3">
              <div className="p-2.5 bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 rounded-xl">
                <FileText size={24} />
              </div>
              <h3 className="text-xl font-bold text-slate-900 dark:text-white">{t.generator.savedDrafts}</h3>
            </div>
            <span className="bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 px-4 py-1 rounded-full text-sm font-bold border border-blue-200 dark:border-blue-800">
              {drafts.length}
            </span>
          </div>

          {drafts.length > 0 ? (
            <div className="space-y-4 max-h-[400px] overflow-y-auto custom-scrollbar">
              {drafts.map((draft) => (
                <div key={draft.id} className="border border-slate-100 dark:border-slate-800 rounded-2xl p-5 hover:shadow-lg transition-shadow bg-slate-50 dark:bg-slate-800/50 group">
                  <div className={`flex justify-between items-start mb-4 ${dir === 'rtl' ? 'flex-row-reverse' : ''}`}>
                    <div className={`flex items-center gap-2 ${dir === 'rtl' ? 'flex-row-reverse' : ''}`}>
                      {PLATFORMS.find(p => p.id === draft.platform)?.icon && 
                        React.cloneElement(PLATFORMS.find(p => p.id === draft.platform)?.icon as React.ReactElement, { size: 18, className: 'dark:text-slate-300' })}
                      <span className="text-xs font-bold text-slate-500 dark:text-slate-400">{draft.platform}</span>
                    </div>
                    <button 
                      onClick={() => handleDeleteDraft(draft.id)}
                      className="text-slate-400 hover:text-red-500 dark:hover:text-red-400 transition-colors bg-white dark:bg-slate-700 p-1.5 rounded-lg opacity-0 group-hover:opacity-100"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                  
                  <h4 className={`font-bold text-slate-800 dark:text-white mb-2 line-clamp-1 ${dir === 'rtl' ? 'text-right' : 'text-left'}`}>
                    {draft.topic}
                  </h4>
                  <p className={`text-xs text-slate-500 mb-4 ${dir === 'rtl' ? 'text-right' : 'text-left'}`}>
                     {new Date(draft.timestamp).toLocaleDateString()}
                  </p>

                  <button
                    onClick={() => handleLoadDraft(draft)}
                    className="w-full py-2 bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 rounded-xl text-xs font-bold hover:bg-blue-200 dark:hover:bg-blue-900/50 transition-colors flex items-center justify-center gap-2"
                  >
                    <RotateCcw size={14} />
                    {t.generator.loadDraft}
                  </button>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-12 text-slate-400 dark:text-slate-500 bg-slate-50 dark:bg-slate-900/50 rounded-2xl border border-dashed border-slate-200 dark:border-slate-800">
              <FileText size={48} className="mx-auto mb-4 opacity-20" />
              <p className="font-medium">{t.generator.noDrafts}</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
