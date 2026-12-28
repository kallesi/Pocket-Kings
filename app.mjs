import {deal,act,options,pot,category,hands,suits,bot} from './poker.mjs'
import {impact,moveFX} from './fx.mjs'
import {clickSound,cue,mute,unlock} from './sound.mjs'
const $=s=>document.querySelector(s), modal=$('dialog')
const names=['You','Goblin','Gigachad','Doomer']
let game=deal(names),me=0,room=null,end=0,paused=0,muted=localStorage.mute==='yes',busy=false
const fmt=n=>n.toLocaleString('en-US')
const chip='<i class="chip"></i>'
const stacks=['#13ae98','#f44251','#ffac18'].map((c,j)=>'<div class="stack" style="--c:'+c+';--h:'+ [3,6,4][j]+'">'+Array.from({length:[3,6,4][j]},(_,i)=>'<i class="chip" style="--i:'+i+'"></i>').join('')+'</div>').join('')
function card(c){
 if(c===null)return '<div class="card back">♠</div>'
 if(!c)return '<div class="card empty"></div>'
 return '<div class="card '+('13'.includes(c[1])?'red':'')+'"><span>'+(c[0]==='T'?'10':c[0])+'</span><strong>'+suits[c[1]]+'</strong></div>'
}
function set(sel,html){const e=$(sel);if(e._html!==html){e.innerHTML=html;e._html=html}}
const button=(id,label,style='',off=false)=>'<button id="'+id+'" class="'+style+'" '+(off?'disabled':'')+'>'+label+'</button>'
function markers(g,i){
 const disc=(label,title)=>'<span class="disc '+label+'" role="img" aria-label="'+title+'" title="'+title+'">'+label+'</span>'
 let html=g.button===i?disc('D','Dealer'):''
 if(g.sb===i)html+=disc('SB','Small blind · 10')
 if(g.bb===i)html+=disc('BB','Big blind · 20')
 return html?'<span class="positions">'+html+'</span>':''
}
const streets=['Pre-flop','','','Flop','Turn','River']
function describe(entry){
 if(!entry)return ''
 const {action,amount,allIn}=entry
 return (action==='Raise'?'Raise to':action)+(amount?' '+fmt(amount):'')+(allIn?' · All in':'')
}
function historyPanel(){
 let street=-1,html=''
 for(const entry of game.history||[]){
  if(entry.street!==street){
   street=entry.street
   html+='<h3>'+streets[street]+'</h3>'
  }
  html+='<div class="record"><span>'+(entry.i===me?'You':game.players[entry.i].name)+'</span><b>'+describe(entry)+'</b></div>'
 }
 panel('Hand '+game.hand,html||'No actions yet.')
 modal.scrollTop=modal.scrollHeight
}
function render(){
 const g=game,p=g.players[me],mine=g.turn===me,done=g.result
 $('#hero').classList.remove('flex')
 if(!room)end=Date.now()+30000
 const latest=[]
 for(const entry of g.history||[])latest[entry.i]=entry
 const seats=$('#seats')
 if(seats.dataset.hand&&seats.dataset.hand!=g.hand)cue('Deal')
 if(seats.dataset.hand!=g.hand||seats.dataset.roster!==JSON.stringify([me,g.players.map(v=>v.name),room?.bots])){
  seats.replaceChildren()
  seats.dataset.hand=g.hand
  seats.dataset.roster=JSON.stringify([me,g.players.map(v=>v.name),room?.bots])
 }
 g.players.forEach((v,i)=>{
  if(i===me)return
  const offset=(i-me+g.players.length)%g.players.length
  const pos=g.players.length===2?2:g.players.length===3&&offset===2?3:offset
  const avatar=room?.bots[i]?Math.max(0,names.indexOf(v.name)-1):(i+3)%4
  const sel='[data-player="'+i+'"]'
  let seat=$(sel)
  if(!seat){
   seat=document.createElement('div')
   seat.dataset.player=i
   seat.innerHTML='<div class="face" style="--x:'+(avatar%2)*100+'%;--y:'+Math.floor(avatar/2)*100+'%"></div><div class="role"></div><div class="tag"></div><div class="pair"></div><div class="last"></div>'
   seats.append(seat)
  }
  seat.className='seat s'+pos+(v.fold?' fold':'')+(i===g.turn?' active':'')
  set(sel+' .role',markers(g,i))
  set(sel+' .tag',v.name+(room?.bots[i]?' <small>BOT</small>':'')+'<b>'+fmt(v.stack)+'</b>')
  set(sel+' .pair',v.hole.map(c=>card(g.show&&!v.fold?c:null)).join(''))
  const entry=latest[i],badge=seat.querySelector('.last')
  badge.className='last '+(entry?.action||'')+(entry?.allIn?' allin':'')
  set(sel+' .last',describe(entry))
 })
 set('#pool','<div class="stacks">'+stacks+'</div><small>POT</small>'+fmt(pot(g)))
 const board=$('#board')
 for(let i=0;i<5;i++){
  const c=g.board[i]||'',old=board.children[i]
  if(old?.dataset.c===c)continue
  if(old)old.outerHTML=card(c);else board.insertAdjacentHTML('beforeend',card(c))
  board.children[i].dataset.c=c;board.children[i].style.animationDelay=(i<3?i*.08:0)+'s'
 }
 const winIndex=done?done.findIndex(n=>n>0):-1
 $('#street').classList.toggle('result',!!done)
 set('#street',done?(g.show?hands[category([...g.players[winIndex].hole,...g.board])]:'Won by fold'):streets[g.board.length]+' · Hand '+g.hand)
 set('#hero',p.hole.map(card).join(''))
 set('#hand',p.fold?(p.hole.length?'Folded':'Spectating'):hands[category([...p.hole,...g.board])])
 const winners=done&&done.map((n,i)=>n?(i===me?'You':g.players[i].name)+' +'+fmt(n):'').filter(Boolean).join(' · ')
 set('#info','<div class="stats">'+(markers(g,me)||chip)+' You <b>'+fmt(p.stack)+'</b><small>'+describe(latest[me])+'</small></div><div id="time">'+(done?winners:(mine?'Your turn':g.players[g.turn].name+'…')+'<div id="clock"></div>')+'</div>')
 if(done){
  set('#controls',button('next',room&&me?'Waiting for host':g.over||!room&&!p.stack?'Play again':'Next hand','amber',room&&me))
  if(done[me]){impact('W +'+fmt(done[me]),true);$('#hero').classList.add('flex');$('#time').classList.add('won')}
 }else{
  const o=options(g)
  set('#controls',button('fold','Fold','coral',!mine)+button('call',mine&&o.call?'Call '+o.call:'Check','mint',!mine)+button('raise',g.high?'Raise':'Bet','amber',!mine||!o.raise))
 }
 clock()
}
function clock(){
 const c=$('#clock');if(!c)return
 const seconds=Math.max(0,Math.ceil((end-(paused||Date.now()))/1000))
 if(c.textContent===String(seconds))return
 if($('#betTime'))$('#betTime').textContent=seconds+'s'
 c.textContent=seconds;c.style.setProperty('--pct',seconds/30*100+'%')
 c.parentElement.style.color=seconds<=5?'#ff8b82':''
}
function play(type,n){
 if(game.turn!==me)return
 if(room)return request('play',{type,n,rev:game.rev})
 if(act(game,type,n)){render();reactionFX(me)}
}
const banter={
 Fold:['fuck this hand','strategic bullshit','it’s so fucking over'],
 Call:['shit, there goes rent','nice bluff, jackass','fuck it, I call'],
 Check:['free shit? yes pls','scared? like hell','my hand is ass'],
 Raise:['fuck your budget','pay the damn tax','double down on stupid'],
 Bet:['eat shit, spreadsheet','big chip energy, bitch','fuck it, we ball'],
 'All in':['fuck it. rent’s due.','balls of fucking steel','bye bye, shitcoins'],
 Win:['holy shit, food!','easy fucking game','we’re so fucking back'],
 Lose:['rigged as shit','what the actual fuck','goddamn river']
}
function reactionFX(i){
 const entry=game.history?.at(-1)
 if(!entry||entry.i!==i)return
 const target=j=>j===me?$('#hero'):$('[data-player="'+j+'"]')
 cue(entry.action,entry.allIn)
 moveFX(target(i),entry.action,entry.allIn)
 if(game.result){
  cue(game.result[me]?'Win':'Lose')
  game.result.forEach((amount,j)=>{if(amount)moveFX(target(j),'Win')})
 }
 if(game.result){
  if(!game.result[me])impact(game.players[me].stack?'COOKED':'IT’S OVER',true)
  return
 }
 const p=game.players[i]
 if(!p)return
 if(entry.allIn)impact('ALL FUCKIN’ IN',true)
 else if(['Bet','Raise'].includes(entry.action))impact(i===me?'SEND IT!':'OH SHIT!',false)
 else if(i===me&&p.fold)impact('NOPE.',false)
 else if(i===me&&game.board.length>=3&&category([...p.hole,...game.board])>=3)impact('LOCKED IN',false)
}
function react(i){
 if(i==null||i<0||i===me||room&&!room.bots[i])return
 const seat=$('[data-player="'+i+'"]')
 if(!seat)return
 const p=game.players[i],idx=Math.max(0,names.indexOf(p.name)-1)
 const key=game.result?.[i]?'Win':p.fold?'Fold':game.result?'Lose':p.last||game.history?.at(-1)?.action||'Check'
 const bubble=document.createElement('div')
 bubble.className='quip'
 bubble.textContent=banter[key]?.[idx]||banter.Check[idx]
 seat.querySelector('.quip')?.remove()
 seat.append(bubble)
 setTimeout(()=>bubble.remove(),1900)
}
setInterval(()=>{
 clock()
 if(room||paused||game.result||Date.now()<(game.turn===0?end:end-28500))return
 if(modal.open)close()
 if(!game.turn)return play(options(game).call?'fold':'call')
 const i=game.turn
 bot(game);render();reactionFX(i)
 if(Math.random()<.68||game.result)react(i)
},100)
function close(){
 if(paused){end+=Date.now()-paused;paused=0}
 modal.close()
 modal.classList.remove('sizing')
}
function panel(title,body,pause=true){
 if(!room&&pause&&!paused)paused=Date.now()
 modal.classList.remove('sizing')
 modal.innerHTML=button('close','×','close')+'<h2>'+title+'</h2>'+body
 if(!modal.open)modal.showModal()
}
modal.oncancel=e=>{e.preventDefault();close()}
function raise(){
 const o=options(game),label=game.high?'Raise to':'Bet',p=game.players[me]
 const presets=[o.min,game.high+Math.ceil((pot(game)+o.call)/2),game.high+pot(game)+o.call,o.max]
 panel(label+' <small id="betTime">'+$('#clock').textContent+'s</small>',
  '<div class="readout"><div id="tower">'+chip.repeat(12)+'</div><output id="amount" for="size"></output><div class="preview">Pot <b id="after"></b><br>Left <b id="left"></b></div></div>'+
  '<div class="row">'+button('minus','−')+'<input id="size" aria-label="'+label+'" type="range" min="'+o.min+'" max="'+o.max+'" value="'+o.min+'">'+button('plus','+')+'</div>'+
  '<div class="row presets">'+['Min','½ Pot','Pot','All in'].map((x,i)=>button('amt'+i,x)).join('')+'</div>'+button('confirm','','primary'),false)
 modal.classList.add('sizing')
 const input=$('#size'),chips=modal.querySelectorAll('.chip')
 chips.forEach((el,i)=>el.style.bottom=i*3+'px')
 function update(value){
  input.value=value
  const n=+input.value,spent=n-p.bet,fraction=n/o.max
  const count=Math.ceil(Math.sqrt(fraction)*12)
  chips.forEach((el,i)=>el.classList.toggle('visible',i<count))
  modal.classList.toggle('maxed',n===o.max)
  input.style.setProperty('--fill',(o.min===o.max?100:100*(n-o.min)/(o.max-o.min))+'%')
  $('#amount').value=fmt(n)
  $('#after').textContent=fmt(pot(game)+spent)
  $('#left').textContent=fmt(p.stack-spent)
  $('#confirm').textContent=(n===o.max?'All in':label)+' '+fmt(n)
  $('#minus').disabled=n===o.min
  $('#plus').disabled=n===o.max
  presets.forEach((v,i)=>$('#amt'+i).classList.toggle('selected',v===n&&(n!==o.max||i===3)))
 }
 input.oninput=()=>update(input.value)
 $('#minus').onclick=()=>update(+input.value-1)
 $('#plus').onclick=()=>update(+input.value+1)
 presets.forEach((n,i)=>$('#amt'+i).onclick=()=>update(n))
 update(o.min)
}
function fresh(){
 room=null;sessionStorage.removeItem('table');me=0;close();game=deal(names);render()
}
function wifi(){
 panel('Home table','<p>Open the same server address on devices connected to your Wi-Fi. Add bots to fill empty seats. Each turn lasts 30 seconds.</p><input placeholder="Nickname" maxlength="10" id="name">'+button('host','Host table','primary')+'<div class="row"><input id="code" placeholder="Room code" inputmode="numeric" maxlength="4">'+button('join','Join')+'</div><p id="error"></p>')
}
function lobby(){
 const seats=room.names.map((n,i)=>n+(room.bots[i]?' · BOT':i===0?' · Host':'')).join('<br>')
 const controls=me?'':('<div class="row">'+button('addBot','+ Add bot','',room.names.length===4)+button('removeBot','Remove bot','',!room.bots.includes(true))+'</div>'+button('start','Deal cards','primary',room.names.length<2))
 panel('Room '+room.code,'<p>'+seats+'</p><p>'+(me?'Waiting for the host to deal.':'Share this code and the server address with friends on your Wi-Fi. '+room.addresses.join(' '))+'</p>'+controls+button('solo','Leave table'))
}
async function request(op,extra={}){
 if(busy){if(op!=='poll'){const token=room?.token;setTimeout(()=>{if(room?.token===token)request(op,extra)},120)}return}
 busy=true
 const before=room
 try{
  const res=await fetch('./table',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({op,code:room?.code,token:room?.token,...extra}),signal:AbortSignal.timeout(4500)})
  if(!res.ok)throw Error()
  const data=await res.json()
  if(before!==room)return
  if(data.error){
   if($('#error'))$('#error').textContent=data.error
   else{fresh();panel('Table closed','<p>'+data.error+'</p>')}
   return
  }
  if(modal.querySelector('h2')?.textContent==='Reconnecting…')close()
  const changed=String(room?.names)!==String(data.names)||String(room?.bots)!==String(data.bots)
  me=data.me;room=data
  sessionStorage.table=JSON.stringify({code:data.code,token:data.token})
  if(!data.state){if(changed||!modal.open)lobby();return}
  end=Date.now()+data.left
  if(!before?.state||game.rev!==data.state.rev||game.hand!==data.state.hand){
   const actor=before?.state?.turn
   close();game=data.state;render()
   if(before?.state?.hand===game.hand){const last=game.history?.at(-1)?.i??actor;react(last);reactionFX(last)}
  }
 }catch{
  if($('#error'))$('#error').textContent='Start node server.mjs on your computer and open its Wi-Fi address. Static hosting supports solo play only.'
  else if(room)panel('Reconnecting…','<p>Check your Wi-Fi connection.</p>'+button('solo','Return to solo'))
 }finally{busy=false}
}
setInterval(()=>{if(room)request('poll')},650)
$('#sound').classList.toggle('muted',muted)
document.onclick=e=>{
 const b=e.target.closest('button');if(!b)return
 unlock()
 if(!['sound','fold','call','confirm','next'].includes(b.id))clickSound()
 switch(b.id){
 case 'menu':panel('Velvet Aces','<p>No-limit Texas Hold’em · Blinds 10 / 20<br>Play chips only · 30 seconds per turn</p>'+button('close2','Resume','primary')+button('solo',room?'Leave & play solo':'New solo game')+button('wifi2',room?'Room '+room.code:'Play on Wi-Fi')+button('history','Hand history')+button('help','How to play'));break
 case 'history':historyPanel();break
 case 'help':panel('How to play','<p>Make the best five-card hand from your two cards and the five on the table. Check for free, call to match, bet or raise to increase the price, or fold to sit out.</p><p>The dealer (D) rotates each hand. The small blind (SB) posts 10 chips and the big blind (BB) posts 20. With two players, the dealer also posts the small blind. If time runs out you check or fold. Every hand starts with a fresh shuffle. Bots use their own cards and public information only.</p><p>Strongest first<br>'+[...hands].reverse().join(' · ')+'</p>');break
 case 'close':case 'close2':close();break
 case 'sound':muted=!muted;mute(muted);localStorage.mute=muted?'yes':'no';b.classList.toggle('muted',muted);break
 case 'wifi':case 'wifi2':room?room.state?panel('Room '+room.code,'<p>'+room.names.join(' • ')+'</p>'+button('solo','Leave table')):lobby():wifi();break
 case 'host':case 'join':request(b.id,{name:$('#name').value,code:$('#code').value});break
 case 'addBot':case 'removeBot':case 'start':request(b.id);break
 case 'solo':fresh();break
 case 'next':if(room)request('next',{rev:game.rev});else if(game.over||!game.players[0].stack)fresh();else{game=deal(names,game);render()}break
 case 'raise':raise();break
 case 'confirm':{const n=+$('#size').value;close();play('raise',n);break}
 case 'fold':case 'call':play(b.id);break
 }
}
document.oncontextmenu=document.ondragstart=()=>false
render()
if(sessionStorage.table){room=JSON.parse(sessionStorage.table);request('poll')}
if('serviceWorker'in navigator)navigator.serviceWorker.register('./sw.js')
