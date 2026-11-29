import { useState } from 'react'
import { Badge, Empty } from '../../components/ui'
import { inr, when } from '../../lib/derive'
import type { Application } from '../../lib/store'
export default function Apps({ apps, q, setQ, go }: { apps: Application[]; q: string; setQ: (s: string) => void; go: (t: string, id?: string) => void }) {
  const [st, setSt] = useState(''); const [asc, setAsc] = useState(false)
  const r = apps.filter(a => (!st || a.status === st) && `${a.profile.name} ${a.profile.gstin} ${a.profile.pan} ${a.id}`.toLowerCase().includes(q.toLowerCase())).sort((x, y) => (+new Date(x.createdAt) - +new Date(y.createdAt)) * (asc ? 1 : -1))
  return <section className="panel !p-0"><div className="flex flex-wrap gap-2 p-4"><input className="inp max-w-sm" placeholder="Search GSTIN, PAN, name or ID" aria-label="Filter applications" value={q} onChange={e => setQ(e.target.value)} />
    <select className="inp w-auto" aria-label="Status filter" value={st} onChange={e => setSt(e.target.value)}><option value="">All statuses</option><option>Submitted</option><option>Under review</option><option>Approved</option><option>Rejected</option></select>
    <button className="btn" onClick={() => setAsc(!asc)}>Date: {asc ? 'oldest first' : 'newest first'}</button><span className="ml-auto self-center text-xs text-mute">{r.length} of {apps.length}</span></div>
    {r.length ? <div className="overflow-x-auto"><table className="w-full text-sm"><thead className="bg-slate-50"><tr>{['ID', 'Business', 'GSTIN', 'Submitted', 'Requested', 'Risk', 'Status', ''].map(h => <th key={h} className="th">{h}</th>)}</tr></thead>
      <tbody>{r.map(a => <tr key={a.id} className="border-t border-line hover:bg-slate-50"><td className="px-3 py-2.5 font-medium">{a.id}</td><td className="px-3">{a.profile.name}</td><td className="px-3 text-mute">{a.profile.gstin}</td><td className="px-3 text-mute">{when(a.createdAt)}</td><td className="px-3">{inr(a.amount)}</td><td className="px-3">{a.assessment?.risk ? <Badge t={String(a.assessment.risk)} /> : '—'}</td><td className="px-3"><Badge t={a.status} /></td><td className="px-3"><button className="btn-pr !py-1" onClick={() => go('assess', a.id)}>Assess</button></td></tr>)}</tbody></table></div>
      : <Empty>{apps.length ? 'No applications match these filters.' : 'No applications yet. They appear when an MSME submits one.'}</Empty>}</section>
}
