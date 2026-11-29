import { ReactNode, useEffect, useState } from 'react'
import type { Field } from '../lib/fields'
export const toast = (m: string) => window.dispatchEvent(new CustomEvent('toast', { detail: m }))
export function Toaster() {
  const [m, setM] = useState<string | null>(null)
  useEffect(() => { const h = (e: any) => { setM(e.detail); setTimeout(() => setM(null), 3200) }; addEventListener('toast', h); return () => removeEventListener('toast', h) }, [])
  return m ? <div role="status" className="fixed bottom-4 right-4 z-50 rounded border-l-4 border-teal2 bg-navy px-4 py-2 text-sm text-white">{m}</div> : null
}
export const Tabs = ({ items, cur, set }: { items: [string, string][]; cur: string; set: (k: string) => void }) => (
  <nav className="flex overflow-x-auto bg-navy-2 px-4">{items.map(([k, l]) => <button key={k} onClick={() => set(k)} className={`whitespace-nowrap border-b-2 px-4 py-3 text-sm ${k === cur ? 'border-teal2 text-white' : 'border-transparent text-slate-300 hover:text-white'}`}>{l}</button>)}</nav>)
const tone: Record<string, string> = { Approved: 'text-down', Low: 'text-down', Rejected: 'text-danger', High: 'text-danger', 'Under review': 'text-amber', Medium: 'text-amber', Submitted: 'text-mute' }
export const Badge = ({ t }: { t: string }) => <span className={`rounded-sm border border-current px-2 py-0.5 text-xs ${tone[t.split(' ')[0]] || tone[t] || 'text-mute'}`}>{t}</span>
export const Title = ({ h, sub }: { h: string; sub?: string }) => <div className="mb-4"><h1 className="font-serif text-2xl font-semibold">{h}</h1>{sub && <p className="text-sm text-mute">{sub}</p>}</div>
export const Empty = ({ children }: { children: ReactNode }) => <div className="py-10 text-center text-sm text-mute">{children}</div>
export function Modal({ children, onClose }: { children: ReactNode; onClose: () => void }) {
  useEffect(() => { const h = (e: KeyboardEvent) => e.key === 'Escape' && onClose(); addEventListener('keydown', h); return () => removeEventListener('keydown', h) }, [onClose])
  return <div className="fixed inset-0 z-40 flex items-center justify-center bg-navy/60 p-4" onClick={onClose}><div role="dialog" aria-modal className="max-h-[90vh] w-full max-w-xl overflow-auto rounded bg-card p-5" onClick={e => e.stopPropagation()}>{children}</div></div>
}
export function Input({ f, value, onChange, error }: { f: Field; value: string; onChange: (v: string) => void; error?: string }) {
  return <div><label htmlFor={f.key} className="lbl">{f.label}{f.unit && f.kind !== 'sel' ? ` (${f.unit})` : ''}</label>
    {f.kind === 'sel'
      ? <select id={f.key} className={`inp ${error ? 'bad' : ''}`} value={value} onChange={e => onChange(e.target.value)}><option value="">{f.ph}</option>{f.options!.map(o => <option key={o}>{o}</option>)}</select>
      : <input id={f.key} type="number" inputMode="decimal" step={f.kind === 'int' || f.kind === 'dur' || f.key === 'credit_score' ? 1 : 'any'} className={`inp ${error ? 'bad' : ''}`} placeholder={f.ph} value={value} onChange={e => onChange(e.target.value)} />}
    <div className="min-h-4 text-xs text-danger">{error}</div></div>
}
