type Line = [string, string]
export type Speech = [string, string, string][]
interface Scene {
  title: Line
  inspect: Line
  options: [Line, Line]
  beats: [Speech, Speech, Speech, Speech]
}
export const script: Scene[] = [
  {
    title: ['Oil changes at a funeral', '葬礼上换机油'],
    inspect: ['Lift the shutter', '拉开卷帘门'],
    options: [
      ['Tell them about Tuesday', '把周二的事说出来'],
      ['Promise the Volvo by Monday', '答应周一还车'],
    ],
    beats: [
      [
        [
          'Axel',
          'Sorry about your mum. Could you do a Volvo by Tuesday?',
          '你妈的事，我很难过。沃尔沃周二能修好吗？',
        ],
        ['You', 'At her funeral, Axel? Seriously?', '阿克塞尔，今天可是她的葬礼。'],
      ],
      [
        [
          'Aino',
          'Six owners. Six cars. The bailiff takes the lot Tuesday morning.',
          '六个车主，六辆车。周二一早，法院全收走。',
        ],
        ['You', 'What do I tell them?', '那我怎么跟他们说？'],
      ],
      [
        [
          'Axel',
          'She made me promise you’d play for her seat. Best get the tin.',
          '她要我答应，让你替她争个席位。把饼干盒拿来吧。',
        ],
        [
          'Aino',
          'Last one with chips gets the key. Even you, little brother.',
          '最后手里还有筹码的人拿钥匙。弟弟，你也算。',
        ],
      ],
      [
        ['Axel', 'Lovely. Which Monday?', '好啊。哪年的周一？'],
        [
          'Aino',
          'You want the key? Mum’s rules. Last one with chips takes it.',
          '想拿钥匙？照妈的规矩，谁的筹码撑到最后就归谁。',
        ],
      ],
    ],
  },
  {
    title: ['Bay three', '三号车间'],
    inspect: ['Pull the box out', '拖出箱子'],
    options: [
      ['Let Aino open it', '让艾诺开'],
      ['Try the loose hinge', '拆掉松动的铰链'],
    ],
    beats: [
      [
        [
          'Axel',
          'Jack it up. Your mum left you something under the spare.',
          '顶起来。你妈在备胎下面给你留了东西。',
        ],
        ['You', 'You kept the red box?', '红箱子你还留着？'],
      ],
      [
        ['Aino', 'You used to sit on it to reach the table.', '小时候你得坐上去才够得着牌桌。'],
        ['You', 'Still got her key?', '你还留着钥匙？'],
      ],
      [
        [
          'Aino',
          'Six bus fares and a ticket to Kuopio. She counted out the exact change.',
          '六份车钱，一张去库奥皮奥的票。连零钱都算好了。',
        ],
        ['You', 'She always did.', '她就这习惯。'],
      ],
      [
        ['You', 'Six loan notices. All in Mum’s name.', '六张催款单。全写着妈的名字。'],
        ['Aino', 'Keep that blue ticket. You’ll need it in Kuopio.', '蓝票收好。到库奥皮奥得用。'],
      ],
    ],
  },
  {
    title: ['One-way fare', '单程票'],
    inspect: ['Give Aino the timetable', '把时刻表给艾诺'],
    options: [
      ['Ask her to come', '叫她一起走'],
      ['Leave her the cash', '把钱留给她'],
    ],
    beats: [
      [
        [
          'Aino',
          'Mum borrowed against their cars. Win her place back on the circuit and Frank calls off the auction.',
          '妈拿他们的车做了抵押。赢回她的巡回赛席位，弗兰克就撤销拍卖。',
        ],
        ['You', 'Did she ask for me at the hospital?', '她在医院有没有问起我？'],
      ],
      [
        ['Aino', 'Give me your wrist.', '手给我。'],
        [
          'You',
          'That little square again? You used to write home inside it.',
          '又画小方框？以前你都在里面写家里电话。',
        ],
      ],
      [
        [
          'Aino',
          'I’ll stall the bailiff. You call me this time, OK?',
          '法院那边我来拖。这次记得给我打电话，好吗？',
        ],
      ],
      [
        ['Aino', 'Check your sandwich when you get hungry.', '饿了记得看看三明治。'],
        ['You', 'You put the money back in there, didn’t you?', '你又把钱夹进去了吧？'],
      ],
    ],
  },
  {
    title: ['A coat for the crossing', '过湖的大衣'],
    inspect: ['Hand over the blue ticket', '递上蓝票'],
    options: [
      ['Ask when Mum was here', '问妈什么时候来过'],
      ['Ask what she owed him', '问妈欠他多少'],
    ],
    beats: [
      [
        ['You', 'When’s the ferry?', '渡船几点开？'],
        [
          'Eero',
          'You’re sitting in it. I put a sauna in last winter.',
          '你就坐在船里。去年冬天我改成桑拿了。',
        ],
      ],
      [
        [
          'Eero',
          'You waited two hours for a boat with a bloody cloakroom ticket?',
          '你拿张寄衣票等了俩钟头的船？',
        ],
        ['You', 'Number twelve. What did she leave?', '十二号。她存了什么？'],
      ],
      [
        [
          'Eero',
          'Last winter. Wore that coat in ninety degrees. Wouldn’t let me hang it up till the others left.',
          '去年冬天。九十度还裹着那件大衣。人都走光了才肯脱。',
        ],
      ],
      [
        ['Eero', 'A zipper. Look, six teeth missing.', '欠我一条拉链。瞧，少了六颗齿。'],
        ['You', 'She hated waiting.', '她最没耐心。'],
      ],
    ],
  },
  {
    title: ['House rules', '船上的规矩'],
    inspect: ['Wait for the steam to clear', '等蒸汽散去'],
    options: [
      ['Show him your wrist', '亮出手腕'],
      ['Bluff. “I’m here to collect.”', '诈他：“我来收车。”'],
    ],
    beats: [
      [
        ['You', 'Why laminate the cards?', '牌怎么都塑封了？'],
        [
          'Eero',
          'First one to mention the heat gets lake water. Here’s the bucket.',
          '谁先嫌热谁去湖边打水。桶给你。',
        ],
      ],
      [
        ['You', 'Those squares on the lockers. Who uses them?', '柜门上那些方框，谁用的？'],
        ['Eero', 'Drivers. You here to collect something?', '司机。你来收什么？'],
      ],
      [
        ['Eero', 'Same mark as your wrist. Here, try the cutters.', '跟你手上一样。给，试试这钳子。'],
        ['You', 'Half a key. And that’s Aino’s writing.', '半把钥匙。这字是艾诺写的。'],
      ],
      [
        [
          'Eero',
          'Easy, boys. He’s bluffing. He hasn’t even got the right half of the key.',
          '大伙儿松手。他诈咱们呢。连钥匙都只拿对了一半。',
        ],
      ],
    ],
  },
  {
    title: ['Cold plunge', '冰湖单挑'],
    inspect: ['Borrow a fish hook', '借枚鱼钩'],
    options: [
      ['Call from the jetty', '用码头电话打'],
      ['Send the photo to Aino', '把照片发给艾诺'],
    ],
    beats: [
      [
        [
          'Eero',
          'That empty seat’s for Simo Häyhä. Don’t stare if he turns up.',
          '那把空椅子留给西莫·海于海。他要真来了，可别盯着看。',
        ],
        ['You', 'Eero. It’s not empty.', '埃罗。椅子上有人。'],
      ],
      [
        [
          'You',
          'There’s a photograph sewn into the coat. California plates.',
          '大衣里缝了张照片。加州车牌。',
        ],
        ['Mum’s note', 'Call Dee. Don’t ring from home.', '打给迪。别用家里的电话。'],
      ],
      [
        [
          'Dee',
          'Dee’s Auto. Wait. Her son? Jesus, I thought she’d paid those bastards off.',
          '迪的车行。等等，你是她儿子？天，我还以为她早就还清了。',
        ],
      ],
      [
        [
          'Aino',
          'Compton. I’ll send the address. Did you pack socks?',
          '康普顿。地址我发你。带袜子没？',
        ],
        ['You', 'How’d you know I was flying?', '你怎么知道我要坐飞机？'],
      ],
    ],
  },
  {
    title: ['Spin cycle', '脱水档'],
    inspect: ['Look under the steering column', '看方向盘下面'],
    options: [
      ['Use the Volvo key', '试沃尔沃的钥匙'],
      ['Make her go first', '让她先来'],
    ],
    beats: [
      [
        ['You', 'Hydraulics?', '液压悬挂？'],
        ['Dee', 'Bad idle. Don’t tell the kids.', '怠速不稳。别告诉那帮孩子。'],
      ],
      [
        [
          'Dee',
          'Twenty keys. Pick one. You start it, you keep it.',
          '二十把钥匙。挑一把，打得着火车归你。',
        ],
        ['You', 'More blue squares.', '又是蓝方框。'],
      ],
      [
        ['You', 'Holy shit. It starts.', '我靠，真着了。'],
        [
          'Dee',
          'Switch under my knee. Best twenty bucks I ever spent.',
          '我膝盖底下有开关。这二十块花得真值。',
        ],
      ],
      [
        ['Dee', 'See? Nail file.', '看见没？指甲锉。'],
        [
          'You',
          'Does everybody in this family know how to steal a car except me?',
          '这家人就我不会偷车吗？',
        ],
      ],
    ],
  },
  {
    title: ['The pink copy', '粉色底联'],
    inspect: ['Compare the repair orders', '核对维修单'],
    options: [
      ['Pull the staple', '拔掉订书钉'],
      ['Photograph both sheets', '拍下两张单据'],
    ],
    beats: [
      [
        ['Dee', 'Tow truck’s back. Third time this week.', '拖车又来了。这周第三趟。'],
        ['You', 'But you paid.', '可你还清了啊。'],
      ],
      [
        [
          'Dee',
          'White sheet says LOAN. Pink copy says PAID. Same number. See the extra staple hole?',
          '白纸写借款，粉色底联写已付清。编号一样。看见多出来的钉眼没？',
        ],
      ],
      [
        ['You', 'Two contracts. One car.', '两份合同。一辆车。'],
        [
          'Dee',
          'Frank sold the same debt twice. That well-dressed little haemorrhoid.',
          '弗兰克把同一笔债卖了两次。那颗西装革履的痔疮。',
        ],
      ],
      [
        ['Dee', 'Hold them up. Even the coffee stain lines up.', '叠起来。连咖啡渍都重合了。'],
        ['You', 'He sold it twice. I want that on camera.', '他卖了两次。我要拍下来。'],
      ],
    ],
  },
  {
    title: ['Side B', '磁带反面'],
    inspect: ['Turn the tape over', '给磁带翻面'],
    options: [
      ['Ask why he knows Aino', '问他怎么认识艾诺'],
      ['Ask about the shark', '问问鲨鱼'],
    ],
    beats: [
      [
        [
          'Mum • tape',
          'If he sends me one more fucking shark I’ll feed it to him.',
          '再给我寄一条他妈的鲨鱼，我就塞他嘴里。',
        ],
        ['The Pimp', 'Play that bit again.', '这句再放一遍。'],
      ],
      [
        ['You', 'That girl counting the payments. That’s my sister.', '那个在数还款的女孩，是我姐。'],
        ['The Pimp', 'I wondered when you’d recognise her.', '我还在想你什么时候才听得出来。'],
      ],
      [
        [
          'The Pimp',
          'She taught me to keep the pink copy. I taught her how to spot a runner.',
          '她教我留底联，我教她怎么看出谁想跑路。',
        ],
        [
          'The Pimp',
          'Like you. You tied your shoes twice. Take her ticket to Naples.',
          '比如你。你鞋带都系两遍了。拿上她去那不勒斯的票。',
        ],
      ],
      [
        [
          'The Pimp',
          'Naples. The idiot uses a puppet theatre as a post office. Mind the little teeth.',
          '那不勒斯。那傻子拿木偶剧院当邮局。小心那排小牙。',
        ],
      ],
    ],
  },
  {
    title: ['A full set of teeth', '一口好牙'],
    inspect: ['Follow the fishing line', '顺着鱼线找'],
    options: [
      ['Show him the blue square', '给他看蓝方框'],
      ['Give him Mum’s message', '转达母亲的原话'],
    ],
    beats: [
      [
        ['You', 'That shark just bit my ticket.', '那鲨鱼把我的票咬了。'],
        ['Dentist', 'It’s how we validate parking.', '停车票都得这么验。'],
      ],
      [
        ['You', 'Is that a real gold crown?', '真金牙？'],
        ['Dentist', 'I’m a dentist. The theatre’s a tax thing.', '我是牙医。开剧院是为了避税。'],
      ],
      [
        [
          'Dentist',
          'Aino! The only courier who tips. Here’s her dressing room key.',
          '艾诺！就她一个送信的给小费。给，她化妆间的钥匙。',
        ],
      ],
      [
        ['You', 'Mum said she’d make you eat it.', '妈说要把鲨鱼塞你嘴里。'],
        [
          'Dentist',
          'Ha! Shit. Pass me that tooth. There’s a key in it.',
          '哈！靠。那颗牙递一下。钥匙在里面。',
        ],
      ],
    ],
  },
  {
    title: ['Pull to release', '一拉就开'],
    inspect: ['Unpin the top sheet', '揭下最上面那张'],
    options: [
      ['Cut the red one', '剪红线'],
      ['Cut the blue one', '剪蓝线'],
    ],
    beats: [
      [
        [
          'You',
          'Eleven years of scorecards. Mum came second every time. Whose cups did I polish?',
          '十一年的成绩单，妈全拿第二。那我擦的是谁的奖杯？',
        ],
      ],
      [
        [
          'Dentist',
          'First gets a watch. Second gets a week driving cars. Pull either string.',
          '第一名拿表，第二名送一周车。挑根线拉吧。',
        ],
      ],
      [
        ['You', 'I just dropped a shark on a piano.', '我把鲨鱼砸钢琴上了。'],
        [
          'Dentist',
          'That’s the matinée sorted. The cups were Aino’s.',
          '午场有节目了。奖杯都是艾诺的。',
        ],
      ],
      [
        ['You', 'There’s tape over the winner’s name. Aino?', '冠军名字被胶带盖住了。艾诺？'],
        [
          'Dentist',
          'She gave me the watch. I was her first filling.',
          '表给我了。她第一颗蛀牙是我补的。',
        ],
      ],
    ],
  },
  {
    title: ['Return to sender', '查无此人'],
    inspect: ['Loosen the thread', '解开蓝线'],
    options: [
      ['Read it to Aino', '念给艾诺听'],
      ['Ask why she stopped writing', '问她为什么不回信'],
    ],
    beats: [
      [
        [
          'You',
          'Aino? I found my letters. You sent them all back unopened.',
          '艾诺？我找到那些信了。你连拆都没拆就给我退回来了。',
        ],
      ],
      [
        ['Aino', 'The one with the bump. Is your tooth still in there?', '鼓起来那封。你那颗牙还在吗？'],
        ['You', 'How did you…', '你怎么……'],
      ],
      [
        ['You', 'Dear Aino, I did the dishes again. You owe me…', '亲爱的艾诺，我又洗了碗。你欠我……'],
        [
          'Aino',
          'Six. Steam opens envelopes, genius. Check the tray on the Harbin train.',
          '六次。水蒸气能拆信，笨蛋。去哈尔滨的车上看看夹层。',
        ],
      ],
      [
        [
          'Aino',
          'I wrote every night. Look under the tray on the train. You think I’d just leave?',
          '我每晚都写。上了火车看看箱子夹层。你真以为我说走就走了？',
        ],
      ],
    ],
  },
  {
    title: ['Hard sleeper', '硬卧'],
    inspect: ['Lift the false floor', '撬开夹层'],
    options: [
      ['Read the drivers’ column', '看司机那一栏'],
      ['Read Aino’s letters', '先读姐姐的信'],
    ],
    beats: [
      [
        ['Guard', 'That box needs its own ticket.', '这箱子得单买张票。'],
        ['You', 'It’s just letters. Hang on. Why’s it ticking?', '就几封信。等等，怎么还有滴答声？'],
      ],
      [
        [
          'You',
          'Another prize watch. And a dispatch book. What’s this stamp?',
          '又一块奖表。还有本派车簿。这盖的什么章？',
        ],
        ['Liu', 'Paid in full, love. Six times.', '结清了呗，老弟。六辆全结了。'],
      ],
      [
        ['You', 'Aino delivered all six. Three years ago.', '六辆全是艾诺送的。三年前。'],
        ['Liu', 'She sat right there. Snored like a tractor.', '就坐你那旮旯。打呼噜跟拖拉机似的。'],
      ],
      [
        [
          'Aino • letter',
          'I got the last Volvo home today. Left the pink slip in the glove box. Pass your test yet?',
          '最后一辆沃尔沃今天送到家了。底联在手套箱。你驾照考过没？',
        ],
      ],
    ],
  },
  {
    title: ['A seat in the dining car', '餐车有座'],
    inspect: ['Count the dumplings', '数数饺子'],
    options: [
      ['Carry the plate next door', '给隔壁送过去'],
      ['Offer to wash up', '留下来洗碗'],
    ],
    beats: [
      [
        [
          'Liu',
          'Twelve dumplings. You ate three. How many do you owe me?',
          '十二个饺子，你造了仨。欠我几个？',
        ],
        ['You', 'Nine?', '九个？'],
      ],
      [
        [
          'Liu',
          'Who the hell charges for a gift? Frank’s got you trained.',
          '请你吃的还收啥钱？弗兰克把你给忽悠瘸了。',
        ],
      ],
      [
        [
          'Liu',
          'Next door’s the driver who sold Frank the account. Take him nine. Count ’em again when you get there.',
          '隔壁那司机把账卖给了弗兰克。给他端九个。到了再数一遍。',
        ],
      ],
      [
        [
          'Liu',
          'Put the plate down. I sold Frank a closed account. He put it back on the books.',
          '盘子撂下。我卖给弗兰克的是笔死账。他又给记上了。',
        ],
      ],
    ],
  },
  {
    title: ['Pressure marks', '纸背的字'],
    inspect: ['Rub a pencil over it', '用铅笔拓印'],
    options: [
      ['Call Aino immediately', '马上打给艾诺'],
      ['Let Liu see the signature', '让刘姨看看签名'],
    ],
    beats: [
      [['Liu', 'Somebody tore out Tuesday. Got a pencil?', '周二那页让人撕了。有铅笔没？']],
      [
        [
          'You',
          'Six cars pledged for my entry. That’s my signature. Two days after the funeral?',
          '抵押六辆车给我报名。我的签名？葬礼后两天？',
        ],
      ],
      [
        [
          'Aino',
          'Don’t shout. Please. Talk to Tony on the Macau ferry first.',
          '先别骂我。求你了。先去澳门渡轮上找托尼。',
        ],
      ],
      [
        [
          'Liu',
          'See that little square? Your sister signed it. Ask Tony in Macau why she needed you.',
          '瞅那小方框。你姐签的。去澳门问托尼，她为啥非得找你。',
        ],
      ],
    ],
  },
  {
    title: ['Exact change', '不设找赎'],
    inspect: ['Put Mum’s ring on the counter', '把妈妈的戒指放上柜台'],
    options: [
      ['Admit you lost in ten minutes', '承认十分钟就出局了'],
      ['Ask if the ring covers the fare', '问戒指够不够船费'],
    ],
    beats: [
      [
        [
          'Tony',
          'Fare’s one family secret. Exact change, please.',
          '船费是一个家里人不知道的秘密。恕不找赎。',
        ],
      ],
      [
        [
          'You',
          'I pawned Mum’s wedding ring for a buy-in. Took a month’s pay to get it back.',
          '我当了妈的婚戒交报名费。花了一个月工资才赎回来。',
        ],
      ],
      [
        [
          'Tony',
          'Nine minutes. I dealt. See my thumb? Brass. She pawned the real one in ’88.',
          '九分钟。我发的牌。看我手指，黄铜的。真戒指她八八年就当了。',
        ],
      ],
      [
        [
          'Tony',
          'For the bus, maybe. Came out of a Christmas cracker. She liked it better than the real one.',
          '坐巴士也许够。圣诞拉炮里拆出来的。她比真戒指还喜欢。',
        ],
      ],
    ],
  },
  {
    title: ['Outside the frame', '照片以外'],
    inspect: ['Ask for the uncropped print', '要那张没裁过的照片'],
    options: [
      ['Look at the photographer', '看拍照的人'],
      ['Turn the print over', '翻到照片背面'],
    ],
    beats: [
      [
        [
          'Tony',
          'Your sister was scared of the escalator. Took my whole paycheque at the table, though.',
          '你姐连扶梯都怕。上了桌，赢走我整个月的工资。',
        ],
      ],
      [
        [
          'You',
          'Aino driving Dee’s car. Mum asleep. Who’s in the mirror?',
          '艾诺开着迪的车。妈在睡觉。镜子里是谁？',
        ],
      ],
      [
        ['Tony', 'Frank. Bought the garage the day he took this.', '弗兰克。拍这照片那天买下了车行。'],
        ['You', 'I’ve been paying that prick rent for seven years?', '我给那混蛋交了七年房租？'],
      ],
      [
        ['You', '“To my favourite tenants. Frank.”', '“送给我最爱的房客们。弗兰克。”'],
        ['Tony', 'Seven years and you’ve never met your landlord?', '七年了，连房东都没见过？'],
      ],
    ],
  },
  {
    title: ['Collect call', '对方付费'],
    inspect: ['Ask about the six drivers', '问那六个司机'],
    options: [
      ['“You had no right to sign.”', '“你没权替我签字。”'],
      ['“Tell me what you need.”', '“你要我怎么帮你？”'],
    ],
    beats: [
      [
        ['You', 'I know that squeak. You’re on lift three.', '听这动静就知道你在用三号举升机。'],
        ['Aino', 'I keep meaning to oil it.', '老忘了上油。'],
      ],
      [
        [
          'Aino',
          'All six drivers agreed. I put up the garage too. Would you have come if I’d asked?',
          '六个司机都同意了。我还押上了车行。要是直接求你，你会来吗？',
        ],
      ],
      [
        [
          'Aino',
          'I know. Hold on. I can’t get this bloody… Sorry. Can you just stay on the line?',
          '我知道。等一下。这破玩意儿拧不……对不起。先别挂，好吗？',
        ],
      ],
      [
        [
          'Aino',
          'A Tuesday off. No gearboxes. No little brother to bail out. And a ten-mil socket.',
          '周二休一天。不修变速箱，不用去捞我的倒霉弟弟。再带个十毫米套筒。',
        ],
      ],
    ],
  },
  {
    title: ['Service entrance', '员工通道'],
    inspect: ['Try on the loaner', '试穿借来的礼服'],
    options: [
      ['Go to the kitchen', '去厨房'],
      ['Write a reply', '回张字条'],
    ],
    beats: [
      [
        ['Waiter', 'Service entrance, sir. Hold still.', '先生，走员工通道。别动。'],
        ['You', 'Oh God. The price tag.', '天哪，价签还在。'],
      ],
      [
        [
          'You',
          'Black coffee. Splash of cold water. Two sugars on the side. Who wrote this?',
          '黑咖啡，加点凉水，糖另放两块。这谁写的？',
        ],
      ],
      [
        [
          'Axel',
          'All six of us can see you from the garage. Comb the back as well.',
          '车行里我们六个都看得见你。后脑勺也梳一下。',
        ],
      ],
      [
        ['You', 'I asked for a sandwich. This is a fish.', '我要的是三明治。你给条鱼？'],
        ['Axel', 'Win first. Then you get bread.', '先赢了。赢了才有面包。'],
      ],
    ],
  },
  {
    title: ['Second prize', '亚军奖'],
    inspect: ['Ask him to take it off', '请他摘表'],
    options: [
      ['Tell him about the pink slips', '告诉他底联的事'],
      ['Let him keep talking', '让他接着说'],
    ],
    beats: [
      [
        ['Frank', 'Your mother had a lovely pair of hands.', '你母亲有双漂亮的手。'],
        ['You', 'I remember the burns. Let me see that watch.', '我记得上面的烫疤。表给我看看。'],
      ],
      [
        [
          'Frank',
          'She beat me. Then she gave me first prize and took the driving job. Why?',
          '她赢了我。然后把头奖给了我，自己去送车。为什么？',
        ],
      ],
      [
        ['You', 'So she could leave a receipt in every glove box.', '好在每个手套箱里都留张收据。'],
        ['Frank', 'She kept those?', '她还留着？'],
      ],
      [
        ['Frank', 'The driver gets both copies, of course. Oh.', '司机当然拿两联。噢。'],
        ['You', 'Eleven years coming second. She needed the keys.', '十一年亚军。她要的是车钥匙。'],
      ],
    ],
  },
  {
    title: ['The passenger list', '乘客名单'],
    inspect: ['Walk behind the counter', '绕进柜台'],
    options: [
      ['Keep both invitations', '两张都收下'],
      ['Ask which name Frank expects', '问弗兰克在等谁'],
    ],
    beats: [
      [
        ['You', 'Give my berth to Aino.', '我的铺位让给艾诺。'],
        ['Clerk', 'Oh, for Christ’s sake. Come round here.', '我的老天爷。你过来看。'],
      ],
      [
        [
          'Clerk',
          'She did the same for you. Frank barred her in January. She signed on as a mechanic.',
          '她也把位子让给你了。弗兰克一月禁了她的赛。她就应聘了轮机工。',
        ],
      ],
      [
        [
          'Clerk',
          'One passenger. One crew. Try to look like you know where the oil goes.',
          '一位乘客，一位船员。装得像知道机油往哪儿加就行。',
        ],
      ],
      [
        [
          'Clerk',
          'Neither of you. He saved a seat for your mother. The ink’s still wet.',
          '都不是。他给你母亲留了个座。墨迹还没干。',
        ],
      ],
    ],
  },
  {
    title: ['Port engine', '左舷主机'],
    inspect: ['Climb down the ladder', '爬下舷梯'],
    options: [
      ['Find her the socket', '找套筒给她'],
      ['Make the dealer help', '让荷官来帮忙'],
    ],
    beats: [
      [
        ['Aino', 'PERKELE!', '真他妈的！'],
        ['You', 'Missed you too.', '我也想你。'],
      ],
      [
        [
          'Aino',
          'Dealer’s glove in the belt. He’s stalling till the auction closes. Ten mil.',
          '荷官的手套卡皮带里了。他想拖到拍卖结束。十毫米。',
        ],
      ],
      [
        ['You', 'Here. Start her up.', '给。打火吧。'],
        ['Aino', 'Morning, dealer. Lose something?', '荷官，早啊。丢东西了？'],
      ],
      [
        ['Dealer', 'Where would you like the light?', '给您照哪儿？'],
        ['Aino', 'The engine would be a lovely change.', '要不换个地方，试试照发动机？'],
      ],
    ],
  },
  {
    title: ['The house offer', '庄家的条件'],
    inspect: ['Ask Aino for a minute', '跟艾诺单独谈谈'],
    options: [
      ['Send copies to all six drivers', '把副本发给六位司机'],
      ['Book her a one-way ticket', '给她订张单程票'],
    ],
    beats: [
      [
        [
          'Frank',
          'Two years off. Cash. I get the box, the names and both signatures.',
          '带薪休两年。现金。给我箱子、名单，还有你俩的签字。',
        ],
      ],
      [
        [
          'Aino',
          'I arranged everything. Even the bloody dentist. I needed you to say no for me. I want that holiday so badly.',
          '全是我安排的。连那个破牙医也是。我得找你替我拒绝。我太想休假了。',
        ],
      ],
      [
        [
          'Axel',
          'Got the copies. All six of us. We put a sign up.',
          '副本六个人都收到了。我们挂了块牌子。',
        ],
        ['You', '“Closed Tuesdays.”', '“周二休息。”'],
      ],
      [
        [
          'You',
          'Keep the cash, Frank. Aino, where to? My treat.',
          '钱你留着吧，弗兰克。艾诺，想去哪儿？我请客。',
        ],
        ['Aino', 'Lisbon. They do those little custard things.', '里斯本。那儿有那种小蛋挞。'],
      ],
    ],
  },
  {
    title: ['The last chair', '最后一把椅子'],
    inspect: ['Sit across from your sister', '坐到姐姐对面'],
    options: [
      ['“Both of ours. Equal shares.”', '“咱俩的。一人一半。”'],
      ['“Give it to the drivers.”', '“把车行交给司机们。”'],
    ],
    beats: [
      [
        [
          'Aino',
          'Up you get, Frank. Mum left me that chair. Read the will.',
          '起来，弗兰克。妈把这把椅子留给我了。读读遗嘱。',
        ],
      ],
      [
        [
          'Aino',
          'Winner gets the garage. Second delivers six cars. Whose name goes over the door?',
          '冠军拿车行，亚军送六辆车。你想在门头上挂谁的名字？',
        ],
      ],
      [
        [
          'Aino',
          'Then I’m moving the radio. Eleven years of that fucking station.',
          '那我要挪收音机。那个破台我他妈听了十一年。',
        ],
      ],
      [
        ['Aino', 'Can we keep the coffee machine?', '咖啡机能留给咱们吗？'],
        ['Frank', 'Could somebody find me a chair?', '谁给我找把椅子行吗？'],
      ],
    ],
  },
]
