// The same move always reads the same way, but the actor's delivery varies.
const eyes = `<g fill="white"><ellipse cx="31" cy="48" rx="19" ry="22"/><ellipse cx="69" cy="48" rx="19" ry="22"/></g>
<g class="pupils" fill="#190c24"><circle cx="31" cy="50" r="7"/><circle cx="69" cy="50" r="7"/>
<path stroke="white" d="M29 47h1M67 47h1"/></g>`
const props = {
  glance: eyes,
  blink: eyes,
  sweat: `<path fill="#48dcff" d="M18 18Q-12 56 15 57Q42 57 18 18Z"/><path stroke="white" fill="none" d="M10 44q-1 6 5 7"/>`,
  panic: `<path fill="#93ebff" d="M19 30Q-3 -1 -9 15Q-12 24 19 30ZM24 23Q12 -11 29 -6Q37 -4 24 23ZM13 39Q-12 23 -11 41Q-9 49 13 39Z"/>`,
  shades: `<path fill="#171126" d="M2 32H98V45H93L89 59H62L55 43H45L38 59H11L7 45H2Z"/>
 <path stroke="#fff" stroke-width="5" d="M14 39l9 10m1-10 9 10m31-10 9 10m1-10 9 10"/>`,
  moustache: `<path fill="#291222" stroke="#ffe0a2" d="M50 63C32 45 14 84 4 57C0 86 39 85 50 71C61 85 100 86 96 57C86 84 68 45 50 63Z"/><circle fill="#feeb9650" stroke="#ffdb72" cx="70" cy="39" r="19"/><path fill="none" stroke="#ffdb72" d="M86 50Q99 65 91 78"/>`,
  flag: `<path stroke="#ffe2a3" stroke-width="5" d="M27 67L14 0"/><path fill="#fffdf3" d="M14 1Q29 -9 41 -3T70 -7L75 24Q61 34 47 28T20 33Z"/>`,
  ghost: `<path fill="#fff9ee" d="M25 67V37C25 3 75 3 75 37V67L62 58L50 68L38 58Z"/><path d="M36 31l9 9m-9 0 9-9m10 0 9 9m-9 0 9-9"/><ellipse fill="#251431" cx="50" cy="50" rx="4" ry="6"/>`,
  crown: `<path fill="#ffbc27" d="M20 22L9 -10L33 2L50 -21L67 2L91 -10L80 22Z"/><path fill="#ef225b" d="M50 -6l8 9-8 9-8-9z"/><path stroke="#fff5aa" d="M23 16H77"/>`,
  halo: `<ellipse cx="50" cy="2" rx="36" ry="11" fill="none" stroke="#ffd03a" stroke-width="9"/><ellipse cx="50" cy="2" rx="36" ry="11" fill="none" stroke="#fffbc6"/><path fill="#fff" stroke="#ffe27a" d="M80 -22L84 -11L95 -8L84 -5L80 6L77 -5L66 -8L77 -11Z"/>`,
  fire: `<path fill="#ff5225" d="M19 29Q3 14 20 -13L31 2Q48 -8 42 -35Q74 -23 68 4L85 -11Q96 17 81 29Z"/><path fill="#ffeb50" stroke="none" d="M34 28Q29 19 54 -9L67 28Z"/>`,
  fuse: `<path fill="none" stroke="#ffca67" stroke-width="7" d="M48 13Q36 -24 72 -14"/><path fill="#fff479" stroke="#fa4a10" d="M68 -12L57 -27L74 -22L84 -36L84 -21L101 -15L86 -10L89 7L76 -4L62 0Z"/>`,
}
type Prop = keyof typeof props
const raises: Prop[] = ['shades', 'moustache']
const options: Record<string, Prop[]> = {
  Check: ['glance', 'blink'],
  Call: ['sweat', 'panic'],
  Bet: raises,
  Raise: raises,
  Fold: ['flag', 'ghost'],
  Win: ['crown', 'halo'],
  AllIn: ['fire', 'fuse'],
}
const previous = new Map<Prop[], Prop>()
const poses: Record<Prop, string[]> = {
  glance: ['scale(.2)', 'scale(1.16)', 'scale(1)', 'scale(1)', 'scale(.8)'],
  blink: ['scale(.2)', 'scale(1)', 'scaleY(.05)', 'scale(1.05)', 'scale(1)'],
  sweat: [
    'translateY(-15%) scale(.3)',
    'translateY(0)',
    'translateY(9%)',
    'translateY(25%)',
    'translateY(43%)',
  ],
  panic: ['scale(.4)', 'scale(1.1)', 'scale(.9)', 'scale(1.15)', 'scale(1)'],
  shades: [
    'translateY(-75%) rotate(-18deg)',
    'translateY(9%)',
    'translateY(-4%)',
    'translateY(0)',
    'rotate(6deg)',
  ],
  moustache: ['scale(.1)', 'scale(1.18)', 'rotate(-8deg)', 'rotate(9deg)', 'rotate(0)'],
  flag: [
    'rotate(-25deg) scale(.3)',
    'rotate(15deg)',
    'rotate(-17deg)',
    'rotate(14deg)',
    'rotate(-10deg)',
  ],
  ghost: [
    'translateY(25%) scale(.3)',
    'translateY(2%)',
    'translate(5%,-18%)',
    'translate(-6%,-35%)',
    'translateY(-62%)',
  ],
  crown: [
    'translateY(-46%) rotate(-20deg)',
    'translateY(7%)',
    'translateY(-12%)',
    'rotate(8deg)',
    'rotate(6deg)',
  ],
  halo: ['scale(.1)', 'rotate(-9deg)', 'translateY(-10%)', 'rotate(12deg)', 'translateY(-8%)'],
  fire: ['scale(.3)', 'scale(1.2)', 'scale(.87,1.15)', 'scale(1.2,.9)', 'scale(1,1.25)'],
  fuse: ['rotate(-16deg)', 'rotate(13deg)', 'rotate(-9deg)', 'rotate(6deg)', 'scale(1.4)'],
}

export function reactFace(face: Element, action: string, allIn: boolean) {
  const pool = options[allIn ? 'AllIn' : action]
  if (!pool) return
  const choices = pool.filter((x) => x !== previous.get(pool))
  const prop = choices[Math.floor(Math.random() * choices.length)]
  previous.set(pool, prop)
  face.querySelector('.gag')?.remove()
  const el = document.createElement('span')
  el.className = 'gag ' + prop
  el.setAttribute('aria-hidden', 'true')
  el.innerHTML = `<svg viewBox="0 0 100 100" fill="none" stroke="#240d28" stroke-width="3.5">${props[prop]}</svg>`
  face.append(el)
  const dir = face.closest('.s3') ? -1 : 1
  const duration =
    (action === 'Win' ? 1450 : action === 'Check' ? 770 : 1050) * (0.9 + Math.random() * 0.2)
  const timing = { duration, delay: action === 'Win' ? 460 : 0, fill: 'both' as const }
  const mirror = dir < 0 && ['flag', 'panic', 'sweat'].includes(prop) ? 'scaleX(-1) ' : ''
  el.querySelector('.pupils')?.animate(
    [
      { translate: '-7px' },
      { translate: '-7px' },
      { translate: '7px' },
      { translate: '7px' },
      { translate: '0px' },
    ],
    timing,
  )
  el.animate(
    poses[prop].map((pose, i) => ({
      transform: mirror + pose,
      offset: [0, 0.2, 0.39, 0.78, 1][i],
      opacity: i === 0 || i === 4 ? 0 : 1,
      easing: 'ease-out',
    })),
    timing,
  ).onfinish = () => el.remove()
}
