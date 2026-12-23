import { useState } from 'react'
import { Card, GhostButton, PrimaryButton, SectionTitle, TextArea, TextInput } from '../components/ui'
import { useNotebook } from '../context/NotebookContext'
import { uid } from '../lib/id'

export function NotesTab() {
  const { investigator, updateInvestigator } = useNotebook()
  const [itemName, setItemName] = useState('')
  const [npcName, setNpcName] = useState('')
  const [clueTitle, setClueTitle] = useState('')

  return (
    <div className="space-y-3 px-4 py-3">
      <Card>
        <SectionTitle title="所持品リスト" />
        <div className="mb-3 flex gap-2">
          <TextInput value={itemName} onChange={(e) => setItemName(e.target.value)} placeholder="品名" />
          <PrimaryButton
            className="shrink-0"
            onClick={() => {
              const name = itemName.trim()
              if (!name) return
              updateInvestigator((inv) => ({
                ...inv,
                inventory: [...inv.inventory, { id: uid('item'), name, quantity: 1, note: '' }],
              }))
              setItemName('')
            }}
          >
            追加
          </PrimaryButton>
        </div>
        <ul className="space-y-2">
          {investigator.inventory.map((item) => (
            <li key={item.id} className="rounded-xl bg-paper p-3">
              <TextInput
                value={item.name}
                onChange={(e) =>
                  updateInvestigator((inv) => ({
                    ...inv,
                    inventory: inv.inventory.map((row) =>
                      row.id === item.id ? { ...row, name: e.target.value } : row,
                    ),
                  }))
                }
              />
              <div className="mt-2 flex items-center gap-2">
                <span className="shrink-0 text-xs font-semibold text-muted">数量</span>
                <TextInput
                  className="w-24"
                  type="number"
                  inputMode="numeric"
                  value={item.quantity}
                  onChange={(e) =>
                    updateInvestigator((inv) => ({
                      ...inv,
                      inventory: inv.inventory.map((row) =>
                        row.id === item.id
                          ? { ...row, quantity: Math.max(0, Number(e.target.value) || 0) }
                          : row,
                      ),
                    }))
                  }
                />
              </div>
              <TextInput
                className="mt-2"
                value={item.note}
                placeholder="メモ"
                onChange={(e) =>
                  updateInvestigator((inv) => ({
                    ...inv,
                    inventory: inv.inventory.map((row) =>
                      row.id === item.id ? { ...row, note: e.target.value } : row,
                    ),
                  }))
                }
              />
              <GhostButton
                className="mt-2 w-full text-danger"
                onClick={() =>
                  updateInvestigator((inv) => ({
                    ...inv,
                    inventory: inv.inventory.filter((row) => row.id !== item.id),
                  }))
                }
              >
                削除
              </GhostButton>
            </li>
          ))}
        </ul>
      </Card>

      <Card>
        <SectionTitle title="NPCメモ" />
        <div className="mb-3 flex gap-2">
          <TextInput value={npcName} onChange={(e) => setNpcName(e.target.value)} placeholder="NPC名" />
          <PrimaryButton
            className="shrink-0"
            onClick={() => {
              const name = npcName.trim()
              if (!name) return
              updateInvestigator((inv) => ({
                ...inv,
                npcs: [...inv.npcs, { id: uid('npc'), name, note: '' }],
              }))
              setNpcName('')
            }}
          >
            追加
          </PrimaryButton>
        </div>
        <ul className="space-y-2">
          {investigator.npcs.map((npc) => (
            <li key={npc.id} className="rounded-xl bg-paper p-3">
              <TextInput
                value={npc.name}
                onChange={(e) =>
                  updateInvestigator((inv) => ({
                    ...inv,
                    npcs: inv.npcs.map((row) => (row.id === npc.id ? { ...row, name: e.target.value } : row)),
                  }))
                }
              />
              <TextArea
                className="mt-2"
                rows={2}
                value={npc.note}
                placeholder="短いメモ"
                onChange={(e) =>
                  updateInvestigator((inv) => ({
                    ...inv,
                    npcs: inv.npcs.map((row) => (row.id === npc.id ? { ...row, note: e.target.value } : row)),
                  }))
                }
              />
              <GhostButton
                className="mt-2 w-full text-danger"
                onClick={() =>
                  updateInvestigator((inv) => ({
                    ...inv,
                    npcs: inv.npcs.filter((row) => row.id !== npc.id),
                  }))
                }
              >
                削除
              </GhostButton>
            </li>
          ))}
        </ul>
      </Card>

      <Card>
        <SectionTitle title="手がかり・シナリオメモ" />
        <div className="mb-3 flex gap-2">
          <TextInput value={clueTitle} onChange={(e) => setClueTitle(e.target.value)} placeholder="手がかり名" />
          <PrimaryButton
            className="shrink-0"
            onClick={() => {
              const title = clueTitle.trim()
              if (!title) return
              updateInvestigator((inv) => ({
                ...inv,
                clues: [...inv.clues, { id: uid('clue'), title, detail: '', done: false }],
              }))
              setClueTitle('')
            }}
          >
            追加
          </PrimaryButton>
        </div>
        <ul className="space-y-2">
          {investigator.clues.map((clue) => (
            <li key={clue.id} className="rounded-xl bg-paper p-3">
              <label className="mb-2 flex items-center gap-2 text-sm font-semibold">
                <input
                  type="checkbox"
                  checked={clue.done}
                  onChange={(e) =>
                    updateInvestigator((inv) => ({
                      ...inv,
                      clues: inv.clues.map((row) =>
                        row.id === clue.id ? { ...row, done: e.target.checked } : row,
                      ),
                    }))
                  }
                />
                確認済み
              </label>
              <TextInput
                value={clue.title}
                onChange={(e) =>
                  updateInvestigator((inv) => ({
                    ...inv,
                    clues: inv.clues.map((row) =>
                      row.id === clue.id ? { ...row, title: e.target.value } : row,
                    ),
                  }))
                }
              />
              <TextArea
                className="mt-2"
                rows={2}
                value={clue.detail}
                onChange={(e) =>
                  updateInvestigator((inv) => ({
                    ...inv,
                    clues: inv.clues.map((row) =>
                      row.id === clue.id ? { ...row, detail: e.target.value } : row,
                    ),
                  }))
                }
              />
              <GhostButton
                className="mt-2 w-full text-danger"
                onClick={() =>
                  updateInvestigator((inv) => ({
                    ...inv,
                    clues: inv.clues.filter((row) => row.id !== clue.id),
                  }))
                }
              >
                削除
              </GhostButton>
            </li>
          ))}
        </ul>
        <div className="mt-3">
          <p className="mb-1 text-xs font-semibold text-muted">フリーメモ</p>
          <TextArea
            rows={5}
            value={investigator.scratchpad}
            onChange={(e) => updateInvestigator((inv) => ({ ...inv, scratchpad: e.target.value }))}
          />
        </div>
      </Card>
    </div>
  )
}
