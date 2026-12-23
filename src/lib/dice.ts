export function rollDie(sides: number): number {
  const safeSides = Math.max(1, Math.floor(sides))
  return 1 + Math.floor(Math.random() * safeSides)
}

export function rollDice(count: number, sides: number): { rolls: number[]; total: number } {
  const n = Math.max(1, Math.floor(count))
  const rolls = Array.from({ length: n }, () => rollDie(sides))
  return { rolls, total: rolls.reduce((sum, value) => sum + value, 0) }
}

export type ParsedFormula = {
  count: number
  sides: number
  modifier: number
  checkTarget?: number
  raw: string
}

const FORMULA_RE =
  /^\s*(\d*)\s*[dD]\s*(\d+)\s*([+-]\s*\d+)?\s*(?:<=?\s*(\d+))?\s*$/

export function parseFormula(input: string): ParsedFormula | null {
  const raw = input.trim()
  if (!raw) return null

  if (/^\d+$/.test(raw)) {
    return { count: 0, sides: 0, modifier: Number(raw), raw }
  }

  const match = raw.match(FORMULA_RE)
  if (!match) return null

  const count = match[1] === '' ? 1 : Number(match[1])
  const sides = Number(match[2])
  const modifier = match[3] ? Number(match[3].replace(/\s+/g, '')) : 0
  const checkTarget = match[4] ? Number(match[4]) : undefined

  if (!Number.isFinite(count) || !Number.isFinite(sides) || count < 1 || sides < 1) {
    return null
  }
  if (count > 100 || sides > 1000) return null

  return { count, sides, modifier, checkTarget, raw }
}

export type FormulaRoll = {
  formula: string
  rolls: number[]
  total: number
  checkTarget?: number
  success?: boolean
}

export function rollFormula(input: string): FormulaRoll | null {
  const parsed = parseFormula(input)
  if (!parsed) return null

  if (parsed.count === 0) {
    return {
      formula: parsed.raw,
      rolls: [],
      total: parsed.modifier,
      checkTarget: parsed.checkTarget,
    }
  }

  const { rolls, total } = rollDice(parsed.count, parsed.sides)
  const result = total + parsed.modifier
  const success =
    parsed.checkTarget === undefined ? undefined : result <= parsed.checkTarget

  return {
    formula: parsed.raw,
    rolls,
    total: result,
    checkTarget: parsed.checkTarget,
    success,
  }
}

export function formatFormulaRoll(result: FormulaRoll): string {
  const dicePart =
    result.rolls.length > 0
      ? `${result.formula} → ${result.total}${result.rolls.length > 1 ? ` [${result.rolls.join('+')}]` : ''}`
      : `${result.formula} → ${result.total}`

  if (result.checkTarget === undefined) {
    return `【ダイス】${dicePart}`
  }

  return `【判定】${dicePart} (目標値: ${result.checkTarget}) → ${result.success ? '成功！' : '失敗…'}`
}
