import { useState } from 'react'
import { ALL_FIELDS, SECTIONS, validateField } from '../lib/fields'
import { ApiError, predict, Prediction } from '../lib/api'
import type { Application } from '../lib/store'
import { Modal, toast } from './ui'
const STAGES = ['Locating the submitted application', 'Reading business profile', 'Reading financial, tax and banking details', 'Reading credit and loan details', 'Checking the data is complete']
export default function AssessmentForm({ app, onResult, onSendBack }: { app: Application; onResult: (p: Prediction) => void; onSendBack: () => void }) {
  const [vals, setVals] = useState<Record<string, string> | null>(null); const [stage, setStage] = useState(-1); const [issues, setIssues] = useState<string[]>([])
  const [review, setReview] = useState(false); const [busy, setBusy] = useState(false); const [fail, setFail] = useState('')
  const fetching = stage >= 0 && stage < STAGES.length
  const fetchData = async () => { setVals(null); setFail(''); for (let i = 0; i < STAGES.length; i++) { setStage(i); await new Promise(r => setTimeout(r, 350)) }
    setStage(STAGES.length); setVals(app.features)
    setIssues(ALL_FIELDS.map(f => { const m = validateField(f, app.features[f.key] ?? ''); return m ? `${f.label}: ${m}` : '' }).filter(Boolean)); toast('Details fetched from the MSME application') }
  const features = () => Object.fromEntries(ALL_FIELDS.map(f => [f.key, f.kind === 'sel' ? vals![f.key] : Number(vals![f.key])]))
  const send = async () => { setReview(false); setBusy(true); setFail('')
    try { onResult(await predict(features())) } catch (e: any) { setFail(e instanceof ApiError ? e.message : 'Unexpected error while contacting the service.') } setBusy(false) }
  const show = (f: any) => { const x = vals?.[f.key]; if (!x) return '—'; return f.kind === 'cur' ? Number(x).toLocaleString('en-IN') : x }
  return <div>
    <div className="panel flex flex-wrap items-center gap-3"><button className="btn-pr" onClick={fetchData} disabled={fetching}>{vals ? 'Fetch again' : 'Fetch MSME details'}</button>
      <span className="text-sm text-mute">Fills the form below from what the MSME submitted. Values are read-only for the manager. Source: MSME portal submission (no external bank/GST integration).</span></div>
    {fetching && <ul className="panel text-sm">{STAGES.map((s, i) => <li key={s} className={i < stage ? 'text-ink' : i === stage ? 'animate-pulse text-ink' : 'text-mute'}>{i < stage ? '✓ ' : '• '}{s}</li>)}</ul>}
    {SECTIONS.map(s => <details key={s.title} open className="panel"><summary className="cursor-pointer font-serif text-base font-semibold">{s.title} <span className="font-sans text-xs font-normal text-mute">({s.fields.length} fields, read-only)</span></summary>
      <div className="mt-3 grid gap-x-4 gap-y-3 sm:grid-cols-2 lg:grid-cols-3">{s.fields.map(f => <div key={f.key}><span className="lbl">{f.label}{f.unit && f.kind !== 'sel' ? ` (${f.unit})` : ''}</span><div className={`rounded border border-dashed border-line bg-paper px-3 py-2 text-sm ${vals ? '' : 'text-mute'}`} aria-readonly>{show(f)}</div></div>)}</div></details>)}
    {vals && issues.length > 0 && <div role="alert" className="panel border-l-4 border-l-danger"><b>This submission is incomplete or out of range.</b><ul className="my-1 list-disc pl-5 text-sm">{issues.map(i => <li key={i}>{i}</li>)}</ul><p className="text-xs text-mute">Managers cannot edit these values. Send the application for further review so the MSME can correct it.</p><button className="btn mt-2" onClick={onSendBack}>Send for further review</button></div>}
    {fail && <div role="alert" className="panel border-l-4 border-l-danger"><b>Assessment unavailable.</b> {fail}<div className="text-xs text-mute">No result is shown because the model returned none.</div></div>}
    <button className="btn-pr" disabled={!vals || issues.length > 0 || busy} onClick={() => setReview(true)}>{busy ? 'Assessing…' : 'Assess MSME'}</button>{!vals && <span className="ml-3 text-sm text-mute">Fetch the MSME details first.</span>}
    {review && vals && <Modal onClose={() => setReview(false)}><h2 className="font-serif text-lg font-semibold">Review before assessment</h2><p className="mb-2 text-sm text-mute">These exact values will be sent to the model.</p>
      <table className="w-full text-sm"><tbody>{ALL_FIELDS.map(f => <tr key={f.key} className="border-b border-line"><td className="py-1">{f.label}</td><td className="py-1 text-right font-medium">{vals[f.key]} <span className="text-xs font-normal text-mute">{f.kind === 'sel' ? '' : f.unit}</span></td></tr>)}</tbody></table>
      <div className="mt-4 flex justify-end gap-2"><button className="btn" onClick={() => setReview(false)}>Back</button><button className="btn-pr" onClick={send}>Send to model</button></div></Modal>}
  </div>
}
