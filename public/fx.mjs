let audio
export function clickSound(){
 try{
 audio??=new AudioContext()
 const osc=audio.createOscillator(),gain=audio.createGain(),t=audio.currentTime
 osc.frequency.setValueAtTime(1150,t);osc.frequency.exponentialRampToValueAtTime(310,t+.05)
 gain.gain.setValueAtTime(.085,t);gain.gain.exponentialRampToValueAtTime(.0001,t+.065)
 osc.connect(gain).connect(audio.destination);osc.start();osc.stop(t+.07)
 }catch{}
}
const canvas=document.querySelector('canvas'),gl=canvas.getContext('webgl',{alpha:true})
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
let start=-5000,big=false
export function burst(win){start=performance.now();big=win}
if(gl&&!reduced){
 const program=gl.createProgram()
 function shader(type,source){
  const s=gl.createShader(type);gl.shaderSource(s,source);gl.compileShader(s);gl.attachShader(program,s)
 }
 shader(gl.VERTEX_SHADER,`
 attribute vec4 seed;
 uniform float time,age,win;
 uniform vec2 screen;
 varying vec3 data;
 void main(){
 float a=seed.x*6.283;
 vec2 p=vec2(fract(seed.y+0.016*sin(time+30.*seed.z)),fract(seed.x+time*.032));
 float size=seed.z*5.+1.;
 float opacity=.36+.31*sin(seed.w*90.+time*2.);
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
 vec3 c=vec3(1.,.68,.22);
 if(data.y>.32){
 if(r<.63)c*=.82;
 else if(cos(atan(d.y,d.x)*8.+data.z)>.1)c=vec3(1.,.97,.78);
 }
 gl_FragColor=vec4(c,data.x*(data.y>.32?1.:1.-r*r));
 }`)
 gl.linkProgram(program);gl.useProgram(program)
 const buffer=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buffer)
 gl.bufferData(gl.ARRAY_BUFFER,Float32Array.from({length:960},()=>Math.random()),gl.STATIC_DRAW)
 const loc=gl.getAttribLocation(program,'seed')
 gl.enableVertexAttribArray(loc);gl.vertexAttribPointer(loc,4,gl.FLOAT,false,0,0)
 const uniforms=['time','age','win'].map(x=>gl.getUniformLocation(program,x))
 gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA)
 let last=0
 function frame(t){
 requestAnimationFrame(frame)
 if(t-last<32)return
 last=t
 if(canvas.width!==innerWidth||canvas.height!==innerHeight){
 canvas.width=innerWidth;canvas.height=innerHeight;gl.viewport(0,0,innerWidth,innerHeight)
 }
 gl.clear(gl.COLOR_BUFFER_BIT)
 ;[t/1000,(t-start)/1000,+big].forEach((v,i)=>gl.uniform1f(uniforms[i],v))
 gl.drawArrays(gl.POINTS,0,240)
 }
 requestAnimationFrame(frame)
}
