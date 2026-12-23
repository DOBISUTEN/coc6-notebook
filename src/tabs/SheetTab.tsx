import { useRef } from 'react'
import { Card, Field, GhostButton, PrimaryButton, SectionTitle, TextArea, TextInput } from '../components/ui'
import { useNotebook } from '../context/NotebookContext'
import { STAT_KEYS, derivedOf, generateStats, patchStat, rollStatValue } from '../lib/coc'
import type { StatKey } from '../types'

export function SheetTab() {
  const {
    investigator,
    state,
    updateInvestigator,
    createInvestigator,
    duplicateActive,
    deleteActive,
    restoreSample,
    exportJson,
    importJson,
    showToast,
  } = useNotebook()
  const d = derivedOf(investigator)
  const fileRef = useRef<HTMLInputElement>(null)

  const applyGenerated = () => {
    const stats = generateStats()
    updateInvestigator((inv) => ({
      ...inv,
      stats,
      hp: Math.ceil((stats.CON + stats.SIZ) / 2),
      mp: stats.POW,
      san: stats.POW * 5,
      sessionStartSan: stats.POW * 5,
      sessionSanLost: 0,
      lastSanLoss: 0,
    }))
    showToast('能力値を振り直しました')
  }

  const reroll = (stat: StatKey) => {
    const value = rollStatValue(stat)
    updateInvestigator((inv) => patchStat(inv, stat, value))
  }

  const download = () => {
    const blob = new Blob([exportJson()], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `探索者の手帳-${investigator.name}.json`
    a.click()
    URL.revokeObjectURL(url)
    showToast('JSONを書き出しました')
  }

  const onImportFile = async (file: File) => {
    try {
      const text = await file.text()
      importJson(text)
      showToast('読み込みました')
    } catch {
      showToast('JSONを読み込めませんでした')
    }
  }

  return (
    <div className="space-y-3 px-4 py-3">
      <Card>
        <SectionTitle title="探索者スロット" />
        <div className="grid grid-cols-2 gap-2">
          <PrimaryButton onClick={createInvestigator}>新規作成</PrimaryButton>
          <GhostButton onClick={duplicateActive}>複製</GhostButton>
          <GhostButton
            onClick={() => {
              if (state.investigators.length <= 1) {
                showToast('最後の探索者は削除できません')
                return
              }
              deleteActive()
            }}
          >
            削除
          </GhostButton>
          <GhostButton onClick={restoreSample}>サンプルを戻す</GhostButton>
        </div>
        <div className="mt-2 grid grid-cols-2 gap-2">
          <GhostButton onClick={download}>JSON書き出し</GhostButton>
          <GhostButton onClick={() => fileRef.current?.click()}>JSON読み込み</GhostButton>
        </div>
        <input
          ref={fileRef}
          type="file"
          accept="application/json"
          className="hidden"
          onChange={(event) => {
            const file = event.target.files?.[0]
            if (file) void onImportFile(file)
            event.target.value = ''
          }}
        />
      </Card>

      <Card>
        <SectionTitle
          title="能力値"
          action={
            <PrimaryButton className="px-3 text-xs" onClick={applyGenerated}>
              ダイスで自動作成
            </PrimaryButton>
          }
        />
        <div className="grid grid-cols-2 gap-2">
          {STAT_KEYS.map((stat) => (
            <div key={stat} className="rounded-xl bg-paper p-3">
              <div className="mb-1 flex items-center justify-between">
                <span className="text-sm font-black">{stat}</span>
                <GhostButton className="px-2 text-xs" onClick={() => reroll(stat)}>
                  振り直し
                </GhostButton>
              </div>
              <TextInput
                type="number"
                inputMode="numeric"
                value={investigator.stats[stat]}
                onChange={(event) =>
                  updateInvestigator((inv) => patchStat(inv, stat, Number(event.target.value) || 1))
                }
              />
            </div>
          ))}
        </div>
      </Card>

      <Card>
        <SectionTitle title="派生能力値" />
        <dl className="grid grid-cols-2 gap-2 text-sm">
          {[
            ['最大HP', d.maxHp],
            ['最大MP', d.maxMp],
            ['初期SAN', d.initialSan],
            ['最大SAN', d.maxSan],
            ['アイデア', d.idea],
            ['幸運', d.luck],
            ['知識', d.knowledge],
            ['ダメージボーナス', d.db],
            ['職業技能P', d.occupationPoints],
            ['興味技能P', d.interestPoints],
          ].map(([label, value]) => (
            <div key={String(label)} className="rounded-xl bg-paper px-3 py-2">
              <dt className="text-xs text-muted">{label}</dt>
              <dd className="font-black">{value}</dd>
            </div>
          ))}
        </dl>
        <div className="mt-3 grid grid-cols-3 gap-2">
          <GhostButton
            onClick={() =>
              updateInvestigator((inv) => ({
                ...inv,
                hp: d.maxHp,
                mp: d.maxMp,
                san: Math.min(d.initialSan, d.maxSan),
              }))
            }
          >
            HP/MP/SANを全快
          </GhostButton>
          <GhostButton
            className="col-span-2"
            onClick={() =>
              updateInvestigator((inv) => ({
                ...inv,
                sessionStartSan: inv.san,
                sessionSanLost: 0,
                lastSanLoss: 0,
              }))
            }
          >
            現在SANをセッション開始値にする
          </GhostButton>
        </div>
      </Card>

      <Card>
        <SectionTitle title="プロフィール" />
        <div className="space-y-3">
          <Field label="名前">
            <TextInput
              value={investigator.name}
              onChange={(e) => updateInvestigator((inv) => ({ ...inv, name: e.target.value }))}
            />
          </Field>
          <Field label="職業">
            <TextInput
              value={investigator.occupation}
              onChange={(e) => updateInvestigator((inv) => ({ ...inv, occupation: e.target.value }))}
            />
          </Field>
          <div className="grid grid-cols-2 gap-2">
            <Field label="年齢">
              <TextInput
                value={investigator.age}
                onChange={(e) => updateInvestigator((inv) => ({ ...inv, age: e.target.value }))}
              />
            </Field>
            <Field label="性別">
              <TextInput
                value={investigator.sex}
                onChange={(e) => updateInvestigator((inv) => ({ ...inv, sex: e.target.value }))}
              />
            </Field>
          </div>
          <Field label="背景メモ">
            <TextArea
              rows={5}
              value={investigator.background}
              onChange={(e) => updateInvestigator((inv) => ({ ...inv, background: e.target.value }))}
            />
          </Field>
        </div>
      </Card>
    </div>
  )
}
