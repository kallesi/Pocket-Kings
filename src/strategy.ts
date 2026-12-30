export const styles = ['Conservative', 'Balanced', 'Bluffy'] as const
export type BotStyle = (typeof styles)[number]
export function botStyle(value: unknown): BotStyle {
  return styles.find((s) => s === value) ?? 'Balanced'
}

export const levels = ['Drunk', 'Casual', 'Regular'] as const
export type BotLevel = (typeof levels)[number]
export function botLevel(value: unknown): BotLevel {
  return levels.find((s) => s === value) ?? 'Casual'
}

// Difficulty affects judgement, while aggression controls betting frequency.
const skills = {
  Drunk: { samples: 32, error: 0.26, chase: 0.31, hesitation: 0.38 },
  Casual: { samples: 128, error: 0.11, chase: 0.09, hesitation: 0.14 },
  Regular: { samples: 512, error: 0, chase: 0, hesitation: 0 },
}

interface Engine {
  setCard(slot: number, card: number): void
  evaluate(pair: number): number
  evaluateCards(pair: number, count: number): number
  simulate(known: number, opponents: number, trials: number, seed: number): number
}
let engine: Engine | undefined
export async function loadEquity(bytes: ArrayBuffer) {
  const { instance } = await WebAssembly.instantiate(bytes)
  engine = instance.exports as unknown as Engine
  return engine
}

const rank = (card: string) => '23456789TJQKA'.indexOf(card[0])
export const encode = (card: string) => Number(card[1]) * 13 + rank(card)

export function evaluateLive(cards: string[]) {
  if (!engine || cards.length < 2 || cards.length > 7) return undefined
  for (let i = 0; i < cards.length; i++) engine.setCard(i, encode(cards[i]))
  const value = engine.evaluateCards(0, cards.length)
  const type = value >>> 26
  return { value, type: type === 8 && value & 4096 ? 9 : type }
}

export function equity(hole: string[], board: string[], opponents: number, seed: number, trials = 512) {
  if (!engine) return undefined
  hole.forEach((card, i) => engine.setCard(i, encode(card)))
  board.forEach((card, i) => engine.setCard(i + 2, encode(card)))
  return engine.simulate(2 + board.length, opponents, trials, seed || 1)
}

export interface Decision {
  hole: string[]
  board: string[]
  high: number
  pool: number
  call: number
  min: number
  max: number
  raise: boolean
  big?: number
  opponents?: number
  late?: boolean
  level?: BotLevel
  style?: BotStyle
  raises?: number
  trials?: number
  seed?: number
}
const profiles = {
  Conservative: { bluff: 0.007, value: 0.2, margin: 0.065 },
  Balanced: { bluff: 0.045, value: 0.29, margin: 0.015 },
  Bluffy: { bluff: 0.17, value: 0.35, margin: -0.025 },
}

export function decide(
  d: Decision,
  roll: number,
  fallback: () => number,
): ['call' | 'raise' | 'fold', number?] {
  const {
    hole,
    board,
    high,
    pool,
    call,
    min,
    max,
    raise,
    big = 2,
    opponents = 1,
    late = false,
    style = 'Balanced',
    raises = 0,
  } = d
  const profile = profiles[style]
  const skill = skills[botLevel(d.level)]
  const pre = !board.length
  const facing = high > (pre ? big : 0)
  const price = call / (pool + call || 1)
  const seed = d.seed ?? Math.floor(Math.random() * 4294967296)
  const trials = Math.min(d.trials ?? skill.samples, skill.samples)
  const share = equity(hole, board, opponents, seed, trials) ?? fallback()
  // Keep the judgement error independent of the action roll and the real deck.
  const error = ((seed >>> 0) / 2147483648 - 1) * skill.error
  const fair = 1 / (1 + opponents)
  // Opponents who put money in voluntarily are stronger than random hands.
  const risk = facing
    ? Math.min(0.25, 0.05 + price * 0.22 + raises * 0.028 + (call > max * 0.35 ? 0.055 : 0))
    : 0
  const edge = share + error - risk
  const strong = edge > fair + (1 - fair) * (pre ? 0.24 : 0.31)
  const premium = edge > 0.7 || share > 0.91
  const initiative = late ? 1.28 : 0.82
  const bluff = ((profile.bluff * initiative) / Math.max(1, opponents - 0.3)) * (facing ? 0.22 : 1)
  const value = profile.value * (premium ? 1.65 : 1) * (facing ? 0.48 : 1) * initiative
  // Avoid repeated raises, oversized bluffs and unprofitable short-stack shoves.
  if (
    raise &&
    raises < 2 &&
    roll < (strong ? value * (1 - skill.hesitation) : bluff) &&
    (strong || (!facing && max > pool && high <= big))
  ) {
    const fraction = roll < 0.12 ? 0.34 : late ? 0.65 : 0.5
    const target = Math.max(min, high + Math.round(((pool + call) * fraction) / big) * big)
    if (target < max || premium) return ['raise', Math.min(target, max)]
  }
  if (!call || share > 0.97) return ['call']
  // Realizing equity out of position is harder, especially before the flop.
  const floor = pre ? fair * (late ? 0.66 : 0.87) : 0
  const required = Math.max(floor, price) + profile.margin * (0.5 + fair) - (late ? 0.025 : 0)
  const mix = Math.min(1, Math.max(0, 0.5 + (edge - required) / (0.14 + fair * 0.24)))
  // Chase some bad draws, but get less tempted as a call approaches an all-in.
  const chase = skill.chase * (1 - 0.75 * Math.min(1, call / Math.max(1, max)))
  return [roll < mix + (1 - mix) * chase ? 'call' : 'fold']
}
