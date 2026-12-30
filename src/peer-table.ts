import { botLevel, type BotLevel, botStyle, type BotStyle } from './strategy.ts'
import { maxHumans, maxSeats, nextBotName } from './seats.ts'
import { startSession, nextSessionHand, endSession, rebuy, replaceSeat } from './bank.ts'
import { defaultBlinds, validBlinds, type Blinds } from './blinds.ts'
import { Links } from './links.ts'
import { finishBotHand, deal, act, options, bot } from './poker.ts'

const uid = () => crypto.randomUUID()
const makeCode = () =>
  Array.from(
    crypto.getRandomValues(new Uint8Array(7)),
    (v) => 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[v % 32],
  ).join('')
const nick = (s: unknown) =>
  String(s || '')
    .replace(/[^\p{L}\p{N} _-]/gu, '')
    .trim()
    .slice(0, 10)
const clean = (s: unknown) =>
  String(s || '')
    .trim()
    .slice(0, 180)
function privateView(game: Game, index: number) {
  if (!game) return null
  const { deck, players, ...state } = game
  return structuredClone({
    ...state,
    players: players.map((p, i) => ({
      ...p,
      hole: i === index || (game.show && !p.fold) ? p.hole : p.hole.map((): null => null),
    })),
  })
}
import type { Game, Move } from './poker.ts'
import type { Link } from './links.ts'
export interface Command {
  blinds?: Blinds
  buyIn?: number
  cents?: number
  hand?: number
  op: string
  level?: BotLevel
  style?: BotStyle
  type?: Move
  text?: string
  n?: number
  rev?: number
}
export interface TableView {
  blinds: Blinds
  token?: string
  addresses?: string[]
  state: Omit<Game, 'deck'>
  hostIndex: number
  bots: boolean[]
  messages: PeerTable['messages']
  names: string[]
  me: number
  code: string
  left: number
  hostOnly?: boolean
  ready: boolean
  peer: boolean
}
export class PeerTable {
  blinds: Blinds = defaultBlinds
  id: string
  name: string
  leader: string
  code: string
  game: Game
  closed = false
  update: (view: TableView) => void
  status: (message: string) => void
  seats: { name: string; id: string | null }[]
  messages: { name: string; system: boolean; text: string; id: string }[]
  links: Map<string, Link>
  offers: Map<string, ReturnType<Links['exchange']>>
  transport: Links
  timer: ReturnType<typeof setInterval>
  backupPending = false
  backupDeadline = 0
  hostOnly = false
  lastPing: number
  end: number
  botAt: number
  manual: Awaited<ReturnType<Links['exchange']>>

  constructor(
    name: string,
    update: PeerTable['update'],
    status: PeerTable['status'],
    readonly onHostLost?: () => void,
  ) {
    this.id = uid()
    this.name = nick(name)
    this.update = update
    this.status = status
    this.seats = []
    this.messages = []
    this.links = new Map()
    this.offers = new Map()
    this.transport = new Links((link, id, outbound) => this.attach(link, id, outbound), status)
    this.timer = setInterval(() => this.tick(), 250)
    this.lastPing = 0
    this.end = 0
  }
  get host() {
    return this.leader === this.id
  }
  get names() {
    return this.seats.map((s) => s.name)
  }
  get me() {
    return this.seats.findIndex((s) => s.id === this.id)
  }
  start(blinds = defaultBlinds) {
    if (!validBlinds(blinds)) return
    this.blinds = { ...blinds }
    this.leader = this.id
    this.seats = [{ id: this.id, name: this.name || 'Player 1' }]
    this.advertise()
    this.publish()
  }
  advertise() {
    this.code = makeCode()
    this.transport.code(this.code, true)
  }
  join(code: string) {
    this.transport.code(code, false)
  }
  async invite() {
    this.manual?.cancel()
    this.manual = await this.transport.exchange()
    return this.manual.text
  }
  async answer(invite: string) {
    return (await this.transport.exchange(invite)).text
  }
  async finish(reply: string) {
    await this.manual.answer(reply)
    this.manual = null
  }
  attach(link: Link, id: string, outbound = false) {
    if (id) {
      this.bind(link, id)
      this.links.get(this.leader)?.send({ op: 'ready', id })
      return
    }
    if (outbound) {
      link.listen(
        (msg) => {
          if (msg.error) return this.status(msg.error)
          if (msg.op !== 'sync' || this.leader) return
          this.leader = msg.leader
          this.bind(link, this.leader)
          this.receive(this.leader, msg)
        },
        () => this.status('Host unavailable. Try again.'),
      )
      link.send({ op: 'hello', id: this.id, name: this.name })
      return
    }
    if (!this.host) return link.close()
    link.listen(
      (msg) => {
        if (
          link.bound ||
          msg.op !== 'hello' ||
          !this.host ||
          typeof msg.id !== 'string' ||
          !/^[a-f0-9-]{36}$/.test(msg.id)
        )
          return
        if (this.seats.some((s) => s.id === msg.id)) return
        const slot = this.seats.findIndex((s) => !s.id)
        if (
          this.seats.filter((s) => s.id).length >= maxHumans ||
          this.game?.bank?.ending ||
          (this.game && !this.game.result) ||
          (this.seats.length >= maxSeats && slot < 0)
        ) {
          link.send({ error: 'Table full or hand in progress. Try between hands.' })
          return
        }
        const i = this.game || this.seats.length >= maxSeats ? slot : this.seats.length
        if (i < 0) {
          link.send({ error: 'No open seats.' })
          return
        }
        const seat = { id: msg.id, name: nick(msg.name) || 'Player ' + (i + 1) }
        this.seats[i] = seat
        if (this.game) replaceSeat(this.game, i, seat.name)
        this.bind(link, seat.id)
        this.manual = null
        this.notice(seat.name + ' joined')
        this.publish()
      },
      () => {},
    )
  }
  bind(link: Link, id: string) {
    link.bound = true
    link.seen = Date.now()
    link.ready = new Set()
    this.links.set(id, link)
    link.listen(
      (msg) => {
        if (this.closed || this.links.get(id) !== link) return
        link.seen = Date.now()
        this.receive(id, msg)
      },
      () => {
        if (this.links.get(id) === link) this.lost(id)
      },
    )
  }
  receive(
    id: string,
    msg: Command &
      TableView & {
        id: string
        to: string
        from: string
        offer?: string
        answer?: string
        seats: PeerTable['seats']
      },
  ) {
    if (msg.op === 'ping') return
    if (msg.op === 'bye') return this.lost(id)
    if (this.host) {
      if (msg.op === 'resync') return this.publish()
      if (msg.op === 'unlinked') {
        if (this.links.get(id)?.ready.delete(msg.id)) this.publish()
        return
      }
      if (msg.op === 'ready') {
        if (!this.links.has(msg.id)) return
        this.links.get(id).ready.add(msg.id)
        return this.publish()
      }
      if (msg.op === 'relay') {
        if (id === msg.to) return
        this.links.get(msg.to)?.send({ op: 'signal', from: id, offer: msg.offer, answer: msg.answer })
        return
      }
      return this.command(id, msg)
    }
    if (id !== this.leader) return
    if (msg.op === 'signal') {
      this.signal(msg).catch(() => this.status('Mesh connection failed. Check Wi-Fi isolation.'))
      return
    }
    if (msg.op !== 'sync') return
    if (
      !Array.isArray(msg.seats) ||
      msg.seats.length > maxSeats ||
      msg.seats.filter((s) => s.id).length > maxHumans ||
      !msg.seats.some((s) => s.id === this.id)
    )
      return
    if (!Array.isArray(msg.messages) || msg.messages.length > 40) return
    if (!validBlinds(msg.blinds) || (msg.state && !validBlinds(msg.state.blinds))) return
    this.blinds = msg.blinds
    this.hostOnly = !!msg.hostOnly
    this.backupPending = msg.ready === false
    this.seats = msg.seats
    this.code = msg.code
    this.messages = msg.messages
    this.game = msg.state && { ...msg.state, deck: [] }
    this.end = Date.now() + msg.left
    this.update({ ...msg, me: this.me })
    // Earlier seats initiate exactly one direct link to each later seat.
    this.seats.slice(this.me + 1).forEach(({ id: other }) => {
      if (!other || other === this.leader || this.links.has(other) || this.offers.has(other)) return
      const pending = this.transport.exchange(null, other)
      this.offers.set(other, pending)
      pending
        .then(({ text }) => this.links.get(this.leader)?.send({ op: 'relay', to: other, offer: text }))
        .catch(() => this.status('Could not link all players.'))
    })
  }
  async signal(msg: { from: string; offer?: string; answer?: string }) {
    if (!this.seats.some((s) => s.id === msg.from) || this.links.has(msg.from)) return
    if (msg.offer) {
      const answer = await this.transport.exchange(msg.offer, msg.from)
      this.links.get(this.leader)?.send({ op: 'relay', to: msg.from, answer: answer.text })
    } else if (msg.answer) await (await this.offers.get(msg.from)).answer(msg.answer)
  }
  get meshReady() {
    const others = this.seats.map((s) => s.id).filter((id) => id && id !== this.id)
    return others.every((a) => others.every((b) => a === b || this.links.get(a)?.ready.has(b)))
  }
  get ready() {
    return this.hostOnly || this.meshReady
  }
  publish() {
    if (!this.host || this.closed) return
    // A hotspot can allow each guest to reach the dealer but isolate guests
    // from one another. Only migration needs those extra connections.
    if (this.meshReady) {
      this.backupDeadline = 0
      this.hostOnly = false
    } else if (!this.backupDeadline) {
      this.backupDeadline = Date.now() + 8000
    }
    const base = {
      hostOnly: this.hostOnly,
      op: 'sync',
      peer: true,
      blinds: this.blinds,
      leader: this.leader,
      code: this.code,
      seats: this.seats,
      names: this.names,
      bots: this.seats.map((s) => !s.id),
      hostIndex: this.me,
      ready: this.ready,
      messages: this.messages,
      left: this.end - Date.now(),
    }
    this.seats.forEach(({ id }, i) => {
      if (!id) return
      const view = { ...base, me: i, state: privateView(this.game, i) }
      if (id === this.id) this.update(structuredClone(view))
      else this.links.get(id)?.send(view)
    })
  }
  notice(text: string, name?: string) {
    this.messages.push({ name: name || 'Table', system: !name, text, id: uid() })
    this.messages = this.messages.slice(-40)
  }
  send(op: string, data = {}) {
    if (this.host) this.command(this.id, { ...data, op })
    else this.links.get(this.leader)?.send({ ...data, op })
  }
  command(id: string, { op, text, type, n, rev, buyIn, cents, hand, blinds, style, level }: Command) {
    const i = this.seats.findIndex((s) => s.id === id)
    if (i < 0) return
    const g = this.game
    if (op === 'chat' && typeof text === 'string' && clean(text)) {
      this.notice(clean(text), this.names[i])
      return this.publish()
    }
    if (op === 'play' && g && !g.result && g.turn === i && g.rev === rev) {
      if (act(g, type, n)) this.schedule()
      return
    }
    if (op === 'rebuy' && rebuy(g, i, hand)) return this.publish()
    if (id !== this.id) return
    if (g && op === 'setBotStyle') {
      if (level !== undefined) g.botLevel = botLevel(level)
      g.botStyle = botStyle(style)
      return this.publish()
    }
    if (!g && op === 'setBlinds' && validBlinds(blinds)) {
      this.blinds = { ...blinds }
      return this.publish()
    }
    if (op === 'endSession' && endSession(g, hand)) return this.publish()
    if (!g && op === 'addBot' && this.seats.length < maxSeats) {
      const name = nextBotName(this.names)
      this.seats.push({ id: null, name })
    } else if (!g && op === 'removeBot') {
      const at = this.seats.map((s) => !s.id).lastIndexOf(true)
      if (at >= 0) this.seats.splice(at, 1)
    } else if (
      this.ready &&
      this.seats.length >= 2 &&
      ((!g && op === 'start') || (op === 'next' && g?.result && g.rev === rev))
    ) {
      const next = g
        ? nextSessionHand(g, this.names, rev)
        : startSession(
            this.names,
            this.seats.map((s) => !s.id),
            buyIn,
            cents,
            this.blinds,
          )
      if (!next) return
      if (!g) {
        next.botLevel = botLevel(level)
        next.botStyle = botStyle(style)
      }
      this.game = next
      return this.schedule()
    }
    this.publish()
  }
  schedule() {
    finishBotHand(this.game, (i) => !this.seats[i].id)
    this.end = Date.now() + 30000
    this.botAt = Date.now() + 1450
    this.publish()
  }
  lost(id: string) {
    if (this.closed || !this.links.delete(id)) return
    this.offers.delete(id)
    if (id === this.leader) {
      // Isolated guests must not elect competing dealers for the same bank.
      if (this.hostOnly || this.backupPending) {
        this.destroy()
        this.onHostLost?.()
        return
      }
      const successor = this.seats.find((s) => s.id && (s.id === this.id || this.links.has(s.id)))
      this.leader = successor?.id
      if (!this.host) {
        // Disconnect notifications can arrive in a different order at each seat.
        this.links.get(this.leader)?.send({ op: 'resync' })
        return
      }
      // Peers never hold the old dealer's deck. Refund an unfinished hand.
      this.advertise()
      const g = this.game
      this.retire(id)
      for (const s of [...this.seats])
        if (s.id && s.id !== this.id && !this.links.has(s.id)) this.retire(s.id)
      for (const link of this.links.values()) link.ready = new Set(this.links.keys())
      this.notice(
        this.names[this.me] + ' is hosting' + (g && !g.result ? ' · hand refunded and redealt' : ''),
      )
      if (g && !g.result) {
        for (const p of g.players) p.stack += p.total
        g.hand--
        g.button = (g.button + g.players.length - 1) % g.players.length
        this.game = deal(this.names, g)
      }
      return this.schedule()
    }
    if (!this.host) {
      this.links.get(this.leader)?.send({ op: 'unlinked', id })
      return
    }
    this.retire(id)
    finishBotHand(this.game, (i) => !this.seats[i].id)
    this.publish()
  }
  retire(id: string) {
    const i = this.seats.findIndex((s) => s.id === id)
    if (i < 0) return
    this.notice(this.names[i] + ' left' + (this.game ? ' · bot takes over' : ''))
    if (this.game) this.seats[i].id = null
    else this.seats.splice(i, 1)
  }
  tick() {
    const now = Date.now()
    if (this.host && this.backupDeadline && !this.hostOnly && now >= this.backupDeadline) {
      this.hostOnly = true
      this.publish()
    }
    if (now - this.lastPing >= 1500) {
      this.lastPing = now
      for (const [id, link] of this.links) {
        if (now - link.seen > 9000) {
          this.lost(id)
          continue
        }
        link.send({ op: 'ping' })
      }
    }
    const g = this.game
    if (!this.host || !g || g.result) return
    if (!this.seats[g.turn].id && now >= this.botAt) bot(g)
    else if (now >= this.end) act(g, options(g).call ? 'fold' : 'call')
    else return
    this.schedule()
  }
  destroy() {
    if (this.closed) return
    this.closed = true
    clearInterval(this.timer)
    for (const link of this.links.values()) link.send({ op: 'bye' })
    this.transport.destroy()
  }
}
