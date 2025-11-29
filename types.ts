
import React from 'react';

export type Language = 'ur' | 'en' | 'ar' | 'es' | 'fr' | 'hi' | 'zh' | 'ru' | 'ja' | 'ko';

export type BrandColor = 'violet' | 'blue' | 'emerald' | 'rose' | 'amber' | 'cyan';

export enum Platform {
  Facebook = 'Facebook',
  Instagram = 'Instagram',
  TikTok = 'TikTok',
  X = 'X (Twitter)',
  YouTube = 'YouTube',
  LinkedIn = 'LinkedIn',
  Pinterest = 'Pinterest',
  Snapchat = 'Snapchat',
  Reddit = 'Reddit',
  Google = 'Google'
}

export interface SocialAccount {
  id: string;
  platform: Platform;
  handle: string;
  followers: number;
  following?: number;
  posts?: number;
  engagementRate?: string;
  encryptedData?: string; // For storage
  iv?: string; // Initialization vector for encryption
  lastAudit?: AccountAuditResult;
}

export interface ProfileStats {
  followers: number;
  following: number;
  posts: number;
  engagementRate: string;
  handle: string; // The corrected handle found by AI
}

export interface AccountAuditResult {
  healthScore: number;
  summary: string;
  topTip: string;
  timestamp: number;
}

export interface GeneratedContent {
  content: string;
  hashtags: string[];
  bestTime: string;
  seoScore: number;
}

export interface VideoGenerationResult {
  videoUrl: string;
  prompt: string;
}

export interface ImageGenerationResult {
  imageUrl: string;
  prompt: string;
}

export interface ScheduledPost {
  id: string;
  platform: Platform;
  content: string;
  topic: string;
  date: string;
  time: string;
}

export interface DraftPost {
  id: string;
  platform: Platform;
  topic: string;
  tone: string;
  content: GeneratedContent;
  timestamp: number;
}

export interface KeywordResult {
  keyword: string;
  volume: string;
  difficulty: string; // low, medium, high
}

export interface TrendPoint {
  month: string;
  volume: number;
}

export interface KeywordResearchResponse {
  keywords: KeywordResult[];
  trends: TrendPoint[];
  relatedKeywords: string[];
}

export interface HashtagCategory {
  title: string;
  tags: string[];
  description: string;
}

export interface HashtagResponse {
  topic: string;
  platform: Platform;
  categories: HashtagCategory[];
}

export interface CompetitorAnalysisResult {
  competitorName: string;
  postingFrequency: string;
  contentStrategy: string;
  engagementTactics: string[];
  growthOpportunities: string[];
  strengths: string[];
  weaknesses: string[];
  threats: string[];
}

export interface DailySchedule {
  day: string;
  times: string[];
  reason: string;
}

export interface BestTimeResponse {
  niche: string;
  weeklySchedule: DailySchedule[];
  peakEngagementTime: string;
  contentMix: { name: string; value: number }[];
}

export interface NavItem {
  id: string;
  label: string;
  icon: React.ReactNode;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
  sources?: { title: string; uri: string }[];
  timestamp: Date;
}
