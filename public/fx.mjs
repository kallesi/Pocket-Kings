const canvas=document.querySelector('canvas'),gl=canvas.getContext('webgl',{alpha:true,antialias:false,depth:false,stencil:false,powerPreference:'low-power'})
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
let start=-5000,big=false,fly
export function burst(win){start=performance.now();big=win}
if(gl&&!reduced){
 const program=gl.createProgram()
 function shader(type,source){
  const s=gl.createShader(type);gl.shaderSource(s,source);gl.compileShader(s);gl.attachShader(program,s)
 }
 shader(gl.VERTEX_SHADER,`
 attribute vec4 seed;
 uniform float time,age,win;
 uniform vec4 path;
 uniform float flight;
 uniform float duration;
 uniform float pixel;
 uniform vec2 screen;
 varying vec3 data;
 void main(){
 float a=seed.x*6.283;
 vec2 p=vec2(fract(seed.y+0.016*sin(time+30.*seed.z)),fract(seed.x+time*.032));
 float size=seed.z*5.+1.;
 float opacity=.36+.31*sin(seed.w*90.+time*2.);
 if(flight>=0.){
  float t=(flight-seed.x*.024)/duration;
  float u=clamp(t,0.,1.);
  vec2 xy=mix(path.xy,path.zw,u)+4.*u*(1.-u)*vec2(seed.y,-48.);
  gl_Position=vec4((xy/screen*2.-1.)*vec2(1.,-1.),0.,1.);
  gl_PointSize=28.*pixel*(.55+.7*sin(u*3.14159));
  data=vec3(smoothstep(0.,.12,t)*(1.-smoothstep(.88,1.,t)),seed.z,u*6.28);
  return;
 }
 if(seed.w>.32){
 float t=age*(.8+seed.y*.4);
 float z=1.+seed.z*t;
 p=vec2(.5,.4)+vec2(cos(a)*t*.6,(sin(a)*.67+.55)*t-t*t*.88)*(win+.45)/z;
 size=14.*z;
 opacity=1.-age*.68;
 }
 data=vec3(opacity,seed.w,age*9.+a);
 gl_Position=vec4(p*2.-1.,0.,1.);gl_PointSize=size;
 }`)
 shader(gl.FRAGMENT_SHADER,`
 precision mediump float;
 varying vec3 data;
 void main(){
 vec2 d=gl_PointCoord*2.-1.;
 d.x/=data.y>.32?.2+.8*abs(cos(data.z)):1.;
 float r=length(d);
 if(r>1.||data.x<=0.)discard;
 vec3 c=data.y>2.5?vec3(.99,.16,.37):data.y>1.5?vec3(.08,.85,.7):vec3(1.,.68,.22);
 if(data.y>.32){
 if(r<.63)c*=.82;
 else if(cos(atan(d.y,d.x)*8.+data.z)>.1)c=vec3(1.,.97,.78);
 }
 gl_FragColor=vec4(c,data.x*(data.y>.32?1.:1.-r*r));
 }`)
 gl.linkProgram(program);gl.useProgram(program)
 const buffer=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buffer)
 // Group ambient sparks and burst particles so idle frames skip the burst entirely.
 const seeds=Float32Array.from({length:960},()=>Math.random())
 for(let i=0;i<240;i++)seeds[i*4+3]=i<72?.15:.76
 gl.bufferData(gl.ARRAY_BUFFER,seeds,gl.STATIC_DRAW)
 const coinBuffer=gl.createBuffer()
 const coins=new Float32Array(16*4)
 const flights=[]
 const uniform=name=>gl.getUniformLocation(program,name)
 const path=uniform('path'),flight=uniform('flight'),duration=uniform('duration')
 const screen=uniform('screen'),pixel=uniform('pixel')
 if(gl.getProgramParameter(program,gl.LINK_STATUS))fly=(fromX,fromY,toX,toY,count,heavy,winner)=>{
  const data=coins.slice(0,count*4)
  for(let i=0;i<count;i++)data.set([i,(Math.random()-.5)*(heavy?160:60),i%3+1,0],4*i)
  flights.push({data,fromX,fromY,toX,toY,count,at:performance.now()+(winner?340:0),seconds:heavy?.65:.54})
 }
 const loc=gl.getAttribLocation(program,'seed')
 gl.enableVertexAttribArray(loc);gl.vertexAttribPointer(loc,4,gl.FLOAT,false,0,0)
 const uniforms=['time','age','win'].map(x=>gl.getUniformLocation(program,x))
 gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA)
 let last=0
 function frame(t){
 requestAnimationFrame(frame)
 if(t-start>1550&&!flights.length&&t-last<32)return
 last=t
 if(canvas.width!==innerWidth||canvas.height!==innerHeight){
 canvas.width=innerWidth;canvas.height=innerHeight;gl.viewport(0,0,innerWidth,innerHeight)
 }
 gl.clear(gl.COLOR_BUFFER_BIT)
 ;[t/1000,(t-start)/1000,+big].forEach((v,i)=>gl.uniform1f(uniforms[i],v))
 gl.uniform1f(flight,-1)
 gl.bindBuffer(gl.ARRAY_BUFFER,buffer)
 gl.vertexAttribPointer(loc,4,gl.FLOAT,false,0,0)
 gl.drawArrays(gl.POINTS,0,t-start<1550?240:72)
 if(!flights.length)return
 gl.bindBuffer(gl.ARRAY_BUFFER,coinBuffer)
 gl.uniform2f(screen,innerWidth,innerHeight)
 gl.uniform1f(pixel,1)
 for(let i=flights.length-1;i>=0;i--){
  const f=flights[i],elapsed=(t-f.at)/1000
  if(elapsed<0)continue
  if(elapsed>f.seconds+f.count*.024){flights.splice(i,1);continue}
  gl.bufferData(gl.ARRAY_BUFFER,f.data,gl.STREAM_DRAW)
  gl.vertexAttribPointer(loc,4,gl.FLOAT,false,0,0)
  gl.uniform4f(path,f.fromX,f.fromY,f.toX,f.toY)
  gl.uniform1f(flight,elapsed)
  gl.uniform1f(duration,f.seconds)
  gl.drawArrays(gl.POINTS,0,f.count)
 }
 }
 requestAnimationFrame(frame)
}

// A short comic impact layer. Animate the scenery independently of the controls.
export function impact(label,heavy=false){
 if(reduced)return
 const layer=document.createElement('div')
 layer.className='impact'+(heavy?' mega':'')
 const caption=document.createElement('b')
 caption.textContent=label
 layer.append(caption)
 for(let i=0;i<14;i++){
  const spark=document.createElement('i')
  spark.textContent=['✦','♠','✧','♦','★'][i%5]
  spark.style.setProperty('--a',i*360/14+'deg')
  spark.style.setProperty('--r',12+Math.random()*31+'vmin')
  layer.append(spark)
 }
 document.body.append(layer)
 setTimeout(()=>layer.remove(),1400)
 const power=heavy?8:3
 for(const sel of ['.rail','#board','.seat','#hero']){
  document.querySelectorAll(sel).forEach(el=>el.animate([0,1,-1,.6,-.4,0].map((x,i)=>({
   translate:x*power+'px '+(i%2?1:-1)*x*power*.55+'px',
   filter:'saturate('+(1+Math.abs(x))+')'
  })),{duration:heavy?470:280}))
 }
 burst(heavy)
}

// Draw from the actual seat coordinates so the same motion works on any table.
export function moveFX(seat,action,allIn=false){
 if(reduced||!seat)return
 const pool=document.querySelector('#pool .stacks')
 const origin=seat.querySelector('.pair')||seat
 const face=seat.querySelector('.face')||seat
 const winner=action==='Win'
 const center=el=>{
  const r=el.getBoundingClientRect()
  return [r.left+r.width/2,r.top+r.height/2]
 }
 const [x,y]=center(winner?pool:origin)
 const [tx,ty]=center(winner?origin:pool)
 const heavy=allIn||winner
 const scale=heavy?1.23:1.12
 face.animate([{scale:1},{scale,rotate:'-5deg'},{scale:.97,rotate:'3deg'},{scale:1}],{duration:420,delay:winner?490:0})
 const badge=seat.querySelector('.last')
 badge?.animate([{scale:.7},{scale:1.16},{scale:1}],{duration:280})
 if(action==='Check'){
  for(const delay of [0,105]){
   const ripple=document.createElement('span')
   ripple.className='knock'
   ripple.style.left=x+'px';ripple.style.top=y+'px'
   document.body.append(ripple)
   ripple.animate([{scale:.18,opacity:1},{scale:1.6,opacity:0}],{duration:390,delay,fill:'both'}).onfinish=()=>ripple.remove()
  }
  return
 }
 if(action==='Fold'){
  if(seat.id==='hero'&&seat.getAnimations().some(a=>a.id==='swipe-fold'))return
  const board=document.querySelector('#board').getBoundingClientRect()
  for(let j=0;j<2;j++){
   const side=j?1:-1
   pitch(x+side*12,y,tx+side*9,board.top+board.height*.28,Math.min(48,board.height*.54),j*58,true,j)
  }
  return
 }
 const count=heavy?16:action==='Call'?6:11
 if(fly&&!gl.isContextLost())fly(x,y,tx,ty,count,heavy,winner)
 else for(let j=0;j<count;j++){
  const el=document.createElement('i')
  el.className='chip flying'
  el.style.setProperty('--c',['#ffbd26','#18d8b8','#ff3963'][j%3])
  el.style.left=x+'px';el.style.top=y+'px'
  document.body.append(el)
  const dx=tx-x,dy=ty-y,arc=(Math.random()-.5)*(heavy?160:60)
  el.animate([
   {transform:'scale(.3)',opacity:0},
   {opacity:1,offset:.12},
   {transform:'translate('+(dx*.5+arc)+'px,'+(dy*.5-48)+'px) rotateY(160deg) scale(1.15)',offset:.5},
   {transform:'translate('+dx+'px,'+dy+'px) rotateY(360deg) scale(.6)',opacity:0}
  ],{duration:heavy?650:540,delay:j*24+(winner?340:0),fill:'both'}).onfinish=()=>el.remove()
 }
 if(!winner)pool.animate([{scale:1},{scale:1.28},{scale:1}],{delay:360,duration:320})
}

// Flying cards are always backs, including during a showdown or a fast-forward.
function pitch(x,y,tx,ty,w,delay,fold,j){
 const back=document.createElement('div')
 back.className='card back pitch'
 back.textContent='♠'
 back.style.cssText='left:'+x+'px;top:'+y+'px;--w:'+w+'px'
 document.body.append(back)
 const dir=j%2?1:-1
 const dx=tx-x,dy=ty-y
 const pose=(u,lift,angle,scale)=>'translate3d('+dx*u+'px,'+(dy*u-lift)+'px,0) rotate('+angle+'deg) scale('+scale+')'
 const frames=[
  {transform:pose(0,0,dir*12,.8),opacity:1},
  {transform:pose(.58,fold?40:23,dir*126,1.08),offset:.45},
  {transform:pose(1,0,dir*(fold?209:180),1),opacity:1,offset:fold?.7:1}
 ]
 if(fold)frames.push({transform:pose(1.05,0,dir*216,.95),opacity:0})
 back.animate(frames,{duration:fold?640:300,delay,fill:'forwards',easing:'ease-out'}).onfinish=()=>back.remove()
}
export function dealFX(cards){
 if(reduced||!cards.length)return
 const board=document.querySelector('#board').getBoundingClientRect()
 const x=board.left+board.width*(cards.length>3?.32:.09),y=board.top+board.height*.5
 const dealer=document.createElement('div')
 dealer.className='dealer'
 dealer.style.cssText='left:'+x+'px;top:'+y+'px;--w:'+Math.min(48,board.height*.55)+'px'
 dealer.innerHTML=`<svg viewBox="0 0 200 112" aria-hidden="true">
 <defs><linearGradient id="silk" x2="0" y2="1"><stop stop-color="#fff"/><stop offset="1" stop-color="#ac9ab7"/></linearGradient></defs>
 <g stroke="#40243f" stroke-width="2" fill="url(#silk)">
 <path fill="#22132f" d="M0 29L97 27 99 90 0 99Z"/>
 <path d="M92 32L120 30 125 82 92 87Z"/><circle cx="105" cy="72" r="5" fill="#ffbc38"/>
 <path d="M117 36Q146 5 186 24Q199 32 182 38L192 45Q202 54 189 60Q199 74 181 78Q185 91 159 88L118 80Z"/>
 </g></svg><div class="card back">♠</div><i></i>`
 document.body.append(dealer)
 const step=cards.length>5?95:115
 const duration=cards.length*step+320
 dealer.animate([{transform:'translateX(-220%)'},{transform:'none',offset:150/duration},{transform:'none',offset:1-160/duration},{transform:'translateX(-220%)'}],{duration,easing:'linear'}).onfinish=()=>dealer.remove()
 dealer.querySelector('i').animate([{rotate:'0deg'},{rotate:'-16deg',translate:'6px -4px'},{rotate:'0deg'}],{duration:step,delay:150,iterations:cards.length})
 for(const card of cards)card.style.animation='none'
 const targets=cards.map(card=>card.getBoundingClientRect())
 cards.forEach((card,j)=>{
  const r=targets[j],delay=155+j*step
  pitch(x,y,r.left+r.width/2,r.top+r.height/2,Math.min(48,card.offsetWidth),delay,false,j)
  card.animate([{opacity:0,transform:'rotateY(88deg)'},{opacity:1,transform:'none'}],{duration:145,delay:delay+260,fill:'backwards'})
 })
}
