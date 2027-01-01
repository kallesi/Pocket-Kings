import { parseInvite } from './invites.ts'
import { say } from './lang.ts'

export function scannedRoom(text: string, page: URL) {
  let link: URL
  try {
    link = new URL(text)
  } catch {
    return
  }
  const invite = parseInvite(link.hash)
  if (!invite || link.username || link.password || link.search) return
  if (!invite.lan) {
    // Peer invites only supply a code. Never navigate to the scanned site.
    if (
      link.protocol !== 'https:' ||
      (link.origin !== page.origin && link.origin !== 'https://kallesi.github.io')
    )
      return
    return { code: invite.code, server: null }
  }
  // The local Node server advertises IPv4 addresses. Only offer a confirmed
  // navigation to its root, never an arbitrary QR URL.
  if (!['http:', 'https:'].includes(link.protocol) || link.pathname !== '/') return
  if (
    link.origin !== page.origin &&
    !/^(?:10\.\d+|192\.168|172\.(?:1[6-9]|2\d|3[01]))\.\d+\.\d+$/.test(link.hostname)
  )
    return
  return { code: invite.code, server: link }
}

export function scanCamera(
  video: HTMLVideoElement,
  message: HTMLElement,
  found: (room: NonNullable<ReturnType<typeof scannedRoom>>) => void,
) {
  let stopped = false
  let timer: number
  let stream: MediaStream
  function stop() {
    stopped = true
    clearTimeout(timer)
    stream?.getTracks().forEach((track) => track.stop())
    video.srcObject = null
    document.removeEventListener('visibilitychange', hide)
    window.removeEventListener('pagehide', pause)
  }
  function pause() {
    stop()
    message.textContent = say('Camera stopped. Go back to scan again.', '相机已关闭，请返回重新扫码。')
  }
  function hide() {
    if (document.hidden) pause()
  }
  async function start() {
    if (!navigator.mediaDevices?.getUserMedia) {
      message.textContent = say(
        'Camera unavailable. Open Pocket Kings over HTTPS or enter the code manually.',
        '无法打开相机。请通过 HTTPS 打开游戏或手动输入房间码。',
      )
      return
    }
    try {
      stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: { ideal: 'environment' } },
        audio: false,
      })
      if (stopped) return stop()
      stream.getVideoTracks()[0].onended = pause
      video.srcObject = stream
      await video.play()
      const { default: decode } = await import('jsqr')
      if (stopped) return
      const canvas = document.createElement('canvas')
      const ctx = canvas.getContext('2d', { willReadFrequently: true })
      const hint = say('Center the room QR in the frame.', '请将房间二维码对准取景框。')
      message.textContent = hint
      function read() {
        if (stopped) return
        const { videoWidth: w, videoHeight: h } = video
        const size = Math.min(w, h)
        if (video.readyState >= 2 && size) {
          const side = Math.min(512, size)
          if (canvas.width !== side || canvas.height !== side) canvas.width = canvas.height = side
          ctx.drawImage(video, (w - size) / 2, (h - size) / 2, size, size, 0, 0, side, side)
          const data = decode(ctx.getImageData(0, 0, side, side).data, side, side, {
            inversionAttempts: 'dontInvert',
          })
          if (data) {
            const room = scannedRoom(data.data, new URL(location.href))
            if (room) {
              stop()
              found(room)
              return
            }
            message.textContent = say('Use a Pocket Kings room QR.', '请扫描口袋双王房间二维码。')
          }
        }
        timer = window.setTimeout(read, 180)
      }
      read()
    } catch (error) {
      if (stopped) return
      stop()
      message.textContent =
        error instanceof DOMException && error.name === 'NotAllowedError'
          ? say(
              'Camera access denied. Allow it in site settings or enter the code manually.',
              '相机权限被拒绝，请在网站设置中允许访问或手动输入房间码。',
            )
          : say(
              'Could not start the scanner. Try again or enter the code manually.',
              '扫码失败，请重试或手动输入房间码。',
            )
    }
  }
  document.addEventListener('visibilitychange', hide)
  window.addEventListener('pagehide', pause)
  void start()
  return stop
}
