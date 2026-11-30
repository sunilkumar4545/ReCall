// ==============================================================================
// ReCall AI – Interactive Product Tour Engine (Driver.js)
// ==============================================================================

import { driver, DriveStep } from 'driver.js';
import 'driver.js/dist/driver.css';

type Side = 'top' | 'bottom' | 'left' | 'right';
type Align = 'start' | 'center' | 'end';

const TOUR_CONFIG: [string, string, string, Side, Align][] = [
  ['brand', '01 // RECALL PLATFORM', 'High-density developer memory & knowledge engine. Designed for rapid technical recall, interview prep, and zero-scale cloud architecture.', 'bottom', 'start'],
  ['how-it-works', '02 // INTERACTIVE TOUR', 'You clicked this tour! You can re-launch it anytime by clicking "/ how-it-works" or pressing the button. Use Next, Back, or keyboard arrow keys.', 'bottom', 'center'],
  ['markdown-vault', '03 // GIT-BACKED MARKDOWN VAULT (ZERO-DB)', 'Zero-DB / Zero-B2 local notes engine! Create, edit, and drop .md files directly into the repository with automated GitHub sync (0.00 Neon CU-hours).', 'bottom', 'center'],
  ['job-radar', '04 // AUTONOMOUS TELEGRAM JOB RADAR', 'Streams real-time developer hiring posts from Telegram. Features an in-memory Eco Mode toggle so your database stays asleep until you hunt for jobs.', 'bottom', 'center'],
  ['storage', '05 // STORAGE TELEMETRY & DATA SOVEREIGNTY', 'Inspect live Neon PostgreSQL and Backblaze B2 storage quotas, or export a self-contained offline .zip snapshot containing all your markdown notes.', 'bottom', 'end'],
  ['ai-tutor', '06 // DUAL-ENGINE AI TUTOR (CTRL+J)', 'Instant technical mentor powered by Google Gemini 3.5 Flash & Groq. Ask questions, debug code snippets, and practice system design for free.', 'bottom', 'end'],
  ['knowledge-core', '07 // 3D KNOWLEDGE CORE', 'Interactive Three.js visualization representing your indexed developer memory graph, skills, and concepts.', 'left', 'center'],
  ['search-bar', '08 // INSTANT RECALL SEARCH', 'Sub-millisecond filtering across all indexed topics, algorithms, and code solutions with instant real-time search.', 'top', 'start'],
  ['categories', '09 // DOMAIN WORKSPACES', 'Organize notes by language or concept (Java, React, System Design). Click "+ new category" to create custom categories anytime.', 'top', 'start'],
  ['new-entry', '10 // ADD NEW MEMORY LOG', 'Add rich technical posts with code snippets, GZIP compression, YouTube video embeds, and PDF document attachments.', 'top', 'end'],
];

const tourSteps: DriveStep[] = TOUR_CONFIG.map(([key, title, description, side, align]) => ({
  element: `[data-tour="${key}"]`,
  popover: { title, description, side, align },
}));

export const startProductTour = () => {
  const driverObj = driver({
    showProgress: true,
    animate: true,
    allowClose: true,
    overlayColor: 'rgba(0, 0, 0, 0.8)',
    stagePadding: 6,
    stageRadius: 3,
    popoverClass: 'recall-tour-popover',
    nextBtnText: 'Next →',
    prevBtnText: '← Back',
    doneBtnText: 'Got It ✓',
    steps: tourSteps,
    onDestroyed: () => {
      try {
        localStorage.setItem('recall_tour_seen', 'true');
      } catch {
        // ignore storage errors
      }
    },
  });

  driverObj.drive();
};
