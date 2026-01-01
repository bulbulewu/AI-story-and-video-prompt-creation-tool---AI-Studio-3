import React from 'react';
import { StoryPackage } from '../types';
import { CopyToClipboard } from './CopyToClipboard';
import { Image, Video, MonitorPlay } from 'lucide-react';

interface VisualsViewProps {
  data: StoryPackage;
}

const getStageColor = (stage: string = '') => {
  const s = stage.toUpperCase();
  if (s.includes('EMOTION')) return 'bg-pink-500/20 text-pink-300 border-pink-500/30';
  if (s.includes('SUSPENSE')) return 'bg-purple-500/20 text-purple-300 border-purple-500/30';
  if (s.includes('TRAUMA')) return 'bg-zinc-500/20 text-zinc-300 border-zinc-500/30';
  if (s.includes('RESCUE')) return 'bg-orange-500/20 text-orange-300 border-orange-500/30';
  if (s.includes('HOPE')) return 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30';
  if (s.includes('KARMA')) return 'bg-blue-500/20 text-blue-300 border-blue-500/30';
  return 'bg-surfaceHighlight text-textMuted';
};

export const VisualsView: React.FC<VisualsViewProps> = ({ data }) => {
  // Aggregate all video prompts for bulk copy
  const allVideoPrompts = data.scenes.map(s => s.videoPrompt).join('\n\n');
  const allImagePrompts = data.scenes.map(s => s.imagePrompt).join('\n\n');

  return (
    <div className="space-y-8">
      
      {/* Bulk Actions */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="bg-surface border border-surfaceHighlight p-4 rounded-xl flex justify-between items-center">
          <span className="text-sm font-medium text-textMuted">All Image Prompts</span>
          <CopyToClipboard text={allImagePrompts} label="Copy All Images" />
        </div>
        <div className="bg-surface border border-surfaceHighlight p-4 rounded-xl flex justify-between items-center">
           <span className="text-sm font-medium text-textMuted">All Video Prompts</span>
           <CopyToClipboard text={allVideoPrompts} label="Copy All Video" />
        </div>
      </div>

      {/* Scene Breakdown */}
      <div className="space-y-6">
        {data.scenes.map((scene, idx) => (
          <div key={idx} className="bg-surface border border-surfaceHighlight rounded-xl overflow-hidden">
            <div className="bg-surfaceHighlight/50 px-6 py-3 flex justify-between items-center border-b border-surfaceHighlight flex-wrap gap-2">
              <div className="flex items-center gap-3">
                 <h4 className="font-bold text-white">Scene {scene.sceneNumber}</h4>
                 <span className={`text-xs font-bold px-2 py-0.5 rounded border ${getStageColor(scene.storyStage)}`}>
                    {scene.storyStage || 'SCENE'}
                 </span>
              </div>
              <span className="text-sm text-textMuted font-mono">({scene.estimatedDuration})</span>
            </div>
            
            <div className="p-6 grid gap-6 md:grid-cols-2">
              {/* Context */}
              <div className="col-span-1 md:col-span-2 bg-black/20 p-4 rounded-lg mb-2 border-l-2 border-surfaceHighlight">
                 <p className="text-xs text-textMuted mb-1 font-semibold uppercase tracking-wider">Voice Over & Context</p>
                 <p className="text-white italic font-serif text-lg leading-relaxed">"{scene.voiceOverScript}"</p>
                 <p className="text-sm text-textMuted mt-2">{scene.visualDescription}</p>
              </div>

              {/* Image Prompt */}
              <div className="space-y-2">
                <div className="flex justify-between items-center">
                  <div className="flex items-center space-x-2 text-indigo-400">
                    <Image className="w-4 h-4" />
                    <span className="text-sm font-bold">Image Prompt</span>
                  </div>
                  <CopyToClipboard text={scene.imagePrompt} />
                </div>
                <div className="bg-black/40 p-3 rounded-lg border border-white/5 h-full hover:border-indigo-500/20 transition-colors">
                  <p className="text-sm text-textMain leading-relaxed">{scene.imagePrompt}</p>
                </div>
              </div>

              {/* Video Prompt */}
              <div className="space-y-2">
                <div className="flex justify-between items-center">
                  <div className="flex items-center space-x-2 text-emerald-400">
                    <Video className="w-4 h-4" />
                    <span className="text-sm font-bold">Video Prompt</span>
                  </div>
                  <CopyToClipboard text={scene.videoPrompt} />
                </div>
                 <div className="bg-black/40 p-3 rounded-lg border border-white/5 h-full hover:border-emerald-500/20 transition-colors">
                  <p className="text-sm text-textMain leading-relaxed">{scene.videoPrompt}</p>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};