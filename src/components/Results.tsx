import type { Prediction } from '../lib/api'
import { Badge } from './ui'
export default function Results({ p }: { p: Prediction }) {
  const s = [...p.shap].sort((a, b) => Math.abs(b.value) - Math.abs(a.value)), top = s.slice(0, 10), mx = Math.max(...top.map(a => Math.abs(a.value)), 1e-9)
  const ups = s.filter(a => a.value > 0).slice(0, 3), dns = s.filter(a => a.value < 0).slice(0, 3), C = Math.PI * 70, col = p.probability > .5 ? '#a93a3a' : p.probability > .25 ? '#c88a12' : '#0e8a78'
  const text = s.length ? `The model estimates a ${(p.probability * 100).toFixed(1)}% probability of default. ${ups.length ? 'Risk is increased mainly by ' + ups.map(a => a.feature).join(', ') + '. ' : ''}${dns.length ? 'Risk is reduced mainly by ' + dns.map(a => a.feature).join(', ') + '.' : ''}` : 'The model returned no SHAP contributions.'
  return <div className="grid gap-4 lg:grid-cols-[1fr_1.3fr]">
    <div className="panel text-center"><h2 className="text-left font-serif text-lg font-semibold">Model assessment</h2>
      <svg viewBox="0 0 180 110" className="mx-auto w-64" role="img" aria-label={`Default probability ${(p.probability * 100).toFixed(1)} percent`}><path d="M20 90A70 70 0 0 1 160 90" fill="none" stroke="#e2dcd1" strokeWidth="14" /><path d="M20 90A70 70 0 0 1 160 90" fill="none" stroke={col} strokeWidth="14" strokeDasharray={`${C * p.probability} ${C}`} /><text x="90" y="82" textAnchor="middle" fontFamily="Georgia" fontSize="30" fill="currentColor">{(p.probability * 100).toFixed(1)}%</text><text x="90" y="100" textAnchor="middle" fontSize="9" fill="#667385">default probability</text></svg>
      <table className="w-full text-left text-sm"><tbody>
        <tr className="border-b border-line"><td className="py-1">Risk classification</td><td>{p.risk ? <Badge t={String(p.risk)} /> : <span className="text-mute">Not returned by the model</span>}</td></tr>
        <tr className="border-b border-line"><td className="py-1">Classification threshold</td><td>{p.threshold ?? <span className="text-mute">Not returned by the model</span>}</td></tr>
        <tr className="border-b border-line"><td className="py-1">Loan recommendation</td><td>{p.recommendation ?? <span className="text-mute">Not provided by the model</span>}</td></tr>
        <tr><td className="py-1">Assessed at</td><td>{new Date(p.at).toLocaleString('en-IN')}</td></tr></tbody></table></div>
    <div className="panel"><h2 className="font-serif text-lg font-semibold">Why the model predicted this</h2><p className="mb-3 text-sm">{text}</p>
      <div className="grid grid-cols-[9rem_1fr_4rem] items-center gap-x-2 gap-y-1 text-sm">{top.map(a => { const w = Math.abs(a.value) / mx * 50; return <div key={a.feature} className="group contents">
        <span className="truncate" title={a.feature}>{a.feature}</span>
        <div className="relative h-5 border-l-0"><div className="absolute inset-y-0 left-1/2 border-l border-mute" /><div className={`absolute top-0.5 h-4 ${a.value > 0 ? 'left-1/2 bg-up' : 'right-1/2 bg-down'}`} style={{ width: `${w}%` }} />
          <div className="pointer-events-none absolute -top-14 left-1/4 z-10 hidden w-52 rounded bg-navy p-2 text-xs text-white group-hover:block"><b>{a.feature}</b><br />Contribution {a.value.toFixed(4)} · Absolute {Math.abs(a.value).toFixed(4)}<br />{a.value > 0 ? 'Increases' : 'Reduces'} predicted default risk</div></div>
        <span className={a.value > 0 ? 'text-up' : 'text-down'}>{a.value > 0 ? '+' : ''}{a.value.toFixed(3)}</span></div> })}</div>
      <div className="mt-2 flex gap-4 text-xs text-mute"><span><i className="mr-1 inline-block h-2 w-2 bg-up" />Increases default risk</span><span><i className="mr-1 inline-block h-2 w-2 bg-down" />Reduces default risk</span></div></div></div>
}
