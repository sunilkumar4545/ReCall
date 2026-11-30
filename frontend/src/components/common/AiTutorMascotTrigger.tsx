import React from 'react';
import { Mascot } from 'page-mascot';

interface AiTutorMascotTriggerProps {
  onClick: () => void;
}

/**
 * AiTutorMascotTrigger
 * 
 * Interactive Page-Mascot integration for the AI Tutor:
 * - Uses the official 9-directional Toaster Robot sprite sheets from page-mascot
 * - Real-time 3D head cursor tracking anywhere across the screen
 * - Boop squash reaction on click
 * - Exact brutalist AI TUTOR (Ctrl+J) badge
 */
export const AiTutorMascotTrigger: React.FC<AiTutorMascotTriggerProps> = ({ onClick }) => {
  return (
    <div
      data-tour="ai-tutor-mascot"
      className="fixed bottom-6 right-6 z-40 flex flex-col items-end select-none group"
    >
      {/* Interactive Toaster Mascot Head Tracking */}
      <div
        onClick={onClick}
        className="relative cursor-pointer transition-transform duration-150 hover:-translate-y-1 mb-[-8px] z-10"
        title="Boop AI Tutor Mascot or Click to Open (Ctrl+J)"
      >
        <Mascot
          directions="/mascots/toaster-directions.webp"
          reactions="/mascots/toaster-reactions.webp"
          size={58}
          label="AI Tutor Toaster"
          className="cursor-pointer filter drop-shadow-sm"
        />

        {/* Live Online Ping Indicator */}
        <span className="absolute bottom-2 right-1 flex h-2.5 w-2.5">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
          <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500 border border-ground" />
        </span>
      </div>

      {/* Brutalist AI TUTOR Pill Button */}
      <button
        type="button"
        onClick={onClick}
        className="bg-ground text-ink hover:bg-neutral-100 dark:hover:bg-neutral-800 border-2 border-ink shadow-brutalist hover:shadow-brutalist-hover px-3.5 py-1.5 font-mono text-xs font-bold flex items-center gap-2.5 transition-all cursor-pointer select-none"
        title="Open AI Technical Interview & Lesson Tutor (Ctrl+J)"
      >
        <span className="w-2 h-2 rounded-full bg-emerald-500 inline-block" />
        <span className="tracking-wider">AI TUTOR</span>
        <span className="text-[10px] font-normal text-ink-quiet border border-ink-hairline bg-light px-1.5 py-0.5">
          Ctrl+J
        </span>
      </button>
    </div>
  );
};
