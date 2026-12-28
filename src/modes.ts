export const modes: Record<
  string,
  {
    title: string
    sub: string
    brand: string
    names: string[]
    quick: string[]
    hits?: string[]
    lines?: Record<string, string[]>
  }
> = {
  velvet: {
    title: 'Italian Brainrot',
    sub: '9 characters · 3 lineups',
    brand: 'Pocket Kings',
    names: [
      'Tralalero Tralala',
      'Tung Tung Tung Sahur',
      'Bombardiro Crocodilo',
      'Brr Brr Patapim',
      'Trippi Troppi',
      'Ballerina Cappuccina',
      'Cappuccino Assassino',
      'Chimpanzini Bananini',
      'Bombombini Gusini',
    ],
    quick: ['Mamma mia', 'Brrravo', 'Run it back'],
  },
  dongbei: {
    title: '东北大乱斗',
    sub: 'Harbin nights · Northeastern Chinese banter',
    brand: '东北大乱斗',
    names: [
      '冻梨哥',
      '铁岭彪哥',
      '锅包肉姐',
      '老冰棍儿',
      '大碴子',
      '雪王叔',
      '铁锅妹',
      '大葱哥',
      '小烧烤',
    ],
    quick: ['老铁，稳住！', '你瞅啥？', '贼拉牛！'],
    lines: {
      Fold: [
        '拉倒吧，啥破牌！',
        '这牌忒磕碜了',
        '不扯了，烤串去',
        '这把指定白给',
        '俺先猫一会儿',
        '哎呀，整岔劈了',
      ],
      Check: [
        '我瞅瞅咋回事儿',
        '不着急，唠会儿',
        '你先整呗',
        '咋的，没动静啊？',
        '白瞅一眼，真香',
        '搁这儿等啥呢？',
      ],
      Call: [
        '跟就跟呗，咋地？',
        '你可劲儿忽悠',
        '虎谁呢，老铁？',
        '俺也去凑个热闹',
        '哎呀妈呀，又搭点儿',
        '你这点儿不够塞牙缝',
      ],
      Bet: [
        '整个小的试试水',
        '来盘锅包肉钱',
        '老铁，接招儿！',
        '先垫吧垫吧',
        '别磨叽，整！',
        '这把贼拉稳',
      ],
      Raise: [
        '再给你添一勺！',
        '不服咱比划比划',
        '必须安排上！',
        '这回玩儿大扯了',
        '你搁这儿养鱼呢？',
        '瞅给你嘚瑟的',
      ],
      'All in': [
        '梭哈！爱咋咋地！',
        '裤衩子都押上！',
        '干就完了，老铁！',
        '哎我操，全整里了',
        '冻梨摊子也押了',
        '这把不过了！',
      ],
      Win: [
        '嘎嘎香！',
        '今晚铁锅炖大鹅！',
        '咋样，没毛病吧？',
        '赢麻了，整点儿串',
        '倍儿有面儿！',
        '老铁，敞亮！',
      ],
      Lose: [
        '这他妈啥玩意儿？',
        '完犊子，全搭里了',
        '河牌给我整懵了',
        '白忙活一大晌',
        '这把稀碎啊',
        '我心拔凉拔凉的',
      ],
    },
  },
  bompton: {
    title: 'Bompton After Dark',
    sub: 'Chrome, palm trees & parking-lot beef',
    brand: 'Bompton',
    names: [
      'Lil Chrome',
      'Big Rims',
      'DJ Fold',
      'Pops',
      'Dub',
      'Miss Cash',
      'Lil Dice',
      'Big Stack',
      'Lucky Lou',
    ],
    quick: ['Say less', 'Run it back', 'You wildin’'],
    hits: [
      'ALL GAS!',
      'RUN IT UP',
      'YO, CHILL!',
      'I’M GOOD',
      'LOCKED IN',
      'GOT SMOKED',
      'I’M OUT',
      'BIG W',
    ],
    lines: {
      Fold: [
        'Nah, I’m straight',
        'Man, hell nah',
        'Y’all got that',
        'I’m out, fool',
        'These cards dusty',
        'I’m takin’ the 105',
      ],
      Check: [
        'I’m chillin’, homie',
        'Go ’head, big dog',
        'Ain’t costin’ me shit',
        'Lemme peep that',
        'We cruisin’',
        'Free look? Bet.',
      ],
      Call: [
        'You ain’t slick',
        'I gotta see this shit',
        'Say less, fool',
        'Run that, homie',
        'You bluffin’ for sure',
        'Quit playin’ with me',
      ],
      Bet: [
        'Lil’ gas money',
        'Put somethin’ on it',
        'This for the rims',
        'Two tacos deep',
        'Don’t trip, it’s light',
        'Check the hydraulics',
      ],
      Raise: [
        'Run that shit up',
        'Big talk, lil’ stack',
        'Where yo chips at?',
        'Up it, big dawg',
        'Put it on the hood',
        'Bounce that six-four',
      ],
      'All in': [
        'Fuck it, pink slips!',
        'Whole damn lowrider',
        'I’m all the way in',
        'Even the spare tire!',
        'Gas tank on E, fool',
        'There go the rent',
      ],
      Win: [
        'That’s a wrap, foo',
        'Westside, baby!',
        'Fresh rims tonight',
        'Who got tacos?',
        'Y’all paid my tags',
        'We up, homie!',
      ],
      Lose: [
        'Man, that’s foul',
        'The river did me dirty',
        'Aw hell, my rims',
        'I’m on the bus now',
        'Y’all saw that shit?',
        'This some bullshit',
      ],
    },
  },
}
let previous: Record<string, string> = {}
export function quip(theme: string, key: string, fallback: string) {
  const choices = modes[theme].lines?.[key]
  if (!choices) return fallback
  const others = choices.filter((x) => x !== previous[key])
  return (previous[key] = others[Math.floor(Math.random() * others.length)])
}
