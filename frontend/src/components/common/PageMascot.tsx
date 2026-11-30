import React, { useState, useEffect } from 'react';
import { Sparkles, X, ChevronRight, Minus, Bot, User, HelpCircle } from 'lucide-react';

interface PageMascotProps {
  onOpenCreatorModal: () => void;
  onOpenAiTutor: () => void;
  onStartTour?: () => void;
}

const MASCOT_TIPS = [
  {
    title: 'Instant Search',
    text: 'Press ⌘K or / anytime to search concepts, code snippets, and interview prep.',
    cta: 'search',
  },
  {
    title: 'AI Interview Coach',
    text: 'Click AI Tutor on the right (or press Ctrl+J) for interactive system design quizzes.',
    cta: 'ai',
  },
  {
    title: 'Zero-Scale Architecture',
    text: 'Built with Spring Boot 3, React 18, and Neon Serverless Postgres for maximum speed.',
    cta: 'creator',
  },
  {
    title: 'Dual-Engine RAG',
    text: 'Your notes are grounded live with Gemini 2.5 Flash and Groq Llama 3.3 without data leaks.',
    cta: 'ai',
  },
];

export const PageMascot: React.FC<PageMascotProps> = ({
  onOpenCreatorModal,
  onOpenAiTutor,
  onStartTour,
}) => {
  const [isMinimized, setIsMinimized] = useState<boolean>(() => {
    try {
      return localStorage.getItem('recall_mascot_minimized') === 'true';
    } catch {
      return false;
    }
  });
  const [isDismissed, setIsDismissed] = useState<boolean>(false);
  const [activeTipIndex, setActiveTipIndex] = useState<number>(0);
  const [showSpeechBubble, setShowSpeechBubble] = useState<boolean>(true);
  const [useRealPhoto, setUseRealPhoto] = useState<boolean>(false);

  // Auto-cycle tips every 12 seconds if speech bubble is open
  useEffect(() => {
    if (!showSpeechBubble || isMinimized || isDismissed) return;
    const timer = setInterval(() => {
      setActiveTipIndex((prev) => (prev + 1) % MASCOT_TIPS.length);
    }, 12000);
    return () => clearInterval(timer);
  }, [showSpeechBubble, isMinimized, isDismissed]);

  const handleToggleMinimize = () => {
    const nextState = !isMinimized;
    setIsMinimized(nextState);
    if (!nextState) setShowSpeechBubble(true);
    try {
      localStorage.setItem('recall_mascot_minimized', String(nextState));
    } catch {
      // Safe fallback if local storage is restricted
    }
  };

  const handleNextTip = (e: React.MouseEvent) => {
    e.stopPropagation();
    setActiveTipIndex((prev) => (prev + 1) % MASCOT_TIPS.length);
  };

  if (isDismissed) return null;

  const currentTip = MASCOT_TIPS[activeTipIndex];

  return (
    <div
      data-tour="page-mascot"
      className="fixed bottom-6 left-6 z-40 select-none flex flex-col items-start font-sans"
    >
      {/* Interactive Speech Bubble */}
      {showSpeechBubble && !isMinimized && (
        <div className="relative mb-3 max-w-xs bg-ground border-2 border-ink shadow-brutalist p-3.5 text-ink animate-fade-in font-mono text-xs">
          {/* Top Bar inside Speech Bubble */}
          <div className="flex items-center justify-between border-b border-ink-hairline pb-1.5 mb-2 text-[10px] text-ink-quiet">
            <span className="flex items-center gap-1 font-bold text-ink uppercase">
              <Sparkles className="w-3 h-3 text-yellow-500" />
              <span>Sunil's Guide</span>
            </span>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => setUseRealPhoto((prev) => !prev)}
                className="text-[9px] px-1 border border-ink-hairline hover:bg-ink hover:text-ground transition-colors"
                title="Switch between 3D Mascot and Real Photo"
              >
                {useRealPhoto ? '3D' : 'PHOTO'}
              </button>
              <button
                type="button"
                onClick={() => setShowSpeechBubble(false)}
                className="hover:text-ink p-0.5"
                title="Hide tip bubble"
              >
                <X className="w-3 h-3" />
              </button>
            </div>
          </div>

          {/* Tip Content */}
          <div className="text-[11px] leading-relaxed font-sans text-ink-body mb-2.5">
            <strong className="block text-ink font-mono text-[11px] mb-0.5">
              {currentTip.title}
            </strong>
            {currentTip.text}
          </div>

          {/* Action Row */}
          <div className="pt-2 border-t border-ink-hairline flex items-center justify-between gap-1 text-[10px]">
            <div className="flex items-center gap-1">
              {currentTip.cta === 'ai' && (
                <button
                  type="button"
                  onClick={onOpenAiTutor}
                  className="tech-pill text-[9px] py-0.5 px-1.5 flex items-center gap-1 bg-ink text-ground hover:bg-neutral-800"
                >
                  <Bot className="w-2.5 h-2.5" />
                  <span>AI Coach</span>
                </button>
              )}
              {currentTip.cta === 'creator' && (
                <button
                  type="button"
                  onClick={onOpenCreatorModal}
                  className="tech-pill text-[9px] py-0.5 px-1.5 flex items-center gap-1 hover:bg-ink hover:text-ground"
                >
                  <User className="w-2.5 h-2.5" />
                  <span>Creator</span>
                </button>
              )}
              {onStartTour && (
                <button
                  type="button"
                  onClick={onStartTour}
                  className="tech-pill text-[9px] py-0.5 px-1.5 flex items-center gap-1 hover:bg-ink hover:text-ground"
                >
                  <HelpCircle className="w-2.5 h-2.5" />
                  <span>Tour</span>
                </button>
              )}
            </div>

            <button
              type="button"
              onClick={handleNextTip}
              className="flex items-center gap-0.5 text-ink hover:underline font-bold"
              title="Next tip"
            >
              <span>next</span>
              <ChevronRight className="w-3 h-3" />
            </button>
          </div>

          {/* Downward Speech Bubble Tail */}
          <div className="absolute -bottom-2 left-6 w-3 h-3 bg-ground border-b-2 border-r-2 border-ink rotate-45" />
        </div>
      )}

      {/* Mascot Character Avatar Element */}
      <div className="flex items-center gap-2">
        <div
          role="button"
          tabIndex={0}
          onClick={() => {
            if (isMinimized) {
              handleToggleMinimize();
            } else {
              setShowSpeechBubble((prev) => !prev);
            }
          }}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              if (isMinimized) handleToggleMinimize();
              else setShowSpeechBubble((prev) => !prev);
            }
          }}
          className="relative group cursor-pointer focus:outline-none"
          title="Click to toggle guide tips or view Sunil's profile"
        >
          {/* Avatar Container with Subtle Idle Float Animation */}
          <div className="w-12 h-12 sm:w-14 sm:h-14 bg-ground border-2 border-ink shadow-brutalist hover:shadow-brutalist-hover transition-all duration-200 overflow-hidden flex items-center justify-center p-0.5 hover:-translate-y-1">
            <img
              src={useRealPhoto ? '/sunil-avatar.jpg' : '/sunil-mascot.png'}
              alt="Sunil Mascot Companion"
              className={`w-full h-full object-cover select-none transition-all duration-300 ${
                useRealPhoto ? 'contrast-110' : 'object-contain scale-110'
              }`}
            />
          </div>

          {/* Online Status Pill Badge */}
          <div className="absolute -top-1.5 -right-1.5 w-4 h-4 bg-ground border border-ink flex items-center justify-center shadow-brutalist-sm">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
          </div>
        </div>

        {/* Companion Micro-Controls */}
        <div className="flex flex-col gap-1">
          <button
            type="button"
            onClick={handleToggleMinimize}
            className="w-5 h-5 bg-ground border border-ink flex items-center justify-center text-ink hover:bg-ink hover:text-ground transition-colors shadow-brutalist-sm"
            title={isMinimized ? 'Expand Guide' : 'Minimize Guide'}
            aria-label="Toggle mascot size"
          >
            <Minus className="w-2.5 h-2.5" />
          </button>
          <button
            type="button"
            onClick={() => setIsDismissed(true)}
            className="w-5 h-5 bg-ground border border-ink flex items-center justify-center text-ink-quiet hover:text-red-600 hover:border-red-600 transition-colors shadow-brutalist-sm"
            title="Dismiss mascot for this session"
            aria-label="Dismiss mascot"
          >
            <X className="w-2.5 h-2.5" />
          </button>
        </div>
      </div>
    </div>
  );
};
