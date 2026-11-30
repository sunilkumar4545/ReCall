import React, { useState, useEffect } from 'react';
import {
  Search,
  Plus,
  BookOpen,
  Star,
  Sparkles,
  ArrowRight,
  Trash2,
  LayoutGrid,
  List as ListIcon,
  X,
  Loader2,
  FileText,
} from 'lucide-react';
import { BlogDocument, BlogSummaryItem, BlogTheme } from './blogTypes';
import { BlogEditor } from './BlogEditor';
import { BlogReader } from './BlogReader';
import { api, BlogDocumentResponse } from '../../services/api';

interface BlogDashboardProps {
  isOpen: boolean;
  onClose: () => void;
  isAdmin?: boolean;
  initialMode?: 'dashboard' | 'editor';
}

export const BlogDashboard: React.FC<BlogDashboardProps> = ({
  isOpen,
  onClose,
  isAdmin = true,
  initialMode = 'dashboard',
}) => {
  // Navigation sub-views: 'dashboard' | 'editor' | 'reader'
  const [currentView, setCurrentView] = useState<'dashboard' | 'editor' | 'reader'>(initialMode);
  const [selectedBlog, setSelectedBlog] = useState<BlogDocument | null>(null);

  useEffect(() => {
    if (isOpen) {
      if (initialMode === 'editor') {
        setSelectedBlog(null);
        setCurrentView('editor');
      } else {
        setCurrentView('dashboard');
      }
    }
  }, [isOpen, initialMode]);

  // Blog list state
  const [blogs, setBlogs] = useState<BlogSummaryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [onlyFavorites, setOnlyFavorites] = useState(false);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');

  const fetchBlogs = async () => {
    setLoading(true);
    try {
      let data: BlogDocumentResponse[] = [];
      if (searchQuery.trim()) {
        data = await api.searchBlogs(searchQuery.trim());
      } else if (onlyFavorites) {
        data = await api.getFavoriteBlogs();
      } else {
        data = await api.getBlogs();
      }

      const mapped: BlogSummaryItem[] = data.map((b) => ({
        id: b.id,
        title: b.title,
        slug: b.slug,
        summary: b.summary,
        author: b.author,
        coverImageUrl: b.coverImageUrl,
        icon: b.icon,
        theme: (b.theme as BlogTheme) || 'dark',
        category: b.category,
        tags: b.tags,
        isFavorite: b.isFavorite,
        isArchived: b.isArchived,
        wordCount: b.wordCount,
        readTime: b.readTime,
        contentSizeBytes: b.contentSizeBytes,
        compressedSizeBytes: b.compressedSizeBytes,
        savingsPercentage: b.savingsPercentage,
        createdAt: b.createdAt,
        updatedAt: b.updatedAt,
      }));

      setBlogs(mapped);
    } catch (err) {
      console.error('Failed to load blogs:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isOpen) {
      fetchBlogs();
      const prev = document.body.style.overflow;
      document.body.style.overflow = 'hidden';
      return () => {
        document.body.style.overflow = prev;
      };
    }
  }, [isOpen, searchQuery, onlyFavorites]);

  if (!isOpen) return null;

  // Open blog in reader
  const handleOpenReader = async (blogItem: BlogSummaryItem) => {
    setLoading(true);
    try {
      const fullDoc = await api.getBlogById(blogItem.id);
      let parsedBlocks = [];
      try {
        parsedBlocks = JSON.parse(fullDoc.content);
      } catch {
        parsedBlocks = [{ id: '1', type: 'paragraph', content: fullDoc.content || '' }];
      }

      setSelectedBlog({
        id: fullDoc.id,
        title: fullDoc.title,
        slug: fullDoc.slug,
        author: fullDoc.author,
        coverImageUrl: fullDoc.coverImageUrl,
        theme: (fullDoc.theme as BlogTheme) || 'dark',
        category: fullDoc.category,
        tags: fullDoc.tags,
        isFavorite: fullDoc.isFavorite,
        wordCount: fullDoc.wordCount,
        readTime: fullDoc.readTime,
        blocks: parsedBlocks,
        savingsPercentage: fullDoc.savingsPercentage,
        createdAt: fullDoc.createdAt,
        updatedAt: fullDoc.updatedAt,
      });
      setCurrentView('reader');
    } catch (err) {
      console.error('Error fetching blog document:', err);
    } finally {
      setLoading(false);
    }
  };

  // Open editor for a new blank canvas
  const handleNewBlog = () => {
    setSelectedBlog(null);
    setCurrentView('editor');
  };

  // Open editor for an existing blog
  const handleEditBlog = (blog: BlogDocument) => {
    setSelectedBlog(blog);
    setCurrentView('editor');
  };

  const handleDeleteBlog = async (e: React.MouseEvent, id: number) => {
    e.stopPropagation();
    if (!window.confirm('Are you sure you want to delete this blog? The compressed blob will be removed.')) return;
    try {
      await api.deleteBlog(id);
      setBlogs((prev) => prev.filter((b) => b.id !== id));
    } catch (err) {
      console.error('Failed to delete blog:', err);
    }
  };

  const handleToggleFavorite = async (id: number) => {
    try {
      const res = await api.toggleFavoriteBlog(id);
      setBlogs((prev) =>
        prev.map((b) => (b.id === id ? { ...b, isFavorite: res.isFavorite } : b))
      );
    } catch (err) {
      console.error('Failed to toggle favorite:', err);
    }
  };

  // Render Sub-Views
  if (currentView === 'editor') {
    return (
      <BlogEditor
        initialBlog={selectedBlog}
        onBack={() => {
          fetchBlogs();
          setCurrentView('dashboard');
        }}
        onPreview={(doc) => {
          setSelectedBlog(doc);
          setCurrentView('reader');
        }}
        onSaved={(doc) => {
          setSelectedBlog(doc);
        }}
      />
    );
  }

  if (currentView === 'reader' && selectedBlog) {
    return (
      <BlogReader
        blog={selectedBlog}
        onBack={() => {
          fetchBlogs();
          setCurrentView('dashboard');
        }}
        onEdit={handleEditBlog}
        onToggleFavorite={handleToggleFavorite}
      />
    );
  }

  const categories = [
    'all',
    'Engineering',
    'DSA & Algorithms',
    'System Design',
    'DevOps & Cloud',
    'AI & Machine Learning',
  ];

  const filteredBlogs = blogs.filter((b) => {
    if (selectedCategory !== 'all' && b.category !== selectedCategory) return false;
    return true;
  });

  return (
    <div
      data-lenis-prevent
      className="fixed inset-0 z-50 bg-[#0a0a0a] text-neutral-100 flex flex-col font-sans overflow-hidden select-text"
    >
      {/* Top Navigation Bar */}
      <header className="h-16 border-b border-neutral-800 bg-[#121212] px-6 flex items-center justify-between shrink-0">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
            <BookOpen className="w-4 h-4" />
          </div>
          <div>
            <h1 className="text-sm font-bold tracking-wider uppercase font-mono text-neutral-200">
              ReCall / Technical Blog & Architecture
            </h1>
            <p className="text-[11px] text-neutral-500 hidden sm:block">
              Zero-bloat Notion canvas with Claim-Check compression
            </p>
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-3">
          {/* Create New Blog Button */}
          <button
            type="button"
            onClick={handleNewBlog}
            className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold bg-emerald-500 hover:bg-emerald-400 text-black transition-all shadow-md active:scale-95"
          >
            <Plus className="w-4 h-4" />
            <span>+ New Blog</span>
          </button>

          <div className="h-5 w-[1px] bg-neutral-800 mx-1" />

          {/* Close Dashboard Button */}
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg border border-neutral-800 hover:bg-neutral-800 text-neutral-400 hover:text-white transition-colors"
            title="Close Blog Space"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      </header>

      {/* Main Content Area */}
      <div className="flex-1 overflow-y-auto p-6 md:p-10 max-w-7xl mx-auto w-full">
        {/* Search, Filter, and Controls Bar */}
        <div className="mb-8 space-y-4">
          <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
            {/* Search Input */}
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-500" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search articles, topics, author, tags..."
                className="w-full pl-10 pr-4 py-2 bg-neutral-900 border border-neutral-800 rounded-xl text-xs text-neutral-200 placeholder-neutral-500 focus:outline-none focus:border-emerald-500 transition-colors"
              />
            </div>

            {/* View Toggles & Star Filter */}
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setOnlyFavorites(!onlyFavorites)}
                className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-medium border transition-colors ${
                  onlyFavorites
                    ? 'bg-amber-950/40 border-amber-500/50 text-amber-300'
                    : 'bg-neutral-900 border-neutral-800 text-neutral-400 hover:text-white'
                }`}
              >
                <Star className="w-3.5 h-3.5 fill-current" />
                <span>Starred</span>
              </button>

              <div className="flex items-center bg-neutral-900 border border-neutral-800 rounded-xl p-1">
                <button
                  type="button"
                  onClick={() => setViewMode('grid')}
                  className={`p-1.5 rounded-lg transition-colors ${
                    viewMode === 'grid' ? 'bg-neutral-800 text-white' : 'text-neutral-500 hover:text-white'
                  }`}
                  title="Grid View"
                >
                  <LayoutGrid className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode('list')}
                  className={`p-1.5 rounded-lg transition-colors ${
                    viewMode === 'list' ? 'bg-neutral-800 text-white' : 'text-neutral-500 hover:text-white'
                  }`}
                  title="List View"
                >
                  <ListIcon className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>

          {/* Category Chips */}
          <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`px-3 py-1 rounded-full text-xs font-medium uppercase tracking-wider whitespace-nowrap transition-colors ${
                  selectedCategory === cat
                    ? 'bg-emerald-500 text-black font-semibold'
                    : 'bg-neutral-900 border border-neutral-800 text-neutral-400 hover:bg-neutral-800 hover:text-neutral-200'
                }`}
              >
                {cat === 'all' ? 'All Articles' : cat}
              </button>
            ))}
          </div>
        </div>

        {/* Loading State */}
        {loading && (
          <div className="py-24 flex flex-col items-center justify-center gap-3 text-neutral-500">
            <Loader2 className="w-6 h-6 animate-spin text-emerald-500" />
            <span className="text-xs font-mono">Loading technical archives...</span>
          </div>
        )}

        {/* Empty State */}
        {!loading && filteredBlogs.length === 0 && (
          <div className="py-24 text-center border border-dashed border-neutral-800 rounded-2xl p-8 bg-neutral-900/30">
            <FileText className="w-10 h-10 text-neutral-600 mx-auto mb-3" />
            <h3 className="text-base font-semibold text-neutral-300 mb-1">
              No technical blogs found
            </h3>
            <p className="text-xs text-neutral-500 max-w-sm mx-auto mb-6">
              Start writing architecture notes, algorithms, system design write-ups, or code insights with Notion-style freedom.
            </p>
            <button
              type="button"
              onClick={handleNewBlog}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold bg-emerald-500 text-black hover:bg-emerald-400 transition-colors shadow-lg"
            >
              <Plus className="w-4 h-4" />
              <span>Create First Blog Document</span>
            </button>
          </div>
        )}

        {/* Grid View */}
        {!loading && viewMode === 'grid' && filteredBlogs.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredBlogs.map((b) => (
              <div
                key={b.id}
                onClick={() => handleOpenReader(b)}
                className="group relative bg-[#141416] border border-neutral-800/80 hover:border-emerald-500/50 rounded-2xl p-5 flex flex-col justify-between transition-all duration-200 hover:shadow-xl hover:-translate-y-0.5 cursor-pointer"
              >
                <div>
                  {/* Top Bar: Category & Savings Badge */}
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono uppercase bg-neutral-900 text-neutral-400 border border-neutral-800">
                      {b.category || 'Engineering'}
                    </span>
                    {b.savingsPercentage && b.savingsPercentage > 0 ? (
                      <span className="flex items-center gap-1 text-[10px] font-mono text-emerald-400 bg-emerald-950/60 px-2 py-0.5 rounded-full border border-emerald-800/60">
                        <Sparkles className="w-2.5 h-2.5" />
                        <span>{b.savingsPercentage.toFixed(0)}% Saved</span>
                      </span>
                    ) : null}
                  </div>

                  {/* Blog Title */}
                  <h3 className="text-lg font-bold text-neutral-100 group-hover:text-emerald-400 transition-colors line-clamp-2 mb-2 leading-snug">
                    {b.title}
                  </h3>

                  {/* Summary / Excerpt */}
                  {b.summary ? (
                    <p className="text-xs text-neutral-400 line-clamp-2 mb-4 leading-relaxed">
                      {b.summary}
                    </p>
                  ) : null}
                </div>

                {/* Bottom Footer: Author Attribution, Read Time, Actions */}
                <div className="mt-4 pt-3 border-t border-neutral-800/60 flex items-center justify-between text-xs text-neutral-500">
                  <div className="flex items-center gap-2 truncate">
                    <div className="w-5 h-5 rounded-full bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400 font-bold text-[10px] shrink-0">
                      {b.author ? b.author[0].toUpperCase() : 'R'}
                    </div>
                    <span className="truncate font-medium text-neutral-300">@{b.author || 'Recall4224'}</span>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <span className="text-[11px]">{b.readTime || '2 min'}</span>

                    {/* Delete button */}
                    {isAdmin && (
                      <button
                        type="button"
                        onClick={(e) => handleDeleteBlog(e, b.id)}
                        className="opacity-0 group-hover:opacity-100 p-1 hover:bg-red-950/60 rounded text-neutral-500 hover:text-red-400 transition-opacity"
                        title="Delete blog"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* List View */}
        {!loading && viewMode === 'list' && filteredBlogs.length > 0 && (
          <div className="space-y-3">
            {filteredBlogs.map((b) => (
              <div
                key={b.id}
                onClick={() => handleOpenReader(b)}
                className="group flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-4 rounded-xl bg-[#141416] border border-neutral-800/80 hover:border-emerald-500/50 transition-all hover:bg-neutral-900/60 cursor-pointer"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2 mb-1.5">
                    <span className="px-2 py-0.5 rounded text-[10px] font-mono uppercase bg-neutral-900 text-neutral-400 border border-neutral-800">
                      {b.category || 'Engineering'}
                    </span>
                    <span className="text-xs text-neutral-500">•</span>
                    <span className="text-xs text-neutral-400">Written by @{b.author || 'Recall4224'}</span>
                  </div>
                  <h3 className="text-base font-bold text-neutral-100 group-hover:text-emerald-400 transition-colors truncate">
                    {b.title}
                  </h3>
                </div>

                <div className="flex items-center gap-4 shrink-0 text-xs text-neutral-500">
                  {b.savingsPercentage && b.savingsPercentage > 0 ? (
                    <span className="hidden sm:inline-flex items-center gap-1 text-[11px] font-mono text-emerald-400 bg-emerald-950/60 px-2 py-0.5 rounded border border-emerald-800/60">
                      <Sparkles className="w-3 h-3" />
                      <span>{b.savingsPercentage.toFixed(0)}% Saved</span>
                    </span>
                  ) : null}

                  <span className="text-xs font-mono">{b.readTime || '2 min'}</span>

                  <ArrowRight className="w-4 h-4 text-neutral-600 group-hover:text-emerald-400 transition-colors" />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
