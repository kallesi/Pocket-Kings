import { say, tr, zh } from './lang.ts'
import { script, type Speech } from './screenplay.ts'
import { contract, stages, task, type Journey, type Choice } from './story.ts'

const names: Record<string, string> = {
  You: '你',
  Mum: '妈妈',
  Axel: '阿克塞尔',
  Aino: '艾诺',
  Eero: '埃罗',
  Dee: '迪',
  'Mum’s note': '妈妈的字条',
  'Mum • tape': '妈妈的录音',
  'The Pimp': '皮条客',
  Dentist: '牙医',
  Guard: '列车员',
  Liu: '刘姨',
  'Aino • letter': '艾诺的信',
  Tony: '托尼',
  Waiter: '服务员',
  Frank: '弗兰克',
  Clerk: '办事员',
  Dealer: '荷官',
}
export function bubbles(lines: Speech) {
  return lines
    .map(
      ([name, en, cn], i) =>
        `<div class="speech ${name === 'You' ? 'mine' : ''} ${i ? 'reply' : ''}"><b>${zh ? names[name] : name}</b>${say(en, cn)}</div>`,
    )
    .join('')
}
export function btn(id: string, label: string, cls = '') {
  return `<button id="${id}" class="${cls}">${label}</button>`
}
function challenge(stage: number, c: Choice) {
  return {
    show: say('Win at showdown', '摊牌获胜'),
    steal: say('Bet or raise and win by folds', '下注或加注让对手弃牌获胜'),
    river: say('Win with five community cards', '五张公共牌发完后获胜'),
    quiet: say('Win without betting or raising', '只过牌或跟注获胜'),
  }[task(stage, c)]
}
const receipts = (j: Journey) => Object.values(j.proofs ?? {}).filter(Boolean).length
function finale(j: Journey): Speech[] {
  return [
    j.choices?.[23] === 1
      ? [
          [
            'Axel',
            'Six owners and nobody knows how to fix a Volvo. You free Monday?',
            '六个老板，没一个会修沃尔沃。你周一有空吗？',
          ],
          ['You', 'Double time. And I’m taking the coffee machine.', '双倍工资。咖啡机我也要带走。'],
        ]
      : [
          ['Aino', 'Our names won’t fit above the door.', '门头写不下咱俩的名字。'],
          [
            'You',
            'Take down the bit that says we do tyres. We’ve never done tyres.',
            '把换轮胎三个字拆了。咱从来不换轮胎。',
          ],
        ],
    receipts(j) >= 6
      ? [
          ['Frank', 'Can I have my lawyer back on the phone?', '让我再跟律师说句话好吗？'],
          [
            'Axel',
            'He’s busy. Six paid receipts, Frank. He wants to talk to the police.',
            '他忙着呢。六张结清收据，弗兰克。他要找警察聊聊。',
          ],
        ]
      : [
          [
            'You',
            'Frank got off at the first port. We’re still short on receipts.',
            '弗兰克在第一站就下船了。收据还没凑够。',
          ],
          ['Aino', 'Then we’ll check every glove box on the way home.', '回去路上咱们挨个查手套箱。'],
        ],
    j.choices?.[22] === 1
      ? [
          ['Aino', 'Lisbon’s nice. I mailed you a custard tart.', '里斯本真好。我给你寄了个蛋挞。'],
          ['You', 'It arrived. You owe me a new letterbox.', '收到了。你欠我一个新信箱。'],
        ]
      : [
          ['You', 'It’s Tuesday. What do you want to do?', '今天周二。想干吗？'],
          ['Aino', 'Absolutely fuck all. Come over.', '啥也他妈不想干。过来陪我吧。'],
        ],
  ]
}
function opening(j: Journey, i: number): Speech {
  let lines = script[i].beats[0]
  if (i === 3 && j.choices?.[2] === 1)
    lines = [
      ['You', 'Why’s there money in my sandwich?', '三明治里怎么夹着钱？'],
      ['Eero', 'Your sister said you’d need ferry money. Welcome aboard.', '你姐说你缺船钱。欢迎上船。'],
    ]
  if (i === 18 && j.choices?.[0] === 1)
    lines = [
      ['Axel', 'It’s Monday. How’s my Volvo?', '周一了。我的沃尔沃呢？'],
      ['You', 'I’m in Monte Carlo. Can I call you back?', '我在蒙特卡洛。等下回你行吗？'],
    ]
  if (i === 21 && j.choices?.[17] === 1)
    lines = [
      ['You', 'I brought the socket!', '套筒带来了！'],
      ['Aino', 'About bloody time. Get down here!', '你可算来了。快下来！'],
    ]
  return lines
}
export function notebook(j: Journey) {
  let body = ''
  script.forEach((s, i) => {
    const c = j.choices?.[i]
    if (c == null) return
    body += `<details><summary>${i + 1} · ${say(...s.title)} ${j.proofs?.[i] ? '✓' : ''}</summary>${bubbles(opening(j, i))}${bubbles(s.beats[1])}<strong>${say(...s.options[c])}</strong>${bubbles(s.beats[2 + c])}</details>`
  })
  return (
    '<article class="novel notes">' +
    btn('chapter', say('Back to story', '返回故事'), 'primary') +
    btn('replayMemory', say('Replay prologue', '重温序章')) +
    say('Six receipts change the ending', '集齐六张收据改变结局') +
    ' · ' +
    receipts(j) +
    (receipts(j) >= 6 ? ' ✓' : ' / 6') +
    body +
    '</article>'
  )
}
// What the narrator remembers about the journeys between tables.
const crossings: [string, string][] = [
  [
    'It rained at the funeral. Axel came in his good suit. I knew it was his good suit because it was mine.',
    '葬礼那天下雨。阿克塞尔穿了身好西装。我一眼就认出来了。那是我的。',
  ],
  [
    'On the bus to Kuopio I found a boiled egg in my coat. Peeled. Salted. Still warm.\n\nI’d forgotten what it felt like to have a big sister.',
    '去库奥皮奥的大巴上，我从大衣兜里摸出个水煮蛋。剥了壳，撒了盐，还是热的。\n\n我都快忘了，有个姐姐是什么滋味。',
  ],
  [
    'The woman at arrivals held up a piece of cardboard. No name. Just a little blue square.',
    '接机的女人举着块纸板。没写名字。只画了个小小的蓝方框。',
  ],
  [
    'Dee put the tape in my pocket. On the plane I played the last four seconds until the batteries died.\n\nIt was Mum laughing.',
    '迪把磁带塞进我口袋。飞机上，我把最后四秒听到电池没电。\n\n那四秒里，妈在笑。',
  ],
  [
    'Somewhere north of Harbin I fell asleep with a letter open on my chest. When I woke up, somebody had folded it along the old creases.',
    '过了哈尔滨，我胸口摊着封信睡着了。醒来时，有人照着旧折痕把它叠好了。',
  ],
  [
    'I practised calling my sister a thief all the way to Macau.\n\nOn the ferry I remembered the ring.',
    '去澳门的路上，我一直在练习怎么开口骂我姐是个贼。\n\n上了船，我想起了那枚戒指。',
  ],
  [
    'The man at the desk asked if I had anything to declare.\n\nI nearly told him the whole thing.',
    '海关的人问我有没有什么要申报的。\n\n我差点把整件事都告诉了他。',
  ],
  [
    'At dawn the harbour smelled of diesel and burnt toast. I could have shut my eyes and been back in Bay Three.',
    '天亮了，港口一股柴油和焦面包味。闭上眼，就跟回到三号车间一样。',
  ],
  [
    'On the way back I tried to remember the last clever thing I said to Mum.\n\nIt was “Give ’em to him yourself.”',
    '回去的路上，我一直在想，最后跟妈说过什么漂亮话。\n\n是“自己给他呗”。',
  ],
]
export function comic(j: Journey) {
  const finished = j.stage === stages,
    i = Math.min(stages - 1, j.stage),
    s = script[i],
    c = j.choices?.[i]
  const page = j.page ?? (!finished && (j.game || c != null) ? 2 : 0)
  const { scene, stop, round, count, style, level, stack, interval } = contract(i, c)
  const title = finished ? tr('Story complete') : say(...s.title)
  if (page === -1) {
    const line =
      j.stage === stages && j.keptTape
        ? say(
            'On the boat home, I played her message for Aino. She asked me to play it again. The second time, she laughed in exactly the same place.',
            '回程船上，我给艾诺放了妈妈的留言。她让我再放一遍。第二遍，她跟妈在同一个地方笑出了声。',
          )
        : say(...crossings[j.stage / 3])
    return {
      title: say('The Red Toolbox', '红色工具箱'),
      html: `<article class="novel reader dark crossing"><div class="chapter">${finished ? say('Home', '回家') : scene[1 + Number(zh)]}</div><section><blockquote>${line}</blockquote><div class="choices">${btn('turnPage', finished ? say('Turn the key', '拧动钥匙') : title, 'primary')}</div><footer>${btn('resetStory', say('Reset story', '重置故事'))}</footer></section></article>`,
    }
  }
  const lines = finished
    ? finale(j)[page]
    : page === 0
      ? opening(j, i)
      : s.beats[page === 2 ? 2 + (c ?? 0) : page]
  let actions = ''
  if (finished)
    actions =
      page === 2
        ? btn('tourDone', tr('Return home'), 'primary')
        : btn(
            'turnPage',
            page ? say('Call Aino', '打给艾诺') : say('What about Frank?', '弗兰克呢？'),
            'primary',
          )
  else if (page === 0) actions = btn('turnPage', say(...s.inspect), 'primary')
  else if (page === 1) {
    if (c != null || j.game)
      actions = btn('turnPage', c == null ? tr('Resume') : say(...s.options[c]), 'primary')
    else actions = s.options.map((o, k) => btn('path' + k, say(...o), 'path')).join('')
  } else {
    const n = j.game?.players.length ?? count
    actions =
      `<details class="ticket"><summary>${say('Table rules & receipt', '牌桌规则和收据')}</summary>${n}${say(' players', ' 人')} · ${stack}${say(' starting chips', ' 起始筹码')} · ${tr(level)} / ${tr(style)} · ${say('Blinds double every ', '每 ')}${interval}${say(' hands', ' 手盲注翻倍')}<br>${say('Last player standing · No rebuys', '淘汰赛 · 不可补码')}${c == null ? '' : '<strong>' + (j.proofs?.[i] ? say('✓ Receipt secured', '✓ 已拿到收据') : say('Optional receipt · ', '可选收据 · ') + challenge(i, c)) + '</strong>'}</details>` +
      btn('enterTour', tr(j.game ? 'Resume' : j.attempts ? 'Retry table' : 'Take a seat'), 'primary')
  }
  const art = finished
    ? [
        [0, 0, 2],
        [6, 1, 0],
        [7, 2, 2],
      ][page]
    : [stop, round, page]
  const reset =
    j.stage || page || j.game || j.attempts || c != null
      ? btn('resetStory', say('Reset story', '重置故事'))
      : ''
  const html = `<article class="novel reader"><div class="chapter">${finished ? '★' : say('Chapter ', '第 ') + (i + 1) + say('', ' 章')}　${finished ? say('Epilogue', '尾声') : scene[1 + Number(zh)]}</div>
 <div class="print"><div style="background-image:url(./chapter-${art[0]}.webp);background-position:${art[2] * 50}% ${art[1] * 50}%"></div></div>
 <section>${bubbles(lines)}<div class="choices">${actions}</div>
 <footer>${reset}${page ? btn('prevPage', say('‹ Back', '‹ 上一页')) : ''}${btn('notes', say('Notebook', '笔记本') + ' · ' + receipts(j) + ' ✓')}</footer></section></article>`
  return { title, html }
}
