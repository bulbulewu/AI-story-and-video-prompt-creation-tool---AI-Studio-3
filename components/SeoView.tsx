import React from 'react';
import { StoryPackage } from '../types';
import { CopyToClipboard } from './CopyToClipboard';
import { Hash, Search, FileText, HeartHandshake } from 'lucide-react';

interface SeoViewProps {
  data: StoryPackage;
}

export const SeoView: React.FC<SeoViewProps> = ({ data }) => {
  return (
    <div className="space-y-6">
      
      {/* Titles */}
      <div className="bg-surface border border-surfaceHighlight rounded-xl p-6">
        <div className="flex items-center space-x-2 mb-4 text-blue-400">
           <Search className="w-5 h-5" />
           <h3 className="text-lg font-bold text-white">Optimized Titles</h3>
        </div>
        <div className="space-y-3">
          {data.youtubeTitleOptions.map((title, idx) => (
            <div key={idx} className="flex items-center justify-between bg-black/40 p-3 rounded-lg border border-white/5 hover:border-blue-500/30 transition-colors">
              <span className="text-textMain font-medium">{title}</span>
              <CopyToClipboard text={title} />
            </div>
          ))}
        </div>
      </div>

      {/* Description */}
      <div className="bg-surface border border-surfaceHighlight rounded-xl p-6">
        <div className="flex justify-between items-center mb-4">
           <div className="flex items-center space-x-2 text-yellow-400">
             <FileText className="w-5 h-5" />
             <h3 className="text-lg font-bold text-white">Video Description</h3>
           </div>
           <CopyToClipboard text={data.videoDescription} label="Copy Description" />
        </div>
        <div className="bg-black/40 p-4 rounded-lg border border-white/5 h-64 overflow-y-auto">
          <p className="whitespace-pre-wrap text-sm text-textMuted">{data.videoDescription}</p>
        </div>
      </div>

      {/* Hashtags & CTA */}
      <div className="grid md:grid-cols-2 gap-6">
        <div className="bg-surface border border-surfaceHighlight rounded-xl p-6">
          <div className="flex items-center space-x-2 mb-4 text-purple-400">
            <Hash className="w-5 h-5" />
            <h3 className="text-lg font-bold text-white">Tags / Hashtags</h3>
          </div>
          <div className="flex flex-wrap gap-2 mb-3">
            {data.hashtags.map((tag, idx) => (
              <span key={idx} className="text-xs bg-purple-500/10 text-purple-300 px-2 py-1 rounded border border-purple-500/20">
                {tag}
              </span>
            ))}
          </div>
           <div className="flex justify-end">
              <CopyToClipboard text={data.hashtags.join(' ')} label="Copy All Tags" />
           </div>
        </div>

        <div className="bg-surface border border-surfaceHighlight rounded-xl p-6">
          <div className="flex items-center space-x-2 mb-4 text-red-400">
             <HeartHandshake className="w-5 h-5" />
             <h3 className="text-lg font-bold text-white">Emotional CTA</h3>
          </div>
          <p className="text-white text-lg font-serif italic mb-3">
            "{data.callToAction}"
          </p>
          <div className="flex justify-end">
             <CopyToClipboard text={data.callToAction} />
          </div>
        </div>
      </div>

    </div>
  );
};