import { modes, quip } from './modes.ts'
import { say, zh } from './lang.ts'
// Fold, check, call, bet, raise, shove, win, lose. Alternative lines split by /.
const voices: Record<string, string[]> = {
  garage: [
    'Scrap it/This hand failed inspection|Idling/Don’t touch the paint|I’ll pay for parts/Just a test drive|Labour costs extra/That’s the deposit|Turbo time/Double the invoice|Sell the bloody lift!|Runs like new!/Keep the change|That was the rent/Shit. Tow me home.',
    '报废吧/这牌过不了年检|先怠速/别碰我的漆|零件钱我出/试驾一下|工时另算/先交定金|涡轮增压！/维修费翻倍|举升机都卖了！|跟新的一样/不用找了|那可是房租/靠，拖我回家',
  ],
  perkele: [
    'Even the towel folded/Off to the ice hole|Silence. Finally./Who sat on my glasses?|I smell burnt bluff/One more ladle|Put the sausage on/That’s my beer money|More steam, damn it!/Top bench, coward!|Perkele! Even the towel!/The cabin goes too!|I own this lake now!/Damn fine steam|My towel was on credit/That was the wrong lake',
    '毛巾都弃了/我去跳冰湖|总算清静了/谁坐我眼镜上了？|闻着像糊了的诈唬/再来一勺|烤肠摆上/我的啤酒钱|他妈的再浇点水！/有种坐最上层！|妈的，毛巾也押了！/木屋也押上！|这湖归我了！/这蒸汽真带劲|毛巾还是赊的/跳错湖了',
  ],
  korea: [
    'I was never here/Redact that hand|Awaiting orders/Applause break|A unanimous call/For the record|Five-year plan/State investment|Revise the statistics/Double the parade|Entire national budget!|As officially predicted!|Cut the broadcast!/Technical difficulties',
    '查无此人/这手删掉|等待指示/鼓掌时间|全票通过/记录在案|五年计划/国家投资|修改统计/阅兵加倍|国家预算全押了！|完全符合预期！|快切广告！/技术故障',
  ],
  yacht: [
    'Abandon ship/Seasick already|Dead calm/Watch the horizon|I see your wake/One last crossing|Fuel isn’t free/Pay the crew|Storm coming/Full throttle|Bet the damn boat!|Captain now!/Breakfast on me|I’ll swim home/Where’s my lifeboat?',
    '弃船/已经晕了|风平浪静/看海平线|看见你的尾浪了/最后一趟|油钱很贵/给船员发薪|暴风雨来了/全速前进|船也押了！|现在我是船长/早餐我请|游回家吧/救生艇呢',
  ],
  casino: [
    '',
    '这把算了/让给你|过/你先来|跟了/我想看看|我来开局/来点彩头|再加一点/玩大点|全下！/就剩这些了|好险/承让|好牌/被你抓到了',
  ],
  velvet: [
    '',
    '烂牌滚吧/保住房租了|白嫖真香/你先来老板|抓你诈唬/管他呢跟了|披萨钱/交租了|筹码再见/加到天上去|刹车坏了！/存款再见|又活过来了/技术差距|什么鬼啊/怪河牌',
  ],
  bompton: [
    '',
    '我撤了兄弟/车钥匙得留着|先晃一圈/你先秀|我跟上了/唬谁呢|轮毂钱/先踩点油|音量拉满/再轰一脚|油门到底！|车牌钱有了/今晚我请|得坐公交了/靠，我的轮毂',
  ],
  macau: [
    'Last ferry!/These cards are rubbish|Let my hair dry/Tea first|I’ve known you since diapers/One more bowl of noodles|My shades cost more/Tea fee up front|Mess with my chips, not my hair!/Raise the ferry fare|Every last pataca!|Supper’s on me!/Hair gel paid off|There goes my shirt/Damn, missed the boat',
    '',
  ],
  dongbei: [
    'These cards stink/Off for skewers|Don’t rush me/Let me thaw out|What’re you staring at?/I’m coming too|Dumpling money/Heat the wok|Crank up the fire!/Another round of skewers|The whole damn stew!|That’s how it’s done!/Hotpot tonight|Frozen solid/Damn river',
    '',
  ],
}
const actions = ['Fold', 'Check', 'Call', 'Bet', 'Raise', 'All in', 'Win', 'Lose']
const quips: Record<string, string[][][]> = Object.fromEntries(
  Object.entries(voices).map(([id, langs]) => [
    id,
    langs.map((s) => s.split('|').map((v) => v.split('/'))),
  ]),
)
export function dialogue(id: string, action: string, fallback: string, index: number) {
  const rows = quips[id][+zh]
  if (!rows[0][0]) return quip(id, action, fallback, index)
  const list = rows[Math.max(0, actions.indexOf(action))]
  return list[Math.floor(Math.random() * list.length)]
}
export function quick(id: string) {
  const cn: Record<string, string[]> = {
    garage: ['好车', '扳手递一下', '加满油'],
    perkele: ['再来点蒸汽！', '跳冰湖吗？', '留条毛巾'],
    casino: ['好牌', '好运', '打得漂亮'],
    velvet: ['我的天', '牛啊', '再来'],
    bompton: ['懂了', '再来', '太狂了'],
    korea: ['全票通过', '查记录', '无可奉告'],
    yacht: ['靠岸了', '好收获', '上船啦'],
  }
  const en: Record<string, string[]> = {
    dongbei: ['Easy, buddy!', 'What’re you looking at?', 'Damn good!'],
    macau: ['Quit pretending!', 'Winner buys supper!', 'Save the ferry fare!'],
    velvet: ['Oh my!', 'Bravo!', 'Run it back'],
  }
  return (zh ? cn : en)[id] ?? modes[id].quick
}
export function nameOf(id: string, index: number) {
  if (id === 'bompton' && index === 0) return say('The Pimp', '皮条客')
  if (id === 'korea' && index === 0) return say('Kim Jong Un', '金正恩')
  if (!zh && id === 'dongbei')
    return [
      'Old Wang',
      'Cui',
      'Uncle Bao',
      'Big Liu',
      'Corn King',
      'Snow King',
      'Wok Girl',
      'Scallion',
      'BBQ',
    ][index]
  if (!zh && id === 'macau')
    return ['Tony', 'Aunt May', 'Gold Chan', 'Ming', 'Ling', 'Uncle Ho', 'Fanny', 'Bo', 'Jane'][index]
  return modes[id].names[index]
}
