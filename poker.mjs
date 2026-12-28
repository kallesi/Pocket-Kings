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
export function deal(names,prev=null,starter=false){
 const deck=[...suits].flatMap((_,i)=>[...ranks].map(r=>r+i))
 const take=c=>deck.splice(c?deck.indexOf(c):Math.floor(Math.random()*deck.length),1)[0]
 const board=starter?['A1','72','K3'].map(take):[]
 const players=names.map((name,i)=>{
  const stack=prev?prev.players[i].stack:2500
  return {name,stack,fold:!stack,bet:0,total:0,hole:!stack?[]:starter&&!i?[take('A0'),take('K1')]:[take(),take()],acted:null,last:''}
 })
 for(let i=deck.length-1;i>0;i--){
  const j=Math.floor(Math.random()*(i+1));[deck[i],deck[j]]=[deck[j],deck[i]]
 }
 const g={players,board,deck,history:[],hand:(prev?.hand||0)+1,high:0,min:20,rev:(prev?.rev||0)+1}
 g.button=prev?next(g,prev.button,alive):players.length-1
 const sb=players.filter(alive).length===2?g.button:next(g,g.button,alive),bb=next(g,sb,alive)
 g.sb=sb;g.bb=bb
 if(starter){
  players.forEach((p,i)=>{pay(p,100);p.bet=0;g.history.push({i,street:0,action:'Posted',amount:100})})
  g.turn=0;g.intro=true;return g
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
 p.acted=g.high;g.rev++;g.intro=false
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
export function bot(g){
 const p=g.players[g.turn],o=options(g),v=category([...p.hole,...g.board])
 const strength=v>=2?.95:v===1?.7:Math.max(...p.hole.map(rank))/25
 const r=Math.random(),price=o.call/(pot(g)+o.call)
 if(o.raise&&r<(strength>.8?.32:.09)&&g.high<180)
  return act(g,'raise',Math.min(o.max,Math.max(o.min,g.high+Math.ceil(pot(g)/40)*20)))
 return act(g,o.call&&r>strength+.32-price?'fold':'call')
}
