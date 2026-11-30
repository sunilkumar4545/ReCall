import React, { useState } from 'react';
import { ArrowRight, Terminal } from 'lucide-react';

interface KovalFooterProps {
  onSearch?: (query: string) => void;
  onOpenCreatorModal: () => void;
  onOpenAiTutor?: () => void;
  onOpenBlog?: () => void;
}

export const KovalFooter: React.FC<KovalFooterProps> = ({
  onSearch,
  onOpenCreatorModal,
  onOpenAiTutor,
  onOpenBlog,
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
    <footer className="w-full select-none font-sans overflow-hidden bg-ground text-ink border-t-2 border-ink">
      <div className="pt-12 pb-16 px-6 sm:px-12 lg:px-16 max-w-7xl mx-auto space-y-12">
        {/* Top Row: Koval SEO Interactive Search Field */}
        <div className="max-w-3xl">
          <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
            <div className="flex items-center flex-1 bg-light border-2 border-ink p-1.5 shadow-brutalist focus-within:shadow-brutalist-hover transition-all">
              <span className="font-mono text-xs font-bold bg-ink text-ground px-2.5 py-1 select-none flex items-center gap-1">
                <Terminal className="w-3 h-3" />
                <span>recall://</span>
              </span>
              <input
                type="text"
                placeholder="search concepts, algorithms, interview notes..."
                value={inputVal}
                onChange={(e) => setInputVal(e.target.value)}
                className="bg-transparent font-mono text-xs text-ink placeholder:text-ink-quiet px-3 py-1 focus:outline-none w-full"
              />
            </div>

            <button
              type="submit"
              className="bg-ink text-ground hover:bg-neutral-800 border-2 border-ink px-6 py-2.5 font-mono text-xs font-bold transition-all flex items-center justify-center gap-2 cursor-pointer shadow-brutalist hover:shadow-brutalist-hover hover:-translate-y-0.5"
            >
              <span>Check my notes</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </form>

          <div className="mt-2.5 text-[11px] font-mono text-ink-quiet flex items-center gap-2">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
            <span>No account required. Zero telemetry tracking.</span>
          </div>
        </div>

        {/* Middle Row: Tech Navigation Pills, Creator Info & Copyright */}
        <div className="pt-8 border-t border-ink-hairline flex flex-col md:flex-row items-start md:items-center justify-between gap-6 text-[11px] font-mono">
          {/* Left Tech Navigation Pills */}
          <div className="flex flex-wrap items-center gap-2">
            <a href="#how-it-works" className="tech-pill">
              / privacy
            </a>
            <a href="#how-it-works" className="tech-pill">
              / terms
            </a>
            <button
              type="button"
              onClick={onOpenBlog}
              className="tech-pill hover:bg-ink hover:text-ground cursor-pointer"
            >
              / blog
            </button>
            <button
              type="button"
              onClick={onOpenAiTutor}
              className="tech-pill"
            >
              / bot
            </button>
            <a
              href="https://github.com/sunilkumar4545/ReCall"
              target="_blank"
              rel="noopener noreferrer"
              className="tech-pill"
            >
              / open-source
            </a>
          </div>

          {/* Center Creator Info Badge (Koval SEO style split pill) */}
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onOpenCreatorModal}
              className="tech-pill flex items-center gap-0 p-0 overflow-hidden cursor-pointer text-left hover:shadow-brutalist-sm transition-all"
              title="View Creator & Architect Profile"
            >
              <div className="w-5 h-5 border-r border-ink overflow-hidden bg-ground shrink-0">
                <img
                  src="/sunil-avatar.jpg"
                  alt="Sunil Kumar"
                  className="w-full h-full object-cover transition-all"
                />
              </div>
              <span className="bg-ink text-ground px-2 py-1 text-[10px] uppercase font-bold tracking-wider">
                creator
              </span>
              <span className="px-2.5 py-1 text-ink font-semibold">
                Sunil Kumar (@sunil4224)
              </span>
            </button>

            <a
              href="mailto:sunilkumar4545@users.noreply.github.com"
              className="tech-pill hidden lg:flex items-center gap-0 p-0 overflow-hidden"
            >
              <span className="bg-ink text-ground px-2 py-1 text-[10px] uppercase font-bold">
                mailto
              </span>
              <span className="px-2.5 py-1 text-ink">
                sunil@recall.internal
              </span>
            </a>
          </div>

          {/* Right Copyright */}
          <div className="text-ink-quiet">
            © 2026 ReCall Console
          </div>
        </div>

        {/* Bottom Massive Typography (Koval SEO Style) */}
        <div className="relative pt-6 border-t border-ink-hairline flex items-baseline justify-between overflow-hidden">
          <div className="text-4xl sm:text-7xl md:text-8xl lg:text-9xl font-black tracking-tight text-ink opacity-15 select-none uppercase font-mono leading-none">
            RECALL CONSOLE
          </div>

          {/* Right-edge telemetry indicator dots from Koval SEO */}
          <div className="hidden sm:flex flex-col items-center gap-1.5 opacity-30 select-none pb-4 shrink-0 pl-4 text-ink">
            <span className="w-1.5 h-1.5 bg-ink rounded-full" />
            <span className="w-1.5 h-3 bg-ink" />
            <span className="w-1.5 h-1.5 bg-ink rounded-full" />
          </div>
        </div>
      </div>
    </footer>
  );
};
