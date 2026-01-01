import React, { useState } from 'react';
import { StoryPackage } from '../types';
import { CopyToClipboard } from './CopyToClipboard';
import { Music, Play, Download, Loader2 } from 'lucide-react';
import { generateAudio } from '../services/geminiService';

interface AudioViewProps {
  data: StoryPackage;
}

interface AudioItemProps {
  track: StoryPackage['musicPrompts'][0];
  index: number;
}

const AudioItem: React.FC<AudioItemProps> = ({ track, index }) => {
  const [isGenerating, setIsGenerating] = useState(false);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);

  const handleGeneratePreview = async () => {
    setIsGenerating(true);
    try {
      // NOTE: Since Gemini does not have a music generation model in the standard SDK,
      // we use the TTS model to "read" the mood and description as a placeholder preview.
      // In a production app with Suno/Udio API access, this would call their endpoint.
      const previewText = `Music Preview. Mood: ${track.mood}. Description: ${track.description}`;
      const blob = await generateAudio(previewText, 'Male - Deep & Calm');
      const url = URL.createObjectURL(blob);
      setAudioUrl(url);
    } catch (e) {
      alert("Could not generate preview.");
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="bg-surface border border-surfaceHighlight rounded-xl p-6 flex flex-col justify-between">
      <div>
        <div className="flex items-center space-x-2 mb-3 text-pink-400">
          <Music className="w-5 h-5" />
          <h4 className="font-bold">Music Track {index + 1}</h4>
        </div>
        <div className="mb-4">
            <span className="inline-block px-2 py-1 text-xs rounded bg-pink-500/10 text-pink-400 mb-2 border border-pink-500/20">
              Mood: {track.mood}
            </span>
            <p className="text-textMuted text-sm">{track.description}</p>
        </div>
      </div>
      
      <div className="mt-4 pt-4 border-t border-surfaceHighlight space-y-4">
        {/* Audio Controls */}
        <div className="flex items-center justify-between">
            {!audioUrl ? (
             <button
               onClick={handleGeneratePreview}
               disabled={isGenerating}
               className="flex items-center space-x-2 px-3 py-1.5 bg-surfaceHighlight hover:bg-zinc-700 text-white rounded text-xs font-medium transition-colors border border-zinc-600"
             >
               {isGenerating ? <Loader2 className="w-3 h-3 animate-spin" /> : <Play className="w-3 h-3" />}
               <span>Generate Preview</span>
             </button>
           ) : (
             <div className="flex items-center space-x-2">
               <audio controls src={audioUrl} className="h-8 w-32 md:w-48" />
               <a 
                 href={audioUrl} 
                 download={`music_preview_${index + 1}.wav`}
                 className="p-1.5 bg-surfaceHighlight hover:bg-zinc-700 rounded-full text-white transition-colors"
                 title="Download Preview"
               >
                 <Download className="w-4 h-4" />
               </a>
             </div>
           )}
        </div>

        {/* Prompt */}
        <div>
          <div className="flex justify-between items-center mb-2">
            <span className="text-xs font-semibold text-textMain uppercase">Generator Prompt (Suno/Udio)</span>
            <CopyToClipboard text={track.generatorPrompt} />
          </div>
          <p className="text-sm text-white font-mono bg-black/40 p-3 rounded-lg border border-white/5">
            {track.generatorPrompt}
          </p>
        </div>
      </div>
    </div>
  );
};

export const AudioView: React.FC<AudioViewProps> = ({ data }) => {
  return (
    <div className="space-y-6">
      <h3 className="text-xl font-serif text-white mb-4">Soundscape & Atmosphere</h3>
      
      <div className="grid gap-6 md:grid-cols-2">
        {data.musicPrompts.map((track, idx) => (
          <AudioItem key={idx} track={track} index={idx} />
        ))}
      </div>
    </div>
  );
};