import { useEffect } from 'react'
import { BottomNav } from './components/BottomNav'
import { InvestigatorHeader } from './components/InvestigatorHeader'
import { Toast } from './components/Toast'
import { NotebookProvider, useNotebook } from './context/NotebookContext'
import { NotesTab } from './tabs/NotesTab'
import { PlayTab } from './tabs/PlayTab'
import { SheetTab } from './tabs/SheetTab'
import { SkillsTab } from './tabs/SkillsTab'

function NotebookApp() {
  const { tab, setTab, toast } = useNotebook()

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [tab])

  return (
    <div className="app-shell">
      <Toast message={toast?.message ?? null} />
      <InvestigatorHeader />
      <main className="pb-[calc(84px+env(safe-area-inset-bottom))]">
        {tab === 'play' && <PlayTab />}
        {tab === 'skills' && <SkillsTab />}
        {tab === 'sheet' && <SheetTab />}
        {tab === 'notes' && <NotesTab />}
      </main>
      <BottomNav tab={tab} onChange={setTab} />
    </div>
  )
}

export default function App() {
  return (
    <NotebookProvider>
      <NotebookApp />
    </NotebookProvider>
  )
}
