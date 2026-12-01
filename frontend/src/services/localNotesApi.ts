// ==============================================================================
// ReCall by sunil4224 – Local Markdown Vault Service (Zero-DB / Local Disk)
// ==============================================================================

import { LocalMarkdownNote, loadBundledNotes } from '../features/markdownVault/markdownParser';
import { apiClient } from './api';

const LOCAL_NOTES_PATH = '/local-notes';

export interface CreateNotePayload {
  title: string;
  category: string;
  summary: string;
  explanation: string;
  codeSnippet: string;
  codeLanguage: string;
  readTime: string;
  youtubeUrl?: string;
}

export interface LocalNotesDataResponse {
  notes: LocalMarkdownNote[];
  gitHubSyncEnabled?: boolean;
  gitHubRepo?: string;
  gitHubBranch?: string;
}

export const localNotesApi = {
  /**
   * Fetch all local notes and GitHub sync status from backend (Zero-DB),
   * with automatic fallback to Vite statically bundled notes.
   */
  async getNotesData(): Promise<LocalNotesDataResponse> {
    try {
      const res = await apiClient.get(LOCAL_NOTES_PATH, { timeout: 15000 });
      if (res.data && Array.isArray(res.data.notes)) {
        const fetchedNotes = res.data.notes;
        const finalNotes = fetchedNotes.length > 0 ? fetchedNotes : loadBundledNotes();
        return {
          notes: finalNotes,
          gitHubSyncEnabled: Boolean(res.data.gitHubSyncEnabled),
          gitHubRepo: res.data.gitHubRepo || 'sunilkumar4545/ReCall',
          gitHubBranch: res.data.gitHubBranch || 'main',
        };
      }
    } catch (err) {
      console.warn('Backend /api/local-notes not responding; using Vite bundled notes.', err);
    }
    // Fallback: Vite static discovery
    return {
      notes: loadBundledNotes(),
      gitHubSyncEnabled: false,
      gitHubRepo: 'sunilkumar4545/ReCall',
      gitHubBranch: 'main',
    };
  },

  async getNotes(): Promise<LocalMarkdownNote[]> {
    const data = await this.getNotesData();
    return data.notes;
  },

  /**
   * Save a note as a `.md` file in `frontend/src/content/notes/<category>/<slug>.md`
   */
  async createNote(payload: CreateNotePayload): Promise<LocalMarkdownNote> {
    const res = await apiClient.post(LOCAL_NOTES_PATH, payload);
    return res.data;
  },

  /**
   * Upload an existing `.md` file directly to the repo
   */
  async uploadFile(file: File, category?: string): Promise<LocalMarkdownNote> {
    const formData = new FormData();
    formData.append('file', file);
    if (category) {
      formData.append('category', category);
    }
    const res = await apiClient.post(`${LOCAL_NOTES_PATH}/upload`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return res.data;
  },

  /**
   * Delete a local `.md` file from the repo disk
   */
  async deleteNote(relativePath: string): Promise<void> {
    await apiClient.delete(LOCAL_NOTES_PATH, {
      params: { path: relativePath },
    });
  },
};
