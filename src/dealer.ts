// The cuff and palm sit behind the deck. The fingertips and thumb grip its edges.
export const dealerArt = `
<svg viewBox="0 0 310 140" aria-hidden="true">
 <defs>
  <linearGradient id="glove" x2=".12" y2="1">
   <stop stop-color="#fffcf2"/><stop offset=".35" stop-color="#faf6ff"/>
   <stop offset=".76" stop-color="#d0cce2"/><stop offset="1" stop-color="#938ca7"/>
  </linearGradient>
  <linearGradient id="sleeve" x2=".07" y2="1">
   <stop stop-color="#100919"/><stop offset=".27" stop-color="#403451"/>
   <stop offset=".51" stop-color="#271933"/><stop offset=".83" stop-color="#130c20"/><stop offset="1" stop-color="#36223b"/>
  </linearGradient>
  <linearGradient id="brass" x2=".45" y2="1">
   <stop stop-color="#ffe394"/><stop offset=".28" stop-color="#fffad2"/>
   <stop offset=".54" stop-color="#d5862d"/><stop offset=".85" stop-color="#ffda73"/><stop offset="1" stop-color="#a65a25"/>
  </linearGradient>
  <radialGradient id="knuckle" cx=".35" cy=".27" r=".78">
   <stop stop-color="white"/><stop offset=".64" stop-color="#ece7f4"/><stop offset="1" stop-color="#aea7c3"/>
  </radialGradient>
 </defs>
 <path fill="url(#glove)" d="M118 47Q151 52 177 37Q199 22 230 22L264 17Q281 13 287 26L300 78Q299 104 271 119C225 134 186 110 163 106L116 104Z"/>
 <path fill="#817698" opacity=".37" d="M150 53Q172 72 159 88Q176 76 150 53M175 88Q185 104 215 107Q193 106 175 88M161 57Q180 62 180 81Q187 64 161 57"/>
 <path fill="url(#glove)" stroke="#776982" d="M94 36L145 39Q151 73 143 114L89 118Z"/>
 <path fill="none" stroke="#958799" stroke-dasharray="2 2" d="M141 40Q147 66 139 112"/>
 <path fill="url(#sleeve)" d="M-900 -9L65 14Q96 17 111 27Q122 79 105 125L-900 172Z"/>
 <path fill="#7e6a90" opacity=".3" d="M-200 33L105 37L43 44L101 53Z"/>
 <path fill="none" stroke="url(#brass)" stroke-width="2" d="M104 25Q116 76 98 124M-250 115L99 112"/>
 <g fill="url(#brass)" stroke="#382039" stroke-width="2">
  <circle cx="87" cy="93" r="6"/><circle cx="70" cy="94" r="6"/><circle cx="53" cy="95" r="6"/>
  <rect x="114" y="81" width="24" height="21" rx="6" transform="rotate(-6 126 92)"/>
 </g>
 <path fill="#3c182d" d="M126 84Q113 98 125 94L123 98H131L128 94Q140 96 126 84"/>
</svg>
<div class="card back">♠</div>
<svg viewBox="0 0 310 140" aria-hidden="true">
 <g fill="url(#knuckle)" stroke="#a99fb9" stroke-width="1">
  <path d="M282 27C290 17 303 24 303 36Q304 46 295 52C284 59 276 52 280 43Z"/>
  <path d="M286 54C297 42 310 44 309 60Q307 70 293 76C281 81 275 66 286 54Z"/>
  <path d="M288 78C302 66 313 71 306 88Q302 98 289 100C279 100 277 87 288 78Z"/>
  <path d="M286 101C299 92 305 101 296 112Q289 121 277 117C270 113 276 106 286 101Z"/>
 </g>
 <path stroke="#b6abc8" fill="none" d="M287 40L297 43M290 62L303 66M288 86L299 90M282 108L291 111"/>
 <g class="thumb">
  <path fill="url(#knuckle)" d="M158 55Q183 32 202 30C216 28 222 33 237 34C257 35 261 54 246 60Q234 65 211 59Q203 58 194 71L187 85Q160 92 158 55Z"/>
  <path fill="none" stroke="#aba2bb" stroke-width="1.5" d="M189 78Q198 55 212 59L234 62Q248 63 253 54M222 51L221 58M218 53L217 58"/>
  <path fill="none" stroke="#fff" stroke-width="3" d="M190 38Q206 31 220 36L238 38"/>
 </g>
</svg>`
