/**
 * Files state store using Zustand.
 */

import { create } from 'zustand'
import {
  FileInfo,
  DataCategory,
  CategoryTransferRequest,
  browseFiles,
  listCategories,
  pullCategory,
} from '../api/files'

interface FilesState {
  categories: DataCategory[]
  selectedCategory: DataCategory | null
  files: FileInfo[]
  selectedFiles: string[]
  currentPath: string | null
  isLoading: boolean
  error: string | null
  activeTaskId: string | null

  // Actions
  fetchCategories: () => Promise<void>
  selectCategory: (categoryId: string | null) => void
  browseFiles: (udid: string, categoryId: string, path?: string) => Promise<void>
  selectFile: (path: string) => void
  deselectFile: (path: string) => void
  toggleFileSelection: (path: string) => void
  clearSelection: () => void
  pullCategory: (request: CategoryTransferRequest) => Promise<string | null>
  setActiveTask: (taskId: string | null) => void
  clearError: () => void
}

export const useFilesStore = create<FilesState>((set, get) => ({
  categories: [],
  selectedCategory: null,
  files: [],
  selectedFiles: [],
  currentPath: null,
  isLoading: false,
  error: null,
  activeTaskId: null,

  fetchCategories: async () => {
    set({ isLoading: true, error: null })
    try {
      const categories = await listCategories()
      set({ categories, isLoading: false })
    } catch (err) {
      set({
        error: err instanceof Error ? err.message : 'Failed to fetch categories',
        isLoading: false,
      })
    }
  },

  selectCategory: (categoryId) => {
    if (!categoryId) {
      set({ selectedCategory: null, files: [], currentPath: null })
      return
    }

    const { categories } = get()
    const category = categories.find(c => c.id === categoryId)
    set({ selectedCategory: category || null, files: [], currentPath: null })
  },

  browseFiles: async (udid, categoryId, path) => {
    set({ isLoading: true, error: null })
    try {
      const files = await browseFiles(udid, categoryId, path)
      set({ files, currentPath: path || null, isLoading: false })
    } catch (err) {
      set({
        error: err instanceof Error ? err.message : 'Failed to browse files',
        isLoading: false,
      })
    }
  },

  selectFile: (path) => {
    const { selectedFiles } = get()
    if (!selectedFiles.includes(path)) {
      set({ selectedFiles: [...selectedFiles, path] })
    }
  },

  deselectFile: (path) => {
    const { selectedFiles } = get()
    set({ selectedFiles: selectedFiles.filter(p => p !== path) })
  },

  toggleFileSelection: (path) => {
    const { selectedFiles } = get()
    if (selectedFiles.includes(path)) {
      set({ selectedFiles: selectedFiles.filter(p => p !== path) })
    } else {
      set({ selectedFiles: [...selectedFiles, path] })
    }
  },

  clearSelection: () => set({ selectedFiles: [] }),

  pullCategory: async (request) => {
    set({ isLoading: true, error: null })
    try {
      const result = await pullCategory(request)
      set({ activeTaskId: result.task_id, isLoading: false })
      return result.task_id
    } catch (err) {
      set({
        error: err instanceof Error ? err.message : 'Failed to download category',
        isLoading: false,
      })
      return null
    }
  },

  setActiveTask: (taskId) => set({ activeTaskId: taskId }),
  clearError: () => set({ error: null }),
}))
