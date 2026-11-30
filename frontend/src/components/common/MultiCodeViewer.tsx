import React, { useState } from 'react';
import { Layers, Clock, HardDrive, ListCollapse, ListTree } from 'lucide-react';
import { CodeBlockItem, ProblemDifficulty } from '@/types';
import { CodeBox } from './CodeBox';

interface MultiCodeViewerProps {
  blocks: CodeBlockItem[];
  defaultCategorySlug?: string;
  defaultLanguage?: string;
}

const getDifficultyPill = (difficulty?: ProblemDifficulty) => {
  if (!difficulty) return null;
  switch (difficulty) {
    case 'Easy':
      return (
        <span className="font-mono text-[10px] font-bold px-2 py-0.5 border border-green-600 bg-green-500/10 text-green-700 dark:text-green-400">
          EASY
        </span>
      );
    case 'Hard':
      return (
        <span className="font-mono text-[10px] font-bold px-2 py-0.5 border border-red-600 bg-red-500/10 text-red-700 dark:text-red-400">
          HARD
        </span>
      );
    case 'Medium':
    default:
      return (
        <span className="font-mono text-[10px] font-bold px-2 py-0.5 border border-amber-600 bg-amber-500/10 text-amber-700 dark:text-amber-400">
          MEDIUM
        </span>
      );
  }
};

/**
 * MultiCodeViewer
 * 
 * Interactive reader for multi-problem DSA notes:
 * - Tabbed navigation per problem with LeetCode difficulty badges
 * - Toggle between Single Problem Focus vs Expanded View (all problems)
 * - Per-problem complexity metrics (Time: O(N), Space: O(1))
 * - Dedicated approach notes & syntax-highlighted code boxes
 */
export const MultiCodeViewer: React.FC<MultiCodeViewerProps> = ({
  blocks,
  defaultCategorySlug = 'dsa',
  defaultLanguage = 'java',
}) => {
  const [activeTab, setActiveTab] = useState<number>(0);
  const [isExpanded, setIsExpanded] = useState<boolean>(false);

  if (!blocks || blocks.length === 0) {
    return null;
  }

  // If there's only 1 simple block without extra notes or title
  if (blocks.length === 1 && !blocks[0].explanation && !blocks[0].timeComplexity && !blocks[0].difficulty) {
    return (
      <div className="my-6">
        <CodeBox
          code={blocks[0].code}
          language={blocks[0].language || defaultLanguage}
          filename={`${defaultCategorySlug}.${blocks[0].language || defaultLanguage}`}
        />
      </div>
    );
  }

  const activeBlock = blocks[activeTab] || blocks[0];

  return (
    <div className="my-6 border-2 border-ink shadow-brutalist-sm bg-ground">
      {/* Header Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 border-b-2 border-ink bg-light select-none">
        <div className="flex items-center gap-2">
          <Layers className="w-4 h-4 text-ink" />
          <span className="font-mono text-xs font-bold uppercase tracking-wider text-ink">
            DSA Solutions ({blocks.length} {blocks.length === 1 ? 'Problem' : 'Problems'})
          </span>
        </div>

        {/* View Toggle: Tab Focus vs Show All */}
        {blocks.length > 1 && (
          <div className="flex items-center gap-1 font-mono text-[11px]">
            <button
              onClick={() => setIsExpanded(false)}
              className={`px-2.5 py-1 border border-ink flex items-center gap-1 transition-all ${
                !isExpanded ? 'bg-ink text-ground font-bold' : 'bg-ground text-ink hover:bg-neutral-200 dark:hover:bg-neutral-800'
              }`}
              title="Focus on one problem at a time"
            >
              <ListCollapse className="w-3 h-3" />
              <span>Tab View</span>
            </button>
            <button
              onClick={() => setIsExpanded(true)}
              className={`px-2.5 py-1 border border-ink flex items-center gap-1 transition-all ${
                isExpanded ? 'bg-ink text-ground font-bold' : 'bg-ground text-ink hover:bg-neutral-200 dark:hover:bg-neutral-800'
              }`}
              title="Show all problems sequentially"
            >
              <ListTree className="w-3 h-3" />
              <span>Show All</span>
            </button>
          </div>
        )}
      </div>

      {/* Problem Tabs Navigation (when not in full expanded mode) */}
      {!isExpanded && blocks.length > 1 && (
        <div className="flex items-center overflow-x-auto border-b border-ink-hairline bg-ground scrollbar-thin px-2 py-1.5 gap-1.5">
          {blocks.map((block, idx) => {
            const isSelected = idx === activeTab;
            return (
              <button
                key={block.id || idx}
                onClick={() => setActiveTab(idx)}
                className={`flex items-center gap-2 px-3 py-1.5 border font-mono text-xs whitespace-nowrap transition-all ${
                  isSelected
                    ? 'border-ink bg-ink text-ground font-bold shadow-brutalist-xs'
                    : 'border-ink-hairline bg-ground text-ink-body hover:border-ink hover:text-ink'
                }`}
              >
                <span>#{idx + 1}</span>
                <span className="truncate max-w-[140px] sm:max-w-[200px]">
                  {block.title.replace(/^problem\s*\d*[:.-]?\s*/i, '') || `Problem ${idx + 1}`}
                </span>
                {getDifficultyPill(block.difficulty)}
              </button>
            );
          })}
        </div>
      )}

      {/* Problem Display */}
      {isExpanded ? (
        // Expanded View: Render all problems sequentially
        <div className="p-4 sm:p-6 space-y-8 divide-y-2 divide-ink-hairline">
          {blocks.map((block, idx) => (
            <div key={block.id || idx} className={idx > 0 ? 'pt-8' : ''}>
              <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                <div className="flex items-center gap-2">
                  <span className="tech-pill-black text-xs font-mono">
                    #{idx + 1}
                  </span>
                  <h3 className="font-sans text-base sm:text-lg font-bold text-ink">
                    {block.title}
                  </h3>
                  {getDifficultyPill(block.difficulty)}
                </div>

                <div className="flex items-center gap-2 font-mono text-xs">
                  {block.timeComplexity && (
                    <span className="tech-pill flex items-center gap-1 text-[11px]" title="Time Complexity">
                      <Clock className="w-3 h-3" />
                      <span>{block.timeComplexity}</span>
                    </span>
                  )}
                  {block.spaceComplexity && (
                    <span className="tech-pill flex items-center gap-1 text-[11px]" title="Space Complexity">
                      <HardDrive className="w-3 h-3" />
                      <span>{block.spaceComplexity}</span>
                    </span>
                  )}
                </div>
              </div>

              {/* Problem Explanation / Approach */}
              {block.explanation && (
                <div className="p-3 mb-3 border border-ink-hairline bg-light/50 font-sans text-sm text-ink-body leading-relaxed whitespace-pre-line">
                  {block.explanation}
                </div>
              )}

              {/* Code Box */}
              <CodeBox
                code={block.code}
                language={block.language || defaultLanguage}
                filename={`${block.title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}.${block.language || defaultLanguage}`}
              />
            </div>
          ))}
        </div>
      ) : (
        // Tab View: Render active problem in focus
        <div className="p-4 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
            <div className="flex items-center gap-2">
              <span className="tech-pill-black text-xs font-mono">
                #{activeTab + 1}
              </span>
              <h3 className="font-sans text-lg sm:text-xl font-bold text-ink">
                {activeBlock.title}
              </h3>
              {getDifficultyPill(activeBlock.difficulty)}
            </div>

            <div className="flex items-center gap-2 font-mono text-xs">
              {activeBlock.timeComplexity && (
                <span className="tech-pill flex items-center gap-1 text-[11px]" title="Time Complexity">
                  <Clock className="w-3 h-3 text-ink-quiet" />
                  <span>Time: {activeBlock.timeComplexity}</span>
                </span>
              )}
              {activeBlock.spaceComplexity && (
                <span className="tech-pill flex items-center gap-1 text-[11px]" title="Space Complexity">
                  <HardDrive className="w-3 h-3 text-ink-quiet" />
                  <span>Space: {activeBlock.spaceComplexity}</span>
                </span>
              )}
            </div>
          </div>

          {/* Problem Explanation / Approach */}
          {activeBlock.explanation && (
            <div className="p-4 mb-4 border border-ink-hairline bg-light/40 font-sans text-sm text-ink-body leading-relaxed whitespace-pre-line border-l-4 border-l-ink">
              {activeBlock.explanation}
            </div>
          )}

          {/* Code Box */}
          <CodeBox
            code={activeBlock.code}
            language={activeBlock.language || defaultLanguage}
            filename={`${activeBlock.title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}.${activeBlock.language || defaultLanguage}`}
          />
        </div>
      )}
    </div>
  );
};
