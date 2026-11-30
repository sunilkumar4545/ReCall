import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { KnowledgeCore3D } from '@/components/canvas3d/KnowledgeCore3D';
import { ThemeToggle } from '@/components/common/ThemeToggle';
import { startProductTour } from '@/features/tour/productTour';
import { CornerDownLeft, HardDrive, Bot, FolderGit2, Search, Terminal, X, Shield, User, LogOut, Key } from 'lucide-react';
import { AuthUser } from '@/services/authApi';

interface HeroSectionProps {
  onOpenStorageModal?: () => void;
  onOpenAiTutor?: () => void;
  onOpenJobRadar?: () => void;
  onOpenMarkdownVault?: () => void;
  onStartTour?: () => void;
  searchQuery?: string;
  onSearchChange?: (val: string) => void;
  onQuickTopicSelect?: (topic: string) => void;
  currentUser?: AuthUser | null;
  onOpenLoginModal?: () => void;
  onOpenAdminUsers?: () => void;
  onOpenCreatorModal?: () => void;
  onLogout?: () => void;
}

export const HeroSection: React.FC<HeroSectionProps> = ({
  onOpenStorageModal,
  onOpenAiTutor,
  onOpenJobRadar,
  onOpenMarkdownVault,
  onStartTour,
  searchQuery,
  onSearchChange,
  onQuickTopicSelect,
  currentUser,
  onOpenLoginModal,
  onOpenAdminUsers,
  onOpenCreatorModal,
  onLogout,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const headlineRef = useRef<HTMLHeadingElement>(null);
  const inputRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const [queryInput, setQueryInput] = useState('');
  const [locale, setLocale] = useState<'en' | 'tech'>('en');

  // Handle Ctrl+K / Cmd+K keyboard shortcut to focus search
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        searchInputRef.current?.focus();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const handleSearchSubmit = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const target = document.getElementById('knowledge-base');
    if (target) {
      target.scrollIntoView({ behavior: 'smooth' });
    }
  };

  useEffect(() => {
    const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });

    tl.fromTo(
      headlineRef.current,
      { y: 30, opacity: 0 },
      { y: 0, opacity: 1, duration: 0.8 }
    ).fromTo(
      inputRef.current,
      { y: 20, opacity: 0 },
      { y: 0, opacity: 1, duration: 0.6 },
      '-=0.3'
    );
  }, []);

  return (
    <section
      ref={containerRef}
      className="relative w-full pt-4 pb-12 px-6 sm:px-10 max-w-7xl mx-auto"
    >
      {/* Top Technical Navigation Bar (Exact Koval SEO style with Brand on Left) */}
      <header className="flex flex-wrap items-center justify-between gap-4 pb-8 pt-2 border-b border-ink-hairline">
        {/* Left Side: Brand Logo & Creator Avatar Badge */}
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onOpenCreatorModal}
            className="flex items-center gap-2.5 group cursor-pointer text-left focus:outline-none"
            title="View Creator & System Architect Profile"
          >
            <div className="w-8 h-8 border-2 border-ink flex items-center justify-center p-0.5 bg-ground overflow-hidden shadow-brutalist-sm group-hover:shadow-brutalist transition-all">
              <img
                src="/sunil-avatar.jpg"
                alt="Sunil - Creator & Architect"
                className="w-full h-full object-cover grayscale contrast-125 group-hover:grayscale-0 transition-all duration-300"
              />
            </div>
            <div className="flex flex-col">
              <span className="font-sans font-black tracking-tight text-base text-ink uppercase leading-none">
                RECALL
              </span>
              <span className="font-mono text-[9px] text-ink-quiet tracking-wider font-semibold group-hover:text-ink transition-colors">
                BY SUNIL4224
              </span>
            </div>
          </button>

          <button
            type="button"
            onClick={onOpenCreatorModal}
            className="tech-pill-black hover:bg-neutral-800 transition-colors hidden md:inline-flex cursor-pointer"
            data-tour="brand"
            title="System Architecture & Creator Info"
          >
            recall.sunil4224
          </button>
        </div>

        {/* Right Side: Active Navigation & Control Pills */}
        <div className="flex flex-wrap items-center gap-1.5 font-mono text-[11px]">
          <button
            type="button"
            onClick={onStartTour || startProductTour}
            className="tech-pill hover:bg-ink hover:text-ground cursor-pointer flex items-center gap-1 transition-colors"
            data-tour="how-it-works"
            title="Take an interactive tour of ReCall AI features"
          >
            <span>/ how-it-works</span>
            <span className="text-[9px] px-1 bg-ink text-ground rounded-xs font-mono font-bold">tour</span>
          </button>

          <button
            type="button"
            onClick={() => {
              const target = document.getElementById('knowledge-base');
              if (target) target.scrollIntoView({ behavior: 'smooth' });
            }}
            className="tech-pill hover:bg-ink hover:text-ground cursor-pointer transition-colors"
            title="Jump to saved notes and knowledge base"
          >
            / blog
          </button>

          <button
            type="button"
            onClick={onOpenJobRadar}
            data-tour="job-radar"
            className="tech-pill flex items-center gap-1 font-semibold hover:bg-ink hover:text-ground cursor-pointer transition-colors"
            title="Open Real-Time Telegram Job Radar"
          >
            <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse"></span>
            <span>/ job-radar</span>
          </button>

          <button
            type="button"
            onClick={onOpenMarkdownVault}
            data-tour="markdown-vault"
            className="tech-pill flex items-center gap-1 font-semibold hover:bg-ink hover:text-ground cursor-pointer transition-colors"
            title="Local Git-Backed Markdown Vault (Zero-DB / 0 CU-hrs)"
          >
            <FolderGit2 className="w-3.5 h-3.5" />
            <span>/ markdown-vault</span>
            <span className="text-[9px] px-1 bg-ink text-ground rounded-xs font-bold">zero-db</span>
          </button>

          {/* Simple Good-Looking Theme Toggle */}
          <ThemeToggle />

          {/* Storage Quota Trigger */}
          {onOpenStorageModal && (
            <button
              type="button"
              onClick={onOpenStorageModal}
              data-tour="storage"
              className="tech-pill hover:bg-ink hover:text-ground flex items-center gap-1 font-semibold cursor-pointer transition-colors"
              title="View live Neon DB & Backblaze B2 storage capacity"
            >
              <HardDrive className="w-3 h-3" />
              <span>storage</span>
            </button>
          )}

          {/* AI Tutor Trigger */}
          {onOpenAiTutor && (
            <button
              type="button"
              onClick={onOpenAiTutor}
              data-tour="ai-tutor"
              className="tech-pill-black hover:bg-neutral-800 flex items-center gap-1 font-semibold text-[11px] cursor-pointer transition-colors"
              title="Open AI Tutor & Interview Mentor (Ctrl+J)"
            >
              <Bot className="w-3 h-3 text-ground" />
              <span>ai tutor</span>
            </button>
          )}

          {/* Active Locale/Encoding Selector */}
          <button
            type="button"
            onClick={() => setLocale((prev) => (prev === 'en' ? 'tech' : 'en'))}
            className="tech-pill hover:bg-ink hover:text-ground cursor-pointer transition-colors"
            title="Toggle Locale / Encoding: English (UTF-8) / Technical"
          >
            / {locale}
          </button>

          {/* Auth Actions: Login or User Badge + Admin Controls + Logout */}
          {!currentUser ? (
            <button
              type="button"
              onClick={onOpenLoginModal}
              className="tech-pill-black hover:bg-neutral-800 flex items-center gap-1 font-semibold text-[11px] cursor-pointer transition-colors"
              title="Authenticate as Administrator"
            >
              <Key className="w-3 h-3 text-ground" />
              <span>/ login</span>
            </button>
          ) : (
            <div className="flex items-center gap-1.5">
              {currentUser.role === 'ROLE_ADMIN' && onOpenAdminUsers && (
                <button
                  type="button"
                  onClick={onOpenAdminUsers}
                  className="tech-pill-black flex items-center gap-1 text-[10px] font-bold border border-ink hover:bg-neutral-800 transition-colors cursor-pointer"
                  title="Open Dedicated Admin Control Panel"
                >
                  <Shield className="w-2.5 h-2.5 text-ground" />
                  <span>/ admin-panel</span>
                </button>
              )}

              <button
                type="button"
                onClick={currentUser.role === 'ROLE_ADMIN' ? onOpenAdminUsers : onOpenCreatorModal}
                className="tech-pill-black text-[10px] px-2 py-0.5 flex items-center gap-1 hover:bg-neutral-800 transition-colors cursor-pointer"
                title={`Logged in as ${currentUser.username} (${currentUser.role}) - Click to open settings`}
              >
                <User className="w-2.5 h-2.5" />
                <span>{currentUser.username}</span>
              </button>

              {onLogout && (
                <button
                  type="button"
                  onClick={onLogout}
                  className="tech-pill text-[10px] hover:bg-red-50 hover:text-red-600 transition-colors cursor-pointer"
                  title="Sign Out of Session"
                >
                  <LogOut className="w-2.5 h-2.5" />
                </button>
              )}
            </div>
          )}
        </div>
      </header>

      {/* Hero Main Grid */}
      <div className="pt-14 pb-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left 8 Columns */}
        <div className="lg:col-span-8">
          <div className="flex flex-wrap items-center gap-2 mb-4 font-mono text-xs uppercase tracking-tight font-semibold">
            <span className="tech-pill-black text-[10px] px-2 py-0.5">
              DIGITAL NOTEBOOK FOR PREP
            </span>
          </div>

          <h1
            ref={headlineRef}
            className="text-4xl sm:text-6xl lg:text-7xl font-extrabold text-ink tracking-tight leading-[1.05] mb-8"
          >
            your notes, anywhere you go.
          </h1>

          {/* Developer Command & Search Bar */}
          <div ref={inputRef} data-tour="search-input" className="mt-12 max-w-2xl">
            <form onSubmit={handleSearchSubmit} className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 border-2 border-ink bg-ground p-1.5 shadow-brutalist">
              <div className="flex items-center flex-1 px-2 gap-2">
                <span className="font-mono text-xs font-bold text-ink flex items-center gap-1.5 bg-ink text-ground px-2 py-1 select-none">
                  <Terminal className="w-3.5 h-3.5" />
                  <span>recall&gt;</span>
                </span>
                <input
                  ref={searchInputRef}
                  type="text"
                  placeholder="search concepts, algorithms, code snippets..."
                  value={searchQuery !== undefined ? searchQuery : queryInput}
                  onChange={(e) => {
                    setQueryInput(e.target.value);
                    if (onSearchChange) onSearchChange(e.target.value);
                  }}
                  className="bg-transparent font-mono text-sm text-ink placeholder:text-ink-quiet focus:outline-none w-full py-1"
                />
                {(searchQuery || queryInput) && (
                  <button
                    type="button"
                    onClick={() => {
                      setQueryInput('');
                      if (onSearchChange) onSearchChange('');
                    }}
                    className="text-ink-quiet hover:text-ink p-1 cursor-pointer"
                    title="Clear search"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

              <div className="flex items-center gap-1.5 justify-end">
                <kbd className="hidden sm:inline-flex items-center gap-0.5 font-mono text-[10px] text-ink-quiet border border-ink-hairline px-1.5 py-1 select-none">
                  <span>⌘K</span>
                </kbd>
                <button
                  type="submit"
                  className="flex items-center justify-center gap-1.5 bg-ink text-ground hover:bg-neutral-800 font-mono font-semibold text-xs px-4 py-2 transition-all border border-ink cursor-pointer"
                >
                  <Search className="w-3.5 h-3.5" />
                  <span>Search</span>
                  <CornerDownLeft className="w-3 h-3 opacity-70" />
                </button>
              </div>
            </form>

            {/* Quick-Recall Interactive Pill Matrix */}
            <div className="mt-3.5 flex flex-wrap items-center gap-1.5">
              <span className="font-mono text-[10px] uppercase font-bold text-ink-quiet mr-1">Quick Recall:</span>
              {[
                { label: 'Virtual Threads', query: 'Virtual Threads' },
                { label: 'React 18 Fiber', query: 'Fiber' },
                { label: 'Token Bucket', query: 'Token Bucket' },
                { label: 'Spring @Transactional', query: 'Transactional' },
              ].map((pill) => (
                <button
                  key={pill.label}
                  type="button"
                  onClick={() => {
                    setQueryInput(pill.query);
                    if (onSearchChange) onSearchChange(pill.query);
                    if (onQuickTopicSelect) onQuickTopicSelect(pill.query);
                  }}
                  className="tech-pill hover:bg-ink hover:text-ground text-[10px] cursor-pointer flex items-center gap-1 transition-colors"
                >
                  <span className="text-yellow-500 text-[10px]">⚡</span>
                  <span>{pill.label}</span>
                </button>
              ))}

              {onOpenAiTutor && (
                <button
                  type="button"
                  onClick={onOpenAiTutor}
                  className="tech-pill-black hover:bg-neutral-800 text-[10px] cursor-pointer flex items-center gap-1 text-ground transition-colors"
                  title="Ask AI Assistant about this query"
                >
                  <Bot className="w-3 h-3 text-ground" />
                  <span>Ask AI</span>
                </button>
              )}
            </div>

            {/* Architecture Telemetry Badges */}
            <div className="mt-3 flex flex-wrap items-center gap-3 font-mono text-[10px] text-ink-quiet">
              <div className="flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
                <span>NEON ZERO-SCALE: <strong className="text-ink">0.00 CU-hrs</strong></span>
              </div>
              <span className="text-ink-hairline">|</span>
              <div className="flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-blue-500"></span>
                <span>GITOPS VAULT: <strong className="text-ink">ZERO-DB ACTIVE</strong></span>
              </div>
            </div>
          </div>
        </div>

        {/* Right 4 Columns */}
        <div className="lg:col-span-4 flex flex-col justify-between h-full pt-4">
          <p className="text-sm sm:text-base font-normal text-ink-body leading-relaxed max-w-xs">
            Built for people who like keeping notes digitally—save your title, explanation, code, YouTube links, and PDFs in one place and pull them up anytime.
          </p>

          <div className="mt-4" data-tour="knowledge-core">
            <KnowledgeCore3D />
          </div>
        </div>
      </div>

      {/* Halftone Dot Matrix Banner */}
      <div className="mt-12 pt-8 border-t border-ink-hairline flex items-center justify-between overflow-hidden">
        <div className="text-3xl sm:text-5xl md:text-6xl font-black font-mono tracking-tight text-ink opacity-15 select-none uppercase">
          KEEP IT SHARP.
        </div>
        <div className="hidden sm:flex items-center gap-2">
          <span className="tech-pill text-[10px]">MorphSVG</span>
          <span className="tech-pill text-[10px]">+3</span>
        </div>
      </div>
    </section>
  );
};
