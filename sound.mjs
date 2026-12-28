// Download before the first gesture. iOS permits playback after a user action.
let ctx,master,enabled=localStorage.mute!=='yes'
const clips=new Map(),voices=new Set()
const files=['chips','laser','boing','jackpot'].map(async name=>{
 try{
  const res=await fetch('./'+name+'.wav')
  if(res.ok)return [name,await res.arrayBuffer()]
 }catch{}
})
export function unlock(){
 if(!enabled)return
 try{
  if(!ctx){
   ctx=new AudioContext()
   master=ctx.createGain()
   master.gain.value=.78
   master.connect(ctx.destination)
   for(const file of files)file.then(async pair=>{
    if(pair)clips.set(pair[0],await ctx.decodeAudioData(pair[1]))
   }).catch(()=>{})
  }
  if(ctx.state!=='running')ctx.resume().catch(()=>{})
 }catch{}
}
for(const event of ['pointerdown','touchend','keydown'])document.addEventListener(event,unlock,{passive:true})
export function mute(value){
 enabled=!value
 if(value){
  for(const node of voices)node.stop()
  voices.clear()
 }else{
  unlock()
  playSound('chips',.85)
 }
}
function connect(node,volume,start,fade){
 const amp=ctx.createGain()
 amp.gain.setValueAtTime(volume,start)
 if(fade)amp.gain.exponentialRampToValueAtTime(.0001,start+fade)
 node.connect(amp).connect(master)
 voices.add(node)
 node.onended=()=>{voices.delete(node);node.disconnect();amp.disconnect()}
 node.start(start)
 if(fade)node.stop(start+fade)
}
function hit(high,low,length,volume,delay=0){
 if(!enabled||!master)return
 const osc=ctx.createOscillator(),t=ctx.currentTime+delay
 osc.frequency.setValueAtTime(high,t)
 osc.frequency.exponentialRampToValueAtTime(low,t+length)
 connect(osc,volume,t,length)
}
export function clickSound(){hit(1150,310,.065,.09)}
function playSound(name,volume=1,rate=1,delay=0){
 if(!enabled||!master)return
 const buffer=clips.get(name)
 if(!buffer)return hit(400,75,.16,.18,delay)
 const src=ctx.createBufferSource()
 src.buffer=buffer
 src.playbackRate.value=rate
 connect(src,volume,ctx.currentTime+delay)
}
export function cue(action,allIn=false){
 if(!enabled||!master)return
 const rate=.96+Math.random()*.12
 if(allIn){
  playSound('laser',.95,.76)
  hit(168,35,.56,.47,.12)
  playSound('chips',.86,1.3,.28)
  return
 }
 switch(action){
  case 'Check':
   for(const d of [0,.105]){
    hit(320,82,.105,.36,d)
    hit(1280,380,.04,.12,d)
   }
   break
  case 'Fold':playSound('boing',.85,rate*1.22);break
  case 'Call':playSound('chips',1,rate);break
  case 'Raise':case 'Bet':
   playSound('chips',.68,1.18)
   playSound('laser',.72,rate*1.22,.04)
   hit(162,42,.27,.25)
   break
  case 'Win':
   playSound('jackpot',1,1,.18)
   playSound('chips',.65,1.25,.67)
   hit(170,38,.44,.34,.18)
   break
  case 'Lose':hit(235,46,.55,.3,.2);break
  case 'Deal':
   for(const d of [0,.09,.18])hit(1700,260,.07,.095,d)
   break
 }
}
