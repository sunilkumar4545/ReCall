import React, { useEffect, useState } from 'react';
import { X, ExternalLink, Sparkles, Terminal, Code2, Cpu, ShieldCheck, Compass } from 'lucide-react';

interface CreatorModalProps {
  isOpen: boolean;
  onClose: () => void;
  onStartTour?: () => void;
}

export const CreatorModal: React.FC<CreatorModalProps> = ({
  isOpen,
  onClose,
  onStartTour,
}) => {
  const [activePhoto, setActivePhoto] = useState<'photo' | 'mascot'>('photo');

  // Handle ESC key to close modal
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-ink/75 backdrop-blur-sm animate-fade-in">
      {/* Clickable backdrop */}
      <button
        type="button"
        aria-label="Close modal backdrop"
        onClick={onClose}
        className="fixed inset-0 w-full h-full cursor-default bg-transparent border-0"
      />

      {/* Brutalist Dialog Window */}
      <div className="relative w-full max-w-2xl bg-ground border-2 border-ink shadow-brutalist z-10 overflow-hidden text-ink font-sans">
        {/* Header Bar */}
        <div className="flex items-center justify-between px-4 py-2.5 bg-ink text-ground border-b-2 border-ink select-none font-mono">
          <div className="flex items-center gap-2 text-xs font-bold tracking-wider uppercase">
            <Terminal className="w-3.5 h-3.5" />
            <span>CREATOR // SYSTEM ARCHITECT PROFILE</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="text-ground hover:bg-neutral-800 p-1 border border-transparent hover:border-ground transition-colors cursor-pointer"
            title="Close dialog (Esc)"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Content Layout */}
        <div className="p-6 grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
          {/* Left Column: Portrait & Avatar Selector */}
          <div className="md:col-span-5 flex flex-col items-center">
            <div className="relative w-full aspect-[4/5] border-2 border-ink shadow-brutalist-sm overflow-hidden bg-light group">
              <img
                src={activePhoto === 'photo' ? '/sunil.jpg' : '/sunil-mascot.png'}
                alt="Sunil Kumar - Creator & Architect"
                className={`w-full h-full object-cover transition-all duration-300 ${
                  activePhoto === 'photo' ? 'contrast-105' : 'bg-ground p-2 object-contain'
                }`}
              />
              <div className="absolute bottom-2 left-2 right-2 bg-ink/90 text-ground px-2 py-1 font-mono text-[10px] uppercase font-bold flex items-center justify-between">
                <span>SUNIL // CREATOR</span>
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              </div>
            </div>

            {/* Photo / 3D Mascot Toggle */}
            <div className="mt-3 flex items-center gap-1.5 w-full font-mono text-[11px]">
              <button
                type="button"
                onClick={() => setActivePhoto('photo')}
                className={`flex-1 py-1.5 px-2 border border-ink text-center transition-all ${
                  activePhoto === 'photo'
                    ? 'bg-ink text-ground font-bold'
                    : 'bg-ground text-ink hover:bg-light'
                }`}
              >
                REAL PHOTO
              </button>
              <button
                type="button"
                onClick={() => setActivePhoto('mascot')}
                className={`flex-1 py-1.5 px-2 border border-ink text-center transition-all ${
                  activePhoto === 'mascot'
                    ? 'bg-ink text-ground font-bold'
                    : 'bg-ground text-ink hover:bg-light'
                }`}
              >
                3D MASCOT
              </button>
            </div>
          </div>

          {/* Right Column: Bio & Architecture Pillars */}
          <div className="md:col-span-7 flex flex-col justify-between">
            <div>
              <div className="flex items-center gap-2 font-mono text-xs uppercase font-semibold text-ink-quiet">
                <span className="tech-pill-black text-[10px] px-2 py-0.5">ENGINEER</span>
                <span>@sunil4224</span>
              </div>

              <h2 className="text-2xl sm:text-3xl font-black text-ink tracking-tight mt-1.5 uppercase font-sans">
                Sunil Kumar
              </h2>

              <p className="mt-2.5 text-xs sm:text-sm text-ink-body leading-relaxed font-sans">
                Full-Stack Systems Engineer & Architect of <strong>ReCall</strong>. Designed to deliver an instantaneous, distraction-free digital memory bank and AI technical interview coach with zero telemetry leakage and high-contrast brutalist efficiency.
              </p>

              {/* Architectural Highlights */}
              <div className="mt-4 pt-3 border-t border-ink-hairline space-y-2 font-mono text-[11px]">
                <div className="flex items-start gap-2">
                  <Cpu className="w-3.5 h-3.5 text-ink shrink-0 mt-0.5" />
                  <div>
                    <strong className="text-ink">Backend:</strong> Spring Boot 3.4, Java 21, Flyway Migrations & Virtual Threads.
                  </div>
                </div>
                <div className="flex items-start gap-2">
                  <Code2 className="w-3.5 h-3.5 text-ink shrink-0 mt-0.5" />
                  <div>
                    <strong className="text-ink">Frontend:</strong> React 18, TypeScript, Tailwind CSS & Three.js Canvas.
                  </div>
                </div>
                <div className="flex items-start gap-2">
                  <Sparkles className="w-3.5 h-3.5 text-ink shrink-0 mt-0.5" />
                  <div>
                    <strong className="text-ink">Dual-Engine AI:</strong> Grounded RAG with Google Gemini 2.5 Flash & Groq Llama 3.3.
                  </div>
                </div>
                <div className="flex items-start gap-2">
                  <ShieldCheck className="w-3.5 h-3.5 text-ink shrink-0 mt-0.5" />
                  <div>
                    <strong className="text-ink">Database:</strong> Neon PostgreSQL Serverless with Zero-DB GitOps Vault backup.
                  </div>
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="mt-6 pt-4 border-t border-ink-hairline flex flex-wrap items-center gap-2 font-mono text-xs">
              <a
                href="https://github.com/sunilkumar4545/ReCall"
                target="_blank"
                rel="noopener noreferrer"
                className="tech-pill-black px-3 py-1.5 flex items-center gap-1.5 hover:bg-neutral-800 transition-colors"
              >
                <span>GitHub Repository</span>
                <ExternalLink className="w-3 h-3" />
              </a>

              {onStartTour && (
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    setTimeout(onStartTour, 150);
                  }}
                  className="tech-pill px-3 py-1.5 flex items-center gap-1.5 hover:bg-ink hover:text-ground transition-colors"
                >
                  <Compass className="w-3 h-3" />
                  <span>Interactive Tour</span>
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
