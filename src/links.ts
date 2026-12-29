// A short code uses PeerJS Cloud for discovery only. Manual links and the
// rest of the mesh exchange SDP without a signaling service.
// Only explicit offline invites must stay LAN-only. Code connections use the
// bundled PeerJS defaults (STUN and TURN) including for backup data channels.
const offline: RTCConfiguration = { iceServers: [] }
const pack = (description: RTCSessionDescription) => btoa(JSON.stringify(description))
const unpack = (text: string) => JSON.parse(atob(text.trim()))
function gathered(pc: RTCPeerConnection) {
  return new Promise<void>((resolve) => {
    if (pc.iceGatheringState === 'complete') return resolve()
    const timer = setTimeout(resolve, pc.getConfiguration().iceServers?.length ? 6000 : 3000)
    pc.onicegatheringstatechange = () => {
      if (pc.iceGatheringState === 'complete') {
        clearTimeout(timer)
        resolve()
      }
    }
  })
}
export interface Link {
  send: (data: object) => void
  listen: (receive: (data: any) => void, closed?: () => void) => void
  close?: () => void
  bound?: boolean
  seen?: number
  ready?: Set<string>
}
type BrokerChannel = {
  on: (name: string, fn: (v: unknown) => void) => void
  send: (s: string) => void
  open: boolean
  close: () => void
}
interface Broker {
  options: { config: RTCConfiguration }
  on(event: string, callback: (value: any) => void): void
  connect(address: string, options: object): BrokerChannel
  disconnected: boolean
  destroyed: boolean
  reconnect(): void
  destroy(): void
}
declare global {
  var Peer: new (address: string, options: object) => Broker
}
let loading: Promise<void>
function loadBroker() {
  return (loading ??= new Promise<void>((resolve, reject) => {
    const script = document.createElement('script')
    script.src = './peerjs.min.js'
    script.onload = () => resolve()
    script.onerror = () => {
      loading = undefined
      reject(new Error('PeerJS unavailable'))
    }
    document.head.append(script)
  }))
}
export class Links {
  closed = false
  peers: Broker[]
  onlineConfig: RTCConfiguration = offline
  pcs: Set<RTCPeerConnection>
  onLink: (link: Link, id: string, outbound: boolean) => void
  status: (s: string) => void

  constructor(onLink: Links['onLink'], status: Links['status']) {
    this.onLink = onLink
    this.status = status
    this.pcs = new Set()
  }
  async code(code: string, host: boolean) {
    if (!globalThis.Peer && typeof document !== 'undefined') {
      try {
        await loadBroker()
      } catch {}
      if (this.closed) return
    }
    if (!globalThis.Peer) return this.status('Use manual pairing on this device.')
    const address = 'velvet-aces-2-' + code
    const p = new Peer(host ? address : undefined, { secure: true, debug: 0 })
    this.onlineConfig = p.options.config
    this.peers ??= []
    this.peers.push(p)
    const accept = (c: BrokerChannel) => {
      c.on('open', () => {
        if (this.closed) return c.close()
        let listener: Parameters<Link['listen']>[0], disconnect: () => void
        c.on('data', (s) => this.read(s, listener))
        c.on('close', () => disconnect?.())
        this.onLink(
          {
            send: (data) => {
              if (c.open) c.send(JSON.stringify(data))
            },
            listen: (receive, closed) => {
              listener = receive
              disconnect = closed
            },
            close: () => c.close(),
          },
          null,
          !host,
        )
      })
      c.on('error', () => this.status('Connection failed. Try manual pairing.'))
    }
    p.on('open', () => {
      if (host) this.status('Share this code with friends on your Wi-Fi or hotspot.')
      else accept(p.connect(address, { reliable: true, serialization: 'raw' }))
    })
    if (host) p.on('connection', accept)
    p.on('error', (e) => {
      if (!this.closed)
        this.status(
          e.type === 'peer-unavailable'
            ? 'Room unavailable. Check the code.'
            : 'Code service unavailable. Use manual pairing.',
        )
    })
    p.on('disconnected', () => {
      if (!this.closed && host) {
        this.status('Code service offline. Existing connections stay active.')
        setTimeout(() => {
          if (!this.closed && p.disconnected && !p.destroyed && navigator.onLine) p.reconnect()
        }, 5000)
      }
    })
  }
  read(s: unknown, receive: Parameters<Link['listen']>[0]) {
    if (typeof s !== 'string' || s.length > 64000) return
    try {
      const msg = JSON.parse(s)
      // Received table labels are rendered by the local UI. Chat uses text nodes.
      if (msg.op === 'sync') {
        const view = JSON.stringify({ ...msg, messages: [] })
        if (/[<>&]/.test(view)) return
      }
      receive(msg)
    } catch (e) {
      console.warn('Invalid table message', e)
    }
  }
  async exchange(offer?: string, id: string = null) {
    const pc = new RTCPeerConnection(id ? this.onlineConfig : offline)
    this.pcs.add(pc)
    const attach = (dc: RTCDataChannel) => {
      dc.onopen = () => {
        if (this.closed) return pc.close()
        this.onLink(
          {
            send: (data) => {
              if (dc.readyState === 'open') dc.send(JSON.stringify(data))
            },
            listen: (receive, closed) => {
              dc.onmessage = (e) => this.read(e.data, receive)
              dc.onclose = closed
              dc.onerror = closed
            },
            close: () => {
              pc.close()
              this.pcs.delete(pc)
            },
          },
          id,
          !!offer && !id,
        )
      }
    }
    if (offer) {
      pc.ondatachannel = (e) => attach(e.channel)
      await pc.setRemoteDescription(unpack(offer))
    } else attach(pc.createDataChannel('velvet'))
    await pc.setLocalDescription(offer ? await pc.createAnswer() : await pc.createOffer())
    await gathered(pc)
    if (!pc.localDescription.sdp.includes('candidate:')) {
      pc.close()
      this.pcs.delete(pc)
      throw Error('No local connection')
    }
    return {
      text: pack(pc.localDescription),
      answer: (s: string) => pc.setRemoteDescription(unpack(s)),
      cancel: () => pc.close(),
    }
  }
  destroy() {
    this.closed = true
    this.peers?.forEach((p) => p.destroy())
    for (const pc of this.pcs) pc.close()
  }
}
