import { tr } from './lang.ts'
import { reactFace } from './reactions.ts'
import { dealerArt } from './dealer.ts'
import { cardSound } from './sound.ts'
const canvas = document.querySelector('canvas'),
  gl = canvas.getContext('webgl', {
    alpha: true,
    antialias: false,
    depth: false,
    stencil: false,
    powerPreference: 'default',
  })
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches
let start = -5000,
  big = false,
  fly: (
    x: number,
    y: number,
    tx: number,
    ty: number,
    count: number,
    heavy: boolean,
    winner: boolean,
  ) => void
export function burst(win: boolean) {
  start = performance.now()
  big = win
}
if (gl && !reduced) {
  const program = gl.createProgram()
  function shader(type: number, source: string) {
    const s = gl.createShader(type)
    gl.shaderSource(s, source)
    gl.compileShader(s)
    gl.attachShader(program, s)
  }
  shader(
    gl.VERTEX_SHADER,
    `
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
  float travel=min(1.,u/.83);
  float rebound=max(0.,(u-.83)/.17);
  float lift=sin(3.14159*travel)*(38.+abs(seed.y)*.55)+sin(3.14159*rebound)*6.;
  vec2 xy=mix(path.xy,path.zw,travel)+vec2(4.*travel*(1.-travel)*seed.y,-lift);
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
 }`,
  )
  shader(
    gl.FRAGMENT_SHADER,
    `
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
 }`,
  )
  gl.linkProgram(program)
  gl.useProgram(program)
  const buffer = gl.createBuffer()
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer)
  // Group ambient sparks and burst particles so idle frames skip the burst entirely.
  const seeds = Float32Array.from({ length: 960 }, () => Math.random())
  for (let i = 0; i < 240; i++) seeds[i * 4 + 3] = i < 72 ? 0.15 : 0.76
  gl.bufferData(gl.ARRAY_BUFFER, seeds, gl.STATIC_DRAW)
  const coinBuffer = gl.createBuffer()
  gl.bindBuffer(gl.ARRAY_BUFFER, coinBuffer)
  gl.bufferData(gl.ARRAY_BUFFER, 16 * 4 * 4, gl.DYNAMIC_DRAW)
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer)
  const flights: {
    data: Float32Array
    fromX: number
    fromY: number
    toX: number
    toY: number
    count: number
    at: number
    seconds: number
  }[] = []
  const uniform = (name: string) => gl.getUniformLocation(program, name)
  const path = uniform('path'),
    flight = uniform('flight'),
    duration = uniform('duration')
  const screen = uniform('screen'),
    pixel = uniform('pixel')
  if (gl.getProgramParameter(program, gl.LINK_STATUS))
    fly = (fromX, fromY, toX, toY, count, heavy, winner) => {
      const data = new Float32Array(count * 4)
      for (let i = 0; i < count; i++)
        data.set([i, (Math.random() - 0.5) * (heavy ? 160 : 60), (i % 3) + 1, 0], 4 * i)
      flights.push({
        data,
        fromX,
        fromY,
        toX,
        toY,
        count,
        at: performance.now() + (winner ? 340 : 0),
        seconds: heavy ? 0.65 : 0.54,
      })
    }
  const loc = gl.getAttribLocation(program, 'seed')
  gl.enableVertexAttribArray(loc)
  gl.vertexAttribPointer(loc, 4, gl.FLOAT, false, 0, 0)
  const uniforms = ['time', 'age', 'win'].map((x) => gl.getUniformLocation(program, x))
  gl.enable(gl.BLEND)
  gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA)
  // No continuous GPU work behind the start screen or in a hidden tab.
  let running = false
  function wake() {
    if (!running && !document.hidden && !document.body.classList.contains('atHome')) {
      running = true
      requestAnimationFrame(frame)
    }
  }
  new MutationObserver(wake).observe(document.body, { attributes: true, attributeFilter: ['class'] })
  document.addEventListener('visibilitychange', wake)
  function frame(t: number) {
    if (document.hidden || document.body.classList.contains('atHome')) {
      running = false
      flights.length = 0
      gl.clear(gl.COLOR_BUFFER_BIT)
      return
    }
    requestAnimationFrame(frame)
    if (canvas.width !== innerWidth || canvas.height !== innerHeight) {
      canvas.width = innerWidth
      canvas.height = innerHeight
      gl.viewport(0, 0, innerWidth, innerHeight)
    }
    gl.clear(gl.COLOR_BUFFER_BIT)
    gl.uniform1f(uniforms[0], t / 1000)
    gl.uniform1f(uniforms[1], (t - start) / 1000)
    gl.uniform1f(uniforms[2], +big)
    gl.uniform1f(flight, -1)
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer)
    gl.vertexAttribPointer(loc, 4, gl.FLOAT, false, 0, 0)
    gl.drawArrays(gl.POINTS, 0, t - start < 1550 ? 240 : 72)
    if (!flights.length) return
    gl.bindBuffer(gl.ARRAY_BUFFER, coinBuffer)
    gl.uniform2f(screen, innerWidth, innerHeight)
    gl.uniform1f(pixel, 1)
    for (let i = flights.length - 1; i >= 0; i--) {
      const f = flights[i],
        elapsed = (t - f.at) / 1000
      if (elapsed < 0) continue
      if (elapsed > f.seconds + f.count * 0.024) {
        flights.splice(i, 1)
        continue
      }
      gl.bufferSubData(gl.ARRAY_BUFFER, 0, f.data)
      gl.vertexAttribPointer(loc, 4, gl.FLOAT, false, 0, 0)
      gl.uniform4f(path, f.fromX, f.fromY, f.toX, f.toY)
      gl.uniform1f(flight, elapsed)
      gl.uniform1f(duration, f.seconds)
      gl.drawArrays(gl.POINTS, 0, f.count)
    }
  }
  wake()
}

// A short comic impact layer. Animate the scenery independently of the controls.
export function impact(label: string, heavy = false) {
  if (reduced) return
  const layer = document.createElement('div')
  layer.className = 'impact' + (heavy ? ' mega' : '')
  const caption = document.createElement('b')
  caption.textContent = label
  layer.append(caption)
  for (let i = 0; i < 14; i++) {
    const spark = document.createElement('i')
    spark.textContent = ['✦', '♠', '✧', '♦', '★'][i % 5]
    spark.style.setProperty('--a', (i * 360) / 14 + 'deg')
    spark.style.setProperty('--r', 12 + Math.random() * 31 + 'vmin')
    layer.append(spark)
  }
  document.body.append(layer)
  setTimeout(() => layer.remove(), 1400)
  const power = heavy ? 8 : 3
  for (const sel of ['.rail', '#board', '.seat:not([data-still])', '#hero']) {
    document.querySelectorAll(sel).forEach((el) =>
      el.animate(
        [0, 1, -1, 0.6, -0.4, 0].map((x, i) => ({
          translate: x * power + 'px ' + (i % 2 ? 1 : -1) * x * power * 0.55 + 'px',
          filter: 'saturate(' + (1 + Math.abs(x)) + ')',
        })),
        { duration: heavy ? 470 : 280 },
      ),
    )
  }
  burst(heavy)
}

// Draw from the actual seat coordinates so the same motion works on any table.
export function moveFX(seat: HTMLElement, action: string, allIn = false) {
  if (reduced || !seat) return
  const pool = document.querySelector('#pool .stacks') ?? document.getElementById('pool')
  const origin = seat.querySelector('.pair') || seat
  const face = seat.querySelector('.face') || seat
  if (!seat.dataset.still && face !== seat) reactFace(face, action, allIn)
  const winner = action === 'Win'
  const center = (el: Element) => {
    const r = el.getBoundingClientRect()
    return [r.left + r.width / 2, r.top + r.height / 2]
  }
  const [x, y] = center(winner ? pool : origin)
  const [tx, ty] = center(winner ? origin : pool)
  const heavy = allIn || winner
  const scale = heavy ? 1.23 : 1.12
  if (!seat.dataset.still)
    face.animate(
      [{ scale: 1 }, { scale, rotate: '-5deg' }, { scale: 0.97, rotate: '3deg' }, { scale: 1 }],
      { duration: 420, delay: winner ? 490 : 0 },
    )
  const badge = seat.querySelector('.last')
  badge?.animate([{ scale: 0.7 }, { scale: 1.16 }, { scale: 1 }], { duration: 280 })
  if (action === 'Check') {
    for (const delay of [0, 105]) {
      const ripple = document.createElement('span')
      ripple.className = 'knock'
      ripple.style.left = x + 'px'
      ripple.style.top = y + 'px'
      document.body.append(ripple)
      ripple.animate(
        [
          { scale: 0.18, opacity: 1 },
          { scale: 1.6, opacity: 0 },
        ],
        { duration: 390, delay, fill: 'both' },
      ).onfinish = () => ripple.remove()
    }
    return
  }
  if (action === 'Fold') {
    if (seat.id === 'hero' && seat.getAnimations().some((a) => a.id === 'swipe-fold')) return
    const board = document.querySelector('#board').getBoundingClientRect()
    for (let j = 0; j < 2; j++) {
      const side = j ? 1 : -1
      pitch(
        x + side * 12,
        y,
        tx + side * 9,
        board.top + board.height * 0.28,
        Math.min(48, board.height * 0.54),
        j * 58,
        j,
      )
    }
    return
  }
  const count = heavy ? 16 : action === 'Call' ? 6 : 11
  if (fly && !gl.isContextLost()) fly(x, y, tx, ty, count, heavy, winner)
  else
    for (let j = 0; j < count; j++) {
      const el = document.createElement('i')
      el.className = 'chip flying'
      el.style.setProperty('--c', ['#ffbd26', '#18d8b8', '#ff3963'][j % 3])
      el.style.left = x + 'px'
      el.style.top = y + 'px'
      document.body.append(el)
      const dx = tx - x,
        dy = ty - y,
        arc = (Math.random() - 0.5) * (heavy ? 160 : 60)
      el.animate(
        [
          { transform: 'scale(.3)', opacity: 0 },
          { opacity: 1, offset: 0.12 },
          {
            transform:
              'translate(' +
              (dx * 0.5 + arc) +
              'px,' +
              (dy * 0.5 - 48) +
              'px) rotateY(160deg) scale(1.15)',
            offset: 0.5,
          },
          { transform: 'translate(' + dx + 'px,' + dy + 'px) rotateY(360deg) scale(.6)', opacity: 0 },
        ],
        { duration: heavy ? 650 : 540, delay: j * 24 + (winner ? 340 : 0), fill: 'both' },
      ).onfinish = () => el.remove()
    }
  const landing = winner ? (seat.querySelector('.tag') ?? document.getElementById('hand')) : pool
  landing.animate(
    [
      { scale: '1 1' },
      { scale: '1.2 .88', offset: 0.19 },
      { scale: 1.13, offset: 0.46 },
      { scale: 0.98, offset: 0.76 },
      { scale: 1 },
    ],
    { delay: winner ? 860 : heavy ? 520 : 435, duration: 390, easing: 'ease-out' },
  )
}

// Flying cards are always backs, including during a showdown or a fast-forward.
function pitch(x: number, y: number, tx: number, ty: number, w: number, delay: number, j: number) {
  const back = document.createElement('div')
  back.className = 'card back pitch'
  back.textContent = '♠'
  back.style.cssText = 'left:' + x + 'px;top:' + y + 'px;--w:' + w + 'px'
  document.body.append(back)
  const dir = j % 2 ? 1 : -1
  const dx = tx - x,
    dy = ty - y
  const pose = (u: number, lift: number, angle: number, scale: number) =>
    'translate3d(' +
    dx * u +
    'px,' +
    (dy * u - lift) +
    'px,0) rotate(' +
    angle +
    'deg) scale(' +
    scale +
    ')'
  const frames = [
    { transform: pose(0, 0, dir * 12, 0.8), opacity: 1 },
    { transform: pose(0.58, 40, dir * 126, 1.08), offset: 0.45 },
    { transform: pose(1, 0, dir * 209, 1), opacity: 1, offset: 0.7 },
  ]
  frames.push({ transform: pose(1.05, 0, dir * 216, 0.95), opacity: 0 })
  back.animate(frames, { duration: 640, delay, fill: 'forwards', easing: 'ease-out' }).onfinish = () =>
    back.remove()
}

let stopDeal: () => void
export function dealFX(cards: HTMLElement[], reset: boolean) {
  if (reset) document.querySelectorAll('body > .pitch').forEach((el) => el.remove())
  if (reset || cards.length) stopDeal?.()
  if (reduced || !cards.length) return
  const board = document.querySelector('#board').getBoundingClientRect()
  const street = cards[0].parentElement.id === 'board'
  const flop = street && cards.length === 3
  const w = Math.min(54, board.height * 0.59)
  const x = board.left + board.width * (street ? 0.13 : 0.36)
  const y = board.top + board.height * (street ? 0.92 : 0.52)
  const layer = document.createElement('div')
  layer.className = 'deal-layer'
  layer.setAttribute('aria-hidden', 'true')
  const dealer = document.createElement('div')
  dealer.className = 'dealer'
  dealer.style.cssText = 'left:' + x + 'px;top:' + y + 'px;--w:' + w + 'px'
  dealer.innerHTML = dealerArt
  layer.append(dealer)
  document.body.append(layer)
  const animations: Animation[] = []
  const lead = flop ? 780 : 0
  const controls = document.getElementById('controls')
  if (flop) {
    const title = document.createElement('div')
    title.className = 'flopTitle'
    title.textContent = tr('FLOP')
    title.style.left = board.left + board.width / 2 + 'px'
    title.style.top = board.top + board.height / 2 + 'px'
    layer.append(title)
    controls.inert = true
    animations.push(
      title.animate(
        [
          { opacity: 0, transform: 'scale(.86)', letterSpacing: '.06em' },
          { opacity: 1, offset: 0.22 },
          { opacity: 1, offset: 0.76 },
          { opacity: 0, transform: 'scale(1.05)', letterSpacing: '.23em' },
        ],
        { duration: lead, fill: 'both', easing: 'ease-out' },
      ),
    )
  }
  function play(el: Element, frames: Keyframe[], duration: number, delay = 0) {
    const a = el.animate(frames, { duration, delay: delay + lead, fill: 'both' })
    animations.push(a)
    return a
  }
  stopDeal = () => {
    if (flop) controls.inert = false
    for (const a of animations) a.cancel()
    layer.remove()
    stopDeal = null
  }
  // Measure every destination before adding transforms to the real cards.
  for (const card of cards) card.style.animation = 'none'
  const targets = cards.map((card) => {
    const r = card.getBoundingClientRect()
    return {
      x: r.left + r.width / 2,
      y: r.top + r.height / 2,
      width: card.offsetWidth,
      angle: parseFloat(getComputedStyle(card).rotate) || 0,
    }
  })
  const step = flop ? 72 : 101
  const releases = cards.map((_, j) => 190 + j * step + (!street && j >= cards.length / 2 ? 55 : 0))
  const retreat = releases.at(-1) + 80
  const off = 'translateX(' + (-x - 2 * w) + 'px) rotate(13deg)'
  const ease = 'cubic-bezier(.18,.75,.22,1)'
  play(
    dealer,
    [
      { transform: off, easing: ease },
      { transform: 'none', offset: 180 / (retreat + 240) },
      { transform: 'none', offset: retreat / (retreat + 240), easing: 'ease-in' },
      { transform: off },
    ],
    retreat + 240,
  )
  cards.forEach((card, j) => {
    const t = targets[j],
      delay = releases[j]
    const dx = t.x - x,
      dy = t.y - y
    const side = dx < 0 ? -1 : 1
    const reveal = !card.classList.contains('back')
    const travel = street ? 390 : 318
    const back = document.createElement('div')
    back.className = 'card back pitch'
    back.style.cssText = '--w:' + w + 'px;left:' + x + 'px;top:' + y + 'px'
    back.textContent = '♠'
    layer.append(back)
    play(
      dealer.querySelector('.thumb'),
      [{ transform: 'none' }, { transform: 'rotate(-11deg) scaleX(1.09)' }, { transform: 'none' }],
      step,
      delay - 36,
    ).effect.updateTiming({ fill: 'none' })
    play(
      dealer.querySelector('.card'),
      [{ transform: 'none' }, { transform: 'translate(-1px,1px) rotate(-2deg)' }, { transform: 'none' }],
      step,
      delay - 25,
    ).effect.updateTiming({ fill: 'none' })
    const pose = (u: number, v: number, spin: number, tilt: number, scale: number, flip = 0) =>
      'perspective(650px) translate3d(' +
      u +
      'px,' +
      v +
      'px,0) rotateZ(' +
      spin +
      'deg) rotateX(' +
      tilt +
      'deg) rotateY(' +
      flip +
      'deg) scale(' +
      scale +
      ')'
    const scale = t.width / w
    const midX = flop ? targets[1].x - x + (j - 1) * w * 0.19 : dx * 0.6 + side * 12
    const midY = flop ? dy * 0.72 : dy * 0.59 - 24
    const frames = [
      { opacity: 0, transform: pose(0, 0, -8, 0, 1) },
      { opacity: 1, offset: 0.06, transform: pose(6, -2, -6, 5, 1) },
      { offset: 0.44, transform: pose(midX, midY, side * (flop ? 9 : 26), -21, 1.08) },
      { offset: 0.8, transform: pose(dx + side * 3, dy - 2, t.angle + side * 3, 4, scale) },
      { opacity: 1, offset: 1, transform: pose(dx, dy, t.angle, 0, scale) },
    ]
    const flight = play(back, frames, travel, delay)
    flight.effect.updateTiming({ fill: 'backwards' })
    const arrival = delay + travel
    if (reveal) {
      const flip = play(
        back,
        [
          { opacity: 1, transform: pose(dx, dy, t.angle, 0, scale) },
          { opacity: 1, transform: pose(dx, dy - 5, t.angle, 0, scale, 90) },
        ],
        95,
        arrival,
      )
      flip.effect.updateTiming({ fill: 'none' })
    }
    play(
      card,
      [
        { opacity: 0, transform: reveal ? 'translateY(-5px) rotateY(-90deg)' : 'none' },
        { opacity: 1, offset: 0.03 },
        { transform: 'none', opacity: 1, easing: ease },
      ],
      reveal ? 140 : 1,
      arrival + (reveal ? 95 : 0),
    )
    cardSound(delay + lead, travel)
  })
  const last = animations.reduce((a, b) =>
    a.effect.getComputedTiming().endTime > b.effect.getComputedTiming().endTime ? a : b,
  )
  last.onfinish = stopDeal
}
