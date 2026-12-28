import assert from 'node:assert/strict'
import { PeerTable, type TableView } from './src/peer-table.ts'

// Deterministic in-memory transport. Preserve packet order and isolate snapshots.
const queue: (() => void)[] = []
function flush() {
  while (queue.length) queue.shift()()
}
function connect(host: PeerTable, guest: PeerTable) {
  type Slot = { receive?: (msg: object) => void }
  const a: Slot = {},
    b: Slot = {}
  const endpoint = (local: Slot, remote: Slot): import('./src/links.ts').Link => ({
    listen: (fn) => {
      local.receive = fn
    },
    send: (data) => {
      const packet = structuredClone(data)
      queue.push(() => remote.receive(packet))
    },
  })
  host.attach(endpoint(a, b), null, false)
  guest.attach(endpoint(b, a), null, true)
  flush()
}
for (const finish of [false, true]) {
  const players = ['老王', 'West', 'Ace'].map((name) => {
    const p = Object.assign(
      new PeerTable(
        name,
        (data) => {
          p.view = data
        },
        () => {},
      ),
      { view: null as TableView },
    )
    p.transport.code = async () => {}
    p.transport.exchange = () => new Promise(() => {})
    return p
  })
  const [a, b, c] = players
  try {
    a.start()
    connect(a, b)
    connect(a, c)
    // Establish the backup link directly (skip SDP on this in-memory transport).
    assert(!a.ready)
    type Endpoint = { recv?: (msg: object) => void }
    const left: Endpoint = {},
      right: Endpoint = {}
    b.attach({ listen: (fn) => (left.recv = fn), send: (m) => queue.push(() => right.recv(m)) }, c.id)
    c.attach({ listen: (fn) => (right.recv = fn), send: (m) => queue.push(() => left.recv(m)) }, b.id)
    flush()
    assert(a.ready)
    b.send('start')
    flush()
    assert(!a.game)
    a.send('start')
    flush()
    for (const p of players) {
      assert(!('deck' in p.view.state))
      assert.equal(p.view.state.players.flatMap((s) => s.hole).filter(Boolean).length, 2)
    }
    c.send('chat', { text: '老铁，稳住！' })
    flush()
    assert.equal(b.view.messages.at(-1).text, '老铁，稳住！')
    if (finish) {
      while (!a.game.result) {
        players[a.game.turn].send('play', { type: 'call', rev: a.game.rev })
        flush()
      }
    }
    const stacks = a.game.players.map((p) => p.stack + (finish ? 0 : p.total))
    b.lost(a.id)
    flush()
    c.lost(a.id)
    flush()
    assert(b.host)
    assert.equal(c.view.hostIndex, 1)
    assert.deepEqual(
      b.game.players.map((p) => p.stack + (finish ? 0 : p.total)),
      stacks,
    )
    if (finish) {
      b.send('next', { rev: b.game.rev })
      flush()
      assert.equal(c.game.hand, 2)
    }
    c.lost(b.id)
    flush()
    assert(c.host)
    assert.deepEqual(c.view.bots, [true, true, false])
    assert.equal(
      c.game.players.reduce((n, p) => n + p.stack + p.total, 0),
      7500,
    )
  } finally {
    for (const p of players) p.destroy()
    queue.length = 0
  }
}
console.log(
  'Passed peer permissions, private cards, chat, staggered elections, refunds and completed payouts',
)
