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
      <p>${say('Open Join → Scan room QR or use your phone camera.', '选择加入 → 扫描房间二维码，或使用手机相机。')}</p>`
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
  }
  panel.ontoggle = () => {
    if (panel.open) {
      gameCode()
      panel.scrollIntoView({ block: 'nearest' })
    } else body.replaceChildren()
  }
  return panel
}
