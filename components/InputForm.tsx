import React, { useState } from 'react';
import { VideoFormat, GenerationRequest, StoryFocus, EmotionIntensity } from '../types';
import { Wand2, Film, Clock, Globe, User, Heart, Mic } from 'lucide-react';

interface InputFormProps {
  onGenerate: (data: GenerationRequest) => void;
  isLoading: boolean;
}

const LANGUAGES = ['English', 'Spanish', 'French', 'German', 'Portuguese', 'Italian', 'Hindi', 'Japanese'];
const VOICE_TYPES = ['Male - Deep & Calm', 'Male - Narrative', 'Female - Soft & Warm', 'Female - Narrative'];

export const InputForm: React.FC<InputFormProps> = ({ onGenerate, isLoading }) => {
  const [topic, setTopic] = useState('');
  const [format, setFormat] = useState<VideoFormat>(VideoFormat.SHORT);
  const [context, setContext] = useState('');
  
  // New Mandatory Fields
  const [language, setLanguage] = useState('English');
  const [storyFocus, setStoryFocus] = useState<StoryFocus>('Animal');
  const [emotionIntensity, setEmotionIntensity] = useState<EmotionIntensity>('High');
  const [voiceType, setVoiceType] = useState(VOICE_TYPES[2]); // Default Female Soft
  const [targetDuration, setTargetDuration] = useState('55 seconds');

  const handleFormatChange = (newFormat: VideoFormat) => {
    setFormat(newFormat);
    if (newFormat === VideoFormat.SHORT) {
      setTargetDuration('58 seconds');
    } else {
      setTargetDuration('5 minutes');
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!topic.trim()) return;
    onGenerate({ 
      topic, 
      format, 
      additionalContext: context,
      language,
      storyFocus,
      emotionIntensity,
      voiceType,
      targetDuration
    });
  };

  return (
    <div className="w-full max-w-3xl mx-auto bg-surface border border-surfaceHighlight rounded-2xl p-6 md:p-8 shadow-xl">
      <div className="mb-8 text-center">
        <h2 className="text-2xl font-serif font-light text-white mb-2">Craft Your Narrative</h2>
        <p className="text-textMuted text-sm">Configure the emotional engine for your story.</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-8">
        
        {/* Core Concept */}
        <div className="space-y-2">
          <label htmlFor="topic" className="block text-sm font-medium text-textMain">
            Story Concept / Topic
          </label>
          <textarea
            id="topic"
            rows={2}
            className="w-full bg-black/40 border border-surfaceHighlight rounded-lg p-4 text-white placeholder-zinc-600 focus:ring-2 focus:ring-primary focus:border-transparent outline-none transition-all resize-none"
            placeholder="e.g., A stray dog finds a home in an unexpected place..."
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
            disabled={isLoading}
          />
        </div>

        {/* Configuration Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          
          {/* Format & Duration */}
          <div className="space-y-4">
             <label className="block text-sm font-medium text-textMuted flex items-center gap-2">
               <Film className="w-4 h-4" /> Video Format
             </label>
             <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => handleFormatChange(VideoFormat.SHORT)}
                  className={`p-3 rounded-lg border text-sm font-medium transition-all ${
                    format === VideoFormat.SHORT
                      ? 'bg-primary/10 border-primary text-white'
                      : 'bg-black/20 border-surfaceHighlight text-textMuted hover:bg-surfaceHighlight'
                  }`}
                >
                  Shorts (≤60s)
                </button>
                <button
                  type="button"
                  onClick={() => handleFormatChange(VideoFormat.LONG)}
                  className={`p-3 rounded-lg border text-sm font-medium transition-all ${
                    format === VideoFormat.LONG
                      ? 'bg-primary/10 border-primary text-white'
                      : 'bg-black/20 border-surfaceHighlight text-textMuted hover:bg-surfaceHighlight'
                  }`}
                >
                  Long Form
                </button>
             </div>
             <input
                type="text"
                value={targetDuration}
                onChange={(e) => setTargetDuration(e.target.value)}
                className="w-full bg-black/20 border border-surfaceHighlight rounded-lg p-2 text-sm text-white focus:border-primary outline-none"
                placeholder="Target Duration (e.g. 8 mins)"
             />
          </div>

          {/* Language & Voice */}
          <div className="space-y-4">
             <label className="block text-sm font-medium text-textMuted flex items-center gap-2">
               <Globe className="w-4 h-4" /> Language & Voice
             </label>
             <div className="grid grid-cols-2 gap-3">
                <select
                  value={language}
                  onChange={(e) => setLanguage(e.target.value)}
                  className="bg-black/20 border border-surfaceHighlight rounded-lg p-2.5 text-sm text-white focus:border-primary outline-none"
                >
                  {LANGUAGES.map(l => <option key={l} value={l}>{l}</option>)}
                </select>
                <select
                  value={voiceType}
                  onChange={(e) => setVoiceType(e.target.value)}
                  className="bg-black/20 border border-surfaceHighlight rounded-lg p-2.5 text-sm text-white focus:border-primary outline-none"
                >
                  {VOICE_TYPES.map(v => <option key={v} value={v}>{v}</option>)}
                </select>
             </div>
          </div>

          {/* Story Focus */}
          <div className="space-y-4">
             <label className="block text-sm font-medium text-textMuted flex items-center gap-2">
               <User className="w-4 h-4" /> Character Focus
             </label>
             <div className="flex bg-black/20 p-1 rounded-lg border border-surfaceHighlight">
               {['Animal', 'Human'].map((f) => (
                 <button
                    key={f}
                    type="button"
                    onClick={() => setStoryFocus(f as StoryFocus)}
                    className={`flex-1 py-2 text-sm font-medium rounded-md transition-all ${
                      storyFocus === f ? 'bg-surfaceHighlight text-white shadow-sm' : 'text-textMuted hover:text-white'
                    }`}
                 >
                   {f}
                 </button>
               ))}
             </div>
          </div>

          {/* Emotion Intensity */}
          <div className="space-y-4">
             <label className="block text-sm font-medium text-textMuted flex items-center gap-2">
               <Heart className="w-4 h-4" /> Emotion Intensity
             </label>
             <div className="flex bg-black/20 p-1 rounded-lg border border-surfaceHighlight">
               {['Low', 'Medium', 'High'].map((i) => (
                 <button
                    key={i}
                    type="button"
                    onClick={() => setEmotionIntensity(i as EmotionIntensity)}
                    className={`flex-1 py-2 text-sm font-medium rounded-md transition-all ${
                      emotionIntensity === i ? 'bg-surfaceHighlight text-white shadow-sm' : 'text-textMuted hover:text-white'
                    }`}
                 >
                   {i}
                 </button>
               ))}
             </div>
          </div>

        </div>

        {/* Extra Context */}
        <div className="space-y-2 pt-2">
           <label htmlFor="context" className="block text-xs font-medium text-textMuted uppercase tracking-wider">
            Additional Context (Optional)
          </label>
           <input
            id="context"
            type="text"
            className="w-full bg-black/40 border border-surfaceHighlight rounded-lg p-3 text-white placeholder-zinc-600 focus:ring-2 focus:ring-primary focus:border-transparent outline-none transition-all text-sm"
            placeholder="Specific themes, settings, or ending requirements..."
            value={context}
            onChange={(e) => setContext(e.target.value)}
            disabled={isLoading}
          />
        </div>

        {/* Action Button */}
        <button
          type="submit"
          disabled={isLoading || !topic.trim()}
          className={`w-full py-4 rounded-xl font-bold text-white flex items-center justify-center space-x-2 transition-all transform active:scale-[0.99] ${
            isLoading || !topic.trim()
              ? 'bg-surfaceHighlight cursor-not-allowed text-textMuted'
              : 'bg-gradient-to-r from-primary to-purple-600 hover:from-primaryHover hover:to-purple-700 shadow-lg shadow-indigo-900/20'
          }`}
        >
          {isLoading ? (
            <>
              <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              <span>Weaving Story...</span>
            </>
          ) : (
            <>
              <Wand2 className="w-5 h-5" />
              <span>Generate Assets</span>
            </>
          )}
        </button>
      </form>
    </div>
  );
};