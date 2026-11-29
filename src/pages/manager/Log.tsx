import { useState } from 'react'
import { Empty } from '../../components/ui'
import { events, when } from '../../lib/derive'
import type { Application } from '../../lib/store'
export default function Log({ apps, go }: { apps: Application[]; go: (t: string, id?: string) => void }) {
  const [k, setK] = useState(''); const ev = events(apps).filter(e => !k || e.kind === k)
  return <section className="panel"><div className="mb-3 flex gap-2">{['', 'Submitted', 'Assessed', 'Decision'].map(x => <button key={x} onClick={() => setK(x)} className={`btn !py-1 ${k === x ? '!bg-navy !text-white' : ''}`}>{x || 'All'}</button>)}</div>
    {ev.length ? <ol className="border-l-2 border-line pl-4">{ev.map((e, i) => <li key={i} className="relative pb-4 text-sm"><i className="absolute -left-[22px] top-1.5 h-2.5 w-2.5 rounded-full bg-teal2" />{e.text}<div className="text-xs text-mute">{when(e.at)} · {e.kind} · <button className="underline" onClick={() => go('assess', e.id)}>{e.id}</button></div></li>)}</ol> : <Empty>No activity to show.</Empty>}</section>
}
