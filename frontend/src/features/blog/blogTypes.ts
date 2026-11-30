export type BlockType =
  | 'paragraph'
  | 'heading1'
  | 'heading2'
  | 'heading3'
  | 'heading4'
  | 'bulletList'
  | 'numberedList'
  | 'todoList'
  | 'code'
  | 'callout'
  | 'quote'
  | 'divider'
  | 'image'
  | 'youtube'
  | 'drivePdf';

export type CalloutType = 'info' | 'idea' | 'warning' | 'success';

export interface BlogBlock {
  id: string;
  type: BlockType;
  content: string; // Text content or URL for media
  language?: string; // For code blocks (java, python, typescript, sql, etc.)
  caption?: string; // For images/embeds
  checked?: boolean; // For todo items
  calloutType?: CalloutType; // For callout blocks
}

export type BlogTheme = 'dark' | 'light' | 'midnight' | 'sepia' | 'minimal';

export interface BlogDocument {
  id?: number;
  title: string;
  slug?: string;
  summary?: string;
  author?: string;
  coverImageUrl?: string;
  icon?: string;
  theme: BlogTheme;
  category: string;
  tags?: string;
  isFavorite?: boolean;
  isArchived?: boolean;
  wordCount?: number;
  readTime?: string;
  blocks: BlogBlock[];
  contentKey?: string;
  contentSizeBytes?: number;
  compressedSizeBytes?: number;
  savingsPercentage?: number;
  createdAt?: string;
  updatedAt?: string;
}

export interface BlogSummaryItem {
  id: number;
  title: string;
  slug: string;
  summary: string;
  author: string;
  coverImageUrl?: string;
  icon?: string;
  theme: BlogTheme;
  category: string;
  tags?: string;
  isFavorite: boolean;
  isArchived: boolean;
  wordCount: number;
  readTime: string;
  contentSizeBytes?: number;
  compressedSizeBytes?: number;
  savingsPercentage?: number;
  createdAt: string;
  updatedAt: string;
}
