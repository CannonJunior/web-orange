/**
 * Backup API client functions.
 */

import { get, post, del } from './client'

export interface BackupInfo {
  backup_id: string
  device_name?: string
  device_udid?: string
  ios_version?: string
  build_version?: string
  backup_date?: string
  is_encrypted: boolean
  is_full: boolean
  size_bytes?: number
  size_human?: string
  path?: string
  product_type?: string
  serial_number?: string
}

export interface TaskInfo {
  task_id: string
}

export interface BackupCreateRequest {
  udid?: string
  full?: boolean
  encrypted?: boolean
  password?: string
}

export interface BackupRestoreRequest {
  udid?: string
  password?: string
  system?: boolean
  settings?: boolean
  reboot?: boolean
}

export async function listBackups(): Promise<BackupInfo[]> {
  return get<BackupInfo[]>('/backups')
}

export async function getBackup(backupId: string): Promise<BackupInfo> {
  return get<BackupInfo>(`/backups/${backupId}`)
}

export async function createBackup(request: BackupCreateRequest): Promise<TaskInfo> {
  return post<TaskInfo>('/backups', request)
}

export async function deleteBackup(backupId: string): Promise<{ deleted: string }> {
  return del<{ deleted: string }>(`/backups/${backupId}`)
}

export async function restoreBackup(
  backupId: string,
  request: BackupRestoreRequest
): Promise<TaskInfo> {
  return post<TaskInfo>(`/backups/${backupId}/restore`, request)
}
