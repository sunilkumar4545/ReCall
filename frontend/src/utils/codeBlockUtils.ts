// ==============================================================================
// ReCall by sunil4224 – Multi-Problem / DSA Code Block Utility
// Zero-Storage Overhead Architecture (Serializes cleanly into existing text columns)
// ==============================================================================

export type ProblemDifficulty = 'Easy' | 'Medium' | 'Hard';

export interface CodeBlockItem {
  id: string;
  title: string;              // e.g. "Problem 1: Two Sum", "Approach 1: Hash Map"
  language: string;           // "java", "python", "cpp", "typescript", etc.
  code: string;               // Source code snippet
  explanation?: string;       // Problem approach, intuition, edge cases
  timeComplexity?: string;    // e.g. "O(N)"
  spaceComplexity?: string;   // e.g. "O(N)" or "O(1)"
  difficulty?: ProblemDifficulty;
}

const MULTI_BLOCK_PREFIX = '__RECALL_MULTI_CODE_V1__';

/**
 * Checks whether a raw snippet string contains multi-problem structured JSON.
 */
export function isMultiCodeBlock(rawSnippet?: string | null): boolean {
  if (!rawSnippet) return false;
  const trimmed = rawSnippet.trim();
  if (trimmed.startsWith(MULTI_BLOCK_PREFIX)) return true;
  if (trimmed.startsWith('[') && trimmed.endsWith(']')) {
    try {
      const parsed = JSON.parse(trimmed);
      return Array.isArray(parsed) && parsed.length > 0 && typeof parsed[0] === 'object' && 'code' in parsed[0];
    } catch {
      return false;
    }
  }
  return false;
}

/**
 * Parses a raw code snippet into an array of CodeBlockItem.
 * 100% backward compatible: If the snippet is legacy plain code, wraps it into a single item.
 */
export function parseCodeBlocks(
  rawSnippet?: string | null,
  defaultLang = 'java',
  defaultTitle = 'Solution Code'
): CodeBlockItem[] {
  if (!rawSnippet || !rawSnippet.trim()) {
    return [];
  }

  const trimmed = rawSnippet.trim();

  // Try parsing prefix-tagged or raw JSON array
  let jsonString = '';
  if (trimmed.startsWith(MULTI_BLOCK_PREFIX)) {
    jsonString = trimmed.slice(MULTI_BLOCK_PREFIX.length).trim();
  } else if (trimmed.startsWith('[') && trimmed.endsWith(']')) {
    jsonString = trimmed;
  }

  if (jsonString) {
    try {
      const parsed = JSON.parse(jsonString);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed.map((item, idx) => ({
          id: item.id || `problem-${idx + 1}`,
          title: item.title || `Problem ${idx + 1}`,
          language: item.language || defaultLang,
          code: item.code || '',
          explanation: item.explanation || '',
          timeComplexity: item.timeComplexity || '',
          spaceComplexity: item.spaceComplexity || '',
          difficulty: item.difficulty || undefined,
        }));
      }
    } catch {
      // Fall through to plain text parsing
    }
  }

  // Fallback for legacy single-code notes: return as single block
  return [
    {
      id: 'block-1',
      title: defaultTitle,
      language: defaultLang,
      code: trimmed,
      explanation: '',
    },
  ];
}

/**
 * Serializes an array of CodeBlockItem into a single string.
 * Keeps storage at 0 extra bytes in DB; compresses efficiently via GZIP.
 */
export function serializeCodeBlocks(blocks: CodeBlockItem[]): string {
  const validBlocks = blocks.filter(b => b.code.trim() || b.title.trim());
  if (validBlocks.length === 0) {
    return '';
  }

  // If only 1 simple block without extra metadata, store as plain code for maximum simplicity
  if (
    validBlocks.length === 1 &&
    !validBlocks[0].explanation &&
    !validBlocks[0].timeComplexity &&
    !validBlocks[0].spaceComplexity &&
    !validBlocks[0].difficulty &&
    validBlocks[0].title === 'Solution Code'
  ) {
    return validBlocks[0].code.trim();
  }

  // Store with prefix tag for instant deterministic parsing
  return `${MULTI_BLOCK_PREFIX}${JSON.stringify(validBlocks)}`;
}

/**
 * Generate a new empty problem block with unique ID.
 */
export function createEmptyProblemBlock(index: number, defaultLang = 'java'): CodeBlockItem {
  return {
    id: `prob-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    title: `Problem ${index}: Untitled`,
    language: defaultLang,
    code: '',
    explanation: '',
    timeComplexity: 'O(N)',
    spaceComplexity: 'O(1)',
    difficulty: 'Medium',
  };
}

/**
 * Generate a pre-filled DSA problem template (e.g. for quick LeetCode practice).
 */
export function createDsaProblemTemplate(index: number, defaultLang = 'java'): CodeBlockItem {
  return {
    id: `dsa-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    title: `Problem ${index}: LeetCode #${index}`,
    language: defaultLang,
    difficulty: 'Medium',
    timeComplexity: 'O(N)',
    spaceComplexity: 'O(1)',
    explanation: '### Intuition & Approach:\n- Step 1: Identify pattern (e.g., Two Pointers / Hash Map / Sliding Window).\n- Step 2: Traverse array and track seen elements.\n\n### Complexity Analysis:\n- Time: O(N) single pass\n- Space: O(1) auxiliary space',
    code: defaultLang === 'python'
      ? `class Solution:\n    def solve(self, nums: list[int]) -> int:\n        # Write optimized solution\n        pass\n`
      : defaultLang === 'cpp'
      ? `class Solution {\npublic:\n    int solve(vector<int>& nums) {\n        // Write optimized solution\n        return 0;\n    }\n};`
      : `class Solution {\n    public int solve(int[] nums) {\n        // Write optimized solution\n        return 0;\n    }\n}`,
  };
}

/**
 * Smart Markdown / Raw Text Splitter:
 * Automatically parses text containing multiple problems or markdown code blocks into separate CodeBlockItems.
 */
export function parseMarkdownToProblemBlocks(rawText: string, defaultLang = 'java'): CodeBlockItem[] {
  if (!rawText.trim()) return [];

  // Match pattern: ### or ## Problem Name or Problem X: ... followed by optional explanation and ```lang ... ```
  const codeBlockRegex = /```([a-zA-Z0-9_-]*)\r?\n([\s\S]*?)```/g;
  const matches: { lang: string; code: string; index: number; length: number }[] = [];
  let match: RegExpExecArray | null;

  while ((match = codeBlockRegex.exec(rawText)) !== null) {
    matches.push({
      lang: match[1]?.trim() || defaultLang,
      code: match[2]?.trim() || '',
      index: match.index,
      length: match[0].length,
    });
  }

  if (matches.length <= 1) {
    // If only 1 or 0 code blocks, check if there are problem headings
    return [
      {
        id: `prob-1`,
        title: 'Problem 1',
        language: matches[0]?.lang || defaultLang,
        code: matches[0]?.code || rawText.trim(),
        explanation: '',
      },
    ];
  }

  // Multi-code blocks detected: extract preceding text as problem title/explanation
  const blocks: CodeBlockItem[] = [];
  let prevEnd = 0;

  for (let i = 0; i < matches.length; i++) {
    const m = matches[i];
    const textBefore = rawText.slice(prevEnd, m.index).trim();
    prevEnd = m.index + m.length;

    // Extract title from headers like "# Problem 1", "### 1. Two Sum", "Problem 1:"
    let title = `Problem ${i + 1}`;
    let explanation = textBefore;

    const titleMatch = textBefore.match(/(?:^|\n)(?:#{1,4}\s*|Problem\s*\d*[:.-]?\s*)([^\n]+)/i);
    if (titleMatch && titleMatch[1]) {
      title = titleMatch[1].trim();
      // Remove header from explanation
      explanation = textBefore.replace(titleMatch[0], '').trim();
    }

    // Try extracting time and space complexity
    const timeMatch = textBefore.match(/time(?:\s*complexity)?\s*[:=]\s*([O0]\([^)]+\))/i);
    const spaceMatch = textBefore.match(/space(?:\s*complexity)?\s*[:=]\s*([O0]\([^)]+\))/i);

    // Try extracting difficulty
    let difficulty: ProblemDifficulty | undefined;
    if (/\b(?:easy)\b/i.test(textBefore)) difficulty = 'Easy';
    else if (/\b(?:hard)\b/i.test(textBefore)) difficulty = 'Hard';
    else if (/\b(?:medium)\b/i.test(textBefore)) difficulty = 'Medium';

    blocks.push({
      id: `prob-${i + 1}`,
      title,
      language: m.lang || defaultLang,
      code: m.code,
      explanation,
      timeComplexity: timeMatch ? timeMatch[1] : undefined,
      spaceComplexity: spaceMatch ? spaceMatch[1] : undefined,
      difficulty,
    });
  }

  return blocks;
}
