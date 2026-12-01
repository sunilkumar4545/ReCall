import axios from 'axios';

// Backend Base URL: dynamically resolves localhost for local development,
// and automatically falls back to the live Render cloud backend for mobile / other devices / Vercel.
export const getBackendBaseUrl = (): string => {
  // 1. Explicit Vite env variable (set in .env or Vercel dashboard)
  if (import.meta.env.VITE_API_URL) {
    const raw = import.meta.env.VITE_API_URL.replace(/\/+$/, '');
    return raw.endsWith('/api') ? raw : `${raw}/api`;
  }

  // 2. Local development check (running in browser on localhost or 127.0.0.1)
  if (typeof window !== 'undefined') {
    const host = window.location.hostname;
    if (host === 'localhost' || host === '127.0.0.1') {
      return 'http://localhost:8080/api';
    }
  }

  // 3. Fallback for mobile devices, other laptops, and cloud hosting (Vercel)
  return 'https://recall-272j.onrender.com/api';
};

export const API_BASE_URL = getBackendBaseUrl();

// 60-second timeout to seamlessly handle Render free tier cold-starts (typically 30-45s)
export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 60000,
});

// Attach JWT token from localStorage to every outgoing request if available
apiClient.interceptors.request.use((config) => {
  const token = localStorage.getItem('recall_token');
  if (token && config.headers) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Automatic failover: if local port 8080 is unreachable during local frontend dev,
// seamlessly retry request against live cloud backend (Render).
apiClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    const config = error?.config;
    const url = (config?.url || '').toString();

    // If request returned 401 Unauthorized on a non-auth endpoint,
    // clear stale token/user and notify application to prompt login.
    if (error.response?.status === 401 && !url.includes('/auth/login') && !url.includes('/auth/me')) {
      localStorage.removeItem('recall_token');
      localStorage.removeItem('recall_user');
      if (typeof window !== 'undefined') {
        window.dispatchEvent(new CustomEvent('recall:auth_required'));
      }
    }

    if (
      config &&
      !config._fallbackAttempted &&
      (config.baseURL?.includes('localhost:8080') || config.baseURL?.includes('127.0.0.1:8080')) &&
      (!error.response || error.code === 'ERR_NETWORK' || error.message?.includes('Network Error'))
    ) {
      config._fallbackAttempted = true;
      config.baseURL = 'https://recall-272j.onrender.com/api';
      console.warn('Local backend (localhost:8080) unreachable. Failing over seamlessly to Render cloud backend.');
      return apiClient(config);
    }
    return Promise.reject(error);
  }
);

/**
 * Asynchronously pings the backend health endpoint to initiate
 * container bootup on Render Free Tier without blocking page render.
 */
export const pingBackendWarmup = (): void => {
  try {
    const healthUrl = API_BASE_URL.replace(/\/api$/, '') + '/api/health';
    axios.get(healthUrl, { timeout: 15000 }).catch(() => {
      // Ignored: silent background warmup
    });
  } catch {
    // Ignore warmup exceptions
  }
};

export interface ApiCategory {
  id: number;
  name: string;
  slug: string;
  topicCount: number;
  createdBy?: string;
  createdAt: string;
}

export interface ApiRecallEntry {
  id: number;
  categorySlug: string;
  categoryName: string;
  title: string;
  summary: string;
  explanation: string;
  codeLanguage?: string;
  codeSnippet?: string;
  imageUrl?: string;
  youtubeUrl?: string;
  youtubeEmbedUrl?: string;
  pdfUrl?: string;
  pdfName?: string;
  readTime: string;
  createdBy?: string;
  contentKey?: string;
  savingsPercentage?: number;
  createdAt: string;
  updatedAt: string;
}

export interface StorageStats {
  neon: {
    usedBytes: number;
    limitBytes: number;
    usedFormatted: string;
    freeFormatted: string;
    limitFormatted: string;
    usagePercentage: number;
    totalEntries: number;
    totalCategories: number;
  };
  backblaze: {
    usedBytes: number;
    rawContentBytes: number;
    limitBytes: number;
    usedFormatted: string;
    rawFormatted: string;
    freeFormatted: string;
    limitFormatted: string;
    usagePercentage: number;
    savingsPercentage: number;
    totalBlobs: number;
    bucketName: string;
    storageType: string;
  };
}

export interface CreateCategoryPayload {
  name: string;
  slug?: string;
}

export interface CreateEntryPayload {
  categorySlug: string;
  title: string;
  summary?: string;
  explanation?: string;
  codeLanguage?: string;
  codeSnippet?: string;
  imageUrl?: string;
  youtubeUrl?: string;
  pdfUrl?: string;
  pdfName?: string;
}

export interface UpdateEntryPayload {
  title?: string;
  summary?: string;
  explanation?: string;
  codeLanguage?: string;
  codeSnippet?: string;
  imageUrl?: string;
  youtubeUrl?: string;
  pdfUrl?: string;
  pdfName?: string;
}

export interface BlogDocumentResponse {
  id: number;
  title: string;
  slug: string;
  summary: string;
  author: string;
  coverImageUrl?: string;
  icon?: string;
  theme: string;
  category: string;
  tags?: string;
  isFavorite: boolean;
  isArchived: boolean;
  wordCount: number;
  readTime: string;
  content: string; // JSON string of blocks
  contentKey?: string;
  contentSizeBytes?: number;
  compressedSizeBytes?: number;
  savingsPercentage?: number;
  revision?: number;
  createdAt: string;
  updatedAt: string;
}

export interface CreateBlogPayload {
  title: string;
  slug?: string;
  summary?: string;
  author?: string;
  coverImageUrl?: string;
  icon?: string;
  theme?: string;
  category?: string;
  tags?: string;
  isFavorite?: boolean;
  wordCount?: number;
  readTime?: string;
  content: string;
}

export interface UpdateBlogPayload {
  title?: string;
  summary?: string;
  author?: string;
  coverImageUrl?: string;
  icon?: string;
  theme?: string;
  category?: string;
  tags?: string;
  isFavorite?: boolean;
  isArchived?: boolean;
  wordCount?: number;
  readTime?: string;
  content?: string;
}

interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
  timestamp: string;
}

export const api = {
  // Category operations
  async getCategories(): Promise<ApiCategory[]> {
    const res = await apiClient.get<ApiResponse<ApiCategory[]>>('/categories');
    return res.data.data;
  },

  async createCategory(payload: CreateCategoryPayload): Promise<ApiCategory> {
    const res = await apiClient.post<ApiResponse<ApiCategory>>('/categories', payload);
    return res.data.data;
  },

  async deleteCategory(id: number | string): Promise<void> {
    await apiClient.delete(`/categories/${id}`);
  },

  async deleteCategoryBySlug(slug: string): Promise<void> {
    await apiClient.delete(`/categories/slug/${slug}`);
  },

  // Entry operations
  async getEntries(categorySlug?: string): Promise<ApiRecallEntry[]> {
    const params = categorySlug && categorySlug !== 'all' ? { category: categorySlug } : {};
    const res = await apiClient.get<ApiResponse<ApiRecallEntry[]>>('/entries', { params });
    return res.data.data;
  },

  async getEntryById(id: number | string): Promise<ApiRecallEntry> {
    const res = await apiClient.get<ApiResponse<ApiRecallEntry>>(`/entries/${id}`);
    return res.data.data;
  },

  async searchEntries(q: string): Promise<ApiRecallEntry[]> {
    const res = await apiClient.get<ApiResponse<ApiRecallEntry[]>>('/entries/search', {
      params: { q },
    });
    return res.data.data;
  },

  async createEntry(payload: CreateEntryPayload): Promise<ApiRecallEntry> {
    const res = await apiClient.post<ApiResponse<ApiRecallEntry>>('/entries', payload);
    return res.data.data;
  },

  async updateEntry(id: number | string, payload: UpdateEntryPayload): Promise<ApiRecallEntry> {
    const res = await apiClient.put<ApiResponse<ApiRecallEntry>>(`/entries/${id}`, payload);
    return res.data.data;
  },

  async deleteEntry(id: number | string): Promise<void> {
    await apiClient.delete(`/entries/${id}`);
  },

  // Storage Quota Telemetry
  async getStorageStats(): Promise<StorageStats> {
    const res = await apiClient.get<ApiResponse<StorageStats>>('/storage/stats');
    return res.data.data;
  },

  // AI Tutor & Interview Assistant (RAG)
  async aiChat(payload: {
    message: string;
    history?: { role: string; content: string }[];
    categorySlug?: string;
    apiKey?: string;
  }): Promise<{
    reply: string;
    modelUsed: string;
    provider: string;
    referencedNotes: string[];
    timestamp: string;
    promptTokens?: number;
    completionTokens?: number;
    messageTokens?: number;
    totalTokensUsed?: number;
    tokenLimit?: number;
    usagePercentage?: number;
    tokensRemaining?: number;
  }> {
    const res = await apiClient.post<ApiResponse<{
      reply: string;
      modelUsed: string;
      provider: string;
      referencedNotes: string[];
      timestamp: string;
      promptTokens?: number;
      completionTokens?: number;
      messageTokens?: number;
      totalTokensUsed?: number;
      tokenLimit?: number;
      usagePercentage?: number;
      tokensRemaining?: number;
    }>>('/ai/chat', payload, {
      timeout: 60000, // 60s timeout buffer for LLM deep generation & RAG lookup
    });
    return res.data.data;
  },

  // AI Token Quota Telemetry
  async getAiTokenStats(): Promise<{
    totalTokensUsed: number;
    tokenLimit: number;
    usagePercentage: number;
    tokensRemaining: number;
    totalQueries: number;
  }> {
    const res = await apiClient.get<ApiResponse<{
      totalTokensUsed: number;
      tokenLimit: number;
      usagePercentage: number;
      tokensRemaining: number;
      totalQueries: number;
    }>>('/ai/tokens');
    return res.data.data;
  },

  // Job Notifications Radar (Telegram Real-Time Ingestion)
  async getJobs(params?: { query?: string; filter?: string; limit?: number }): Promise<any[]> {
    const res = await apiClient.get<ApiResponse<any[]>>('/jobs', { params });
    return res.data.data;
  },

  async getJobStats(): Promise<{
    totalJobs: number;
    maxCapacity: number;
    estimatedSizeKb: number;
    newestPostedAt?: string;
  }> {
    const res = await apiClient.get<ApiResponse<{
      totalJobs: number;
      maxCapacity: number;
      estimatedSizeKb: number;
      newestPostedAt?: string;
    }>>('/jobs/stats');
    return res.data.data;
  },

  async deleteJob(id: number | string): Promise<void> {
    await apiClient.delete(`/jobs/${id}`);
  },

  // Job Radar In-Memory Stream Gatekeeper (0 DB Queries - RAM Only)
  async getJobStreamStatus(): Promise<{
    enabled: boolean;
    mode: string;
    computeSavings: string;
  }> {
    const res = await apiClient.get<ApiResponse<{
      enabled: boolean;
      mode: string;
      computeSavings: string;
    }>>('/jobs/stream-status');
    return res.data.data;
  },

  async setJobStreamStatus(enabled: boolean): Promise<{
    enabled: boolean;
    mode: string;
    computeSavings: string;
  }> {
    const res = await apiClient.post<ApiResponse<{
      enabled: boolean;
      mode: string;
      computeSavings: string;
    }>>('/jobs/stream-status', null, {
      params: { enabled },
    });
    return res.data.data;
  },

  // Blog Document Operations (Notion-style Claim-Check compressed articles)
  async getBlogs(): Promise<BlogDocumentResponse[]> {
    const res = await apiClient.get<ApiResponse<BlogDocumentResponse[]>>('/blogs');
    return res.data.data;
  },

  async getFavoriteBlogs(): Promise<BlogDocumentResponse[]> {
    const res = await apiClient.get<ApiResponse<BlogDocumentResponse[]>>('/blogs/favorites');
    return res.data.data;
  },

  async searchBlogs(query: string): Promise<BlogDocumentResponse[]> {
    const res = await apiClient.get<ApiResponse<BlogDocumentResponse[]>>('/blogs/search', {
      params: { q: query },
    });
    return res.data.data;
  },

  async getBlogById(id: number | string): Promise<BlogDocumentResponse> {
    const res = await apiClient.get<ApiResponse<BlogDocumentResponse>>(`/blogs/${id}`);
    return res.data.data;
  },

  async getBlogBySlug(slug: string): Promise<BlogDocumentResponse> {
    const res = await apiClient.get<ApiResponse<BlogDocumentResponse>>(`/blogs/slug/${slug}`);
    return res.data.data;
  },

  async createBlog(payload: CreateBlogPayload): Promise<BlogDocumentResponse> {
    const res = await apiClient.post<ApiResponse<BlogDocumentResponse>>('/blogs', payload);
    return res.data.data;
  },

  async updateBlog(id: number | string, payload: UpdateBlogPayload): Promise<BlogDocumentResponse> {
    const res = await apiClient.put<ApiResponse<BlogDocumentResponse>>(`/blogs/${id}`, payload);
    return res.data.data;
  },

  async deleteBlog(id: number | string): Promise<void> {
    await apiClient.delete(`/blogs/${id}`);
  },

  async toggleFavoriteBlog(id: number | string): Promise<BlogDocumentResponse> {
    const res = await apiClient.patch<ApiResponse<BlogDocumentResponse>>(`/blogs/${id}/favorite`);
    return res.data.data;
  },
};
