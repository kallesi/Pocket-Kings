import assert from 'node:assert/strict'
import {
  balances,
  canContinue,
  ended,
  endSession,
  nextSessionHand,
  rebuy,
  replaceSeat,
  startSession,
} from './src/bank.ts'
import { act } from './src/poker.ts'
const names = ['Ada', 'Bo']
const people = [false, false]
assert(!startSession(names, people, 0))
assert(!startSession(names, people, 20, -1))
assert(!startSession(names, people, 100.5))
let g = startSession(names, people, 20, 500)
assert(!rebuy(g, g.bb, g.hand))
for (let n = 0; n < 100; n++) {
  // Heads up, keep posting and folding the small blind to exercise repeat rebuys.
  while (!g.result) assert(act(g, 'fold'))
  const broke = g.players.findIndex((p) => !p.stack)
  if (broke >= 0) {
    assert(!canContinue(g))
    assert(!nextSessionHand(g, names, g.rev))
    assert(!rebuy(g, broke, g.hand - 1))
    const before = balances(g)[broke]
    assert(rebuy(g, broke, g.hand))
    assert(!rebuy(g, broke, g.hand))
    assert.equal(balances(g)[broke].net, before.net)
  }
  assert.equal(
    balances(g).reduce((s, r) => s + r.net, 0),
    0,
  )
  assert.equal(
    balances(g).reduce((s, r) => s + r.cents, 0),
    0,
  )
  assert(!nextSessionHand(g, names, g.rev - 1))
  g = nextSessionHand(g, names, g.rev)
}
assert(endSession(g, g.hand))
assert(!ended(g))
while (!g.result) assert(act(g, 'fold'))
assert(ended(g))
assert(!nextSessionHand(g, names, g.rev))
const table = startSession(['A', 'B', 'C'], [false, false, true], 300, 100)
table.result = [900, 0, 0]
table.players.forEach((p, i) => {
  p.stack = [900, 0, 0][i]
})
for (let n = 0; n < 50; n++) {
  assert(rebuy(table, 1, table.hand))
  table.players[0].stack += 300
  table.players[1].stack = 0
  table.hand++
}
assert.equal(balances(table)[1].net, -15300)
assert.equal(balances(table)[1].cents, -5100)
assert.equal(table.bank.rebuys[1], 50)
const next = nextSessionHand(table, ['A', 'B', 'C'], table.rev)
assert.deepEqual(next.bank.rebuys, [0, 50, 1])
assert.equal(next.players[1].hole.length, 0)
assert.equal(next.players[2].hole.length, 2)
const split = startSession(['A', 'B', 'C'], [false, false, true], 300, 100)
split.result = [301, 301, 298]
split.players.forEach((p, i) => {
  p.stack = split.result[i]
})
assert.equal(
  balances(split).reduce((s, r) => s + r.cents, 0),
  0,
)
replaceSeat(split, 2, 'D')
assert.equal(balances(split)[3].net, -2)
assert.equal(balances(split)[2].net, 0)
assert(endSession(split, split.hand))
assert(!rebuy(split, 2, split.hand))
console.log('Passed bank limits, repeated rebuys, chip conservation, cash rounding and settlement')
