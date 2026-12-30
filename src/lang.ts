export let zh = typeof localStorage !== 'undefined' && localStorage.language === 'zh'
export function language(chinese: boolean) {
  zh = chinese
  document.documentElement.lang = zh ? 'zh-CN' : 'en'
}
export const say = (en: string, cn: string) => (zh ? cn : en)
const dict: Record<string, string> = {}
for (const row of `Pocket Kings|口袋双王
Texas Hold’em|德州扑克
New Game|新游戏
Solo game|单人游戏
Quick Play|快速单局
Story Mode|故事模式
Local Multiplayer|本地多人
Settings|设置
How to play|玩法说明
Language|语言
bots|电脑
Pair offline|离线配对
Paste the invitation from the host.|粘贴房主发来的邀请。
Paste invite|粘贴邀请
Copied.|已复制。
Select and copy the text above.|请选择并复制上方的文字。
Enter the seven-character room code.|请输入七位房间码。
Connecting…|连接中…
Preparing connection…|准备连接…
Still connecting. Keep the host open and check mobile data and local network access on both phones.|正在连接。保持房主页面开启，检查双方设备的网络和本地网络权限。
No local connection. Check your browser and Wi-Fi settings.|本地连接失败，请检查浏览器与无线网络。
Invalid or expired pairing text. Create a fresh invitation.|配对内容无效或过期，请重新生成邀请。
The host connection was lost before backup links were available. Ask the host for a new code.|备用连接尚未就绪，房主已掉线。请向房主索取新房间码。
Host unavailable. Try again.|房主不在线，请重试。
Guests are connected through the host. Keep the host open. Automatic host transfer is unavailable.|玩家通过房主连接。请勿关闭房主页面，当前无法自动更换房主。
Connected · Chat stays at this table.|已连接 · 聊天仅限本桌。
Connected · Waiting for host to deal.|已连接 · 等待房主发牌。
Last hand · settling after payout|最后一手 · 派彩后结算
Your turn · 30s|轮到你了 · 30 秒
BOT|电脑
HOST|房主
HOST · YOU|房主 · 你
· YOU|你
Chat message|聊天内容
Send message|发送消息
Table style|牌桌主题
Sound effects|音效
Background music|背景音乐
On|开
Off|关
Solo bots|电脑对手
Difficulty|难度
Aggression|进攻性
Drunk|喝高了
Casual|休闲
Regular|常规
Conservative|保守
Balanced|均衡
Bluffy|爱诈唬
Blinds|盲注
Small blind|小盲注
Big blind|大盲注
Reset|重置
Save|保存
Saved|已保存
Cancel|取消
Choose opponents|选择对手
Applies to your next solo hand and rooms you host.|适用于下一手单人游戏及你创建的房间。
For your next solo hand or new room. This table keeps its blinds.|下手单人游戏或新房间生效。本桌盲注不变。
Update App|更新应用
Reload App|重新加载
Checking for updates…|正在检查更新…
Pocket Kings is up to date.|已是最新版本。
You’re offline. Connect to the internet to update.|当前离线，请联网更新。
Couldn’t check for updates. Please try again.|检查失败，请重试。
Update ready. Reloading ends your current game and discards unsaved settings.|更新就绪。重新加载将结束本局并放弃未保存的设置。
Start a new game to use this table size.|新游戏开始时生效。
Use whole chips from 1 to 1,000,000. The big blind must exceed the small blind.|请输入 1 至 1,000,000 的整数，大盲必须高于小盲。
Could not save. Check your browser storage settings.|无法保存，请检查浏览器存储设置。
Garage|修车铺
After hours · Helsinki|赫尔辛基 · 打烊之后
Perkele|芬兰桑拿
Smoke sauna · Kuopio|库奥皮奥 · 烟熏桑拿
Casino|赌场
Green felt · Classic table talk|绿绒牌桌 · 经典对局
Italian Brainrot|意式抽象
9 characters · 3 lineups|九位角色 · 三套阵容
Macau ’88|澳门八八
Neon nights · Ferry money|霓虹夜色 · 末班船票
Dongbei|东北大乱斗
Harbin nights · Northeastern Chinese banter|哈尔滨之夜 · 东北唠嗑
Bompton After Dark|康普顿之夜
Chrome, palm trees & parking-lot beef|镀铬轮毂、棕榈树与停车场恩怨
North Korea|朝鲜
Pyongyang · Dark satire|平壤 · 黑色讽刺
Yacht|游艇
Mediterranean · Dawn|地中海 · 黎明
Win the pot|赢取底池
Make the best five-card hand from your two cards and the five on the table, or get everyone else to fold.|用两张底牌和五张公共牌组成最好的五张牌，或让其他人全部弃牌。
Before the deal|发牌前
Your turn|轮到你了
Check for free, call to match, or bet or raise to increase the price. Tap Fold or swipe your cards up to fold.|过牌无需筹码，跟注补齐当前下注，也可以下注或加注。点击弃牌或向上滑动底牌即可弃牌。
Solo play is untimed. In multiplayer, after 30 seconds you check if possible or fold.|单人不限时。多人每回合限时30秒，超时自动过牌，无法过牌时弃牌。
Hand rankings|牌型大小
High Card|高牌
One Pair|一对
Two Pair|两对
Three of a Kind|三条
Straight|顺子
Flush|同花
Full House|葫芦
Four of a Kind|四条
Straight Flush|同花顺
Royal Flush|皇家同花顺
Fold|弃牌
Folded|已弃牌
Check|过牌
Call|跟注
Bet|下注
Raise|加注
Raise to|加到
All in|全下
Min|最小
½ Pot|半池
Pot|底池
POT|底池
Left|剩余
You|你
You win|你赢了
You lose|你输了
Break even|持平
Won by fold|对手弃牌
Split|平分
Spectating|观战
Pre-flop|翻牌前
Flop|翻牌
FLOP|翻牌
Turn|转牌
River|河牌
Next hand|下一手
Skip reveal|跳过亮牌
Play again|再来一局
Resume|继续
Hand history|牌局记录
No actions yet.|暂无行动。
Main menu|主菜单
Quit Game|退出游戏
Quit game?|退出游戏？
New game?|开始新游戏？
Your solo game and chip stacks will be lost. Your settings will stay saved.|单人牌局和筹码将清空，设置会保留。
Leave this table and return to the main menu? This won’t settle the table bank.|离开本桌并返回主菜单？退出不会结算。
Host|创建
Join|加入
Nickname|昵称
Optional|可选
7 characters|七位字符
Create room|创建房间
Join room|加入房间
Room code|房间码
Pair with an invite|用邀请配对
Share your code, add bots and choose the buy-in before dealing.|分享房间码，添加电脑玩家并设定买入。
Join the same Wi-Fi or phone hotspot. Room codes need internet and may use a relay. For offline play, exchange an invite.|连接同一无线网络或手机热点。房间码需要联网，可能使用中继。离线时请交换邀请。
Edit blinds|调整盲注
Buy-in · chips|买入筹码
€ per buy-in|每次买入（欧元）
+ Add bot|添加电脑
Remove bot|移除电脑
Deal cards|发牌
Share your room code. Keep this tab open.|分享房间码，保持本页打开。
Create offline invite|创建离线邀请
Leave table|离开牌桌
Table chat|牌桌聊天
Chat|聊天
Say something…|说点什么…
Start the conversation.|来聊两句吧。
Back to game|返回游戏
Back to room|返回房间
Use local Node server|使用本地服务器
Local server|本地服务器
Host table|开桌
Table bank|牌桌账本
Final balances|最终结算
Bank|账本
Rebuy|再次买入
Rebuy?|再次买入？
Confirm rebuy|确认买入
Deducted from your final balance.|将从最终余额中扣除。
End session|结束牌局
End session?|结束牌局？
Confirm end|确认结束
Show final net balances to everyone.|向所有人展示最终盈亏。
Finish the current hand, then show final balances to everyone.|当前手结束后展示最终盈亏。
Net = chips left − initial buy-in − all rebuys.|净收益＝剩余筹码－初始买入－所有追加买入。
Net balances appear after this hand.|本手结束后显示盈亏。
Includes bots. Human totals may not balance.|包含电脑玩家，真人玩家盈亏之和可能不为零。
Waiting for host|等待房主
Waiting…|等待中…
Linking…|连接中…
Linking players…|正在连接玩家…
Reconnecting…|重新连接…
Invite a player|邀请玩家
Send reply|发送回复
Copy invite|复制邀请
Copy reply|复制回复
Connect|连接
Paste their reply|粘贴对方回复
Create reply|生成回复
Host disconnected|房主已掉线
Table closed|牌桌已关闭
Share this invite with one player. They choose Pair with an invite and send a reply.|将邀请发送给一名玩家，请对方选择用邀请配对并发回回复。
Send this reply to the host. Stay here until connected.|把回复发给房主，在此等待连接完成。
Check your Wi-Fi connection.|请检查无线网络。
TABLE FEED|牌桌动态
Table|牌桌
Actions|行动记录
Rules|规则
Solo|单人
Close|关闭
Game menu|游戏菜单
Toggle sound|切换声音
Release to fold|松手弃牌
Tournament result|本场结果
Eliminated|已淘汰
Continue story|继续故事
Retry table|重试本桌
Take a seat|入座
Return home|回主菜单
Back to story|返回故事
Table won|本桌获胜
Story complete|故事完结`.split('\n')) {
  const [en, cn] = row.split('|')
  dict[en] = cn
}
export function tr(s: string): string {
  if (!zh || !s) return s
  const key = s.trim()
  if (Object.hasOwn(dict, key)) return s.replace(key, dict[key])
  return s
    .replace(
      /^Your current solo game will end. Start again with (.+) bots?, (.+) chips and blinds of (.+)\?$/,
      '结束当前单人游戏，使用 $1 位电脑对手、$2 筹码、盲注 $3 重新开始？',
    )
    .replace(
      /^Bots · (.+) · (.+) \(host setting\)$/,
      (_, level, style) => '房主设置 · ' + tr(level) + ' · ' + tr(style),
    )
    .replace(/^Room /, '房间 ')
    .replace(/^Lineup /, '阵容 ')
    .replace(/^Reset to /, '恢复 ')
    .replace(/^Hand /, '第 ')
    .replace(/^Rebuy /, '再次买入 ')
    .replace(/^Buy-in /, '买入 ')
    .replace(/ · Hand /g, ' · 第 ')
    .replace(/ · Blinds/g, ' · 盲注')
    .replace(/^Solo ·/, '单人 ·')
    .replace(/ seated /, ' 人入座 ')
    .replace(/ left · /, ' 剩余 · ')
    .replace(/ rebuys?$/, ' 次追加')
    .replace(/ total in$/, ' 总买入')
    .replace(
      /^The dealer button rotates each hand. The small blind posts (.+) and the big blind posts (.+). With two players, the dealer posts the small blind.$/,
      '庄位每手轮换。小盲 $1，大盲 $2。单挑时庄家下小盲。',
    )
}
// Apply once when a menu is built. Keep option values and user-supplied names untouched.
export function translatePanel(root: Element) {
  if (!zh) return
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT)
  while (walker.nextNode()) {
    const node = walker.currentNode as Text
    if (
      !node.parentElement.closest(
        '.playerLine span,.account>div,.record span,.messages,.quick,.novel,textarea,#language',
      )
    )
      node.data = tr(node.data)
  }
  for (const el of root.querySelectorAll('[placeholder],[aria-label]'))
    for (const attr of ['placeholder', 'aria-label']) {
      const v = el.getAttribute(attr)
      if (v) el.setAttribute(attr, tr(v))
    }
}
