import type { Investigator, StatKey } from '../types'
import { createDefaultSkills, initialSan, maxHp, maxMp, maxSan } from './coc'
import { uid } from './id'

const DEFAULT_STATS: Record<StatKey, number> = {
  STR: 10,
  CON: 10,
  POW: 10,
  DEX: 10,
  APP: 10,
  SIZ: 10,
  INT: 10,
  EDU: 10,
}

export function createBlankInvestigator(partial?: Partial<Investigator>): Investigator {
  const stats = { ...DEFAULT_STATS, ...partial?.stats }
  const skills = partial?.skills ?? createDefaultSkills(stats)
  const hpMax = maxHp(stats)
  const mpMax = maxMp(stats)
  const sanStart = initialSan(stats)
  const sanCap = maxSan(0)

  return {
    id: partial?.id ?? uid('inv'),
    name: partial?.name ?? '新しい探索者',
    occupation: partial?.occupation ?? '未設定',
    age: partial?.age ?? '',
    sex: partial?.sex ?? '',
    background: partial?.background ?? '',
    stats,
    hp: partial?.hp ?? hpMax,
    mp: partial?.mp ?? mpMax,
    san: partial?.san ?? Math.min(sanStart, sanCap),
    sessionStartSan: partial?.sessionStartSan ?? Math.min(sanStart, sanCap),
    sessionSanLost: partial?.sessionSanLost ?? 0,
    lastSanLoss: partial?.lastSanLoss ?? 0,
    skills,
    pinnedSkillIds: partial?.pinnedSkillIds ?? ['spot', 'listen', 'library', 'dodge'],
    inventory: partial?.inventory ?? [],
    npcs: partial?.npcs ?? [],
    clues: partial?.clues ?? [],
    scratchpad: partial?.scratchpad ?? '',
    rolls: partial?.rolls ?? [],
  }
}

export function duplicateInvestigator(source: Investigator): Investigator {
  return {
    ...structuredClone(source),
    id: uid('inv'),
    name: `${source.name}の控え`,
    rolls: [],
  }
}
