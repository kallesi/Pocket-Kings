const cache='velvet-11'
const files=['./','index.html','app.mjs','swipe.mjs','modes.mjs','dongbei.webp','bompton.webp','peerjs.min.js','peer-table.mjs','links.mjs','fx.mjs','sound.mjs','chips.wav','laser.wav','boing.wav','jackpot.wav','poker.mjs','style.css','icon.png','small.png','app.webmanifest','brainrot.webp','dongbei-cast.webp','bompton-cast.webp','club.png','grain.png','rye-latin-400-normal.woff2','barlow-condensed-latin-700-normal.woff2','plus-jakarta-sans-latin-800-normal.woff2']
self.oninstall=e=>e.waitUntil(caches.open(cache).then(c=>c.addAll(files)).then(()=>self.skipWaiting()))
self.onactivate=e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('velvet-')&&k!==cache).map(k=>caches.delete(k)))).then(()=>clients.claim()))
self.onfetch=e=>{if(e.request.method==='GET')e.respondWith(caches.match(e.request).then(r=>r||fetch(e.request)))}
