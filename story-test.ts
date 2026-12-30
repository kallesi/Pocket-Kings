import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { loadEquity } from './src/strategy.ts'
import { bot, handNet } from './src/poker.ts'
import { advanceTour, tournament, event, stages } from './src/story.ts'
await loadEquity(new Uint8Array(await readFile('public/equity.wasm')).buffer)
assert.equal(event(0).scene[0], 'garage')
assert.equal(event(stages - 1).scene[0], 'yacht')
let total = 0
for (let stage = 0; stage < stages; stage++) {
  const { level, style, count, stack, scene } = event(stage)
  assert.equal(scene.length, 15)
  let g = tournament(stage)
  while (true) {
    assert.equal(g.botLevel, level)
    assert.equal(g.botStyle, style)
    while (!g.result) assert(bot(g, true))
    assert.equal(
      g.players.reduce((n, p) => n + p.stack, 0),
      stack * count,
    )
    assert(g.hand < 1000)
    const next = advanceTour(JSON.parse(JSON.stringify({ stage, game: g, attempts: 0 })))
    if (!g.players[0].stack) assert.deepEqual(next, { stage, attempts: 1 })
    else if (g.over) assert.deepEqual(next, { stage: stage + 1, attempts: 0 })
    else assert.equal(next.game.hand, g.hand + 1)
    if (g.over) break
    const prev = g
    g = tournament(stage, g)
    const survivors = prev.players.filter((p) => p.stack > 0)
    assert.deepEqual(
      g.players.map((p) => p.name),
      survivors.map((p) => p.name),
    )
    const afterButton = prev.players.slice(prev.button + 1).find((p) => p.stack > 0) ?? survivors[0]
    assert.equal(g.players[g.button].name, afterButton.name)
    g.players.forEach((p, i) =>
      assert.equal(g.result ? p.stack - handNet(g, i) : p.stack + p.total, survivors[i].stack),
    )
  }
  total += g.hand
  // Exercise the win path even if the designated test seat busted.
  const winner = g.players.findIndex((p) => p.stack > 0)
  ;[g.players[winner], g.players[0]] = [g.players[0], g.players[winner]]
  assert.equal(advanceTour({ stage, game: g, attempts: 2 }).stage, stage + 1)
}
console.log('Complete freezeouts:', stages, 'hands:', total)
