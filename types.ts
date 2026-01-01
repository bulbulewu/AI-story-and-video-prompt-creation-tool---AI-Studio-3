export enum VideoFormat {
  SHORT = 'Short (≤60s)',
  LONG = 'Long (3-12m)',
}

export interface Scene {
  sceneNumber: number;
  storyStage: string; // E-S-T-R-H-K stage
  visualDescription: string;
  imagePrompt: string;
  videoPrompt: string;
  voiceOverScript: string;
  estimatedDuration: string;
}

export interface StoryPackage {
  title: string;
  conceptSummary: string;
  targetAudience: string;
  videoFormat: string;
  
  // Scripts
  fullScript: string;
  
  // Visuals
  scenes: Scene[];
  
  // Audio
  musicPrompts: {
    mood: string;
    description: string;
    generatorPrompt: string; // Optimized for Suno/Udio
  }[];
  voiceOverNotes: string;
  
  // SEO & Metadata
  youtubeTitleOptions: string[];
  videoDescription: string;
  hashtags: string[];
  callToAction: string;
}

export type StoryFocus = 'Animal' | 'Human';
export type EmotionIntensity = 'High' | 'Medium' | 'Low';

export interface GenerationRequest {
  topic: string;
  format: VideoFormat;
  additionalContext?: string;
  language: string;
  storyFocus: StoryFocus;
  emotionIntensity: EmotionIntensity;
  voiceType: string;
  targetDuration: string;
}