// Pointer capture keeps a drag attached to the hand beyond the card edges.
export function swipeFold(hero,label,eligible,fold,prompt){
 const reduced=matchMedia('(prefers-reduced-motion: reduce)')
 let drag,flight
 const pose=(x,y,angle=0,scale=1)=>'translate(-50%,-50%) translate3d('+x+'px,'+y+'px,0) rotate('+angle+'deg) scale('+scale+')'
 function move(e){
  if(!drag||drag.id!==e.pointerId)return
  const dx=e.clientX-drag.x,up=drag.y-e.clientY
  drag.ready=up>=drag.threshold&&up>Math.abs(dx)*1.3
  drag.offset=Math.max(-48,Math.min(48,dx*.55))
  drag.lift=Math.max(0,Math.min(up,drag.limit))
  drag.pose=pose(drag.offset,-drag.lift,drag.offset*.2)
  hero.style.transform=drag.pose
  label.classList.toggle('release',drag.ready)
  label.textContent=drag.ready?prompt():drag.original
 }
 function finish(commit=false){
  if(!drag)return
  const d=drag
  drag=null
  if(hero.hasPointerCapture(d.id))hero.releasePointerCapture(d.id)
  hero.style.removeProperty('transform')
  label.classList.remove('release')
  label.textContent=d.original
  const thrown=commit&&d.ready&&eligible()
  if(!reduced.matches&&d.lift){
   const side=d.offset<0?-1:1
   const frames=thrown?[
    {transform:d.pose,opacity:1},
    {transform:pose(d.offset+side*22,-d.limit*1.65,side*18,.78),opacity:1,offset:.55},
    {transform:pose(side*12,-d.limit*2.35,side*36,.28),opacity:0}
   ]:[{transform:d.pose},{transform:pose(0,0)}]
   flight=hero.animate(frames,{duration:thrown?330:190,easing:thrown?'ease-out':'cubic-bezier(.2,.8,.25,1.18)'})
   if(thrown)flight.id='swipe-fold'
  }
  if(thrown)fold()
 }
 hero.addEventListener('pointerdown',e=>{
  if(!eligible()||drag||!e.isPrimary||e.button!==0||!e.target.closest('.card'))return
  flight?.cancel()
  const height=hero.offsetHeight
  hero.setPointerCapture(e.pointerId)
  drag={id:e.pointerId,x:e.clientX,y:e.clientY,original:label.textContent,
   threshold:Math.max(46,Math.min(82,height*.55)),limit:height,lift:0}
 })
 hero.addEventListener('pointermove',move)
 hero.addEventListener('pointerup',e=>{
  if(drag?.id!==e.pointerId)return
  move(e)
  finish(true)
 })
 for(const type of ['pointercancel','lostpointercapture']){
  hero.addEventListener(type,e=>{if(drag?.id===e.pointerId)finish()})
 }
 document.addEventListener('pointerdown',e=>{if(drag&&drag.id!==e.pointerId)finish()},true)
 window.addEventListener('blur',()=>finish())
 document.addEventListener('visibilitychange',()=>finish())
 return folded=>{
  finish()
  if(!folded)flight?.cancel()
  hero.classList.toggle('mucked',folded)
  hero.classList.toggle('grabbable',eligible())
 }
}
