import React, { useState } from 'react';
import {
  ArrowLeft,
  Edit3,
  Star,
  Share2,
  Check,
  Copy,
  Clock,
  Calendar,
  Sparkles,
  ExternalLink,
  Code2,
  Palette,
  List,
} from 'lucide-react';
import { BlogDocument, BlogTheme } from './blogTypes';
import { THEMES } from './themeStyles';

interface BlogReaderProps {
  blog: BlogDocument;
  onBack: () => void;
  onEdit: (blog: BlogDocument) => void;
  onToggleFavorite?: (id: number) => void;
}

export const BlogReader: React.FC<BlogReaderProps> = ({
  blog,
  onBack,
  onEdit,
  onToggleFavorite,
}) => {
  const [currentTheme, setCurrentTheme] = useState<BlogTheme>(blog.theme || 'dark');
  const [copiedCodeId, setCopiedCodeId] = useState<string | null>(null);
  const [copiedLink, setCopiedLink] = useState(false);
  const [isFavorite, setIsFavorite] = useState(blog.isFavorite || false);

  const themeConfig = THEMES[currentTheme] || THEMES.dark;

  // Extract headings for Table of Contents
  const headings = blog.blocks
    .filter((b) => b.type === 'heading1' || b.type === 'heading2' || b.type === 'heading3')
    .map((b) => ({
      id: b.id,
      text: b.content,
      level: b.type === 'heading1' ? 1 : b.type === 'heading2' ? 2 : 3,
    }));

  const copyCode = (code: string, id: string) => {
    navigator.clipboard.writeText(code);
    setCopiedCodeId(id);
    setTimeout(() => setCopiedCodeId(null), 2000);
  };

  const copyPageLink = () => {
    navigator.clipboard.writeText(window.location.href);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2000);
  };

  const scrollToHeading = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  // Lock body scroll on mount
  React.useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prev;
    };
  }, []);

  return (
    <div
      data-lenis-prevent
      style={{
        backgroundColor: themeConfig.bg,
        color: themeConfig.text,
      }}
      className="fixed inset-0 z-50 overflow-y-auto overscroll-contain flex flex-col font-sans transition-colors duration-200 select-text"
    >
      {/* Sticky Reader Top Bar */}
      <header
        style={{
          backgroundColor: themeConfig.cardBg,
          borderColor: themeConfig.border,
        }}
        className="sticky top-0 z-40 h-14 border-b px-4 flex items-center justify-between backdrop-blur-md"
      >
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onBack}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border border-neutral-700/60 hover:bg-neutral-800 transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>All Blogs</span>
          </button>

          <div className="h-4 w-[1px] bg-neutral-700 mx-1" />

          <span className="text-xs font-medium truncate max-w-[200px] sm:max-w-[360px] text-neutral-400">
            {blog.title}
          </span>
        </div>

        {/* Right tools: Theme Switcher, Star, Share, Edit */}
        <div className="flex items-center gap-2.5">
          {/* Theme Switcher */}
          <div className="flex items-center gap-1.5 bg-neutral-900/80 px-2 py-1 rounded-lg border border-neutral-700/70 text-xs">
            <Palette className="w-3.5 h-3.5 text-neutral-400" />
            <select
              value={currentTheme}
              onChange={(e) => setCurrentTheme(e.target.value as BlogTheme)}
              className="bg-transparent text-xs text-neutral-200 focus:outline-none cursor-pointer"
            >
              <option value="dark" className="bg-neutral-900 text-neutral-200">ReCall Dark</option>
              <option value="light" className="bg-neutral-900 text-neutral-200">Clean Light</option>
              <option value="midnight" className="bg-neutral-900 text-neutral-200">Midnight OLED</option>
              <option value="sepia" className="bg-neutral-900 text-neutral-200">Vintage Sepia</option>
              <option value="minimal" className="bg-neutral-900 text-neutral-200">Minimal Focus</option>
            </select>
          </div>

          {/* Star Favorite */}
          {blog.id && onToggleFavorite && (
            <button
              type="button"
              onClick={() => {
                setIsFavorite(!isFavorite);
                onToggleFavorite(blog.id!);
              }}
              className={`p-1.5 rounded-lg border border-neutral-700/60 hover:bg-neutral-800 transition-colors ${
                isFavorite ? 'text-amber-400 border-amber-600/50' : 'text-neutral-400'
              }`}
              title="Star this blog"
            >
              <Star className="w-4 h-4 fill-current" />
            </button>
          )}

          {/* Share Link */}
          <button
            type="button"
            onClick={copyPageLink}
            className="p-1.5 rounded-lg border border-neutral-700/60 hover:bg-neutral-800 text-neutral-400 hover:text-white transition-colors"
            title="Copy share link"
          >
            {copiedLink ? <Check className="w-4 h-4 text-emerald-400" /> : <Share2 className="w-4 h-4" />}
          </button>

          {/* Edit Blog Button */}
          <button
            type="button"
            onClick={() => onEdit(blog)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-emerald-500 hover:bg-emerald-400 text-black transition-all shadow-sm"
          >
            <Edit3 className="w-3.5 h-3.5" />
            <span>Edit Article</span>
          </button>
        </div>
      </header>

      {/* Reader Layout: Article Body + Table of Contents */}
      <div className="flex-1 w-full max-w-5xl mx-auto px-6 py-12 flex gap-8">
        {/* Main Article Content */}
        <article className="flex-1 min-w-0 max-w-3xl">
          {/* Header Metadata */}
          <div className="mb-10 pb-8 border-b" style={{ borderColor: themeConfig.border }}>
            <div className="flex items-center gap-2 mb-4">
              <span className="px-2.5 py-0.5 rounded-full text-[11px] font-mono uppercase bg-neutral-800 text-neutral-300 border border-neutral-700">
                {blog.category || 'Engineering'}
              </span>
              {blog.savingsPercentage && blog.savingsPercentage > 0 ? (
                <span className="flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-mono text-emerald-400 bg-emerald-950/60 border border-emerald-800/60">
                  <Sparkles className="w-3 h-3" />
                  <span>{blog.savingsPercentage.toFixed(0)}% GZIP Saved</span>
                </span>
              ) : null}
            </div>

            <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight leading-tight mb-6">
              {blog.title}
            </h1>

            {/* Author Attribution and Article Details */}
            <div className="flex flex-wrap items-center gap-4 text-xs" style={{ color: themeConfig.textMuted }}>
              <div className="flex items-center gap-2">
                <div className="w-6 h-6 rounded-full bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center text-emerald-400 font-bold text-[11px]">
                  {blog.author ? blog.author[0].toUpperCase() : 'R'}
                </div>
                <span className="font-semibold text-neutral-200">Written by @{blog.author || 'Recall4224'}</span>
              </div>

              <span>•</span>

              <div className="flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5" />
                <span>{blog.readTime || '3 min read'}</span>
              </div>

              <span>•</span>

              <div className="flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5" />
                <span>
                  {blog.createdAt
                    ? new Date(blog.createdAt).toLocaleDateString(undefined, {
                        year: 'numeric',
                        month: 'short',
                        day: 'numeric',
                      })
                    : 'Recently written'}
                </span>
              </div>
            </div>
          </div>

          {/* Render Blocks */}
          <div className="space-y-4 text-base leading-relaxed pb-32">
            {blog.blocks.map((block) => {
              switch (block.type) {
                case 'paragraph':
                  return (
                    <p key={block.id} className="text-base leading-relaxed whitespace-pre-wrap">
                      {block.content}
                    </p>
                  );

                case 'heading1':
                  return (
                    <h1
                      id={block.id}
                      key={block.id}
                      className="text-3xl font-bold tracking-tight pt-6 pb-2 border-b"
                      style={{ borderColor: themeConfig.border }}
                    >
                      {block.content}
                    </h1>
                  );

                case 'heading2':
                  return (
                    <h2
                      id={block.id}
                      key={block.id}
                      className="text-2xl font-semibold tracking-tight pt-5 pb-1"
                    >
                      {block.content}
                    </h2>
                  );

                case 'heading3':
                  return (
                    <h3 id={block.id} key={block.id} className="text-xl font-semibold pt-4">
                      {block.content}
                    </h3>
                  );

                case 'heading4':
                  return (
                    <h4 id={block.id} key={block.id} className="text-lg font-medium pt-3">
                      {block.content}
                    </h4>
                  );

                case 'bulletList':
                  return (
                    <div key={block.id} className="flex items-start gap-2.5 pl-2">
                      <span className="text-lg leading-none text-neutral-400">•</span>
                      <span>{block.content}</span>
                    </div>
                  );

                case 'numberedList':
                  return (
                    <div key={block.id} className="flex items-start gap-2.5 pl-2">
                      <span className="font-mono text-sm leading-6 text-neutral-400">•</span>
                      <span>{block.content}</span>
                    </div>
                  );

                case 'todoList':
                  return (
                    <div key={block.id} className="flex items-start gap-2.5 pl-2">
                      <input
                        type="checkbox"
                        checked={block.checked || false}
                        readOnly
                        className="mt-1 w-4 h-4 rounded border-neutral-700 bg-neutral-900 text-emerald-500"
                      />
                      <span className={block.checked ? 'line-through text-neutral-500' : ''}>
                        {block.content}
                      </span>
                    </div>
                  );

                case 'code':
                  return (
                    <div
                      key={block.id}
                      className="my-4 rounded-xl border border-neutral-800 bg-[#0d0d0e] overflow-hidden shadow-lg"
                    >
                      <div className="flex items-center justify-between px-4 py-2 bg-[#141416] border-b border-neutral-800 text-xs">
                        <div className="flex items-center gap-2">
                          <Code2 className="w-3.5 h-3.5 text-amber-400" />
                          <span className="font-mono uppercase text-neutral-300 font-semibold text-[11px]">
                            {block.language || 'code'}
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() => copyCode(block.content, block.id)}
                          className="flex items-center gap-1.5 px-2 py-1 rounded bg-neutral-800 hover:bg-neutral-700 text-neutral-300 text-xs transition-colors"
                        >
                          {copiedCodeId === block.id ? (
                            <>
                              <Check className="w-3.5 h-3.5 text-emerald-400" />
                              <span className="text-emerald-400">Copied</span>
                            </>
                          ) : (
                            <>
                              <Copy className="w-3.5 h-3.5" />
                              <span>Copy</span>
                            </>
                          )}
                        </button>
                      </div>
                      <pre className="p-4 font-mono text-sm leading-relaxed text-emerald-400 overflow-x-auto selection:bg-emerald-950">
                        <code>{block.content}</code>
                      </pre>
                    </div>
                  );

                case 'callout':
                  return (
                    <div
                      key={block.id}
                      className="my-4 flex items-start gap-3 p-4 rounded-xl border border-neutral-800 bg-neutral-900/60 shadow-sm"
                    >
                      <span className="text-xl select-none">💡</span>
                      <div className="text-sm leading-relaxed text-neutral-200">
                        {block.content}
                      </div>
                    </div>
                  );

                case 'quote':
                  return (
                    <blockquote
                      key={block.id}
                      className="my-4 border-l-4 border-neutral-600 pl-4 py-1 italic text-neutral-300"
                    >
                      {block.content}
                    </blockquote>
                  );

                case 'divider':
                  return (
                    <div key={block.id} className="my-8">
                      <hr className="border-t border-neutral-800" />
                    </div>
                  );

                case 'image':
                  if (!block.content) return null;
                  return (
                    <figure key={block.id} className="my-6">
                      <div className="rounded-xl overflow-hidden border border-neutral-800 shadow-md">
                        <img
                          src={block.content}
                          alt={block.caption || 'Article illustration'}
                          className="w-full max-h-[500px] object-cover"
                          loading="lazy"
                        />
                      </div>
                      {block.caption && (
                        <figcaption className="text-center text-xs text-neutral-400 mt-2">
                          {block.caption}
                        </figcaption>
                      )}
                    </figure>
                  );

                case 'youtube':
                  if (!block.content) return null;
                  let videoId = '';
                  if (block.content.includes('v=')) {
                    videoId = block.content.split('v=')[1]?.split('&')[0] || '';
                  } else if (block.content.includes('youtu.be/')) {
                    videoId = block.content.split('youtu.be/')[1]?.split('?')[0] || '';
                  }
                  return (
                    <div key={block.id} className="my-6 aspect-video rounded-xl overflow-hidden border border-neutral-800 shadow-md">
                      <iframe
                        src={`https://www.youtube.com/embed/${videoId}`}
                        title="YouTube Video"
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                        allowFullScreen
                        className="w-full h-full border-0"
                      />
                    </div>
                  );

                case 'drivePdf':
                  if (!block.content) return null;
                  return (
                    <div
                      key={block.id}
                      className="my-4 flex items-center justify-between p-4 rounded-xl border border-neutral-800 bg-neutral-900/60"
                    >
                      <div className="flex items-center gap-3 truncate">
                        <div className="p-2 rounded-lg bg-blue-950/60 border border-blue-800/60 text-blue-400">
                          <ExternalLink className="w-5 h-5" />
                        </div>
                        <div className="truncate">
                          <div className="font-medium text-sm text-neutral-200 truncate">
                            Attached Resource / Drive Document
                          </div>
                          <div className="text-xs text-neutral-400 truncate">{block.content}</div>
                        </div>
                      </div>
                      <a
                        href={block.content}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold shrink-0 transition-colors"
                      >
                        <span>View Document</span>
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    </div>
                  );

                default:
                  return null;
              }
            })}
          </div>
        </article>

        {/* Interactive Sticky Table of Contents (Right sidebar on desktop) */}
        {headings.length > 0 && (
          <aside className="hidden lg:block w-64 shrink-0">
            <div className="sticky top-24 p-4 rounded-xl border border-neutral-800/80 bg-neutral-900/40 backdrop-blur-md">
              <div className="flex items-center gap-2 mb-3 pb-2 border-b border-neutral-800 text-xs font-semibold uppercase tracking-wider text-neutral-400">
                <List className="w-3.5 h-3.5" />
                <span>On This Page</span>
              </div>
              <nav className="space-y-1.5 text-xs">
                {headings.map((h) => (
                  <button
                    key={h.id}
                    type="button"
                    onClick={() => scrollToHeading(h.id)}
                    className={`block w-full text-left truncate py-1 transition-colors hover:text-white ${
                      h.level === 1
                        ? 'font-medium text-neutral-300'
                        : h.level === 2
                        ? 'pl-3 text-neutral-400'
                        : 'pl-6 text-neutral-500'
                    }`}
                  >
                    {h.text || 'Untitled Section'}
                  </button>
                ))}
              </nav>
            </div>
          </aside>
        )}
      </div>
    </div>
  );
};
