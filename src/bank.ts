import { defaultBuyIn, defaultBlinds, validBlinds } from './blinds.ts'
import { deal, type Game } from './poker.ts'

export interface Bank {
  buyIn: number
  cents: number
  rebuys: number[]
  bots: boolean[]
  retired: Account[]
  ending: boolean
}
interface Account {
  name: string
  stack: number
  rebuys: number
  bot: boolean
}
export function startSession(
  names: string[],
  bots: boolean[],
  buyIn = defaultBuyIn,
  cents = 0,
  blinds = defaultBlinds,
) {
  if (
    !Number.isSafeInteger(buyIn) ||
    !validBlinds(blinds) ||
    buyIn < blinds.big ||
    buyIn > 1000000 ||
    !Number.isSafeInteger(cents) ||
    cents < 0 ||
    cents > 100000000
  )
    return
  const g = deal(names, null, buyIn, blinds)
  g.bank = { buyIn, cents, rebuys: names.map(() => 0), bots: [...bots], retired: [], ending: false }
  return g
}
export function ended(g: Game) {
  return !!(g?.bank?.ending && g.result)
}
export function rebuy(g: Game, i: number, hand: number) {
  const b = g?.bank
  if (!b || b.ending || !g.result || g.hand !== hand || g.players[i]?.stack !== 0) return false
  g.players[i].stack = b.buyIn
  b.rebuys[i]++
  g.rev++
  return true
}
export function endSession(g: Game, hand: number) {
  if (!g?.bank || g.bank.ending || g.hand !== hand) return false
  g.bank.ending = true
  // A live hand's revision must stay valid for the actor sizing a bet.
  if (g.result) g.rev++
  return true
}
export function canContinue(g: Game) {
  return (
    !!g?.result && !ended(g) && g.players.filter((p, i) => p.stack > 0 || g.bank?.bots[i]).length >= 2
  )
}
export function nextSessionHand(g: Game, names: string[], rev: number) {
  if (!canContinue(g) || g.rev !== rev) return
  // Only bots added in the lobby have permission to borrow automatically.
  g.bank.bots.forEach((bot, i) => {
    if (bot) rebuy(g, i, g.hand)
  })
  return deal(names, g)
}
function account(g: Game, i: number): Account {
  const p = g.players[i]
  return { name: p.name, stack: p.stack, rebuys: g.bank.rebuys[i], bot: g.bank.bots[i] }
}
export function replaceSeat(g: Game, i: number, name: string) {
  const b = g.bank
  b.retired.push(account(g, i))
  b.rebuys[i] = 0
  b.bots[i] = false
  Object.assign(g.players[i], { name, stack: b.buyIn, hole: [], fold: true, last: '' })
  g.rev++
}
export function balances(g: Game) {
  const b = g.bank
  const rows = [...g.players.map((_, i) => account(g, i)), ...b.retired]
  const result = rows.map((row, i) => {
    const paid = (1 + row.rebuys) * b.buyIn
    const net = row.stack - paid
    const exact = (net * b.cents) / b.buyIn
    return { ...row, paid, net, cents: Math.floor(exact), fraction: exact - Math.floor(exact), i }
  })
  // Distribute fractional cents by largest remainder so credits equal debits.
  if (g.result && b.cents) {
    const missing = -result.reduce((sum, r) => sum + r.cents, 0)
    for (const row of [...result].sort((a, b) => b.fraction - a.fraction).slice(0, missing)) row.cents++
  }
  return result
}
