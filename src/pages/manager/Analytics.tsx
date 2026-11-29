import { Bars, Donut, RISK_COLOR } from '../../components/charts'
import { Empty } from '../../components/ui'
import { inr } from '../../lib/derive'
import type { Application } from '../../lib/store'
export default function Analytics({ apps }: { apps: Application[] }) {
  const a = apps.filter(x => x.assessment), pr = a.map(x => x.assessment!.probability)
  if (!a.length) return <div className="panel"><Empty>No assessed applications yet. Run an assessment in Assess MSME and analytics will appear here.</Empty></div>
  const labels = [...new Set(a.map(x => String(x.assessment!.risk ?? 'Not classified')))]
  const bucket = [0, 1, 2, 3, 4].map(i => ({ label: `${i * 20}–${i * 20 + 20}%`, value: pr.filter(p => p >= i * .2 && (p < (i + 1) * .2 || (i === 4 && p <= 1))).length }))
  return <><div className="mb-4 grid grid-cols-2 gap-3 md:grid-cols-4">{[['Assessed applications', a.length], ['Average default probability', (pr.reduce((s, x) => s + x, 0) / pr.length * 100).toFixed(1) + '%'], ['Highest probability', (Math.max(...pr) * 100).toFixed(1) + '%'], ['Requested exposure (assessed)', inr(a.reduce((s, x) => s + x.amount, 0))]].map(([l, v]) => <div key={l as string} className="rounded-xl border border-line bg-white p-4"><b className="font-serif text-2xl font-extrabold">{v}</b><p className="text-xs text-mute">{l}</p></div>)}</div>
    <div className="grid gap-4 lg:grid-cols-2"><section className="panel"><h2 className="h2 mb-3">Risk classification (from the model)</h2><Donut data={labels.map(l => ({ label: l, value: a.filter(x => String(x.assessment!.risk ?? 'Not classified') === l).length, color: RISK_COLOR(l) }))} /></section>
      <section className="panel"><h2 className="h2 mb-3">Default probability spread</h2><Bars data={bucket} /></section>
      <section className="panel lg:col-span-2"><h2 className="h2 mb-3">Requested exposure by risk class</h2>{labels.map(l => { const v = a.filter(x => String(x.assessment!.risk ?? 'Not classified') === l).reduce((s, x) => s + x.amount, 0), mx = Math.max(...labels.map(z => a.filter(x => String(x.assessment!.risk ?? 'Not classified') === z).reduce((s, x) => s + x.amount, 0)), 1)
        return <div key={l} className="my-2 flex items-center gap-3 text-sm"><span className="w-28">{l}</span><div className="h-3 flex-1 rounded bg-slate-100"><div className="h-3 rounded" style={{ width: `${v / mx * 100}%`, background: RISK_COLOR(l) }} /></div><b className="w-28 text-right">{inr(v)}</b></div> })}</section></div></>
}
