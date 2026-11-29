import { useState } from 'react'
import { SECTIONS, validateField } from '../lib/fields'
import { Input } from '../components/ui'
import { Application, Profile, useApps, useProfile } from '../lib/store'
import { Badge, Empty, Title, toast } from '../components/ui'
const GST = /^\d{2}[A-Z]{5}\d{4}[A-Z][1-9A-Z]Z[0-9A-Z]$/, PAN = /^[A-Z]{5}\d{4}[A-Z]$/
const blank: Profile = {}
const num = (s: string, int = false, min = 0) => s.trim() !== '' && Number.isFinite(+s) && +s >= min && (!int || Number.isInteger(+s))
const STEPS = ['Submitted', 'Bank verification', 'Under review', 'Decision']
const stepOf = (s: Application['status']) => s === 'Submitted' ? 1 : s === 'Under review' ? 3 : 4
export default function Msme({ tab }: { tab: string }) {
  const [apps, setApps] = useApps(); const [prof, setProf] = useProfile(); const mine = prof ? apps.filter(a => a.profile.gstin === prof.gstin) : []
  const open = mine.find(a => a.status === 'Submitted' || a.status === 'Under review')
  if (tab === 'profile') return <ProfileForm prof={prof} save={p => { setProf(p); toast('Business profile saved') }} />
  if (!prof) return <Empty>Complete your business profile first.</Empty>
  if (tab === 'apply') return open ? <><Title h="Apply for a loan" /><div className="panel">You already have an open application ({open.id}). Track it under Application status.</div></> : <Apply prof={prof} add={a => { setApps(p => [a, ...p]); toast('Application submitted') }} />
  if (tab === 'status') return <><Title h="Application status" sub="Progress of your request. A bank manager makes the final decision." />{open || mine[0] ? (() => { const a = open || mine[0]; const i = stepOf(a.status); return <div className="panel"><h2 className="font-serif text-lg">{a.id} · ₹{a.amount.toLocaleString('en-IN')} · {a.tenure} months</h2>
    <div className="my-3 flex">{STEPS.map((s, k) => <div key={s} className={`flex-1 border-t-4 pt-1 text-center text-xs ${k < i ? 'border-down' : 'border-line text-mute'}`}>{s}</div>)}</div><Badge t={a.status} /></div> })() : <div className="panel"><Empty>No application yet.</Empty></div>}</>
  if (tab === 'docs') return <><Title h="Documents" sub="Only file names are recorded in this build; files are not uploaded anywhere." />{!open ? <div className="panel"><Empty>Submit an application to attach documents.</Empty></div> : <div className="panel">{['GST returns (12 months)', 'Bank statements (12 months)', 'Audited financials', 'Address proof'].map(d => { const got = open.docs.find(x => x.startsWith(d + ': ')); return <div key={d} className="flex items-center gap-3 border-b border-line py-2 text-sm"><span className="flex-1">{d}</span><span className="text-mute">{got ? got.split(': ')[1] : 'Not provided'}</span>
    <label className="btn cursor-pointer">{got ? 'Replace' : 'Attach'}<input type="file" hidden onChange={e => { const f = e.target.files?.[0]; if (f) { setApps(p => p.map(a => a.id === open.id ? { ...a, docs: [...a.docs.filter(x => !x.startsWith(d + ': ')), `${d}: ${f.name}`] } : a)); toast('Document recorded') } }} /></label></div> })}</div>}</>
  return <><Title h="History & messages" /><div className="grid gap-4 md:grid-cols-2"><div className="panel"><h2 className="mb-2 font-serif text-lg">Applications</h2>{mine.length ? <table className="w-full text-sm"><tbody>{mine.map(a => <tr key={a.id} className="border-b border-line"><td className="py-1">{a.id}</td><td>₹{a.amount.toLocaleString('en-IN')}</td><td><Badge t={a.status} /></td></tr>)}</tbody></table> : <Empty>No applications yet.</Empty>}</div>
    <div className="panel"><h2 className="mb-2 font-serif text-lg">Messages from the bank</h2>{mine.flatMap(a => a.messages).length ? mine.flatMap(a => a.messages).map((m, i) => <p key={i} className="border-b border-line py-1 text-sm">{m}</p>) : <Empty>No messages.</Empty>}</div></div></>
}
const BIZ = SECTIONS[0].fields
function ProfileForm({ prof, save }: { prof: Profile | null; save: (p: Profile) => void }) {
  const [v, setV] = useState<Profile>(prof ?? blank); const [e, setE] = useState<Record<string, string>>({})
  const go = (ev: React.FormEvent) => { ev.preventDefault(); const x: Record<string, string> = {}
    if (!(v.name || '').trim()) x.name = 'Required'; if (!GST.test((v.gstin || '').toUpperCase())) x.gstin = 'Enter a valid 15-character GSTIN'; if (!PAN.test((v.pan || '').toUpperCase())) x.pan = 'Enter a valid PAN'
    BIZ.forEach(f => { const m = validateField(f, v[f.key] ?? ''); if (m) x[f.key] = m }); setE(x)
    if (!Object.keys(x).length) save({ ...v, gstin: v.gstin.toUpperCase(), pan: v.pan.toUpperCase() }) }
  const T = (k: string, l: string, ph: string) => <div><label className="lbl" htmlFor={k}>{l}</label><input id={k} className={`inp ${e[k] ? 'bad' : ''}`} placeholder={ph} value={v[k] ?? ''} onChange={x => setV({ ...v, [k]: x.target.value })} /><div className="min-h-4 text-xs text-danger">{e[k]}</div></div>
  return <><Title h={prof?.name || 'Business profile'} sub="Business owner portal. Enter your registration details; they are sent to the bank with your application." />
    <form onSubmit={go} noValidate className="panel"><div className="grid gap-x-4 gap-y-2 sm:grid-cols-2 lg:grid-cols-3">{T('name', 'Registered business name', 'Enter business name')}{T('gstin', 'GSTIN', 'Enter 15-character GSTIN')}{T('pan', 'PAN', 'Enter PAN')}
      {BIZ.map(f => <Input key={f.key} f={f} value={v[f.key] ?? ''} error={e[f.key]} onChange={x => setV({ ...v, [f.key]: x })} />)}</div>
      <div className="mt-2 flex items-center gap-3"><button className="btn-pr">Save profile</button><span className="text-xs text-mute">{prof ? 'Saved. GSTIN and PAN verification is performed by the bank; no live registry check runs in this build.' : ''}</span></div></form></>
}
function Apply({ prof, add }: { prof: Profile; add: (a: Application) => void }) {
  const secs = SECTIONS.slice(1), all = secs.flatMap(s => s.fields)
  const [v, setV] = useState<Record<string, string>>({}); const [purpose, setPurpose] = useState(''); const [e, setE] = useState<Record<string, string>>({})
  const go = (ev: React.FormEvent) => { ev.preventDefault(); const x: Record<string, string> = {}
    all.forEach(f => { const m = validateField(f, v[f.key] ?? ''); if (m) x[f.key] = m }); if (!purpose) x.purpose = 'Select a purpose'; setE(x)
    if (Object.keys(x).length) { toast(`${Object.keys(x).length} field(s) need attention. Your entries are kept.`); return }
    const features = { ...Object.fromEntries(BIZ.map(f => [f.key, prof[f.key]])), ...v }
    add({ id: 'A-' + Date.now().toString(36).toUpperCase(), profile: prof, features, amount: +v.requested_loan_amount, tenure: +v.requested_loan_tenure, purpose, status: 'Submitted', createdAt: new Date().toISOString(), docs: [], messages: ['Your application was received. A bank manager will review it.'] }) }
  return <><Title h="Apply for a loan" sub="Enter your financial details. They are sent to the bank manager, who makes the final decision." />
    <form onSubmit={go} noValidate>{secs.map(s => <details key={s.title} open className="panel"><summary className="cursor-pointer font-serif text-base font-semibold">{s.title}</summary><div className="mt-3 grid gap-x-4 gap-y-2 sm:grid-cols-2 lg:grid-cols-3">{s.fields.map(f => <Input key={f.key} f={f} value={v[f.key] ?? ''} error={e[f.key]} onChange={x => setV({ ...v, [f.key]: x })} />)}</div></details>)}
      <div className="panel"><label className="lbl" htmlFor="pur">Purpose of loan</label><select id="pur" className={`inp max-w-xs ${e.purpose ? 'bad' : ''}`} value={purpose} onChange={x => setPurpose(x.target.value)}><option value="">Select purpose</option><option>Working capital</option><option>Machinery purchase</option><option>Business expansion</option></select><div className="min-h-4 text-xs text-danger">{e.purpose}</div></div>
      <button className="btn-pr">Submit application</button></form></>
}
