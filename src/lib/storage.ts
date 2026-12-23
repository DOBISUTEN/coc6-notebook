import type { Investigator, NotebookState } from '../types'
import { createSampleInvestigator } from '../data/sample'
import { createBlankInvestigator } from './factory'

const STORAGE_KEY = 'coc6-notebook-v1'

export function loadNotebook(): NotebookState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return createInitialState()
    const parsed = JSON.parse(raw) as NotebookState
    if (!parsed || parsed.version !== 1 || !Array.isArray(parsed.investigators)) {
      return createInitialState()
    }
    if (parsed.investigators.length === 0) return createInitialState()
    const activeId = parsed.investigators.some((inv) => inv.id === parsed.activeId)
      ? parsed.activeId
      : parsed.investigators[0].id
    return {
      version: 1,
      activeId,
      investigators: parsed.investigators,
      houseRuleCritFumble: parsed.houseRuleCritFumble !== false,
    }
  } catch {
    return createInitialState()
  }
}

export function saveNotebook(state: NotebookState): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
}

export function createInitialState(): NotebookState {
  const sample = createSampleInvestigator()
  return {
    version: 1,
    activeId: sample.id,
    investigators: [sample],
    houseRuleCritFumble: true,
  }
}

export function exportNotebook(state: NotebookState): string {
  return JSON.stringify(state, null, 2)
}

export function parseImportedNotebook(text: string): NotebookState | Investigator {
  const parsed = JSON.parse(text) as NotebookState | Investigator
  if (parsed && typeof parsed === 'object' && 'investigators' in parsed) {
    const notebook = parsed as NotebookState
    if (!Array.isArray(notebook.investigators) || notebook.investigators.length === 0) {
      throw new Error('探索者データが見つかりません')
    }
    return {
      version: 1,
      activeId: notebook.activeId || notebook.investigators[0].id,
      investigators: notebook.investigators,
      houseRuleCritFumble: notebook.houseRuleCritFumble !== false,
    }
  }

  const investigator = parsed as Investigator
  if (!investigator?.id || !investigator.stats || !Array.isArray(investigator.skills)) {
    throw new Error('読み込める探索者データではありません')
  }
  return investigator
}

export function ensureInvestigatorShape(inv: Investigator): Investigator {
  const blank = createBlankInvestigator()
  return {
    ...blank,
    ...inv,
    stats: { ...blank.stats, ...inv.stats },
    skills: Array.isArray(inv.skills) ? inv.skills : blank.skills,
    pinnedSkillIds: Array.isArray(inv.pinnedSkillIds) ? inv.pinnedSkillIds : [],
    inventory: Array.isArray(inv.inventory) ? inv.inventory : [],
    npcs: Array.isArray(inv.npcs) ? inv.npcs : [],
    clues: Array.isArray(inv.clues) ? inv.clues : [],
    rolls: Array.isArray(inv.rolls) ? inv.rolls : [],
    scratchpad: inv.scratchpad ?? '',
  }
}
