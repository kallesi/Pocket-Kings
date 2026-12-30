import { deal, type Game } from './poker.ts'
import type { BotLevel, BotStyle } from './strategy.ts'

// Each stop has three freezeouts. A line is a matched English / Chinese pair.
export const route = [
  [
    'garage',
    'Helsinki · Bay 3',
    '赫尔辛基 · 三号车间',
    'The wrong key',
    '拿错的钥匙',
    'At Mum’s funeral, six strangers ask you for an oil change. That evening your sister Aino rolls up the shutter. Six cars. Six engines already warm. “She wasn’t much of a mechanic,” Aino says, dealing across the bonnet. “Neither are you. Sit down.”',
    '妈妈葬礼上，六个陌生人找你换机油。当晚，姐姐艾诺拉开卷帘门。六辆车，引擎都是热的。“妈修车的手艺真不怎么样。”艾诺在车盖上发牌，“你也一样。坐吧。”',
    'Cash only',
    '只收现金',
    'Under the spare tyre sits Mum’s red toolbox. Inside, a ferry ticket, a brass key and a receipt for seven years of rent, paid in advance. The landlord arrives with a tin of biscuits. He takes the lid off. Chips.',
    '备胎下面藏着妈妈的红工具箱。里面有船票、铜钥匙，还有一张预付七年房租的收据。房东拎着饼干盒来了。盖子一开，全是筹码。',
    'The night shift',
    '夜班',
    'Aino won’t come. Someone has to fix the cars. She draws a little square on your wrist in blue biro. “When you find out what she did on Tuesdays, ring me. Don’t write. I want to hear you lying.”',
    '艾诺不肯走，总得有人修车。她用蓝圆珠笔在你手腕上画了个方框。“查到妈每周二干什么就给我打电话。别写信，我想听听你撒谎的声音。”',
  ],
  [
    'perkele',
    'Kuopio · Smoke sauna',
    '库奥皮奥 · 烟熏桑拿',
    'Steam damage',
    '水汽入侵',
    'Eero reads the ferry ticket through steamed-up glasses. “This is a coat-check stub.” He returns with Mum’s coat. The sleeves are full of hotel matches. One pocket is sewn shut with blue thread.',
    '埃罗隔着雾蒙蒙的镜片看船票。“这是寄衣牌。”他拿回妈妈的大衣。袖子里塞满酒店火柴，只有一个口袋用蓝线缝死了。',
    'Ninety degrees',
    '九十度',
    'The sauna rule is simple. Whoever mentions the heat has to fetch water from the lake. You ask why the cards are laminated. Eero hands you a bucket. “Close enough.”',
    '这里规矩很简单，谁说热谁去湖里打水。你问扑克牌为什么要塑封。埃罗递给你一个桶。“差不多一个意思。”',
    'Cold plunge',
    '冰湖',
    'You unpick the seam with a fish hook. Inside is a photo of a red convertible in California. Eero’s thumb covers the driver. “Your mum bought me this place,” he says. “She made me promise never to tell the winner.”',
    '你用鱼钩挑开线。照片上是加州的一辆红色敞篷车。埃罗用拇指挡住司机。“你妈给我买了这地方。她让我发誓，绝不能告诉赢家。”',
  ],
  [
    'bompton',
    'Compton · Sunday lowriders',
    '康普顿 · 周日车会',
    'The spare',
    '备胎',
    'The convertible is parked outside a laundromat, bouncing in time with a dryer full of trainers. Its owner, Dee, recognises the toolbox. “That thing still pull to the left?” she asks. It does.',
    '敞篷车停在洗衣店外，跟着烘干机里几双球鞋的节奏上下跳。车主迪一眼认出工具箱。“那玩意儿还往左偏吗？”还真是。',
    'Blue carbon',
    '蓝色复写纸',
    'Dee slides a repair order under your chips. Every Tuesday for twelve years, somebody paid for a stranger’s first set of wheels. The signature is a little blue square. You hide your wrist under the table.',
    '迪把一张修车单塞到筹码下面。十二年来，每逢周二，都有人出钱给陌生人买人生第一辆车。签名是个蓝方框。你把手腕藏到桌下。',
    'No reverse',
    '没有倒挡',
    '“I was number four,” Dee says. “Your mother was number one.” She puts a tape in the dash. Mum’s voice, younger than yours, says in awful Italian, “Please stop sending me sharks.”',
    '“我是四号。你妈是一号。”迪把磁带塞进车里。妈妈的声音比现在的你还年轻，用蹩脚的意大利语说：“求你别再寄鲨鱼了。”',
  ],
  [
    'velvet',
    'Naples · Teatro dei Denti',
    '那不勒斯 · 牙齿剧院',
    'The understudy',
    '替补演员',
    'An enormous shark in sneakers takes your ticket. A tiny man inside it whispers, “I’m a qualified dentist.” The whole theatre is playing poker. The audience holds up scorecards whenever somebody folds.',
    '一条穿球鞋的大鲨鱼收走你的票。里面的小个子悄声说：“我有牙医执照。”全剧场都在打牌。每有人弃牌，观众就举牌打分。',
    'The strings',
    '提线',
    'Backstage, a puppeteer shows you a wall of unpaid invoices. Each has a blue square. “Your mother’s charity?” He laughs so hard a wooden espresso cup kicks you in the shin. “That was her debt.”',
    '后台的木偶师指给你看满墙欠款单，每张都有蓝方框。“你妈做慈善？”他笑得一只木头咖啡杯踢中了你的小腿。“那是她欠的债。”',
    'One more bow',
    '再谢一次幕',
    'The shark bows. From its mouth tumbles a whole suitcase of postcards addressed to Aino. You call her. She answers before the first ring finishes. “Have you opened the bottom of the box yet?”',
    '鲨鱼鞠躬，嘴里掉出整整一箱寄给艾诺的明信片。你打给她，铃还没响完她就接了。“工具箱的底层，你打开了吗？”',
  ],
  [
    'dongbei',
    'Harbin · The night train',
    '哈尔滨 · 夜班车',
    'Hard sleeper',
    '硬卧',
    'The brass key fits a lock beneath a false floor. A ledger. Two columns, no numbers. On the left, names. On the right, things like “can mend a cello” and “keeps a spare bed made up.”',
    '铜钥匙打开了夹层里的锁。一本账簿，两栏，没有数字。左边是名字，右边写着“会修大提琴”“家里常备一张铺好的床”。',
    'Dumpling maths',
    '饺子账',
    'Auntie Liu counts out twelve dumplings. You eat three. “Now you owe nine,” she says. You object. She pushes the plate toward the next compartment. “I didn’t say you owed them to me.”',
    '刘姨数出十二个饺子。你吃了三个。“这下你欠九个。”你不服。她把盘子往隔壁包厢一推。“我又没说你欠的是我。”',
    'Last carriage',
    '末节车厢',
    'The last page is torn. You shade the dented paper with a pencil. Two names appear. Aino’s, then yours. Beside hers, “keeps the lights on.” Beside yours, nothing.',
    '最后一页被撕了。你拿铅笔轻轻涂过纸上的压痕，两个名字浮现出来。艾诺，旁边写着“守灯的人”。然后是你，旁边一片空白。',
  ],
  [
    'macau',
    'Macau · The midnight ferry',
    '澳门 · 午夜渡轮',
    'Exact change',
    '不设找赎',
    'A dealer with immaculate hair charges you one terrible secret for the crossing. You admit you sold Mum’s wedding ring. He gives you change. “It was brass. She sold the real one in ’88.”',
    '发型一丝不乱的荷官收船费，要一个难以启齿的秘密。你承认卖了妈妈的婚戒。他居然还找了零。“那是黄铜的。真的她八八年就卖了。”',
    'Outside the frame',
    '镜头之外',
    'He was the boy in the convertible. He shows you the rest of the photograph. Mum is asleep in the passenger seat, mouth open. At the wheel, a girl in a red bandana. Aino was here.',
    '他就是敞篷车里的男孩。他给你看了完整的照片。妈妈张着嘴在副驾睡着了。握方向盘的女孩扎着红头巾。艾诺来过。',
    'Collect call',
    '对方付费',
    '“I went everywhere with her,” Aino says. “You got Sundays. I got petrol stations.” You try to remember her last birthday. All you can picture is the cake she made for yours.',
    '“她去哪儿都带我。你有星期天，我只有加油站。”艾诺说。你努力回忆她上次过生日的情景，脑子里只有她给你做的生日蛋糕。',
  ],
  [
    'casino',
    'Monte Carlo · The service entrance',
    '蒙特卡洛 · 员工通道',
    'Dinner jacket',
    '晚礼服',
    'The casino lends you a jacket. Inside the pocket is a folded napkin with your usual coffee order on it. Aino always thinks of everything. For the first time, this strikes you as a terrible thing to do to somebody.',
    '赌场借了你一件礼服。口袋里有张餐巾，写着你喝咖啡的习惯。艾诺总能想到一切。你第一次意识到，让一个人操这么多心，是件很残忍的事。',
    'The winner',
    '赢家',
    'Frank shakes your hand with both of his. “I won the first game. Your mother took second. I got a watch. She got the box.” He winds the watch. It makes a sound like a tiny car refusing to start.',
    '弗兰克双手握住你的手。“第一场我赢了，你母亲第二。我拿了表，她拿了箱子。”他拧动表冠，声音像一辆怎么也打不着火的小汽车。',
    'A seat for two',
    '两个人的位子',
    'The final invitation is for one passenger. You cross out your name and write Aino’s. The clerk looks relieved. “Thank God. She’s been doing the same thing with yours all week.”',
    '决赛请柬只许一人登船。你划掉自己的名字，写上艾诺。办事员松了口气。“谢天谢地。她这星期一直划掉自己的，写上你的。”',
  ],
  [
    'yacht',
    'Mediterranean · The Second Place',
    '地中海 · 亚军号',
    'All aboard',
    '全员登船',
    'Aino is already aboard, elbow-deep in the port engine. “There’s your problem,” she says, pulling out a spotless white glove. The dealer at the top of the stairs puts one hand behind his back.',
    '艾诺已经上船，半条胳膊伸进左舷发动机。“毛病在这儿。”她拽出一只雪白的手套。楼梯顶上的荷官默默把一只手背到身后。',
    'Tuesday money',
    '星期二的钱',
    'The prize is enough to sell the garage and disappear. Aino says she wants a Tuesday. One whole day when nobody calls her about a gearbox, a debt or a little brother. You ask if next Tuesday will do.',
    '奖金够你们卖掉修车铺远走高飞。艾诺说她只想要一个星期二。整整一天，没人为变速箱、欠债或弟弟给她打电话。你问，下周二行吗？',
    'The last chair',
    '最后一把椅子',
    'Dawn. The dealer asks what to do with the empty chair beside you. “Leave it.” You turn the red toolbox round so its good side faces the sea. For once you know exactly what you’ll do if you win.',
    '天亮了。荷官问你身边的空椅子怎么办。“留着。”你转了转红工具箱，让没磕坏的那面朝海。这一次你很清楚，赢了该做什么。',
  ],
]
export const ending = [
  'From the stern you ring the garage. Your own voice answers. “We’re closed on Tuesdays. If you’re stuck, stay with the car. I’ll come get you.” Aino takes the pencil and fills in the blank beside your name. “Shows up.” Then she throws her phone into the sea. It rings on the way down.',
  '你站在船尾给修车铺打电话。听筒里传来自己的录音：“周二休息。要是抛锚了，守着车。我来接你。”艾诺拿起铅笔，在你名字旁的空白处写下：“说到就到。”然后她把手机扔向大海。落水之前，电话响了。',
]
export const stages = route.length * 3
export type Journey = { stage: number; game?: Game; attempts: number }
export function event(stage: number) {
  const stop = Math.floor(stage / 3),
    round = stage % 3
  const level: BotLevel = stage < 5 ? 'Drunk' : stage < 15 ? 'Casual' : 'Regular'
  const style: BotStyle = (['Balanced', 'Bluffy', 'Conservative'] as const)[(round + stop) % 3]
  const count = [5, 8, 23].includes(stage)
    ? 2
    : Math.min(10, 3 + Math.floor(stop / 2) + [0, 2, 4][round])
  const stack = stage === 23 ? 300 : [100, 60, 160][round]
  const interval = stage === 23 ? 12 : [8, 5, 10][round]
  return { stop, round, level, style, count, stack, interval, scene: route[stop] }
}
export function tournament(stage: number, prev?: Game) {
  const { level, style, count, stack, interval } = event(stage)
  const small = Math.min(stack, 2 ** Math.floor((prev?.hand ?? 0) / interval))
  // Keep the seat identity for portraits, but close the gaps left by knockouts.
  // deal advances clockwise from the old button even if its owner just busted.
  if (prev) {
    const players = prev.players.filter((p) => p.stack > 0)
    const button = prev.players.slice(0, prev.button + 1).filter((p) => p.stack > 0).length - 1
    prev = { ...prev, players, button }
  }
  const names = prev?.players.map((p) => p.name) ?? Array.from({ length: count }, (_, i) => String(i))
  const g = deal(names, prev, stack, { small, big: small * 2 })
  g.botLevel = level
  g.botStyle = style
  return g
}
export function advanceTour(j: Journey): Journey {
  const g = j.game
  if (!g?.result) return j
  if (!g.players[0].stack) return { stage: j.stage, attempts: j.attempts + 1 }
  if (g.over) return { stage: j.stage + 1, attempts: 0 }
  return { ...j, game: tournament(j.stage, g) }
}
