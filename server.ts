import { botLevel, botStyle, loadEquity } from './src/strategy.ts'
import { maxHumans, maxSeats, nextBotName } from './src/seats.ts'
import { startSession, nextSessionHand, endSession, rebuy } from './src/bank.ts'
import { defaultBlinds, validBlinds, type Blinds } from './src/blinds.ts'
import http from 'node:http'
import { networkInterfaces } from 'node:os'
import { randomUUID, randomInt } from 'node:crypto'
import { readFile } from 'node:fs/promises'
import { finishBotHand, act, options, bot } from './src/poker.ts'
import type { Game } from './src/poker.ts'
import type { Command } from './src/peer-table.ts'
await loadEquity(new Uint8Array(await readFile(new URL('./public/equity.wasm', import.meta.url))).buffer)
interface Room {
  blinds: Blinds
  tokens: string[]
  names: string[]
  messages: { id: string; text: string; name: string }[]
  seen?: number
  g?: Game
  end?: number
  botAt?: number
}
const rooms = new Map<string, Room>(),
  port = Number(process.env.PORT || 3000)
const addresses = Object.values(networkInterfaces())
  .flat()
  .filter((a) => !a.internal && a.family === 'IPv4')
  .map((a) => 'http://' + a.address + ':' + port)
function schedule(r: Room) {
  finishBotHand(r.g, (i) => r.tokens[i] === null)
  r.end = Date.now() + 30000
  r.botAt = Date.now() + 1450
}
function tick(r: Room) {
  if (r.g && !r.g.result && r.tokens[r.g.turn] === null && Date.now() >= r.botAt) {
    bot(r.g)
    schedule(r)
    return
  }
  if (r.g && !r.g.result && Date.now() >= r.end) {
    act(r.g, options(r.g).call ? 'fold' : 'call')
    schedule(r)
  }
}
setInterval(() => {
  for (const [id, r] of rooms) {
    if (Date.now() - r.seen > 3600000) rooms.delete(id)
    else tick(r)
  }
}, 250)
function api(b: Command & { name?: string; code?: string; token?: string }) {
  let code = b.code,
    r = rooms.get(code)
  if (b.op === 'host') {
    do code = String(randomInt(1000, 10000))
    while (rooms.has(code))
    const blinds = b.blinds ?? defaultBlinds
    if (!validBlinds(blinds)) return { error: 'Invalid blinds' }
    r = { tokens: [], names: [], messages: [], blinds }
    rooms.set(code, r)
  }
  if (!r) return { error: 'Table unavailable' }
  let me = typeof b.token === 'string' ? r.tokens.indexOf(b.token) : -1
  if (['host', 'join'].includes(b.op)) {
    if (r.g || r.names.length >= maxSeats || r.tokens.filter(Boolean).length >= maxHumans)
      return { error: 'Table full or already started' }
    me = r.names.length
    r.tokens.push(randomUUID())
    r.names.push(
      String(b.name || '')
        .replace(/[^\p{L}\p{N} _-]/gu, '')
        .trim()
        .slice(0, 10) || 'Player ' + (me + 1),
    )
  }
  if (me < 0) return { error: 'Seat unavailable' }
  r.seen = Date.now()
  tick(r)
  if (b.op === 'chat' && typeof b.text === 'string' && b.text.trim()) {
    r.messages.push({ name: r.names[me], text: b.text.trim().slice(0, 180), id: randomUUID() })
    r.messages = r.messages.slice(-40)
  }
  const g = r.g
  if (g && !me && b.op === 'setBotStyle') {
    if (b.level !== undefined) g.botLevel = botLevel(b.level)
    g.botStyle = botStyle(b.style)
  }
  if (!g && !me && b.op === 'setBlinds' && validBlinds(b.blinds)) r.blinds = b.blinds
  if (!g && !me && b.op === 'addBot' && r.names.length < maxSeats) {
    const nick = nextBotName(r.names)
    r.names.push(nick)
    r.tokens.push(null)
  }
  if (!g && !me && b.op === 'removeBot') {
    const i = r.tokens.lastIndexOf(null)
    if (i > 0) {
      r.names.splice(i, 1)
      r.tokens.splice(i, 1)
    }
  }
  if (b.op === 'start' && !me && !g && r.names.length >= 2) {
    r.g = startSession(
      r.names,
      r.tokens.map((t) => t === null),
      b.buyIn,
      b.cents,
      r.blinds,
    )
    if (!r.g) return { error: 'Invalid buy-in' }
    r.g.botLevel = botLevel(b.level)
    r.g.botStyle = botStyle(b.style)
    schedule(r)
  }
  if (b.op === 'rebuy') rebuy(g, me, b.hand)
  if (b.op === 'endSession' && !me) endSession(g, b.hand)
  if (g && g.rev === b.rev) {
    if (b.op === 'next' && g.result && !me) {
      const next = nextSessionHand(g, r.names, b.rev)
      if (next) {
        r.g = next
        schedule(r)
      }
    }
    if (b.op === 'play' && me === g.turn && act(g, b.type, b.n)) schedule(r)
  }
  let state
  if (r.g) {
    const { deck, players, ...rest } = r.g
    state = {
      ...rest,
      players: players.map((p, i) => ({
        ...p,
        hole: i === me || (r.g.show && !p.fold) ? p.hole : p.hole.map((): null => null),
      })),
    }
  }
  return {
    code,
    me,
    messages: r.messages,
    blinds: r.blinds,
    bots: r.tokens.map((t) => t === null),
    token: r.tokens[me],
    names: r.names,
    state,
    left: r.end - Date.now(),
    addresses: me ? [] : addresses,
  }
}
const types: Record<string, string> = {
  wasm: 'application/wasm',
  mp3: 'audio/mpeg',
  svg: 'image/svg+xml',
  webp: 'image/webp',
  wav: 'audio/wav',
  png: 'image/png',
  woff2: 'font/woff2',
  mjs: 'text/javascript',
  js: 'text/javascript',
  css: 'text/css',
  html: 'text/html',
  webmanifest: 'application/manifest+json',
}
http
  .createServer(async (req, res) => {
    try {
      if (
        req.url === '/table' &&
        req.method === 'POST' &&
        req.headers['content-type'] === 'application/json'
      ) {
        let body = ''
        for await (const part of req) {
          body += part
          if (body.length > 2048) throw Error()
        }
        res.setHeader('Cache-Control', 'no-store')
        res.setHeader('Content-Type', 'application/json')
        return res.end(JSON.stringify(api(JSON.parse(body))))
      }
      const file = req.url.split('?')[0].slice(1) || 'index.html'
      if (!/^[\w.-]+$/.test(file)) throw Error()
      const data = await readFile(new URL('./dist/' + file, import.meta.url))
      res.setHeader('Content-Type', types[file.split('.').pop()] || 'text/plain')
      res.end(data)
    } catch {
      res.writeHead(404)
      res.end()
    }
  })
  .listen(port, '0.0.0.0', () => console.log('Pocket Kings', ...addresses))
