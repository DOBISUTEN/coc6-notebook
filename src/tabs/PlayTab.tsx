import { useMemo, useState } from 'react'
import { Card, GhostButton, PrimaryButton, ProgressBar, SectionTitle, TextInput } from '../components/ui'
import { useNotebook } from '../context/NotebookContext'
import { copyText } from '../lib/clipboard'
import {
  derivedOf,
  formatCheckLog,
  indefiniteThreshold,
  judgeD100,
  rollPercentile,
} from '../lib/coc'
import { formatFormulaRoll, parseFormula, rollDice, rollFormula } from '../lib/dice'
import type { CheckResult } from '../types'

const QUICK_DICE = ['1d100', '1d6', '1d10', '1d3', '1d4', '1d20']
const SAN_PRESETS = [
  { label: '0 / 1d3', success: '0', fail: '1d3' },
  { label: '1 / 1d6', success: '1', fail: '1d6' },
  { label: '1d4 / 1d10', success: '1d4', fail: '1d10' },
]

function judgmentClass(judgment: string): string {
  if (judgment === 'クリティカル' || judgment === 'スペシャル') return 'text-amber'
  if (judgment === '成功') return 'text-sage'
  return 'text-danger'
}

function rollLoss(formula: string): number {
  const parsed = parseFormula(formula)
  if (!parsed) return 0
  if (parsed.count === 0) return Math.max(0, parsed.modifier)
  return Math.max(0, rollDice(parsed.count, parsed.sides).total + parsed.modifier)
}

export function PlayTab() {
  const { investigator, state, updateInvestigator, addRoll, showToast } = useNotebook()
  const d = derivedOf(investigator)
  const [formula, setFormula] = useState('2d6+1')
  const [sanCheck, setSanCheck] = useState<CheckResult | null>(null)
  const [successLoss, setSuccessLoss] = useState('0')
  const [failLoss, setFailLoss] = useState('1d3')
  const [customLoss, setCustomLoss] = useState('')
  const [lastLog, setLastLog] = useState(investigator.rolls[0]?.log ?? '')

  const latest = lastLog || investigator.rolls[0]?.log || 'まだロールしていません'

  const copyLog = async (log: string) => {
    const ok = await copyText(log)
    showToast(ok ? 'コピーしました！' : 'コピーできませんでした')
  }

  const remember = (kind: Parameters<typeof addRoll>[0], label: string, log: string) => {
    addRoll(kind, label, log)
    setLastLog(log)
  }

  const adjust = (key: 'hp' | 'mp' | 'san', delta: number, max: number) => {
    updateInvestigator((inv) => ({
      ...inv,
      [key]: Math.min(max, Math.max(0, inv[key] + delta)),
    }))
  }

  const rollCheck = (label: string, target: number, kind: 'skill' | 'stat' = 'stat') => {
    const result = judgeD100(rollPercentile(), target, state.houseRuleCritFumble)
    const log = formatCheckLog(label, result)
    remember(kind, label, log)
  }

  const rollQuick = (die: string) => {
    const result = rollFormula(die)
    if (!result) return
    remember('dice', die, formatFormulaRoll(result))
  }

  const rollCustom = () => {
    const result = rollFormula(formula)
    if (!result) {
      showToast('式を確認してください（例: 2d6+1）')
      return
    }
    remember('formula', formula, formatFormulaRoll(result))
  }

  const startSanCheck = () => {
    const result = judgeD100(rollPercentile(), investigator.san, state.houseRuleCritFumble, false)
    setSanCheck(result)
    remember('san', 'SANチェック', formatCheckLog('SANチェック', result))
  }

  const applySanLoss = (amount: number, source: string) => {
    const loss = Math.max(0, amount)
    updateInvestigator((inv) => {
      const nextSan = Math.max(0, inv.san - loss)
      return {
        ...inv,
        san: nextSan,
        lastSanLoss: loss,
        sessionSanLost: inv.sessionSanLost + loss,
      }
    })
    const log = `【SAN減少】${source} → ${loss}減少（現在SAN ${Math.max(0, investigator.san - loss)}）`
    remember('san', 'SAN減少', log)
    setSanCheck(null)
  }

  const applyFromCheck = () => {
    if (!sanCheck) return
    const formulaToUse = customLoss.trim() || (sanCheck.success ? successLoss : failLoss)
    applySanLoss(rollLoss(formulaToUse), `${sanCheck.judgment}：${formulaToUse}`)
  }

  const tempInsanity = investigator.lastSanLoss >= 5
  const indefinite = investigator.sessionSanLost >= indefiniteThreshold(investigator.sessionStartSan)

  const counters = useMemo(
    () => [
      { key: 'hp' as const, label: 'HP', value: investigator.hp, max: d.maxHp, color: 'var(--color-hp)' },
      { key: 'mp' as const, label: 'MP', value: investigator.mp, max: d.maxMp, color: 'var(--color-mp)' },
      { key: 'san' as const, label: 'SAN', value: investigator.san, max: d.maxSan, color: 'var(--color-san)' },
    ],
    [d.maxHp, d.maxMp, d.maxSan, investigator.hp, investigator.mp, investigator.san],
  )

  return (
    <div className="space-y-3 px-4 py-3">
      <Card>
        <SectionTitle title="ステータス" />
        <div className="space-y-4">
          {counters.map((item) => (
            <div key={item.key}>
              <div className="mb-1 flex items-end justify-between">
                <span className="text-sm font-bold">{item.label}</span>
                <span className="text-lg font-black">
                  {item.value}
                  <span className="text-sm font-semibold text-muted"> / {item.max}</span>
                </span>
              </div>
              <ProgressBar value={item.value} max={item.max} color={item.color} />
              <div className="mt-2 grid grid-cols-4 gap-2">
                {[-5, -1, 1, 5].map((delta) => (
                  <GhostButton key={delta} onClick={() => adjust(item.key, delta, item.max)}>
                    {delta > 0 ? `+${delta}` : delta}
                  </GhostButton>
                ))}
              </div>
            </div>
          ))}
        </div>
      </Card>

      <Card>
        <SectionTitle
          title="SANチェック"
          action={
            <GhostButton
              className="px-2 text-xs"
              onClick={() =>
                updateInvestigator((inv) => ({
                  ...inv,
                  sessionStartSan: inv.san,
                  sessionSanLost: 0,
                  lastSanLoss: 0,
                }))
              }
            >
              セッション記録をリセット
            </GhostButton>
          }
        />
        <p className="mb-3 text-sm leading-relaxed text-muted">
          現在SAN {investigator.san} に対して1d100を振ります。
          <br />
          セッション減少 {investigator.sessionSanLost}　／　不定の狂気目安{' '}
          {indefiniteThreshold(investigator.sessionStartSan)}
        </p>
        <PrimaryButton className="w-full" onClick={startSanCheck}>
          SANチェックを振る
        </PrimaryButton>
        {sanCheck && (
          <div className="mt-3 rounded-xl bg-paper p-3">
            <p className={`text-base font-black ${judgmentClass(sanCheck.judgment)}`}>
              {sanCheck.roll} → {sanCheck.judgment}
            </p>
            <div className="mt-2 flex flex-wrap gap-2">
              {SAN_PRESETS.map((preset) => (
                <GhostButton
                  key={preset.label}
                  className="text-xs"
                  onClick={() => {
                    setSuccessLoss(preset.success)
                    setFailLoss(preset.fail)
                    setCustomLoss('')
                  }}
                >
                  {preset.label}
                </GhostButton>
              ))}
            </div>
            <div className="mt-2 grid grid-cols-2 gap-2">
              <TextInput value={successLoss} onChange={(e) => setSuccessLoss(e.target.value)} placeholder="成功時 0" />
              <TextInput value={failLoss} onChange={(e) => setFailLoss(e.target.value)} placeholder="失敗時 1d6" />
            </div>
            <TextInput
              className="mt-2"
              value={customLoss}
              onChange={(e) => setCustomLoss(e.target.value)}
              placeholder="カスタム減少（例: 1d8）"
            />
            <PrimaryButton className="mt-2 w-full" onClick={applyFromCheck}>
              SAN減少を適用
            </PrimaryButton>
          </div>
        )}
        {(tempInsanity || indefinite) && (
          <div className="mt-3 space-y-2">
            {tempInsanity && (
              <p className="rounded-xl bg-amber-soft px-3 py-2 text-sm font-semibold text-amber">
                一時的狂気の目安：一度にSANを5以上失っています。
              </p>
            )}
            {indefinite && (
              <p className="rounded-xl bg-amber-soft px-3 py-2 text-sm font-semibold text-amber">
                不定の狂気の目安：セッション開始時SANの20%以上を失っています。
              </p>
            )}
          </div>
        )}
      </Card>

      <Card>
        <SectionTitle title="能力値ロール" />
        <div className="grid grid-cols-3 gap-2">
          <GhostButton onClick={() => rollCheck('アイデア', d.idea)}>アイデア {d.idea}</GhostButton>
          <GhostButton onClick={() => rollCheck('幸運', d.luck)}>幸運 {d.luck}</GhostButton>
          <GhostButton onClick={() => rollCheck('知識', d.knowledge)}>知識 {d.knowledge}</GhostButton>
        </div>
      </Card>

      <Card>
        <SectionTitle title="クイックダイス" />
        <div className="grid grid-cols-3 gap-2">
          {QUICK_DICE.map((die) => (
            <GhostButton key={die} onClick={() => rollQuick(die)}>
              {die}
            </GhostButton>
          ))}
        </div>
        <div className="mt-3 flex gap-2">
          <TextInput value={formula} onChange={(e) => setFormula(e.target.value)} placeholder="2d6+1 や 1d100<=60" />
          <PrimaryButton className="shrink-0" onClick={rollCustom}>
            振る
          </PrimaryButton>
        </div>
      </Card>

      <Card>
        <SectionTitle
          title="最新の結果"
          action={
            <PrimaryButton className="px-3 text-xs" onClick={() => copyLog(latest)} disabled={!lastLog && investigator.rolls.length === 0}>
              コピー
            </PrimaryButton>
          }
        />
        <p className="whitespace-pre-wrap text-sm leading-relaxed">{latest}</p>
      </Card>

      <Card>
        <SectionTitle title="ロール履歴" />
        {investigator.rolls.length === 0 ? (
          <p className="text-sm text-muted">まだ履歴はありません。</p>
        ) : (
          <ul className="max-h-72 space-y-2 overflow-y-auto">
            {investigator.rolls.map((roll) => (
              <li key={roll.id} className="rounded-xl bg-paper p-3">
                <p className="text-sm leading-relaxed">{roll.log}</p>
                <div className="mt-2 flex items-center justify-between">
                  <span className="text-[11px] text-muted">
                    {new Date(roll.at).toLocaleTimeString('ja-JP', { hour: '2-digit', minute: '2-digit' })}
                  </span>
                  <GhostButton className="px-3 text-xs" onClick={() => copyLog(roll.log)}>
                    コピー
                  </GhostButton>
                </div>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </div>
  )
}
