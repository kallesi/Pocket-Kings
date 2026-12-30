import { prologue, nextMoment, type Moment } from './prologue.ts'
import { dueScene, midHand } from './interludes.ts'
import { roomTone, storyFoley } from './sound.ts'
import { comic, notebook } from './comic.ts'
import { levels, botLevel, botStyle, styles, loadEquity } from './strategy.ts'
import { canUpdate, updateApp } from './update.ts'
import { botNames, maxBots, maxSeats } from './seats.ts'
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
import { tr, say, language, zh, translatePanel } from './lang.ts'
import { quick, nameOf, dialogue } from './dialogue.ts'
import { event, stages, advanceTour, lockChoice, earnProof, tournament, type Journey } from './story.ts'
import type { Game } from './poker.ts'
import { modes } from './modes.ts'
import { PeerTable, type TableView } from './peer-table.ts'
import { finishBotHand, deal, act, options, pot, category, hands, bot } from './poker.ts'
import { impact, moveFX, dealFX } from './fx.ts'
import { cardSound, clickSound, cue, setAudio, unlock } from './sound.ts'
function $(s: '#signalIn' | '#signalOut'): HTMLTextAreaElement
function $(s: '#smallBlind' | '#bigBlind' | '#size' | '#name' | '#code'): HTMLInputElement
function $(s: '#chatTab' | '#plus' | '#minus'): HTMLButtonElement
function $(s: '#amount'): HTMLOutputElement
function $(s: string): HTMLElement
function $(s: string) {
  return document.querySelector<HTMLElement>(s)
}
void fetch('./equity.wasm')
  .then((r) => r.arrayBuffer())
  .then(loadEquity)
  .catch(() => console.warn('Using lightweight bot estimates'))
let level = botLevel(localStorage.botLevel)
let style = botStyle(localStorage.botStyle)
function botControls(difficulty: string, selected: string) {
  return (
    '<label class="soloCount">Difficulty<select id="botLevel">' +
    levels
      .map(
        (s) =>
          '<option value="' + s + '"' + (difficulty === s ? ' selected' : '') + '>' + s + '</option>',
      )
      .join('') +
    '</select></label><label class="soloCount">Aggression<select id="botStyle">' +
    styles
      .map(
        (s) => '<option value="' + s + '"' + (selected === s ? ' selected' : '') + '>' + s + '</option>',
      )
      .join('') +
    '</select></label>'
  )
}
const selectedLevel = () => botLevel(modal.querySelector<HTMLSelectElement>('#botLevel')?.value ?? level)
const selectedStyle = () => botStyle(modal.querySelector<HTMLSelectElement>('#botStyle')?.value ?? style)
const modal = document.querySelector('dialog')
document.addEventListener(
  'keydown',
  (e) => {
    if (e.key === 'Tab' || e.key.startsWith('Arrow')) document.documentElement.classList.add('keyboard')
  },
  true,
)
document.addEventListener(
  'pointerdown',
  () => document.documentElement.classList.remove('keyboard'),
  true,
)
const savedMode = localStorage.mode === 'noir' ? 'macau' : localStorage.mode
let mode = Object.hasOwn(modes, savedMode) ? savedMode : 'garage'
const fullCast = () => !['velvet', 'dongbei', 'bompton'].includes(mode)
const newJourney = (): Journey => ({ stage: 0, attempts: 0, memory: 'rain' })
let tour = newJourney()
try {
  const saved = JSON.parse(localStorage.tourV1 || 'null')
  if (saved && Number.isInteger(saved.stage) && saved.stage >= 0 && saved.stage <= stages) tour = saved
} catch {}
let touring = false
let parked: Game
let freeMode = mode
function checkpoint() {
  try {
    localStorage.tourV1 = JSON.stringify(tour)
  } catch {
    toast(say('Storage full. Story not saved.', '存储空间不足，故事未保存。'))
  }
}
const simo = () => touring && tour.stage === 5
let replay: Moment
function cutscene() {
  const moment = replay ?? tour.memory
  const { title, html } = moment ? prologue(moment) : comic(tour)
  if (moment) storyFoley(moment)
  else if (tour.page !== -1) cardSound(30, 200)
  panel(title, html)
}
function enterStory() {
  if (room || tour.stage >= stages) return
  if (!touring) {
    parked = game
    freeMode = mode
  }
  touring = true
  mode = event(tour.stage).scene[0]
  if (!tour.game) tour.game = tournament(tour.stage, undefined, tour.choices?.[tour.stage])
  game = tour.game
  me = 0
  document.body.classList.remove('atHome')
  close()
  paused = 0
  setMode()
  dealtHand = undefined
  render()
}
function leaveStory() {
  if (!touring) return
  checkpoint()
  touring = false
  game = parked
  parked = undefined
  mode = freeMode
  document.body.classList.add('atHome')
  paused = game ? Date.now() : 0
  setMode()
  close()
  dealFX([], true)
}
function nextStory() {
  if (!game.result) return
  tour = advanceTour(tour)
  checkpoint()
  if (tour.game) {
    const shrink =
      game.players.length > tour.game.players.length &&
      !matchMedia('(prefers-reduced-motion: reduce)').matches
    const origins = new Map<string, DOMRect>()
    if (shrink)
      document.querySelectorAll<HTMLElement>('.seat[data-player]').forEach((el) => {
        origins.set(game.players[Number(el.dataset.player)].name, el.getBoundingClientRect())
      })
    game = tour.game
    render()
    if (shrink)
      document.querySelectorAll<HTMLElement>('.seat[data-player]').forEach((el) => {
        const from = origins.get(game.players[Number(el.dataset.player)].name)
        const to = el.getBoundingClientRect()
        if (from)
          el.animate(
            [
              {
                translate:
                  from.x -
                  to.x +
                  (from.width - to.width) / 2 +
                  'px ' +
                  (from.y - to.y + (from.height - to.height) / 2) +
                  'px',
              },
              { translate: '0px 0px' },
            ],
            { duration: 380, easing: 'cubic-bezier(.15,.83,.3,1)' },
          )
      })
    return
  }
  leaveStory()
  cutscene()
}

const gameTitle = () =>
  ['dongbei', 'macau', 'perkele', 'korea'].includes(mode) ? tr(modes[mode].title) : tr('Pocket Kings')
const staticLabels = [...document.querySelectorAll('#home,aside,header')].flatMap((root) => {
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT)
  const pairs: [Node, string][] = []
  while (walker.nextNode())
    if (walker.currentNode.textContent.trim())
      pairs.push([walker.currentNode, walker.currentNode.textContent])
  return pairs
})
function setMode() {
  language(zh)
  for (const [node, label] of staticLabels) node.textContent = tr(label)
  for (const el of document.querySelectorAll('header button,#home')) {
    if (!el.hasAttribute('data-label'))
      el.setAttribute('data-label', el.getAttribute('aria-label') || '')
    el.setAttribute('aria-label', tr(el.getAttribute('data-label')))
  }
  document.body.classList.toggle('touring', touring)
  $('#tourInfo').hidden = !touring
  applyScreenTheme()
  document.querySelectorAll('.quip').forEach((el) => el.remove())
  $('.brand span').textContent = gameTitle()
}

function setHome(home: boolean) {
  if (home === atHome()) return
  document.body.classList.toggle('atHome', home)
  applyScreenTheme()
}

// The title screen always uses the garage. Keep the saved table choice separate.
function applyScreenTheme() {
  const home = atHome()
  const theme = home ? 'garage' : mode
  document.body.dataset.mode = theme
  document.title = (home ? tr('Pocket Kings') : gameTitle()) + ' • ' + tr('Texas Hold’em')
  document
    .querySelector('meta[name="theme-color"]')
    .setAttribute('content', theme === 'macau' ? '#23061e' : '#13091c')
  syncAudio()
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
const lineups = Array.from({ length: modes.velvet.names.length / 3 }, (_, i) =>
  modes.velvet.names.slice(i * 3, i * 3 + 3),
)
const savedLineup = Number(localStorage.lineup)
let lineup = lineups[savedLineup] ? savedLineup : 0
function lineupCards() {
  return lineups
    .map((group, i) =>
      button(
        'team' + i,
        '<b>Lineup ' + (i + 1) + '</b><small>' + group.join(' · ') + '</small>',
        'roster' + (i === lineup ? ' chosen' : ''),
      ),
    )
    .join('')
}
function characterIndex(i: number) {
  if (touring && i > 0) return Number(game.players[i].name) - 1
  if (room?.state) {
    if (room.bots[i]) return room.bots.slice(0, i).filter(Boolean).length
    if (fullCast())
      return (
        room.bots.filter(Boolean).length +
        room.bots.slice(0, i).filter((bot, seat) => !bot && seat !== me).length
      )
  }
  const start = mode === 'velvet' && !room?.state && !touring ? lineup * 3 : 0
  return (start + i + maxBots - 1) % maxBots
}
const portrait = (i: number) => characterIndex(i) % 4
function displayName(i: number) {
  if (i === me) return tr('You')
  if (simo() && i === 1) return say('Simo Häyhä', '西莫·海于海')
  const p = game.players[i]
  if (room?.state && !room.bots[i]) return p.name
  return nameOf(mode, characterIndex(i)) || p.name
}
const hit = (i: number, fallback: string) =>
  zh
    ? ['全下！', '下注！', '加码！', '弃了！', '稳了！', '赢了！', '输了！', '赢了！'][i]
    : mode === 'macau'
      ? fallback
      : (modes[mode].hits?.[i] ?? fallback)
const savedBots = Number(localStorage.soloBots)
let soloBots = Number.isInteger(savedBots) && savedBots >= 1 && savedBots <= maxBots ? savedBots : 3
function botSelector() {
  const choices = botNames
    .map(
      (_, i) =>
        '<option value="' +
        (i + 1) +
        '"' +
        (i + 1 === soloBots ? ' selected' : '') +
        '>' +
        (i + 1) +
        '</option>',
    )
    .join('')
  return (
    '<label class="soloCount">Solo bots<select id="soloBots">' +
    choices +
    '</select></label><small id="countHint"></small>'
  )
}
function countHint() {
  $('#countHint').textContent =
    game && game.players.length !== Number(modal.querySelector<HTMLSelectElement>('#soloBots').value) + 1
      ? 'Start a new game to use this table size.'
      : ''
}
const blindLabel = ({ small, big }: Blinds) => fmt(small) + ' / ' + fmt(big)
const startingChips = ({ big }: Blinds) => Math.max(defaultBuyIn, big)
function soloDeal(previous?: ReturnType<typeof deal>) {
  const blinds = readBlinds()
  const count = previous ? previous.players.length - 1 : soloBots
  const next = deal(['You', ...botNames.slice(0, count)], previous, startingChips(blinds), blinds)
  next.botLevel = level
  next.botStyle = style
  return next
}
let game: ReturnType<typeof soloDeal>,
  me = 0,
  room: TableView = null,
  end = 0,
  paused = 0,
  muted = localStorage.mute === 'yes',
  music = localStorage.music ? localStorage.music === 'on' : !muted,
  busy = false
const chip = '<i class="chip"></i>'
const button = (id: string, label: string, style = '', off = false) =>
  '<button id="' + id + '" class="' + style + '" ' + (off ? 'disabled' : '') + '>' + label + '</button>'
function historyPanel() {
  let street = -1,
    html = ''
  for (const entry of game.history || []) {
    if (entry.street !== street) {
      street = entry.street
      html += '<h3>' + streets[street] + '</h3>'
    }
    html +=
      '<div class="record"><span>' +
      safe(displayName(entry.i)) +
      '</span><b>' +
      describe(entry) +
      '</b></div>'
  }
  panel('Hand ' + game.hand, html || 'No actions yet.')
  modal.scrollTop = modal.scrollHeight
}
const syncSwipe = swipeFold(
  $('#hero'),
  $('#hand'),
  () =>
    !atHome() &&
    !$('#controls').inert &&
    !modal.open &&
    !game.result &&
    game.turn === me &&
    !game.players[me].fold &&
    (!room?.state || Date.now() < end),
  () => play('fold'),
  () => tr('Release to fold'),
)
let dealtHand: string | typeof game
function render(repaint = false) {
  const g = game,
    p = g.players[me],
    done = g.result
  $('#hero').classList.remove('flex')
  if (!room?.state) end = Date.now() + (touring ? 860 + Math.random() * 460 : 1500)
  syncSwipe(p.fold)
  const seats = $('#seats')
  if (touring) {
    if (earnProof(tour)) toast(say('Receipt added to notebook', '收据已收入笔记本'))
    checkpoint()
    const n = g.players.filter((p) => p.stack || (!done && p.total)).length
    $('#tourInfo').textContent =
      tour.stage + 1 + '/' + stages + ' · ' + n + say(' left', ' 人') + ' · ' + blindLabel(g.blinds)
  }
  const dealing = drawTable({
    simo: simo(),
    touring,
    korea: mode === 'korea' && !room?.state,
    g,
    me,
    bots: room?.state ? room.bots : undefined,
    displayName,
    portrait: fullCast() ? characterIndex : portrait,
    portraitColumns: fullCast() ? 3 : 2,
    blocked: !!room?.state && (!isHost() || room.ready === false),
    linking: !!room?.state && room.ready === false && isHost(),
    character: (i) => modes.velvet.names[characterIndex(i)],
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
  if (!room?.state && dealing.length === 3) end = Math.max(end + 350, Date.now() + 1850)
  if (!room?.state && dealing.length > 5) end = Math.max(end, Date.now() + 700 + dealing.length * 101)
  dealFX(dealing, !!done || dealtHandChanged)
  feed()
  clock()
  if (touring && !modal.open && dueScene(tour)) {
    const scene = midHand(tour)
    tour.seen = { ...tour.seen, [tour.stage]: true }
    checkpoint()
    panel(scene.title, scene.html)
    // Let the dealer finish while the native modal already holds the hand still.
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
      const delay = dealing.length === 3 ? 1530 : dealing.length > 3 ? 1600 : 450
      modal.style.setProperty('--hold', delay + 'ms')
      modal.classList.add('cutaway')
    }
    if (tour.stage === 2) storyFoley('phone')
  }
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
    impact(
      mode === 'casino'
        ? tr(entry.action).toUpperCase()
        : i === me
          ? hit(1, 'SEND IT!')
          : hit(2, 'OH SHIT!'),
      false,
    )
  else if (i === me && p.fold) impact(hit(3, 'NOPE.'), false)
  else if (i === me && game.board.length >= 3 && category([...p.hole, ...game.board]) >= 3)
    impact(hit(4, 'LOCKED IN'), false)
}
function react(i: number) {
  if (game.result && game.show) return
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
  bubble.lang = zh ? 'zh-CN' : 'en'
  bubble.textContent =
    simo() && i === 1
      ? say('…', '……')
      : dialogue(mode, key, banter[key]?.[idx] || banter.Check[idx], characterIndex(i))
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
  const talkChance = mode === 'casino' ? 0.32 : mode === 'garage' ? 0.54 : mode === 'velvet' ? 0.68 : 0.8
  if (game.result || Math.random() < talkChance) react(i)
}, 100)
function close() {
  replay = undefined
  if (connecting && !room) {
    peer?.destroy()
    peer = null
    connecting = false
  }
  if (paused && !atHome()) {
    end += Date.now() - paused
    paused = 0
  }
  roomTone(false)
  modal.close()
  modal.classList.remove('cinema', 'cutaway')
  updateHome()
  modal.classList.remove('sizing')
  updateChat()
}
function panel(title: string, body: string, pause = true) {
  if (game && !room?.state && pause && !paused) paused = Date.now()
  modal.classList.remove('sizing')
  modal.classList.remove('cutaway')
  modal.innerHTML =
    button('close', '×', 'close') +
    '<h2 tabindex="-1" id="panelTitle" autofocus>' +
    title +
    '</h2>' +
    body
  $('#close').setAttribute('aria-label', 'Close')
  translatePanel(modal)
  modal.classList.toggle('book', !!modal.querySelector('.novel'))
  const reading = !!modal.querySelector('.reader')
  modal.classList.toggle('cinema', reading)
  roomTone(
    reading,
    !!modal.querySelector('.memory') && !['phone', 'call', 'home'].includes(replay ?? tour.memory),
  )
  modal.setAttribute('aria-labelledby', 'panelTitle')
  const oldFocus = modal.contains(document.activeElement)
  if (!modal.open) modal.showModal()
  if (!oldFocus || document.activeElement === modal || document.activeElement === document.body)
    $('#panelTitle').focus({ preventScroll: true })
  modal.scrollTop = 0
  for (const field of modal.querySelectorAll('.localBlinds input'))
    field.addEventListener('input', () => {
      $('#saveBlinds').textContent = tr('Save')
    })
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
    field('smallBlind', 'Small blind', blinds.small) +
    field('bigBlind', 'Big blind', blinds.big) +
    '</div><p id="blindError" role="alert"></p>'
  )
}
function localFields(blinds: Blinds) {
  return (
    '<div class="localBlinds">' +
    blindFields(blinds) +
    '<div class="row">' +
    button('resetBlinds', 'Reset') +
    button('saveBlinds', 'Save') +
    '</div></div>'
  )
}
function commitBlinds() {
  const blinds = { small: $('#smallBlind').valueAsNumber, big: $('#bigBlind').valueAsNumber }
  const error = $('#blindError')
  if (!validBlinds(blinds)) {
    error.textContent = tr(
      'Use whole chips from 1 to 1,000,000. The big blind must exceed the small blind.',
    )
    error.closest('details')?.setAttribute('open', '')
    error.scrollIntoView({ block: 'nearest' })
    return
  }
  if (!saveBlinds(blinds)) {
    error.textContent = tr('Could not save. Check your browser storage settings.')
    return
  }
  error.textContent = ''
  if (room && !room.state && isHost() && blindLabel(blinds) !== blindLabel(room.blinds))
    request('setBlinds', { blinds })
  return blinds
}
function rules(blinds: Blinds) {
  return (
    '<div class="guide"><h3>Win the pot</h3><p>Make the best five-card hand from your two cards and the five on the table, or get everyone else to fold.</p>' +
    '<h3>Before the deal</h3><p>The dealer button rotates each hand. The small blind posts ' +
    fmt(blinds.small) +
    ' and the big blind posts ' +
    fmt(blinds.big) +
    '. With two players, the dealer posts the small blind.</p>' +
    '<h3>Your turn</h3><p>Check for free, call to match, or bet or raise to increase the price. Tap Fold or swipe your cards up to fold.</p>' +
    '<p>Solo play is untimed. In multiplayer, after 30 seconds you check if possible or fold.</p>' +
    '<details><summary>Hand rankings</summary><ol>' +
    [...hands]
      .reverse()
      .map((hand) => '<li>' + hand + '</li>')
      .join('') +
    '</ol></details></div>'
  )
}
function settingsPanel(blinds: Blinds) {
  const section = (id: string, title: string, value: string, body: string) =>
    '<details name="preferences" id="' +
    id +
    '"><summary>' +
    title +
    '<small>' +
    value +
    '</small></summary>' +
    body +
    '</details>'
  panel(
    'Settings',
    '<div id="preferences"><label class="soloCount">Language<select id="language"><option value="en">English</option><option value="zh">简体中文</option></select></label>' +
      section('styleChoice', 'Table style', modes[mode].title, modeCards()) +
      button('settingsSound', 'Sound effects<b>' + (muted ? 'Off' : 'On') + '</b>') +
      button('settingsMusic', 'Background music<b>' + (music ? 'On' : 'Off') + '</b>') +
      (room?.state && !isHost()
        ? '<small class="scope">Bots · ' +
          botLevel(game.botLevel) +
          ' · ' +
          botStyle(game.botStyle) +
          ' (host setting)</small>'
        : botControls(
            room?.state ? botLevel(game.botLevel) : level,
            room?.state ? botStyle(game.botStyle) : style,
          )) +
      (!room?.state
        ? '<h3>Solo game</h3>' +
          botSelector() +
          section('lineupChoice', 'Choose opponents', 'Lineup ' + (lineup + 1), lineupCards())
        : '') +
      '<div class="stakeHeader"><h3>Blinds</h3>' +
      button('resetBlinds', 'Reset to ' + blindLabel(defaultBlinds)) +
      '</div>' +
      blindFields(blinds) +
      '<small class="scope">' +
      (room?.state
        ? 'For your next solo hand or new room. This table keeps its blinds.'
        : 'Applies to your next solo hand and rooms you host.') +
      '</small>' +
      (canUpdate
        ? button('updateApp', 'Update App') +
          '<small class="scope" id="updateStatus" role="status"></small>'
        : '') +
      '</div><div class="saveBar">' +
      button('close2', 'Cancel') +
      button('saveBlinds', 'Save', 'primary') +
      '</div>',
  )
  modal.querySelector<HTMLSelectElement>('#language').value = zh ? 'zh' : 'en'
  $('#settingsMusic').setAttribute('aria-pressed', String(music))
  $('#settingsSound').setAttribute('aria-pressed', String(!muted))
  const selector = modal.querySelector<HTMLSelectElement>('#soloBots')
  if (selector) {
    $('#lineupChoice').hidden = mode !== 'velvet'
    countHint()
    selector.onchange = countHint
  }
  for (const item of modal.querySelectorAll('.modeCard,.roster'))
    item.setAttribute('aria-pressed', String(item.classList.contains('chosen')))
}
function chooseSetting(button: HTMLButtonElement) {
  const section = button.closest('details')
  for (const item of section.querySelectorAll('button')) {
    item.classList.toggle('chosen', item === button)
    item.setAttribute('aria-pressed', String(item === button))
  }
  const style = button.id.startsWith('mode-')
  const id = button.id.slice(5)
  section.querySelector('summary small').textContent = style
    ? tr(modes[id].title)
    : 'Lineup ' + (Number(button.id.slice(-1)) + 1)
  if (style && $('#lineupChoice')) $('#lineupChoice').hidden = id !== 'velvet'
  section.open = false
  section.querySelector('summary').focus()
}
function applySettings() {
  const nextMode = modal.querySelector('.modeCard.chosen').id.slice(5)
  const team = modal.querySelector('.roster.chosen')
  const nextLineup = team ? Number(team.id.slice(-1)) : lineup
  const nextBots = Number(modal.querySelector<HTMLSelectElement>('#soloBots')?.value ?? soloBots)
  const nextLevel = selectedLevel()
  const nextStyle = selectedStyle()
  const nextMusic = $('#settingsMusic').getAttribute('aria-pressed') === 'true'
  const nextMute = $('#settingsSound').getAttribute('aria-pressed') === 'false'
  const nextLang = modal.querySelector<HTMLSelectElement>('#language').value
  const changed = nextMode !== mode || nextLineup !== lineup || zh !== (nextLang === 'zh')
  try {
    localStorage.language = nextLang
    localStorage.botLevel = nextLevel
    localStorage.botStyle = nextStyle
    localStorage.mode = nextMode
    localStorage.lineup = String(nextLineup)
    localStorage.soloBots = String(nextBots)
    localStorage.music = nextMusic ? 'on' : 'off'
    localStorage.mute = nextMute ? 'yes' : 'no'
  } catch {
    $('#blindError').textContent = tr('Could not save. Check your browser storage settings.')
    return
  }
  language(nextLang === 'zh')
  level = nextLevel
  style = nextStyle
  if (room?.state && isHost() && (game.botStyle !== style || game.botLevel !== level))
    request('setBotStyle', { style, level })
  else if (game && !room?.state) {
    game.botStyle = style
    game.botLevel = level
  }
  lineup = nextLineup
  soloBots = nextBots
  muted = nextMute
  music = nextMusic
  if (changed || (game && !room?.state)) {
    mode = nextMode
    setMode()
    $('#deskChat').replaceChildren()
    if (game && !atHome()) {
      const keep = end
      render(true)
      end = keep
    }
  } else syncAudio()
  unlock()
  close()
}
function gameMenu() {
  if (touring) {
    panel(
      tr('Story Mode'),
      '<div id="pauseMenu">' +
        button('close2', 'Resume', 'primary') +
        button('chapter', 'Back to story') +
        button('history', 'Hand history') +
        button('help', 'How to play') +
        button('mainMenu', 'Main menu') +
        '</div>',
    )
    return
  }
  const shared = !!room?.state
  panel(
    gameTitle(),
    '<div id="pauseMenu"><div class="menuMeta">' +
      (shared ? 'Room ' + safe(room.code) : 'Solo') +
      ' · Hand ' +
      game.hand +
      ' · Blinds ' +
      blindLabel(game.blinds) +
      '</div>' +
      button('close2', 'Resume', 'primary') +
      (shared && game.bank ? button('ledger', 'Table bank') : '') +
      button('wifi2', room ? 'Room ' + safe(room.code) : 'Local Multiplayer') +
      '<div class="menuPair">' +
      button('history', 'Hand history') +
      button('help', 'How to play') +
      '</div>' +
      button('settings', 'Settings') +
      (!shared
        ? '<div class="menuPair">' +
          button('mainMenu', 'Main menu') +
          button('quitGame', 'Quit Game') +
          '</div>'
        : button('quitGame', 'Quit Game')) +
      '</div>',
  )
}
function menuBack() {
  modal
    .querySelector('h2')
    .insertAdjacentHTML('beforebegin', button('returnMenu', '‹', 'close menuBack'))
  $('#returnMenu').setAttribute('aria-label', 'Back to game menu')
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
    $('#confirm').textContent = tr(n === o.max ? 'All in' : label) + ' ' + fmt(n)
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
// A deal in flight has screen coordinates from the previous orientation.
matchMedia('(orientation: landscape)').addEventListener('change', () => dealFX([], true))
const desktop = matchMedia('(min-width: 1000px) and (min-height: 600px) and (min-aspect-ratio: 6/5)')
const safe = (s: unknown) => String(s ?? '').replace(/[<>&"']/g, (x) => '&#' + x.charCodeAt(0) + ';')
function feed() {
  if (!game || atHome() || !desktop.matches) {
    updateChat()
    return
  }
  const g = game
  $('#tableMode').textContent = room?.state
    ? 'Room ' + room.code + ' · ' + room.names.length + ' seats'
    : 'Solo'
  $('#tableMode').textContent += ' · Blinds ' + blindLabel(g.blinds)
  $('#deskLevel').textContent = botLevel(g.botLevel)
  $('#deskStyle').textContent = botStyle(g.botStyle)
  $('#deskTheme').textContent = modes[mode].title
  $('#deskRoom').textContent = room ? 'Room ' + room.code : 'Local Multiplayer'
  for (const id of ['tableMode', 'deskLevel', 'deskStyle', 'deskTheme', 'deskRoom'])
    $('#' + id).textContent = tr($('#' + id).textContent)
  drawFeed(g, displayName)
  $('#feed').scrollTop = $('#feed').scrollHeight
  updateChat()
}
function chatForm() {
  return (
    '<div class="messages" role="log" aria-live="polite"></div><div class="quick">' +
    quick(mode)
      .map((text, i) => button('say' + i, text))
      .join('') +
    '</div><form class="compose"><input aria-label="Chat message" placeholder="Say something…" maxlength="180" autocomplete="off" required><button aria-label="Send message" type="submit">➤</button></form>'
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
  if (active && !$('#deskChat form')) {
    $('#deskChat').innerHTML = chatForm()
    translatePanel($('#deskChat'))
  }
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
      name.textContent = msg.name
      line.append(name, document.createTextNode(msg.text))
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
  const blinds = game?.blinds ?? readBlinds()
  const count = game ? game.players.length - 1 : soloBots
  $('#homeStakes').textContent =
    (game ? 'Hand ' + game.hand : count + (count === 1 ? ' bot' : ' bots')) +
    ' · ' +
    fmt(game ? game.players[0].stack : startingChips(blinds)) +
    ' chips · Blinds ' +
    blindLabel(blinds)
  if (zh)
    $('#homeStakes').textContent =
      (game ? '第 ' + game.hand + ' 手' : count + ' 位电脑对手') +
      ' · ' +
      fmt(game ? game.players[0].stack : startingChips(blinds)) +
      ' 筹码 · 盲注 ' +
      blindLabel(blinds)
  if (game) $('#newGame').textContent = tr('New Game')
  $('#story').hidden = !!room
  $('#story').textContent =
    tr('Story Mode') + '  ·  ' + (tour.stage === stages ? '★' : tour.stage + 1 + ' / ' + stages)
  $('#playSolo').textContent = game ? tr('Resume') : say('Solo game', '单人游戏')
  $('#newGame').hidden = !game
  $('#homeLocal').textContent = tr(room?.code ? 'Room ' + room.code : 'Local Multiplayer')
}
function startSolo() {
  setHome(false)
  close()
  game = soloDeal()
  render()
}
function fresh() {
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
  const lan =
    location.protocol === 'pocket:' || location.hostname.endsWith('github.io')
      ? ''
      : button('lan', 'Use local Node server')
  panel(
    'Local Multiplayer',
    '<div id="multiplayer"><div class="menuPair switches">' +
      button('hostTab', 'Host') +
      button('joinTab', 'Join') +
      '</div>' +
      '<label>Nickname<input placeholder="Optional" autocomplete="nickname" maxlength="10" id="name"></label>' +
      '<div id="hostOptions">' +
      localFields(readBlinds()) +
      button('host', 'Create room', 'primary') +
      '<p>Share your code, add bots and choose the buy-in before dealing.</p></div>' +
      '<div id="joinOptions" hidden><label>Room code<input id="code" placeholder="7 characters" autocapitalize="characters" autocorrect="off" maxlength="7"></label>' +
      button('join', 'Join room', 'primary') +
      button('manualJoin', 'Pair with an invite') +
      '</div>' +
      '<p id="error" role="status"></p><small>Join the same Wi-Fi or phone hotspot. Room codes need internet and may use a relay. For offline play, exchange an invite.</small>' +
      lan +
      '</div>',
  )
  multiplayerTab(false)
}
function multiplayerTab(join: boolean) {
  if (connecting && !room) {
    peer?.destroy()
    peer = null
    connecting = false
  }
  $('#error').textContent = ''
  $('#hostTab').setAttribute('aria-pressed', String(!join))
  $('#joinTab').setAttribute('aria-pressed', String(join))
  $('#hostOptions').hidden = join
  $('#joinOptions').hidden = !join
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
    () => {
      if (peer !== instance) return
      if (room?.state) {
        dealFX([], true)
        game = undefined
        setHome(true)
      }
      fresh()
      panel(
        'Host disconnected',
        '<p>The host connection was lost before backup links were available. Ask the host for a new code.</p>' +
          button('close2', 'OK', 'primary'),
      )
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
        if (peer === session && connecting && signalStatus === 'Connecting…')
          status(
            'Still connecting. Keep the host open and check mobile data and local network access on both phones.',
          )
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
        safe(name) + (i === me ? ' · You' : '') + (bot ? ' · BOT' : '') + (retired ? ' · Left' : '')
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
        ' left · ' +
        rebuys +
        (rebuys === 1 ? ' rebuy' : ' rebuys') +
        '<br>' +
        fmt(paid) +
        ' total in' +
        '</small></div>' +
        result +
        '</div>'
      )
    })
    .join('')
  panel(
    final ? 'Final balances' : 'Table bank',
    '<section id="accounts"><p>Buy-in · ' +
      fmt(bank.buyIn) +
      (bank.cents ? ' = ' + euros(bank.cents) : '') +
      '</p>' +
      list +
      '<p>' +
      (game.result
        ? 'Net = chips left − initial buy-in − all rebuys.'
        : 'Net balances appear after this hand.') +
      '</p>' +
      (bank.cents && rows.some((r) => r.bot)
        ? '<p>' + 'Includes bots. Human totals may not balance.' + '</p>'
        : '') +
      (final
        ? button('solo', 'Leave table', 'primary')
        : (game.result && !bank.ending && !game.players[me].stack
            ? button('rebuy', 'Rebuy ' + fmt(bank.buyIn), 'primary')
            : '') +
          (bank.ending
            ? '<p>' + 'Last hand in progress' + '</p>'
            : isHost()
              ? button('endAsk', 'End session')
              : '') +
          button('close2', 'Back to game')) +
      '</section>',
  )
}
function lobby() {
  const seats = room.names
    .map(
      (n, i) =>
        '<div class="playerLine"><span>' +
        safe(room.bots[i] ? nameOf(mode, room.bots.slice(0, i).filter(Boolean).length) : n) +
        '</span><b>' +
        (room.bots[i] ? 'BOT' : i === (room.hostIndex ?? 0) ? 'HOST' : '') +
        (i === room.me ? ' · YOU' : '') +
        '</b></div>',
    )
    .join('')
  const host = isHost(),
    playing = !!room.state
  const controls =
    !host || playing
      ? ''
      : '<details id="hostStakes"><summary>' +
        'Edit blinds' +
        '</summary>' +
        localFields(room.blinds) +
        '</details>' +
        botControls(selectedLevel(), selectedStyle()) +
        '<div class="bankFields"><label>Buy-in · ' +
        'chips' +
        '<input id="buyIn" type="number" inputmode="numeric" min="' +
        room.blinds.big +
        '" max="1000000" step="1" value="' +
        safe(modal.querySelector<HTMLInputElement>('#buyIn')?.value ?? startingChips(room.blinds)) +
        '"></label><label>' +
        '€ per buy-in' +
        '<input id="cash" inputmode="decimal" placeholder="' +
        'Optional' +
        '" value="' +
        safe(modal.querySelector<HTMLInputElement>('#cash')?.value ?? '') +
        '"></label></div><div class="row">' +
        button('addBot', '+ Add bot', '', room.names.length >= maxSeats) +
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
      : '<p>Connected · ' +
        (playing ? 'Chat stays at this table.' : 'Waiting for host to deal.') +
        '</p>'
    : '<p>' + safe(room.addresses.join(' ')) + '</p>'
  const invite =
    room.peer && host && (!playing || (room.state.result && !room.state.bank?.ending))
      ? button('invite', 'Create offline invite')
      : ''
  panel(
    'Room ' + safe(room.code),
    '<div class="rosterList">' +
      seats +
      '</div>' +
      '<p id="roomBlinds">' +
      room.names.length +
      ' seated · Blinds · ' +
      blindLabel(room.blinds) +
      '</p>' +
      info +
      (room.hostOnly
        ? '<p>Guests are connected through the host. Keep the host open. Automatic host transfer is unavailable.</p>'
        : '') +
      controls +
      (playing && game.bank ? button('ledger', 'Table bank') : '') +
      invite +
      button('roomChat', 'Table chat') +
      button('solo', 'Leave table'),
  )
  updateChat()
}
function applyRoom(data: TableView) {
  const before = room
  const changed =
    JSON.stringify([
      room?.names,
      room?.bots,
      room?.hostIndex,
      room?.ready,
      room?.hostOnly,
      room?.blinds,
    ]) !==
    JSON.stringify([data.names, data.bots, data.hostIndex, data.ready, data.hostOnly, data.blinds])
  me = data.state ? data.me : 0
  room = data
  if (!before?.names) keepAwake()
  updateChat()
  if (!data.state) {
    if (changed && before?.peer && before.hostIndex !== data.hostIndex) signalStatus = ''
    if (!before?.names || (changed && modal.open && $('#roomBlinds'))) lobby()
    return
  }
  setHome(false)
  paused = 0
  end = Date.now() + data.left
  const handChanged = !before?.state || game.hand !== data.state.hand
  const transfer = before?.hostIndex !== data.hostIndex
  const bankChanged = before?.state?.bank?.ending !== data.state.bank?.ending
  if (
    handChanged ||
    game.rev !== data.state.rev ||
    game.botLevel !== data.state.botLevel ||
    game.botStyle !== data.state.botStyle ||
    changed ||
    bankChanged
  ) {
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
    if (bankChanged && game.bank?.ending) toast('Last hand · settling after payout')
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
      panel('Reconnecting…', '<p>Check your Wi-Fi connection.</p>' + button('solo', 'Leave table'))
  } finally {
    busy = false
  }
}
setInterval(() => {
  if (room && !room.peer) request('poll')
}, 650)
function syncAudio() {
  const style = document.body.dataset.mode
  setAudio(!muted, music ? (['garage', 'korea', 'yacht'].includes(style) ? 'casino' : style) : '')
  $('#sound').classList.toggle('muted', muted && !music)
}
document.onclick = (e) => {
  if (!(e.target instanceof Element)) return
  const b = e.target.closest('button')
  if (!b) return
  if (b.matches('.modeCard,.roster')) return chooseSetting(b)
  if (b.id.startsWith('say')) {
    request('chat', { text: quick(mode)[+b.id.slice(-1)] })
    return
  }
  unlock()
  if (
    !modal.classList.contains('cinema') &&
    !['sound', 'fold', 'call', 'confirm', 'next'].includes(b.id)
  )
    clickSound()
  switch (b.id) {
    case 'story':
    case 'chapter':
      cutscene()
      break
    case 'replayMemory':
      replay = 'rain'
      cutscene()
      break
    case 'memoryNext':
    case 'memoryOther':
    case 'skipMemory': {
      const moment = replay ?? tour.memory
      if (!moment) break
      const next = b.id === 'skipMemory' ? 'end' : nextMoment(moment, Number(b.id === 'memoryOther'))
      if (replay) {
        replay = next === 'end' ? undefined : next
        cutscene()
        break
      }
      if (next === 'end') {
        delete tour.memory
        tour.page = -1
      } else tour.memory = next
      checkpoint()
      cutscene()
      break
    }
    case 'keepTape':
      tour.keptTape = true
      checkpoint()
      panel(
        say('Side A', 'A 面'),
        '<article class="novel reader dark"><div class="chapter">' +
          say('00:29  /  00:30', '00:29  /  00:30') +
          '</div><section><blockquote>' +
          say(
            'One second of tape left. A laugh. Then, very close to the microphone, “He still keeps it where I put it.”',
            '还剩一秒。她笑了。然后贴着话筒说：“这孩子，还放在我搁的老地方。”',
          ) +
          '</blockquote><div class="choices">' +
          button('close2', say('Keep the tape', '收好磁带'), 'primary') +
          '</div></section></article>',
      )
      break
    case 'resetStory':
      panel(
        say('Reset story?', '重置故事？'),
        '<p>' +
          say(
            'Start over in Helsinki? This permanently deletes your story hand, choices, receipts and progress on this device. Solo games and settings stay saved.',
            '从赫尔辛基重新开始？这将永久删除本机的故事牌局、选择、收据和进度。单人牌局和设置会保留。',
          ) +
          '</p>' +
          button('chapter', 'Cancel', 'primary') +
          button('confirmStoryReset', say('Reset story', '重置故事')),
      )
      break
    case 'confirmStoryReset':
      try {
        localStorage.removeItem('tourV1')
      } catch {
        panel(
          say('Could not reset story', '无法重置故事'),
          button('chapter', 'Back to story', 'primary'),
        )
        break
      }
      tour = newJourney()
      if (touring) leaveStory()
      else updateHome()
      cutscene()
      break
    case 'notes':
      panel(say('Notebook', '笔记本'), notebook(tour))
      break
    case 'prevPage':
    case 'turnPage':
      tour.page = b.id === 'turnPage' ? (tour.page ?? 0) + 1 : (tour.page ?? 2) - 1
      checkpoint()
      cutscene()
      break
    case 'path0':
    case 'path1':
      if (lockChoice(tour, b.id === 'path0' ? 0 : 1)) checkpoint()
      cutscene()
      break
    case 'enterTour':
      if (touring) close()
      else enterStory()
      break
    case 'tourDone':
      tour.page = 0
      checkpoint()
      close()
      break
    case 'playSolo':
      if (!game) startSolo()
      else {
        setHome(false)
        close()
        render(true)
      }
      break
    case 'mainMenu':
      if (touring) {
        leaveStory()
        break
      }
      if (!room?.state) {
        dealFX([], true)
        setHome(true)
        close()
      }
      break
    case 'quitGame':
      panel(
        'Quit game?',
        (room?.state
          ? '<p>Leave this table and return to the main menu? This won’t settle the table bank.</p>'
          : '<p>Your solo game and chip stacks will be lost. Your settings will stay saved.</p>') +
          button('confirmQuit', 'Quit Game', 'primary') +
          button('returnMenu', 'Cancel'),
      )
      break
    case 'confirmQuit':
      dealFX([], true)
      game = undefined
      dealtHand = undefined
      paused = 0
      setHome(true)
      if (room?.state) fresh()
      else close()
      break
    case 'newGame':
      if (!room?.state)
        panel(
          'New game?',
          '<p>' +
            'Your current solo game will end. Start again with ' +
            soloBots +
            (soloBots === 1 ? ' bot' : ' bots') +
            ', ' +
            fmt(startingChips(readBlinds())) +
            ' chips and blinds of ' +
            blindLabel(readBlinds()) +
            '?' +
            '</p>' +
            button('confirmNew', 'New Game', 'primary') +
            button('close2', 'Cancel'),
        )
      break
    case 'confirmNew':
      if (!room?.state) startSolo()
      break
    case 'homeSettings':
    case 'settings':
      settingsPanel(readBlinds())
      if (b.id === 'settings') menuBack()
      break
    case 'resetBlinds':
      $('#smallBlind').value = String(defaultBlinds.small)
      $('#bigBlind').value = String(defaultBlinds.big)
      $('#blindError').textContent = ''
      $('#saveBlinds').textContent = tr('Save')
      break
    case 'saveBlinds': {
      const standalone = !modal.querySelector('.localBlinds')
      const blinds = commitBlinds()
      if (!blinds) break
      if (standalone) applySettings()
      else {
        const save = $('#saveBlinds')
        if (save) save.textContent = tr('Saved')
      }
      break
    }
    case 'menu':
    case 'returnMenu':
      if (connecting && !room) {
        peer?.destroy()
        peer = null
        connecting = false
      }
      gameMenu()
      break
    case 'history':
      historyPanel()
      menuBack()
      break
    case 'homeHelp':
    case 'deskHelp':
    case 'help':
      panel('How to play', rules(game?.blinds ?? readBlinds()))
      if (b.id === 'help') menuBack()
      break
    case 'close2':
      if ($('#returnMenu') && $('#preferences')) {
        gameMenu()
        break
      }
      close()
      break
    case 'close':
      close()
      break
    case 'updateApp':
      void updateApp(b, $('#updateStatus'))
      break
    case 'reloadApp':
      location.reload()
      break
    case 'settingsMusic':
    case 'settingsSound': {
      const enabled = b.getAttribute('aria-pressed') !== 'true'
      b.setAttribute('aria-pressed', String(enabled))
      b.querySelector('b').textContent = tr(enabled ? 'On' : 'Off')
      break
    }
    case 'sound':
      if (muted && !music) {
        muted = localStorage.lastMix === 'music'
        music = localStorage.lastMix !== 'effects'
      } else {
        localStorage.lastMix = muted ? 'music' : music ? 'both' : 'effects'
        muted = true
        music = false
      }
      localStorage.mute = muted ? 'yes' : 'no'
      localStorage.music = music ? 'on' : 'off'
      syncAudio()
      unlock()
      break
    case 'homeLocal':
    case 'wifi':
    case 'wifi2':
    case 'deskRoom':
      if (touring) break
      room ? lobby() : localMultiplayer()
      if (b.id === 'wifi2' && !room) menuBack()
      break
    case 'hostTab':
    case 'joinTab':
      multiplayerTab(b.id === 'joinTab')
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
          'Rebuy?',
          '<p>' +
            fmt(buyIn) +
            ' chips' +
            (cents ? ' · ' + euros(cents) : '') +
            '<br>' +
            'Deducted from your final balance.' +
            '</p>' +
            button('borrow', 'Confirm rebuy', 'primary') +
            button('close2', 'Cancel'),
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
        'End session?',
        '<p>' +
          (game.result
            ? 'Show final net balances to everyone.'
            : 'Finish the current hand, then show final balances to everyone.') +
          '</p>' +
          button('finishSession', 'Confirm end', 'primary') +
          button('ledger', 'Cancel'),
      )
      $('#finishSession').dataset.hand = String(game.hand)
      break
    case 'start': {
      if ($('#hostStakes')?.hasAttribute('open') && !commitBlinds()) break
      const buyIn = Number(modal.querySelector<HTMLInputElement>('#buyIn').value)
      const cash = modal.querySelector<HTMLInputElement>('#cash').value.trim().replace(',', '.') || '0'
      const cents = Math.round(Number(cash) * 100)
      if (!Number.isInteger(buyIn) || buyIn < room.blinds.big || buyIn > 1000000)
        return toast('Enter whole chips · ' + fmt(room.blinds.big) + '–1,000,000')
      if (!/^\d+(?:\.\d{1,2})?$/.test(cash) || cents > 100000000)
        return toast('Enter a euro amount up to €1,000,000')
      request('start', { buyIn, cents, level: selectedLevel(), style: selectedStyle() })
      break
    }
    case 'addBot':
    case 'removeBot':
      request(b.id)
      break
    case 'solo':
      if (room?.state) {
        dealFX([], true)
        game = undefined
        setHome(true)
      }
      fresh()
      break
    case 'next':
      if (touring) {
        nextStory()
        break
      }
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
document.addEventListener('keydown', (e) => {
  if (
    !desktop.matches ||
    modal.open ||
    atHome() ||
    e.repeat ||
    e.altKey ||
    e.ctrlKey ||
    e.metaKey ||
    e.target instanceof HTMLInputElement ||
    e.target instanceof HTMLTextAreaElement
  )
    return
  const id = ({ f: 'fold', c: 'call', r: 'raise', n: 'next', Escape: 'menu' } as Record<string, string>)[
    e.key
  ]
  if (!id) return
  const action = document.getElementById(id)
  if (action && !action.closest('[inert]')) {
    e.preventDefault()
    action.click()
  }
})
document.oncontextmenu = document.ondragstart = () => false
setMode()
updateHome()
if (sessionStorage.table) {
  room = JSON.parse(sessionStorage.table)
  request('poll')
}
