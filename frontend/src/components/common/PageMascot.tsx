import React, { useState, useEffect, useRef } from 'react';
import { Minus, X } from 'lucide-react';

interface PageMascotProps {
  onOpenCreatorModal: () => void;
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
}) => {
  const [direction, setDirection] = useState<Direction>('center');
  const [isMinimized, setIsMinimized] = useState<boolean>(() => {
    try {
      return localStorage.getItem('recall_mascot_minimized') === 'true';
    } catch {
      return false;
    }
  });
  const [isDismissed, setIsDismissed] = useState<boolean>(false);
  const [useRealPhoto, setUseRealPhoto] = useState<boolean>(true);

  const containerRef = useRef<HTMLDivElement>(null);
  const squashRef = useRef<HTMLDivElement>(null);

  // Mouse movement tracking across the entire screen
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

  // When clicked, play squash bounce animation and directly open Creator Info dialog!
  const handleClick = (e: React.MouseEvent) => {
    e.stopPropagation();

    if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      squashRef.current?.animate(SQUASH_KEYFRAMES, { duration: 420, easing: 'linear' });
    }

    onOpenCreatorModal();
  };

  const handleToggleMinimize = (e: React.MouseEvent) => {
    e.stopPropagation();
    const nextState = !isMinimized;
    setIsMinimized(nextState);
    try {
      localStorage.setItem('recall_mascot_minimized', String(nextState));
    } catch {
      // safe fallback
    }
  };

  if (isDismissed) return null;

  const { rotateX, rotateY, shiftX, shiftY } = DIRECTION_TRANSFORMS[direction];

  return (
    <div
      data-tour="page-mascot"
      className="fixed bottom-6 left-6 z-40 select-none flex items-center gap-2 font-sans"
    >
      {/* Clickable Mascot Body with Cursor Tracking */}
      <div
        ref={containerRef}
        role="button"
        tabIndex={0}
        onClick={handleClick}
        onDoubleClick={(e) => {
          e.stopPropagation();
          setUseRealPhoto((prev) => !prev);
        }}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            handleClick(e as any);
          }
        }}
        className="relative cursor-pointer focus:outline-none select-none group"
        title="Click to view Sunil Kumar's Creator Profile (Double-click to toggle Photo / 3D Mascot)"
      >
        {/* Squash Wrapper */}
        <div
          ref={squashRef}
          style={{ transformOrigin: '50% 80%' }}
          className={`${
            isMinimized ? 'w-10 h-10' : 'w-14 h-14 sm:w-16 sm:h-16'
          } bg-ground border-2 border-ink shadow-brutalist hover:shadow-brutalist-hover transition-all duration-150 overflow-hidden flex items-center justify-center p-0.5 group-hover:-translate-y-0.5`}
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
                src={useRealPhoto ? '/sunil-avatar.jpg' : '/sunil-mascot.jpg'}
                alt="Sunil Kumar - Creator"
                style={{
                  transform: `translate(${shiftX}px, ${shiftY}px) scale(1.1)`,
                  transition: 'transform 0.12s cubic-bezier(0.2, 0.8, 0.2, 1)',
                }}
                className="w-full h-full object-cover pointer-events-none contrast-105"
              />
            </div>
          </div>
        </div>

        {/* Online Indicator Badge */}
        <div className="absolute -top-1.5 -right-1.5 w-4 h-4 bg-ground border border-ink flex items-center justify-center shadow-brutalist-sm">
          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
        </div>
      </div>

      {/* Control Micro-Buttons (- to minimize, X to dismiss) */}
      <div className="flex flex-col gap-1">
        <button
          type="button"
          onClick={handleToggleMinimize}
          className="w-5 h-5 bg-ground border border-ink flex items-center justify-center text-ink hover:bg-ink hover:text-ground transition-colors shadow-brutalist-sm cursor-pointer"
          title={isMinimized ? 'Expand Avatar' : 'Minimize Avatar'}
          aria-label="Toggle avatar size"
        >
          <Minus className="w-2.5 h-2.5" />
        </button>
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            setIsDismissed(true);
          }}
          className="w-5 h-5 bg-ground border border-ink flex items-center justify-center text-ink-quiet hover:text-red-600 hover:border-red-600 transition-colors shadow-brutalist-sm cursor-pointer"
          title="Dismiss for this session"
          aria-label="Dismiss avatar"
        >
          <X className="w-2.5 h-2.5" />
        </button>
      </div>
    </div>
  );
};
