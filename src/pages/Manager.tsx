import { useState } from 'react'
import { Ico } from '../components/icons'
import { Toaster } from '../components/ui'
import { needsAttention } from '../lib/derive'
import { useApps } from '../lib/store'
import Overview from './manager/Overview'
import Apps from './manager/Apps'
import Assess from './manager/Assess'
import Analytics from './manager/Analytics'
import Review from './manager/Review'
import Log from './manager/Log'
const NAV: [string, string, string, string][] = [['overview', 'Executive Overview', 'grid', 'Portfolio position and recent activity'], ['apps', 'Applications', 'file', 'Search, filter and open MSME applications'], ['assess', 'Assess MSME', 'scan', 'Fetch submitted details, run the model, review the evidence'], ['analytics', 'Risk Analytics', 'chart', 'Risk and exposure across assessed applications'], ['review', 'Review Decisions', 'check', 'Applications awaiting your decision, and decisions recorded'], ['log', 'Activity Log', 'clock', 'Submissions, assessments and decisions in time order']]
export default function Manager({ onSwitch }: { onSwitch: () => void }) {
  const [apps, setApps] = useApps(); const [tab, setTab] = useState('overview'); const [sel, setSel] = useState<string | null>(null)
  const [q, setQ] = useState(''); const [nav, setNav] = useState(false); const [bell, setBell] = useState(false)
  const go = (t: string, id?: string) => { if (id) setSel(id); setTab(t); setNav(false); setBell(false) }
  const cur = NAV.find(n => n[0] === tab)!, pend = apps.filter(needsAttention), h = new Date().getHours()
  const hello = h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening'
  const P = { apps, setApps, go, sel, setSel, q, setQ }
  return <div className="min-h-screen bg-paper">
    <aside className={`fixed inset-y-0 left-0 z-30 flex w-60 flex-col bg-navy text-slate-300 transition-transform md:translate-x-0 ${nav ? '' : '-translate-x-full'}`}>
      <div className="px-5 py-5 font-serif text-xl font-extrabold text-white">Cred<span className="text-teal2">Pilot</span> AI</div>
      <nav className="flex-1 space-y-0.5 px-3" aria-label="Manager navigation">{NAV.map(([k, l, i]) => <button key={k} onClick={() => go(k)} aria-current={k === tab ? 'page' : undefined} className={`flex w-full items-center gap-3 rounded-[10px] px-3 py-2.5 text-sm ${k === tab ? 'bg-white/10 font-medium text-white shadow-[inset_3px_0_0_#16A89A]' : 'hover:bg-white/5 hover:text-white'}`}><Ico n={i} />{l}{k === 'review' && apps.some(a => a.assessment && needsAttention(a)) && <span className="ml-auto h-2 w-2 rounded-full bg-teal2" />}</button>)}</nav>
      <p className="m-4 rounded-[10px] bg-white/5 p-3 text-xs leading-relaxed text-slate-400">AI provides decision support only. The final lending decision rests with the authorized bank manager.</p></aside>
    {nav && <div className="fixed inset-0 z-20 bg-navy/50 md:hidden" onClick={() => setNav(false)} />}
    <div className="md:pl-60">
      <header className="sticky top-0 z-10 flex flex-wrap items-center gap-3 border-b border-line bg-white/95 px-4 py-3 backdrop-blur md:px-8">
        <button className="btn !px-2 md:hidden" onClick={() => setNav(true)} aria-label="Open menu"><Ico n="menu" /></button>
        <div className="mr-auto min-w-0"><p className="text-xs text-mute">{hello}, Manager</p><h1 className="font-serif text-xl font-extrabold leading-tight">{cur[1]}</h1><p className="hidden text-xs text-mute sm:block">{cur[3]}</p></div>
        <form onSubmit={e => { e.preventDefault(); go('apps') }} className="relative w-full sm:w-72" role="search"><span className="absolute left-3 top-2.5 text-mute"><Ico n="search" c="h-4 w-4" /></span><input className="inp !pl-9" placeholder="Search GSTIN, PAN, name or ID" aria-label="Search applications" value={q} onChange={e => setQ(e.target.value)} /></form>
        <div className="relative"><button className="btn relative !px-2" aria-label={`Notifications, ${pend.length} pending`} onClick={() => setBell(!bell)}><Ico n="bell" />{pend.length > 0 && <span className="absolute -right-1 -top-1 rounded-full bg-danger px-1.5 text-[10px] text-white">{pend.length}</span>}</button>
          {bell && <div className="absolute right-0 mt-2 w-72 rounded-xl border border-line bg-white p-2 shadow-lg"><p className="px-2 py-1 text-xs font-semibold text-mute">Needs your attention</p>{pend.length ? pend.slice(0, 5).map(a => <button key={a.id} onClick={() => go('assess', a.id)} className="block w-full rounded-lg px-2 py-2 text-left text-sm hover:bg-slate-50">{a.profile.name}<span className="block text-xs text-mute">{a.id} · {a.status}</span></button>) : <p className="px-2 py-3 text-sm text-mute">Nothing pending.</p>}</div>}</div>
        <button className="flex items-center gap-2 rounded-[10px] border border-line px-2 py-1 text-left" onClick={onSwitch} title="Switch to MSME portal"><span className="grid h-8 w-8 place-items-center rounded-full bg-navy-2 text-xs font-bold text-white">BM</span><span className="hidden text-xs leading-tight sm:block"><b className="block">Bank Manager</b><span className="text-mute">Switch to MSME portal</span></span></button></header>
      <main className="mx-auto max-w-7xl px-4 py-6 md:px-8">{tab === 'overview' && <Overview {...P} />}{tab === 'apps' && <Apps {...P} />}{tab === 'assess' && <Assess {...P} />}{tab === 'analytics' && <Analytics {...P} />}{tab === 'review' && <Review {...P} />}{tab === 'log' && <Log {...P} />}</main></div><Toaster /></div>
}
