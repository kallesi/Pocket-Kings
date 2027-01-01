import qr from 'qrcode-generator'
import { say } from './lang.ts'
import type { TableView } from './peer-table.ts'

export function parseInvite(hash: string) {
  const match = /^#(join|lan)=([A-Z2-9]{7}|[1-9]\d{3})$/.exec(hash)
  if (!match || (match[1] === 'lan') !== (match[2].length === 4)) return
  return { lan: match[1] === 'lan', code: match[2] }
}

export function inviteLinks(room: TableView, page: URL) {
  const local = ['localhost', '127.0.0.1', '[::1]', '0.0.0.0'].includes(page.hostname)
  if (room.peer) {
    // Loopback, plain HTTP and the desktop app aren't secure WebRTC origins on a guest phone.
    const url =
      page.protocol === 'https:' && !local
        ? new URL(page.pathname, page.origin)
        : new URL('https://kallesi.github.io/Pocket-Kings/')
    url.hash = 'join=' + room.code
    return [url.href]
  }
  const origins = new Set([...(local ? [] : [page.origin]), ...(room.addresses ?? [])])
  return Array.from(origins, (origin) => origin + '/#lan=' + room.code)
}

export function wifiPayload(name: string, password: string) {
  const escape = (text: string) => text.replace(/[\\;,:"]/g, '\\$&')
  return (
    'WIFI:T:' + (password ? 'WPA' : 'nopass') + ';S:' + escape(name) + ';P:' + escape(password) + ';;'
  )
}

function draw(target: HTMLElement, value: string) {
  const code = qr(0, 'M')
  code.addData(String.fromCharCode(...new TextEncoder().encode(value)))
  code.make()
  target.innerHTML = code.createSvgTag({ scalable: true, cellSize: 1, margin: 4 })
}

export function invitePanel(links: string[]) {
  const panel = document.createElement('details')
  panel.id = 'scanInvite'
  panel.innerHTML = `<summary>${say('Invite by QR code', '扫码邀请')}</summary>
    <div class="qrContent"></div>`
  const body = panel.querySelector<HTMLElement>('.qrContent')
  let index = 0
  function gameCode() {
    body.innerHTML = `<div class="qrImage"></div>
      <p>${say('Scan with Camera, then tap Join room.', '用相机扫码，然后点加入房间。')}</p>
      <button id="wifiSetup">${say('Share Wi-Fi or hotspot', '分享 Wi-Fi 或热点')}</button>`
    if (links.length > 1) {
      const picker = document.createElement('select')
      picker.setAttribute('aria-label', say('Server address', '服务器地址'))
      links.forEach((url, i) => picker.add(new Option(new URL(url).host, String(i))))
      picker.selectedIndex = index
      picker.onchange = () => {
        index = picker.selectedIndex
        draw(body.querySelector('.qrImage'), links[index])
      }
      body.prepend(picker)
    }
    draw(body.querySelector('.qrImage'), links[index])
    body.querySelector<HTMLButtonElement>('#wifiSetup').onclick = setup
  }
  function setup() {
    body.innerHTML = `<p>${say('Anyone scanning this code can access your network. Details stay on this device.', '扫码者可接入你的网络。信息只在本机处理。')}</p>
      <label>${say('Wi-Fi or hotspot name', 'Wi-Fi 或热点名称')}<input id="ssid" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" maxlength="32"></label>
      <label>${say('Password (blank for open Wi-Fi)', '密码（开放网络留空）')}<input id="wifiKey" type="password" autocomplete="off" maxlength="64"></label>
      <button id="makeWifi">${say('Show Wi-Fi QR', '显示 Wi-Fi 二维码')}</button>
      <button id="gameCode">${say('Back to room QR', '返回房间二维码')}</button>`
    body.querySelector<HTMLButtonElement>('#gameCode').onclick = gameCode
    body.querySelector<HTMLButtonElement>('#makeWifi').onclick = () => {
      const ssid = body.querySelector<HTMLInputElement>('#ssid')
      if (!ssid.value) return ssid.focus()
      const payload = wifiPayload(ssid.value, body.querySelector<HTMLInputElement>('#wifiKey').value)
      body.innerHTML = `<div class="qrImage"></div><p>${say('Scan to join Wi-Fi first. Then show the room code.', '先扫码连接 Wi-Fi，再显示房间二维码。')}</p>
        <button id="gameCode">${say('Show room QR', '显示房间二维码')}</button>`
      draw(body.querySelector('.qrImage'), payload)
      body.querySelector<HTMLButtonElement>('#gameCode').onclick = gameCode
    }
  }
  panel.ontoggle = () => {
    if (panel.open) {
      gameCode()
      panel.scrollIntoView({ block: 'nearest' })
    } else body.replaceChildren()
  }
  return panel
}
