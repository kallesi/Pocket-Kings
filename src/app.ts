import {
  readBlinds,
  saveBlinds,
  validBlinds,
  defaultBuyIn,
  defaultBlinds,
  maxBlind,
  type Blinds,
} from './blinds.ts'
import { balances, ended } from './bank.ts'
import { drawTable, drawFeed, fmt, describe, streets } from './table.tsx'
import type { Move } from './poker.ts'
import { swipeFold } from './swipe.ts'
import { modes, quip, chinese, localizePanel } from './modes.ts'
import { PeerTable, type TableView } from './peer-table.ts'
import { finishBotHand, deal, act, options, pot, category, hands, bot } from './poker.ts'
import { impact, moveFX, dealFX } from './fx.ts'
import { clickSound, cue, mute, unlock } from './sound.ts'
function $(s: '#signalIn' | '#signalOut'): HTMLTextAreaElement
function $(s: '#smallBlind' | '#bigBlind' | '#size' | '#name' | '#code'): HTMLInputElement
function $(s: '#chatTab' | '#plus' | '#minus'): HTMLButtonElement
function $(s: '#amount'): HTMLOutputElement
function $(s: string): HTMLElement
function $(s: string) {
  return document.querySelector<HTMLElement>(s)
}
const modal = document.querySelector('dialog')
let mode = Object.hasOwn(modes, localStorage.mode) ? localStorage.mode : 'velvet'
const cn = () => mode === 'dongbei'
const tr = (s: string) => (cn() ? chinese(s) : s)
function setMode() {
  document.documentElement.lang = cn() ? 'zh-CN' : 'en'
  $('#logTab').textContent = cn() ? '出手记录' : 'Actions'
  $('#chatTab').textContent = cn() ? '唠嗑' : 'Chat'
  $('#deskHelp').textContent = cn() ? '规矩' : 'Rules'
  $('.deskTitle div').firstChild.textContent = cn() ? '牌桌动态' : 'TABLE FEED'
  document.querySelectorAll('.quip').forEach((el) => el.remove())
  document.body.dataset.mode = mode
  $('.brand span').textContent = modes[mode].brand
}
function modeCards() {
  return Object.entries(modes)
    .map(([id, m]) =>
      button(
        'mode-' + id,
        m.title + '<small>' + m.sub + '</small>',
        'modeCard ' + id + (mode === id ? ' chosen' : ''),
      ),
    )
    .join('')
}
function modePicker() {
  panel(
    'Table style',
    modeCards() + '<p>Changes the art and banter on this device. Same cards, same rules.</p>',
  )
}
const lineups = Array.from({ length: modes.velvet.names.length / 3 }, (_, i) =>
  modes.velvet.names.slice(i * 3, i * 3 + 3),
)
const savedLineup = Number(localStorage.lineup)
let lineup = lineups[savedLineup] ? savedLineup : 0
function lineupCards() {
  return lineups
    .map((group, i) =>
      button('team' + i, group.join('<br>'), 'roster' + (i === lineup ? ' chosen' : '')),
    )
    .join('')
}
function chooseLineup() {
  panel('Italian Brainrot', '<p>Pick three opponents to start a new solo game.</p>' + lineupCards())
}
const portrait = (i: number) => (i + 3) % 4
function displayName(i: number) {
  if (i === me) return cn() ? '你' : 'You'
  const p = game.players[i]
  if (room?.state && !room.bots[i]) return p.name
  if (mode === 'velvet' && !room?.state) return lineups[lineup][i - 1]
  return modes[mode].names?.[portrait(i)] || p.name
}
const hit = (i: number, fallback: string) => modes[mode].hits?.[i] ?? fallback
const names = ['You', 'Goblin', 'Gigachad', 'Doomer']
const blindLabel = ({ small, big }: Blinds) => fmt(small) + ' / ' + fmt(big)
const startingChips = ({ big }: Blinds) => Math.max(defaultBuyIn, big)
function soloDeal(previous?: ReturnType<typeof deal>) {
  const blinds = readBlinds()
  return deal(names, previous, startingChips(blinds), blinds)
}
let game: ReturnType<typeof soloDeal>,
  me = 0,
  room: TableView = null,
  end = 0,
  paused = 0,
  muted = localStorage.mute === 'yes',
  busy = false
const chip = '<i class="chip"></i>'
const button = (id: string, label: string, style = '', off = false) =>
  '<button id="' +
  id +
  '" class="' +
  style +
  '" ' +
  (off ? 'disabled' : '') +
  '>' +
  tr(label) +
  '</button>'
function historyPanel() {
  let street = -1,
    html = ''
  for (const entry of game.history || []) {
    if (entry.street !== street) {
      street = entry.street
      html += '<h3>' + streets[street] + '</h3>'
    }
    html +=
      '<div class="record"><span>' + displayName(entry.i) + '</span><b>' + describe(entry) + '</b></div>'
  }
  panel('Hand ' + game.hand, html || 'No actions yet.')
  modal.scrollTop = modal.scrollHeight
}
const syncSwipe = swipeFold(
  $('#hero'),
  $('#hand'),
  () =>
    !atHome() &&
    !modal.open &&
    !game.result &&
    game.turn === me &&
    !game.players[me].fold &&
    (!room?.state || Date.now() < end),
  () => play('fold'),
  () => (cn() ? '松手 Fold' : 'Release to fold'),
)
let dealtHand: string | typeof game
function render(repaint = false) {
  const g = game,
    p = g.players[me],
    done = g.result
  $('#hero').classList.remove('flex')
  if (!room?.state) end = Date.now() + 1500
  syncSwipe(p.fold)
  const seats = $('#seats')
  const dealing = drawTable({
    g,
    me,
    bots: room?.state ? room.bots : undefined,
    cn: cn(),
    tr,
    displayName,
    portrait,
    blocked: !!room?.state && (!isHost() || room.ready === false),
    linking: !!room?.state && room.ready === false && isHost(),
    character: (i) => (room?.state ? modes.velvet.names[portrait(i)] : lineups[lineup][i - 1]),
  })
  if (done?.[me] && !g.show && !repaint) {
    impact(hit(7, 'W') + ' +' + fmt(done[me]), true)
    $('#hero').classList.add('flex')
    $('#time').classList.add('won')
  }
  const handId = room?.state ? room.code + '-' + g.hand : g
  const dealtHandChanged = dealtHand !== handId
  if (!done && !g.board.length && dealtHandChanged) {
    seats.querySelectorAll('.quip').forEach((el) => el.remove())
    for (let pass = 0; pass < 2; pass++)
      for (let n = 1; n <= g.players.length; n++) {
        const i = (g.button + n) % g.players.length
        const hand = i === me ? $('#hero') : $('[data-player="' + i + '"] .pair')
        if (hand.children[pass]) dealing.push(hand.children[pass] as HTMLElement)
      }
  }
  dealtHand = handId
  dealFX(dealing, !!done || dealtHandChanged)
  feed()
  clock()
}
function clock() {
  const c = $('#clock')
  if (!c) return
  const seconds = Math.max(0, Math.ceil((end - (paused || Date.now())) / 1000))
  if (c.textContent === String(seconds)) return
  if ($('#betTime')) $('#betTime').textContent = seconds + 's'
  c.textContent = String(seconds)
  c.style.setProperty('--pct', (seconds / 30) * 100 + '%')
  c.parentElement.style.color = seconds <= 5 ? '#ff8b82' : ''
}
function play(type: Move, n?: number) {
  if (game.turn !== me) return
  if (room?.state) return request('play', { type, n, rev: game.rev })
  if (act(game, type, n)) {
    const entry = game.history.at(-1)
    if (type === 'fold') finishBotHand(game, (i) => i !== me)
    render()
    reactionFX(me, entry)
  }
}
const banter: Record<string, string[]> = {
  Fold: ['ciao, shit cards', 'nope nope nope', 'fold of the year', 'rent saved'],
  Call: ['caught you bluffing', 'that’s my damn rent', 'fuck it, I call', 'I gotta see this'],
  Check: ['free? sì!', 'still broke', 'you first, boss', 'free is my budget'],
  Raise: ['arrivederci, chips', 'pay up, cazzo!', 'raise the roof', 'tax season'],
  Bet: ['pizza money', 'rent’s due', 'just a lil’ bet', 'pay up'],
  'All in': ['fuck it, no brakes', 'take the damn keys', 'ciao, savings!', 'bet the house!'],
  Win: ['mamma mia!', 'easy money', 'skill issue', 'we’re so back'],
  Lose: ['what the fuck?!', 'rigged as shit', 'I blame the river', 'there goes dinner'],
}
function reactionFX(i: number, entry = game.history?.at(-1)) {
  if (!entry || entry.i !== i) return
  const target = (j: number) => (j === me ? $('#hero') : $('[data-player="' + j + '"]'))
  cue(entry.action, entry.allIn)
  moveFX(target(i), entry.action, entry.allIn)
  if (game.result) {
    if (game.show && !game.players[me].fold) return
    cue(game.result[me] ? 'Win' : 'Lose')
    game.result.forEach((amount, j) => {
      if (amount) moveFX(target(j), 'Win')
    })
  }
  if (game.result) return
  const p = game.players[i]
  if (!p) return
  if (entry.allIn) impact(hit(0, 'ALL FUCKIN’ IN'), true)
  else if (['Bet', 'Raise'].includes(entry.action))
    impact(i === me ? hit(1, 'SEND IT!') : hit(2, 'OH SHIT!'), false)
  else if (i === me && p.fold) impact(hit(3, 'NOPE.'), false)
  else if (i === me && game.board.length >= 3 && category([...p.hole, ...game.board]) >= 3)
    impact(hit(4, 'LOCKED IN'), false)
}
function react(i: number) {
  if (i == null || i < 0 || i === me || (room?.state && !room.bots[i])) return
  const seat = $('[data-player="' + i + '"]')
  if (!seat) return
  const p = game.players[i],
    idx = portrait(i)
  const key = game.result?.[i]
    ? 'Win'
    : p.fold
      ? 'Fold'
      : game.result
        ? 'Lose'
        : p.last || game.history?.at(-1)?.action || 'Check'
  const bubble = document.createElement('div')
  bubble.className = 'quip'
  bubble.textContent = quip(mode, key, banter[key]?.[idx] || banter.Check[idx])
  seat.querySelector('.quip')?.remove()
  seat.append(bubble)
  setTimeout(() => bubble.remove(), 1900)
}
setInterval(() => {
  clock()
  if (!game || atHome() || room?.state || paused || game.result || game.turn === me || Date.now() < end)
    return
  if (modal.open) close()
  const i = game.turn
  bot(game)
  render()
  reactionFX(i)
  if (mode !== 'velvet' || Math.random() < 0.68 || game.result) react(i)
}, 100)
function close() {
  if (connecting && !room) {
    peer?.destroy()
    peer = null
    connecting = false
  }
  if (paused && !atHome()) {
    end += Date.now() - paused
    paused = 0
  }
  modal.close()
  updateHome()
  modal.classList.remove('sizing')
  updateChat()
}
function panel(title: string, body: string, pause = true) {
  if (game && !room?.state && pause && !paused) paused = Date.now()
  modal.classList.remove('sizing')
  modal.innerHTML = button('close', '×', 'close') + '<h2>' + title + '</h2>' + body
  $('#close').setAttribute('aria-label', cn() ? '关闭' : 'Close')
  if (cn()) localizePanel(modal)
  if (!modal.open) modal.showModal()
  modal.scrollTop = 0
}
modal.oncancel = (e) => {
  e.preventDefault()
  close()
}
function blindFields(blinds: Blinds) {
  const field = (id: string, label: string, value: number) =>
    '<label>' +
    label +
    '<input type="number" inputmode="numeric" min="1" max="' +
    maxBlind +
    '" step="1" id="' +
    id +
    '" value="' +
    value +
    '"></label>'
  return (
    '<div class="bankFields">' +
    field('smallBlind', cn() ? '小盲 · SB' : 'Small blind', blinds.small) +
    field('bigBlind', cn() ? '大盲 · BB' : 'Big blind', blinds.big) +
    '</div><p id="blindError" role="alert"></p>'
  )
}
function localFields(blinds: Blinds) {
  return (
    '<div class="localBlinds">' +
    blindFields(blinds) +
    '<div class="row">' +
    button('resetBlinds', cn() ? '恢复默认' : 'Reset') +
    button('saveBlinds', cn() ? '保存盲注' : 'Save blinds') +
    '</div></div>'
  )
}
function commitBlinds() {
  const blinds = { small: $('#smallBlind').valueAsNumber, big: $('#bigBlind').valueAsNumber }
  const error = $('#blindError')
  if (!validBlinds(blinds)) {
    error.textContent = cn()
      ? '盲注得是正整数，大盲得比小盲大，最多 1,000,000。'
      : 'Use whole chips from 1 to 1,000,000. The big blind must exceed the small blind.'
    return
  }
  if (!saveBlinds(blinds)) {
    error.textContent = cn()
      ? '保存失败，请检查存储设置。'
      : 'Could not save. Check your browser storage settings.'
    return
  }
  error.textContent = ''
  if (room && !room.state && isHost() && blindLabel(blinds) !== blindLabel(room.blinds))
    request('setBlinds', { blinds })
  return blinds
}
function rules(blinds: Blinds) {
  return (
    '<p>' +
    (cn()
      ? '轮到你时，往上甩手牌，看到提示后松手就能 Fold。往回拖就取消。'
      : 'Swipe your cards up on your turn. Release when prompted to fold, or drag back to cancel.') +
    '</p><p>Make the best five-card hand from your two cards and the five on the table. Check for free, call to match, bet or raise to increase the price, or fold to sit out.</p><p>' +
    tr(
      'The dealer (D) rotates each hand. The small blind (SB) posts {sb} chips and the big blind (BB) posts {bb}. With two players, the dealer also posts the small blind. Solo play is untimed. In multiplayer, after 30 seconds you check or fold. Every hand starts with a fresh shuffle. Bots use their own cards and public information only.',
    )
      .replace('{sb}', fmt(blinds.small))
      .replace('{bb}', fmt(blinds.big)) +
    '</p><p>Strongest first<br>' +
    [...hands].reverse().join(' · ') +
    '</p>'
  )
}
function soundLabel() {
  return (
    (cn() ? '音效' : 'Sound effects') +
    '<b>' +
    (cn() ? (muted ? '关' : '开') : muted ? 'Off' : 'On') +
    '</b>'
  )
}
function settingsPanel(blinds: Blinds) {
  const section = (title: string, value: string, body: string) =>
    '<details name="preferences"><summary>' +
    title +
    '<small>' +
    value +
    '</small></summary>' +
    body +
    '</details>'
  const options =
    '<div id="preferences">' +
    button('settingsSound', soundLabel()) +
    section(tr('Table style'), modes[mode].title, modeCards()) +
    (mode === 'velvet' && !room?.state
      ? section('Choose opponents', 'Lineup ' + (lineup + 1), lineupCards())
      : '') +
    section(tr('How to play'), '', rules(game?.blinds ?? blinds)) +
    '</div>'
  panel(
    cn() ? '设置' : 'Settings',
    options +
      blindFields(blinds) +
      '<p class="settingsHint">' +
      (game && !atHome()
        ? (cn() ? '本桌盲注 · ' : 'Current table · ') + blindLabel(game.blinds) + '<br>'
        : '') +
      (cn()
        ? '保存在本机，下把单人牌和新开的房间生效。房间首次发牌后盲注锁定。'
        : 'Saved on this device for your next solo hand and new rooms you host. Room blinds lock on the first deal.') +
      '</p>' +
      button('saveBlinds', cn() ? '保存盲注' : 'Save blinds', 'primary') +
      button('resetBlinds', (cn() ? '恢复默认 · ' : 'Reset to ') + blindLabel(defaultBlinds)),
  )
}
function raise() {
  const o = options(game),
    label = game.high ? 'Raise to' : 'Bet',
    p = game.players[me]
  const initial = Math.min(o.max, Math.max(o.min, game.high * 2))
  const presets = [
    o.min,
    game.high + Math.ceil((pot(game) + o.call) / 2),
    game.high + pot(game) + o.call,
    o.max,
  ]
  panel(
    label + (room?.state ? ' <small id="betTime">' + $('#clock').textContent + 's</small>' : ''),
    '<div class="readout"><div id="tower">' +
      chip.repeat(12) +
      '</div><output id="amount" for="size"></output><div class="preview">Pot <b id="after"></b><br>Left <b id="left"></b></div></div>' +
      '<div class="row">' +
      button('minus', '−') +
      '<input id="size" aria-label="' +
      label +
      '" type="range" min="' +
      o.min +
      '" max="' +
      o.max +
      '" value="' +
      initial +
      '">' +
      button('plus', '+') +
      '</div>' +
      '<div class="row presets">' +
      ['Min', '½ Pot', 'Pot', 'All in'].map((x, i) => button('amt' + i, x)).join('') +
      '</div>' +
      button('confirm', '', 'primary'),
    false,
  )
  modal.classList.add('sizing')
  const input = $('#size'),
    chips = modal.querySelectorAll<HTMLElement>('.chip')
  chips.forEach((el, i) => (el.style.bottom = i * 3 + 'px'))
  function update(value: number | string) {
    input.value = String(value)
    const n = +input.value,
      spent = n - p.bet,
      fraction = n / o.max
    const count = Math.ceil(Math.sqrt(fraction) * 12)
    chips.forEach((el, i) => el.classList.toggle('visible', i < count))
    modal.classList.toggle('maxed', n === o.max)
    input.style.setProperty(
      '--fill',
      (o.min === o.max ? 100 : (100 * (n - o.min)) / (o.max - o.min)) + '%',
    )
    $('#amount').value = fmt(n)
    $('#after').textContent = fmt(pot(game) + spent)
    $('#left').textContent = fmt(p.stack - spent)
    $('#confirm').textContent = (n === o.max ? 'All in' : label) + ' ' + fmt(n)
    $('#minus').disabled = n === o.min
    $('#plus').disabled = n === o.max
    presets.forEach((v, i) =>
      $('#amt' + i).classList.toggle('selected', v === n && (n !== o.max || i === 3)),
    )
  }
  input.oninput = () => update(input.value)
  $('#minus').onclick = () => update(+input.value - 1)
  $('#plus').onclick = () => update(+input.value + 1)
  presets.forEach((n, i) => ($('#amt' + i).onclick = () => update(n)))
  update(initial)
}
let wake: WakeLockSentinel = null
async function keepAwake() {
  if (!room || document.hidden || !navigator.wakeLock || wake) return
  try {
    const lock = await navigator.wakeLock.request('screen')
    if (!room || wake) {
      lock.release()
      return
    }
    wake = lock
    lock.addEventListener('release', () => {
      if (wake === lock) wake = null
    })
  } catch {}
}
document.addEventListener('visibilitychange', keepAwake)
window.addEventListener('pagehide', () => {
  if (peer) fresh()
})
let peer: PeerTable = null,
  showChat = false,
  unread = 0,
  lastMessage = '',
  connecting = false,
  signalStatus = ''
const isHost = () => room?.me === (room?.hostIndex ?? 0)
const desktop = matchMedia('(min-width: 1000px) and (min-height: 600px) and (min-aspect-ratio: 6/5)')
const safe = (s: unknown) => String(s ?? '').replace(/[<>&"']/g, (x) => '&#' + x.charCodeAt(0) + ';')
function feed() {
  if (!game || atHome() || !desktop.matches) {
    updateChat()
    return
  }
  const g = game
  $('#tableMode').textContent = room?.state
    ? tr('Room ' + room.code) + ' · ' + room.names.length + (cn() ? ' 人' : ' seats')
    : cn()
      ? '单人'
      : 'Solo'
  $('#tableMode').textContent += ' · Blinds ' + blindLabel(g.blinds)
  $('#deskRoom').textContent = room ? tr('Room ' + room.code) : tr('Local Multiplayer')
  drawFeed(g, displayName)
  $('#feed').scrollTop = $('#feed').scrollHeight
  updateChat()
}
function chatForm() {
  return (
    '<div class="messages" role="log" aria-live="polite"></div><div class="quick">' +
    modes[mode].quick.map((text, i) => button('say' + i, text)).join('') +
    '</div><form class="compose"><input aria-label="Chat message" placeholder="' +
    tr('Say something…') +
    '" maxlength="180" autocomplete="off" required><button aria-label="Send message" type="submit">➤</button></form>'
  )
}
function updateChat() {
  const msgs = room?.messages || []
  const latest = msgs.at(-1)?.id || ''
  $('#wifi').classList.toggle('waiting', !!room && !room.state)
  $('#chat').hidden = !room
  $('#chatTab').disabled = !room
  const active = !!room?.state && showChat && desktop.matches
  $('#deskChat').hidden = !active
  $('#feed').hidden = active
  $('#logTab').classList.toggle('chosen', !active)
  $('#chatTab').classList.toggle('chosen', active)
  if (active && !$('#deskChat form')) $('#deskChat').innerHTML = chatForm()
  const visible = !!(modal.open && modal.querySelector('.compose')) || (active && !modal.open)
  if (!room || visible) unread = 0
  else if (latest && latest !== lastMessage && msgs.at(-1).name !== room.names[room.me]) unread++
  lastMessage = latest
  for (const el of [$('#chat'), $('#chatTab')]) el.classList.toggle('unread', unread > 0)
  for (const el of document.querySelectorAll<HTMLElement>('.messages')) {
    if (el.dataset.latest === latest) continue
    el.dataset.latest = latest
    el.replaceChildren()
    if (!msgs.length) el.textContent = tr('Start the conversation.')
    for (const msg of msgs) {
      const line = document.createElement('div'),
        name = document.createElement('b')
      name.textContent = cn() && msg.system ? '牌桌' : msg.name
      line.append(name, document.createTextNode(msg.system ? tr(msg.text) : msg.text))
      el.append(line)
    }
    el.scrollTop = el.scrollHeight
  }
}
desktop.addEventListener('change', feed)
document.addEventListener('submit', (e) => {
  if (!(e.target instanceof HTMLFormElement) || !e.target.matches('.compose')) return
  e.preventDefault()
  const input = e.target.querySelector('input'),
    text = input.value.trim()
  if (!text || !room) return
  input.value = ''
  request('chat', { text })
  input.focus()
})
function openChat() {
  if (!room) return
  if (desktop.matches && room.state) {
    close()
    showChat = true
  } else
    panel(
      'Table chat',
      '<div class="chatBody">' +
        chatForm() +
        '</div>' +
        button('backTable', room.state ? 'Back to game' : 'Back to room'),
    )
  updateChat()
}
const atHome = () => document.body.classList.contains('atHome')
function updateHome() {
  if (!atHome()) return
  const blinds = readBlinds()
  $('#homeStakes').textContent =
    fmt(startingChips(blinds)) + (cn() ? ' 筹码' : ' chips') + '  ·  Blinds ' + blindLabel(blinds)
  $('#playSolo').textContent = game
    ? cn()
      ? '继续游戏'
      : 'Resume Game'
    : cn()
      ? '单人游戏'
      : 'Play Solo'
  $('#homeRestart').hidden = !game
  $('#homeLocal').textContent = room?.code ? tr('Room ' + room.code) : tr('Local Multiplayer')
  $('#homeRestart').textContent = cn() ? '重新开始' : 'Restart Game'
  $('#homeSettings').textContent = cn() ? '设置' : 'Settings'
}
function startSolo() {
  document.body.classList.remove('atHome')
  close()
  game = soloDeal()
  render()
}
function fresh(team?: number) {
  if (mode === 'velvet') lineup = team ?? (lineup + 1) % lineups.length
  wake?.release()
  wake = null
  peer?.destroy()
  peer = null
  connecting = false
  showChat = false
  lastMessage = ''
  $('#deskChat').replaceChildren()
  room = null
  sessionStorage.removeItem('table')
  me = 0
  if (atHome()) close()
  else startSolo()
}
function localMultiplayer() {
  const lan = location.hostname.endsWith('github.io') ? '' : button('lan', 'Use local Node server')
  panel(
    'Local Multiplayer',
    '<p>Connect on the same Wi-Fi. Keep the game open on at least one device. Use a code with internet or pair manually offline.</p><input placeholder="Nickname" maxlength="10" id="name">' +
      localFields(readBlinds()) +
      button('host', 'Host on this device', 'primary') +
      '<div class="row"><input id="code" placeholder="Room code" autocapitalize="characters" maxlength="7">' +
      button('join', 'Join') +
      '</div>' +
      button('manualJoin', 'Pair with an invite') +
      lan +
      '<p id="error" role="status"></p>',
  )
}
function status(text: string) {
  signalStatus = text
  const out = $('#error')
  if (out) out.textContent = tr(text)
}
function newPeer() {
  if (!window.RTCPeerConnection || !crypto.randomUUID) throw Error('Use HTTPS for direct play.')
  peer?.destroy()
  const instance = new PeerTable(
    $('#name')?.value || '',
    (data) => {
      if (peer !== instance) return
      connecting = false
      applyRoom(data)
    },
    (text) => {
      if (peer === instance) status(text)
    },
  )
  peer = instance
  signalStatus = ''
  return instance
}
function connect(op: string) {
  try {
    const code = $('#code').value.toUpperCase().trim()
    if (op === 'join' && !/^[A-Z2-9]{7}$/.test(code))
      return status('Enter the seven-character room code.')
    if (op === 'host' && !commitBlinds()) return
    const session = newPeer()
    if (op === 'host') session.start(readBlinds())
    else if (op === 'join') {
      connecting = true
      status('Connecting…')
      session.join(code)
      setTimeout(() => {
        if (peer === session && connecting) status('Still waiting. Check the code or pair manually.')
      }, 12000)
    } else {
      connecting = true
      panel(
        'Pair offline',
        '<p>Paste the invitation from the host.</p><textarea id="signalIn" placeholder="Paste invite"></textarea>' +
          button('makeReply', 'Create reply', 'primary') +
          '<p id="error"></p>',
      )
    }
  } catch (e) {
    status(e.message)
  }
}
async function pair(op: string) {
  const session = peer
  try {
    if (op === 'finishPair') {
      signalStatus = ''
      await session.finish($('#signalIn').value)
      return lobby()
    }
    const invite = op === 'invite'
    const value = $('#signalIn')?.value
    status('Preparing connection…')
    const text = invite ? await session.invite() : await session.answer(value)
    if (peer !== session || !modal.open) return
    panel(
      invite ? 'Invite a player' : 'Send reply',
      '<p>' +
        (invite
          ? 'Share this invite with one player. They choose Pair with an invite and send a reply.'
          : 'Send this reply to the host. Stay here until connected.') +
        '</p><textarea id="signalOut" readonly></textarea>' +
        button('copySignal', 'Copy ' + (invite ? 'invite' : 'reply')) +
        (invite
          ? '<textarea id="signalIn" placeholder="Paste their reply"></textarea>' +
            button('finishPair', 'Connect', 'primary')
          : '') +
        '<p id="error"></p>',
    )
    $('#signalOut').value = text
  } catch (e) {
    status(
      e.message === 'No local connection'
        ? 'No local connection. Check your browser and Wi-Fi settings.'
        : 'Invalid or expired pairing text. Create a fresh invitation.',
    )
  }
}
const euros = (cents: number) => '€' + (Math.abs(cents) / 100).toFixed(2)
const signed = (n: number) => (n > 0 ? '+' : n < 0 ? '−' : '')
function ledger() {
  const bank = game.bank
  if (!bank || !room) return
  const final = ended(game)
  const rows = balances(game)
  const list = rows
    .map(({ i, name, stack, bot, rebuys, paid, net, cents }) => {
      const retired = i >= game.players.length
      const label =
        safe(name) +
        (i === me ? (cn() ? ' · 你' : ' · You') : '') +
        (bot ? ' · BOT' : '') +
        (retired ? (cn() ? ' · 已离桌' : ' · Left') : '')
      const result = game.result
        ? '<b class="' +
          (net < 0 ? 'loss' : 'gain') +
          '">' +
          signed(net) +
          fmt(Math.abs(net)) +
          (bank.cents ? '<br>' + signed(cents) + euros(cents) : '') +
          '</b>'
        : ''
      return (
        '<div class="account"><div>' +
        label +
        '<small>' +
        fmt(stack) +
        (cn() ? ' 剩余 · 借 ' : ' left · ') +
        rebuys +
        (cn() ? ' 次' : rebuys === 1 ? ' rebuy' : ' rebuys') +
        '<br>' +
        fmt(paid) +
        (cn() ? ' 总投入' : ' total in') +
        '</small></div>' +
        result +
        '</div>'
      )
    })
    .join('')
  panel(
    final ? (cn() ? '最终结算' : 'Final balances') : cn() ? '牌桌账本' : 'Table bank',
    '<section id="accounts"><p>Buy-in · ' +
      fmt(bank.buyIn) +
      (bank.cents ? ' = ' + euros(bank.cents) : '') +
      '</p>' +
      list +
      '<p>' +
      (game.result
        ? cn()
          ? '净额 = 剩余筹码 − 首次买入 − 全部借码。'
          : 'Net = chips left − initial buy-in − all rebuys.'
        : cn()
          ? '本手结束后显示净额。'
          : 'Net balances appear after this hand.') +
      '</p>' +
      (bank.cents && rows.some((r) => r.bot)
        ? '<p>' +
          (cn() ? '含电脑玩家，真人净额可能不平衡。' : 'Includes bots. Human totals may not balance.') +
          '</p>'
        : '') +
      (final
        ? button('solo', cn() ? '离桌' : 'Leave table', 'primary')
        : (game.result && !bank.ending && !game.players[me].stack
            ? button('rebuy', (cn() ? '再借 ' : 'Rebuy ') + fmt(bank.buyIn), 'primary')
            : '') +
          (bank.ending
            ? '<p>' + (cn() ? '最后一手' : 'Last hand in progress') + '</p>'
            : isHost()
              ? button('endAsk', cn() ? '结束本局' : 'End session')
              : '') +
          button('close2', cn() ? '回牌桌' : 'Back to game')) +
      '</section>',
  )
}
function lobby() {
  const seats = room.names
    .map(
      (n, i) =>
        '<div class="playerLine"><span>' +
        safe(room.bots[i] && modes[mode].names ? modes[mode].names[portrait(i)] : n) +
        '</span><b>' +
        (room.bots[i]
          ? cn()
            ? '电脑'
            : 'BOT'
          : i === (room.hostIndex ?? 0)
            ? cn()
              ? '房主'
              : 'HOST'
            : '') +
        (i === room.me ? (cn() ? ' · 你' : ' · YOU') : '') +
        '</b></div>',
    )
    .join('')
  const host = isHost(),
    playing = !!room.state
  const controls =
    !host || playing
      ? ''
      : '<details id="hostStakes"><summary>' +
        (cn() ? '修改盲注' : 'Edit blinds') +
        '</summary>' +
        localFields(room.blinds) +
        '</details><div class="bankFields"><label>Buy-in · ' +
        (cn() ? '筹码' : 'chips') +
        '<input id="buyIn" type="number" inputmode="numeric" min="' +
        room.blinds.big +
        '" max="1000000" step="1" value="' +
        safe(modal.querySelector<HTMLInputElement>('#buyIn')?.value ?? startingChips(room.blinds)) +
        '"></label><label>' +
        (cn() ? '每次 €（选填）' : '€ per buy-in') +
        '<input id="cash" inputmode="decimal" placeholder="' +
        (cn() ? '选填' : 'Optional') +
        '" value="' +
        safe(modal.querySelector<HTMLInputElement>('#cash')?.value ?? '') +
        '"></label></div><div class="row">' +
        button('addBot', '+ Add bot', '', room.names.length === 4) +
        button('removeBot', 'Remove bot', '', !room.bots.includes(true)) +
        '</div>' +
        button(
          'start',
          room.ready === false ? 'Linking players…' : 'Deal cards',
          'primary',
          room.names.length < 2 || room.ready === false,
        )
  const info = room.peer
    ? host
      ? '<p id="error">' + safe(signalStatus || 'Share your room code. Keep this tab open.') + '</p>'
      : '<p>Direct connection · ' +
        (playing ? 'Chat stays at this table.' : 'Waiting for host to deal.') +
        '</p>'
    : '<p>' + safe(room.addresses.join(' ')) + '</p>'
  const invite =
    room.peer && host && (!playing || (room.state.result && !room.state.bank?.ending))
      ? button('invite', 'Create offline invite')
      : ''
  panel(
    'Room ' + safe(room.code),
    seats +
      '<p id="roomBlinds">Blinds · ' +
      blindLabel(room.blinds) +
      '</p>' +
      info +
      controls +
      (playing && game.bank ? button('ledger', cn() ? '牌桌账本' : 'Table bank') : '') +
      invite +
      button('roomChat', 'Table chat') +
      button('solo', 'Leave table'),
  )
  updateChat()
}
function applyRoom(data: TableView) {
  const before = room
  const changed =
    JSON.stringify([room?.names, room?.bots, room?.hostIndex, room?.ready, room?.blinds]) !==
    JSON.stringify([data.names, data.bots, data.hostIndex, data.ready, data.blinds])
  me = data.state ? data.me : 0
  room = data
  if (!before?.names) keepAwake()
  updateChat()
  if (!data.state) {
    if (changed && before?.peer && before.hostIndex !== data.hostIndex) signalStatus = ''
    if (!before?.names || (changed && modal.open && $('#roomBlinds'))) lobby()
    return
  }
  document.body.classList.remove('atHome')
  paused = 0
  end = Date.now() + data.left
  const handChanged = !before?.state || game.hand !== data.state.hand
  const transfer = before?.hostIndex !== data.hostIndex
  const bankChanged = before?.state?.bank?.ending !== data.state.bank?.ending
  if (handChanged || game.rev !== data.state.rev || changed || bankChanged) {
    const actor = before?.state?.turn
    if (
      !before?.state ||
      (modal.classList.contains('sizing') && before.state.rev !== data.state.rev) ||
      ($('#start') && modal.open && !modal.querySelector('.compose'))
    )
      close()
    game = { ...data.state, deck: [] }
    const moved = !handChanged && game.history.length > before.state.history.length
    render(!moved)
    if (moved && !transfer) {
      const last = game.history?.at(-1)?.i ?? actor
      const first = game.history?.[before.state.history.length]
      if (first?.i === me && first.action === 'Fold') reactionFX(me, first)
      else {
        react(last)
        reactionFX(last)
      }
    }
    if (ended(game)) {
      ledger()
      return
    }
    if (modal.open && $('#accounts')) {
      if (handChanged) close()
      else ledger()
    }
    if (bankChanged && game.bank?.ending) toast(cn() ? '最后一手' : 'Last hand · settling after payout')
    if (transfer && before?.state && modal.open && $('#roomChat')) lobby()
    if (transfer && before?.state)
      toast(
        'Host changed · ' + room.names[room.hostIndex] + (before.state.result ? '' : ' · Hand refunded'),
      )
    else if (changed && modal.open && $('#roomChat')) lobby()
    if (game.turn === me && modal.open && modal.querySelector('.compose')) toast('Your turn · 30s')
  }
}
function toast(text: string) {
  const note = document.createElement('div')
  note.className = 'toast'
  note.textContent = tr(text)
  ;(modal.open ? modal : document.body).append(note)
  setTimeout(() => note.remove(), 3500)
}
async function request(op: string, extra = {}) {
  if (room?.peer) return peer.send(op, extra)
  if (busy) {
    if (op !== 'poll') {
      const token = room?.token
      setTimeout(() => {
        if (room?.token === token) request(op, extra)
      }, 120)
    }
    return
  }
  busy = true
  const before = room
  try {
    const res = await fetch('./table', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ op, code: room?.code, token: room?.token, ...extra }),
      signal: AbortSignal.timeout(4500),
    })
    if (!res.ok) throw Error()
    const data = await res.json()
    if (before !== room) return
    if (data.error) {
      if ($('#error')) $('#error').textContent = data.error
      else {
        fresh()
        panel('Table closed', '<p>' + data.error + '</p>')
      }
      return
    }
    if (modal.querySelector('h2')?.textContent === tr('Reconnecting…')) close()
    sessionStorage.table = JSON.stringify({ code: data.code, token: data.token })
    applyRoom(data)
  } catch {
    if ($('#error'))
      $('#error').textContent =
        'Run npm start on the host computer and open its Wi-Fi address, or use peer play instead.'
    else if (room)
      panel('Reconnecting…', '<p>Check your Wi-Fi connection.</p>' + button('solo', 'Return to solo'))
  } finally {
    busy = false
  }
}
setInterval(() => {
  if (room && !room.peer) request('poll')
}, 650)
$('#sound').classList.toggle('muted', muted)
function refreshAppearance() {
  if ($('#preferences')) {
    const small = $('#smallBlind').value
    const big = $('#bigBlind').value
    settingsPanel(readBlinds())
    $('#smallBlind').value = small
    $('#bigBlind').value = big
    updateHome()
  } else close()
  if (game) {
    const keep = end
    render(true)
    end = keep
  }
}
document.onclick = (e) => {
  if (!(e.target instanceof Element)) return
  const b = e.target.closest('button')
  if (!b) return
  if (b.id.startsWith('mode-')) {
    mode = b.id.slice(5)
    localStorage.mode = mode
    setMode()
    $('#deskChat').replaceChildren()
    refreshAppearance()
    return
  }
  if (b.id.startsWith('say')) {
    request('chat', { text: modes[mode].quick[+b.id.slice(-1)] })
    return
  }
  unlock()
  if (!['sound', 'fold', 'call', 'confirm', 'next'].includes(b.id)) clickSound()
  switch (b.id) {
    case 'playSolo':
      if (!game) startSolo()
      else {
        document.body.classList.remove('atHome')
        close()
        feed()
      }
      break
    case 'mainMenu':
      if (!room?.state) {
        document.body.classList.add('atHome')
        close()
      }
      break
    case 'homeRestart':
    case 'restart':
      if (!room?.state)
        panel(
          cn() ? '重新开始？' : 'Restart game?',
          '<p>' +
            (cn()
              ? '重新发牌并重置所有筹码。'
              : 'Start a new hand with fresh stacks? Your current solo game will end.') +
            '</p>' +
            button('confirmRestart', cn() ? '重新开始' : 'Restart Game', 'primary') +
            button('close2', cn() ? '取消' : 'Cancel'),
        )
      break
    case 'confirmRestart':
      if (!room?.state) startSolo()
      break
    case 'homeSettings':
    case 'settings':
      settingsPanel(readBlinds())
      break
    case 'resetBlinds':
      $('#smallBlind').value = String(defaultBlinds.small)
      $('#bigBlind').value = String(defaultBlinds.big)
      $('#blindError').textContent = ''
      break
    case 'saveBlinds': {
      const standalone = !modal.querySelector('.localBlinds')
      const blinds = commitBlinds()
      if (!blinds) break
      if (standalone) close()
      toast((cn() ? '已保存盲注 · ' : 'Blinds saved · ') + blindLabel(blinds))
      break
    }
    case 'menu':
      panel(
        'Pocket Kings',
        '<p>No-limit Texas Hold’em · Blinds ' +
          blindLabel(game.blinds) +
          '<br>' +
          (room?.state
            ? 'Play chips only · 30 seconds per turn'
            : cn()
              ? '单人游戏 · 不限时'
              : 'Solo · No time limit') +
          '</p>' +
          button('close2', 'Resume', 'primary') +
          (room?.state && game.bank ? button('ledger', cn() ? '牌桌账本' : 'Table bank') : '') +
          (!room?.state
            ? button('restart', cn() ? '重新开始' : 'Restart Game') +
              button('mainMenu', cn() ? '主菜单' : 'Main Menu')
            : '') +
          (room ? button('solo', 'Leave & play solo') : '') +
          button('wifi2', room ? 'Room ' + safe(room.code) : 'Local Multiplayer') +
          button('settings', cn() ? '设置' : 'Settings') +
          button('modes', 'Table style · ' + modes[mode].brand) +
          (mode === 'velvet' && !room ? button('roster', 'Choose opponents') : '') +
          button('history', 'Hand history') +
          button('help', 'How to play'),
      )
      break
    case 'modes':
      modePicker()
      break
    case 'roster':
      chooseLineup()
      break
    case 'team0':
    case 'team1':
    case 'team2':
      lineup = Number(b.id.slice(-1))
      localStorage.lineup = String(lineup)
      if ($('#preferences')) refreshAppearance()
      else fresh(lineup)
      break
    case 'history':
      historyPanel()
      break
    case 'help':
      panel('How to play', rules(game.blinds))
      break
    case 'close':
    case 'close2':
      close()
      break
    case 'settingsSound':
    case 'sound':
      muted = !muted
      mute(muted)
      localStorage.mute = muted ? 'yes' : 'no'
      $('#sound').classList.toggle('muted', muted)
      if (b.id === 'settingsSound') b.innerHTML = soundLabel()
      break
    case 'homeLocal':
    case 'wifi':
    case 'wifi2':
    case 'deskRoom':
      room ? lobby() : localMultiplayer()
      break
    case 'deskHelp':
      $('#menu').click()
      $('#help').click()
      break
    case 'host':
    case 'join':
    case 'manualJoin':
      connect(b.id)
      break
    case 'invite':
    case 'makeReply':
    case 'finishPair':
      pair(b.id)
      break
    case 'copySignal': {
      const area = $('#signalOut')
      area.focus()
      area.select()
      navigator.clipboard.writeText(area.value).then(
        () => status('Copied.'),
        () => status('Select and copy the text above.'),
      )
      break
    }
    case 'lan': {
      if (connecting) {
        peer.destroy()
        peer = null
        connecting = false
      }
      const name = $('#name').value
      const stakes = { small: $('#smallBlind').valueAsNumber, big: $('#bigBlind').valueAsNumber }
      panel(
        'Local server',
        '<input placeholder="Nickname" id="name" maxlength="10">' +
          localFields(validBlinds(stakes) ? stakes : readBlinds()) +
          button('lanHost', 'Host table', 'primary') +
          '<div class="row"><input id="code" placeholder="Room code" inputmode="numeric" maxlength="4">' +
          button('lanJoin', 'Join') +
          '</div><p id="error"></p>',
      )
      $('#name').value = name
      break
    }
    case 'lanHost':
    case 'lanJoin':
      if (b.id === 'lanHost' && !commitBlinds()) break
      request(b.id === 'lanHost' ? 'host' : 'join', {
        name: $('#name').value,
        code: $('#code').value,
        blinds: b.id === 'lanHost' ? readBlinds() : undefined,
      })
      break
    case 'chat':
    case 'roomChat':
    case 'chatTab':
      openChat()
      break
    case 'logTab':
      showChat = false
      updateChat()
      break
    case 'backTable':
      room?.state ? close() : lobby()
      break
    case 'ledger':
      ledger()
      break
    case 'rebuy':
      if (room && game.bank && game.result && !game.players[me].stack && !ended(game)) {
        const { buyIn, cents } = game.bank
        panel(
          cn() ? '再借一次？' : 'Rebuy?',
          '<p>' +
            fmt(buyIn) +
            (cn() ? ' 筹码' : ' chips') +
            (cents ? ' · ' + euros(cents) : '') +
            '<br>' +
            (cn() ? '结算时从余额扣除。' : 'Deducted from your final balance.') +
            '</p>' +
            button('borrow', cn() ? '确认借码' : 'Confirm rebuy', 'primary') +
            button('close2', cn() ? '取消' : 'Cancel'),
        )
        $('#borrow').dataset.hand = String(game.hand)
      }
      break
    case 'borrow':
    case 'finishSession':
      close()
      request(b.id === 'borrow' ? 'rebuy' : 'endSession', { hand: Number(b.dataset.hand) })
      break
    case 'endAsk':
      panel(
        cn() ? '结束本局？' : 'End session?',
        '<p>' +
          (game.result
            ? cn()
              ? '所有人将看到最终净额。'
              : 'Show final net balances to everyone.'
            : cn()
              ? '本手派彩后自动结算。'
              : 'Finish the current hand, then show final balances to everyone.') +
          '</p>' +
          button('finishSession', cn() ? '确认结束' : 'Confirm end', 'primary') +
          button('ledger', cn() ? '取消' : 'Cancel'),
      )
      $('#finishSession').dataset.hand = String(game.hand)
      break
    case 'start': {
      if ($('#hostStakes')?.hasAttribute('open') && !commitBlinds()) break
      const buyIn = Number(modal.querySelector<HTMLInputElement>('#buyIn').value)
      const cash = modal.querySelector<HTMLInputElement>('#cash').value.trim().replace(',', '.') || '0'
      const cents = Math.round(Number(cash) * 100)
      if (!Number.isInteger(buyIn) || buyIn < room.blinds.big || buyIn > 1000000)
        return toast(
          (cn() ? '筹码必须为整数 ' : 'Enter whole chips · ') + fmt(room.blinds.big) + '–1,000,000',
        )
      if (!/^\d+(?:\.\d{1,2})?$/.test(cash) || cents > 100000000)
        return toast(cn() ? '请输入有效欧元金额' : 'Enter a euro amount up to €1,000,000')
      request('start', { buyIn, cents })
      break
    }
    case 'addBot':
    case 'removeBot':
      request(b.id)
      break
    case 'solo':
      fresh()
      break
    case 'next':
      if (room?.state) request('next', { rev: game.rev })
      else if (!room && (game.over || !game.players[0].stack)) fresh()
      else {
        game = soloDeal(game.over || !game.players[0].stack ? undefined : game)
        render()
      }
      break
    case 'raise':
      raise()
      break
    case 'confirm': {
      const n = +$('#size').value
      close()
      play('raise', n)
      break
    }
    case 'fold':
    case 'call':
      play(b.id)
      break
  }
}
document.oncontextmenu = document.ondragstart = () => false
setMode()
updateHome()
if (sessionStorage.table) {
  room = JSON.parse(sessionStorage.table)
  request('poll')
}
if (import.meta.env.PROD && 'serviceWorker' in navigator) navigator.serviceWorker.register('./sw.js')
