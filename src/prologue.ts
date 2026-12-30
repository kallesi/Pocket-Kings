import { say } from './lang.ts'
import { bubbles, btn } from './comic.ts'
import type { Speech } from './screenplay.ts'

// A remembered hand, independent of the shuffled tournament deck.
const scenes = {
  rain: ['garage'],
  garage: ['mum'],
  mum: ['family'],
  family: ['peek', 'tin'],
  peek: ['blinds'],
  blinds: ['flop'],
  flop: ['turn'],
  turn: ['river'],
  river: ['show', 'fold'],
  show: ['tin'],
  fold: ['tin'],
  tin: ['phone'],
  phone: ['call'],
  call: ['home'],
  home: ['end'],
} as const
export type Moment = keyof typeof scenes
export function nextMoment(m: Moment, option: number) {
  return scenes[m][option] ?? m
}
export function rememberedHand(m: Moment) {
  const street = ['peek', 'blinds', 'flop', 'turn', 'river', 'show', 'fold'].indexOf(m)
  if (street < 0) return ''
  const board = ['7♣', '2♦', 'K♥', '7♠', 'A♦']
  const card = (s: string) =>
    `<i class="${s === '?' ? 'down' : /[♥♦]/.test(s) ? 'red' : ''}">${s === '?' ? '♛' : s}</i>`
  const row = (cards: string[]) => '<div>' + cards.map(card).join('') + '</div>'
  const pot = [3, 3, 4, 4, 6, 8, 6][street]
  return `<div class="memoryCards">${street > 4 ? row(['A♣', '7♥']) : ''}<small>${say('Pot', '底池')} · ${pot}</small>${row(board.slice(0, [0, 0, 3, 4, 5, 5, 5][street]))}${row(street ? ['K♠', 'K♦'] : ['?', '?'])}</div>`
}
export function prologue(m: Moment) {
  let art = -1,
    lines: Speech = [],
    caption = '',
    actions = '',
    label = say('Helsinki  /  October 1996', '赫尔辛基  /  1996年10月')
  const next = (en: string, cn: string) => btn('memoryNext', say(en, cn), 'primary')
  const other = (en: string, cn: string) => btn('memoryOther', say(en, cn))
  switch (m) {
    case 'rain':
      caption = say(
        'Once upon a time, in a garage in Helsinki, my mother won a Volvo with a pair of threes.',
        '从前，在赫尔辛基的一间车行里，我妈靠一对三赢了辆沃尔沃。',
      )
      actions = next('Knock on the shutter', '敲敲卷帘门')
      break
    case 'garage':
      art = 0
      lines = [
        ['You', 'Is that the one you won, Mum?', '妈，你赢的就是这辆？'],
        [
          'Mum',
          'Third time this month. Axel keeps winning it back.',
          '这月都赢三回了。阿克塞尔老把它赢回去。',
        ],
      ]
      actions = next('Follow the smell of coffee', '循着咖啡香进去')
      break
    case 'mum':
      art = 1
      lines = [
        [
          'Mum',
          'Your sister says you’re moving out. When were you going to tell me?',
          '听你姐说你要搬走了。打算什么时候告诉我？',
        ],
        ['You', 'After I’d borrowed the van.', '等借到你那辆面包车再说。'],
      ]
      actions = next('Pull up a stool', '拉把凳子坐下')
      break
    case 'family':
      art = 2
      lines = [
        [
          'Aino',
          'Beat her and I’ll help you move. Lose and you tell her what you did to the van.',
          '赢了我帮你搬。输了就告诉妈你把车怎么了。',
        ],
        ['Mum', 'What did you do to the van?', '你把车怎么了？'],
      ]
      actions =
        next('“Mum, teach me to play.”', '“妈，教我打牌吧。”') +
        other('“I know the rules.”', '“规矩我懂。”')
      break
    case 'peek':
      lines = [
        [
          'Mum',
          'Two cards each. Cup your hand round yours. Your sister reads upside down.',
          '一人两张，拿手挡着点。你姐倒着也能看清。',
        ],
      ]
      actions = next('Peek at your cards', '偷看底牌')
      break
    case 'blinds':
      lines = [
        [
          'Mum',
          'You put one in. I put two. Those are the blinds. One more from you makes us even.',
          '你下了一枚，我下了两枚。这叫盲注。你再放一枚就跟齐了。',
        ],
        ['Aino', 'That’s a call. And wipe that grin off your face.', '这叫跟注。还有，把你那笑收一收。'],
      ]
      actions = next('Call · 1', '跟注 · 1')
      break
    case 'flop':
      lines = [
        [
          'Mum',
          'The flop. We share these three. I check. That means I’m passing the bet to you.',
          '翻牌。三张公共牌，咱俩都能用。我过牌，先不下注，轮到你。',
        ],
        [
          'Aino',
          'Check for free. Or bet, if you want to make her pay to see the next card.',
          '过牌不用花筹码。也可以下注，让她花筹码才能看下一张。',
        ],
      ]
      actions = next('Check · Tap the table', '过牌 · 敲桌子')
      break
    case 'turn':
      lines = [
        [
          'Mum',
          'Fourth card’s the turn. Pick your best five from your cards and the ones out here.',
          '第四张叫转牌。用你的底牌和桌上的公共牌，挑五张凑出最好的牌。',
        ],
        ['You', 'Three kings and two sevens. That’s a full house, right?', '三张K加两张七。是葫芦吧？'],
      ]
      actions = next('Both check again', '两人都过牌')
      break
    case 'river':
      lines = [
        ['Mum', 'Last card. The river. I bet two.', '最后一张，河牌。我下两枚。'],
        [
          'Aino',
          'Call to see her cards. You could raise her price, too. Fold and she keeps the pot.',
          '跟注就能看她的牌。也可以加注抬价。弃牌，底池就归她了。',
        ],
      ]
      actions = next('Call · 2', '跟注 · 2') + other('Fold', '弃牌')
      break
    case 'show':
      lines = [
        [
          'Mum',
          'Sevens full of aces. Your three kings beat my three sevens. All eight chips are yours.',
          '我三张七带一对A。你的三张K比我的三张七大。八枚筹码都归你了。',
        ],
        [
          'Aino',
          'Fine. I’ll be there at six. Pack your own bloody books.',
          '行吧。六点我到。你那堆破书自己打包。',
        ],
      ]
      actions = next('Help Mum put the cards away', '帮妈收牌')
      break
    case 'fold':
      lines = [
        [
          'Mum',
          'I’ll show you anyway. Three sevens. Your three kings beat me. Why fold?',
          '还是给你看看吧。三张七。你三张K能赢我，怎么弃了？',
        ],
        ['You', 'I bent the door. I’ll fix it before I go.', '车门让我撞瘪了。我走之前给你修好。'],
      ]
      actions = next('Help Mum put the cards away', '帮妈收牌')
      break
    case 'tin':
      art = 3
      lines = [
        [
          'Mum',
          'If Axel ever comes back for that Volvo, give him his keys. And whatever’s under the spare.',
          '哪天阿克塞尔来取沃尔沃，把钥匙给他。备胎底下的东西也给他。',
        ],
        [
          'You',
          'You’re going to be here tomorrow. Give ’em to him yourself.',
          '明儿你又不是不在。自己给他呗。',
        ],
      ]
      actions = next('Switch off the light', '关灯')
      break
    case 'phone':
      label = say('Eleven years later  /  03:17', '十一年后  /  凌晨三点十七分')
      caption = say(
        'Aino never called twice.\n\nThat night she called seven times.',
        '艾诺从不连打两次电话。\n\n那晚，她打了七次。',
      )
      actions = next('Pick up', '接电话')
      break
    case 'call':
      label = say('Aino  /  Incoming call', '艾诺  /  来电')
      lines = [
        ['Aino', 'I’m at the hospital. I got here too late.', '我在医院。来晚了。'],
        ['You', 'Did someone sit with her?', '妈走的时候，有人陪着吗？'],
      ]
      actions = next('Wait for her to answer', '等她开口')
      break
    case 'home':
      label = say('Aino  /  03:18', '艾诺  /  凌晨三点十八分')
      lines = [
        ['Aino', 'Axel did. He brought a pack of cards.', '阿克塞尔陪着。他还带了副牌。'],
        [
          'Aino',
          'Can you come home? I don’t know how to tell the boys at the garage.',
          '你能回来吗？车行那帮人，我不知道该怎么跟他们说。',
        ],
      ]
      actions = next('“I’m on my way.”', '“我这就回去。”')
      break
  }
  const cards = rememberedHand(m)
  if (cards) label = say('Mum’s table  /  Practice hand', '妈妈的牌桌  /  练习局')
  const illustration =
    art < 0
      ? ''
      : `<div class="print"><div style="background-image:url(./memory.webp);background-size:200% 200%;background-position:${(art % 2) * 100}% ${Math.floor(art / 2) * 100}%"></div></div>`
  return {
    title: say('The Red Toolbox', '红色工具箱'),
    html: `<article class="novel reader memory memory-${m} ${art < 0 ? 'dark' : ''} ${cards ? 'lesson' : ''}"><div class="chapter">${label}</div>${illustration || cards}<section>${caption ? '<blockquote>' + caption + '</blockquote>' : bubbles(lines)}<div class="choices">${actions}</div><footer>${btn('skipMemory', say('Skip prologue ›', '跳过序章 ›'))}</footer></section></article>`,
  }
}
