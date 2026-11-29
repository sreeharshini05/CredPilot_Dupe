import { useState } from 'react'
import AssessmentForm from '../../components/AssessmentForm'
import Insights from '../../components/Insights'
import Results from '../../components/Results'
import { Badge, Empty, Modal, toast } from '../../components/ui'
import type { Prediction } from '../../lib/api'
import { inr, when } from '../../lib/derive'
import type { Application, Status } from '../../lib/store'
export default function Assess({ apps, setApps, sel, setSel }: { apps: Application[]; setApps: (f: (p: Application[]) => Application[]) => void; sel: string | null; setSel: (s: string | null) => void }) {
  const [res, setRes] = useState<Prediction | null>(null); const [confirm, setConfirm] = useState<Status | null>(null); const [rm, setRm] = useState('')
  const app = apps.find(a => a.id === sel)
  const got = (p: Prediction) => { setRes(p); setApps(l => l.map(a => a.id === app!.id ? { ...a, assessment: { probability: p.probability, risk: p.risk, at: p.at } } : a)); toast('Assessment received from the model') }
  const decide = (action: Status) => { setApps(l => l.map(a => a.id === app!.id ? { ...a, status: action, decision: { action, remarks: rm, at: new Date().toISOString() }, messages: [`Update on ${a.id}: ${action === 'Approved' ? 'your application was approved.' : action === 'Rejected' ? 'your application was not approved. Please contact your branch.' : 'your application needs further review.'}`, ...a.messages] } : a)); setConfirm(null); setRm(''); toast('Decision recorded: ' + action) }
  return <>
    <div className="panel flex flex-wrap items-center gap-3"><label htmlFor="pick" className="text-sm font-medium">Application</label><select id="pick" className="inp w-auto min-w-72" value={sel ?? ''} onChange={e => { setSel(e.target.value || null); setRes(null) }}><option value="">Select an application</option>{apps.map(a => <option key={a.id} value={a.id}>{a.id} · {a.profile.name} · {a.status}</option>)}</select></div>
    {!app ? <div className="panel"><Empty>{apps.length ? 'Select an application to begin.' : 'No applications yet. They appear when an MSME submits one in the MSME portal.'}</Empty></div> : <>
      <div className="panel bg-navy text-white"><div className="flex flex-wrap items-center gap-x-8 gap-y-2"><div><p className="text-xs text-slate-400">Business</p><b className="font-serif text-lg">{app.profile.name}</b></div>
        {[['GSTIN', app.profile.gstin], ['PAN', app.profile.pan], ['Application', app.id], ['Submitted', when(app.createdAt)], ['Requested', `${inr(app.amount)} · ${app.tenure} months`], ['Purpose', app.purpose]].map(([l, v]) => <div key={l}><p className="text-xs text-slate-400">{l}</p><span className="text-sm">{v}</span></div>)}<span className="ml-auto"><Badge t={app.status} /></span></div></div>
      <AssessmentForm key={app.id} app={app} onResult={got} onSendBack={() => setConfirm('Under review')} />
      {res ? <div className="mt-5 space-y-0"><h2 className="mb-2 font-serif text-lg font-extrabold">Credit assessment results</h2>
        <div className="mb-4 grid grid-cols-2 gap-3 lg:grid-cols-4">{([['Default probability', (res.probability * 100).toFixed(1) + '%', 'Model output'], ['Risk level', res.risk ? String(res.risk) : 'Not returned', 'Model output'], ['Business credit score', app.features.credit_score, 'Submitted by the MSME; not model output'], ['Requested amount', inr(app.amount), 'Submitted']] as string[][]).map(([l, v, n]) => <div key={l} className="rounded-xl border border-line bg-white p-4"><p className="text-xs text-mute">{l}</p><b className="font-serif text-2xl font-extrabold">{v}</b><p className="text-[11px] text-mute">{n}</p></div>)}</div>
        <Results p={res} /><Insights f={app.features} p={res} />
        <div className="panel"><h2 className="h2">Manager decision</h2><p className="mb-3 text-sm text-mute">The model supports the decision; it never approves or rejects. The authorized bank manager decides.</p>
          {app.decision && app.status !== 'Under review' ? <p className="text-sm"><Badge t={app.status} /> recorded {when(app.decision.at)}. Remarks: {app.decision.remarks || 'none'}</p> : <div className="flex flex-wrap gap-2"><button className="btn-pr !bg-down" onClick={() => setConfirm('Approved')}>Approve</button><button className="btn-pr !bg-danger" onClick={() => setConfirm('Rejected')}>Reject</button><button className="btn" onClick={() => setConfirm('Under review')}>Send for further review</button></div>}</div></div>
        : <div className="panel mt-4"><Empty>No assessment yet. Results appear only after the model responds.</Empty></div>}</>}
    {confirm && <Modal onClose={() => setConfirm(null)}><h2 className="font-serif text-lg font-bold">Confirm: {confirm === 'Under review' ? 'send for further review' : confirm.toLowerCase()}</h2><p className="my-2 text-sm">You are recording this as the authorized bank manager.</p><label className="lbl" htmlFor="rm">Remarks</label><textarea id="rm" rows={3} className="inp" value={rm} onChange={e => setRm(e.target.value)} /><div className="mt-3 flex justify-end gap-2"><button className="btn" onClick={() => setConfirm(null)}>Cancel</button><button className="btn-pr" onClick={() => decide(confirm)}>Confirm</button></div></Modal>}</>
}
