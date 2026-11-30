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
  List,
} from 'lucide-react';
import { BlogDocument } from './blogTypes';
import { ThemeToggle } from '@/components/common/ThemeToggle';
import { toast } from '@/components/common/Toast';
import { authApi } from '@/services/authApi';

interface BlogReaderProps {
  blog: BlogDocument;
  onBack: () => void;
  onEdit: (blog: BlogDocument) => void;
  onToggleFavorite?: (id: number) => void;
  onRequireLogin?: () => void;
}

export const BlogReader: React.FC<BlogReaderProps> = ({
  blog,
  onBack,
  onEdit,
  onToggleFavorite,
  onRequireLogin,
}) => {
  const [copiedCodeId, setCopiedCodeId] = useState<string | null>(null);
  const [copiedLink, setCopiedLink] = useState(false);
  const [isFavorite, setIsFavorite] = useState(blog.isFavorite || false);

  // Lock body scroll on mount
  React.useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prev;
    };
  }, []);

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
    toast.info('Code Copied', 'Snippet copied to clipboard');
    setTimeout(() => setCopiedCodeId(null), 2000);
  };

  const copyPageLink = () => {
    navigator.clipboard.writeText(window.location.href);
    setCopiedLink(true);
    toast.info('Link Copied', 'Article URL copied to clipboard');
    setTimeout(() => setCopiedLink(false), 2000);
  };

  const scrollToHeading = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <div
      data-lenis-prevent
      className="fixed inset-0 z-50 overflow-y-auto overscroll-contain flex flex-col font-sans bg-ground text-ink select-text transition-colors duration-200"
    >
      {/* Sticky Reader Top Bar */}
      <header className="sticky top-0 z-40 h-14 border-b border-ink-hairline bg-ground/90 px-4 sm:px-6 flex items-center justify-between backdrop-blur-md shrink-0">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onBack}
            className="tech-pill flex items-center gap-1.5 hover:bg-ink hover:text-ground cursor-pointer transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>/ all-blogs</span>
          </button>

          <div className="h-4 w-[1px] bg-ink-hairline mx-1" />

          <span className="text-xs font-mono font-medium truncate max-w-[180px] sm:max-w-[320px] text-ink-quiet">
            {blog.title}
          </span>
        </div>

        {/* Right tools: ThemeToggle, Star, Share, Edit */}
        <div className="flex items-center gap-2">
          {/* Universal Theme Toggle */}
          <ThemeToggle />

          {/* Star Favorite */}
          {blog.id && onToggleFavorite && (
            <button
              type="button"
              onClick={() => {
                if (!authApi.isAuthenticated()) {
                  toast.warning('Authentication Required', 'Please log in to star articles.');
                  if (onRequireLogin) onRequireLogin();
                  return;
                }
                setIsFavorite(!isFavorite);
                onToggleFavorite(blog.id!);
              }}
              className={`p-1.5 rounded border border-ink-hairline hover:bg-light transition-colors cursor-pointer ${
                isFavorite ? 'text-amber-500 border-amber-500 font-bold' : 'text-ink-quiet hover:text-ink'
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
            className="p-1.5 rounded border border-ink-hairline hover:bg-light text-ink-quiet hover:text-ink transition-colors cursor-pointer"
            title="Copy share link"
          >
            {copiedLink ? <Check className="w-4 h-4 text-emerald-500" /> : <Share2 className="w-4 h-4" />}
          </button>

          {/* Edit Blog Button */}
          <button
            type="button"
            onClick={() => {
              if (!authApi.isAuthenticated()) {
                toast.warning('Authentication Required', 'Please log in to edit this article.');
                if (onRequireLogin) onRequireLogin();
                return;
              }
              onEdit(blog);
            }}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-semibold bg-ink text-ground hover:bg-neutral-800 transition-all shadow-sm cursor-pointer"
          >
            <Edit3 className="w-3.5 h-3.5" />
            <span>Edit Article</span>
          </button>
        </div>
      </header>

      {/* Reader Layout: Article Body + Table of Contents */}
      <div className="flex-1 w-full max-w-5xl mx-auto px-6 sm:px-10 py-12 flex gap-10">
        {/* Main Article Content */}
        <article className="flex-1 min-w-0 max-w-3xl">
          {/* Header Metadata */}
          <div className="mb-10 pb-8 border-b border-ink-hairline">
            {/* Optional Cover Banner */}
            {blog.coverImageUrl && (
              <div className="w-full h-56 sm:h-72 rounded-xl overflow-hidden border border-ink-hairline mb-8 shadow-sm">
                <img
                  src={blog.coverImageUrl}
                  alt={blog.title}
                  className="w-full h-full object-cover"
                  onError={(e) => {
                    (e.target as HTMLImageElement).src =
                      'https://images.unsplash.com/photo-1555066931-4365d14bab8c?q=80&w=1200';
                  }}
                />
              </div>
            )}

            <div className="flex items-center gap-2 mb-4">
              <span className="px-2 py-0.5 rounded text-[11px] font-mono uppercase bg-light text-ink border border-ink-hairline">
                {blog.category || 'General'}
              </span>
              {blog.savingsPercentage && blog.savingsPercentage > 0 ? (
                <span className="flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-mono text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 border border-emerald-500/30">
                  <Sparkles className="w-3 h-3" />
                  <span>{blog.savingsPercentage.toFixed(0)}% GZIP Saved</span>
                </span>
              ) : null}
            </div>

            <div className="flex items-start gap-3.5 mb-6">
              {blog.icon && <span className="text-4xl select-none shrink-0 pt-1">{blog.icon}</span>}
              <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight leading-tight text-ink flex-1">
                {blog.title}
              </h1>
            </div>

            {/* Document Summary Lead */}
            {blog.summary && (
              <p className="text-base sm:text-lg text-ink-quiet italic font-sans mb-6 leading-relaxed border-l-2 border-ink pl-4 py-1">
                {blog.summary}
              </p>
            )}

            {/* Author Attribution and Article Details */}
            <div className="flex flex-wrap items-center gap-3 text-xs text-ink-quiet font-mono">
              <div className="flex items-center gap-2">
                <div className="w-6 h-6 rounded-full bg-ink text-ground flex items-center justify-center font-bold text-[11px]">
                  {blog.author ? blog.author[0].toUpperCase() : 'G'}
                </div>
                <span className="font-semibold text-ink">Written by @{blog.author || 'Guest'}</span>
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

            {/* Document Tags */}
            {blog.tags && blog.tags.trim() && (
              <div className="flex flex-wrap items-center gap-1.5 mt-4">
                {blog.tags
                  .split(',')
                  .map((t) => t.trim())
                  .filter(Boolean)
                  .map((tag) => (
                    <span
                      key={tag}
                      className="px-2 py-0.5 rounded text-[11px] font-mono bg-light text-ink-quiet border border-ink-hairline"
                    >
                      #{tag}
                    </span>
                  ))}
              </div>
            )}
          </div>

          {/* Render Blocks */}
          <div className="space-y-4 text-base leading-relaxed pb-32">
            {blog.blocks.map((block) => {
              switch (block.type) {
                case 'paragraph':
                  return (
                    <p key={block.id} className="text-base leading-relaxed text-ink whitespace-pre-wrap font-sans">
                      {block.content}
                    </p>
                  );

                case 'heading1':
                  return (
                    <h1
                      id={block.id}
                      key={block.id}
                      className="text-3xl font-bold tracking-tight pt-6 pb-2 border-b border-ink-hairline text-ink font-sans"
                    >
                      {block.content}
                    </h1>
                  );

                case 'heading2':
                  return (
                    <h2
                      id={block.id}
                      key={block.id}
                      className="text-2xl font-semibold tracking-tight pt-5 pb-1 text-ink font-sans"
                    >
                      {block.content}
                    </h2>
                  );

                case 'heading3':
                  return (
                    <h3 id={block.id} key={block.id} className="text-xl font-semibold pt-4 text-ink font-sans">
                      {block.content}
                    </h3>
                  );

                case 'heading4':
                  return (
                    <h4 id={block.id} key={block.id} className="text-lg font-medium pt-3 text-ink font-sans">
                      {block.content}
                    </h4>
                  );

                case 'bulletList':
                  return (
                    <div key={block.id} className="flex items-start gap-2.5 pl-2">
                      <span className="text-lg leading-6 text-ink-quiet select-none">•</span>
                      <span className="text-ink font-sans">{block.content}</span>
                    </div>
                  );

                case 'numberedList':
                  return (
                    <div key={block.id} className="flex items-start gap-2.5 pl-2">
                      <span className="font-mono text-sm leading-6 text-ink-quiet select-none">•</span>
                      <span className="text-ink font-sans">{block.content}</span>
                    </div>
                  );

                case 'todoList':
                  return (
                    <div key={block.id} className="flex items-start gap-3 pl-2 py-0.5">
                      <div
                        className={`mt-1 w-4 h-4 rounded border flex items-center justify-center shrink-0 ${
                          block.checked
                            ? 'bg-ink text-ground border-ink'
                            : 'border-ink/40 bg-transparent'
                        }`}
                      >
                        {block.checked && <Check className="w-3 h-3 stroke-[3]" />}
                      </div>
                      <span className={`font-sans ${block.checked ? 'line-through text-ink-quiet' : 'text-ink'}`}>
                        {block.content}
                      </span>
                    </div>
                  );

                case 'code':
                  return (
                    <div
                      key={block.id}
                      className="my-4 rounded-lg border border-ink-hairline bg-[#0e0e11] text-neutral-100 overflow-hidden shadow-sm"
                    >
                      <div className="flex items-center justify-between px-4 py-2 bg-[#16161b] border-b border-ink-hairline text-xs font-mono">
                        <div className="flex items-center gap-2">
                          <Code2 className="w-3.5 h-3.5 text-amber-400" />
                          <span className="uppercase text-neutral-300 font-semibold text-[11px]">
                            {block.language || 'code'}
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() => copyCode(block.content, block.id)}
                          className="flex items-center gap-1.5 px-2 py-1 rounded bg-neutral-800 hover:bg-neutral-700 text-neutral-200 text-xs transition-colors cursor-pointer"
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
                      className="my-4 flex items-start gap-3 p-4 rounded-lg border border-ink-hairline bg-light shadow-xs"
                    >
                      <span className="text-xl select-none">💡</span>
                      <div className="text-sm leading-relaxed text-ink font-sans">
                        {block.content}
                      </div>
                    </div>
                  );

                case 'quote':
                  return (
                    <blockquote
                      key={block.id}
                      className="my-4 border-l-2 border-ink pl-4 py-1 italic text-ink font-sans"
                    >
                      {block.content}
                    </blockquote>
                  );

                case 'divider':
                  return (
                    <div key={block.id} className="my-8">
                      <hr className="border-t border-ink-hairline" />
                    </div>
                  );

                case 'image':
                  if (!block.content) return null;
                  return (
                    <figure key={block.id} className="my-6">
                      <div className="rounded overflow-hidden border border-ink-hairline shadow-sm">
                        <img
                          src={block.content}
                          alt={block.caption || 'Article illustration'}
                          className="w-full max-h-[500px] object-cover"
                          loading="lazy"
                        />
                      </div>
                      {block.caption && (
                        <figcaption className="text-center text-xs text-ink-quiet mt-2 font-mono">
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
                    <div key={block.id} className="my-6 aspect-video rounded overflow-hidden border border-ink-hairline shadow-sm">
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
                      className="my-4 flex items-center justify-between p-4 rounded-lg border border-ink-hairline bg-light"
                    >
                      <div className="flex items-center gap-3 truncate">
                        <div className="p-2 rounded bg-ground border border-ink-hairline text-blue-500">
                          <ExternalLink className="w-4 h-4" />
                        </div>
                        <div className="truncate">
                          <div className="font-semibold text-sm text-ink truncate font-mono">
                            Attached Resource / Drive Document
                          </div>
                          <div className="text-xs text-ink-quiet truncate font-mono">{block.content}</div>
                        </div>
                      </div>
                      <a
                        href={block.content}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-1.5 px-3 py-1.5 rounded bg-ink text-ground text-xs font-semibold shrink-0 hover:bg-neutral-800 transition-colors"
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
          <aside className="hidden lg:block w-64 shrink-0 font-mono">
            <div className="sticky top-24 p-4 rounded-lg border border-ink-hairline bg-light shadow-xs">
              <div className="flex items-center gap-2 mb-3 pb-2 border-b border-ink-hairline text-xs font-semibold uppercase tracking-wider text-ink-quiet">
                <List className="w-3.5 h-3.5" />
                <span>On This Page</span>
              </div>
              <nav className="space-y-1.5 text-xs">
                {headings.map((h) => (
                  <button
                    key={h.id}
                    type="button"
                    onClick={() => scrollToHeading(h.id)}
                    className={`block w-full text-left truncate py-1 transition-colors hover:text-ink cursor-pointer ${
                      h.level === 1
                        ? 'font-bold text-ink'
                        : h.level === 2
                        ? 'pl-3 text-ink-quiet'
                        : 'pl-6 text-ink-quiet/70'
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
