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
  assert.equal(scene.length, 3)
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
    else if (g.over) {
      assert.equal(next.stage, stage + 1)
      assert.equal(next.attempts, 0)
      assert.equal(next.page, (stage + 1) % 3 === 0 ? -1 : undefined)
    } else assert.equal(next.game.hand, g.hand + 1)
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
import { script } from './src/screenplay.ts'
import { comic, notebook } from './src/comic.ts'
import { lockChoice, contract, earnProof, type Journey } from './src/story.ts'
assert.equal(script.length, stages)
assert.doesNotMatch(comic({ stage: 0, attempts: 0 }).html, /resetStory/)
assert.match(comic({ stage: stages, attempts: 0 }).html, /resetStory/)
for (let stage = 0; stage < stages; stage++) {
  assert.notEqual(contract(stage, 0).interval, contract(stage, 1).interval)
  for (const c of [0, 1] as const) {
    const j: Journey = { stage, attempts: 0 }
    assert.match(comic(j).html, /turnPage/)
    j.page = 1
    assert.match(comic(j).html, /path1/)
    assert(lockChoice(j, c))
    assert(!lockChoice(j, (1 - c) as 0 | 1))
    assert.match(comic(j).html, /enterTour/)
    assert.match(comic(j).html, /resetStory/)
    assert(notebook(j).includes(script[stage].options[c][0]))
    j.game = tournament(stage, undefined, c)
    assert.equal(j.game.botStyle, contract(stage, c).style)
  }
}
const proofGame = tournament(1)
proofGame.players.forEach((p, i) => {
  p.total = i === 0 ? 60 : 5
  p.fold = i !== 0
})
proofGame.result = [15, 0, 0, 0, 0]
proofGame.history.push({ action: 'Raise', i: 0, street: 0, amount: 60 })
const j: Journey = { stage: 1, attempts: 0, game: proofGame, choices: { 1: 0 } }
assert(earnProof(j))
assert(!earnProof(j))
import { nextMoment, prologue, type Moment } from './src/prologue.ts'
import { dueScene, midHand, interludes } from './src/interludes.ts'
assert.equal(interludes.length, stages)
for (let stage = 0; stage < stages; stage++) {
  const game = tournament(stage)
  const j: Journey = { game, stage, attempts: 0 }
  const before = JSON.stringify(game)
  assert(!dueScene(j))
  assert(!midHand(j).html.includes('undefined'))
  assert.equal(JSON.stringify(game), before)
  game.hand = 4
  game.history.push({ action: 'Call', amount: 1, i: 0, street: 0 })
  assert(dueScene(j))
  j.seen = { [stage]: true }
  assert(!dueScene(j))
  if (stage % 3 === 0) assert.match(comic({ ...j, page: -1 }).html, /turnPage/)
}
for (const option of [0, 1]) {
  let m: Moment | 'end' = 'rain'
  for (let i = 0; i < 20 && m !== 'end'; i++) {
    assert.match(prologue(m).html, /memoryNext/)
    m = nextMoment(m, m === 'river' ? option : 0)
  }
  assert.equal(m, 'end')
}
assert.equal(nextMoment('family', 1), 'tin')
