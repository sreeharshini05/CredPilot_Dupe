import { useEffect, useState } from 'react'
import type { Prediction } from './api'
// Both portals share data through localStorage (same browser). Starts EMPTY. Replace with real APIs when a backend exists.
export type Status = 'Submitted' | 'Under review' | 'Approved' | 'Rejected'
export type Profile = Record<string, string> // name, gstin, pan, state, sector, business_age, employee_count
export interface Application { id: string; profile: Profile; features: Record<string, string>; amount: number; tenure: number; purpose: string; status: Status; createdAt: string; docs: string[]; messages: string[]; assessment?: Pick<Prediction, 'probability' | 'risk' | 'at'>; decision?: { action: string; remarks: string; at: string } }
export function useStore<T>(key: string, init: T): [T, (v: T | ((p: T) => T)) => void] {
  const [v, setV] = useState<T>(() => { try { const s = localStorage.getItem(key); return s ? JSON.parse(s) : init } catch { return init } })
  useEffect(() => { try { localStorage.setItem(key, JSON.stringify(v)) } catch {} }, [key, v])
  useEffect(() => { const h = (e: StorageEvent) => { if (e.key === key && e.newValue) setV(JSON.parse(e.newValue)) }; addEventListener('storage', h); return () => removeEventListener('storage', h) }, [key])
  return [v, setV]
}
export const useApps = () => useStore<Application[]>('credpilot.apps', [])
export const useProfile = () => useStore<Profile | null>('credpilot.profile', null)
