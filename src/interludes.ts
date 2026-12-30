import { say } from './lang.ts'
import { script, type Speech } from './screenplay.ts'
import { bubbles, btn } from './comic.ts'
import type { Journey } from './story.ts'

// A cutaway belongs to the chapter, not to an opponent who might have busted.
export const interludes: Speech[] = [
  [
    ['You', 'Same tin. Same bloody dent.', '还是那个饼干盒，连凹坑都在。'],
    [
      'Axel',
      'I dropped it. First time I asked her out. We were still picking chips out of the radiator in April.',
      '头回约你妈出去，手一抖摔的。到了四月还在从暖气片里往外抠筹码。',
    ],
  ],
  [
    [
      'Aino',
      'Those boot prints go straight to the drain. Somebody was here during the funeral.',
      '鞋印一直通到地漏。咱们去葬礼时有人进来过。',
    ],
    ['You', 'Mum kept the spare key down there.', '妈把备用钥匙藏在那儿。'],
  ],
  [
    [
      'Aino',
      'The machine at home cuts off after thirty seconds. Listen to the end.',
      '家里那台答录机只能录三十秒。听到最后。',
    ],
    ['Mum', 'It’s me. Where do you keep the… oh. Found it.', '是我。你把那个放哪儿了……哦。找到了。'],
  ],
  [
    ['Eero', 'Your mum used to call from that hook.', '你妈以前老在那只挂钩旁打电话。'],
    ['You', 'I thought the crackling was a bad line.', '我还以为那噼啪声是信号不好。'],
  ],
  [
    [
      'Eero',
      'Everyone takes their rings off in here. Hot metal. Your mum never had to.',
      '这地方人人都得摘戒指。金属烫手。你妈倒从来不用。',
    ],
  ],
  [
    ['You', 'He keeps tapping twice. Is that a tell?', '他老敲两下。是露了什么破绽？'],
    [
      'Eero',
      'It means slide the salt over. He asked you ten minutes ago.',
      '叫你把盐递过去。十分钟前就跟你说了。',
    ],
  ],
  [
    [
      'Dee',
      'Hear that knock? Your sister could tell which cylinder was out from the pavement.',
      '听见响没？你姐站路边就能听出哪个缸不干活。',
    ],
    ['You', 'When did she come here?', '她什么时候来过？'],
  ],
  [
    [
      'Dee',
      'Every time that tow truck stops outside, I put my coat on.',
      '拖车每次停在外面，我都穿上外套。',
    ],
    ['You', 'How come?', '为什么？'],
    ['Dee', 'I sleep in that car.', '我就睡那车里。'],
  ],
  [
    ['The Pimp', 'You can hear somebody breathing between the numbers.', '报数的间隙能听见有人喘气。'],
    ['You', 'It’s Mum. She used to count along under her breath.', '是妈。她总爱小声跟着数。'],
  ],
  [
    ['Dentist', 'Don’t put that in your mouth.', '别往嘴里放。'],
    ['You', 'I wasn’t going to.', '我没想放。'],
    ['Dentist', 'You and your sister are very different people.', '你跟你姐真不一样。'],
  ],
  [
    [
      'You',
      'I used to take one to school every year for show and tell.',
      '小时候每年都带个奖杯去学校给同学看。',
    ],
    ['Dentist', 'Did you ever look under the base?', '你翻过底座吗？'],
  ],
  [
    ['Aino', 'I can still smell the steam when I hold one.', '一拿起信就好像还能闻到水汽。'],
    [
      'You',
      'I sent the tooth because I wanted you to see the gap.',
      '我把牙寄过去，是想让你看看那个豁口。',
    ],
  ],
  [
    ['Liu', 'You’ve been turning that page for half an hour.', '这一页你都翻半个点了。'],
    [
      'You',
      'She was here the week I got married. She said she had the flu.',
      '我结婚那周她在这儿。她说她得了流感。',
    ],
  ],
  [
    ['Liu', 'Last one’s yours.', '最后一个归你。'],
    ['You', 'I’m full.', '我饱了。'],
    [
      'Liu',
      'So was your sister. Wrapped hers up for you. All the way to Finland.',
      '你姐也说饱。包起来给你带回芬兰了。',
    ],
  ],
  [
    [
      'You',
      'That little blue square. We used to put our phone number inside it.',
      '这个蓝方框。以前我们把电话号码写里头。',
    ],
    ['Liu', 'Then why’s there a price in it now?', '那咋现在写着价钱呢？'],
  ],
  [
    [
      'Tony',
      'When she played here she’d spin that ring on its edge.',
      '她那时候打牌，爱把戒指立起来转。',
    ],
    ['You', 'When she was bluffing?', '诈唬的时候？'],
    ['Tony', 'When she missed a train home.', '没赶上回家那趟车的时候。'],
  ],
  [
    ['Tony', 'Look at Frank’s camera strap in the mirror.', '瞧镜子里弗兰克的相机带。'],
    ['You', 'That was mine. I spent a summer saving for it.', '那是我的。我攒了一个暑假的钱。'],
  ],
  [
    ['Aino', 'Still there?', '还在吗？'],
    ['You', 'Yeah.', '嗯。'],
    [
      'Aino',
      'Good. I’m going to put the phone down for a second. I need both hands.',
      '好。我先把听筒搁一下，得用两只手。',
    ],
  ],
  [
    ['Waiter', 'Somebody’s left your tip in advance.', '有人替您先付了小费。'],
    ['You', 'Six different coins. Those cheap bastards.', '六枚硬币，还都不一样。这帮小气鬼。'],
  ],
  [
    [
      'Frank',
      'Your mother used to call at three seventeen. Every night.',
      '你妈以前每天夜里三点十七分都打电话来。',
    ],
    [
      'You',
      'Her tea break. We all thought she was ringing home.',
      '她喝茶休息的时间。我们一直以为她打给家里。',
    ],
  ],
  [
    [
      'Clerk',
      'One pair of gloves missing from stores. If you see the dealer, tell him I’m docking his pay.',
      '库房少了副手套。看见荷官就告诉他，从工资里扣。',
    ],
  ],
  [
    ['Aino', 'You kept the van key on your ring.', '你还带着面包车钥匙。'],
    ['You', 'You kept the dent.', '你也一直没修那个坑。'],
  ],
  [
    [
      'Aino',
      'When I was twelve I thought rich people just had more coffee breaks.',
      '我十二岁那会儿，以为有钱人就是能多歇几次喝咖啡。',
    ],
    ['You', 'What do you think now?', '现在呢？'],
    ['Aino', 'I was right.', '还真是。'],
  ],
  [
    [
      'Aino',
      'Did she ever tell you why Axel kept winning the Volvo back?',
      '妈跟你说过没，为什么阿克塞尔总能把沃尔沃赢回去？',
    ],
    ['You', 'She needed him to drive her to the hospital.', '她得让他开车送她去医院。'],
    ['Aino', 'He needed an excuse to come see her.', '是他得找个借口来看她。'],
  ],
]
export function dueScene(j: Journey) {
  const g = j.game
  if (!g || g.result || j.seen?.[j.stage] || g.players[0].fold) return false
  const trigger = [
    'flop',
    'check',
    'raise',
    'turn',
    'call',
    'check',
    'raise',
    'flop',
    'call',
    'turn',
    'raise',
    'flop',
    'check',
    'call',
    'turn',
    'bet',
    'raise',
    'check',
    'flop',
    'turn',
    'call',
    'raise',
    'bet',
    'river',
  ][j.stage]
  const a = g.history.at(-1)
  if (g.hand >= 4 && g.history.length > 2) return true
  switch (trigger) {
    case 'flop':
      return g.board.length >= 3
    case 'turn':
      return g.board.length >= 4
    case 'river':
      return g.board.length === 5
    case 'raise':
      return a?.action === 'Raise' && a.amount >= 3 * g.blinds.big
    default:
      return a?.action.toLowerCase() === trigger
  }
}
export function midHand(j: Journey) {
  const i = j.stage,
    g = j.game
  const title = say('Hand ', '第 ') + g.hand + say(' · ', ' 手 · ') + say('Play paused', '牌局暂停')
  let lines = interludes[i]
  let action = btn('close2', say('Back to the hand', '回到牌局'), 'primary')
  if (i === 2) {
    action =
      btn('keepTape', say('Wind it back', '倒回去再听一遍'), 'primary') +
      btn('close2', say('Pass Aino the receiver', '把听筒递给艾诺'))
  }
  if (i === 8 && j.keptTape)
    lines = [
      [
        'The Pimp',
        'Two recordings. Same room. Hear that click every few seconds?',
        '两段录音，同一间屋。听见隔几秒就响一下吗？',
      ],
      ['You', 'The fan in Bay Three. She was home.', '三号车间的风扇。她那天在家。'],
    ]
  if (i === 5 && g.history.at(-1)?.action === 'Check' && g.history.at(-1)?.i === 0)
    lines = [
      [
        'You',
        'I tap twice. He taps twice. Are we playing poker or sending Morse code?',
        '我敲两下，他也敲两下。这是打牌还是发电报？',
      ],
      ['Eero', 'He wants the salt.', '他想要盐。'],
    ]
  const near =
    i === 0
      ? say('Open the tin', '打开饼干盒')
      : i === 17
        ? say('Stay on the line', '别挂电话')
        : i === 23
          ? say('Let her finish', '听她说完')
          : ''
  const dialogue = near
    ? `${bubbles(lines.slice(0, 1))}<details class="unfold"><summary>${near}  ›</summary>${bubbles(lines.slice(1))}</details>`
    : bubbles(lines)
  const html = `<article class="novel reader interlude"><div class="chapter">${title}</div>
 <div class="print"><div style="background-image:url(./inset-${Math.floor(i / 12)}.webp);background-size:300% 400%;background-position:${(i % 3) * 50}% ${(Math.floor((i % 12) / 3) * 100) / 3}%"></div></div>
 <section>${dialogue}<div class="choices">${action}</div></section></article>`
  return { title: say(...script[i].title), html }
}
