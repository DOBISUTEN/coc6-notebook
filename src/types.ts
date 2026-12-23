export type StatKey = 'STR' | 'CON' | 'POW' | 'DEX' | 'APP' | 'SIZ' | 'INT' | 'EDU'

export type SkillCategory = '探索' | '行動' | '交渉' | '知識' | '戦闘' | 'カスタム'

export type SkillInitial = number | 'dex2' | 'edu5'

export type SkillDef = {
  id: string
  name: string
  category: Exclude<SkillCategory, 'カスタム'>
  initial: SkillInitial
}

export type SkillState = {
  id: string
  name: string
  category: SkillCategory
  initial: number
  occupation: number
  interest: number
  growth: number
  custom?: boolean
}

export type InventoryItem = {
  id: string
  name: string
  quantity: number
  note: string
}

export type NpcNote = {
  id: string
  name: string
  note: string
}

export type ClueNote = {
  id: string
  title: string
  detail: string
  done: boolean
}

export type RollKind = 'skill' | 'san' | 'stat' | 'dice' | 'formula' | 'other'

export type RollEntry = {
  id: string
  at: number
  kind: RollKind
  label: string
  log: string
}

export type Investigator = {
  id: string
  name: string
  occupation: string
  age: string
  sex: string
  background: string
  stats: Record<StatKey, number>
  hp: number
  mp: number
  san: number
  sessionStartSan: number
  sessionSanLost: number
  lastSanLoss: number
  skills: SkillState[]
  pinnedSkillIds: string[]
  inventory: InventoryItem[]
  npcs: NpcNote[]
  clues: ClueNote[]
  scratchpad: string
  rolls: RollEntry[]
}

export type TabId = 'play' | 'skills' | 'sheet' | 'notes'

export type NotebookState = {
  version: 1
  activeId: string
  investigators: Investigator[]
  houseRuleCritFumble: boolean
}

export type CheckJudgment = 'クリティカル' | 'スペシャル' | '成功' | '失敗' | 'ファンブル'

export type CheckResult = {
  roll: number
  target: number
  judgment: CheckJudgment
  success: boolean
}
