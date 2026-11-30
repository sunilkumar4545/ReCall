import React, { useState, useEffect, useRef } from 'react';
import {
  Type,
  Heading1,
  Heading2,
  Heading3,
  Heading,
  List,
  ListOrdered,
  CheckSquare,
  Code2,
  AlertCircle,
  Quote,
  Minus,
  Image as ImageIcon,
  Youtube,
  FileText,
  Sparkles,
  CodeXml,
} from 'lucide-react';
import { BlockType } from './blogTypes';

export interface SlashMenuItem {
  id: string;
  type: BlockType;
  label: string;
  hint?: string;
  badge?: string;
  category: 'suggested' | 'basic';
  icon: React.ReactNode;
  defaultContent?: string;
  language?: string;
}

interface BlogSlashMenuProps {
  isOpen: boolean;
  onClose: () => void;
  onSelect: (item: SlashMenuItem) => void;
  query: string;
  setQuery: (q: string) => void;
  position: { top: number; left: number };
}

const MENU_ITEMS: SlashMenuItem[] = [
  // Suggested
  {
    id: 'suggested-ai',
    type: 'callout',
    label: 'AI Meeting Notes & Summary',
    hint: 'Generate architecture recap',
    badge: 'AI',
    category: 'suggested',
    icon: <Sparkles className="w-4 h-4 text-emerald-400" />,
    defaultContent: 'Key Architecture Takeaways & Decisions...',
  },
  {
    id: 'suggested-embed',
    type: 'drivePdf',
    label: 'HTML · Embeds / Drive Docs',
    hint: 'Google Drive or interactive doc',
    badge: 'New',
    category: 'suggested',
    icon: <CodeXml className="w-4 h-4 text-cyan-400" />,
  },
  {
    id: 'suggested-image',
    type: 'image',
    label: 'Image URL Embed',
    hint: 'Embed CDN or high-res image',
    badge: 'New',
    category: 'suggested',
    icon: <ImageIcon className="w-4 h-4 text-violet-400" />,
  },

  // Basic blocks
  {
    id: 'text',
    type: 'paragraph',
    label: 'Text',
    hint: 'Just start writing with plain text.',
    category: 'basic',
    icon: <Type className="w-4 h-4" />,
  },
  {
    id: 'h1',
    type: 'heading1',
    label: 'Heading 1',
    hint: '# Big section heading',
    category: 'basic',
    icon: <Heading1 className="w-4 h-4" />,
  },
  {
    id: 'h2',
    type: 'heading2',
    label: 'Heading 2',
    hint: '## Medium section heading',
    category: 'basic',
    icon: <Heading2 className="w-4 h-4" />,
  },
  {
    id: 'h3',
    type: 'heading3',
    label: 'Heading 3',
    hint: '### Small subsection',
    category: 'basic',
    icon: <Heading3 className="w-4 h-4" />,
  },
  {
    id: 'h4',
    type: 'heading4',
    label: 'Heading 4',
    hint: '#### Micro heading',
    category: 'basic',
    icon: <Heading className="w-4 h-4" />,
  },
  {
    id: 'bullet',
    type: 'bulletList',
    label: 'Bulleted list',
    hint: '- Create a simple bulleted list',
    category: 'basic',
    icon: <List className="w-4 h-4" />,
  },
  {
    id: 'numbered',
    type: 'numberedList',
    label: 'Numbered list',
    hint: '1. Create a numbered sequence',
    category: 'basic',
    icon: <ListOrdered className="w-4 h-4" />,
  },
  {
    id: 'todo',
    type: 'todoList',
    label: 'To-do list',
    hint: '[ ] Track tasks with checkboxes',
    category: 'basic',
    icon: <CheckSquare className="w-4 h-4 text-emerald-400" />,
  },
  {
    id: 'code',
    type: 'code',
    label: 'Code Box',
    hint: '<> Capture code with syntax highlighting',
    category: 'basic',
    icon: <Code2 className="w-4 h-4 text-amber-400" />,
    language: 'java',
  },
  {
    id: 'callout',
    type: 'callout',
    label: 'Callout',
    hint: '💡 Make text stand out with an icon',
    category: 'basic',
    icon: <AlertCircle className="w-4 h-4 text-yellow-400" />,
  },
  {
    id: 'quote',
    type: 'quote',
    label: 'Quote',
    hint: '" Capture a quotation or citation',
    category: 'basic',
    icon: <Quote className="w-4 h-4 text-slate-300" />,
  },
  {
    id: 'divider',
    type: 'divider',
    label: 'Divider',
    hint: '--- Visually divide blocks',
    category: 'basic',
    icon: <Minus className="w-4 h-4" />,
  },
  {
    id: 'youtube',
    type: 'youtube',
    label: 'YouTube Embed',
    hint: '▶ Responsive video embed',
    category: 'basic',
    icon: <Youtube className="w-4 h-4 text-red-500" />,
  },
  {
    id: 'drivePdf',
    type: 'drivePdf',
    label: 'Google Drive / PDF Link',
    hint: '📄 Embed Google Drive or PDF link',
    category: 'basic',
    icon: <FileText className="w-4 h-4 text-blue-400" />,
  },
];

export const BlogSlashMenu: React.FC<BlogSlashMenuProps> = ({
  isOpen,
  onClose,
  onSelect,
  query,
  setQuery,
  position,
}) => {
  const [selectedIndex, setSelectedIndex] = useState(0);
  const menuRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Filter items
  const filteredItems = MENU_ITEMS.filter((item) => {
    const q = query.toLowerCase().replace(/^\//, '').trim();
    if (!q) return true;
    return (
      item.label.toLowerCase().includes(q) ||
      (item.hint && item.hint.toLowerCase().includes(q)) ||
      item.type.toLowerCase().includes(q)
    );
  });

  useEffect(() => {
    setSelectedIndex(0);
  }, [query]);

  useEffect(() => {
    if (isOpen) {
      setTimeout(() => inputRef.current?.focus(), 50);
    }
  }, [isOpen]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!isOpen) return;

      if (e.key === 'ArrowDown') {
        e.preventDefault();
        setSelectedIndex((prev) => (prev + 1) % (filteredItems.length || 1));
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setSelectedIndex((prev) => (prev - 1 + filteredItems.length) % (filteredItems.length || 1));
      } else if (e.key === 'Enter') {
        e.preventDefault();
        if (filteredItems[selectedIndex]) {
          onSelect(filteredItems[selectedIndex]);
        }
      } else if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, filteredItems, selectedIndex, onSelect, onClose]);

  // Click outside to close
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        onClose();
      }
    };
    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const suggestedItems = filteredItems.filter((i) => i.category === 'suggested');
  const basicItems = filteredItems.filter((i) => i.category === 'basic');

  return (
    <div
      ref={menuRef}
      style={{
        position: 'absolute',
        top: `${position.top}px`,
        left: `${Math.min(position.left, window.innerWidth - 340)}px`,
        zIndex: 9999,
      }}
      className="w-80 max-h-96 overflow-y-auto bg-ground text-ink border-2 border-ink shadow-brutalist p-2 font-sans backdrop-blur-md animate-in fade-in zoom-in-95 duration-100"
    >
      {/* Search Input matching screenshot /Type to search */}
      <div className="px-2 py-1.5 mb-1.5 border-b border-ink-hairline">
        <input
          ref={inputRef}
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="/Type to search"
          className="w-full bg-transparent text-sm text-ink placeholder:text-ink-quiet focus:outline-none font-mono"
        />
      </div>

      {filteredItems.length === 0 ? (
        <div className="py-6 text-center text-xs text-ink-quiet font-mono">
          No matching blocks found
        </div>
      ) : (
        <>
          {suggestedItems.length > 0 && (
            <div className="mb-2">
              <div className="px-2 py-1 text-[11px] font-semibold uppercase tracking-wider text-ink-quiet font-mono">
                Suggested
              </div>
              {suggestedItems.map((item) => {
                const itemIndex = filteredItems.indexOf(item);
                const isSelected = itemIndex === selectedIndex;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onSelect(item)}
                    onMouseEnter={() => setSelectedIndex(itemIndex)}
                    className={`w-full flex items-center justify-between px-2.5 py-2 rounded text-left text-xs transition-colors cursor-pointer ${
                      isSelected
                        ? 'bg-ink text-ground font-medium'
                        : 'text-ink hover:bg-light'
                    }`}
                  >
                    <div className="flex items-center gap-2.5 truncate">
                      <div className="p-1 rounded bg-light border border-ink-hairline shrink-0">
                        {item.icon}
                      </div>
                      <div className="truncate">
                        <div className="font-semibold truncate">{item.label}</div>
                        {item.hint && (
                          <div className={`text-[10px] truncate ${isSelected ? 'text-ground/80' : 'text-ink-quiet'}`}>
                            {item.hint}
                          </div>
                        )}
                      </div>
                    </div>
                    {item.badge && (
                      <span className="text-[10px] px-1.5 py-0.5 rounded font-mono font-bold uppercase bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 border border-emerald-500/40">
                        {item.badge}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          )}

          {basicItems.length > 0 && (
            <div>
              <div className="px-2 py-1 text-[11px] font-semibold uppercase tracking-wider text-ink-quiet font-mono">
                Basic blocks
              </div>
              {basicItems.map((item) => {
                const itemIndex = filteredItems.indexOf(item);
                const isSelected = itemIndex === selectedIndex;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onSelect(item)}
                    onMouseEnter={() => setSelectedIndex(itemIndex)}
                    className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded text-left text-xs transition-colors cursor-pointer ${
                      isSelected
                        ? 'bg-ink text-ground font-medium'
                        : 'text-ink hover:bg-light'
                    }`}
                  >
                    <div className="flex items-center gap-2.5 truncate">
                      <div className="p-1 rounded bg-light border border-ink-hairline shrink-0">
                        {item.icon}
                      </div>
                      <div className="truncate">
                        <div className="font-medium truncate">{item.label}</div>
                      </div>
                    </div>
                    {item.hint && (
                      <span className={`text-[10px] font-mono ${isSelected ? 'text-ground/80' : 'text-ink-quiet'}`}>
                        {item.hint.split(' ')[0]}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          )}
        </>
      )}
    </div>
  );
};
