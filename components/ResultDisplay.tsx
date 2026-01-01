import React, { useState } from 'react';
import { StoryPackage } from '../types';
import { TabButton } from './TabButton';
import { ScriptView } from './ScriptView';
import { VisualsView } from './VisualsView';
import { AudioView } from './AudioView';
import { SeoView } from './SeoView';
import { FileText, Image, Music, BarChart3, Download } from 'lucide-react';

interface ResultDisplayProps {
  data: StoryPackage;
}

enum Tab {
  SCRIPT = 'script',
  VISUALS = 'visuals',
  AUDIO = 'audio',
  SEO = 'seo'
}

export const ResultDisplay: React.FC<ResultDisplayProps> = ({ data }) => {
  const [activeTab, setActiveTab] = useState<Tab>(Tab.SCRIPT);

  const handleExport = () => {
    const jsonString = `data:text/json;chatset=utf-8,${encodeURIComponent(
      JSON.stringify(data, null, 2)
    )}`;
    const link = document.createElement("a");
    link.href = jsonString;
    link.download = `${data.title.replace(/\s+/g, '_').toLowerCase()}_assets.json`;
    link.click();
  };

  return (
    <div className="w-full max-w-5xl mx-auto mt-12 animate-fade-in-up">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
        <div>
           <h2 className="text-3xl font-serif text-white">{data.title}</h2>
           <p className="text-textMuted mt-1 text-sm max-w-2xl">{data.conceptSummary}</p>
        </div>
        <button
          onClick={handleExport}
          className="flex items-center space-x-2 px-4 py-2 bg-surfaceHighlight hover:bg-zinc-700 rounded-lg text-sm font-medium transition-colors border border-surfaceHighlight"
        >
          <Download className="w-4 h-4" />
          <span>Export JSON</span>
        </button>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2 mb-8 border-b border-surfaceHighlight pb-2">
        <TabButton 
          label="Script & Voice" 
          isActive={activeTab === Tab.SCRIPT} 
          onClick={() => setActiveTab(Tab.SCRIPT)}
          icon={<FileText className="w-4 h-4" />}
        />
        <TabButton 
          label="Visual Prompts" 
          isActive={activeTab === Tab.VISUALS} 
          onClick={() => setActiveTab(Tab.VISUALS)}
          icon={<Image className="w-4 h-4" />}
        />
        <TabButton 
          label="Audio & Music" 
          isActive={activeTab === Tab.AUDIO} 
          onClick={() => setActiveTab(Tab.AUDIO)}
          icon={<Music className="w-4 h-4" />}
        />
        <TabButton 
          label="SEO & Metadata" 
          isActive={activeTab === Tab.SEO} 
          onClick={() => setActiveTab(Tab.SEO)}
          icon={<BarChart3 className="w-4 h-4" />}
        />
      </div>

      {/* Tab Content */}
      <div className="min-h-[500px]">
        {activeTab === Tab.SCRIPT && <ScriptView data={data} />}
        {activeTab === Tab.VISUALS && <VisualsView data={data} />}
        {activeTab === Tab.AUDIO && <AudioView data={data} />}
        {activeTab === Tab.SEO && <SeoView data={data} />}
      </div>
    </div>
  );
};