const { app, BrowserWindow, protocol, session } = require('electron')
const { readFile } = require('node:fs/promises')
const path = require('node:path')

protocol.registerSchemesAsPrivileged([
  {
    scheme: 'pocket',
    privileges: { standard: true, secure: true, supportFetchAPI: true, corsEnabled: true },
  },
])

const types = {
  html: 'text/html; charset=utf-8',
  js: 'text/javascript',
  css: 'text/css',
  wasm: 'application/wasm',
  wav: 'audio/wav',
  mp3: 'audio/mpeg',
  webp: 'image/webp',
  png: 'image/png',
  svg: 'image/svg+xml',
  woff2: 'font/woff2',
  webmanifest: 'application/manifest+json',
}
async function asset(request) {
  const url = new URL(request.url)
  const file = url.pathname.slice(1) || 'index.html'
  const type = types[file.split('.').pop()]
  if (
    url.host !== 'game' ||
    request.method !== 'GET' ||
    !/^[\w.-]+$/.test(file) ||
    typeof type !== 'string'
  )
    return new Response(null, { status: 404 })
  try {
    const data = await readFile(path.join(__dirname, 'game', file))
    return new Response(data, {
      headers: {
        'Content-Type': type,
        'Content-Security-Policy':
          "default-src 'self'; script-src 'self' 'wasm-unsafe-eval'; style-src 'self' 'unsafe-inline'; connect-src 'self' https://*.peerjs.com wss://*.peerjs.com; img-src 'self' data:; object-src 'none'; frame-src 'none'; base-uri 'none'",
      },
    })
  } catch {
    return new Response(null, { status: 404 })
  }
}
function openGame() {
  const win = new BrowserWindow({
    title: 'Pocket Kings',
    width: 1440,
    height: 900,
    minWidth: 1000,
    minHeight: 640,
    backgroundColor: '#091613',
    show: false,
    icon: path.join(__dirname, 'game', 'icon.png'),
    webPreferences: { sandbox: true, nodeIntegration: false, contextIsolation: true, webSecurity: true },
  })
  win.removeMenu()
  win.webContents.setWindowOpenHandler(() => ({ action: 'deny' }))
  win.webContents.on('will-navigate', (e) => e.preventDefault())
  win.webContents.on('before-input-event', (event, key) => {
    if (key.type === 'keyDown' && key.key === 'F11' && !key.isAutoRepeat) {
      event.preventDefault()
      win.setFullScreen(!win.isFullScreen())
    }
  })
  win.once('ready-to-show', () => win.show())
  win.loadURL('pocket://game/')
}
app.whenReady().then(() => {
  protocol.handle('pocket', asset)
  session.defaultSession.setPermissionRequestHandler((_contents, _permission, callback) =>
    callback(false),
  )
  openGame()
  app.on('activate', () => {
    if (!BrowserWindow.getAllWindows().length) openGame()
  })
})
app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit()
})
