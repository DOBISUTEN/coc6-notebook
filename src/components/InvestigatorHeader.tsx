import { copyText } from '../lib/clipboard'
import { derivedOf, statusSummary } from '../lib/coc'
import { useNotebook } from '../context/NotebookContext'
import { PrimaryButton } from './ui'

export function InvestigatorHeader() {
  const { investigator, state, switchInvestigator, showToast } = useNotebook()
  const d = derivedOf(investigator)

  const copyStatus = async () => {
    const ok = await copyText(statusSummary(investigator))
    showToast(ok ? 'コピーしました！' : 'コピーできませんでした')
  }

  return (
    <header className="sticky top-0 z-20 border-b border-line bg-paper/95 px-4 pb-3 pt-[max(12px,env(safe-area-inset-top))] backdrop-blur">
      <div className="mb-2 flex items-start justify-between gap-2">
        <div className="min-w-0">
          <p className="text-[11px] font-bold tracking-[0.18em] text-amber">探索者の手帳</p>
          <h1 className="truncate text-xl font-black text-ink">{investigator.name}</h1>
          <p className="text-sm text-muted">{investigator.occupation}</p>
          <p className="text-xs font-semibold text-ink">
            HP {investigator.hp}/{d.maxHp}　MP {investigator.mp}/{d.maxMp}　SAN {investigator.san}
          </p>
        </div>
        <PrimaryButton className="shrink-0 px-3 text-xs" onClick={copyStatus}>
          ステータスをコピー
        </PrimaryButton>
      </div>
      <div className="flex items-center gap-2">
        <select
          className="tap min-w-0 flex-1 rounded-xl border border-line bg-card px-3 text-sm"
          value={investigator.id}
          onChange={(event) => switchInvestigator(event.target.value)}
        >
          {state.investigators.map((inv) => (
            <option key={inv.id} value={inv.id}>
              {inv.name} / {inv.occupation}
            </option>
          ))}
        </select>
      </div>
    </header>
  )
}
