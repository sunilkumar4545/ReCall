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
import { BlogDocument, BlogSummaryItem } from './blogTypes';
import { BlogEditor } from './BlogEditor';
import { BlogReader } from './BlogReader';
import { ThemeToggle } from '@/components/common/ThemeToggle';
import { toast } from '@/components/common/Toast';
import { api, BlogDocumentResponse } from '../../services/api';
import { authApi } from '@/services/authApi';

interface BlogDashboardProps {
  isOpen: boolean;
  onClose: () => void;
  isAdmin?: boolean;
  initialMode?: 'dashboard' | 'editor';
  onRequireLogin?: () => void;
}

export const BlogDashboard: React.FC<BlogDashboardProps> = ({
  isOpen,
  onClose,
  isAdmin = true,
  initialMode = 'dashboard',
  onRequireLogin,
}) => {
  const currentUser = authApi.getStoredUser();

  // Navigation sub-views: 'dashboard' | 'editor' | 'reader'
  const [currentView, setCurrentView] = useState<'dashboard' | 'editor' | 'reader'>(initialMode);
  const [selectedBlog, setSelectedBlog] = useState<BlogDocument | null>(null);

  // Blog list state
  const [blogs, setBlogs] = useState<BlogSummaryItem[]>([]);
  const [systemCategories, setSystemCategories] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [onlyFavorites, setOnlyFavorites] = useState(false);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');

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
        theme: 'dark',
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

      // Fetch dynamic categories from database
      try {
        const catList = await api.getCategories();
        if (catList && catList.length > 0) {
          setSystemCategories(catList.map((c) => c.name));
        }
      } catch (catErr) {
        console.warn('Could not load categories:', catErr);
      }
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
        summary: fullDoc.summary,
        author: fullDoc.author,
        coverImageUrl: fullDoc.coverImageUrl,
        icon: fullDoc.icon || '📝',
        theme: 'dark',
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
      toast.error('Failed to Open Article', 'Could not decompress blog document');
    } finally {
      setLoading(false);
    }
  };

  // Open editor for a new blank canvas
  const handleNewBlog = () => {
    if (!currentUser && !authApi.isAuthenticated()) {
      toast.warning('Authentication Required', 'Please log in to write articles.');
      if (onRequireLogin) onRequireLogin();
      return;
    }
    setSelectedBlog(null);
    setCurrentView('editor');
  };

  // Open editor for an existing blog
  const handleEditBlog = (blog: BlogDocument) => {
    if (!currentUser && !authApi.isAuthenticated()) {
      toast.warning('Authentication Required', 'Please log in to edit articles.');
      if (onRequireLogin) onRequireLogin();
      return;
    }
    setSelectedBlog(blog);
    setCurrentView('editor');
  };

  const handleDeleteBlog = async (e: React.MouseEvent, id: number) => {
    e.stopPropagation();
    if (!currentUser && !authApi.isAuthenticated()) {
      toast.warning('Authentication Required', 'Please log in to delete articles.');
      if (onRequireLogin) onRequireLogin();
      return;
    }
    if (!window.confirm('Are you sure you want to delete this blog? The compressed blob will be removed.')) return;
    try {
      await api.deleteBlog(id);
      setBlogs((prev) => prev.filter((b) => b.id !== id));
      toast.delete('Blog Deleted', 'Article and compressed Claim-Check blob removed');
    } catch (err) {
      console.error('Failed to delete blog:', err);
      toast.error('Delete Failed', 'You might not have permission to delete this article');
    }
  };

  const handleToggleFavorite = async (id: number) => {
    if (!currentUser && !authApi.isAuthenticated()) {
      toast.warning('Authentication Required', 'Please log in to star articles.');
      if (onRequireLogin) onRequireLogin();
      return;
    }
    try {
      const res = await api.toggleFavoriteBlog(id);
      setBlogs((prev) =>
        prev.map((b) => (b.id === id ? { ...b, isFavorite: res.isFavorite } : b))
      );
      toast.info(res.isFavorite ? 'Starred article ⭐' : 'Unstarred article');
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
        onRequireLogin={onRequireLogin}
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
        onRequireLogin={onRequireLogin}
      />
    );
  }

  // Dynamically derive all categories from database categories and existing blogs
  const categories = Array.from(
    new Set([
      'all',
      ...systemCategories,
      ...(blogs.map((b) => b.category).filter(Boolean) as string[]),
    ])
  );

  const filteredBlogs = blogs.filter((b) => {
    if (selectedCategory !== 'all' && b.category?.toLowerCase() !== selectedCategory.toLowerCase()) return false;
    return true;
  });

  return (
    <div
      data-lenis-prevent
      className="fixed inset-0 z-50 bg-ground text-ink flex flex-col font-sans overflow-hidden select-text transition-colors duration-200"
    >
      {/* Top Navigation Bar - Shared Koval SEO Header */}
      <header className="h-16 border-b border-ink-hairline bg-ground/90 px-6 flex items-center justify-between shrink-0 backdrop-blur-md">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded bg-light border border-ink-hairline flex items-center justify-center text-ink">
            <BookOpen className="w-4 h-4" />
          </div>
          <div>
            <h1 className="text-sm font-bold tracking-wider uppercase font-mono text-ink">
              ReCall / Technical Blog & Architecture
            </h1>
            <p className="text-[11px] text-ink-quiet hidden sm:block font-mono">
              Zero-bloat Notion canvas with Claim-Check compression
            </p>
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-3">
          {/* Universal Theme Toggle */}
          <ThemeToggle />

          {/* Create New Blog Button */}
          <button
            type="button"
            onClick={handleNewBlog}
            className="flex items-center gap-1.5 px-3.5 py-1.5 rounded text-xs font-semibold bg-ink text-ground hover:bg-neutral-800 transition-all shadow-sm active:scale-95 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>+ New Blog</span>
          </button>

          <div className="h-5 w-[1px] bg-ink-hairline mx-1" />

          {/* Close Dashboard Button */}
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded border border-ink-hairline hover:bg-light text-ink transition-colors cursor-pointer"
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
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-ink-quiet" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search articles, topics, author, tags..."
                className="w-full pl-10 pr-4 py-2 bg-light border border-ink-hairline rounded text-xs text-ink placeholder:text-ink-quiet focus:outline-none focus:border-ink transition-colors font-mono"
              />
            </div>

            {/* View Toggles & Star Filter */}
            <div className="flex items-center gap-2 font-mono">
              <button
                type="button"
                onClick={() => setOnlyFavorites(!onlyFavorites)}
                className={`flex items-center gap-1.5 px-3 py-2 rounded text-xs font-medium border transition-colors cursor-pointer ${
                  onlyFavorites
                    ? 'bg-amber-500/10 border-amber-500 text-amber-600 dark:text-amber-400 font-bold'
                    : 'bg-light border-ink-hairline text-ink-quiet hover:text-ink'
                }`}
              >
                <Star className="w-3.5 h-3.5 fill-current" />
                <span>Starred</span>
              </button>

              <div className="flex items-center bg-light border border-ink-hairline rounded p-0.5">
                <button
                  type="button"
                  onClick={() => setViewMode('grid')}
                  className={`p-1.5 rounded transition-colors cursor-pointer ${
                    viewMode === 'grid' ? 'bg-ground text-ink shadow-xs' : 'text-ink-quiet hover:text-ink'
                  }`}
                  title="Grid View"
                >
                  <LayoutGrid className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode('list')}
                  className={`p-1.5 rounded transition-colors cursor-pointer ${
                    viewMode === 'list' ? 'bg-ground text-ink shadow-xs' : 'text-ink-quiet hover:text-ink'
                  }`}
                  title="List View"
                >
                  <ListIcon className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>

          {/* Category Chips */}
          <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none font-mono">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`px-3 py-1 rounded-full text-xs font-medium uppercase tracking-wider whitespace-nowrap transition-colors cursor-pointer ${
                  selectedCategory === cat
                    ? 'bg-ink text-ground font-semibold shadow-xs'
                    : 'bg-light border border-ink-hairline text-ink-quiet hover:text-ink'
                }`}
              >
                {cat === 'all' ? 'All Articles' : cat}
              </button>
            ))}
          </div>
        </div>

        {/* Loading State */}
        {loading && (
          <div className="py-24 flex flex-col items-center justify-center gap-3 text-ink-quiet font-mono">
            <Loader2 className="w-6 h-6 animate-spin text-ink" />
            <span className="text-xs">Loading technical archives...</span>
          </div>
        )}

        {/* Empty State */}
        {!loading && filteredBlogs.length === 0 && (
          <div className="py-20 text-center border-2 border-dashed border-ink-hairline rounded-lg p-8 bg-light/50">
            <FileText className="w-10 h-10 text-ink-quiet mx-auto mb-3" />
            <h3 className="text-base font-semibold text-ink mb-1 font-mono">
              No technical blogs found
            </h3>
            <p className="text-xs text-ink-quiet max-w-sm mx-auto mb-6">
              Write architecture notes, algorithms, system design write-ups, or code insights with Notion-style freedom.
            </p>
            <button
              type="button"
              onClick={handleNewBlog}
              className="inline-flex items-center gap-2 px-4 py-2 rounded text-xs font-semibold bg-ink text-ground hover:bg-neutral-800 transition-colors shadow-sm cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Create First Blog Document</span>
            </button>
          </div>
        )}

        {/* Grid View */}
        {!loading && viewMode === 'grid' && filteredBlogs.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {filteredBlogs.map((b) => (
              <div
                key={b.id}
                onClick={() => handleOpenReader(b)}
                className="group relative bg-light border border-ink-hairline hover:border-ink rounded-lg p-5 flex flex-col justify-between transition-all duration-200 hover:shadow-brutalist-sm hover:-translate-y-0.5 cursor-pointer overflow-hidden"
              >
                <div>
                  {/* Optional Card Cover Thumbnail */}
                  {b.coverImageUrl && (
                    <div className="w-full h-32 -mx-5 -mt-5 mb-4 overflow-hidden border-b border-ink-hairline">
                      <img
                        src={b.coverImageUrl}
                        alt={b.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        onError={(e) => {
                          (e.target as HTMLElement).style.display = 'none';
                        }}
                      />
                    </div>
                  )}

                  {/* Top Bar: Category & Savings Badge */}
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <span className="px-2 py-0.5 rounded text-[10px] font-mono uppercase bg-ground text-ink border border-ink-hairline">
                      {b.category || 'General'}
                    </span>
                    {b.savingsPercentage && b.savingsPercentage > 0 ? (
                      <span className="flex items-center gap-1 text-[10px] font-mono text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/30">
                        <Sparkles className="w-2.5 h-2.5" />
                        <span>{b.savingsPercentage.toFixed(0)}% Saved</span>
                      </span>
                    ) : null}
                  </div>

                  {/* Blog Title with Icon */}
                  <h3 className="text-lg font-bold text-ink group-hover:underline transition-all line-clamp-2 mb-2 leading-snug flex items-center gap-2">
                    {b.icon && <span className="text-xl select-none shrink-0">{b.icon}</span>}
                    <span>{b.title}</span>
                  </h3>

                  {/* Summary / Excerpt */}
                  {b.summary ? (
                    <p className="text-xs text-ink-quiet line-clamp-2 mb-3 leading-relaxed font-sans">
                      {b.summary}
                    </p>
                  ) : null}

                  {/* Tags */}
                  {b.tags && b.tags.trim() && (
                    <div className="flex flex-wrap gap-1 mb-2">
                      {b.tags
                        .split(',')
                        .map((t) => t.trim())
                        .filter(Boolean)
                        .slice(0, 3)
                        .map((tag) => (
                          <span
                            key={tag}
                            className="px-1.5 py-0.5 rounded text-[9px] font-mono bg-ground text-ink-quiet border border-ink-hairline"
                          >
                            #{tag}
                          </span>
                        ))}
                    </div>
                  )}
                </div>

                {/* Bottom Footer: Author Attribution, Read Time, Actions */}
                <div className="mt-4 pt-3 border-t border-ink-hairline flex items-center justify-between text-xs text-ink-quiet font-mono">
                  <div className="flex items-center gap-2 truncate">
                    <div className="w-5 h-5 rounded-full bg-ink text-ground flex items-center justify-center font-bold text-[10px] shrink-0">
                      {b.author ? b.author[0].toUpperCase() : 'G'}
                    </div>
                    <span className="truncate font-semibold text-ink">
                      @{b.author || 'Guest'}
                    </span>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <span className="text-[11px]">{b.readTime || '2 min'}</span>

                    {/* Delete button (owner or admin) */}
                    {(isAdmin || (currentUser && currentUser.username === b.author)) && (
                      <button
                        type="button"
                        onClick={(e) => handleDeleteBlog(e, b.id)}
                        className="opacity-0 group-hover:opacity-100 p-1 hover:bg-red-500/10 rounded text-ink-quiet hover:text-red-500 transition-opacity cursor-pointer"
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
                className="group flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-4 rounded-lg bg-light border border-ink-hairline hover:border-ink transition-all hover:bg-ground hover:shadow-xs cursor-pointer"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2 mb-1.5 font-mono">
                    <span className="px-2 py-0.5 rounded text-[10px] uppercase bg-ground text-ink border border-ink-hairline">
                      {b.category || 'General'}
                    </span>
                    <span className="text-xs text-ink-quiet">•</span>
                    <span className="text-xs text-ink font-semibold">
                      Written by @{b.author || 'Guest'}
                    </span>
                  </div>
                  <h3 className="text-base font-bold text-ink group-hover:underline transition-all truncate flex items-center gap-1.5">
                    {b.icon && <span className="text-lg select-none">{b.icon}</span>}
                    <span className="truncate">{b.title}</span>
                  </h3>
                </div>

                <div className="flex items-center gap-4 shrink-0 text-xs text-ink-quiet font-mono">
                  {b.savingsPercentage && b.savingsPercentage > 0 ? (
                    <span className="hidden sm:inline-flex items-center gap-1 text-[11px] font-mono text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/30">
                      <Sparkles className="w-3 h-3" />
                      <span>{b.savingsPercentage.toFixed(0)}% Saved</span>
                    </span>
                  ) : null}

                  <span>{b.readTime || '2 min'}</span>

                  <ArrowRight className="w-4 h-4 text-ink-quiet group-hover:text-ink transition-colors" />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
