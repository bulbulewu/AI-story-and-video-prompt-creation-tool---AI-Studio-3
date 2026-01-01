import React, { useState } from 'react';
import { InputForm } from './components/InputForm';
import { ResultDisplay } from './components/ResultDisplay';
import { generateStoryAssets } from './services/geminiService';
import { StoryPackage, GenerationRequest } from './types';
import { Clapperboard } from 'lucide-react';

const App: React.FC = () => {
  const [loading, setLoading] = useState(false);
  const [storyData, setStoryData] = useState<StoryPackage | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleGenerate = async (request: GenerationRequest) => {
    setLoading(true);
    setError(null);
    setStoryData(null);
    try {
      const data = await generateStoryAssets(request);
      setStoryData(data);
    } catch (err: any) {
      setError(err.message || "Something went wrong creating your story.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background text-textMain selection:bg-primary/30 selection:text-white pb-20">
      
      {/* Header */}
      <header className="border-b border-surfaceHighlight/50 bg-background/50 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="bg-primary/20 p-2 rounded-lg">
               <Clapperboard className="w-6 h-6 text-primary" />
            </div>
            <h1 className="text-xl font-bold tracking-tight text-white">CineWeave</h1>
          </div>
          <div className="text-xs text-textMuted hidden sm:block">
            Powered by Gemini 2.0 Flash
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12">
        {/* Intro */}
        {!storyData && !loading && (
          <div className="text-center mb-16 animate-fade-in">
             <h2 className="text-4xl md:text-6xl font-serif font-medium text-white mb-6">
              Storytelling <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-purple-500">Reimagined</span>
            </h2>
            <p className="text-lg md:text-xl text-textMuted max-w-2xl mx-auto">
              Generate complete cinematic asset packages for your faceless YouTube channel. 
              From script to screen prompts, in seconds.
            </p>
          </div>
        )}

        {/* Input */}
        {!storyData && (
          <div className="flex justify-center">
            <InputForm onGenerate={handleGenerate} isLoading={loading} />
          </div>
        )}

        {/* Error State */}
        {error && (
          <div className="max-w-2xl mx-auto mt-8 p-4 bg-red-900/20 border border-red-900/50 rounded-lg text-red-200 text-center">
            <p className="font-semibold">Error</p>
            <p className="text-sm opacity-80">{error}</p>
            <button 
              onClick={() => setError(null)}
              className="mt-3 text-sm underline hover:text-white"
            >
              Try Again
            </button>
          </div>
        )}

        {/* Results */}
        {storyData && !loading && (
          <div>
             <button
                onClick={() => setStoryData(null)}
                className="mb-6 flex items-center space-x-2 text-textMuted hover:text-white transition-colors"
             >
               <span>← Create New Story</span>
             </button>
             <ResultDisplay data={storyData} />
          </div>
        )}

        {/* Loading Overlay */}
      </main>
      
      {/* Background Ambience */}
      <div className="fixed inset-0 pointer-events-none z-[-1]">
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-primary/5 rounded-full blur-[128px]" />
        <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-purple-600/5 rounded-full blur-[128px]" />
      </div>

    </div>
  );
};

export default App;