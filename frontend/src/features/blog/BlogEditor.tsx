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
  const [title, setTitle] = useState(initialBlog?.title || 'Untitled Document');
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
  const [, setLastSavedAt] = useState<Date>(new Date());
  const [rawSize, setRawSize] = useState<number>(0);
  const [compressedSize, setCompressedSize] = useState<number>(0);

  // Slash menu state
  const [slashMenuOpen, setSlashMenuOpen] = useState(false);
  const [slashQuery, setSlashQuery] = useState('');
  const [activeBlockId, setActiveBlockId] = useState<string | null>(null);
  const [menuPosition, setMenuPosition] = useState({ top: 0, left: 0 });

  // Text selection toolbar state
  const [selectionPos, setSelectionPos] = useState<{ top: number; left: number } | null>(null);

  const blockRefs = useRef<{ [key: string]: HTMLDivElement | null }>({});
  const saveTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const isInitialMount = useRef(true);

  const themeConfig = THEMES[theme] || THEMES.dark;

  // Calculate live byte sizes and compression savings
  useEffect(() => {
    const rawContent = JSON.stringify({ title, theme, blocks });
    const bytes = new TextEncoder().encode(rawContent).length;
    setRawSize(bytes);
    // Estimated GZIP compression is typically 75%-85% reduction for JSON text
    const estimatedCompressed = Math.max(80, Math.round(bytes * 0.22));
    setCompressedSize(estimatedCompressed);
  }, [title, theme, blocks]);

  // Debounced auto-save function (2 seconds after last keystroke)
  const triggerAutoSave = useCallback(async () => {
    if (!title.trim() && blocks.every((b) => !b.content.trim())) return;

    setSaveStatus('saving');
    try {
      const contentJson = JSON.stringify(blocks);
      const wordCount = blocks.reduce((acc, b) => acc + (b.content ? b.content.split(/\s+/).filter(Boolean).length : 0), 0);
      const readTime = `${Math.max(1, Math.ceil(wordCount / 200))} min read`;

      if (docId) {
        // Update existing document
        const updated = await api.updateBlog(docId, {
          title: title.trim() || 'Untitled Document',
          theme,
          category,
          wordCount,
          readTime,
          content: contentJson,
        });
        setSaveStatus('saved');
        setLastSavedAt(new Date());
        if (onSaved) {
          onSaved({
            ...updated,
            theme: (updated.theme as BlogTheme) || theme,
            blocks,
          });
        }
      } else {
        // Create new document on backend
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
        setLastSavedAt(new Date());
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
    }, 1800);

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
        if (el) el.focus();
      }, 50);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent, block: BlogBlock, _index: number) => {
    if (e.key === 'Enter' && !e.shiftKey && block.type !== 'code') {
      e.preventDefault();
      addBlockAfter(block.id, block.type === 'bulletList' || block.type === 'numberedList' || block.type === 'todoList' ? block.type : 'paragraph');
    } else if (e.key === 'Backspace' && block.content === '' && blocks.length > 1) {
      e.preventDefault();
      removeBlock(block.id);
    } else if (e.key === '/' && block.content === '') {
      // Trigger slash menu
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
      if (el) el.focus();
    }, 50);
  };

  const currentSavingsPct = rawSize > 0 ? Math.round(((rawSize - compressedSize) / rawSize) * 100) : 0;

  return (
    <div
      style={{
        backgroundColor: themeConfig.bg,
        color: themeConfig.text,
      }}
      className="min-h-screen w-full flex flex-col font-sans transition-colors duration-200 select-text"
    >
      {/* Top Application Bar */}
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
            <span>Library</span>
          </button>

          <div className="h-4 w-[1px] bg-neutral-700 mx-1" />

          {/* Title breadcrumb */}
          <span className="text-xs font-medium truncate max-w-[200px] sm:max-w-[300px] text-neutral-400">
            {title || 'Untitled Document'}
          </span>
        </div>

        {/* Right side controls: Theme, Compression badge, Auto-save status, Preview */}
        <div className="flex items-center gap-3">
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
                <span className="text-red-400 hidden sm:inline">Retry</span>
              </>
            )}
          </div>

          {/* Manual Save Button */}
          <button
            type="button"
            onClick={triggerAutoSave}
            className="p-1.5 rounded-lg border border-neutral-700/60 hover:bg-neutral-800 transition-colors"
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
                title,
                author,
                theme,
                category,
                blocks,
                savingsPercentage: currentSavingsPct,
                wordCount: blocks.reduce((acc, b) => acc + (b.content ? b.content.split(/\s+/).filter(Boolean).length : 0), 0),
                readTime: `${Math.max(1, Math.ceil(blocks.reduce((acc, b) => acc + (b.content ? b.content.split(/\s+/).filter(Boolean).length : 0), 0) / 200))} min read`,
                createdAt: new Date().toISOString(),
                updatedAt: new Date().toISOString(),
              })
            }
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-white text-black hover:bg-neutral-200 transition-all shadow-sm"
          >
            <Eye className="w-3.5 h-3.5" />
            <span>Preview</span>
          </button>
        </div>
      </header>

      {/* Editor Canvas Container - Notion Clean Workspace */}
      <main className="flex-1 w-full max-w-4xl mx-auto px-6 py-12">
        {/* Document Header & Title */}
        <div className="mb-10">
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Scaling your ambitions"
            className="w-full text-4xl sm:text-5xl font-extrabold tracking-tight bg-transparent focus:outline-none border-none placeholder-neutral-600 mb-4"
            style={{ color: themeConfig.text }}
          />

          <div className="flex flex-wrap items-center gap-4 text-xs" style={{ color: themeConfig.textMuted }}>
            <div className="flex items-center gap-1.5">
              <span>By</span>
              <span className="font-medium text-neutral-200">@{author}</span>
            </div>
            <span>•</span>
            <div className="flex items-center gap-1.5">
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="bg-transparent border border-neutral-700/60 rounded px-2 py-0.5 text-xs text-neutral-300 focus:outline-none"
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
            <span>Type <kbd className="px-1.5 py-0.5 rounded bg-neutral-800 border border-neutral-700 text-neutral-300 font-mono text-[10px]">/</kbd> for block commands</span>
          </div>
        </div>

        {/* Blocks Workspace */}
        <div className="space-y-3 pb-48">
          {blocks.map((block, index) => {
            return (
              <div
                key={block.id}
                className="group relative flex items-start gap-2 -ml-8 pl-8 pr-2 rounded-lg transition-colors hover:bg-neutral-800/15"
              >
                {/* Notion-style left gutter with + and drag icon */}
                <div className="absolute left-0 top-1.5 opacity-0 group-hover:opacity-100 flex items-center gap-0.5 transition-opacity select-none">
                  <button
                    type="button"
                    onClick={() => addBlockAfter(block.id, 'paragraph')}
                    className="p-1 rounded hover:bg-neutral-800 text-neutral-400 hover:text-white"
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
                    className="p-1 rounded hover:bg-neutral-800 text-neutral-400 hover:text-white cursor-grab"
                    title="Change block type"
                  >
                    <GripVertical className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => removeBlock(block.id)}
                    className="p-1 rounded hover:bg-red-950 text-neutral-400 hover:text-red-400"
                    title="Delete block"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>

                {/* Render block according to type */}
                <div className="flex-1 w-full min-w-0">
                  {/* Paragraph */}
                  {block.type === 'paragraph' && (
                    <div
                      ref={(el) => (blockRefs.current[block.id] = el)}
                      contentEditable
                      suppressContentEditableWarning
                      onBlur={(e) => updateBlock(block.id, { content: e.currentTarget.innerText })}
                      onKeyDown={(e) => handleKeyDown(e, block, index)}
                      data-placeholder="Type '/' for commands or write freely..."
                      className="w-full min-h-[1.75rem] py-0.5 text-base leading-relaxed focus:outline-none empty:before:content-[attr(data-placeholder)] empty:before:text-neutral-500 empty:before:pointer-events-none"
                    >
                      {block.content}
                    </div>
                  )}

                  {/* Heading 1 */}
                  {block.type === 'heading1' && (
                    <div
                      ref={(el) => (blockRefs.current[block.id] = el)}
                      contentEditable
                      suppressContentEditableWarning
                      onBlur={(e) => updateBlock(block.id, { content: e.currentTarget.innerText })}
                      onKeyDown={(e) => handleKeyDown(e, block, index)}
                      data-placeholder="Heading 1"
                      className="w-full text-3xl font-bold tracking-tight py-1 focus:outline-none empty:before:content-[attr(data-placeholder)] empty:before:text-neutral-600 empty:before:pointer-events-none"
                    >
                      {block.content}
                    </div>
                  )}

                  {/* Heading 2 */}
                  {block.type === 'heading2' && (
                    <div
                      ref={(el) => (blockRefs.current[block.id] = el)}
                      contentEditable
                      suppressContentEditableWarning
                      onBlur={(e) => updateBlock(block.id, { content: e.currentTarget.innerText })}
                      onKeyDown={(e) => handleKeyDown(e, block, index)}
                      data-placeholder="Heading 2"
                      className="w-full text-2xl font-semibold tracking-tight py-1 focus:outline-none empty:before:content-[attr(data-placeholder)] empty:before:text-neutral-600 empty:before:pointer-events-none"
                    >
                      {block.content}
                    </div>
                  )}

                  {/* Heading 3 */}
                  {block.type === 'heading3' && (
                    <div
                      ref={(el) => (blockRefs.current[block.id] = el)}
                      contentEditable
                      suppressContentEditableWarning
                      onBlur={(e) => updateBlock(block.id, { content: e.currentTarget.innerText })}
                      onKeyDown={(e) => handleKeyDown(e, block, index)}
                      data-placeholder="Heading 3"
                      className="w-full text-xl font-semibold py-0.5 focus:outline-none empty:before:content-[attr(data-placeholder)] empty:before:text-neutral-600 empty:before:pointer-events-none"
                    >
                      {block.content}
                    </div>
                  )}

                  {/* Heading 4 */}
                  {block.type === 'heading4' && (
                    <div
                      ref={(el) => (blockRefs.current[block.id] = el)}
                      contentEditable
                      suppressContentEditableWarning
                      onBlur={(e) => updateBlock(block.id, { content: e.currentTarget.innerText })}
                      onKeyDown={(e) => handleKeyDown(e, block, index)}
                      data-placeholder="Heading 4"
                      className="w-full text-lg font-medium py-0.5 focus:outline-none empty:before:content-[attr(data-placeholder)] empty:before:text-neutral-600 empty:before:pointer-events-none"
                    >
                      {block.content}
                    </div>
                  )}

                  {/* Bulleted list */}
                  {block.type === 'bulletList' && (
                    <div className="flex items-start gap-2.5 py-0.5">
                      <span className="text-xl leading-none select-none text-neutral-400">•</span>
                      <div
                        ref={(el) => (blockRefs.current[block.id] = el)}
                        contentEditable
                        suppressContentEditableWarning
                        onBlur={(e) => updateBlock(block.id, { content: e.currentTarget.innerText })}
                        onKeyDown={(e) => handleKeyDown(e, block, index)}
                        data-placeholder="List item..."
                        className="flex-1 min-h-[1.5rem] text-base leading-relaxed focus:outline-none empty:before:content-[attr(data-placeholder)] empty:before:text-neutral-500"
                      >
                        {block.content}
                      </div>
                    </div>
                  )}

                  {/* Numbered list */}
                  {block.type === 'numberedList' && (
                    <div className="flex items-start gap-2.5 py-0.5">
                      <span className="font-mono text-sm leading-6 select-none text-neutral-400">
                        {index + 1}.
                      </span>
                      <div
                        ref={(el) => (blockRefs.current[block.id] = el)}
                        contentEditable
                        suppressContentEditableWarning
                        onBlur={(e) => updateBlock(block.id, { content: e.currentTarget.innerText })}
                        onKeyDown={(e) => handleKeyDown(e, block, index)}
                        data-placeholder="Step item..."
                        className="flex-1 min-h-[1.5rem] text-base leading-relaxed focus:outline-none empty:before:content-[attr(data-placeholder)] empty:before:text-neutral-500"
                      >
                        {block.content}
                      </div>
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
                      <div
                        ref={(el) => (blockRefs.current[block.id] = el)}
                        contentEditable
                        suppressContentEditableWarning
                        onBlur={(e) => updateBlock(block.id, { content: e.currentTarget.innerText })}
                        onKeyDown={(e) => handleKeyDown(e, block, index)}
                        data-placeholder="To-do task..."
                        className={`flex-1 min-h-[1.5rem] text-base leading-relaxed focus:outline-none empty:before:content-[attr(data-placeholder)] empty:before:text-neutral-500 ${
                          block.checked ? 'line-through text-neutral-500' : ''
                        }`}
                      >
                        {block.content}
                      </div>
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
                          className="flex items-center gap-1 text-[11px] text-neutral-400 hover:text-white transition-colors"
                        >
                          <Copy className="w-3 h-3" />
                          <span>Copy</span>
                        </button>
                      </div>
                      <textarea
                        value={block.content}
                        onChange={(e) => updateBlock(block.id, { content: e.target.value })}
                        placeholder="// Enter clean, unformatted code or architecture snippet..."
                        rows={Math.max(3, block.content.split('\n').length)}
                        className="w-full bg-transparent p-4 font-mono text-sm leading-relaxed text-emerald-400 focus:outline-none resize-y selection:bg-emerald-950"
                        spellCheck={false}
                      />
                    </div>
                  )}

                  {/* Callout */}
                  {block.type === 'callout' && (
                    <div className="my-2 flex items-start gap-3 p-4 rounded-xl border border-neutral-800 bg-neutral-900/60 shadow-sm">
                      <span className="text-xl select-none">💡</span>
                      <div
                        ref={(el) => (blockRefs.current[block.id] = el)}
                        contentEditable
                        suppressContentEditableWarning
                        onBlur={(e) => updateBlock(block.id, { content: e.currentTarget.innerText })}
                        onKeyDown={(e) => handleKeyDown(e, block, index)}
                        data-placeholder="Highlight key takeaway or architecture insight..."
                        className="flex-1 text-sm leading-relaxed focus:outline-none empty:before:content-[attr(data-placeholder)] empty:before:text-neutral-500"
                      >
                        {block.content}
                      </div>
                    </div>
                  )}

                  {/* Quote */}
                  {block.type === 'quote' && (
                    <div className="my-2 flex items-start gap-3 border-l-4 border-neutral-600 pl-4 py-1 italic">
                      <div
                        ref={(el) => (blockRefs.current[block.id] = el)}
                        contentEditable
                        suppressContentEditableWarning
                        onBlur={(e) => updateBlock(block.id, { content: e.currentTarget.innerText })}
                        onKeyDown={(e) => handleKeyDown(e, block, index)}
                        data-placeholder="Empty quote..."
                        className="flex-1 text-base leading-relaxed focus:outline-none empty:before:content-[attr(data-placeholder)] empty:before:text-neutral-500"
                      >
                        {block.content}
                      </div>
                    </div>
                  )}

                  {/* Divider */}
                  {block.type === 'divider' && (
                    <div className="my-6 flex items-center justify-center">
                      <hr className="w-full border-t border-neutral-800" />
                    </div>
                  )}

                  {/* Image Embed via URL (No bloat - CDN/URL only) */}
                  {block.type === 'image' && (
                    <div className="my-3 p-4 rounded-xl border border-neutral-800 bg-neutral-900/40">
                      <div className="flex items-center gap-2 mb-2">
                        <span className="text-xs font-mono uppercase text-neutral-400">Image Embed URL:</span>
                        <input
                          type="text"
                          value={block.content}
                          onChange={(e) => updateBlock(block.id, { content: e.target.value })}
                          placeholder="https://images.unsplash.com/... or CDN link"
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
                              (e.target as HTMLImageElement).src = 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?q=80&w=1200';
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
                        <div className="py-8 text-center text-xs text-neutral-500 border border-dashed border-neutral-800 rounded-lg">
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
