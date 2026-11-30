import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  ArrowLeft,
  Eye,
  Save,
  Check,
  Loader2,
  Trash2,
  Plus,
  GripVertical,
  Sparkles,
  ExternalLink,
  Code2,
  AlertCircle,
  Play,
  FileText,
  Copy,
  Image as ImageIcon,
  Tag,
  AlignLeft,
  Star,
  X,
  Lock,
} from 'lucide-react';
import { BlogBlock, BlogDocument, BlockType } from './blogTypes';
import { BlogSlashMenu, SlashMenuItem } from './BlogSlashMenu';
import { BlogSelectionToolbar } from './BlogSelectionToolbar';
import { ThemeToggle } from '@/components/common/ThemeToggle';
import { toast } from '@/components/common/Toast';
import { api } from '../../services/api';
import { authApi } from '@/services/authApi';

interface BlogEditorProps {
  initialBlog?: BlogDocument | null;
  onBack: () => void;
  onPreview: (doc: BlogDocument) => void;
  onSaved?: (doc: BlogDocument) => void;
  onRequireLogin?: () => void;
}

const SUPPORTED_LANGUAGES = [
  'java',
  'python',
  'typescript',
  'javascript',
  'sql',
  'cpp',
  'go',
  'rust',
  'bash',
  'json',
  'html',
];

export const BlogEditor: React.FC<BlogEditorProps> = ({
  initialBlog,
  onBack,
  onPreview,
  onSaved,
  onRequireLogin,
}) => {
  const currentUser = authApi.getStoredUser();
  const defaultAuthor = initialBlog?.author || currentUser?.username || 'Guest';

  const [docId, setDocId] = useState<number | undefined>(initialBlog?.id);
  const [title, setTitle] = useState(initialBlog?.title || '');
  const [category, setCategory] = useState(initialBlog?.category || 'General');
  const [author, setAuthor] = useState(defaultAuthor);
  const [summary, setSummary] = useState(initialBlog?.summary || '');
  const [coverImageUrl, setCoverImageUrl] = useState(initialBlog?.coverImageUrl || '');
  const [icon, setIcon] = useState(initialBlog?.icon || '📝');
  const [tags, setTags] = useState(initialBlog?.tags || '');
  const [isFavorite, setIsFavorite] = useState(initialBlog?.isFavorite || false);

  const [showCoverInput, setShowCoverInput] = useState(false);
  const [showIconPicker, setShowIconPicker] = useState(false);
  const [showSummaryInput, setShowSummaryInput] = useState(Boolean(initialBlog?.summary));
  const [showTagsInput, setShowTagsInput] = useState(Boolean(initialBlog?.tags));

  const [availableCategories, setAvailableCategories] = useState<string[]>([]);
  const [blocks, setBlocks] = useState<BlogBlock[]>(
    initialBlog?.blocks && initialBlog.blocks.length > 0
      ? initialBlog.blocks
      : [
          {
            id: 'block-1',
            type: 'paragraph',
            content: '',
          },
        ]
  );

  // Sync state when initialBlog prop changes (e.g. clicking different blogs or New Blog)
  useEffect(() => {
    if (initialBlog) {
      setDocId(initialBlog.id);
      setTitle(initialBlog.title || '');
      setCategory(initialBlog.category || 'General');
      setAuthor(initialBlog.author || currentUser?.username || 'Guest');
      setSummary(initialBlog.summary || '');
      setCoverImageUrl(initialBlog.coverImageUrl || '');
      setIcon(initialBlog.icon || '📝');
      setTags(initialBlog.tags || '');
      setIsFavorite(Boolean(initialBlog.isFavorite));
      setShowSummaryInput(Boolean(initialBlog.summary));
      setShowTagsInput(Boolean(initialBlog.tags));
      if (initialBlog.blocks && initialBlog.blocks.length > 0) {
        setBlocks(initialBlog.blocks);
      } else {
        setBlocks([{ id: `block-${Date.now()}`, type: 'paragraph', content: '' }]);
      }
      setSaveStatus('saved');
    } else {
      setDocId(undefined);
      setTitle('');
      setCategory('General');
      setAuthor(currentUser?.username || 'Guest');
      setSummary('');
      setCoverImageUrl('');
      setIcon('📝');
      setTags('');
      setIsFavorite(false);
      setShowSummaryInput(false);
      setShowTagsInput(false);
      setShowCoverInput(false);
      setBlocks([{ id: `block-${Date.now()}`, type: 'paragraph', content: '' }]);
      setSaveStatus('saved');
    }
  }, [initialBlog]);

  // Load active categories dynamically from database
  useEffect(() => {
    let isMounted = true;
    api.getCategories().then((cats) => {
      if (isMounted && cats && cats.length > 0) {
        setAvailableCategories(cats.map((c) => c.name));
      }
    }).catch((err) => {
      console.warn('Failed to load categories in editor:', err);
    });
    return () => {
      isMounted = false;
    };
  }, []);

  // Save status: 'saved' | 'unsaved' | 'saving' | 'error' (auto-save disabled)
  const [saveStatus, setSaveStatus] = useState<'idle' | 'saving' | 'saved' | 'unsaved' | 'error'>('saved');
  const [rawSize, setRawSize] = useState<number>(0);
  const [compressedSize, setCompressedSize] = useState<number>(0);

  // Slash menu state
  const [slashMenuOpen, setSlashMenuOpen] = useState(false);
  const [slashQuery, setSlashQuery] = useState('');
  const [activeBlockId, setActiveBlockId] = useState<string | null>(null);
  const [menuPosition, setMenuPosition] = useState({ top: 0, left: 0 });

  // Text selection toolbar state
  const [selectionPos, setSelectionPos] = useState<{ top: number; left: number } | null>(null);

  const blockRefs = useRef<{ [key: string]: HTMLTextAreaElement | null }>({});
  const titleInputRef = useRef<HTMLInputElement>(null);

  // Lock body scroll and auto-focus title on mount
  useEffect(() => {
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    if (!initialBlog && titleInputRef.current) {
      titleInputRef.current.focus();
    }

    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [initialBlog]);

  // Auto-resize textarea heights
  const adjustHeight = (el: HTMLTextAreaElement | null) => {
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = `${el.scrollHeight}px`;
  };

  // Calculate live byte sizes and compression savings
  useEffect(() => {
    const rawContent = JSON.stringify({ title, blocks });
    const bytes = new TextEncoder().encode(rawContent).length;
    setRawSize(bytes);
    const estimatedCompressed = Math.max(80, Math.round(bytes * 0.22));
    setCompressedSize(estimatedCompressed);
  }, [title, blocks]);

  // Manual save function (Auto-save disabled - user explicit save only)
  const triggerSave = useCallback(
    async (isManual: boolean = true) => {
      if (!currentUser && !authApi.isAuthenticated()) {
        if (isManual) {
          toast.warning('Authentication Required', 'Please log in to save or publish blogs.');
          if (onRequireLogin) onRequireLogin();
        }
        setSaveStatus('unsaved');
        return;
      }

      const hasContent = title.trim() || blocks.some((b) => b.content.trim());
      if (!hasContent) {
        if (isManual) {
          toast.info('Nothing to Save', 'Please add a title or some text first');
        }
        return;
      }

      setSaveStatus('saving');
      try {
        const contentJson = JSON.stringify(blocks);
        const wordCount = blocks.reduce(
          (acc, b) => acc + (b.content ? b.content.split(/\s+/).filter(Boolean).length : 0),
          0
        );
        const readTime = `${Math.max(1, Math.ceil(wordCount / 200))} min read`;
        const autoSummary = summary.trim() || (
          blocks.find((b) => b.content && b.content.trim())?.content.trim().slice(0, 160) || ''
        );

        const payload = {
          title: title.trim() || 'Untitled Document',
          summary: autoSummary,
          author: author.trim() || 'Guest',
          coverImageUrl: coverImageUrl.trim() || undefined,
          icon: icon.trim() || '📝',
          theme: 'dark',
          category: category.trim() || 'General',
          tags: tags.trim(),
          isFavorite,
          wordCount,
          readTime,
          content: contentJson,
        };

        if (docId) {
          const updated = await api.updateBlog(docId, payload);
          setSaveStatus('saved');
          if (onSaved) {
            onSaved({
              ...updated,
              theme: 'dark',
              blocks,
            });
          }
          if (isManual) {
            toast.success('Document Saved', 'All fields and compressed blocks saved in database');
          }
        } else {
          const created = await api.createBlog(payload);
          setDocId(created.id);
          setSaveStatus('saved');
          if (onSaved) {
            onSaved({
              ...created,
              theme: 'dark',
              blocks,
            });
          }
          if (isManual) {
            toast.success('Document Created', 'Saved and compressed in PostgreSQL database');
          }
        }
      } catch (err) {
        console.error('Save error:', err);
        setSaveStatus('error');
        if (isManual) {
          toast.error('Save Failed', 'Could not save blog document to server');
        }
      }
    },
    [docId, title, author, category, summary, coverImageUrl, icon, tags, isFavorite, blocks, onSaved]
  );

  // Keyboard shortcut Ctrl+S / Cmd+S to save manually
  useEffect(() => {
    const handleGlobalSaveKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') {
        e.preventDefault();
        triggerSave(true);
      }
    };
    window.addEventListener('keydown', handleGlobalSaveKey);
    return () => window.removeEventListener('keydown', handleGlobalSaveKey);
  }, [triggerSave]);

  // Selection toolbar tracking
  useEffect(() => {
    const handleSelectionChange = () => {
      const selection = window.getSelection();
      if (!selection || selection.isCollapsed || selection.rangeCount === 0) {
        setSelectionPos(null);
        return;
      }
      const text = selection.toString().trim();
      if (!text) {
        setSelectionPos(null);
        return;
      }
      const range = selection.getRangeAt(0);
      const rect = range.getBoundingClientRect();
      if (rect.width > 0) {
        setSelectionPos({
          top: rect.top,
          left: rect.left + rect.width / 2 - 80,
        });
      }
    };

    document.addEventListener('selectionchange', handleSelectionChange);
    return () => document.removeEventListener('selectionchange', handleSelectionChange);
  }, []);

  const handleFormat = (command: string, value: string = '') => {
    document.execCommand(command, false, value);
  };

  // Block management
  const updateBlock = (id: string, updates: Partial<BlogBlock>) => {
    setBlocks((prev) =>
      prev.map((b) => (b.id === id ? { ...b, ...updates } : b))
    );
    setSaveStatus('unsaved');
  };

  const addBlockAfter = (targetId: string, newType: BlockType = 'paragraph', defaultContent: string = '') => {
    const newBlock: BlogBlock = {
      id: `block-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
      type: newType,
      content: defaultContent,
      language: newType === 'code' ? 'java' : undefined,
    };
    setBlocks((prev) => {
      const idx = prev.findIndex((b) => b.id === targetId);
      if (idx === -1) return [...prev, newBlock];
      const next = [...prev];
      next.splice(idx + 1, 0, newBlock);
      return next;
    });
    setSaveStatus('unsaved');

    setTimeout(() => {
      const el = blockRefs.current[newBlock.id];
      if (el) {
        el.focus();
        adjustHeight(el);
      }
    }, 50);
  };

  const removeBlock = (id: string) => {
    if (blocks.length <= 1) {
      updateBlock(id, { type: 'paragraph', content: '' });
      return;
    }
    const idx = blocks.findIndex((b) => b.id === id);
    const prevBlock = idx > 0 ? blocks[idx - 1] : blocks[idx + 1];
    setBlocks((prev) => prev.filter((b) => b.id !== id));
    setSaveStatus('unsaved');

    if (prevBlock) {
      setTimeout(() => {
        const el = blockRefs.current[prevBlock.id];
        if (el) {
          el.focus();
          adjustHeight(el);
        }
      }, 50);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>, block: BlogBlock, _index: number) => {
    // Enter key creates a new block below
    if (e.key === 'Enter' && !e.shiftKey && block.type !== 'code') {
      e.preventDefault();
      const listTypes: BlockType[] = ['bulletList', 'numberedList', 'todoList'];
      const nextType = listTypes.includes(block.type) && block.content.trim() ? block.type : 'paragraph';
      addBlockAfter(block.id, nextType);
    }
    // Backspace on empty block removes it or turns list/heading back into paragraph
    else if (e.key === 'Backspace' && block.content === '') {
      e.preventDefault();
      if (block.type !== 'paragraph') {
        updateBlock(block.id, { type: 'paragraph' });
      } else if (blocks.length > 1) {
        removeBlock(block.id);
      }
    }
    // Slash command trigger
    else if (e.key === '/' && block.content === '') {
      e.preventDefault();
      const el = blockRefs.current[block.id];
      if (el) {
        const rect = el.getBoundingClientRect();
        setMenuPosition({
          top: rect.bottom + window.scrollY + 6,
          left: rect.left,
        });
        setActiveBlockId(block.id);
        setSlashQuery('');
        setSlashMenuOpen(true);
      }
    }
    // Tab key in code block inserts 2 spaces
    else if (e.key === 'Tab' && block.type === 'code') {
      e.preventDefault();
      const target = e.currentTarget;
      const start = target.selectionStart;
      const end = target.selectionEnd;
      const val = target.value;
      const newVal = val.substring(0, start) + '  ' + val.substring(end);
      updateBlock(block.id, { content: newVal });
      setTimeout(() => {
        target.selectionStart = target.selectionEnd = start + 2;
      }, 0);
    }
  };

  const handleSlashSelect = (item: SlashMenuItem) => {
    if (!activeBlockId) return;
    updateBlock(activeBlockId, {
      type: item.type,
      content: item.defaultContent || '',
      language: item.language || (item.type === 'code' ? 'java' : undefined),
    });
    setSlashMenuOpen(false);

    setTimeout(() => {
      const el = blockRefs.current[activeBlockId];
      if (el) {
        el.focus();
        adjustHeight(el);
      }
    }, 50);
  };

  const currentSavingsPct = rawSize > 0 ? Math.round(((rawSize - compressedSize) / rawSize) * 100) : 0;
  const wordCount = blocks.reduce(
    (acc, b) => acc + (b.content ? b.content.split(/\s+/).filter(Boolean).length : 0),
    0
  );

  const handleBack = () => {
    if (saveStatus === 'unsaved') {
      if (window.confirm('You have unsaved changes. Exit without saving?')) {
        onBack();
      }
    } else {
      onBack();
    }
  };

  return (
    <div
      data-lenis-prevent
      className="fixed inset-0 z-50 overflow-y-auto overscroll-contain flex flex-col font-sans bg-ground text-ink select-text transition-colors duration-200"
    >
      {/* Top Application Bar - Shared Koval SEO Header */}
      <header className="sticky top-0 z-40 h-14 border-b border-ink-hairline bg-ground/90 px-4 sm:px-6 flex items-center justify-between backdrop-blur-md shrink-0">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={handleBack}
            className="tech-pill flex items-center gap-1.5 hover:bg-ink hover:text-ground cursor-pointer transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>/ library</span>
          </button>

          <div className="h-4 w-[1px] bg-ink-hairline mx-1" />

          {/* Title breadcrumb */}
          <span className="text-xs font-mono font-medium truncate max-w-[180px] sm:max-w-[280px] text-ink-quiet">
            {title || 'Untitled Document'}
          </span>
        </div>

        {/* Right side controls: ThemeToggle, Star, Compression badge, Save Button, Preview */}
        <div className="flex items-center gap-2 sm:gap-3">
          {/* Universal Theme Toggle (Synchronized with main page) */}
          <ThemeToggle />

          {/* Guest / Not Logged In Warning Pill */}
          {!currentUser && !authApi.isAuthenticated() && (
            <button
              type="button"
              onClick={onRequireLogin}
              className="flex items-center gap-1.5 px-2.5 py-1 rounded bg-amber-500/10 border border-amber-500/40 text-amber-600 dark:text-amber-400 text-xs font-mono font-medium hover:bg-amber-500/20 transition-colors cursor-pointer"
              title="Click to log in"
            >
              <Lock className="w-3 h-3" />
              <span>Login to Save</span>
            </button>
          )}

          {/* Star Favorite Toggle */}
          <button
            type="button"
            onClick={() => {
              setIsFavorite(!isFavorite);
              setSaveStatus('unsaved');
            }}
            className={`p-1.5 rounded border border-ink-hairline hover:bg-light transition-colors cursor-pointer ${
              isFavorite ? 'text-amber-500 border-amber-500' : 'text-ink-quiet hover:text-ink'
            }`}
            title={isFavorite ? 'Starred article ⭐' : 'Star article'}
          >
            <Star className={`w-3.5 h-3.5 ${isFavorite ? 'fill-current' : ''}`} />
          </button>

          {/* Claim-Check Compression Badge */}
          <div
            title={`Database GZIP Storage: Raw ${rawSize} B compressed to ~${compressedSize} B via GZIP`}
            className="hidden sm:flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-mono bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30"
          >
            <Sparkles className="w-3 h-3" />
            <span>{currentSavingsPct}% GZIP Saved</span>
          </div>

          {/* Prominent Manual Save Button with dynamic state */}
          <button
            type="button"
            onClick={() => triggerSave(true)}
            disabled={saveStatus === 'saving'}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-semibold transition-all cursor-pointer shadow-sm ${
              saveStatus === 'unsaved'
                ? 'bg-amber-500 text-black hover:bg-amber-400 font-bold ring-2 ring-amber-400/40 animate-pulse'
                : saveStatus === 'saving'
                ? 'bg-light border border-ink-hairline text-ink-quiet opacity-70 cursor-wait'
                : saveStatus === 'error'
                ? 'bg-red-500/10 text-red-500 border border-red-500/40 hover:bg-red-500/20'
                : 'bg-light border border-ink-hairline hover:bg-ink hover:text-ground text-ink'
            }`}
            title="Save Document (Ctrl+S)"
          >
            {saveStatus === 'saving' ? (
              <>
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                <span>Saving...</span>
              </>
            ) : saveStatus === 'unsaved' ? (
              <>
                <Save className="w-3.5 h-3.5" />
                <span>Save *</span>
              </>
            ) : saveStatus === 'error' ? (
              <>
                <AlertCircle className="w-3.5 h-3.5 text-red-500" />
                <span>Retry Save</span>
              </>
            ) : (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-500" />
                <span>Saved</span>
              </>
            )}
          </button>

          {/* Full Screen Reader Preview Button */}
          <button
            type="button"
            onClick={() =>
              onPreview({
                id: docId,
                title: title.trim() || 'Untitled Document',
                summary: summary.trim() || undefined,
                author,
                coverImageUrl: coverImageUrl.trim() || undefined,
                icon: icon.trim() || '📝',
                theme: 'dark',
                category,
                tags: tags.trim(),
                isFavorite,
                blocks,
                savingsPercentage: currentSavingsPct,
                wordCount,
                readTime: `${Math.max(1, Math.ceil(wordCount / 200))} min read`,
                createdAt: initialBlog?.createdAt || new Date().toISOString(),
                updatedAt: new Date().toISOString(),
              })
            }
            className="flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-semibold bg-ink text-ground hover:bg-neutral-800 transition-all shadow-sm cursor-pointer"
          >
            <Eye className="w-3.5 h-3.5" />
            <span>Preview</span>
          </button>
        </div>
      </header>

      {/* Editor Canvas Container - Notion Clean Workspace with Proper Margin Offset */}
      <main className="flex-1 w-full max-w-3xl mx-auto px-12 sm:px-20 py-8">
        {/* Document Cover Banner */}
        {coverImageUrl ? (
          <div className="relative group/cover w-full h-48 sm:h-64 rounded-xl overflow-hidden border border-ink-hairline mb-6 shadow-sm">
            <img
              src={coverImageUrl}
              alt="Document Cover"
              className="w-full h-full object-cover"
              onError={(e) => {
                (e.target as HTMLImageElement).src = 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?q=80&w=1200';
              }}
            />
            <div className="absolute top-3 right-3 opacity-0 group-hover/cover:opacity-100 transition-opacity flex items-center gap-2 bg-ground/85 backdrop-blur-sm p-1.5 rounded-md border border-ink-hairline text-xs font-mono">
              <button
                type="button"
                onClick={() => setShowCoverInput(!showCoverInput)}
                className="px-2 py-1 rounded hover:bg-light text-ink cursor-pointer"
              >
                Change cover
              </button>
              <button
                type="button"
                onClick={() => {
                  setCoverImageUrl('');
                  setShowCoverInput(false);
                  setSaveStatus('unsaved');
                }}
                className="px-2 py-1 rounded hover:bg-red-500/10 text-red-500 cursor-pointer"
              >
                Remove
              </button>
            </div>
          </div>
        ) : null}

        {/* Cover image input box */}
        {showCoverInput && (
          <div className="mb-4 p-3 rounded-lg border border-ink-hairline bg-light flex items-center gap-2">
            <ImageIcon className="w-4 h-4 text-ink-quiet shrink-0" />
            <input
              type="text"
              value={coverImageUrl}
              onChange={(e) => {
                setCoverImageUrl(e.target.value);
                setSaveStatus('unsaved');
              }}
              placeholder="Enter cover image URL (e.g. https://images.unsplash.com/...)"
              className="flex-1 bg-ground border border-ink-hairline rounded px-2.5 py-1 text-xs text-ink focus:outline-none font-mono"
            />
            <button
              type="button"
              onClick={() => setShowCoverInput(false)}
              className="p-1 rounded text-ink-quiet hover:text-ink cursor-pointer"
            >
              <Check className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        {/* Notion Quick Action Controls */}
        <div className="flex items-center gap-3 mb-2 text-xs font-mono text-ink-quiet opacity-80 hover:opacity-100 transition-opacity">
          {!coverImageUrl && !showCoverInput && (
            <button
              type="button"
              onClick={() => setShowCoverInput(true)}
              className="hover:text-ink flex items-center gap-1 cursor-pointer"
            >
              <ImageIcon className="w-3.5 h-3.5" />
              <span>Add cover</span>
            </button>
          )}
          {!showSummaryInput && (
            <button
              type="button"
              onClick={() => setShowSummaryInput(true)}
              className="hover:text-ink flex items-center gap-1 cursor-pointer"
            >
              <AlignLeft className="w-3.5 h-3.5" />
              <span>Add summary</span>
            </button>
          )}
          {!showTagsInput && (
            <button
              type="button"
              onClick={() => setShowTagsInput(true)}
              className="hover:text-ink flex items-center gap-1 cursor-pointer"
            >
              <Tag className="w-3.5 h-3.5" />
              <span>Add tags</span>
            </button>
          )}
        </div>

        {/* Document Icon Picker */}
        <div className="relative mb-3 inline-block">
          <button
            type="button"
            onClick={() => setShowIconPicker(!showIconPicker)}
            className="text-4xl hover:scale-110 transition-transform cursor-pointer p-1 rounded hover:bg-light"
            title="Click to change document icon"
          >
            {icon || '📝'}
          </button>
          {showIconPicker && (
            <div className="absolute left-0 top-full mt-2 z-30 p-2.5 rounded-lg border border-ink-hairline bg-ground shadow-xl flex items-center gap-2">
              {['📝', '🚀', '💡', '💻', '🧠', '⚡', '⚙️', '📚', '🌐', '🔒', '🔥', '📊'].map((emo) => (
                <button
                  key={emo}
                  type="button"
                  onClick={() => {
                    setIcon(emo);
                    setShowIconPicker(false);
                    setSaveStatus('unsaved');
                  }}
                  className="text-xl p-1.5 rounded hover:bg-light cursor-pointer transition-transform hover:scale-125"
                >
                  {emo}
                </button>
              ))}
              <input
                type="text"
                value={icon}
                onChange={(e) => {
                  setIcon(e.target.value);
                  setSaveStatus('unsaved');
                }}
                placeholder="Emoji"
                maxLength={4}
                className="w-12 bg-light border border-ink-hairline rounded px-1.5 py-0.5 text-center text-sm text-ink focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setShowIconPicker(false)}
                className="p-1 rounded text-ink-quiet hover:text-ink cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          )}
        </div>

        {/* Document Header & Title */}
        <div className="mb-6">
          <input
            ref={titleInputRef}
            type="text"
            value={title}
            onChange={(e) => {
              setTitle(e.target.value);
              setSaveStatus('unsaved');
            }}
            placeholder="Scaling your ambitions"
            className="w-full text-4xl sm:text-5xl font-extrabold tracking-tight bg-transparent text-ink focus:outline-none border-none placeholder:text-ink-quiet/50 mb-3"
          />

          {/* Document Summary Input */}
          {(showSummaryInput || summary) && (
            <div className="mb-3">
              <textarea
                rows={2}
                value={summary}
                onChange={(e) => {
                  setSummary(e.target.value);
                  setSaveStatus('unsaved');
                }}
                placeholder="Add a brief summary or takeaway for this technical article..."
                className="w-full bg-light/40 border border-ink-hairline rounded-md p-2.5 text-xs text-ink focus:outline-none focus:border-ink placeholder:text-ink-quiet/50 resize-none font-sans"
              />
            </div>
          )}

          {/* Document Tags Input */}
          {(showTagsInput || tags) && (
            <div className="mb-3 flex items-center gap-2 text-xs font-mono">
              <Tag className="w-3.5 h-3.5 text-ink-quiet shrink-0" />
              <input
                type="text"
                value={tags}
                onChange={(e) => {
                  setTags(e.target.value);
                  setSaveStatus('unsaved');
                }}
                placeholder="Tags (comma-separated, e.g. spring-boot, dsa, architecture)"
                className="flex-1 bg-light/40 border border-ink-hairline rounded px-2.5 py-1 text-xs text-ink focus:outline-none focus:border-ink placeholder:text-ink-quiet/50 font-mono"
              />
            </div>
          )}

          <div className="flex flex-wrap items-center gap-3 text-xs text-ink-quiet font-mono">
            <div className="flex items-center gap-1.5">
              <span>By</span>
              <span className="font-semibold text-ink">@{author}</span>
            </div>
            <span>•</span>
            <div className="flex items-center gap-1.5">
              <input
                type="text"
                list="blog-categories-datalist"
                value={category}
                onChange={(e) => {
                  setCategory(e.target.value);
                  setSaveStatus('unsaved');
                }}
                placeholder="Category"
                className="bg-light/60 border border-ink-hairline rounded px-2.5 py-0.5 text-xs text-ink focus:outline-none focus:border-ink w-36 font-sans transition-colors placeholder:text-ink-quiet/50"
              />
              <datalist id="blog-categories-datalist">
                {Array.from(new Set(['General', ...availableCategories])).map((cat) => (
                  <option key={cat} value={cat} />
                ))}
              </datalist>
            </div>
            <span>•</span>
            <span>{wordCount} words</span>
            <span>•</span>
            <span>
              Type <kbd className="px-1.5 py-0.5 rounded bg-light border border-ink-hairline text-ink font-mono text-[10px]">/</kbd> for commands
            </span>
          </div>
        </div>

        {/* Blocks Workspace - Handles Positioned in Left Margin to Never Overlap Text */}
        <div className="space-y-2 pb-48">
          {blocks.map((block, index) => {
            return (
              <div
                key={block.id}
                className="group relative flex items-start py-0.5"
              >
                {/* Left Action Gutter - strictly placed in negative margin to the left of the block */}
                <div className="absolute right-full top-1.5 mr-2 flex items-center gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity select-none shrink-0 z-10">
                  <button
                    type="button"
                    onClick={() => addBlockAfter(block.id, 'paragraph')}
                    className="p-1 rounded hover:bg-light text-ink-quiet hover:text-ink cursor-pointer"
                    title="Add block below"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={(e) => {
                      const rect = e.currentTarget.getBoundingClientRect();
                      setMenuPosition({
                        top: rect.bottom + window.scrollY + 4,
                        left: rect.left,
                      });
                      setActiveBlockId(block.id);
                      setSlashQuery('');
                      setSlashMenuOpen(true);
                    }}
                    className="p-1 rounded hover:bg-light text-ink-quiet hover:text-ink cursor-pointer"
                    title="Change block type"
                  >
                    <GripVertical className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => removeBlock(block.id)}
                    className="p-1 rounded hover:bg-red-500/10 text-ink-quiet hover:text-red-500 cursor-pointer"
                    title="Delete block"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>

                {/* Render Block Content without any handle overlap */}
                <div className="flex-1 w-full min-w-0">
                  {/* Paragraph */}
                  {block.type === 'paragraph' && (
                    <textarea
                      ref={(el) => {
                        blockRefs.current[block.id] = el;
                        adjustHeight(el);
                      }}
                      rows={1}
                      value={block.content}
                      onChange={(e) => {
                        updateBlock(block.id, { content: e.target.value });
                        adjustHeight(e.target);
                      }}
                      onKeyDown={(e) => handleKeyDown(e, block, index)}
                      placeholder="Type '/' for commands or write freely..."
                      className="w-full bg-transparent text-ink resize-none border-none focus:outline-none py-1 text-base leading-relaxed overflow-hidden placeholder:text-ink-quiet/50 font-sans"
                    />
                  )}

                  {/* Heading 1 */}
                  {block.type === 'heading1' && (
                    <textarea
                      ref={(el) => {
                        blockRefs.current[block.id] = el;
                        adjustHeight(el);
                      }}
                      rows={1}
                      value={block.content}
                      onChange={(e) => {
                        updateBlock(block.id, { content: e.target.value });
                        adjustHeight(e.target);
                      }}
                      onKeyDown={(e) => handleKeyDown(e, block, index)}
                      placeholder="Heading 1"
                      className="w-full bg-transparent text-ink resize-none border-none focus:outline-none text-3xl font-bold tracking-tight py-1 overflow-hidden placeholder:text-ink-quiet/40 font-sans"
                    />
                  )}

                  {/* Heading 2 */}
                  {block.type === 'heading2' && (
                    <textarea
                      ref={(el) => {
                        blockRefs.current[block.id] = el;
                        adjustHeight(el);
                      }}
                      rows={1}
                      value={block.content}
                      onChange={(e) => {
                        updateBlock(block.id, { content: e.target.value });
                        adjustHeight(e.target);
                      }}
                      onKeyDown={(e) => handleKeyDown(e, block, index)}
                      placeholder="Heading 2"
                      className="w-full bg-transparent text-ink resize-none border-none focus:outline-none text-2xl font-semibold tracking-tight py-1 overflow-hidden placeholder:text-ink-quiet/40 font-sans"
                    />
                  )}

                  {/* Heading 3 */}
                  {block.type === 'heading3' && (
                    <textarea
                      ref={(el) => {
                        blockRefs.current[block.id] = el;
                        adjustHeight(el);
                      }}
                      rows={1}
                      value={block.content}
                      onChange={(e) => {
                        updateBlock(block.id, { content: e.target.value });
                        adjustHeight(e.target);
                      }}
                      onKeyDown={(e) => handleKeyDown(e, block, index)}
                      placeholder="Heading 3"
                      className="w-full bg-transparent text-ink resize-none border-none focus:outline-none text-xl font-semibold py-0.5 overflow-hidden placeholder:text-ink-quiet/40 font-sans"
                    />
                  )}

                  {/* Heading 4 */}
                  {block.type === 'heading4' && (
                    <textarea
                      ref={(el) => {
                        blockRefs.current[block.id] = el;
                        adjustHeight(el);
                      }}
                      rows={1}
                      value={block.content}
                      onChange={(e) => {
                        updateBlock(block.id, { content: e.target.value });
                        adjustHeight(e.target);
                      }}
                      onKeyDown={(e) => handleKeyDown(e, block, index)}
                      placeholder="Heading 4"
                      className="w-full bg-transparent text-ink resize-none border-none focus:outline-none text-lg font-medium py-0.5 overflow-hidden placeholder:text-ink-quiet/40 font-sans"
                    />
                  )}

                  {/* Bulleted list */}
                  {block.type === 'bulletList' && (
                    <div className="flex items-start gap-2.5 py-0.5">
                      <span className="text-xl leading-6 select-none text-ink-quiet">•</span>
                      <textarea
                        ref={(el) => {
                          blockRefs.current[block.id] = el;
                          adjustHeight(el);
                        }}
                        rows={1}
                        value={block.content}
                        onChange={(e) => {
                          updateBlock(block.id, { content: e.target.value });
                          adjustHeight(e.target);
                        }}
                        onKeyDown={(e) => handleKeyDown(e, block, index)}
                        placeholder="List item..."
                        className="flex-1 bg-transparent text-ink resize-none border-none focus:outline-none text-base leading-relaxed overflow-hidden placeholder:text-ink-quiet/50 font-sans"
                      />
                    </div>
                  )}

                  {/* Numbered list */}
                  {block.type === 'numberedList' && (
                    <div className="flex items-start gap-2.5 py-0.5">
                      <span className="font-mono text-sm leading-6 select-none text-ink-quiet">
                        {index + 1}.
                      </span>
                      <textarea
                        ref={(el) => {
                          blockRefs.current[block.id] = el;
                          adjustHeight(el);
                        }}
                        rows={1}
                        value={block.content}
                        onChange={(e) => {
                          updateBlock(block.id, { content: e.target.value });
                          adjustHeight(e.target);
                        }}
                        onKeyDown={(e) => handleKeyDown(e, block, index)}
                        placeholder="Step item..."
                        className="flex-1 bg-transparent text-ink resize-none border-none focus:outline-none text-base leading-relaxed overflow-hidden placeholder:text-ink-quiet/50 font-sans"
                      />
                    </div>
                  )}

                  {/* Todo list with Custom Checkbox */}
                  {block.type === 'todoList' && (
                    <div className="flex items-start gap-3 py-1">
                      <button
                        type="button"
                        onClick={() => updateBlock(block.id, { checked: !block.checked })}
                        className={`mt-1 w-4 h-4 rounded border flex items-center justify-center shrink-0 transition-colors cursor-pointer ${
                          block.checked
                            ? 'bg-ink text-ground border-ink'
                            : 'border-ink/40 hover:border-ink bg-transparent'
                        }`}
                      >
                        {block.checked && <Check className="w-3 h-3 stroke-[3]" />}
                      </button>
                      <textarea
                        ref={(el) => {
                          blockRefs.current[block.id] = el;
                          adjustHeight(el);
                        }}
                        rows={1}
                        value={block.content}
                        onChange={(e) => {
                          updateBlock(block.id, { content: e.target.value });
                          adjustHeight(e.target);
                        }}
                        onKeyDown={(e) => handleKeyDown(e, block, index)}
                        placeholder="To-do task..."
                        className={`flex-1 bg-transparent resize-none border-none focus:outline-none text-base leading-relaxed overflow-hidden placeholder:text-ink-quiet/50 font-sans ${
                          block.checked ? 'line-through text-ink-quiet' : 'text-ink'
                        }`}
                      />
                    </div>
                  )}

                  {/* Code Block */}
                  {block.type === 'code' && (
                    <div className="my-2 rounded-lg border border-ink-hairline bg-[#0e0e11] text-neutral-100 overflow-hidden shadow-sm">
                      <div className="flex items-center justify-between px-3.5 py-1.5 bg-[#16161b] border-b border-ink-hairline text-xs">
                        <div className="flex items-center gap-2">
                          <Code2 className="w-3.5 h-3.5 text-amber-400" />
                          <select
                            value={block.language || 'java'}
                            onChange={(e) => updateBlock(block.id, { language: e.target.value })}
                            className="bg-transparent text-neutral-300 font-mono text-xs focus:outline-none uppercase cursor-pointer"
                          >
                            {SUPPORTED_LANGUAGES.map((lang) => (
                              <option key={lang} value={lang} className="bg-neutral-900 text-neutral-200">
                                {lang}
                              </option>
                            ))}
                          </select>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            navigator.clipboard.writeText(block.content);
                            toast.info('Code Copied', 'Snippet copied to clipboard');
                          }}
                          className="flex items-center gap-1 text-[11px] text-neutral-400 hover:text-white transition-colors cursor-pointer"
                        >
                          <Copy className="w-3 h-3" />
                          <span>Copy</span>
                        </button>
                      </div>
                      <textarea
                        ref={(el) => {
                          blockRefs.current[block.id] = el;
                          adjustHeight(el);
                        }}
                        value={block.content}
                        onChange={(e) => {
                          updateBlock(block.id, { content: e.target.value });
                          adjustHeight(e.target);
                        }}
                        onKeyDown={(e) => handleKeyDown(e, block, index)}
                        placeholder="// Enter code or architecture snippet..."
                        rows={Math.max(3, block.content.split('\n').length)}
                        className="w-full bg-transparent p-4 font-mono text-sm leading-relaxed text-emerald-400 focus:outline-none resize-none selection:bg-emerald-950"
                        spellCheck={false}
                      />
                    </div>
                  )}

                  {/* Callout */}
                  {block.type === 'callout' && (
                    <div className="my-2 flex items-start gap-3 p-4 rounded-lg border border-ink-hairline bg-light shadow-xs">
                      <span className="text-xl select-none">💡</span>
                      <textarea
                        ref={(el) => {
                          blockRefs.current[block.id] = el;
                          adjustHeight(el);
                        }}
                        rows={1}
                        value={block.content}
                        onChange={(e) => {
                          updateBlock(block.id, { content: e.target.value });
                          adjustHeight(e.target);
                        }}
                        onKeyDown={(e) => handleKeyDown(e, block, index)}
                        placeholder="Highlight key takeaway or architecture insight..."
                        className="flex-1 bg-transparent text-ink resize-none border-none focus:outline-none text-sm leading-relaxed overflow-hidden placeholder:text-ink-quiet/50 font-sans"
                      />
                    </div>
                  )}

                  {/* Quote */}
                  {block.type === 'quote' && (
                    <div className="my-2 flex items-start gap-3 border-l-2 border-ink pl-4 py-1 italic">
                      <textarea
                        ref={(el) => {
                          blockRefs.current[block.id] = el;
                          adjustHeight(el);
                        }}
                        rows={1}
                        value={block.content}
                        onChange={(e) => {
                          updateBlock(block.id, { content: e.target.value });
                          adjustHeight(e.target);
                        }}
                        onKeyDown={(e) => handleKeyDown(e, block, index)}
                        placeholder="Enter quotation..."
                        className="flex-1 bg-transparent text-ink resize-none border-none focus:outline-none text-base leading-relaxed overflow-hidden placeholder:text-ink-quiet/50 italic font-sans"
                      />
                    </div>
                  )}

                  {/* Divider */}
                  {block.type === 'divider' && (
                    <div className="my-6 flex items-center justify-center">
                      <hr className="w-full border-t border-ink-hairline" />
                    </div>
                  )}

                  {/* Image Embed via URL (No bloat - URL only) */}
                  {block.type === 'image' && (
                    <div className="my-3 p-4 rounded-lg border border-ink-hairline bg-light">
                      <div className="flex items-center gap-2 mb-2 font-mono text-xs">
                        <span className="text-ink-quiet uppercase text-[11px]">Image URL:</span>
                        <input
                          type="text"
                          value={block.content}
                          onChange={(e) => updateBlock(block.id, { content: e.target.value })}
                          placeholder="https://images.unsplash.com/... or image link"
                          className="flex-1 bg-ground border border-ink-hairline rounded px-2.5 py-1 text-xs text-ink focus:outline-none"
                        />
                      </div>
                      {block.content ? (
                        <div className="relative group/img rounded overflow-hidden border border-ink-hairline mt-2">
                          <img
                            src={block.content}
                            alt={block.caption || 'Embedded blog asset'}
                            className="w-full max-h-96 object-cover rounded"
                            onError={(e) => {
                              (e.target as HTMLImageElement).src =
                                'https://images.unsplash.com/photo-1555066931-4365d14bab8c?q=80&w=1200';
                            }}
                          />
                          <input
                            type="text"
                            value={block.caption || ''}
                            onChange={(e) => updateBlock(block.id, { caption: e.target.value })}
                            placeholder="Add a caption..."
                            className="w-full bg-ground/90 px-3 py-1.5 text-xs text-ink-quiet focus:outline-none text-center"
                          />
                        </div>
                      ) : (
                        <div className="py-6 text-center text-xs text-ink-quiet border border-dashed border-ink-hairline rounded">
                          Paste any image link above (Zero file bloat guarantee)
                        </div>
                      )}
                    </div>
                  )}

                  {/* YouTube Embed */}
                  {block.type === 'youtube' && (
                    <div className="my-3 p-4 rounded-lg border border-ink-hairline bg-light">
                      <div className="flex items-center gap-2 mb-2 font-mono text-xs">
                        <Play className="w-3.5 h-3.5 text-red-500" />
                        <span className="text-ink-quiet uppercase text-[11px]">YouTube URL:</span>
                        <input
                          type="text"
                          value={block.content}
                          onChange={(e) => updateBlock(block.id, { content: e.target.value })}
                          placeholder="https://www.youtube.com/watch?v=... or https://youtu.be/..."
                          className="flex-1 bg-ground border border-ink-hairline rounded px-2.5 py-1 text-xs text-ink focus:outline-none"
                        />
                      </div>
                      {block.content && block.content.includes('youtu') ? (
                        <div className="aspect-video w-full rounded overflow-hidden border border-ink-hairline mt-2">
                          {(() => {
                            let videoId = '';
                            if (block.content.includes('v=')) {
                              videoId = block.content.split('v=')[1]?.split('&')[0] || '';
                            } else if (block.content.includes('youtu.be/')) {
                              videoId = block.content.split('youtu.be/')[1]?.split('?')[0] || '';
                            }
                            return (
                              <iframe
                                src={`https://www.youtube.com/embed/${videoId}`}
                                title="YouTube Video Player"
                                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                                allowFullScreen
                                className="w-full h-full border-0"
                              />
                            );
                          })()}
                        </div>
                      ) : (
                        <div className="py-6 text-center text-xs text-ink-quiet border border-dashed border-ink-hairline rounded">
                          Enter YouTube video URL to render player
                        </div>
                      )}
                    </div>
                  )}

                  {/* Drive / PDF Link Embed */}
                  {block.type === 'drivePdf' && (
                    <div className="my-3 p-4 rounded-lg border border-ink-hairline bg-light">
                      <div className="flex items-center gap-2 mb-2 font-mono text-xs">
                        <FileText className="w-3.5 h-3.5 text-blue-500" />
                        <span className="text-ink-quiet uppercase text-[11px]">Drive / PDF URL:</span>
                        <input
                          type="text"
                          value={block.content}
                          onChange={(e) => updateBlock(block.id, { content: e.target.value })}
                          placeholder="https://drive.google.com/file/... or https://domain.com/doc.pdf"
                          className="flex-1 bg-ground border border-ink-hairline rounded px-2.5 py-1 text-xs text-ink focus:outline-none"
                        />
                      </div>
                      {block.content ? (
                        <div className="flex items-center justify-between p-3 rounded bg-ground border border-ink-hairline text-xs">
                          <div className="flex items-center gap-2 truncate">
                            <FileText className="w-4 h-4 text-blue-500 shrink-0" />
                            <span className="truncate text-ink font-mono">{block.content}</span>
                          </div>
                          <a
                            href={block.content}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex items-center gap-1 px-2.5 py-1 rounded bg-ink text-ground text-xs font-semibold hover:bg-neutral-800 transition-colors shrink-0"
                          >
                            <span>Open</span>
                            <ExternalLink className="w-3 h-3" />
                          </a>
                        </div>
                      ) : (
                        <div className="py-6 text-center text-xs text-ink-quiet border border-dashed border-ink-hairline rounded">
                          Paste a Google Drive or PDF document link
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </main>

      {/* Floating Slash Command Menu */}
      <BlogSlashMenu
        isOpen={slashMenuOpen}
        onClose={() => setSlashMenuOpen(false)}
        onSelect={handleSlashSelect}
        query={slashQuery}
        setQuery={setSlashQuery}
        position={menuPosition}
      />

      {/* Floating Selection Formatting Toolbar */}
      <BlogSelectionToolbar
        position={selectionPos}
        onFormat={handleFormat}
      />
    </div>
  );
};
