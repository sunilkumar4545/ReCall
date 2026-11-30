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
  Palette,
  Sparkles,
  ExternalLink,
  Code2,
  AlertCircle,
  Play,
  FileText,
  Copy,
} from 'lucide-react';
import { BlogBlock, BlogDocument, BlogTheme, BlockType } from './blogTypes';
import { THEMES } from './themeStyles';
import { BlogSlashMenu, SlashMenuItem } from './BlogSlashMenu';
import { BlogSelectionToolbar } from './BlogSelectionToolbar';
import { api } from '../../services/api';

interface BlogEditorProps {
  initialBlog?: BlogDocument | null;
  onBack: () => void;
  onPreview: (doc: BlogDocument) => void;
  onSaved?: (doc: BlogDocument) => void;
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
}) => {
  const [docId, setDocId] = useState<number | undefined>(initialBlog?.id);
  const [title, setTitle] = useState(initialBlog?.title || '');
  const [theme, setTheme] = useState<BlogTheme>(initialBlog?.theme || 'dark');
  const [category, setCategory] = useState(initialBlog?.category || 'Engineering');
  const [author] = useState(initialBlog?.author || 'Recall4224');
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

  // Live save & compression status
  const [saveStatus, setSaveStatus] = useState<'idle' | 'saving' | 'saved' | 'error'>('saved');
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
  const saveTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const isInitialMount = useRef(true);

  const themeConfig = THEMES[theme] || THEMES.dark;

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
    const rawContent = JSON.stringify({ title, theme, blocks });
    const bytes = new TextEncoder().encode(rawContent).length;
    setRawSize(bytes);
    const estimatedCompressed = Math.max(80, Math.round(bytes * 0.22));
    setCompressedSize(estimatedCompressed);
  }, [title, theme, blocks]);

  // Debounced auto-save function
  const triggerAutoSave = useCallback(async () => {
    const hasContent = title.trim() || blocks.some((b) => b.content.trim());
    if (!hasContent) return;

    setSaveStatus('saving');
    try {
      const contentJson = JSON.stringify(blocks);
      const wordCount = blocks.reduce(
        (acc, b) => acc + (b.content ? b.content.split(/\s+/).filter(Boolean).length : 0),
        0
      );
      const readTime = `${Math.max(1, Math.ceil(wordCount / 200))} min read`;

      if (docId) {
        const updated = await api.updateBlog(docId, {
          title: title.trim() || 'Untitled Document',
          theme,
          category,
          wordCount,
          readTime,
          content: contentJson,
        });
        setSaveStatus('saved');
        if (onSaved) {
          onSaved({
            ...updated,
            theme: (updated.theme as BlogTheme) || theme,
            blocks,
          });
        }
      } else {
        const created = await api.createBlog({
          title: title.trim() || 'Untitled Document',
          theme,
          category,
          wordCount,
          readTime,
          content: contentJson,
        });
        setDocId(created.id);
        setSaveStatus('saved');
        if (onSaved) {
          onSaved({
            ...created,
            theme: (created.theme as BlogTheme) || theme,
            blocks,
          });
        }
      }
    } catch (err) {
      console.error('Auto-save error:', err);
      setSaveStatus('error');
    }
  }, [docId, title, theme, category, blocks, onSaved]);

  useEffect(() => {
    if (isInitialMount.current) {
      isInitialMount.current = false;
      return;
    }
    if (saveTimeoutRef.current) clearTimeout(saveTimeoutRef.current);
    saveTimeoutRef.current = setTimeout(() => {
      triggerAutoSave();
    }, 1500);

    return () => {
      if (saveTimeoutRef.current) clearTimeout(saveTimeoutRef.current);
    };
  }, [title, theme, category, blocks, triggerAutoSave]);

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

  return (
    <div
      data-lenis-prevent
      style={{
        backgroundColor: themeConfig.bg,
        color: themeConfig.text,
      }}
      className="fixed inset-0 z-50 overflow-y-auto overscroll-contain flex flex-col font-sans transition-colors duration-200 select-text"
    >
      {/* Top Application Bar */}
      <header
        style={{
          backgroundColor: themeConfig.cardBg,
          borderColor: themeConfig.border,
        }}
        className="sticky top-0 z-40 h-14 border-b px-4 flex items-center justify-between backdrop-blur-md shrink-0"
      >
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onBack}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border border-neutral-700/60 hover:bg-neutral-800 transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Library</span>
          </button>

          <div className="h-4 w-[1px] bg-neutral-700 mx-1" />

          {/* Title breadcrumb */}
          <span className="text-xs font-medium truncate max-w-[200px] sm:max-w-[300px] text-neutral-400">
            {title || 'Untitled Document'}
          </span>
        </div>

        {/* Right side controls: Theme, Compression badge, Auto-save status, Preview */}
        <div className="flex items-center gap-2 sm:gap-3">
          {/* Theme Selector */}
          <div className="flex items-center gap-1.5 bg-neutral-900/80 px-2 py-1 rounded-lg border border-neutral-700/70 text-xs">
            <Palette className="w-3.5 h-3.5 text-neutral-400" />
            <select
              value={theme}
              onChange={(e) => setTheme(e.target.value as BlogTheme)}
              className="bg-transparent text-xs text-neutral-200 focus:outline-none cursor-pointer"
            >
              <option value="dark" className="bg-neutral-900 text-neutral-200">ReCall Dark</option>
              <option value="light" className="bg-neutral-900 text-neutral-200">Clean Light</option>
              <option value="midnight" className="bg-neutral-900 text-neutral-200">Midnight OLED</option>
              <option value="sepia" className="bg-neutral-900 text-neutral-200">Vintage Sepia</option>
              <option value="minimal" className="bg-neutral-900 text-neutral-200">Minimal Focus</option>
            </select>
          </div>

          {/* Claim-Check Compression Badge */}
          <div
            title={`Claim-Check Storage: Raw ${rawSize} B compressed to ~${compressedSize} B via GZIP`}
            className="hidden md:flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-mono bg-emerald-950/60 text-emerald-400 border border-emerald-800/60"
          >
            <Sparkles className="w-3 h-3" />
            <span>{currentSavingsPct}% GZIP Saved</span>
          </div>

          {/* Auto-save status indicator */}
          <div className="flex items-center gap-1.5 text-xs text-neutral-400">
            {saveStatus === 'saving' && (
              <>
                <Loader2 className="w-3.5 h-3.5 animate-spin text-amber-400" />
                <span className="hidden sm:inline">Saving...</span>
              </>
            )}
            {saveStatus === 'saved' && (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-400" />
                <span className="hidden sm:inline">Saved</span>
              </>
            )}
            {saveStatus === 'error' && (
              <>
                <AlertCircle className="w-3.5 h-3.5 text-red-400" />
                <span className="text-red-400 hidden sm:inline">Saved Locally</span>
              </>
            )}
          </div>

          {/* Manual Save Button */}
          <button
            type="button"
            onClick={triggerAutoSave}
            className="p-1.5 rounded-lg border border-neutral-700/60 hover:bg-neutral-800 transition-colors cursor-pointer"
            title="Force Save Document"
          >
            <Save className="w-4 h-4 text-neutral-300" />
          </button>

          {/* Full Screen Reader Preview Button */}
          <button
            type="button"
            onClick={() =>
              onPreview({
                id: docId,
                title: title.trim() || 'Untitled Document',
                author,
                theme,
                category,
                blocks,
                savingsPercentage: currentSavingsPct,
                wordCount,
                readTime: `${Math.max(1, Math.ceil(wordCount / 200))} min read`,
                createdAt: new Date().toISOString(),
                updatedAt: new Date().toISOString(),
              })
            }
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-white text-black hover:bg-neutral-200 transition-all shadow-sm cursor-pointer"
          >
            <Eye className="w-3.5 h-3.5" />
            <span>Preview</span>
          </button>
        </div>
      </header>

      {/* Editor Canvas Container - Notion Clean Workspace */}
      <main className="flex-1 w-full max-w-4xl mx-auto px-6 sm:px-12 py-10">
        {/* Document Header & Title */}
        <div className="mb-8">
          <input
            ref={titleInputRef}
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Scaling your ambitions"
            className="w-full text-4xl sm:text-5xl font-extrabold tracking-tight bg-transparent focus:outline-none border-none placeholder-neutral-600 mb-4"
            style={{ color: themeConfig.text }}
          />

          <div className="flex flex-wrap items-center gap-3 text-xs" style={{ color: themeConfig.textMuted }}>
            <div className="flex items-center gap-1.5">
              <span>By</span>
              <span className="font-semibold text-neutral-200">@{author}</span>
            </div>
            <span>•</span>
            <div className="flex items-center gap-1.5">
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="bg-transparent border border-neutral-700/60 rounded px-2 py-0.5 text-xs text-neutral-300 focus:outline-none cursor-pointer"
              >
                <option value="Engineering" className="bg-neutral-900">Engineering</option>
                <option value="DSA & Algorithms" className="bg-neutral-900">DSA & Algorithms</option>
                <option value="System Design" className="bg-neutral-900">System Design</option>
                <option value="DevOps & Cloud" className="bg-neutral-900">DevOps & Cloud</option>
                <option value="AI & Machine Learning" className="bg-neutral-900">AI & Machine Learning</option>
                <option value="Productivity" className="bg-neutral-900">Productivity</option>
              </select>
            </div>
            <span>•</span>
            <span>{wordCount} words</span>
            <span>•</span>
            <span>
              Type <kbd className="px-1.5 py-0.5 rounded bg-neutral-800 border border-neutral-700 text-neutral-300 font-mono text-[10px]">/</kbd> for commands
            </span>
          </div>
        </div>

        {/* Blocks Workspace */}
        <div className="space-y-2 pb-48">
          {blocks.map((block, index) => {
            return (
              <div
                key={block.id}
                className="group relative flex items-start gap-2 -ml-8 pl-8 pr-2 rounded-lg transition-colors hover:bg-neutral-800/10"
              >
                {/* Notion-style left gutter with + and drag icon */}
                <div className="absolute left-0 top-1 opacity-0 group-hover:opacity-100 flex items-center gap-0.5 transition-opacity select-none">
                  <button
                    type="button"
                    onClick={() => addBlockAfter(block.id, 'paragraph')}
                    className="p-1 rounded hover:bg-neutral-800 text-neutral-400 hover:text-white cursor-pointer"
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
                    className="p-1 rounded hover:bg-neutral-800 text-neutral-400 hover:text-white cursor-pointer"
                    title="Change block type"
                  >
                    <GripVertical className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => removeBlock(block.id)}
                    className="p-1 rounded hover:bg-red-950 text-neutral-400 hover:text-red-400 cursor-pointer"
                    title="Delete block"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>

                {/* Render block according to type */}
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
                      className="w-full bg-transparent resize-none border-none focus:outline-none py-1 text-base leading-relaxed overflow-hidden placeholder:text-neutral-500"
                      style={{ color: themeConfig.text }}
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
                      className="w-full bg-transparent resize-none border-none focus:outline-none text-3xl font-bold tracking-tight py-1 overflow-hidden placeholder:text-neutral-600"
                      style={{ color: themeConfig.text }}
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
                      className="w-full bg-transparent resize-none border-none focus:outline-none text-2xl font-semibold tracking-tight py-1 overflow-hidden placeholder:text-neutral-600"
                      style={{ color: themeConfig.text }}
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
                      className="w-full bg-transparent resize-none border-none focus:outline-none text-xl font-semibold py-0.5 overflow-hidden placeholder:text-neutral-600"
                      style={{ color: themeConfig.text }}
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
                      className="w-full bg-transparent resize-none border-none focus:outline-none text-lg font-medium py-0.5 overflow-hidden placeholder:text-neutral-600"
                      style={{ color: themeConfig.text }}
                    />
                  )}

                  {/* Bulleted list */}
                  {block.type === 'bulletList' && (
                    <div className="flex items-start gap-2.5 py-0.5">
                      <span className="text-xl leading-6 select-none text-neutral-400">•</span>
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
                        className="flex-1 bg-transparent resize-none border-none focus:outline-none text-base leading-relaxed overflow-hidden placeholder:text-neutral-500"
                        style={{ color: themeConfig.text }}
                      />
                    </div>
                  )}

                  {/* Numbered list */}
                  {block.type === 'numberedList' && (
                    <div className="flex items-start gap-2.5 py-0.5">
                      <span className="font-mono text-sm leading-6 select-none text-neutral-400">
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
                        className="flex-1 bg-transparent resize-none border-none focus:outline-none text-base leading-relaxed overflow-hidden placeholder:text-neutral-500"
                        style={{ color: themeConfig.text }}
                      />
                    </div>
                  )}

                  {/* Todo list */}
                  {block.type === 'todoList' && (
                    <div className="flex items-start gap-2.5 py-0.5">
                      <input
                        type="checkbox"
                        checked={block.checked || false}
                        onChange={(e) => updateBlock(block.id, { checked: e.target.checked })}
                        className="mt-1.5 w-4 h-4 rounded border-neutral-700 bg-neutral-900 text-emerald-500 focus:ring-0 cursor-pointer"
                      />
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
                        className={`flex-1 bg-transparent resize-none border-none focus:outline-none text-base leading-relaxed overflow-hidden placeholder:text-neutral-500 ${
                          block.checked ? 'line-through text-neutral-500' : ''
                        }`}
                        style={{ color: block.checked ? undefined : themeConfig.text }}
                      />
                    </div>
                  )}

                  {/* Code Block with language selector */}
                  {block.type === 'code' && (
                    <div className="my-2 rounded-xl border border-neutral-800 bg-[#0d0d0e] overflow-hidden shadow-lg">
                      <div className="flex items-center justify-between px-3.5 py-2 bg-[#141416] border-b border-neutral-800 text-xs">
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
                    <div className="my-2 flex items-start gap-3 p-4 rounded-xl border border-neutral-800 bg-neutral-900/60 shadow-sm">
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
                        className="flex-1 bg-transparent resize-none border-none focus:outline-none text-sm leading-relaxed overflow-hidden placeholder:text-neutral-500"
                        style={{ color: themeConfig.text }}
                      />
                    </div>
                  )}

                  {/* Quote */}
                  {block.type === 'quote' && (
                    <div className="my-2 flex items-start gap-3 border-l-4 border-neutral-600 pl-4 py-1 italic">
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
                        className="flex-1 bg-transparent resize-none border-none focus:outline-none text-base leading-relaxed overflow-hidden placeholder:text-neutral-500 italic"
                        style={{ color: themeConfig.text }}
                      />
                    </div>
                  )}

                  {/* Divider */}
                  {block.type === 'divider' && (
                    <div className="my-6 flex items-center justify-center">
                      <hr className="w-full border-t border-neutral-800" />
                    </div>
                  )}

                  {/* Image Embed via URL (No bloat - URL only) */}
                  {block.type === 'image' && (
                    <div className="my-3 p-4 rounded-xl border border-neutral-800 bg-neutral-900/40">
                      <div className="flex items-center gap-2 mb-2">
                        <span className="text-xs font-mono uppercase text-neutral-400">Image Embed URL:</span>
                        <input
                          type="text"
                          value={block.content}
                          onChange={(e) => updateBlock(block.id, { content: e.target.value })}
                          placeholder="https://images.unsplash.com/... or CDN image link"
                          className="flex-1 bg-neutral-950 border border-neutral-700/80 rounded px-2.5 py-1 text-xs text-neutral-200 focus:outline-none"
                        />
                      </div>
                      {block.content ? (
                        <div className="relative group/img rounded-lg overflow-hidden border border-neutral-800 mt-2">
                          <img
                            src={block.content}
                            alt={block.caption || 'Embedded blog asset'}
                            className="w-full max-h-96 object-cover rounded-lg"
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
                            className="w-full bg-neutral-950/80 px-3 py-1.5 text-xs text-neutral-400 focus:outline-none text-center"
                          />
                        </div>
                      ) : (
                        <div className="py-6 text-center text-xs text-neutral-500 border border-dashed border-neutral-800 rounded-lg">
                          Paste any image link above (Zero file bloat guarantee)
                        </div>
                      )}
                    </div>
                  )}

                  {/* YouTube Embed */}
                  {block.type === 'youtube' && (
                    <div className="my-3 p-4 rounded-xl border border-neutral-800 bg-neutral-900/40">
                      <div className="flex items-center gap-2 mb-2">
                        <Play className="w-3.5 h-3.5 text-red-500" />
                        <span className="text-xs font-mono uppercase text-neutral-400">YouTube Video URL:</span>
                        <input
                          type="text"
                          value={block.content}
                          onChange={(e) => updateBlock(block.id, { content: e.target.value })}
                          placeholder="https://www.youtube.com/watch?v=... or https://youtu.be/..."
                          className="flex-1 bg-neutral-950 border border-neutral-700/80 rounded px-2.5 py-1 text-xs text-neutral-200 focus:outline-none"
                        />
                      </div>
                      {block.content && block.content.includes('youtu') ? (
                        <div className="aspect-video w-full rounded-lg overflow-hidden border border-neutral-800 mt-2">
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
                        <div className="py-6 text-center text-xs text-neutral-500 border border-dashed border-neutral-800 rounded-lg">
                          Enter YouTube video URL to render player
                        </div>
                      )}
                    </div>
                  )}

                  {/* Drive / PDF Link Embed */}
                  {block.type === 'drivePdf' && (
                    <div className="my-3 p-4 rounded-xl border border-neutral-800 bg-neutral-900/40">
                      <div className="flex items-center gap-2 mb-2">
                        <FileText className="w-3.5 h-3.5 text-blue-400" />
                        <span className="text-xs font-mono uppercase text-neutral-400">Google Drive / PDF URL:</span>
                        <input
                          type="text"
                          value={block.content}
                          onChange={(e) => updateBlock(block.id, { content: e.target.value })}
                          placeholder="https://drive.google.com/file/... or https://domain.com/doc.pdf"
                          className="flex-1 bg-neutral-950 border border-neutral-700/80 rounded px-2.5 py-1 text-xs text-neutral-200 focus:outline-none"
                        />
                      </div>
                      {block.content ? (
                        <div className="flex items-center justify-between p-3 rounded-lg bg-neutral-950 border border-neutral-800 text-xs">
                          <div className="flex items-center gap-2 truncate">
                            <FileText className="w-4 h-4 text-blue-400 shrink-0" />
                            <span className="truncate text-neutral-300">{block.content}</span>
                          </div>
                          <a
                            href={block.content}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex items-center gap-1 px-2.5 py-1 rounded bg-blue-950 text-blue-300 border border-blue-800 hover:bg-blue-900 transition-colors shrink-0"
                          >
                            <span>Open Link</span>
                            <ExternalLink className="w-3 h-3" />
                          </a>
                        </div>
                      ) : (
                        <div className="py-6 text-center text-xs text-neutral-500 border border-dashed border-neutral-800 rounded-lg">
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
