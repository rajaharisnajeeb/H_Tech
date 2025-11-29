
import { GoogleGenAI, Type } from "@google/genai";
import { Platform, GeneratedContent, KeywordResearchResponse, CompetitorAnalysisResult, BestTimeResponse, Language, ChatMessage, VideoGenerationResult, ImageGenerationResult, HashtagResponse, AccountAuditResult, ProfileStats } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const MODEL_NAME = "gemini-2.5-flash";

const getLanguageName = (lang: Language): string => {
  const map: Record<Language, string> = {
    ur: 'Urdu',
    en: 'English',
    ar: 'Arabic',
    es: 'Spanish',
    fr: 'French',
    hi: 'Hindi',
    zh: 'Chinese (Simplified)',
    ru: 'Russian',
    ja: 'Japanese',
    ko: 'Korean'
  };
  return map[lang] || 'English';
};

// Robust JSON extractor
const cleanJson = (text: string): string => {
  if (!text) return "";
  
  // Try to find JSON object structure
  const start = text.indexOf('{');
  const end = text.lastIndexOf('}');
  
  if (start !== -1 && end !== -1) {
    return text.substring(start, end + 1);
  }
  
  // Fallback cleanup
  return text.replace(/^```json\s*/i, '').replace(/^```\s*/i, '').replace(/\s*```$/, '').trim();
};

const PLATFORM_DOMAINS: Record<string, string> = {
  [Platform.Instagram]: 'instagram.com',
  [Platform.Facebook]: 'facebook.com',
  [Platform.TikTok]: 'tiktok.com',
  [Platform.X]: 'twitter.com OR x.com',
  [Platform.YouTube]: 'youtube.com',
  [Platform.LinkedIn]: 'linkedin.com',
  [Platform.Pinterest]: 'pinterest.com',
  [Platform.Snapchat]: 'snapchat.com',
  [Platform.Reddit]: 'reddit.com',
};

export const generateSEOContent = async (
  topic: string,
  platform: Platform,
  tone: string,
  language: Language
): Promise<GeneratedContent> => {
  const langName = getLanguageName(language);
  const langInstruction = `Write the main content in ${langName} (make it engaging and native-sounding).`;

  const prompt = `
    Act as a world-class Social Media Manager and SEO Expert.
    
    Task: Create a high-viral potential post for the platform: ${platform}.
    Topic: ${topic}.
    Tone: ${tone}.

    CRITICAL: Use Google Search to find the latest real-time trends, news, or viral hooks related to "${topic}". Incorporate these insights to make the content relevant to NOW.
    
    Requirements:
    1. ${langInstruction}
    2. Provide 5-10 high-ranking hashtags relevant to the topic (in ${langName} or English as appropriate for the region), based on current search volume.
    3. Suggest the best time to post this specific content based on current engagement patterns.
    4. Estimate an SEO/Virality score from 0-100 based on current trends found via search.

    Return the response in strictly valid JSON format with the following structure:
    {
      "content": "string",
      "hashtags": ["string"],
      "bestTime": "string",
      "seoScore": number
    }
  `;

  try {
    const response = await ai.models.generateContent({
      model: MODEL_NAME,
      contents: prompt,
      config: {
        tools: [{ googleSearch: {} }],
      }
    });

    const text = response.text;
    if (!text) throw new Error("No response from AI");
    
    return JSON.parse(cleanJson(text)) as GeneratedContent;
  } catch (error) {
    console.error("Error generating content:", error);
    return {
      content: language === 'en' 
        ? "Sorry, the service is currently unavailable. Please try again." 
        : "Sorry, service unavailable.",
      hashtags: ["#error", "#tryagain"],
      bestTime: "--:--",
      seoScore: 0
    };
  }
};

export const researchKeywords = async (niche: string, language: Language): Promise<KeywordResearchResponse | null> => {
  const langName = getLanguageName(language);
  const langInstruction = `Analyze the following niche for ${langName} speaking audiences.`;

  const prompt = `
    ${langInstruction} Niche: "${niche}".
    
    Use Google Search to find REAL-TIME search trends and popular queries.
    
    Provide a comprehensive keyword analysis in strictly valid JSON format with this structure:
    {
      "keywords": [{"keyword": "string", "volume": "string", "difficulty": "string"}],
      "trends": [{"month": "string", "volume": number}],
      "relatedKeywords": ["string"]
    }

    Details:
    1. Identify top 5 high-traffic, low-competition keywords (Keyword in ${langName}, Volume (e.g. "10k+"), Difficulty (Easy/Medium/Hard)).
    2. Estimate a 6-month search volume trend for this niche topic (Month name, Volume number) based on recent data.
    3. List 5 related search queries or rising topics (in ${langName}) that are trending now.
  `;

  try {
    const response = await ai.models.generateContent({
      model: MODEL_NAME,
      contents: prompt,
      config: {
        tools: [{ googleSearch: {} }],
      }
    });

    const text = response.text;
    if (!text) return null;
    return JSON.parse(cleanJson(text)) as KeywordResearchResponse;
  } catch (error) {
    console.error("Keyword research failed", error);
    return null;
  }
};

export const generateHashtags = async (
  topic: string,
  platform: Platform,
  language: Language
): Promise<HashtagResponse | null> => {
  const langName = getLanguageName(language);
  
  const isYouTube = platform === Platform.YouTube;
  const formatInstruction = isYouTube 
    ? "Generate comma-separated video tags (keywords) suitable for YouTube metadata." 
    : "Generate hashtags starting with # suitable for captions.";

  const prompt = `
    Act as a Social Media Growth Expert for ${platform}.
    Topic: "${topic}".
    Language: ${langName}.

    Use Google Search to find current trending hashtags and keywords related to this topic.
    
    Task: ${formatInstruction}
    Group the suggestions into 3 categories:
    1. "Viral / High Volume" (Broad reach, very popular right now)
    2. "Niche / Targeted" (Specific to the topic, medium reach, high conversion)
    3. "Rising / Long-tail" (Low competition, specific queries or rising trends found in search)
    
    Provide 10-15 tags per category.
    Return strictly valid JSON with this structure:
    {
      "topic": "string",
      "platform": "string",
      "categories": [
        { "title": "string", "description": "string", "tags": ["string"] }
      ]
    }
  `;

  try {
    const response = await ai.models.generateContent({
      model: MODEL_NAME,
      contents: prompt,
      config: {
        tools: [{ googleSearch: {} }],
      }
    });

    const text = response.text;
    if (!text) return null;
    return JSON.parse(cleanJson(text)) as HashtagResponse;
  } catch (error) {
    console.error("Hashtag generation failed", error);
    return null;
  }
};

export const analyzeCompetitor = async (
  handle: string,
  platform: Platform,
  niche: string,
  language: Language
): Promise<CompetitorAnalysisResult | null> => {
  const langName = getLanguageName(language);
  const langInstruction = `Output must be in ${langName} (or mixed ${langName}/English where appropriate for technical terms).`;

  const prompt = `
    Act as a Social Media Strategist. Analyze the potential strategy of a competitor named "${handle}" in the "${niche}" niche on ${platform}.
    
    Use Google Search to find any public information, profiles, or recent news about "${handle}" or top creators in the "${niche}" niche on ${platform}. 
    Use this real-world data to perform the analysis.
    
    Provide a detailed report including:
    1. Typical Posting Frequency for this account or niche leaders.
    2. Best performing Content Strategy (e.g., Reels vs Carousels, length, style) based on current trends.
    3. Engagement Tactics used by this competitor or top creators.
    4. Perform a SWOT Analysis based on real observations:
       - Strengths
       - Weaknesses
       - Opportunities
       - Threats (e.g. Algorithm changes found in news)

    ${langInstruction}
    Return strictly valid JSON with this structure:
    {
      "competitorName": "string",
      "postingFrequency": "string",
      "contentStrategy": "string",
      "engagementTactics": ["string"],
      "growthOpportunities": ["string"],
      "strengths": ["string"],
      "weaknesses": ["string"],
      "threats": ["string"]
    }
  `;

  try {
    const response = await ai.models.generateContent({
      model: MODEL_NAME,
      contents: prompt,
      config: {
        tools: [{ googleSearch: {} }],
      }
    });

    const text = response.text;
    if (!text) return null;
    return JSON.parse(cleanJson(text)) as CompetitorAnalysisResult;
  } catch (error) {
    console.error("Competitor analysis failed", error);
    return null;
  }
};

export const analyzeBestTimes = async (
  niche: string,
  language: Language
): Promise<BestTimeResponse | null> => {
  const langName = getLanguageName(language);
  const prompt = `
    Analyze the best social media engagement times and content mix for the "${niche}" niche targeting a ${langName} speaking audience.
    
    Use Google Search to find the latest research and studies on social media engagement times for ${new Date().getFullYear()}.
    
    Provide:
    1. A weekly schedule (Monday to Sunday) with 2 specific best time slots for each day based on data.
    2. A brief reason for the timing.
    3. The single absolute best "Peak Engagement Time" of the week.
    4. Recommended content mix percentages (e.g., Reels, Static, Stories) based on current algorithm preferences.

    Output Language: ${langName}.
    Return strictly valid JSON with this structure:
    {
      "niche": "string",
      "peakEngagementTime": "string",
      "weeklySchedule": [
        { "day": "string", "times": ["string"], "reason": "string" }
      ],
      "contentMix": [
        { "name": "string", "value": number }
      ]
    }
  `;

  try {
    const response = await ai.models.generateContent({
      model: MODEL_NAME,
      contents: prompt,
      config: {
        tools: [{ googleSearch: {} }],
      }
    });

    const text = response.text;
    if (!text) return null;
    return JSON.parse(cleanJson(text)) as BestTimeResponse;
  } catch (error) {
    console.error("Best time analysis failed", error);
    return null;
  }
};

export const auditAccount = async (
  handle: string,
  platform: Platform,
  language: Language
): Promise<AccountAuditResult | null> => {
  const langName = getLanguageName(language);
  
  const prompt = `
    Perform a quick audit for the social media account "${handle}" on ${platform}.
    
    Use Google Search to find this account or similar accounts in this niche to benchmark.
    
    Provide:
    1. A Health Score (0-100) based on potential visibility and branding.
    2. A brief 1-sentence summary of the account's status or niche presence.
    3. ONE specific, actionable "Top Tip" to improve immediately.
    
    Output Language: ${langName}.
    Return strictly valid JSON with this structure:
    {
      "healthScore": number,
      "summary": "string",
      "topTip": "string"
    }
  `;

  try {
    const response = await ai.models.generateContent({
      model: MODEL_NAME,
      contents: prompt,
      config: {
        tools: [{ googleSearch: {} }],
      }
    });

    const text = response.text;
    if (!text) return null;
    const data = JSON.parse(cleanJson(text));
    return {
      ...data,
      timestamp: Date.now()
    } as AccountAuditResult;
  } catch (error) {
    console.error("Account audit failed", error);
    return null;
  }
};

export const getProfileStats = async (
  handle: string,
  platform: Platform
): Promise<ProfileStats | null> => {
  const domain = PLATFORM_DOMAINS[platform] || `${platform.toLowerCase()}.com`;
  
  const prompt = `
    Find REAL-TIME public profile statistics for the user "${handle}" on ${platform}.
    
    Use Google Search to find the profile on ${domain}, SocialBlade, or other analytics sites.
    Query: site:${domain} "${handle}" OR "${handle}" ${platform} followers engagement rate
    
    Extract the following data:
    1. Follower count (number)
    2. Following count (number) - if available, else 0
    3. Total Posts (number) - if available, else 0
    4. Engagement Rate (string, e.g. "2.5%") - if available, else "N/A"
    
    Return ONLY a valid JSON object. Do not include any explanation or markdown formatting.
    {
      "followers": number,
      "following": number,
      "posts": number,
      "engagementRate": "string",
      "handle": "string"
    }
    
    Conversions: "10k" -> 10000, "1M" -> 1000000.
    If strictly not found, return "followers": 0.
  `;

  try {
    const response = await ai.models.generateContent({
      model: MODEL_NAME,
      contents: prompt,
      config: {
        tools: [{ googleSearch: {} }],
      }
    });

    const text = response.text;
    if (!text) return null;
    
    const cleanText = cleanJson(text);
    const data = JSON.parse(cleanText);
    
    // Validate output - ensure it's not a hallucination of 0 if we really failed
    if (typeof data.followers !== 'number') return null;
    
    return data as ProfileStats;
  } catch (error) {
    console.error("Profile stats fetch failed", error);
    return null;
  }
};

export const chatWithGrowthBot = async (
  message: string,
  history: ChatMessage[],
  language: Language
): Promise<{ text: string, sources?: { title: string, uri: string }[] }> => {
  const langName = getLanguageName(language);
  
  const recentHistory = history.slice(-5).map(msg => 
    `${msg.role === 'user' ? 'User' : 'Assistant'}: ${msg.text}`
  ).join('\n');

  const prompt = `
    System Instruction: You are an elite Social Media Growth & SEO Bot.
    Your goal is to help the user grow their social media accounts and improve SEO.
    You MUST use Google Search to find the very latest algorithm updates, trending sounds, or news if the user asks about current trends.
    
    Tone: Professional, Encouraging, Data-Driven.
    Language: Reply in ${langName}.
    
    Conversation History:
    ${recentHistory}
    
    User Query: ${message}
  `;

  try {
    const response = await ai.models.generateContent({
      model: MODEL_NAME,
      contents: prompt,
      config: {
        tools: [{ googleSearch: {} }]
      }
    });

    const candidate = response.candidates?.[0];
    const text = candidate?.content?.parts?.map(p => p.text).join('') || "I couldn't process that request.";
    
    const sources = candidate?.groundingMetadata?.groundingChunks
      ?.map((chunk: any) => chunk.web)
      .filter((web: any) => web && web.uri && web.title)
      .map((web: any) => ({ title: web.title, uri: web.uri })) || [];

    const uniqueSources = Array.from(new Set(sources.map((s: any) => s.uri)))
      .map(uri => sources.find((s: any) => s.uri === uri));

    return { text, sources: uniqueSources };
  } catch (error) {
    console.error("Chatbot error:", error);
    return { text: "I'm having trouble connecting to the server. Please try again later." };
  }
};

export const generateVeoVideo = async (
  prompt: string,
  aspectRatio: '16:9' | '9:16'
): Promise<VideoGenerationResult | null> => {
  try {
    const veoAi = new GoogleGenAI({ apiKey: process.env.API_KEY });

    let operation = await veoAi.models.generateVideos({
      model: 'veo-3.1-fast-generate-preview',
      prompt: prompt,
      config: {
        numberOfVideos: 1,
        resolution: '720p',
        aspectRatio: aspectRatio
      }
    });

    while (!operation.done) {
      await new Promise(resolve => setTimeout(resolve, 5000));
      operation = await veoAi.operations.getVideosOperation({operation: operation});
    }

    const videoUri = operation.response?.generatedVideos?.[0]?.video?.uri;
    if (!videoUri) throw new Error("No video URI returned");

    // Append API key to the URI for download access
    const authenticatedUrl = `${videoUri}&key=${process.env.API_KEY}`;
    
    return {
      videoUrl: authenticatedUrl,
      prompt: prompt
    };

  } catch (error) {
    console.error("Veo video generation failed", error);
    throw error;
  }
};

export const generateImage = async (
  prompt: string,
  aspectRatio: '1:1' | '16:9' | '9:16' | '4:3' | '3:4'
): Promise<ImageGenerationResult | null> => {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: {
        parts: [
          { text: prompt }
        ]
      },
      config: {
        imageConfig: {
          aspectRatio: aspectRatio,
          imageSize: "1K"
        }
      }
    });

    for (const part of response.candidates?.[0]?.content?.parts || []) {
      if (part.inlineData) {
        return {
          imageUrl: `data:image/png;base64,${part.inlineData.data}`,
          prompt
        };
      }
    }
    return null;
  } catch (error) {
    console.error("Image generation failed", error);
    throw error;
  }
};
