/**
 * App management API client functions.
 */

import { get, post } from './client'

export type AppType = 'user' | 'system' | 'hidden' | 'any'

export interface AppInfo {
  bundle_id: string
  name: string
  version?: string
  short_version?: string
  app_type: AppType
  path?: string
  container_path?: string
  size?: number
  size_human?: string
  data_size?: number
  data_size_human?: string
  total_size?: number
  total_size_human?: string
  is_sideloaded: boolean
  is_extractable: boolean
  min_os_version?: string
  executable_name?: string
  icon_data?: string
}

export interface TaskInfo {
  task_id: string
}

export interface ExtractRequest {
  udid: string
  output_path?: string
}

export async function listApps(
  udid: string,
  appType: AppType = 'user',
  calculateSizes = true
): Promise<AppInfo[]> {
  const params = new URLSearchParams({
    udid,
    app_type: appType,
    calculate_sizes: String(calculateSizes),
  })
  return get<AppInfo[]>(`/apps?${params}`)
}

export async function searchApps(udid: string, query: string): Promise<AppInfo[]> {
  const params = new URLSearchParams({ udid, query })
  return get<AppInfo[]>(`/apps/search?${params}`)
}

export async function getApp(udid: string, bundleId: string): Promise<AppInfo> {
  const params = new URLSearchParams({ udid })
  return get<AppInfo>(`/apps/${bundleId}?${params}`)
}

export async function extractIpa(
  bundleId: string,
  request: ExtractRequest
): Promise<TaskInfo> {
  return post<TaskInfo>(`/apps/${bundleId}/extract`, request)
}
