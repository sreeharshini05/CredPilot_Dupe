export interface Slice { label: string; value: number; color: string }
export const RISK_COLOR = (l: string) => /^low/i.test(l) ? '#2E8B6F' : /^med/i.test(l) ? '#C98A1B' : /^high/i.test(l) ? '#B54747' : '#64748B'
export const STATUS_COLOR: Record<string, string> = { Submitted: '#64748B', 'Under review': '#C98A1B', Approved: '#2E8B6F', Rejected: '#B54747' }
export function Donut({ data }: { data: Slice[] }) {
  const d = data.filter(x => x.value > 0), t = d.reduce((s, x) => s + x.value, 0), R = 40, C = 2 * Math.PI * R; let off = 0
  return <div className="flex flex-wrap items-center gap-5"><svg viewBox="0 0 100 100" className="h-32 w-32 -rotate-90" role="img" aria-label={d.map(x => `${x.label} ${x.value}`).join(', ')}><circle cx="50" cy="50" r={R} fill="none" stroke="#E2E8F0" strokeWidth="14" />
    {d.map(x => { const len = x.value / t * C; const e = <circle key={x.label} cx="50" cy="50" r={R} fill="none" stroke={x.color} strokeWidth="14" strokeDasharray={`${len} ${C - len}`} strokeDashoffset={-off} />; off += len; return e })}</svg>
    <ul className="space-y-1 text-sm">{d.map(x => <li key={x.label} className="flex items-center gap-2"><i className="h-2.5 w-2.5 rounded-sm" style={{ background: x.color }} />{x.label}<b className="ml-2">{x.value}</b><span className="text-xs text-mute">{Math.round(x.value / t * 100)}%</span></li>)}</ul></div>
}
export function Bars({ data, fmt = (n: number) => String(n) }: { data: { label: string; value: number }[]; fmt?: (n: number) => string }) {
  const mx = Math.max(...data.map(d => d.value), 1)
  return <div className="flex h-36 items-end gap-3" role="img" aria-label="Bar chart">{data.map(d => <div key={d.label} className="flex flex-1 flex-col items-center gap-1"><span className="text-[11px] text-mute">{d.value ? fmt(d.value) : ''}</span><div className="w-full rounded-t bg-navy-2" style={{ height: `${d.value / mx * 100}%`, minHeight: d.value ? 4 : 1, opacity: d.value ? 1 : .25 }} /><span className="text-[11px] text-mute">{d.label}</span></div>)}</div>
}
