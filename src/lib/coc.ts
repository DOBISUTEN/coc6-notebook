import { STANDARD_SKILLS } from '../data/skills'
import type {
  CheckJudgment,
  CheckResult,
  Investigator,
  SkillDef,
  SkillState,
  StatKey,
} from '../types'
import { rollDie, rollDice } from './dice'

export const STAT_KEYS: StatKey[] = ['STR', 'CON', 'POW', 'DEX', 'APP', 'SIZ', 'INT', 'EDU']

export const STAT_LABELS: Record<StatKey, string> = {
  STR: 'STR',
  CON: 'CON',
  POW: 'POW',
  DEX: 'DEX',
  APP: 'APP',
  SIZ: 'SIZ',
  INT: 'INT',
  EDU: 'EDU',
}

export function maxHp(stats: Record<StatKey, number>): number {
  return Math.ceil((stats.CON + stats.SIZ) / 2)
}

export function maxMp(stats: Record<StatKey, number>): number {
  return stats.POW
}

export function initialSan(stats: Record<StatKey, number>): number {
  return stats.POW * 5
}

export function idea(stats: Record<StatKey, number>): number {
  return stats.INT * 5
}

export function luck(stats: Record<StatKey, number>): number {
  return stats.POW * 5
}

export function knowledge(stats: Record<StatKey, number>): number {
  return stats.EDU * 5
}

export function occupationPoints(stats: Record<StatKey, number>): number {
  return stats.EDU * 20
}

export function interestPoints(stats: Record<StatKey, number>): number {
  return stats.INT * 10
}

export function maxSan(mythos: number): number {
  return Math.max(0, 99 - mythos)
}

export function damageBonus(str: number, siz: number): string {
  const total = str + siz
  if (total <= 12) return '-1d6'
  if (total <= 16) return '-1d4'
  if (total <= 24) return '0'
  if (total <= 32) return '+1d4'
  if (total <= 40) return '+1d6'
  const extra = Math.floor((total - 41) / 16) + 2
  return `+${extra}d6`
}

export function resolveInitial(def: SkillDef, stats: Record<StatKey, number>): number {
  if (def.initial === 'dex2') return stats.DEX * 2
  if (def.initial === 'edu5') return stats.EDU * 5
  return def.initial
}

export function createDefaultSkills(stats: Record<StatKey, number>): SkillState[] {
  return STANDARD_SKILLS.map((def) => ({
    id: def.id,
    name: def.name,
    category: def.category,
    initial: resolveInitial(def, stats),
    occupation: 0,
    interest: 0,
    growth: 0,
  }))
}

export function skillTotal(skill: SkillState): number {
  return Math.max(0, skill.initial + skill.occupation + skill.interest + skill.growth)
}

export function spentOccupation(skills: SkillState[]): number {
  return skills.reduce((sum, skill) => sum + skill.occupation, 0)
}

export function spentInterest(skills: SkillState[]): number {
  return skills.reduce((sum, skill) => sum + skill.interest, 0)
}

export function mythosValue(skills: SkillState[]): number {
  return skillTotal(skills.find((skill) => skill.id === 'cthulhu') ?? {
    id: 'cthulhu',
    name: 'クトゥルフ神話',
    category: '知識',
    initial: 0,
    occupation: 0,
    interest: 0,
    growth: 0,
  })
}

export function refreshDerivedSkills(
  skills: SkillState[],
  stats: Record<StatKey, number>,
): SkillState[] {
  const defaults = createDefaultSkills(stats)
  const byId = new Map(skills.map((skill) => [skill.id, skill]))

  const merged = defaults.map((fresh) => {
    const existing = byId.get(fresh.id)
    if (!existing) return fresh
    return {
      ...existing,
      name: fresh.name,
      category: fresh.category,
      initial: fresh.initial,
    }
  })

  const extras = skills.filter((skill) => !defaults.some((fresh) => fresh.id === skill.id))
  return [...merged, ...extras]
}

export function judgeD100(
  roll: number,
  target: number,
  houseRule: boolean,
  allowSpecial = true,
): CheckResult {
  let judgment: CheckJudgment

  if (houseRule) {
    if (roll >= 96) judgment = 'ファンブル'
    else if (roll <= 5) judgment = 'クリティカル'
    else if (allowSpecial && roll <= Math.floor(target / 5)) judgment = 'スペシャル'
    else if (roll <= target) judgment = '成功'
    else judgment = '失敗'
  } else if (roll === 1) {
    judgment = 'クリティカル'
  } else if (roll === 100) {
    judgment = 'ファンブル'
  } else if (allowSpecial && roll <= Math.floor(target / 5)) {
    judgment = 'スペシャル'
  } else if (roll <= target) {
    judgment = '成功'
  } else {
    judgment = '失敗'
  }

  const success = judgment === 'クリティカル' || judgment === 'スペシャル' || judgment === '成功'
  return { roll, target, judgment, success }
}

export function formatCheckLog(label: string, result: CheckResult): string {
  const mark =
    result.judgment === '失敗' || result.judgment === 'ファンブル' ? '…' : '！'
  return `【${label}】1d100 → ${result.roll} (目標値: ${result.target}) → ${result.judgment}${mark}`
}

export function rollStatValue(stat: StatKey): number {
  if (stat === 'SIZ' || stat === 'INT') return rollDice(2, 6).total + 6
  if (stat === 'EDU') return rollDice(3, 6).total + 3
  return rollDice(3, 6).total
}

export function generateStats(): Record<StatKey, number> {
  return {
    STR: rollStatValue('STR'),
    CON: rollStatValue('CON'),
    POW: rollStatValue('POW'),
    DEX: rollStatValue('DEX'),
    APP: rollStatValue('APP'),
    SIZ: rollStatValue('SIZ'),
    INT: rollStatValue('INT'),
    EDU: rollStatValue('EDU'),
  }
}

export function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value))
}

export function derivedOf(inv: Investigator) {
  const mythos = mythosValue(inv.skills)
  return {
    maxHp: maxHp(inv.stats),
    maxMp: maxMp(inv.stats),
    initialSan: initialSan(inv.stats),
    maxSan: maxSan(mythos),
    idea: idea(inv.stats),
    luck: luck(inv.stats),
    knowledge: knowledge(inv.stats),
    db: damageBonus(inv.stats.STR, inv.stats.SIZ),
    occupationPoints: occupationPoints(inv.stats),
    interestPoints: interestPoints(inv.stats),
    occupationLeft: occupationPoints(inv.stats) - spentOccupation(inv.skills),
    interestLeft: interestPoints(inv.stats) - spentInterest(inv.skills),
    mythos,
  }
}

export function statusSummary(inv: Investigator): string {
  const d = derivedOf(inv)
  return [
    `【${inv.name}】${inv.occupation}`,
    `HP ${inv.hp}/${d.maxHp}　MP ${inv.mp}/${d.maxMp}　SAN ${inv.san}/${d.maxSan}`,
    `DB ${d.db}　アイデア ${d.idea}　幸運 ${d.luck}　知識 ${d.knowledge}`,
  ].join('\n')
}

export function rollPercentile(): number {
  return rollDie(100)
}

export function indefiniteThreshold(sessionStartSan: number): number {
  return Math.ceil(sessionStartSan * 0.2)
}

export function patchSkill(
  skills: SkillState[],
  id: string,
  patch: Partial<SkillState>,
): SkillState[] {
  return skills.map((skill) => (skill.id === id ? { ...skill, ...patch } : skill))
}

export function patchStat(inv: Investigator, key: StatKey, value: number): Investigator {
  return {
    ...inv,
    stats: { ...inv.stats, [key]: clamp(Math.round(value), 1, 30) },
  }
}
