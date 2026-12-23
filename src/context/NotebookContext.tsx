import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import { createSampleInvestigator } from '../data/sample'
import {
  clamp,
  derivedOf,
  refreshDerivedSkills,
} from '../lib/coc'
import { createBlankInvestigator, duplicateInvestigator } from '../lib/factory'
import { uid } from '../lib/id'
import {
  ensureInvestigatorShape,
  exportNotebook,
  loadNotebook,
  parseImportedNotebook,
  saveNotebook,
} from '../lib/storage'
import type {
  Investigator,
  NotebookState,
  RollEntry,
  RollKind,
  TabId,
} from '../types'

type ToastState = { message: string; id: number } | null

type NotebookContextValue = {
  state: NotebookState
  investigator: Investigator
  tab: TabId
  setTab: (tab: TabId) => void
  toast: ToastState
  showToast: (message: string) => void
  updateInvestigator: (updater: (inv: Investigator) => Investigator) => void
  setHouseRule: (value: boolean) => void
  switchInvestigator: (id: string) => void
  createInvestigator: () => void
  duplicateActive: () => void
  deleteActive: () => void
  restoreSample: () => void
  addRoll: (kind: RollKind, label: string, log: string) => RollEntry
  exportJson: () => string
  importJson: (text: string) => void
}

const NotebookContext = createContext<NotebookContextValue | null>(null)

function syncDerived(inv: Investigator): Investigator {
  const skills = refreshDerivedSkills(inv.skills, inv.stats)
  const next = { ...inv, skills }
  const d = derivedOf(next)
  return {
    ...next,
    hp: clamp(next.hp, 0, d.maxHp),
    mp: clamp(next.mp, 0, d.maxMp),
    san: clamp(next.san, 0, d.maxSan),
  }
}

export function NotebookProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<NotebookState>(() => {
    const loaded = loadNotebook()
    return {
      ...loaded,
      investigators: loaded.investigators.map((inv) => syncDerived(ensureInvestigatorShape(inv))),
    }
  })
  const [tab, setTab] = useState<TabId>('play')
  const [toast, setToast] = useState<ToastState>(null)

  useEffect(() => {
    saveNotebook(state)
  }, [state])

  const investigator = useMemo(() => {
    return (
      state.investigators.find((inv) => inv.id === state.activeId) ?? state.investigators[0]
    )
  }, [state])

  const showToast = useCallback((message: string) => {
    const id = Date.now()
    setToast({ message, id })
    window.setTimeout(() => {
      setToast((current) => (current?.id === id ? null : current))
    }, 1800)
  }, [])

  const updateInvestigator = useCallback((updater: (inv: Investigator) => Investigator) => {
    setState((current) => ({
      ...current,
      investigators: current.investigators.map((inv) =>
        inv.id === current.activeId ? syncDerived(updater(inv)) : inv,
      ),
    }))
  }, [])

  const setHouseRule = useCallback((value: boolean) => {
    setState((current) => ({ ...current, houseRuleCritFumble: value }))
  }, [])

  const switchInvestigator = useCallback((id: string) => {
    setState((current) => ({ ...current, activeId: id }))
  }, [])

  const createInvestigator = useCallback(() => {
    const created = createBlankInvestigator()
    setState((current) => ({
      ...current,
      activeId: created.id,
      investigators: [...current.investigators, created],
    }))
    setTab('sheet')
  }, [])

  const duplicateActive = useCallback(() => {
    setState((current) => {
      const source = current.investigators.find((inv) => inv.id === current.activeId)
      if (!source) return current
      const copy = duplicateInvestigator(source)
      return {
        ...current,
        activeId: copy.id,
        investigators: [...current.investigators, copy],
      }
    })
  }, [])

  const deleteActive = useCallback(() => {
    setState((current) => {
      if (current.investigators.length <= 1) return current
      const remaining = current.investigators.filter((inv) => inv.id !== current.activeId)
      return {
        ...current,
        investigators: remaining,
        activeId: remaining[0].id,
      }
    })
  }, [])

  const restoreSample = useCallback(() => {
    const sample = createSampleInvestigator()
    setState((current) => {
      const exists = current.investigators.some((inv) => inv.id === sample.id)
      return {
        ...current,
        activeId: sample.id,
        investigators: exists
          ? current.investigators.map((inv) => (inv.id === sample.id ? sample : inv))
          : [sample, ...current.investigators],
      }
    })
  }, [])

  const addRoll = useCallback(
    (kind: RollKind, label: string, log: string) => {
      const entry: RollEntry = { id: uid('roll'), at: Date.now(), kind, label, log }
      updateInvestigator((inv) => ({
        ...inv,
        rolls: [entry, ...inv.rolls].slice(0, 80),
      }))
      return entry
    },
    [updateInvestigator],
  )

  const exportJson = useCallback(() => exportNotebook(state), [state])

  const importJson = useCallback((text: string) => {
    const parsed = parseImportedNotebook(text)
    if ('investigators' in parsed) {
      setState({
        ...parsed,
        investigators: parsed.investigators.map((inv) => syncDerived(ensureInvestigatorShape(inv))),
      })
      return
    }
    const incoming = syncDerived(ensureInvestigatorShape({ ...parsed, id: parsed.id || uid('inv') }))
    setState((current) => {
      const exists = current.investigators.some((inv) => inv.id === incoming.id)
      return {
        ...current,
        activeId: incoming.id,
        investigators: exists
          ? current.investigators.map((inv) => (inv.id === incoming.id ? incoming : inv))
          : [...current.investigators, incoming],
      }
    })
  }, [])

  const value = useMemo(
    () => ({
      state,
      investigator,
      tab,
      setTab,
      toast,
      showToast,
      updateInvestigator,
      setHouseRule,
      switchInvestigator,
      createInvestigator,
      duplicateActive,
      deleteActive,
      restoreSample,
      addRoll,
      exportJson,
      importJson,
    }),
    [
      state,
      investigator,
      tab,
      toast,
      showToast,
      updateInvestigator,
      setHouseRule,
      switchInvestigator,
      createInvestigator,
      duplicateActive,
      deleteActive,
      restoreSample,
      addRoll,
      exportJson,
      importJson,
    ],
  )

  return <NotebookContext.Provider value={value}>{children}</NotebookContext.Provider>
}

export function useNotebook() {
  const ctx = useContext(NotebookContext)
  if (!ctx) throw new Error('NotebookProvider が見つかりません')
  return ctx
}
