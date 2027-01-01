import assert from 'node:assert/strict'
import { scannedRoom } from './src/scanner.ts'
import { inviteLinks, parseInvite } from './src/invites.ts'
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
    const stakes = { small: 15, big: 40 }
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
    assert.deepEqual(b.view.blinds, { small: 1, big: 2 })
    b.send('setBlinds', { blinds: stakes })
    flush()
    assert.equal(a.blinds.big, 2)
    a.send('setBlinds', { blinds: stakes })
    flush()
    assert.deepEqual(b.view.blinds, stakes)
    b.send('start', { blinds: { small: 1, big: 2 } })
    flush()
    assert(!a.game)
    a.send('start', { level: 'Drunk', style: 'Bluffy' })
    flush()
    b.send('setBotStyle', { level: 'Regular', style: 'Conservative' })
    flush()
    assert.equal(a.game.botStyle, 'Bluffy')
    assert.equal(a.game.botLevel, 'Drunk')
    a.send('setBotStyle', { level: 'Regular', style: 'Conservative' })
    flush()
    a.send('setBlinds', { blinds: { small: 2, big: 4 } })
    flush()
    for (const p of players) {
      assert.deepEqual(p.view.state.blinds, stakes)
      assert.deepEqual(
        p.view.state.history.map((h) => h.amount),
        [15, 40],
      )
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
    assert.equal(b.game.botStyle, 'Conservative')
    assert.equal(b.game.botLevel, 'Regular')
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
    assert.equal(c.game.botLevel, 'Regular')
    assert.deepEqual(c.game.blinds, stakes)
    assert.deepEqual(
      c.game.history.slice(0, 2).map((h) => h.amount),
      [15, 40],
    )
    c.lost(b.id)
    flush()
    assert(c.host)
    assert.deepEqual(c.view.bots, [true, true, false])
    assert.equal(
      c.game.players.reduce((n, p) => n + p.stack + p.total, 0),
      600,
    )
  } finally {
    for (const p of players) p.destroy()
    queue.length = 0
  }
}
console.log(
  'Passed peer permissions, private cards, chat, staggered elections, refunds and completed payouts',
)

{
  const make = (name: string) => {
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
    return p
  }
  const a = make('Ace'),
    b = make('Fox')
  try {
    a.start()
    connect(a, b)
    a.send('start', { buyIn: 200, cents: 1000 })
    flush()
    assert.equal(b.view.state.bank.buyIn, 200)
    b.send('endSession', { hand: 1 })
    flush()
    assert(!a.game.bank.ending)
    a.game.players[0].stack = 400
    a.game.players[1].stack = 0
    a.game.result = [400, 0]
    a.game.turn = -1
    a.publish()
    flush()
    b.send('rebuy', { hand: 1 })
    b.send('rebuy', { hand: 1 })
    flush()
    assert.deepEqual(b.view.state.bank.rebuys, [0, 1])
    b.lost(a.id)
    assert(b.host)
    assert.equal(b.game.botStyle, 'Balanced')
    assert.deepEqual(b.game.bank.rebuys, [0, 1])
    b.send('endSession', { hand: 1 })
    b.send('next', { rev: b.game.rev })
    assert.equal(b.game.hand, 1)
    assert(b.view.state.bank.ending)
  } finally {
    a.destroy()
    b.destroy()
    queue.length = 0
  }
  console.log('Passed peer bank permissions, duplicate taps, host migration and final lock')
}

{
  const peers = Array.from({ length: 9 }, (_, i) => {
    const peer = new PeerTable(
      'Seat ' + (i + 1),
      () => {},
      () => {},
    )
    peer.transport.code = async () => {}
    peer.transport.exchange = () => new Promise(() => {})
    return peer
  })
  const host = peers[0]
  try {
    host.start()
    for (const guest of peers.slice(1)) connect(host, guest)
    for (let i = 1; i < peers.length; i++)
      for (let j = i + 1; j < peers.length; j++) {
        const left = peers[i],
          right = peers[j]
        let a: (msg: object) => void, b: (msg: object) => void
        left.attach({ listen: (fn) => (a = fn), send: (m) => queue.push(() => b(m)) }, right.id)
        right.attach({ listen: (fn) => (b = fn), send: (m) => queue.push(() => a(m)) }, left.id)
        flush()
      }
    assert(host.ready)
    host.send('start')
    flush()
    for (const peer of peers) {
      assert.equal(peer.game.players.length, 9)
      if (!peer.host) assert.equal(peer.game.players.flatMap((p) => p.hole).filter(Boolean).length, 2)
    }
    while (!host.game.result) {
      const turn = host.game.turn
      peers[turn].send('play', { type: 'call', rev: host.game.rev })
      flush()
    }
    assert(peers.every((p) => p.game.result && p.game.board.length === 5))
  } finally {
    peers.forEach((p) => p.destroy())
    queue.length = 0
  }
  console.log('Passed nine-player peer table and private deal through showdown')
}

{
  // Phone hotspot: both guests can reach the host but not each other.
  const peers = ['Dealer', 'Left', 'Right'].map((name) => {
    const p = new PeerTable(
      name,
      () => {},
      () => {},
    )
    p.transport.code = async () => {}
    p.transport.exchange = () => new Promise(() => {})
    return p
  })
  const [host, left, right] = peers
  try {
    host.start()
    connect(host, left)
    connect(host, right)
    assert(!host.ready)
    host.backupDeadline = Date.now() - 1
    host.tick()
    flush()
    assert(peers.every((p) => p.hostOnly))
    host.send('start')
    flush()
    assert.equal(host.game.players.length, 3)
    left.send('chat', { text: 'via host' })
    flush()
    assert.equal(right.messages.at(-1).text, 'via host')
    while (!host.game.result) {
      peers[host.game.turn].send('play', { type: 'call', rev: host.game.rev })
      flush()
    }
    assert(peers.every((p) => p.game.result))
    left.lost(host.id)
    right.lost(host.id)
    assert(left.closed && right.closed && !left.host && !right.host)
    console.log('Passed hotspot isolation, play, chat and safe host loss')
  } finally {
    for (const p of peers) p.destroy()
    queue.length = 0
  }
}

const publicPage = new URL('https://kallesi.github.io/Pocket-Kings/?unrelated=1#old')
const localPage = new URL('http://localhost:3000')
const peerRoom = { peer: true, code: 'ACED234' } as TableView
const lanRoom = { peer: false, code: '1234', addresses: ['http://192.168.1.3:3000'] } as TableView
for (const page of [publicPage, localPage, new URL('pocket://app/')]) {
  const [link] = inviteLinks(peerRoom, page)
  assert.equal(link, 'https://kallesi.github.io/Pocket-Kings/#join=ACED234')
  assert.deepEqual(parseInvite(new URL(link).hash), { lan: false, code: peerRoom.code })
}
assert.deepEqual(inviteLinks(lanRoom, localPage), ['http://192.168.1.3:3000/#lan=1234'])
assert.deepEqual(parseInvite('#lan=1234'), { lan: true, code: '1234' })
for (const invalid of ['#lan=ACED234', '#join=1234', '#lan=1234&name=test', '#join=ACED234"'])
  assert.equal(parseInvite(invalid), undefined)
assert.equal(scannedRoom(inviteLinks(peerRoom, publicPage)[0], publicPage)?.code, peerRoom.code)
assert.equal(
  scannedRoom(inviteLinks(lanRoom, localPage)[0], publicPage)?.server?.host,
  '192.168.1.3:3000',
)
for (const invalid of [
  'https://example.com/#join=ACED234',
  'http://example.org/#lan=1234',
  'http://192.168.1.1/admin#lan=1234',
  'https://192.168.1.1.attacker.test/#lan=1234',
  'javascript:alert(1)#lan=1234',
  'WIFI:T:nopass;S:Open;;',
])
  assert.equal(scannedRoom(invalid, publicPage), undefined)
console.log('Passed QR invite parsing, origin selection and scanner validation')
