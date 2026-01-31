/**
 * Device API client functions.
 */

import { get, post, del } from './client'

export type ConnectionType = 'usb' | 'wifi' | 'unknown'
export type DeviceState = 'connected' | 'paired' | 'unpaired' | 'disconnected' | 'locked'
export type PairingState = 'not_paired' | 'pairing_in_progress' | 'waiting_for_user' | 'paired' | 'pairing_failed'

export interface DeviceInfo {
  udid: string
  name: string
  model?: string
  model_number?: string
  ios_version?: string
  build_version?: string
  serial_number?: string
  connection_type: ConnectionType
  state: DeviceState
  wifi_address?: string
  battery_level?: number
  battery_charging?: boolean
  storage_total?: number
  storage_available?: number
  paired: boolean
}

export interface PairingResult {
  udid: string
  state: PairingState
  message?: string
}

export interface WifiEnableResult {
  udid: string
  enabled: boolean
  wifi_address?: string
}

export async function listDevices(refresh = true): Promise<DeviceInfo[]> {
  return get<DeviceInfo[]>(`/devices?refresh=${refresh}`)
}

export async function getDevice(udid: string): Promise<DeviceInfo> {
  return get<DeviceInfo>(`/devices/${udid}`)
}

export async function pairDevice(udid: string, timeout = 60): Promise<PairingResult> {
  return post<PairingResult>(`/devices/${udid}/pair`, { timeout })
}

export async function unpairDevice(udid: string): Promise<PairingResult> {
  return del<PairingResult>(`/devices/${udid}/pair`)
}

export async function enableWifiSync(udid: string): Promise<WifiEnableResult> {
  return post<WifiEnableResult>(`/devices/${udid}/wifi/enable`)
}
