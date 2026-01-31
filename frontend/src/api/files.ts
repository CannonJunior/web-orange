/**
 * File transfer API client functions.
 */

import { get, post } from './client'

export type AccessMethod = 'afc' | 'backup' | 'service'

export interface FileInfo {
  name: string
  path: string
  size: number
  size_human?: string
  is_directory: boolean
  modified_time?: string
  created_time?: string
  permissions?: string
}

export interface DataCategory {
  id: string
  name: string
  description?: string
  access_method: AccessMethod
  icon?: string
  file_count?: number
  total_size?: number
  total_size_human?: string
}

export interface TaskInfo {
  task_id: string
}

export interface TransferRequest {
  udid: string
  remote_paths?: string[]
  remote_path?: string
  local_paths?: string[]
  local_path?: string
}

export interface CategoryTransferRequest {
  udid: string
  category_id: string
  local_path: string
}

export async function browseFiles(
  udid: string,
  categoryId: string,
  path?: string
): Promise<FileInfo[]> {
  const params = new URLSearchParams({ udid, category_id: categoryId })
  if (path) params.set('path', path)
  return get<FileInfo[]>(`/files/browse?${params}`)
}

export async function listCategories(): Promise<DataCategory[]> {
  return get<DataCategory[]>('/files/categories')
}

export async function pullFiles(request: TransferRequest): Promise<TaskInfo> {
  return post<TaskInfo>('/files/pull', request)
}

export async function pushFiles(request: TransferRequest): Promise<TaskInfo> {
  return post<TaskInfo>('/files/push', request)
}

export async function pullCategory(request: CategoryTransferRequest): Promise<TaskInfo> {
  return post<TaskInfo>('/files/pull-category', request)
}
