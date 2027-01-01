import type { Blinds } from './blinds.ts'
import { say, tr } from './lang.ts'
import { bestFive, category, hands, suits } from './poker.ts'

// Strongest first. The first n cards illustrate the pattern. The rest are kickers.
export const examples = [
  ['A1 K1 Q1 J1 T1', 5, '10 through ace, all one suit.', '同一花色的 10、J、Q、K、A。'],
  ['90 80 70 60 50', 5, 'Five in a row, all one suit.', '五张连续且同花色的牌。'],
  ['K0 K1 K2 K3 73', 4, 'Four cards of the same rank.', '四张点数相同的牌。'],
  ['83 80 81 42 41', 5, 'Three of one rank and a pair of another.', '三张同点数的牌加另一对。'],
  [
    'A2 J2 82 62 32',
    5,
    'Five of one suit that don’t form a straight.',
    '五张同花色的牌，但不构成顺子。',
  ],
  [
    '90 83 72 61 50',
    5,
    'Five in a row. An ace can start A–2–3–4–5 or end 10–J–Q–K–A.',
    '点数连续的五张牌。A 可作最小的 A–2–3–4–5，也可作最大的 10–J–Q–K–A。',
  ],
  ['71 72 70 Q3 40', 3, 'Three cards of the same rank.', '三张点数相同的牌。'],
  [
    'Q1 Q2 50 53 92',
    4,
    'Two different pairs. Compare the higher pair first.',
    '两组对子，先比大对，再比小对。',
  ],
  ['J0 J3 A1 82 40', 2, 'Two cards of the same rank.', '两张点数相同的牌。'],
  [
    'A3 J0 82 61 30',
    1,
    'No pair or better. Compare from the highest card down.',
    '没有对子或更大牌型，从最大的一张依次比较。',
  ],
] as const

export const demo = {
  you: ['Q1', 'J1'],
  rival: ['Q3', '92'],
  board: ['Q2', 'T1', '20', '91', '80'],
}

function card(code: string, dim = false) {
  if (!code) return '<span class="guideCard empty" aria-hidden="true"></span>'
  const suit = Number(code[1])
  const suitName = [
    say('spades', '黑桃'),
    say('hearts', '红桃'),
    say('clubs', '梅花'),
    say('diamonds', '方块'),
  ][suit]
  const rank = code[0] === 'T' ? '10' : code[0]
  return `<span class="guideCard${suit % 2 ? ' red' : ''}${dim ? ' dim' : ''}" role="img" aria-label="${say(rank + ' of ' + suitName, suitName + rank)}">${rank}<i>${suits[suit]}︎</i></span>`
}
function rankings() {
  return (
    `<p class="guideTip">${say('Strongest first. Faded cards are kickers. They can break a tie.', '从强到弱排列。颜色较淡的是踢脚牌，牌型相同时可用来决胜。')}</p><ol>` +
    examples
      .map(([codes, n, en, cn], i) => {
        const five = codes.split(' ')
        return `<li><h3><span>${i + 1}</span>${tr(hands[category(five)])}</h3>
        <div class="guideRow">${five.map((code, j) => card(code, j >= n)).join('')}</div>
        <p>${say(en, cn)}</p></li>`
      })
      .join('') +
    '</ol>'
  )
}
function actions({ small, big }: Blinds) {
  const sb = small.toLocaleString('en-US'),
    bb = big.toLocaleString('en-US')
  const rows = [
    [
      say('Blinds & dealer', '盲注与庄位'),
      say(
        `The dealer button moves one seat each hand. The next two players put in ${sb} (small blind) and ${bb} (big blind) before the deal. With two players, the dealer posts ${sb}.`,
        `庄家按钮每手移动一位。发牌前，庄家后两位分别下小盲 ${sb}、大盲 ${bb}。两人对局时，庄家下小盲 ${sb}。`,
      ),
    ],
    [
      tr('Check'),
      say(
        'Pass the action for free. You can check when you owe nothing.',
        '无需补筹码时可过牌，轮到下一位行动。',
      ),
    ],
    [
      tr('Call'),
      say(
        'Match the current bet. If you put in 2 and someone raises to 6, Call costs 4 more.',
        '补齐当前下注。你已投入 2，对方加到 6，跟注只需再付 4。',
      ),
    ],
    [
      tr('Bet') + ' / ' + tr('Raise'),
      say(
        'Bet first or raise an existing bet. “Raise to 10” means 10 total this round. Check Cost to see how much you’ll add.',
        '无人下注时可以下注，已有下注时可以加注。“加到 10”指本轮总共投入 10，费用显示还需补多少。',
      ),
    ],
    [
      tr('Fold'),
      say(
        'Tap Fold or swipe your cards up. You give up this pot and keep the chips still in your stack.',
        '点弃牌或向上滑动底牌。放弃本手底池，保留尚未投入的筹码。',
      ),
    ],
    [
      tr('All in'),
      say(
        'Put in your remaining chips. You can win only the part of each bet you matched. Extra chips go into a side pot for the other players.',
        '押上剩余的所有筹码。你只能赢取各家与你投入相等的部分，其余筹码进入其他玩家争夺的边池。',
      ),
    ],
    [
      say('Breaking ties', '怎样分胜负'),
      say(
        'Compare the made hand first. A pair of kings beats a pair of queens. With the same pair, compare the other cards (kickers) from highest down. Identical best five? Split the pot. Suits never break a tie.',
        '先比较成牌，一对 K 大于一对 Q。对子相同时，按从大到小的顺序比较剩余的牌（踢脚牌）。最佳五张完全一样则平分底池，花色不分大小。',
      ),
    ],
  ]
  return (
    rows.map(([title, text]) => `<section><h3>${title}</h3><p>${text}</p></section>`).join('') +
    `<p class="guideTip">${tr('Solo play is untimed. In multiplayer, after 30 seconds you check if possible or fold.')}</p>`
  )
}
function walk(step: number) {
  const stages = [tr('Pre-flop'), tr('Flop'), tr('Turn'), tr('River'), say('Showdown', '摊牌')]
  const notes = [
    say(
      'Only you see these two cards. The first betting round starts now. Call to match the big blind if nobody has raised.',
      '只有你能看到这两张底牌。第一轮下注开始。如果没人加注，跟注就能补齐大盲。',
    ),
    say(
      'The queen pairs yours. If nobody bets, you can check and see the next card for free.',
      '你有一对 Q。如果没人下注，可以过牌，免费看下一张。',
    ),
    say(
      'One more shared card. You still have a pair, but any 8 or king completes a straight. Another heart would make a flush.',
      '再翻一张公共牌。你仍是一对，但再来一张 8 或 K 就能成顺子，再来一张红桃就能成同花。',
    ),
    say(
      'The 8 makes a straight. Your jack joins the 8, 9, 10 and queen on the table. Either queen works, so your own queen fades.',
      '最后一张 8 让你凑成顺子。你的 J 搭配公共牌的 8、9、10 和 Q。两张 Q 都能用，所以你的 Q 变暗了。',
    ),
    say(
      'Your opponent has queens and nines. Your straight beats two pair, so you win the pot. Only the best five cards count.',
      '对手有 Q 和 9 两对。你的顺子大于两对，赢得底池。只比较最好的五张牌。',
    ),
  ]
  const board = demo.board.slice(0, [0, 3, 4, 5, 5][step])
  const best = bestFive(board, demo.you)
  const show = (code: string) => card(code, !best.includes(code))
  const tip = [
    say(
      'Win the pot by making everyone else fold or showing the best five cards.',
      '让其他人都弃牌，或亮出最强的五张牌，就能赢得底池。',
    ),
    say(
      'Everyone shares the first three cards on the table. Use both, one or neither of your private cards.',
      '前三张公共牌所有玩家都能用。两张底牌可以用两张、一张，或一张也不用。',
    ),
    say(
      'After each deal, players bet again. To stay in, match the bet or go all in if you’re short.',
      '每次发牌后都会有一轮下注。想继续就要跟足，筹码不够时可以全下。',
    ),
    say(
      'All five shared cards are out. This is your last chance to bet or fold.',
      '五张公共牌已全部翻开。这是最后一轮下注。',
    ),
    say(
      'After the last bet is matched, the remaining players reveal their cards. The bright cards on the table and your jack make your best five.',
      '最后一轮下注结束后，还在局中的玩家亮牌。亮起的牌组成你的最佳五张。',
    ),
  ]
  return `<div class="practice">
      <h3>${stages[step]} <small>${step + 1} / 5</small></h3>
      <div class="practiceFelt">
        ${say('Shared cards', '公共牌')}
        <div class="guideRow">${demo.board.map((_, i) => show(board[i])).join('')}</div>
        <div class="guidePlayers">
          <div>${say('You', '你')}<div class="guideRow">${demo.you.map(show).join('')}</div><b>${tr(hands[category(best)])}</b></div>
          ${step === 4 ? `<div>${say('Opponent', '对手')}<div class="guideRow">${demo.rival.map((c) => card(c)).join('')}</div><b>${tr(hands[category([...demo.rival, ...board])])}</b></div>` : ''}
        </div>
      </div>
      <div class="guideCopy" aria-live="polite"><p>${tip[step]}</p><p>${notes[step]}</p></div>
    </div>`
}
export function setupGuide(root: HTMLElement, blinds: Blinds) {
  let step = 0
  root.innerHTML = `<div class="guideTabs">${[say('Play a hand', '示例牌局'), say('Actions', '行动'), tr('Hand rankings')].map((title, i) => `<button data-guide="${i}">${title}</button>`).join('')}</div>
    <div class="guideBody" tabindex="0"></div>
    <div class="guideSteps"><button id="prevStreet">${say('Back', '上一步')}</button><button id="nextStreet" class="primary"></button></div>`
  const body = root.querySelector<HTMLElement>('.guideBody')
  const controls = root.querySelector<HTMLElement>('.guideSteps')
  const prev = root.querySelector<HTMLButtonElement>('#prevStreet')
  const next = root.querySelector<HTMLButtonElement>('#nextStreet')
  const tabs = root.querySelectorAll<HTMLButtonElement>('[data-guide]')
  function show(index: number) {
    tabs.forEach((tab, i) => tab.setAttribute('aria-pressed', String(i === index)))
    controls.hidden = index !== 0
    body.innerHTML = index === 0 ? walk(step) : index === 1 ? actions(blinds) : rankings()
    prev.disabled = step === 0
    next.textContent = [
      say('Deal flop', '翻牌'),
      say('Deal turn', '发转牌'),
      say('Deal river', '发河牌'),
      say('Show cards', '摊牌'),
      say('Replay', '再看一次'),
    ][step]
    body.scrollTop = 0
  }
  tabs.forEach((tab, i) => (tab.onclick = () => show(i)))
  prev.onclick = () => {
    step--
    show(0)
  }
  next.onclick = () => {
    step = (step + 1) % 5
    show(0)
  }
  show(0)
}
