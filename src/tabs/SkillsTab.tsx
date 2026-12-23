import { useMemo, useState } from 'react'
import { Card, GhostButton, PrimaryButton, SectionTitle, TextInput } from '../components/ui'
import { useNotebook } from '../context/NotebookContext'
import { copyText } from '../lib/clipboard'
import { derivedOf, formatCheckLog, judgeD100, patchSkill, rollPercentile, skillTotal } from '../lib/coc'
import { uid } from '../lib/id'
import { SKILL_CATEGORIES } from '../data/skills'
import type { SkillCategory, SkillState } from '../types'

export function SkillsTab() {
  const { investigator, state, updateInvestigator, setHouseRule, addRoll, showToast } = useNotebook()
  const d = derivedOf(investigator)
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState<'すべて' | SkillCategory>('すべて')
  const [editingId, setEditingId] = useState<string | null>(null)
  const [customName, setCustomName] = useState('')
  const [customInitial, setCustomInitial] = useState('5')
  const [lastLog, setLastLog] = useState('')

  const filtered = useMemo(() => {
    const q = query.trim()
    return investigator.skills.filter((skill) => {
      const matchQuery = !q || skill.name.includes(q)
      const matchCat = category === 'すべて' || skill.category === category
      return matchQuery && matchCat
    })
  }, [category, investigator.skills, query])

  const pinned = filtered.filter((skill) => investigator.pinnedSkillIds.includes(skill.id))
  const rest = filtered.filter((skill) => !investigator.pinnedSkillIds.includes(skill.id))

  const rollSkill = async (skill: SkillState) => {
    const target = skillTotal(skill)
    const result = judgeD100(rollPercentile(), target, state.houseRuleCritFumble)
    const log = formatCheckLog(skill.name, result)
    addRoll('skill', skill.name, log)
    setLastLog(log)
    const ok = await copyText(log)
    showToast(ok ? 'コピーしました！' : log)
  }

  const togglePin = (id: string) => {
    updateInvestigator((inv) => ({
      ...inv,
      pinnedSkillIds: inv.pinnedSkillIds.includes(id)
        ? inv.pinnedSkillIds.filter((item) => item !== id)
        : [id, ...inv.pinnedSkillIds],
    }))
  }

  const addCustom = () => {
    const name = customName.trim()
    if (!name) {
      showToast('技能名を入力してください')
      return
    }
    const initial = Math.max(0, Number(customInitial) || 0)
    updateInvestigator((inv) => ({
      ...inv,
      skills: [
        ...inv.skills,
        {
          id: uid('skill'),
          name,
          category: 'カスタム',
          initial,
          occupation: 0,
          interest: 0,
          growth: 0,
          custom: true,
        },
      ],
    }))
    setCustomName('')
    setCustomInitial('5')
  }

  const renderSkill = (skill: SkillState) => {
    const total = skillTotal(skill)
    const editing = editingId === skill.id
    const pinnedNow = investigator.pinnedSkillIds.includes(skill.id)
    return (
      <li key={skill.id} className="rounded-xl border border-line bg-paper p-3">
        <div className="flex items-center gap-2">
          <button
            type="button"
            className="tap text-lg"
            onClick={() => togglePin(skill.id)}
            aria-label={pinnedNow ? 'ピンを外す' : 'ピン留め'}
          >
            {pinnedNow ? '★' : '☆'}
          </button>
          <button type="button" className="min-w-0 flex-1 text-left" onClick={() => rollSkill(skill)}>
            <div className="flex items-baseline justify-between gap-2">
              <span className="truncate font-bold">{skill.name}</span>
              <span className="text-lg font-black text-indigo">{total}%</span>
            </div>
            <div className="mt-1 grid grid-cols-4 gap-1 text-[10px] text-muted">
              <span>初期 {skill.initial}</span>
              <span>職業 {skill.occupation}</span>
              <span>興味 {skill.interest}</span>
              <span>成長 {skill.growth}</span>
            </div>
          </button>
          <GhostButton className="px-2 text-xs" onClick={() => setEditingId(editing ? null : skill.id)}>
            編集
          </GhostButton>
        </div>
        {editing && (
          <div className="mt-3 grid grid-cols-3 gap-2">
            {(['occupation', 'interest', 'growth'] as const).map((field) => (
              <label key={field} className="text-xs font-semibold text-muted">
                {field === 'occupation' ? '職業P' : field === 'interest' ? '興味P' : '成長P'}
                <TextInput
                  type="number"
                  inputMode="numeric"
                  value={skill[field]}
                  onChange={(event) =>
                    updateInvestigator((inv) => ({
                      ...inv,
                      skills: patchSkill(inv.skills, skill.id, {
                        [field]: Math.max(0, Number(event.target.value) || 0),
                      }),
                    }))
                  }
                />
              </label>
            ))}
            {skill.custom && (
              <GhostButton
                className="col-span-3 text-danger"
                onClick={() =>
                  updateInvestigator((inv) => ({
                    ...inv,
                    skills: inv.skills.filter((item) => item.id !== skill.id),
                    pinnedSkillIds: inv.pinnedSkillIds.filter((id) => id !== skill.id),
                  }))
                }
              >
                このカスタム技能を削除
              </GhostButton>
            )}
          </div>
        )}
      </li>
    )
  }

  return (
    <div className="space-y-3 px-4 py-3">
      <Card>
        <SectionTitle title="技能ポイント" />
        <div className="grid grid-cols-2 gap-2 text-sm">
          <div className="rounded-xl bg-indigo-soft p-3">
            <p className="text-xs text-muted">職業技能P</p>
            <p className="font-black">
              残り {d.occupationLeft} / {d.occupationPoints}
            </p>
          </div>
          <div className="rounded-xl bg-sage-soft p-3">
            <p className="text-xs text-muted">興味技能P</p>
            <p className="font-black">
              残り {d.interestLeft} / {d.interestPoints}
            </p>
          </div>
        </div>
        <label className="mt-3 flex items-center justify-between gap-3 rounded-xl bg-paper px-3 py-2 text-sm">
          <span>1-5 / 96-100 のハウスルール</span>
          <input
            type="checkbox"
            checked={state.houseRuleCritFumble}
            onChange={(event) => setHouseRule(event.target.checked)}
          />
        </label>
      </Card>

      <Card>
        <TextInput value={query} onChange={(e) => setQuery(e.target.value)} placeholder="技能名で検索" />
        <div className="no-scrollbar mt-2 flex gap-2 overflow-x-auto">
          {(['すべて', ...SKILL_CATEGORIES] as const).map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => setCategory(item)}
              className={`tap shrink-0 rounded-full px-3 text-xs font-bold ${
                category === item ? 'bg-indigo text-white' : 'bg-paper text-muted'
              }`}
            >
              {item}
            </button>
          ))}
        </div>
        {lastLog && <p className="mt-3 rounded-xl bg-amber-soft px-3 py-2 text-sm">{lastLog}</p>}
      </Card>

      {pinned.length > 0 && (
        <Card>
          <SectionTitle title="ピン留め" />
          <ul className="space-y-2">{pinned.map(renderSkill)}</ul>
        </Card>
      )}

      {SKILL_CATEGORIES.map((cat) => {
        const items = rest.filter((skill) => skill.category === cat)
        if (items.length === 0) return null
        return (
          <Card key={cat}>
            <SectionTitle title={cat} />
            <ul className="space-y-2">{items.map(renderSkill)}</ul>
          </Card>
        )
      })}

      <Card>
        <SectionTitle title="カスタム技能を追加" />
        <div className="flex gap-2">
          <TextInput value={customName} onChange={(e) => setCustomName(e.target.value)} placeholder="技能名" />
          <TextInput
            className="w-20"
            type="number"
            value={customInitial}
            onChange={(e) => setCustomInitial(e.target.value)}
          />
        </div>
        <PrimaryButton className="mt-2 w-full" onClick={addCustom}>
          追加する
        </PrimaryButton>
      </Card>
    </div>
  )
}
