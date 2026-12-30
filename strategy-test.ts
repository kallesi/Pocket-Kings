import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { loadEquity, equity, encode, styles, levels, evaluateLive } from './src/strategy.ts'
import { score, bot, deal, chooseMove, ranks } from './src/poker.ts'
const engine = await loadEquity(new Uint8Array(await readFile('public/equity.wasm')).buffer)
const deck = [...ranks].flatMap((r) => [0, 1, 2, 3].map((s) => r + s))
let seed = 1234567
const rand = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
const results: [number, number][] = []
function compare(cards: string[]) {
  cards.forEach((c, i) => engine.setCard(i, encode(c)))
  results.push([score(cards), engine.evaluate(0)])
}
for (const hand of [
  'A0 20 30 40 50 K0 T0',
  'A0 A1 A2 A3 K1 K2 K3',
  'A0 A1 A2 K1 K2 K3 20',
  'Q0 Q1 K0 K1 A0 A1 20',
  'A0 K0 Q0 J0 T0 90 80',
])
  compare(hand.split(' '))
for (let i = 0; i < 3500; i++) {
  for (let j = 0; j < 7; j++) {
    const k = j + Math.floor(rand() * (52 - j))
    ;[deck[j], deck[k]] = [deck[k], deck[j]]
  }
  compare(deck.slice(0, 7))
  const partial = deck.slice(0, 2 + (i % 6))
  assert.equal(evaluateLive(partial).type, Math.floor(score(partial) / 15 ** 5))
}
results.sort(([a], [b]) => a - b)
results
  .slice(1)
  .forEach(([score, value], i) =>
    assert.equal(Math.sign(value - results[i][1]), Math.sign(score - results[i][0])),
  )
const aa = equity(['A0', 'A1'], [], 1, 123, 20000)
assert(aa > 0.83 && aa < 0.87)
assert.equal(equity(['21', '31'], ['A0', 'K0', 'Q0', 'J0', 'T0'], 3, 124), 0.25)
const bluffCounts = styles.map((style) => {
  let bets = 0
  for (let i = 0; i < 200; i++) {
    const [move] = chooseMove(
      {
        hole: ['20', '73'],
        board: ['A0', 'K1', 'Q2', '90', '31'],
        high: 0,
        pool: 40,
        call: 0,
        big: 2,
        min: 2,
        max: 200,
        raise: true,
        style,
        seed: 123,
        late: true,
      },
      i / 200,
    )
    if (move === 'raise') bets++
  }
  return bets
})
assert(bluffCounts[0] < bluffCounts[1] && bluffCounts[1] < bluffCounts[2])
for (const style of styles)
  for (const level of levels) {
    const g = deal(['A', 'B', 'C', 'D'])
    g.botStyle = style
    const deny = () => assert.fail('Accessed a hidden card')
    Object.defineProperty(g, 'deck', { get: deny })
    g.players.forEach((p, i) => {
      if (i !== g.turn) Object.defineProperty(p, 'hole', { get: deny })
    })
    assert(bot(g))
    for (let i = 0; i < 50; i++) {
      const hand = deal(Array.from({ length: 2 + (i % 9) }, (_, j) => String(j)))
      hand.botLevel = level
      hand.botStyle = style
      while (!hand.result) assert(bot(hand))
      assert.equal(
        hand.players.reduce((sum, p) => sum + p.stack, 0),
        hand.players.length * 200,
      )
    }
  }
console.log(
  'WASM rankings, equity, bot privacy and chip conservation passed. Bluff counts per 200 checks:',
  bluffCounts,
)
const calls = levels.map((level) => {
  let count = 0
  for (let i = 0; i < 300; i++) {
    const [action] = chooseMove(
      {
        level,
        hole: ['20', '73'],
        board: ['A0', 'K1', 'Q2', '90', '31'],
        high: 30,
        pool: 60,
        call: 30,
        min: 60,
        max: 200,
        raise: true,
        seed: 123,
      },
      i / 300,
    )
    if (action === 'call') count++
  }
  return count
})
assert(calls[0] > calls[1] && calls[1] > calls[2])
console.log('Weak river calls by difficulty', calls)
