import type { Application } from './store'
export const inr = (n: number) => '₹' + Number(n).toLocaleString('en-IN')
export const when = (iso: string) => new Date(iso).toLocaleString('en-IN', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' })
export const needsAttention = (a: Application) => a.status === 'Submitted' || a.status === 'Under review'
export const awaitingDecision = (a: Application) => !!a.assessment && (a.status === 'Submitted' || a.status === 'Under review')
export const norm = (s: string) => String(s).toLowerCase().replace(/[^a-z0-9]/g, '')
export interface Ev { at: string; id: string; kind: 'Submitted' | 'Assessed' | 'Decision'; text: string }
export function events(apps: Application[]): Ev[] {
  const e: Ev[] = []
  apps.forEach(a => { e.push({ at: a.createdAt, id: a.id, kind: 'Submitted', text: `${a.profile.name} submitted an application for ${inr(a.amount)}` })
    if (a.assessment) e.push({ at: a.assessment.at, id: a.id, kind: 'Assessed', text: `Model assessment returned for ${a.profile.name}${a.assessment.risk ? ` (${a.assessment.risk})` : ''}` })
    if (a.decision) e.push({ at: a.decision.at, id: a.id, kind: 'Decision', text: `${a.decision.action} recorded for ${a.profile.name}` }) })
  return e.sort((x, y) => +new Date(y.at) - +new Date(x.at))
}
export function monthly(apps: Application[], amount: boolean) {
  const now = new Date(), out: { label: string; value: number }[] = []
  for (let i = 5; i >= 0; i--) { const d = new Date(now.getFullYear(), now.getMonth() - i, 1)
    out.push({ label: d.toLocaleString('en-IN', { month: 'short' }), value: apps.filter(a => { const c = new Date(a.createdAt); return c.getMonth() === d.getMonth() && c.getFullYear() === d.getFullYear() }).reduce((s, a) => s + (amount ? a.amount : 1), 0) }) }
  return out
}
