import React, { useState } from 'react';
import { HalftoneTransition } from './HalftoneTransition';
import { ArrowRight, Terminal } from 'lucide-react';

interface KovalFooterProps {
  onSearch?: (query: string) => void;
  onOpenCreatorModal: () => void;
  onOpenAiTutor?: () => void;
}

export const KovalFooter: React.FC<KovalFooterProps> = ({
  onSearch,
  onOpenCreatorModal,
  onOpenAiTutor,
}) => {
  const [inputVal, setInputVal] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputVal.trim()) return;
    if (onSearch) onSearch(inputVal.trim());
    const target = document.getElementById('knowledge-base');
    if (target) {
      target.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <footer className="w-full select-none font-sans overflow-hidden">
      {/* 1. Iconic Halftone Transition (from ground into ink) */}
      <HalftoneTransition />

      {/* 2. Solid Koval SEO Dark Footer Body */}
      <div className="bg-ink text-ground pt-10 pb-16 px-6 sm:px-12 lg:px-16 border-t border-ink">
        <div className="max-w-7xl mx-auto space-y-12">
          {/* Top Row: Quick Input Bar */}
          <div className="max-w-3xl">
            <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
              <div className="flex items-center flex-1 bg-ink border border-neutral-700 p-1 focus-within:border-ground transition-colors">
                <span className="font-mono text-xs font-bold bg-ground text-ink px-2.5 py-1.5 select-none flex items-center gap-1">
                  <Terminal className="w-3 h-3" />
                  <span>recall://</span>
                </span>
                <input
                  type="text"
                  placeholder="search concepts, algorithms, interview notes..."
                  value={inputVal}
                  onChange={(e) => setInputVal(e.target.value)}
                  className="bg-transparent font-mono text-xs text-ground placeholder:text-neutral-500 px-3 py-1.5 focus:outline-none w-full"
                />
              </div>

              <button
                type="submit"
                className="bg-ground text-ink hover:bg-neutral-200 border border-ground px-6 py-2.5 font-mono text-xs font-bold transition-all flex items-center justify-center gap-2 cursor-pointer shadow-brutalist-sm"
              >
                <span>Check my notes</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </form>

            <div className="mt-2 text-[11px] font-mono text-neutral-400">
              No account required. Zero telemetry tracking.
            </div>
          </div>

          {/* Middle Row: Tech Pills, Creator Info & Copyright */}
          <div className="pt-6 border-t border-neutral-800 flex flex-col md:flex-row items-start md:items-center justify-between gap-6 text-[11px] font-mono">
            {/* Left Tech Pills */}
            <div className="flex flex-wrap items-center gap-2">
              <a
                href="#how-it-works"
                className="border border-neutral-700 hover:border-ground px-2.5 py-1 text-neutral-300 hover:text-ground transition-colors"
              >
                / privacy
              </a>
              <a
                href="#how-it-works"
                className="border border-neutral-700 hover:border-ground px-2.5 py-1 text-neutral-300 hover:text-ground transition-colors"
              >
                / terms
              </a>
              <button
                type="button"
                onClick={onOpenAiTutor}
                className="border border-neutral-700 hover:border-ground px-2.5 py-1 text-neutral-300 hover:text-ground transition-colors"
              >
                / bot
              </button>
              <a
                href="https://github.com/sunilkumar4545/ReCall"
                target="_blank"
                rel="noopener noreferrer"
                className="border border-neutral-700 hover:border-ground px-2.5 py-1 text-neutral-300 hover:text-ground transition-colors"
              >
                / open-source
              </a>
            </div>

            {/* Center Creator Info Badge (Koval SEO style split badge) */}
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={onOpenCreatorModal}
                className="flex items-center border border-neutral-700 hover:border-ground transition-colors group cursor-pointer text-left"
                title="View Creator & Architect Profile"
              >
                <div className="w-5 h-5 border-r border-neutral-700 overflow-hidden bg-ground shrink-0">
                  <img
                    src="/sunil-avatar.jpg"
                    alt="Sunil Kumar"
                    className="w-full h-full object-cover grayscale group-hover:grayscale-0 transition-all"
                  />
                </div>
                <span className="bg-neutral-800 text-neutral-300 px-2 py-1 text-[10px] uppercase font-bold tracking-wider">
                  creator
                </span>
                <span className="px-2.5 py-1 text-ground group-hover:underline">
                  Sunil Kumar (@sunil4224)
                </span>
              </button>

              <a
                href="mailto:sunilkumar4545@users.noreply.github.com"
                className="hidden lg:flex items-center border border-neutral-700 hover:border-ground transition-colors text-neutral-300 hover:text-ground"
              >
                <span className="bg-neutral-800 text-neutral-400 px-2 py-1 text-[10px] uppercase font-bold">
                  mailto
                </span>
                <span className="px-2.5 py-1 text-neutral-300">
                  sunil@recall.internal
                </span>
              </a>
            </div>

            {/* Right Copyright */}
            <div className="text-neutral-500">
              © 2026 ReCall Console
            </div>
          </div>

          {/* Bottom Massive Typography (Koval SEO Console Style) */}
          <div className="relative pt-6 border-t border-neutral-800/60 flex items-baseline justify-between overflow-hidden">
            <h1 className="text-4xl sm:text-7xl md:text-8xl lg:text-9xl font-black tracking-tight text-neutral-800 select-none uppercase font-mono leading-none">
              ReCall Console
            </h1>

            {/* Right-edge indicator dots from Koval SEO */}
            <div className="hidden sm:flex flex-col items-center gap-1.5 opacity-30 select-none pb-2">
              <span className="w-1.5 h-1.5 bg-ground rounded-full" />
              <span className="w-1.5 h-3 bg-ground" />
              <span className="w-1.5 h-1.5 bg-ground rounded-full" />
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
};
