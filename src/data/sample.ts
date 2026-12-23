import type { Investigator, SkillState } from '../types'
import { createBlankInvestigator } from '../lib/factory'
import { createDefaultSkills } from '../lib/coc'

const SAMPLE_STATS = {
  STR: 10,
  CON: 13,
  POW: 14,
  DEX: 14,
  APP: 13,
  SIZ: 11,
  INT: 16,
  EDU: 17,
}

function withPoints(
  skills: SkillState[],
  patches: Record<string, Partial<Pick<SkillState, 'occupation' | 'interest' | 'growth'>>>,
): SkillState[] {
  return skills.map((skill) => ({ ...skill, ...patches[skill.id] }))
}

export function createSampleInvestigator(): Investigator {
  const skills = withPoints(createDefaultSkills(SAMPLE_STATS), {
    spot: { occupation: 40 },
    listen: { occupation: 35 },
    library: { occupation: 25 },
    psychology: { occupation: 40 },
    track: { occupation: 30 },
    law: { occupation: 25 },
    photo: { occupation: 20 },
    drive: { occupation: 20 },
    handgun: { occupation: 20 },
    'fast-talk': { occupation: 25 },
    locksmith: { occupation: 19 },
    hide: { occupation: 20 },
    dodge: { interest: 12 },
    history: { interest: 20 },
    occult: { interest: 25 },
    credit: { interest: 15 },
    swim: { interest: 10 },
    'first-aid': { interest: 10 },
  })

  return createBlankInvestigator({
    id: 'sample-kirishima-reina',
    name: '霧島 玲奈',
    occupation: '私立探偵',
    age: '27',
    sex: '女性',
    background:
      '横浜の小さな事務所で失踪事件を追っている。依頼人から預かった古い日記と、使い込んだ懐中電灯をいつも鞄に入れている。夜の倉庫街は苦手だが、真相のためなら足を踏み入れる。',
    stats: SAMPLE_STATS,
    hp: 12,
    mp: 14,
    san: 70,
    sessionStartSan: 70,
    sessionSanLost: 0,
    lastSanLoss: 0,
    skills,
    pinnedSkillIds: ['spot', 'listen', 'library', 'psychology', 'dodge', 'handgun'],
    inventory: [
      { id: 'item-notebook', name: '手帳と万年筆', quantity: 1, note: '聞き込みの記録用' },
      { id: 'item-light', name: '懐中電灯', quantity: 1, note: '電池は予備あり' },
      { id: 'item-diary', name: '古い日記', quantity: 1, note: '依頼人から預かった品。最後のページが破れている' },
      { id: 'item-kit', name: '救急キット', quantity: 1, note: '包帯と消毒液' },
      { id: 'item-revolver', name: '.38口径リボルバー', quantity: 1, note: '護身用。弾は6発' },
    ],
    npcs: [
      { id: 'npc-takanashi', name: '高梨 誠', note: '今回の依頼人。妹が三日前から行方不明。' },
      { id: 'npc-saeki', name: '佐伯', note: '事務所の助手。図書館調査が得意。' },
    ],
    clues: [
      {
        id: 'clue-diary',
        title: '日記の破れたページ',
        detail: '最後の記述に「倉庫の地下で青い光を見た」とある。',
        done: false,
      },
      {
        id: 'clue-witness',
        title: '倉庫街の目撃談',
        detail: '夜警が、潮の匂いのする人影を見たと話している。',
        done: false,
      },
    ],
    scratchpad: '次の調査先：港の第3倉庫。日没後は人通りが少ない。',
    rolls: [],
  })
}
