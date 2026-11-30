import React, { useState, useEffect, useRef } from 'react';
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
  const [mousePos, setMousePos] = useState({ x: -1000, y: -1000 });
  const [patternOffset, setPatternOffset] = useState({ x: 0, y: 0 });
  const [isDark, setIsDark] = useState<boolean>(() => {
    return document.documentElement.classList.contains('dark');
  });

  const footerRef = useRef<HTMLElement>(null);

  // Monitor dark mode changes dynamically
  useEffect(() => {
    const observer = new MutationObserver(() => {
      setIsDark(document.documentElement.classList.contains('dark'));
    });
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
    return () => observer.disconnect();
  }, []);

  // Continuous animation loop for giant typography dot-matrix raster crawl
  useEffect(() => {
    let animId: number;
    let startTime = performance.now();

    const animate = (now: number) => {
      const elapsed = (now - startTime) * 0.0015;
      // Shift pattern coordinates smoothly matching Koval SEO lattice crawl
      setPatternOffset({
        x: Math.round((Math.sin(elapsed * 1.5) * 8 + elapsed * 6) % 8),
        y: Math.round((Math.cos(elapsed * 1.2) * 8 + elapsed * 4) % 8),
      });
      animId = requestAnimationFrame(animate);
    };

    animId = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(animId);
  }, []);

  const handleMouseMove = (e: React.MouseEvent<HTMLElement>) => {
    if (!footerRef.current) return;
    const rect = footerRef.current.getBoundingClientRect();
    setMousePos({
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
    });
  };

  const handleMouseLeave = () => {
    setMousePos({ x: -1000, y: -1000 });
  };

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
    <footer
      ref={footerRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className="w-full select-none font-sans overflow-hidden relative"
    >
      {/* 1. Animated Koval SEO Halftone Wave Transition */}
      <HalftoneTransition isDark={isDark} />

      {/* 2. Deep Obsidian Brutalist Console Body (Koval SEO Style) */}
      <div className="bg-[#09090b] text-[#f4f4f5] pt-12 pb-20 px-6 sm:px-12 lg:px-16 border-t border-[#18181b] relative overflow-hidden">
        {/* Interactive Mouse Loupe Glow */}
        {mousePos.x > -500 && (
          <div
            style={{
              left: `${mousePos.x}px`,
              top: `${mousePos.y}px`,
              transform: 'translate(-50%, -50%)',
            }}
            className="pointer-events-none absolute w-96 h-96 rounded-full bg-white/[0.04] blur-3xl transition-opacity duration-300"
          />
        )}

        <div className="max-w-7xl mx-auto space-y-14 relative z-10">
          {/* Top Row: Koval SEO Interactive URL/Search Field */}
          <div className="max-w-3xl">
            <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
              <div className="flex items-center flex-1 bg-[#121215] border border-[#27272a] p-1.5 focus-within:border-white transition-colors">
                <span className="font-mono text-xs font-bold bg-white text-black px-2.5 py-1 select-none flex items-center gap-1">
                  <Terminal className="w-3 h-3 text-black" />
                  <span>recall://</span>
                </span>
                <input
                  type="text"
                  placeholder="search concepts, algorithms, interview notes..."
                  value={inputVal}
                  onChange={(e) => setInputVal(e.target.value)}
                  className="bg-transparent font-mono text-xs text-white placeholder:text-[#71717a] px-3 py-1 focus:outline-none w-full"
                />
              </div>

              <button
                type="submit"
                className="bg-white text-black hover:bg-[#e4e4e7] border border-white px-6 py-2.5 font-mono text-xs font-bold transition-all flex items-center justify-center gap-2 cursor-pointer shadow-brutalist-sm hover:shadow-brutalist hover:-translate-y-0.5"
              >
                <span>Check my notes</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </form>

            <div className="mt-2.5 text-[11px] font-mono text-[#a1a1aa] flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
              <span>No account required. Zero telemetry tracking.</span>
            </div>
          </div>

          {/* Middle Row: Tech Pills, Creator Info & Copyright */}
          <div className="pt-8 border-t border-[#27272a] flex flex-col md:flex-row items-start md:items-center justify-between gap-6 text-[11px] font-mono">
            {/* Left Tech Navigation Pills */}
            <div className="flex flex-wrap items-center gap-2">
              <a
                href="#how-it-works"
                className="border border-[#27272a] hover:border-white px-2.5 py-1 text-[#a1a1aa] hover:text-white transition-colors bg-[#121215]"
              >
                / privacy
              </a>
              <a
                href="#how-it-works"
                className="border border-[#27272a] hover:border-white px-2.5 py-1 text-[#a1a1aa] hover:text-white transition-colors bg-[#121215]"
              >
                / terms
              </a>
              <button
                type="button"
                onClick={onOpenAiTutor}
                className="border border-[#27272a] hover:border-white px-2.5 py-1 text-[#a1a1aa] hover:text-white transition-colors bg-[#121215]"
              >
                / bot
              </button>
              <a
                href="https://github.com/sunilkumar4545/ReCall"
                target="_blank"
                rel="noopener noreferrer"
                className="border border-[#27272a] hover:border-white px-2.5 py-1 text-[#a1a1aa] hover:text-white transition-colors bg-[#121215]"
              >
                / open-source
              </a>
            </div>

            {/* Center Creator Info Badge (Koval SEO style split badge) */}
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={onOpenCreatorModal}
                className="flex items-center border border-[#27272a] hover:border-white transition-colors group cursor-pointer text-left bg-[#121215]"
                title="View Creator & Architect Profile"
              >
                <div className="w-5 h-5 border-r border-[#27272a] overflow-hidden bg-black shrink-0">
                  <img
                    src="/sunil-avatar.jpg"
                    alt="Sunil Kumar"
                    className="w-full h-full object-cover grayscale group-hover:grayscale-0 transition-all"
                  />
                </div>
                <span className="bg-[#27272a] text-white px-2 py-1 text-[10px] uppercase font-bold tracking-wider">
                  creator
                </span>
                <span className="px-2.5 py-1 text-[#f4f4f5] group-hover:underline">
                  Sunil Kumar (@sunil4224)
                </span>
              </button>

              <a
                href="mailto:sunilkumar4545@users.noreply.github.com"
                className="hidden lg:flex items-center border border-[#27272a] hover:border-white transition-colors text-[#a1a1aa] hover:text-white bg-[#121215]"
              >
                <span className="bg-[#27272a] text-[#a1a1aa] px-2 py-1 text-[10px] uppercase font-bold">
                  mailto
                </span>
                <span className="px-2.5 py-1 text-[#a1a1aa]">
                  sunil@recall.internal
                </span>
              </a>
            </div>

            {/* Right Copyright */}
            <div className="text-[#71717a]">
              © 2026 ReCall Console
            </div>
          </div>

          {/* Bottom Massive Typography with Animated Halftone Dot Matrix Texture */}
          <div className="relative pt-8 border-t border-[#18181b] flex items-baseline justify-between overflow-hidden">
            {/* SVG Text with Animated Raster Fill */}
            <div className="w-full overflow-hidden">
              <svg
                className="w-full h-24 sm:h-36 md:h-48 block"
                viewBox="0 0 1200 160"
                preserveAspectRatio="xMinYMid meet"
                aria-hidden="true"
              >
                <defs>
                  {/* Coarse Dot-Matrix Pattern */}
                  <pattern
                    id="recall-vow-coarse"
                    width="6"
                    height="6"
                    patternUnits="userSpaceOnUse"
                    patternTransform={`translate(${patternOffset.x} ${patternOffset.y})`}
                  >
                    <rect width="2.5" height="2.5" fill="#FFFFFF" fillOpacity="0.22" shapeRendering="crispEdges" />
                  </pattern>

                  {/* Dense Highlight Pattern for Hover */}
                  <pattern
                    id="recall-vow-dense"
                    width="4"
                    height="4"
                    patternUnits="userSpaceOnUse"
                    patternTransform={`translate(${patternOffset.x} ${patternOffset.y})`}
                  >
                    <rect width="1.8" height="1.8" fill="#FFFFFF" fillOpacity="0.35" shapeRendering="crispEdges" />
                  </pattern>

                  <clipPath id="recall-text-clip">
                    <text
                      x="0"
                      y="130"
                      className="font-mono font-black uppercase tracking-tight"
                      style={{ fontSize: '128px', fontWeight: 900 }}
                    >
                      RECALL CONSOLE
                    </text>
                  </clipPath>
                </defs>

                {/* Base Halftone Text Fill */}
                <rect
                  width="100%"
                  height="100%"
                  fill="url(#recall-vow-coarse)"
                  clipPath="url(#recall-text-clip)"
                />

                {/* Interactive Highlight Layer */}
                <rect
                  width="100%"
                  height="100%"
                  fill="url(#recall-vow-dense)"
                  clipPath="url(#recall-text-clip)"
                  className="opacity-40 hover:opacity-100 transition-opacity duration-300"
                />
              </svg>
            </div>

            {/* Right-edge indicator dots from Koval SEO */}
            <div className="hidden sm:flex flex-col items-center gap-1.5 opacity-40 select-none pb-4 shrink-0 pl-4">
              <span className="w-1.5 h-1.5 bg-white rounded-full" />
              <span className="w-1.5 h-3 bg-white" />
              <span className="w-1.5 h-1.5 bg-white rounded-full" />
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
};
