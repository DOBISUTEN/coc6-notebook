import type { TabId } from '../types'

const TABS: { id: TabId; label: string; icon: string }[] = [
  { id: 'play', label: 'プレイ', icon: '🎲' },
  { id: 'skills', label: '技能', icon: '📘' },
  { id: 'sheet', label: '探索者', icon: '🪪' },
  { id: 'notes', label: 'メモ', icon: '🗂️' },
]

export function BottomNav({
  tab,
  onChange,
}: {
  tab: TabId
  onChange: (tab: TabId) => void
}) {
  return (
    <nav
      className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-card/95 backdrop-blur"
      style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}
    >
      <div className="mx-auto grid w-full max-w-[430px] grid-cols-4">
        {TABS.map((item) => {
          const active = item.id === tab
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onChange(item.id)}
              className={`tap flex flex-col items-center justify-center gap-0.5 py-2 text-[11px] font-bold ${
                active ? 'text-indigo' : 'text-muted'
              }`}
            >
              <span className="text-lg leading-none">{item.icon}</span>
              {item.label}
            </button>
          )
        })}
      </div>
    </nav>
  )
}
