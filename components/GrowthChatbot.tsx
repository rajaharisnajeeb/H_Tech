import React, { useState, useRef, useEffect } from 'react';
import { MessageCircle, X, Send, Bot, ExternalLink, Sparkles } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import { ChatMessage } from '../types';
import { chatWithGrowthBot } from '../services/geminiService';
import { useChat } from '../contexts/ChatContext';

export const GrowthChatbot: React.FC = () => {
  // Use global chat context
  const { isOpen, openChat, closeChat } = useChat();
  
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputValue, setInputValue] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  
  const { t, language, dir } = useLanguage();

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isOpen]);

  const handleSend = async () => {
    if (!inputValue.trim()) return;

    const userMsg: ChatMessage = {
      id: Date.now().toString(),
      role: 'user',
      text: inputValue,
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMsg]);
    setInputValue('');
    setIsTyping(true);

    try {
      const response = await chatWithGrowthBot(userMsg.text, messages, language);
      
      const botMsg: ChatMessage = {
        id: (Date.now() + 1).toString(),
        role: 'model',
        text: response.text,
        sources: response.sources,
        timestamp: new Date()
      };

      setMessages(prev => [...prev, botMsg]);
    } catch (error) {
      console.error(error);
    } finally {
      setIsTyping(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <>
      {/* Floating Toggle Button */}
      <button
        onClick={openChat}
        className={`fixed bottom-6 z-50 p-4 rounded-full shadow-2xl transition-all duration-300 hover:scale-110 active:scale-95 group
          ${isOpen ? 'scale-0 opacity-0 pointer-events-none' : 'scale-100 opacity-100'}
          bg-gradient-to-br from-indigo-600 to-purple-600 text-white
          ${dir === 'rtl' ? 'left-6' : 'right-6'}
        `}
      >
        <div className="absolute inset-0 rounded-full bg-white opacity-20 group-hover:animate-ping"></div>
        <MessageCircle size={32} />
      </button>

      {/* Chat Window */}
      <div 
        className={`fixed bottom-0 z-50 w-full sm:w-[400px] h-[600px] max-h-[100dvh] transition-all duration-500 ease-in-out shadow-2xl flex flex-col
          ${dir === 'rtl' ? 'left-0 sm:left-6 sm:bottom-6' : 'right-0 sm:right-6 sm:bottom-6'}
          ${isOpen 
            ? 'translate-y-0 opacity-100 sm:rounded-3xl' 
            : 'translate-y-[120%] opacity-0 sm:rounded-3xl pointer-events-none'
          }
          bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 overflow-hidden
        `}
      >
        {/* Header */}
        <div className="p-4 bg-gradient-to-r from-indigo-600 to-purple-700 flex justify-between items-center shrink-0">
          <div className="flex items-center gap-3">
             <div className="bg-white/20 p-2 rounded-xl backdrop-blur-sm border border-white/10">
               <Bot className="text-white" size={24} />
             </div>
             <div>
                <h3 className="font-bold text-white text-lg leading-none">{t.bot.title}</h3>
                <p className="text-indigo-100 text-xs mt-1 font-medium">{t.bot.subtitle}</p>
             </div>
          </div>
          <button 
            onClick={closeChat}
            className="text-white/70 hover:text-white bg-white/10 hover:bg-white/20 rounded-lg p-1.5 transition-colors"
          >
            <X size={20} />
          </button>
        </div>

        {/* Messages Area */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-slate-50 dark:bg-slate-950/50">
          {messages.length === 0 && (
            <div className="flex flex-col items-center justify-center h-full text-center p-6 space-y-4 opacity-70">
              <div className="w-16 h-16 bg-gradient-to-br from-indigo-500/20 to-purple-500/20 rounded-full flex items-center justify-center mb-2">
                 <Sparkles className="text-indigo-500" size={32} />
              </div>
              <p className="text-slate-600 dark:text-slate-300 font-medium">{t.bot.welcome}</p>
            </div>
          )}

          {messages.map((msg) => (
            <div 
              key={msg.id} 
              className={`flex flex-col max-w-[85%] ${msg.role === 'user' ? 'self-end items-end' : 'self-start items-start'}`}
            >
              <div 
                className={`p-3.5 rounded-2xl text-sm leading-relaxed shadow-sm whitespace-pre-wrap
                  ${msg.role === 'user' 
                    ? 'bg-indigo-600 text-white rounded-tr-sm' 
                    : 'bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200 rounded-tl-sm border border-slate-200 dark:border-slate-700'
                  }
                `}
              >
                {msg.text}
              </div>
              
              {/* Sources */}
              {msg.sources && msg.sources.length > 0 && (
                <div className="mt-2 w-full">
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1 flex items-center gap-1">
                    <ExternalLink size={10} /> {t.bot.sources}
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {msg.sources.map((source, i) => (
                      <a 
                        key={i} 
                        href={source.uri} 
                        target="_blank" 
                        rel="noopener noreferrer"
                        className="text-[10px] bg-indigo-50 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-300 px-2 py-1 rounded-md border border-indigo-100 dark:border-indigo-800 hover:underline truncate max-w-[150px]"
                      >
                        {source.title}
                      </a>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ))}
          
          {isTyping && (
             <div className="self-start bg-white dark:bg-slate-800 p-3 rounded-2xl rounded-tl-sm border border-slate-200 dark:border-slate-700 flex gap-1.5">
               <span className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce"></span>
               <span className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce [animation-delay:0.2s]"></span>
               <span className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce [animation-delay:0.4s]"></span>
             </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Input Area */}
        <div className="p-3 bg-white dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800 shrink-0">
          <div className="relative flex items-center">
            <input
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              onKeyDown={handleKeyPress}
              placeholder={t.bot.placeholder}
              className={`w-full bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-white placeholder-slate-400 pl-4 py-3 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/50 transition-all ${dir === 'rtl' ? 'pr-4 pl-12 text-right' : 'pl-4 pr-12 text-left'}`}
            />
            <button 
              onClick={handleSend}
              disabled={!inputValue.trim() || isTyping}
              className={`absolute p-2 rounded-lg bg-indigo-600 text-white hover:bg-indigo-700 disabled:opacity-50 disabled:hover:bg-indigo-600 transition-all ${dir === 'rtl' ? 'left-1.5' : 'right-1.5'}`}
            >
              <Send size={18} />
            </button>
          </div>
        </div>
      </div>
    </>
  );
};