import { useState } from 'react'
import { Tabs, Toaster } from './components/ui'
import Msme from './pages/Msme'
import Manager from './pages/Manager'
const NAV: [string, string][] = [['profile', 'Business profile'], ['apply', 'Apply for a loan'], ['status', 'Application status'], ['docs', 'Documents'], ['hist', 'History & messages']]
export default function App() {
  const [portal, setPortal] = useState<'M' | 'B'>('B'); const [tab, setTab] = useState('profile')
  if (portal === 'B') return <Manager onSwitch={() => setPortal('M')} />
  return <div className="min-h-screen bg-paper">
    <header className="flex flex-wrap items-center gap-4 bg-navy px-5 py-3 text-slate-100"><div className="font-serif text-xl font-extrabold">Cred<span className="text-teal2">Pilot</span> AI</div><span className="hidden text-xs text-slate-400 sm:block">Business owner portal</span>
      <button onClick={() => setPortal('B')} className="ml-auto rounded-[10px] border border-slate-600 px-4 py-1.5 text-sm text-slate-200 hover:bg-white/10">Switch to bank manager portal</button></header>
    <Tabs items={NAV} cur={tab} set={setTab} /><main className="mx-auto max-w-6xl px-4 py-6"><Msme tab={tab} /></main><Toaster /></div>
}
