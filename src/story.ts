import { deal, handNet, type Game } from './poker.ts'
import type { BotLevel, BotStyle } from './strategy.ts'

export const route = [
  ['garage', 'Helsinki · Bay 3', '赫尔辛基 · 三号车间'],
  ['perkele', 'Kuopio · Smoke sauna', '库奥皮奥 · 烟熏桑拿'],
  ['bompton', 'Compton · Sunday lowriders', '康普顿 · 周日车会'],
  ['velvet', 'Naples · Teatro dei Denti', '那不勒斯 · 牙齿剧院'],
  ['dongbei', 'Harbin · Night train', '哈尔滨 · 夜班车'],
  ['macau', 'Macau · Midnight ferry', '澳门 · 午夜渡轮'],
  ['casino', 'Monte Carlo · Service entrance', '蒙特卡洛 · 员工通道'],
  ['yacht', 'Mediterranean · The Second Place', '地中海 · 亚军号'],
] as const
export const stages = route.length * 3
export type Choice = 0 | 1
export type Journey = {
  stage: number
  game?: Game
  attempts: number
  page?: number
  memory?: import('./prologue.ts').Moment
  seen?: Record<number, boolean>
  keptTape?: boolean
  choices?: Record<number, Choice>
  proofs?: Record<number, boolean>
}
export function lockChoice(j: Journey, choice: Choice) {
  if (j.stage >= stages || j.game || j.choices?.[j.stage] != null) return false
  j.choices = { ...j.choices, [j.stage]: choice }
  j.page = 2
  return true
}
export function contract(stage: number, choice?: Choice) {
  const base = event(stage)
  if (choice == null) return base
  // Time or pressure. Both affect the whole table, never the deck or deal.
  const fast = (stage % 2 === 0) === (choice === 1)
  return {
    ...base,
    interval: base.interval + (fast ? -2 : 2),
    style: (fast ? 'Conservative' : 'Bluffy') as BotStyle,
  }
}
export const tasks = ['show', 'steal', 'river', 'quiet'] as const
export function task(stage: number, choice: Choice) {
  return tasks[(stage + choice * 2) % tasks.length]
}
export function earnProof(j: Journey) {
  const g = j.game,
    choice = j.choices?.[j.stage]
  if (!g?.result || choice == null || j.proofs?.[j.stage] || g.players[0].fold || handNet(g, 0) <= 0)
    return false
  let ok = false
  switch (task(j.stage, choice)) {
    case 'show':
      ok = g.show
      break
    case 'steal':
      ok = !g.show && g.history.some((a) => a.i === 0 && (a.action === 'Raise' || a.action === 'Bet'))
      break
    case 'river':
      ok = g.board.length === 5
      break
    case 'quiet':
      ok = !g.history.some((a) => a.i === 0 && (a.action === 'Raise' || a.action === 'Bet'))
      break
  }
  if (ok) j.proofs = { ...j.proofs, [j.stage]: true }
  return ok
}
export function event(stage: number) {
  const stop = Math.floor(stage / 3),
    round = stage % 3
  const level: BotLevel = stage < 5 ? 'Drunk' : stage < 15 ? 'Casual' : 'Regular'
  const style: BotStyle = (['Balanced', 'Bluffy', 'Conservative'] as const)[(round + stop) % 3]
  const count = [5, 8, 23].includes(stage)
    ? 2
    : Math.min(10, 3 + Math.floor(stop / 2) + [0, 2, 4][round])
  const stack = stage === 23 ? 300 : [100, 60, 160][round]
  const interval = stage === 23 ? 12 : [8, 5, 10][round]
  return { stop, round, level, style, count, stack, interval, scene: route[stop] }
}
export function tournament(stage: number, prev?: Game, choice?: Choice) {
  const { level, style, count, stack, interval } = contract(stage, choice)
  const small = Math.min(stack, 2 ** Math.floor((prev?.hand ?? 0) / interval))
  // Keep the seat identity for portraits, but close the gaps left by knockouts.
  // deal advances clockwise from the old button even if its owner just busted.
  if (prev) {
    const players = prev.players.filter((p) => p.stack > 0)
    const button = prev.players.slice(0, prev.button + 1).filter((p) => p.stack > 0).length - 1
    prev = { ...prev, players, button }
  }
  const names = prev?.players.map((p) => p.name) ?? Array.from({ length: count }, (_, i) => String(i))
  const g = deal(names, prev, stack, { small, big: small * 2 })
  g.botLevel = level
  g.botStyle = style
  return g
}
export function advanceTour(j: Journey): Journey {
  const g = j.game
  if (!g?.result) return j
  earnProof(j)
  const { game, page, ...progress } = j
  if (!g.players[0].stack) return { ...progress, attempts: j.attempts + 1 }
  if (g.over)
    return {
      ...progress,
      stage: j.stage + 1,
      attempts: 0,
      ...((j.stage + 1) % 3 === 0 ? { page: -1 } : {}),
    }
  return { ...j, game: tournament(j.stage, g, j.choices?.[j.stage]) }
}
