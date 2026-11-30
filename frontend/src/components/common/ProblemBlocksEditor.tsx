import React, { useState } from 'react';
import {
  Plus,
  Trash2,
  Zap,
  ClipboardList,
  Code,
  Clock,
  HardDrive,
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  ListCollapse,
  ListTree,
} from 'lucide-react';
import { CodeBlockItem, ProblemDifficulty } from '@/types';
import {
  createEmptyProblemBlock,
  createDsaProblemTemplate,
  parseMarkdownToProblemBlocks,
} from '@/utils/codeBlockUtils';

interface ProblemBlocksEditorProps {
  blocks: CodeBlockItem[];
  onChange: (blocks: CodeBlockItem[]) => void;
  defaultLanguage?: string;
}

const SUPPORTED_LANGUAGES = [
  { value: 'java', label: 'Java' },
  { value: 'python', label: 'Python' },
  { value: 'cpp', label: 'C++' },
  { value: 'typescript', label: 'TypeScript' },
  { value: 'javascript', label: 'JavaScript' },
  { value: 'sql', label: 'SQL' },
  { value: 'bash', label: 'Bash / Shell' },
  { value: 'dockerfile', label: 'Dockerfile' },
];

/**
 * ProblemBlocksEditor
 * 
 * Modular Multi-Problem / DSA Code Block Editor:
 * - Tabbed Focus Editor: Zero-scroll fatigue when working with 4-5 problems
 * - List All View: Toggle to see all problems stacked vertically if desired
 * - LeetCode difficulty tags (Easy / Medium / Hard)
 * - Time & Space complexity badges
 * - One-click LeetCode template generator
 * - Smart Paste / Markdown splitter for batch adding 4-5 problems instantly
 */
export const ProblemBlocksEditor: React.FC<ProblemBlocksEditorProps> = ({
  blocks,
  onChange,
  defaultLanguage = 'java',
}) => {
  const [activeTab, setActiveTab] = useState<number>(0);
  const [isListView, setIsListView] = useState<boolean>(false);
  const [showPasteModal, setShowPasteModal] = useState(false);
  const [pasteContent, setPasteContent] = useState('');
  const [pasteError, setPasteError] = useState('');

  // Add new blank problem
  const handleAddBlock = () => {
    const newBlock = createEmptyProblemBlock(blocks.length + 1, defaultLanguage);
    const updated = [...blocks, newBlock];
    onChange(updated);
    setActiveTab(updated.length - 1);
    setIsListView(false);
  };

  // Add pre-filled LeetCode template
  const handleAddTemplate = () => {
    const template = createDsaProblemTemplate(blocks.length + 1, defaultLanguage);
    const updated = [...blocks, template];
    onChange(updated);
    setActiveTab(updated.length - 1);
    setIsListView(false);
  };

  // Remove a problem block
  const handleRemoveBlock = (id: string) => {
    if (blocks.length <= 1) {
      onChange([createEmptyProblemBlock(1, defaultLanguage)]);
      setActiveTab(0);
      return;
    }
    const newBlocks = blocks.filter((b) => b.id !== id);
    onChange(newBlocks);
    setActiveTab((prev) => Math.min(prev, newBlocks.length - 1));
  };

  // Update a single property of a block
  const handleUpdateBlock = (id: string, field: keyof CodeBlockItem, value: any) => {
    onChange(
      blocks.map((b) => (b.id === id ? { ...b, [field]: value } : b))
    );
  };

  // Handle Smart Split / Markdown Paste
  const handleApplySmartPaste = () => {
    if (!pasteContent.trim()) {
      setPasteError('Please paste some markdown notes or code blocks first.');
      return;
    }

    const parsed = parseMarkdownToProblemBlocks(pasteContent, defaultLanguage);
    if (parsed.length === 0) {
      setPasteError('Could not detect any valid code blocks in the pasted text.');
      return;
    }

    const hasMeaningfulContent = blocks.some((b) => b.code.trim().length > 0);
    if (hasMeaningfulContent) {
      onChange([...blocks, ...parsed]);
      setActiveTab(blocks.length);
    } else {
      onChange(parsed);
      setActiveTab(0);
    }

    setPasteContent('');
    setPasteError('');
    setShowPasteModal(false);
    setIsListView(false);
  };

  const renderSingleProblemCard = (block: CodeBlockItem, idx: number) => (
    <div
      key={block.id || idx}
      className="border-2 border-ink p-3 sm:p-4 bg-ground shadow-brutalist-xs relative transition-all"
    >
      {/* Block Top Controls */}
      <div className="flex flex-wrap items-center justify-between gap-2 pb-3 mb-3 border-b border-ink-hairline">
        <div className="flex items-center gap-2 flex-1 min-w-[200px]">
          <span className="tech-pill-black text-[11px] font-mono px-2 py-0.5 shrink-0">
            #{idx + 1}
          </span>
          <input
            type="text"
            value={block.title}
            onChange={(e) => handleUpdateBlock(block.id, 'title', e.target.value)}
            placeholder={`Problem ${idx + 1} Title (e.g. 1. Two Sum)`}
            className="flex-1 bg-ground border border-ink px-2 py-1 font-mono text-xs text-ink font-semibold focus:outline-none focus:ring-1 focus:ring-ink"
          />
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {/* Difficulty Select */}
          <select
            value={block.difficulty || 'Medium'}
            onChange={(e) => handleUpdateBlock(block.id, 'difficulty', e.target.value as ProblemDifficulty)}
            className="bg-ground border border-ink text-xs font-mono px-1.5 py-1 focus:outline-none"
          >
            <option value="Easy">Easy</option>
            <option value="Medium">Medium</option>
            <option value="Hard">Hard</option>
          </select>

          {/* Language Select */}
          <select
            value={block.language || defaultLanguage}
            onChange={(e) => handleUpdateBlock(block.id, 'language', e.target.value)}
            className="bg-ground border border-ink text-xs font-mono px-1.5 py-1 focus:outline-none"
          >
            {SUPPORTED_LANGUAGES.map((lang) => (
              <option key={lang.value} value={lang.value}>
                {lang.label}
              </option>
            ))}
          </select>

          {/* Remove Block */}
          <button
            type="button"
            onClick={() => handleRemoveBlock(block.id)}
            className="w-7 h-7 border border-ink flex items-center justify-center hover:bg-red-50 hover:border-red-600 hover:text-red-600 text-ink-quiet transition-colors"
            title="Remove this problem"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Complexity Badges Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mb-3 font-mono text-xs">
        <div className="flex items-center gap-1.5 border border-ink-hairline px-2 py-1 bg-light/50">
          <Clock className="w-3.5 h-3.5 text-ink-quiet shrink-0" />
          <span className="text-ink-quiet text-[11px] uppercase font-semibold">Time:</span>
          <input
            type="text"
            value={block.timeComplexity || ''}
            onChange={(e) => handleUpdateBlock(block.id, 'timeComplexity', e.target.value)}
            placeholder="e.g. O(N) or O(log N)"
            className="flex-1 bg-transparent text-xs text-ink focus:outline-none"
          />
        </div>

        <div className="flex items-center gap-1.5 border border-ink-hairline px-2 py-1 bg-light/50">
          <HardDrive className="w-3.5 h-3.5 text-ink-quiet shrink-0" />
          <span className="text-ink-quiet text-[11px] uppercase font-semibold">Space:</span>
          <input
            type="text"
            value={block.spaceComplexity || ''}
            onChange={(e) => handleUpdateBlock(block.id, 'spaceComplexity', e.target.value)}
            placeholder="e.g. O(1) or O(N)"
            className="flex-1 bg-transparent text-xs text-ink focus:outline-none"
          />
        </div>
      </div>

      {/* Problem Intuition & Approach / Explanation */}
      <div className="mb-3">
        <label className="block font-mono text-[11px] uppercase font-semibold text-ink-quiet mb-1">
          Problem Approach, Intuition & Explanation (Saved with this problem):
        </label>
        <textarea
          data-lenis-prevent
          onWheel={(e) => e.stopPropagation()}
          rows={3}
          value={block.explanation || ''}
          onChange={(e) => handleUpdateBlock(block.id, 'explanation', e.target.value)}
          placeholder="Write the approach, algorithm steps, or edge cases for this specific problem..."
          className="w-full bg-ground border border-ink p-2 font-sans text-xs text-ink focus:outline-none focus:ring-1 focus:ring-ink"
        />
      </div>

      {/* Code Snippet Box */}
      <div>
        <label className="block font-mono text-[11px] uppercase font-semibold text-ink-quiet mb-1">
          Solution Code ({block.language || defaultLanguage}):
        </label>
        <textarea
          data-lenis-prevent
          onWheel={(e) => e.stopPropagation()}
          rows={6}
          value={block.code}
          onChange={(e) => handleUpdateBlock(block.id, 'code', e.target.value)}
          placeholder={`// Paste or write solution code for ${block.title}...`}
          className="w-full bg-ground border border-ink p-3 font-mono text-xs text-ink leading-relaxed focus:outline-none focus:ring-1 focus:ring-ink"
        />
      </div>

      {/* In Tab Mode: Previous / Next Navigator */}
      {!isListView && blocks.length > 1 && (
        <div className="flex items-center justify-between pt-3 mt-3 border-t border-ink-hairline font-mono text-xs select-none">
          <button
            type="button"
            disabled={activeTab === 0}
            onClick={() => setActiveTab((prev) => Math.max(0, prev - 1))}
            className="tech-pill disabled:opacity-30 flex items-center gap-1 hover:bg-light"
          >
            <ArrowLeft className="w-3 h-3" />
            <span>Prev Problem</span>
          </button>

          <span className="text-ink-quiet text-[11px]">
            Problem {activeTab + 1} of {blocks.length}
          </span>

          <button
            type="button"
            disabled={activeTab >= blocks.length - 1}
            onClick={() => setActiveTab((prev) => Math.min(blocks.length - 1, prev + 1))}
            className="tech-pill disabled:opacity-30 flex items-center gap-1 hover:bg-light"
          >
            <span>Next Problem</span>
            <ArrowRight className="w-3 h-3" />
          </button>
        </div>
      )}
    </div>
  );

  const activeBlock = blocks[activeTab] || blocks[0];

  return (
    <div
      data-lenis-prevent
      onWheel={(e) => e.stopPropagation()}
      className="space-y-4 font-sans"
    >
      {/* Header & Quick Action Buttons */}
      <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-ink-hairline">
        <div className="flex items-center gap-2">
          <Code className="w-4 h-4 text-ink" />
          <span className="font-mono text-xs uppercase font-bold text-ink">
            Problem Code Boxes ({blocks.length})
          </span>
          <span className="text-[11px] text-ink-quiet font-mono">
            {blocks.length === 1 ? '1 Code Box' : `${blocks.length} Problems`}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-1.5 font-mono text-xs">
          <button
            type="button"
            onClick={handleAddTemplate}
            className="tech-pill flex items-center gap-1 hover:bg-ink hover:text-ground text-[11px]"
            title="Add a structured LeetCode problem template"
          >
            <Zap className="w-3 h-3 text-amber-500" />
            <span>+ DSA Template</span>
          </button>

          <button
            type="button"
            onClick={() => setShowPasteModal(true)}
            className="tech-pill flex items-center gap-1 hover:bg-ink hover:text-ground text-[11px]"
            title="Paste markdown with multiple code blocks to auto-split them"
          >
            <ClipboardList className="w-3 h-3 text-blue-500" />
            <span>📋 Smart Paste</span>
          </button>

          <button
            type="button"
            onClick={handleAddBlock}
            className="tech-pill-black flex items-center gap-1 text-[11px]"
            title="Add another problem box"
          >
            <Plus className="w-3 h-3" />
            <span>+ Add Problem</span>
          </button>
        </div>
      </div>

      {/* Multi-Problem Selection Tab Bar (Eliminates Endless Vertical Scroll) */}
      {blocks.length > 1 && (
        <div className="flex flex-wrap items-center justify-between gap-2 p-2 border border-ink bg-light select-none">
          {/* Tabs */}
          <div className="flex items-center overflow-x-auto gap-1.5 scrollbar-thin py-0.5 max-w-full">
            {blocks.map((block, idx) => {
              const isSelected = idx === activeTab && !isListView;
              return (
                <button
                  key={block.id || idx}
                  type="button"
                  onClick={() => {
                    setActiveTab(idx);
                    setIsListView(false);
                  }}
                  className={`flex items-center gap-1.5 px-3 py-1.5 border font-mono text-xs whitespace-nowrap transition-all ${
                    isSelected
                      ? 'bg-ink text-ground font-bold border-ink shadow-brutalist-xs'
                      : 'bg-ground text-ink hover:bg-neutral-200 border-ink-hairline'
                  }`}
                >
                  <span className="font-bold">#{idx + 1}</span>
                  <span className="truncate max-w-[120px] sm:max-w-[160px]">
                    {block.title.replace(/^problem\s*\d*[:.-]?\s*/i, '') || `Problem ${idx + 1}`}
                  </span>
                  {block.difficulty && (
                    <span className="text-[9px] px-1 font-semibold uppercase opacity-80 border border-current">
                      {block.difficulty[0]}
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {/* View Mode Toggle: Focus Tab vs List All */}
          <div className="flex items-center gap-1 font-mono text-[11px] shrink-0 ml-auto">
            <button
              type="button"
              onClick={() => setIsListView(false)}
              className={`px-2 py-1 border border-ink flex items-center gap-1 transition-all ${
                !isListView ? 'bg-ink text-ground font-bold' : 'bg-ground text-ink hover:bg-neutral-200'
              }`}
              title="Focus on one problem at a time (compact, prevents scroll issues)"
            >
              <ListCollapse className="w-3 h-3" />
              <span>Focus Tab</span>
            </button>
            <button
              type="button"
              onClick={() => setIsListView(true)}
              className={`px-2 py-1 border border-ink flex items-center gap-1 transition-all ${
                isListView ? 'bg-ink text-ground font-bold' : 'bg-ground text-ink hover:bg-neutral-200'
              }`}
              title="View all problem cards in a single scrollable list"
            >
              <ListTree className="w-3 h-3" />
              <span>List All</span>
            </button>
          </div>
        </div>
      )}

      {/* Problem Content: Focus Tab vs List All */}
      {isListView ? (
        <div className="space-y-4">
          {blocks.map((block, idx) => renderSingleProblemCard(block, idx))}
        </div>
      ) : (
        renderSingleProblemCard(activeBlock, activeTab)
      )}

      {/* Bottom Quick-Add Bar */}
      <div className="flex items-center justify-between pt-2 border-t border-ink-hairline">
        <span className="text-[11px] font-mono text-ink-quiet">
          All solutions save under this single daily note with zero extra storage.
        </span>
        <button
          type="button"
          onClick={handleAddBlock}
          className="tech-pill flex items-center gap-1.5 text-xs font-mono hover:bg-ink hover:text-ground"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Add Another Problem</span>
        </button>
      </div>

      {/* Smart Paste / Markdown Splitter Modal */}
      {showPasteModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-150">
          <div className="bg-ground border-2 border-ink p-5 sm:p-6 max-w-xl w-full shadow-brutalist animate-in zoom-in-95 duration-150 flex flex-col max-h-[85vh] overflow-hidden">
            <div className="flex items-center justify-between pb-3 border-b border-ink-hairline mb-4 shrink-0">
              <div className="flex items-center gap-2">
                <ClipboardList className="w-4 h-4 text-ink" />
                <span className="font-mono text-xs font-bold uppercase text-ink">
                  Smart Split / Batch Paste (DSA)
                </span>
              </div>
              <button
                type="button"
                onClick={() => {
                  setShowPasteModal(false);
                  setPasteError('');
                }}
                className="font-mono text-xs px-2 py-0.5 border border-ink hover:bg-ink hover:text-ground"
              >
                ESC / Close
              </button>
            </div>

            <div className="flex-1 overflow-y-auto space-y-3 scrollbar-thin pr-1">
              <p className="text-xs text-ink-body">
                Paste your raw daily notes or markdown containing multiple problems and code blocks.
                ReCall will automatically detect problem headings, complexity notes, and separate code blocks into individual problem boxes!
              </p>

              <textarea
                rows={9}
                value={pasteContent}
                onChange={(e) => setPasteContent(e.target.value)}
                placeholder={`Example:\n### Problem 1: Two Sum\nTime: O(N), Space: O(N)\nApproach: Use HashMap\n\`\`\`java\npublic int[] twoSum(...) { ... }\n\`\`\`\n\n### Problem 2: Best Time to Buy and Sell Stock\nTime: O(N), Space: O(1)\n\`\`\`java\npublic int maxProfit(...) { ... }\n\`\`\``}
                className="w-full bg-ground border border-ink p-3 font-mono text-xs text-ink focus:outline-none"
              />

              {pasteError && (
                <div className="flex items-center gap-1 text-red-600 font-mono text-xs">
                  <AlertCircle className="w-3.5 h-3.5" />
                  <span>{pasteError}</span>
                </div>
              )}
            </div>

            <div className="flex items-center justify-end gap-2 mt-4 pt-3 border-t border-ink-hairline font-mono text-xs shrink-0">
              <button
                type="button"
                onClick={() => {
                  setShowPasteModal(false);
                  setPasteError('');
                }}
                className="tech-pill px-3 py-1.5"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleApplySmartPaste}
                className="tech-pill-black px-4 py-1.5"
              >
                Parse & Split Problems
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
