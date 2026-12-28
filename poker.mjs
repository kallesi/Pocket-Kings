export const ranks='23456789TJQKA', suits='♠♥♣♦'
export const hands=['High Card','One Pair','Two Pair','Three of a Kind','Straight','Flush','Full House','Four of a Kind','Straight Flush','Royal Flush']
const rank=c=>ranks.indexOf(c[0])+2
export function score(cards){
 if(cards.length>5)return Math.max(...cards.map((_,i)=>score(cards.filter((_,j)=>j!==i))))
 const vals=cards.map(rank), count=x=>vals.filter(v=>v===x).length
 const a=[...new Set(vals)].sort((x,y)=>count(y)-count(x)||y-x)
 const flush=cards.length===5&&cards.every(c=>c[1]===cards[0][1])
 const wheel=a.join()==='14,5,4,3,2'
 const straight=a.length===5&&(wheel||a[0]-a[4]===4)
 const type=straight&&flush?(a[4]===10?9:8):count(a[0])===4?7:count(a[0])===3&&count(a[1])===2?6:flush?5:straight?4:count(a[0])===3?3:count(a[1])===2?2:count(a[0])===2?1:0
 return (wheel?[5]:a).reduce((n,x,i)=>n+x*15**(4-i),type*15**5)
}
export const category=cards=>Math.floor(score(cards)/15**5)
export const pot=g=>g.players.reduce((s,p)=>s+p.total,0)
const alive=p=>!p.fold, can=p=>alive(p)&&p.stack>0
function next(g,i,test){
 for(let k=0;k<g.players.length;k++){
  i=(i+1)%g.players.length
  if(test(g.players[i]))return i
 }
 return -1
}
function pay(p,n){
 n=Math.min(n,p.stack)
 p.stack-=n;p.total+=n;p.bet+=n
}
// Reject the incomplete range at the top so every index is equally likely.
function randomIndex(size){
 const word=new Uint32Array(1)
 const limit=Math.floor(2**32/size)*size
 do crypto.getRandomValues(word);while(word[0]>=limit)
 return word[0]%size
}
export function deal(names,prev=null){
 const deck=[...suits].flatMap((_,i)=>[...ranks].map(r=>r+i))
 // Shuffle once, before any seat receives cards. All streets consume this deck.
 for(let i=deck.length-1;i>0;i--){
  const j=randomIndex(i+1)
  ;[deck[i],deck[j]]=[deck[j],deck[i]]
 }
 const board=[]
 const players=names.map((name,i)=>{
  const stack=prev?prev.players[i].stack:2500
  return {name,stack,fold:!stack,bet:0,total:0,hole:[],acted:null,last:''}
 })
 const g={players,board,deck,history:[],hand:(prev?.hand||0)+1,high:0,min:20,rev:(prev?.rev||0)+1}
 g.button=prev?next(g,prev.button,alive):randomIndex(players.length)
 const sb=players.filter(alive).length===2?g.button:next(g,g.button,alive),bb=next(g,sb,alive)
 g.sb=sb;g.bb=bb
 for(let round=0;round<2;round++){
  for(let offset=1;offset<=players.length;offset++){
   const player=players[(g.button+offset)%players.length]
   if(alive(player))player.hole.push(deck.shift())
  }
 }
 pay(players[sb],10);pay(players[bb],20)
 players[sb].last='SB';players[bb].last='BB';g.high=20
 for(const i of [sb,bb])g.history.push({i,street:0,action:players[i].last,amount:players[i].bet})
 advance(g,bb)
 return g
}
export function options(g){
 const p=g.players[g.turn], max=p.stack+p.bet
 return {call:Math.min(p.stack,g.high-p.bet),min:Math.min(max,g.high+g.min),max,
 raise:max>g.high&&(p.acted===null||g.high-p.acted>=g.min)&&g.players.some(x=>x!==p&&can(x))}
}
export function act(g,type,n){
 if(g.result)return false
 const p=g.players[g.turn],o=options(g)
 if(type==='fold'){p.fold=true;p.last='Fold'}
 else if(type==='call'){pay(p,o.call);p.last=o.call?'Call':'Check'}
 else if(type==='raise'&&o.raise&&Number.isInteger(n)&&n>=o.min&&n<=o.max){
  pay(p,n-p.bet);p.last=g.high?'Raise':'Bet'
  g.min=Math.max(g.min,n-g.high);g.high=n
 }else return false
 const allIn=!p.stack
 g.history.push({i:g.turn,street:g.board.length,action:p.last,amount:type==='call'?o.call:type==='raise'?n:0,allIn})
 if(allIn)p.last='All in'
 p.acted=g.high;g.rev++
 advance(g,g.turn);return true
}
function advance(g,from){
 const active=g.players.filter(alive)
 while(active.length>1){
  const free=active.filter(can)
  if(free.length===1)g.high=Math.min(g.high,Math.max(...active.filter(p=>p!==free[0]).map(p=>p.bet)))
  g.turn=next(g,from,p=>can(p)&&(p.bet<g.high||free.length>1&&p.acted===null))
  if(g.turn>=0)return
  if(g.board.length===5)break
  g.board.push(...g.deck.splice(0,g.board.length?1:3))
  g.high=0;g.min=20;from=g.button
  for(const p of active){p.bet=0;p.acted=null;if(p.stack)p.last=''}
 }
 settle(g)
}
export function settle(g){
 const ps=g.players, wins=ps.map(()=>0)
 g.show=ps.filter(alive).length>1
 const values=ps.map(p=>p.fold?-1:score([...p.hole,...g.board]))
 let prev=0
 for(const level of [...new Set(ps.map(p=>p.total))].sort((a,b)=>a-b)){
  const pool=ps.filter(p=>p.total>=level)
  const amount=(level-prev)*pool.length;prev=level
  if(!amount)continue
  const best=Math.max(...ps.map((p,i)=>p.total>=level?values[i]:-1))
  const ids=ps.map((_,i)=>(i+1+g.button)%ps.length).filter(i=>ps[i].total>=level&&values[i]===best)
  ids.forEach((i,j)=>{
   const share=Math.floor(amount/ids.length)+(j<amount%ids.length?1:0)
   ps[i].stack+=share
   if(pool.length>1)wins[i]+=share
  })
 }
 g.turn=-1;g.result=wins;g.over=ps.filter(p=>p.stack).length<2
}
// Strategy receives only this seat's cards, public cards and legal betting data.
export function chooseMove({hole,board,high,pool,call,min,max,raise},roll=Math.random()){
 const [hi,lo]=hole.map(rank).sort((a,b)=>b-a)
 const pre=board.length===0
 const hand=category([...hole,...board])
 const shared=pre?0:category(board)
 const paired=hi===lo||board.some(c=>[hi,lo].includes(rank(c)))
 const strong=pre?(hi===lo&&hi>=10||hi===14&&lo>=12):
  hand>shared&&hand>=2&&(hand>=4||paired)
 const premium=!pre&&hand>=3&&hand>shared
 const decent=pre?(hi===lo||hi>=12&&lo>=9):paired
 const facing=high>(pre?20:0)
 const price=call/(pool+call)
 // Keep bluffs rare, and reserve re-raises for made hands.
 const aggression=facing?(premium?.045:0):premium?.24:strong?.16:decent?.075:.012
 const target=Math.max(min,high+Math.min(80,Math.max(20,Math.round(pool/30)*10)))
 if(raise&&roll<aggression&&target<max&&high<100)return ['raise',target]
 if(!call)return ['call']
 const base=premium?1:strong?.94:decent?.8:pre?.35+hi/38:.16+hi/50
 const pressure=price*(facing?1.35:.65)+(call>max*.35?.18:0)
 return [roll<(premium?.97:base-pressure)?'call':'fold']
}
export function bot(g){
 const move=chooseMove({hole:g.players[g.turn].hole,board:g.board,high:g.high,pool:pot(g),...options(g)})
 return act(g,...move)
}

// Resolve the remaining decisions on the existing deck, keeping the full log.
export function finishBotHand(g,isBot){
 if(!g||g.result||g.players.some((p,i)=>!p.fold&&!isBot(i)))return
 while(!g.result){
  if(!bot(g))throw Error('Invalid bot action')
 }
}
