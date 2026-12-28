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
    sub: '哈尔滨 · 冻梨、锅包肉、整点儿大的',
    brand: '东北大乱斗',
    names: ['冻梨哥', '铁岭彪哥', '锅包肉姐', '老冰棍儿'],
    quick: ['老铁，稳住！', '你瞅啥？', '贼拉牛！'],
    hits: [
      '全押！咋地！',
      '整一把！',
      '哎呀妈呀！',
      '拉倒吧！',
      '妥了！',
      '完犊子了',
      '凉透了',
      '真带劲',
    ],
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
    names: ['Lil Chrome', 'Big Rims', 'DJ Fold', 'Pops'],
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

// Keep poker terms and player-authored messages in their original language.
const zh = new Map(
  Object.entries({
    'Pocket Kings': '东北大乱斗',
    Resume: '接着整',
    'Leave & play solo': '离桌，自己玩儿',
    'New solo game': '单人开新局',
    'Local Multiplayer': '本地联机',
    'How to play': '咋玩儿',
    'Hand history': '本局记录',
    'Table style': '牌桌风格',
    'Table style · 东北大乱斗': '牌桌风格 · 东北大乱斗',
    'Changes the art and banter on this device. Same cards, same rules.':
      '只换你这边的画风和唠嗑方式，规矩照旧。',
    'Play chips only · 30 seconds per turn': '只玩虚拟筹码 · 每人限时 30 秒',
    'No actions yet.': '还没人出手呢。',
    'Waiting for host': '等房主发牌',
    'Next hand': '下一把',
    'Play again': '再来一局',
    'Connect on the same Wi-Fi. Keep the game open on at least one device. Use a code with internet or pair manually offline.':
      '大家连同一个 Wi-Fi，至少留一台设备开着游戏。能上网就用房间码，没网就手动配对。',
    Nickname: '起个名儿',
    'No local connection. Check your browser and Wi-Fi settings.':
      '没找到本地连接，瞅瞅浏览器和 Wi-Fi 设置。',
    'Room code': '房间码',
    'Host on this device': '我来开桌',
    Join: '加入',
    'Pair with an invite': '用邀请配对',
    'Use local Node server': '用本地 Node 服务器',
    'Table chat': '牌桌唠嗑',
    'Back to game': '回去接着玩',
    'Back to room': '回房间',
    'Say something…': '唠两句呗…',
    'Start the conversation.': '咋都不吱声呢？',
    'Pair offline': '离线配对',
    'Paste the invitation from the host.': '把房主发的邀请粘这儿。',
    'Paste invite': '粘贴邀请',
    'Create reply': '生成回复',
    'Invite a player': '拉个老铁来',
    'Send reply': '发送回复',
    'Share this invite with one player. They choose Pair with an invite and send a reply.':
      '把邀请发给一个老铁。让对方选“用邀请配对”，再把生成的回复发给你。',
    'Send this reply to the host. Stay here until connected.': '把回复发给房主，先别关，等连上了再说。',
    'Copy invite': '复制邀请',
    'Copy reply': '复制回复',
    'Paste their reply': '粘贴对方的回复',
    Connect: '连接',
    'Create offline invite': '生成离线邀请',
    'Leave table': '离桌',
    '+ Add bot': '加个电脑玩家',
    'Remove bot': '撤个电脑玩家',
    'Linking players…': '正在连接…',
    'Deal cards': '发牌',
    'Direct connection · Chat stays at this table.': '设备直连 · 唠嗑内容只在本桌显示。',
    'Direct connection · Waiting for host to deal.': '设备直连 · 等房主发牌。',
    'Share your room code. Keep this tab open.': '把房间码发给老铁，别关这页。',
    'Share the code with friends on your Wi-Fi.': '把房间码发给同一 Wi-Fi 下的老铁。',
    'Connecting…': '正连着呢…',
    'Preparing connection…': '准备连接…',
    'Enter the seven-character room code.': '输入七位房间码。',
    'Still waiting. Check the code or pair manually.': '还没连上。核对房间码，或者手动配对。',
    'Invalid or expired pairing text. Create a fresh invitation.':
      '配对内容无效或已过期，重新发个邀请吧。',
    'Copied.': '复制好了！',
    'Select and copy the text above.': '选中上面的内容再复制。',
    'Use manual pairing on this device.': '这台设备请用手动配对。',
    'Code service unavailable. Use manual pairing.': '房间码服务不可用，请手动配对。',
    'Room unavailable. Check the code.': '没找着这个房间，再瞅瞅房间码。',
    'Code service offline. Existing connections stay active.': '房间码服务离线，已连上的照常玩。',
    'Connection failed. Try manual pairing.': '没连上，试试手动配对。',
    'Host unavailable. Try again.': '房主掉线了，再试试。',
    'Table full or hand in progress. Try between hands.': '人满了或者这把还没打完，等下把再试。',
    'No open seats.': '没空位了。',
    'Could not link all players.': '有老铁连不上。',
    'Mesh connection failed. Check Wi-Fi isolation.': '直连失败，检查 Wi-Fi 是否开启了设备隔离。',
    'Make the best five-card hand from your two cards and the five on the table. Check for free, call to match, bet or raise to increase the price, or fold to sit out.':
      '手里两张，桌上五张，凑出最牛的五张。没人下注就能 Check，跟注选 Call，下注选 Bet，加注选 Raise，不想跟就 Fold。',
    'The dealer (D) rotates each hand. The small blind (SB) posts {sb} chips and the big blind (BB) posts {bb}. With two players, the dealer also posts the small blind. Solo play is untimed. In multiplayer, after 30 seconds you check or fold. Every hand starts with a fresh shuffle. Bots use their own cards and public information only.':
      'Dealer（D）每把轮换。SB 出 {sb}，BB 出 {bb}。俩人玩儿时 Dealer 兼 SB。单人游戏不限时。多人游戏 30 秒超时自动 Check 或 Fold。每把都重新洗牌，电脑玩家只能看自己的牌和公开信息。',
    'Strongest first': '牌型从大到小',
    'Local server': '本地服务器',
    'Reconnecting…': '正在重连…',
    'Check your Wi-Fi connection.': '检查一下 Wi-Fi。',
    'Return to solo': '返回单人游戏',
    'Table closed': '牌桌已关闭',
    'Your turn · 30s': '该你了 · 30 秒',
    'Use HTTPS for direct play.': '直连请使用 HTTPS。',
  }),
)
export function chinese(text: string) {
  return (
    zh.get(text) ??
    text
      .replace(/^Room /, '房间 ')
      .replace(/^Host changed · /, '新房主 · ')
      .replace(/ · Hand refunded$/, ' · 已退回筹码')
      .replace(/ joined$/, ' 来了')
      .replace(/ left · bot takes over$/, ' 走了，电脑接手')
      .replace(/ left$/, ' 走了')
      .replace(/ is hosting · hand refunded and redealt$/, ' 当房主，已退回筹码重新发牌')
      .replace(/ is hosting$/, ' 当房主')
  )
}
export function localizePanel(dialog: HTMLDialogElement) {
  const nodes = document.createTreeWalker(dialog, NodeFilter.SHOW_TEXT)
  while (nodes.nextNode()) {
    const node = nodes.currentNode as Text
    if (!node.parentElement.closest('.messages,.record,.modeCard,.playerLine'))
      node.data = chinese(node.data)
  }
  for (const field of dialog.querySelectorAll<HTMLInputElement>('[placeholder]'))
    field.placeholder = chinese(field.placeholder)
}
