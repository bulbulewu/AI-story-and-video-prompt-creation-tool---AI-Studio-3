import React, { useState } from 'react';
import { StoryPackage } from '../types';
import { CopyToClipboard } from './CopyToClipboard';
import { Mic, ScrollText, Play, Download, Loader2 } from 'lucide-react';
import { generateAudio } from '../services/geminiService';

interface ScriptViewProps {
  data: StoryPackage;
}

export const ScriptView: React.FC<ScriptViewProps> = ({ data }) => {
  const [isGenerating, setIsGenerating] = useState(false);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);

  const handleGenerateVoice = async () => {
    setIsGenerating(true);
    try {
      // We assume the selected voice type is passed or we infer it. 
      // Since voiceType isn't on StoryPackage, we'll default or extract from notes if possible.
      // For now, we will pick a default based on the notes or just a standard one.
      // A robust app would pass the request config down. 
      // We'll use 'Female - Narrative' as default for the generator if not specified, 
      // but let's try to parse the VoiceOverNotes for "Male" or "Female".
      let voiceType = 'Female - Soft & Warm';
      if (data.voiceOverNotes.toLowerCase().includes('male')) voiceType = 'Male - Deep & Calm';
      
      const blob = await generateAudio(data.fullScript, voiceType);
      const url = URL.createObjectURL(blob);
      setAudioUrl(url);
    } catch (e) {
      alert("Failed to generate voice over. Please try again.");
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="space-y-6">
      
      {/* Audio Player Section */}
      <div className="bg-surface border border-surfaceHighlight rounded-xl p-6">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-4">
           <div className="flex items-center space-x-2">
             <Mic className="w-5 h-5 text-accent" />
             <h3 className="text-lg font-semibold text-white">AI Voice Over</h3>
           </div>
           
           {!audioUrl ? (
             <button
               onClick={handleGenerateVoice}
               disabled={isGenerating}
               className="flex items-center space-x-2 px-4 py-2 bg-primary hover:bg-primaryHover text-white rounded-lg text-sm font-medium transition-colors disabled:opacity-50"
             >
               {isGenerating ? <Loader2 className="w-4 h-4 animate-spin" /> : <Play className="w-4 h-4" />}
               <span>{isGenerating ? 'Generating Audio...' : 'Generate Voice Over'}</span>
             </button>
           ) : (
             <div className="flex items-center space-x-3">
               <audio controls src={audioUrl} className="h-10" />
               <a 
                 href={audioUrl} 
                 download={`${data.title.slice(0, 10)}_voice.wav`}
                 className="p-2 bg-surfaceHighlight hover:bg-zinc-700 rounded-full text-white transition-colors"
                 title="Download WAV"
               >
                 <Download className="w-5 h-5" />
               </a>
               <button 
                  onClick={() => { setAudioUrl(null); }}
                  className="text-xs text-textMuted hover:text-white underline"
               >
                 Regenerate
               </button>
             </div>
           )}
        </div>
        <p className="text-textMuted text-sm italic bg-black/30 p-4 rounded-lg border border-surfaceHighlight">
          Target Style: "{data.voiceOverNotes}"
        </p>
      </div>

      {/* Script Text */}
      <div className="bg-surface border border-surfaceHighlight rounded-xl p-6">
        <div className="flex justify-between items-center mb-4 border-b border-surfaceHighlight pb-4">
          <div className="flex items-center space-x-2">
            <ScrollText className="w-5 h-5 text-primary" />
            <h3 className="text-lg font-semibold text-white">Full Script</h3>
          </div>
          <CopyToClipboard text={data.fullScript} label="Copy Script" />
        </div>
        <div className="prose prose-invert max-w-none">
            <p className="whitespace-pre-wrap text-textMain leading-relaxed font-serif text-lg">
                {data.fullScript}
            </p>
        </div>
      </div>
    </div>
  );
};