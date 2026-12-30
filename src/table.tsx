import { tr, say } from './lang.ts'
import { moveFX, burst } from './fx.ts'
import { useState, useEffect } from 'preact/hooks'
import { cardSound, cue } from './sound.ts'
import { defaultBuyIn } from './blinds.ts'
import { canContinue, ended } from './bank.ts'
import { createPortal, render } from 'preact'
import {
  bestFive,
  decidingKicker,
  category,
  callCost,
  handNet,
  showdown,
  hands,
  options,
  pot,
  suits,
  type Game,
  type Action,
} from './poker.ts'

export const fmt = (n: number) => n.toLocaleString('en-US')
export const streets = ['Pre-flop', '', '', 'Flop', 'Turn', 'River']
export function describe(entry?: Action) {
  if (!entry) return ''
  const { action, amount, allIn } = entry
  return (
    tr(action === 'Raise' ? 'Raise to' : action) +
    (amount ? ' ' + fmt(amount) : '') +
    (allIn ? ' · ' + tr('All in') : '')
  )
}
interface TableProps {
  revealDelay: number
  korea?: boolean
  g: Game
  me: number
  bots?: boolean[]
  blocked: boolean
  linking: boolean
  displayName: (i: number) => string
  portrait: (i: number) => number
  portraitColumns: number
  character: (i: number) => string
}
const suitPaths = [
  'M20 1C15 9 2 15 2 25C2 34 14 36 18 28Q18 35 12 39H28Q22 35 22 28C26 36 38 34 38 25C38 15 25 9 20 1Z',
  'M20 38C15 31 1 23 1 12C1 1 15 -2 20 9C25 -2 39 1 39 12C39 23 25 31 20 38Z',
  'M14 18A10 10 0 1 1 26 18A9 9 0 1 1 22 29Q22 35 28 39H12Q18 35 18 29A9 9 0 1 1 14 18Z',
  'M20 0L35 20L20 40L5 20Z',
]
function HoleCard({ value }: { value: string }) {
  const rank = value[0] === 'T' ? '10' : value[0]
  const suit = Number(value[1])
  const pip = (
    <svg aria-hidden="true" viewBox="0 0 40 40">
      <path d={suitPaths[suit]} />
    </svg>
  )
  const corner = (
    <div class="corner">
      {rank}
      {pip}
    </div>
  )
  return (
    <div data-c={value} aria-label={rank + suits[suit]} class={'card hole' + (suit % 2 ? ' red' : '')}>
      {corner}
      <div class="emblem">{pip}</div>
      {corner}
    </div>
  )
}
function Card({ value: c }: { value?: string | null }) {
  if (c === null) return <div class="card back">♠</div>
  if (!c) return <div class="card empty" />
  return (
    <div data-c={c} class={'card ' + ('13'.includes(c[1]) ? 'red' : '')}>
      <span>{c[0] === 'T' ? '10' : c[0]}</span>
      <strong>{suits[Number(c[1])]}</strong>
    </div>
  )
}
// Square-root scaling keeps short stacks visible as the table grows.
export function Balance({ chips, unit = defaultBuyIn }: { chips: number; unit?: number }) {
  const layers = Math.min(9, Math.ceil(Math.sqrt((chips / unit) * 20)))
  return (
    <b class="balance">
      {chips > 0 && (
        <svg class="bankroll" viewBox="0 0 24 24" aria-hidden="true">
          {Array.from({ length: layers }, (_, i) => (
            <g key={i} transform={`translate(0 ${19 - i * 1.85})`}>
              <ellipse cx="12" cy="1" rx="11" ry="3.6" fill="#864112" />
              <path d="M1 0v1q11 6 22 0V0" fill="#f3a332" />
              <path d="M4 1v1.3M12 2.5V4M20 1v1.3" stroke="#fff1b1" stroke-width="2.6" />
            </g>
          ))}
          <g transform={`translate(0 ${19 - (layers - 1) * 1.85})`}>
            <ellipse cx="12" rx="11" ry="3.7" fill="#ffda74" />
            <ellipse cx="12" rx="7" ry="2.1" fill="#cc741e" />
            <ellipse cx="12" rx="5.6" ry="1.45" fill="#ffebaa" />
          </g>
        </svg>
      )}
      {fmt(chips)}
    </b>
  )
}

function Markers({ g, i }: { g: Game; i: number }) {
  const disc = (label: string, title: string) => (
    <span class={'disc ' + label} role="img" aria-label={title} title={title}>
      {label}
    </span>
  )
  if (![g.button, g.sb, g.bb].includes(i)) return null
  return (
    <span class="positions">
      {g.button === i && disc('D', 'Dealer')}
      {g.sb === i && disc('SB', 'Small blind · ' + fmt(g.blinds.small))}
      {g.bb === i && disc('BB', 'Big blind · ' + fmt(g.blinds.big))}
    </span>
  )
}
// Left half of the rail, from the local seat towards the dealer's end.
// The right side mirrors these anchors. Even tables have a seat at the head.
const rail: Record<number, [number, number][]> = {
  5: [
    [14, 58],
    [23, 13],
  ],
  6: [
    [14, 59],
    [15, 21],
  ],
  7: [
    [15, 64],
    [11, 39],
    [26, 12],
  ],
  8: [
    [15, 64],
    [11, 39],
    [18, 15],
  ],
  9: [
    [15, 65],
    [11, 46],
    [12, 27],
    [32, 10],
  ],
  10: [
    [15, 65],
    [11, 46],
    [12, 27],
    [22, 9],
  ],
}
function railPosition(count: number, offset: number) {
  if (!rail[count]) return {}
  const [x, y] = rail[count][Math.min(offset, count - offset) - 1] ?? [50, 7]
  const side = Math.sign(count / 2 - offset)
  // Middle seats have less room to lean in alongside the community cards.
  const besideBoard = y >= 36 && y < 55
  const shoulder = y < 20 && side !== 0
  const leanX = besideBoard || y >= 55 ? 1.4 : shoulder ? (count === 10 ? 5 : 4) : 3
  const leanY = shoulder ? 2 : y < 20 ? 5 : y < 36 ? -1 : y >= 55 ? -2 : 0
  return {
    '--seat-x': (side < 0 ? 100 - x : x) + '%',
    '--seat-y': y + '%',
    '--lean-x': side * leanX + 'cqw',
    '--lean-y': leanY + 'cqh',
    '--zoom': besideBoard ? 1.22 : y >= 55 || count >= 9 ? 1.24 : 1.32,
    '--inside': side < 0 ? '25%' : '75%',
    '--outside': side < 0 ? '82%' : '18%',
  }
}
function Seat({
  table: t,
  i,
  entry,
  rank,
  focus,
  winner,
}: {
  table: TableProps
  i: number
  entry?: Action
  rank?: string
  focus: boolean
  winner: boolean
}) {
  const { g, me } = t,
    v = g.players[i],
    avatar = t.portrait(i),
    columns = t.portraitColumns,
    step = 100 / (columns - 1)
  const offset = (i - me + g.players.length) % g.players.length
  const pos = g.players.length === 2 ? 2 : g.players.length === 3 && offset === 2 ? 3 : offset
  const live = !g.result && !v.fold && v.bet > 0
  const art = t.character(i).toLowerCase().replaceAll(' ', '-')
  return (
    <div
      class={
        'seat s' +
        pos +
        (v.fold ? ' fold' : '') +
        (i === g.turn ? ' active' : '') +
        (rank ? ' shown' : '') +
        (focus ? ' revealing' : '') +
        (winner ? ' winner' : '')
      }
      data-player={i}
      data-avatar={avatar}
      data-still={document.body.dataset.mode === 'korea' && avatar === 0 ? 'kim' : undefined}
      style={{ ...railPosition(g.players.length, offset), '--portrait': 'url(' + art + '.webp)' }}
    >
      <div
        class="face"
        aria-hidden="true"
        style={{
          '--x': (avatar % columns) * step + '%',
          '--y': Math.floor(avatar / columns) * step + '%',
        }}
      />
      <div class="role">
        <Markers g={g} i={i} />
      </div>
      <div class="tag">
        <span class="seatName">{t.displayName(i)}</span>
        {t.bots?.[i] && <small>{say(' BOT', ' 电脑')}</small>}
        {rank ? (
          <b class="seatRank">{tr(rank)}</b>
        ) : (
          <Balance unit={g.bank?.buyIn} chips={v.stack - (g.show ? (g.result?.[i] ?? 0) : 0)} />
        )}
      </div>
      <div class="pair">
        {v.hole.map((c, j) => (
          <Card key={j} value={rank ? c : null} />
        ))}
      </div>
      <div
        class={'last ' + (entry?.action || '') + (entry?.allIn ? ' allin' : '') + (live ? ' wager' : '')}
      >
        {live ? (
          <>
            <i class="chip" />
            {tr(entry?.allIn ? 'All in' : entry?.action || 'Bet')} <strong>{fmt(v.bet)}</strong>
          </>
        ) : !v.hole.length && !v.stack ? (
          tr('Eliminated')
        ) : (
          describe(entry)
        )}
      </div>
    </div>
  )
}
const stacks = (
  <div class="stacks">
    {['#13ae98', '#f44251', '#ffac18'].map((color, j) => (
      <div key={j} class="stack" style={{ '--c': color, '--h': [3, 6, 4][j] }}>
        {Array.from({ length: [3, 6, 4][j] }, (_, i) => (
          <i key={i} class="chip" style={{ '--i': i }} />
        ))}
      </div>
    ))}
  </div>
)
function Controls({ g, me, blocked, linking, bots }: TableProps) {
  if (g.result && g.bank) {
    const broke = g.players[me].stack === 0
    if (ended(g))
      return (
        <button id="ledger" class="amber">
          {tr('Final balances')}
        </button>
      )
    return (
      <>
        <button class="mint" id="ledger">
          {tr('Bank')}
        </button>
        {broke && (
          <button class="amber" id="rebuy">
            {tr('Rebuy')}
          </button>
        )}
        {(!blocked || !broke) && (
          <button id="next" class="amber" disabled={blocked || !canContinue(g)}>
            {tr(
              linking
                ? 'Linking…'
                : blocked
                  ? 'Waiting for host'
                  : !canContinue(g)
                    ? 'Waiting…'
                    : 'Next hand',
            )}
          </button>
        )}
      </>
    )
  }
  if (g.result)
    return (
      <button id="next" disabled={blocked} class="amber">
        {tr(
          linking
            ? 'Linking players…'
            : blocked
              ? 'Waiting for host'
              : g.over || (!bots && !g.players[me].stack)
                ? 'Play again'
                : 'Next hand',
        )}
      </button>
    )
  const o = options(g),
    mine = g.turn === me
  const cost = callCost(g, me)
  const label = g.players[me].fold ? 'Folded' : !g.players[me].stack ? 'All in' : cost ? 'Call' : 'Check'
  const paying = label === 'Call'
  const allInCall = paying && cost === g.players[me].stack
  return (
    <>
      <button id="fold" class="coral" disabled={!mine}>
        {tr('Fold')}
      </button>
      <button
        id="call"
        class={paying ? (allInCall ? 'mint paying lastCall' : 'mint paying') : 'mint'}
        disabled={!mine}
        aria-label={
          paying
            ? tr('Call') + ' ' + fmt(cost) + say(cost === 1 ? ' chip' : ' chips', ' 筹码')
            : tr(label)
        }
      >
        {tr(label)}
        {paying && (
          <span class="callPrice" key={cost}>
            <i class="chip" aria-hidden="true" />
            {fmt(cost)}
            {allInCall ? ' · ' + tr('All in') : ''}
          </span>
        )}
      </button>
      <button id="raise" class="amber" disabled={!mine || !o.raise}>
        {tr(g.high ? 'Raise' : 'Bet')}
      </button>
    </>
  )
}
const signed = (n: number) => (n > 0 ? '+' : n < 0 ? '−' : '') + fmt(Math.abs(n))
const root = (id: string) => document.getElementById(id)!

function TableSeats({ table: t }: { table: TableProps }) {
  const { g, me, displayName } = t,
    p = g.players[me],
    done = g.result
  const summary = done && g.show ? showdown(g) : null
  const watching = summary && !p.fold
  const net = done ? handNet(g, me) : 0
  const order = summary?.order ?? []
  const [step, setStep] = useState(0)
  const current =
    watching && !matchMedia('(prefers-reduced-motion: reduce)').matches ? order[step] : undefined
  useEffect(() => {
    if (!watching) return
    if (!current) {
      for (const win of order)
        if (done[win.i])
          moveFX(
            win.i === me ? root('hero') : document.querySelector('[data-player="' + win.i + '"]'),
            'Win',
          )
      if (net > 0) burst(true)
      cue(net > 0 ? 'Win' : net < 0 ? 'Lose' : 'Check')
      return
    }
    cardSound(0, 200)
    cardSound(130, 200)
    const timer = setTimeout(() => setStep(step + 1), t.revealDelay)
    return () => clearTimeout(timer)
  }, [step, !!watching])
  const revealed = current ? order.slice(0, step + 1) : order
  const latest: Action[] = []
  for (const event of g.history) latest[event.i] = event
  const winners = done
    ?.map((n, i) => (n ? displayName(i) + ' · ' + tr('Pot') + ' ' + fmt(n) : ''))
    .filter(Boolean)
    .join(' · ')
  const final = !!done && !current && p.hole.length > 0
  const heroWins = final && summary?.leaders.some((x) => x.i === me)
  // During a reveal, only mark cards already face up. Split hands may use different cards.
  const focus = current?.i ?? (summary?.leaders.length === 1 ? summary.leaders[0].i : undefined)
  useEffect(() => {
    if (focus == null) return
    const five = bestFive(g.board, g.players[focus].hole)
    const seat = focus === me ? '#hero' : '[data-player="' + focus + '"] .pair'
    const cards = document.querySelectorAll<HTMLElement>('#board [data-c],' + seat + ' [data-c]')
    for (const card of cards)
      card.classList.add(five.includes(card.dataset.c) ? 'bestCard' : 'unusedCard')
    return () => cards.forEach((card) => card.classList.remove('bestCard', 'unusedCard'))
  }, [focus, g.hand, me])
  const info = createPortal(
    <>
      {final ? (
        <div role="status" class={'verdict ' + (net > 0 ? 'profit' : net < 0 ? 'loss' : 'even')}>
          <small>
            {tr(p.fold ? 'Folded' : net > 0 ? 'You win' : net < 0 ? 'You lose' : 'Break even')}
          </small>
          <b>{signed(net)}</b>
        </div>
      ) : (
        <div class="stats">
          <Markers g={g} i={me} />
          {' ' + tr('You') + ' '}
          <Balance unit={g.bank?.buyIn} chips={current ? p.stack - done[me] : p.stack} />
          <small>{describe(latest[me])}</small>
        </div>
      )}
      <div
        id="time"
        role="status"
        class={current?.i === me ? 'heroReveal' : heroWins ? 'heroWin' : ''}
        key={done ? 'done' : 'live'}
      >
        {current ? (
          displayName(current.i) + ' · ' + tr(current.rank)
        ) : done ? (
          (summary?.leaders.length > 1 ? tr('Split') + ' · ' : '') + winners
        ) : (
          <>
            {g.turn === me ? tr('Your turn') : displayName(g.turn) + '…'}
            {t.bots && <div id="clock" />}
          </>
        )}
      </div>
    </>,
    root('info'),
  )
  const pool = createPortal(
    <>
      {stacks}
      <small>{tr('POT')}</small>
      {fmt(done ? done.reduce((sum, n) => sum + n, 0) : pot(g))}
    </>,
    root('pool'),
  )
  let street = tr(streets[g.board.length]) + say(' · Hand ', ' · 第 ') + g.hand + say('', ' 手')
  if (done) {
    street = g.show ? '' : tr('Won by fold')
    if (summary && !current) {
      const [first, second] = [...summary.order].sort((a, b) => b.value - a.value)
      const kick =
        summary.leaders.length === 1 && second
          ? decidingKicker(g.board, g.players[first.i].hole, g.players[second.i].hole)
          : undefined
      street = kick
        ? say(kick[0] + ' kicker beats ' + kick[1], '踢脚牌 ' + kick[0] + ' 胜 ' + kick[1])
        : (summary.leaders.length > 1 ? tr('Split') + ' · ' : '') + tr(first.rank)
    }
  }
  const out =
    done && !current
      ? g.players.flatMap((p, i) => (!p.stack && p.hole.length ? [displayName(i)] : []))
      : []
  const notice =
    out.length && t.korea
      ? (out.length > 1 ? out.length + say(' players', ' 人') : out[0]) +
        say(' · Executed off-screen', ' · 已处决')
      : ''
  return (
    <>
      {g.players.map((_, i) =>
        i === me ? null : (
          <Seat
            key={i}
            table={t}
            i={i}
            entry={latest[i]}
            rank={revealed.find((x) => x.i === i)?.rank}
            focus={current?.i === i}
            winner={!current && !!summary?.leaders.some((x) => x.i === i)}
          />
        ),
      )}
      {pool}
      {info}
      {createPortal(<>{notice ? <span class="outcome">{notice}</span> : street}</>, root('street'))}
      {createPortal(
        current ? (
          <button class="amber" id="skipReveal" onClick={() => setStep(order.length)}>
            {tr('Skip reveal')}
          </button>
        ) : (
          <Controls {...t} />
        ),
        root('controls'),
      )}
    </>
  )
}

export function drawTable(t: TableProps) {
  const { g, me } = t,
    p = g.players[me],
    done = g.result
  const seats = root('seats')
  seats.classList.toggle('crowd', g.players.length > 4)
  seats.classList.toggle('myTurn', g.turn === me && !done)
  seats.classList.toggle('showing', !!(done && g.show))
  root('street').classList.toggle('result', !!done)
  render(<TableSeats key={g.hand + (done ? '-done' : '-live')} table={t} />, seats)
  const board = root('board')
  const from = board.querySelectorAll('.card:not(.empty)').length
  render(
    <>
      {Array.from({ length: 5 }, (_, i) => (
        <Card key={i + '-' + (g.board[i] || '')} value={g.board[i]} />
      ))}
    </>,
    board,
  )
  render(
    <>
      {p.hole.map((c, j) => (
        <HoleCard key={j} value={c} />
      ))}
    </>,
    root('hero'),
  )
  root('hand').textContent = tr(
    p.fold ? (p.hole.length ? 'Folded' : 'Spectating') : hands[category([...p.hole, ...g.board])],
  )
  return done ? [] : Array.from(board.querySelectorAll<HTMLElement>('.card')).slice(from, g.board.length)
}
export function drawFeed(g: Game, name: (i: number) => string) {
  render(
    <>
      <h3>
        {say('Hand ', '第 ')}
        {g.hand}
        <span>
          {g.players.length}
          {say(' seats', ' 位')}
        </span>
      </h3>
      {g.history.map((entry, i) => (
        <div key={i} class="event">
          {g.history[i - 1]?.street !== entry.street && <small>{tr(streets[entry.street])}</small>}
          <b>{name(entry.i)}</b>
          <span>{describe(entry)}</span>
        </div>
      ))}
    </>,
    root('feed'),
  )
}
