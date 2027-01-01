import assert from 'node:assert/strict'
import { examples, demo } from './src/guide.ts'
import {
  bestFive,
  decidingKicker,
  betPresets,
  finishBotHand,
  deal,
  act,
  bot,
  settle,
  handNet,
  showdown,
  score,
  category,
  options,
  callCost,
  chooseMove,
} from './src/poker.ts'
const cards = (s: string) => s.split(' ')
assert.equal(category(cards('A0 K0 Q0 J0 T0 90 91')), 9)
assert.equal(category(cards('A0 A1 A2 K0 K1 K2 30')), 6)
assert(score(cards('A0 21 32 43 50')) < score(cards('60 21 32 43 50')))
// The board is preferred for a tie, even if a hole card has the same value.
const boardStraight = cards('90 81 72 63 50')
assert.deepEqual(bestFive(boardStraight, cards('91 22')), boardStraight)
for (const seven of [
  'A0 21 32 43 50 J2 Q3',
  'J2 J1 J0 T0 T1 T2 30',
  '20 40 60 80 A0 K0 Q0',
  'K0 K1 83 92 70 K2 91',
]) {
  const full = cards(seven)
  const five = bestFive(full.slice(0, 5), full.slice(5))
  assert.equal(five.length, 5)
  assert.equal(score(five), score(full))
}
const short = deal(['A', 'B', 'C'], null, 5)
assert.deepEqual(betPresets(short), [
  { label: 'Min', amount: 4 },
  { label: 'All in', amount: 5 },
])
const shove = deal(['A', 'B', 'C'], null, 3)
assert.deepEqual(betPresets(shove), [{ label: 'All in', amount: 3 }])
const prices = deal(['A', 'B', 'C'])
assert.deepEqual(
  betPresets(prices).map((p) => p.amount),
  [4, 5, 7, 200],
)
assert.equal(callCost(prices, prices.sb), 1)
assert.equal(callCost(prices, prices.bb), 0)
assert.equal(callCost(prices, prices.turn), 2)
assert(act(prices, 'raise', 12))
assert.equal(callCost(prices, prices.sb), 11)
assert.equal(callCost(prices, prices.bb), 10)
prices.players[prices.turn].stack = 5
assert.equal(options(prices).call, 5)
assert(act(prices, 'call'))
assert.equal(prices.history.at(-1).amount, 5)
const g = deal(['A', 'B', 'C'])
g.button = 2
g.board = cards('20 31 72 83 J2')
g.players.forEach((p, i) => {
  p.hole = cards(['A0 A1', 'K0 K1', 'Q0 Q1'][i])
  p.stack = 0
  p.total = [60, 100, 100][i]
})
settle(g)
assert.deepEqual(g.result, [180, 80, 0])
assert.deepEqual(
  g.players.map((_, i) => handNet(g, i)),
  [120, -20, -100],
)
assert.deepEqual(
  showdown(g).leaders.map((x) => x.i),
  [0],
)
g.board = cards('A0 K0 Q0 J0 T0')
settle(g)
assert.deepEqual(g.result, [60, 100, 100])
assert.equal(showdown(g).leaders.length, 3)
g.players[1].total += 40
settle(g)
assert.deepEqual(
  g.players.map((_, i) => handNet(g, i)),
  [0, 0, 0],
)
for (let n = 2; n <= 10; n++) {
  let prev = null
  for (let k = 0; k < 500; k++) {
    const game = deal(
      Array.from({ length: n }, (_, i) => String(i)),
      prev,
    )
    let steps = 0
    while (!game.result) {
      assert(++steps < 200)
      const o = options(game)
      assert(o.call >= 0)
      if (o.raise && Math.random() < 0.08) act(game, 'raise', o.max)
      else bot(game)
    }
    assert.equal(new Set([...game.deck, ...game.board, ...game.players.flatMap((p) => p.hole)]).size, 52)
    assert.equal(
      game.players.reduce((sum, p) => sum + p.stack, 0),
      n * 200,
    )
    prev = game.over ? null : game
  }
}
console.log('Passed hand rankings, side pots, ties and 4500 hands at 2–10 seats')
const round = deal(['A', 'B', 'C'])
assert(act(round, 'raise', 60))
assert(act(round, 'call'))
assert(act(round, 'call'))
assert.equal(round.board.length, 3)
assert.deepEqual(
  round.history.map((a) => [a.action, a.amount]),
  [
    ['SB', 1],
    ['BB', 2],
    ['Raise', 60],
    ['Call', 59],
    ['Call', 58],
  ],
)
assert(act(round, 'call'))
assert.equal(round.history.at(-1).action, 'Check')
for (const n of [2, 3, 4]) {
  const names = ['A', 'B', 'C', 'D'].slice(0, n)
  let hand = deal(names)
  const start = hand.button
  for (let i = 0; i < n; i++) {
    const roles = [hand.button, hand.sb, hand.bb]
    assert.deepEqual(roles, [
      (start + i) % n,
      (start + i + (n === 2 ? 0 : 1)) % n,
      (start + i + (n === 2 ? 1 : 2)) % n,
    ])
    assert.equal(hand.players[hand.sb].bet, 1)
    assert.equal(hand.players[hand.bb].bet, 2)
    while (!hand.result) act(hand, 'call')
    assert.deepEqual([hand.button, hand.sb, hand.bb], roles)
    hand = deal(names, hand)
  }
}
const previous = deal(['A', 'B', 'C', 'D'])
previous.button = 3
previous.players[1].stack = 0
const shortTable = deal(['A', 'B', 'C', 'D'], previous)
assert.deepEqual([shortTable.button, shortTable.sb, shortTable.bb], [0, 2, 3])
console.log('Blind rotation passed')
// The board is committed before anyone acts, including on the opening deal.
const opening = deal(['A', 'B', 'C', 'D'])
assert.equal(opening.board.length, 0)
const runout = opening.deck.slice(0, 5)
while (!opening.result) assert(act(opening, 'call'))
assert.deepEqual(opening.board, runout)

// Stop before settlement so the evaluator never needs the protected cards.
const restricted = deal(['A', 'B', 'C', 'D'])
const deny = () => assert.fail('Bot accessed hidden cards')
Object.defineProperty(restricted, 'deck', { get: deny })
restricted.players.forEach((p, i) => {
  if (i !== restricted.turn) Object.defineProperty(p, 'hole', { get: deny })
})
assert(bot(restricted))
const decision = {
  hole: cards('20 73'),
  board: cards('A0 A1 K2 K3 90'),
  high: 0,
  pool: 120,
  call: 0,
  big: 20,
  min: 20,
  max: 2400,
  raise: true,
}
assert.deepEqual(chooseMove(decision, 0.1), ['call'])
assert.deepEqual(chooseMove({ ...decision, high: 80, call: 80, min: 160 }, 0.5), ['fold'])
assert.deepEqual(chooseMove({ ...decision, hole: cards('A2 A3') }, 0.1), ['raise', 40])
console.log('Opening deal, fixed runout, bot visibility and shared board passed')
for (let n = 0; n < 100; n++) {
  const g = deal(['A', 'B', 'C', 'D'])
  const first = g.turn,
    board = g.deck.slice(0, 5)
  assert(act(g, 'fold'))
  const second = g.turn
  finishBotHand(g, (i) => i !== first && i !== second)
  assert(!g.result)
  assert.equal(g.turn, second)
  assert(act(g, 'fold'))
  finishBotHand(g, (i) => i !== first && i !== second)
  assert(g.result)
  assert.equal(g.result[first] + g.result[second], 0)
  assert.deepEqual(g.board, board.slice(0, g.board.length))
  assert.equal(
    g.players.reduce((sum, p) => sum + p.stack, 0),
    800,
  )
  assert(g.history.length > 4)
}
console.log('Passed bot fast-forward and remaining human turn checks')

{
  const blinds = { small: 15, big: 40 }
  const names = ['A', 'B', 'C']
  const g = deal(names, null, 2500, blinds)
  assert.deepEqual(
    g.history.map((h) => h.amount),
    [15, 40],
  )
  assert.equal(options(g).min, 80)
  assert(!act(g, 'raise', 79))
  assert(act(g, 'raise', 100))
  assert.equal(options(g).min, 160)
  while (!g.board.length) assert(act(g, 'call'))
  assert.equal(options(g).min, 40)
  assert(!act(g, 'raise', 39))
  assert(act(g, 'raise', 40))
  while (!g.result) assert(act(g, 'call'))
  const next = deal(names, g)
  assert.deepEqual(next.blinds, blinds)
  assert.equal(next.players[next.sb].bet, 15)
  assert.equal(next.players[next.bb].bet, 40)
  assert.equal(deal(names).high, 2)
  assert.deepEqual(
    chooseMove(
      { ...decision, board: [], high: 40, call: 40, min: 80, pool: 55, big: 40, hole: cards('A2 A3') },
      0.1,
    ),
    ['raise', 80],
  )
  console.log('Passed custom blind payments, street minimums, bot sizing and rotation')
}

const queens = cards('51 Q3 Q1 43 Q2')
assert.deepEqual(decidingKicker(queens, cards('J2 72'), cards('21 83')), ['J', '8'])
assert.equal(decidingKicker(queens, cards('J2 J1'), cards('21 83')), undefined)
assert.equal(decidingKicker(cards('A0 K1 Q2 50 31'), cards('A1 22'), cards('K2 21')), undefined)
assert.deepEqual(decidingKicker(cards('20 21 22 23 31'), cards('T1 92'), cards('83 72')), ['10', '8'])
console.log('Bet presets, best five and kicker comparisons passed')

examples.forEach(([codes], i) => {
  const five = cards(codes)
  assert.equal(new Set(five).size, 5)
  assert.equal(category(five), 9 - i)
})
assert.equal(examples.length, 10)
assert.equal(new Set([...demo.you, ...demo.board, ...demo.rival]).size, 9)
assert.deepEqual(
  [0, 3, 4, 5].map((n) => category([...demo.you, ...demo.board.slice(0, n)])),
  [0, 1, 1, 4],
)
assert.equal(category([...demo.rival, ...demo.board]), 2)
assert.deepEqual(bestFive(demo.board, demo.you).sort(), cards('Q2 J1 T1 91 80').sort())
console.log('Guide examples and practice showdown passed')
