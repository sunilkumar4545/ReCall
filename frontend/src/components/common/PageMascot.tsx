import React, { useState, useEffect, useRef } from 'react';
import { Sparkles, X, ChevronRight, Minus, Bot, User, HelpCircle } from 'lucide-react';

interface PageMascotProps {
  onOpenCreatorModal: () => void;
  onOpenAiTutor: () => void;
  onStartTour?: () => void;
}

// Exact directional sectors matching page-mascot (clockwise from right)
const CLOCKWISE = [
  'right',
  'down-right',
  'down',
  'down-left',
  'left',
  'up-left',
  'up',
  'up-right',
] as const;

type Direction = (typeof CLOCKWISE)[number] | 'center';

const SECTOR = (Math.PI * 2) / CLOCKWISE.length;
const HYSTERESIS = 0.12;
const DEAD_ZONE = 60;

// Squash keyframes directly from nilbuild/page-mascot
const SQUASH_KEYFRAMES: Keyframe[] = [
  { transform: 'scale(1, 1)', easing: 'ease-in' },
  { transform: 'scale(1.10, 0.86)', offset: 0.18, easing: 'ease-out' },
  { transform: 'scale(0.95, 1.08)', offset: 0.45, easing: 'ease-in-out' },
  { transform: 'scale(1.03, 0.97)', offset: 0.72, easing: 'ease-in-out' },
  { transform: 'scale(1, 1)' },
];

const PAYOFF_REACTIONS = ['❤️', '✨', '🎉'];

const MASCOT_TIPS = [
  {
    title: 'Cursor Tracking Active',
    text: "Move your mouse around—my head follows your cursor just like page-mascot!",
    cta: 'creator',
  },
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
];

function wrapAngle(angle: number) {
  return Math.atan2(Math.sin(angle), Math.cos(angle));
}

// 3D transform mapping per direction for realistic head tracking
const DIRECTION_TRANSFORMS: Record<Direction, { rotateX: number; rotateY: number; shiftX: number; shiftY: number }> = {
  center: { rotateX: 0, rotateY: 0, shiftX: 0, shiftY: 0 },
  up: { rotateX: 16, rotateY: 0, shiftX: 0, shiftY: -6 },
  'up-right': { rotateX: 12, rotateY: 14, shiftX: 5, shiftY: -5 },
  right: { rotateX: 0, rotateY: 16, shiftX: 6, shiftY: 0 },
  'down-right': { rotateX: -14, rotateY: 12, shiftX: 5, shiftY: 5 },
  down: { rotateX: -16, rotateY: 0, shiftX: 0, shiftY: 6 },
  'down-left': { rotateX: -14, rotateY: -12, shiftX: -5, shiftY: 5 },
  left: { rotateX: 0, rotateY: -16, shiftX: -6, shiftY: 0 },
  'up-left': { rotateX: 12, rotateY: -14, shiftX: -5, shiftY: -5 },
};

export const PageMascot: React.FC<PageMascotProps> = ({
  onOpenCreatorModal,
  onOpenAiTutor,
  onStartTour,
}) => {
  const [direction, setDirection] = useState<Direction>('center');
  const [activeReaction, setActiveReaction] = useState<string | null>(null);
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
  const [useRealPhoto, setUseRealPhoto] = useState<boolean>(true);

  const containerRef = useRef<HTMLDivElement>(null);
  const squashRef = useRef<HTMLDivElement>(null);
  const boopsRef = useRef<{ count: number; at: number }>({ count: 0, at: 0 });

  // 1. Mouse movement tracking across the entire screen
  useEffect(() => {
    if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
      return;
    }

    let sector = -1;
    let pointer: { x: number; y: number } | null = null;

    const aim = () => {
      const el = containerRef.current;
      if (!el || !pointer) return;

      const box = el.getBoundingClientRect();
      const dx = pointer.x - (box.left + box.width / 2);
      const dy = pointer.y - (box.top + box.height / 2);

      if (Math.hypot(dx, dy) < DEAD_ZONE) {
        sector = -1;
        setDirection('center');
        return;
      }

      const angle = Math.atan2(dy, dx);
      if (sector !== -1 && Math.abs(wrapAngle(angle - sector * SECTOR)) < SECTOR / 2 + HYSTERESIS) {
        return;
      }

      sector = (Math.round(angle / SECTOR) + CLOCKWISE.length) % CLOCKWISE.length;
      setDirection(CLOCKWISE[sector]);
    };

    const handlePointerMove = (e: PointerEvent) => {
      pointer = { x: e.clientX, y: e.clientY };
      aim();
    };

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    window.addEventListener('scroll', aim, { passive: true });

    return () => {
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('scroll', aim);
    };
  }, []);

  // 2. Click "Boop" interaction with squash animation & reactions
  const handleBoop = (e: React.MouseEvent) => {
    e.stopPropagation();

    const now = Date.now();
    const boops = boopsRef.current;
    boops.count = now - boops.at < 1600 ? boops.count + 1 : 1;
    boops.at = now;

    if (boops.count >= 4) {
      boops.count = 0;
      setActiveReaction('💫');
      setTimeout(() => setActiveReaction(null), 1200);
    } else {
      const reaction = PAYOFF_REACTIONS[(boops.count - 1) % PAYOFF_REACTIONS.length];
      setActiveReaction(reaction);
      setTimeout(() => setActiveReaction(null), 600);
    }

    // Play squash animation
    if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      squashRef.current?.animate(SQUASH_KEYFRAMES, { duration: 420, easing: 'linear' });
    }

    setShowSpeechBubble(true);
  };

  const handleToggleMinimize = () => {
    const nextState = !isMinimized;
    setIsMinimized(nextState);
    if (!nextState) setShowSpeechBubble(true);
    try {
      localStorage.setItem('recall_mascot_minimized', String(nextState));
    } catch {
      // safe fallback
    }
  };

  if (isDismissed) return null;

  const currentTip = MASCOT_TIPS[activeTipIndex];
  const { rotateX, rotateY, shiftX, shiftY } = DIRECTION_TRANSFORMS[direction];

  return (
    <div
      data-tour="page-mascot"
      className="fixed bottom-6 left-6 z-40 select-none flex flex-col items-start font-sans"
    >
      {/* Speech Bubble */}
      {showSpeechBubble && !isMinimized && (
        <div className="relative mb-3 max-w-xs bg-ground border-2 border-ink shadow-brutalist p-3 text-ink animate-fade-in font-mono text-xs">
          <div className="flex items-center justify-between border-b border-ink-hairline pb-1.5 mb-2 text-[10px] text-ink-quiet">
            <span className="flex items-center gap-1 font-bold text-ink uppercase">
              <Sparkles className="w-3 h-3 text-yellow-500" />
              <span>Sunil's Guide ({direction})</span>
            </span>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => setUseRealPhoto((prev) => !prev)}
                className="text-[9px] px-1 border border-ink-hairline hover:bg-ink hover:text-ground transition-colors"
                title="Switch between Real Photo and 3D Mascot"
              >
                {useRealPhoto ? 'PHOTO' : '3D'}
              </button>
              <button
                type="button"
                onClick={() => setShowSpeechBubble(false)}
                className="hover:text-ink p-0.5"
                title="Hide bubble"
              >
                <X className="w-3 h-3" />
              </button>
            </div>
          </div>

          <div className="text-[11px] leading-relaxed font-sans text-ink-body mb-2.5">
            <strong className="block text-ink font-mono text-[11px] mb-0.5">
              {currentTip.title}
            </strong>
            {currentTip.text}
          </div>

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
              onClick={() => setActiveTipIndex((prev) => (prev + 1) % MASCOT_TIPS.length)}
              className="flex items-center gap-0.5 text-ink hover:underline font-bold"
            >
              <span>next</span>
              <ChevronRight className="w-3 h-3" />
            </button>
          </div>

          <div className="absolute -bottom-2 left-6 w-3 h-3 bg-ground border-b-2 border-r-2 border-ink rotate-45" />
        </div>
      )}

      {/* Mascot Body with Pointer Tracking and Squash Ref */}
      <div className="flex items-center gap-2">
        <div
          ref={containerRef}
          role="button"
          tabIndex={0}
          onClick={handleBoop}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              handleBoop(e as any);
            }
          }}
          className="relative cursor-pointer focus:outline-none select-none"
          title="Click to boop Sunil or poke reactions!"
        >
          {/* Reaction Float Pill */}
          {activeReaction && (
            <div className="absolute -top-7 left-1/2 -translate-x-1/2 text-2xl animate-bounce z-20 pointer-events-none">
              {activeReaction}
            </div>
          )}

          {/* Squash Wrapper */}
          <div
            ref={squashRef}
            style={{ transformOrigin: '50% 80%' }}
            className="w-13 h-13 sm:w-16 sm:h-16 bg-ground border-2 border-ink shadow-brutalist hover:shadow-brutalist-hover transition-all duration-150 overflow-hidden flex items-center justify-center p-0.5"
          >
            {/* 3D Perspective Tilt Container */}
            <div
              style={{
                perspective: '600px',
                transformStyle: 'preserve-3d',
                width: '100%',
                height: '100%',
              }}
            >
              <div
                style={{
                  transform: `rotateX(${rotateX}deg) rotateY(${rotateY}deg)`,
                  transformOrigin: '50% 70%',
                  transition: 'transform 0.12s cubic-bezier(0.2, 0.8, 0.2, 1)',
                  width: '100%',
                  height: '100%',
                }}
                className="relative overflow-hidden"
              >
                <img
                  src={useRealPhoto ? '/sunil-avatar.jpg' : '/sunil-mascot.png'}
                  alt="Sunil Mascot Companion"
                  style={{
                    transform: `translate(${shiftX}px, ${shiftY}px) scale(1.1)`,
                    transition: 'transform 0.12s cubic-bezier(0.2, 0.8, 0.2, 1)',
                  }}
                  className={`w-full h-full object-cover pointer-events-none ${
                    useRealPhoto ? 'contrast-105' : 'object-contain'
                  }`}
                />
              </div>
            </div>
          </div>

          {/* Online Indicator */}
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
            title={isMinimized ? 'Expand' : 'Minimize'}
          >
            <Minus className="w-2.5 h-2.5" />
          </button>
          <button
            type="button"
            onClick={() => setIsDismissed(true)}
            className="w-5 h-5 bg-ground border border-ink flex items-center justify-center text-ink-quiet hover:text-red-600 hover:border-red-600 transition-colors shadow-brutalist-sm"
            title="Dismiss"
          >
            <X className="w-2.5 h-2.5" />
          </button>
        </div>
      </div>
    </div>
  );
};
