// A short code uses PeerJS Cloud for discovery only. Manual links and the
// rest of the mesh exchange SDP without a signaling service.
const config={iceServers:[]}
const pack=description=>btoa(JSON.stringify(description))
const unpack=text=>JSON.parse(atob(text.trim()))
function gathered(pc){
 return new Promise(resolve=>{
  if(pc.iceGatheringState==='complete')return resolve()
  const timer=setTimeout(resolve,3000)
  pc.onicegatheringstatechange=()=>{
   if(pc.iceGatheringState==='complete'){clearTimeout(timer);resolve()}
  }
 })
}
export class Links{
 constructor(onLink,status){
  this.onLink=onLink
  this.status=status
  this.pcs=new Set()
 }
 code(code,host){
  if(!globalThis.Peer)return this.status('Use manual pairing on this device.')
  const address='velvet-aces-2-'+code
  const p=new Peer(host?address:undefined,{config,secure:true,debug:0})
  this.peers??=[]
  this.peers.push(p)
  const accept=c=>{
   c.on('open',()=>{
    if(this.closed)return c.close()
    let listener,disconnect
    c.on('data',s=>this.read(s,listener))
    c.on('close',()=>disconnect?.())
    this.onLink({
     send:data=>{if(c.open)c.send(JSON.stringify(data))},
     listen:(receive,closed)=>{listener=receive;disconnect=closed},close:()=>c.close()
    },null,!host)
   })
   c.on('error',()=>this.status('Connection failed. Try manual pairing.'))
  }
  p.on('open',()=>{
   if(host)this.status('Share the code with friends on your Wi-Fi.')
   else accept(p.connect(address,{reliable:true,serialization:'raw'}))
  })
  if(host)p.on('connection',accept)
  p.on('error',e=>{
   if(!this.closed)this.status(e.type==='peer-unavailable'?'Room unavailable. Check the code.':'Code service unavailable. Use manual pairing.')
  })
  p.on('disconnected',()=>{
   if(!this.closed&&host){
    this.status('Code service offline. Existing connections stay active.')
    setTimeout(()=>{if(!this.closed&&p.disconnected&&!p.destroyed&&navigator.onLine)p.reconnect()},5000)
   }
  })
 }
 read(s,receive){
  if(typeof s!=='string'||s.length>64000)return
  try{
   const msg=JSON.parse(s)
   // Received table labels are rendered by the local UI. Chat uses text nodes.
   if(msg.op==='sync'){
    const view=JSON.stringify({...msg,messages:[]})
    if(/[<>&]/.test(view))return
   }
   receive(msg)
  }catch(e){console.warn('Invalid table message',e)}
 }
 async exchange(offer,id=null){
  const pc=new RTCPeerConnection(config)
  this.pcs.add(pc)
  const attach=dc=>{
   dc.onopen=()=>{
    if(this.closed)return pc.close()
    this.onLink({
     send:data=>{if(dc.readyState==='open')dc.send(JSON.stringify(data))},
     listen:(receive,closed)=>{
      dc.onmessage=e=>this.read(e.data,receive)
      dc.onclose=closed
      dc.onerror=closed
     },close:()=>{pc.close();this.pcs.delete(pc)}
    },id,!!offer&&!id)
   }
  }
  if(offer){
   pc.ondatachannel=e=>attach(e.channel)
   await pc.setRemoteDescription(unpack(offer))
  }else attach(pc.createDataChannel('velvet'))
  await pc.setLocalDescription(offer?await pc.createAnswer():await pc.createOffer())
  await gathered(pc)
  if(!pc.localDescription.sdp.includes('candidate:')){
   pc.close()
   this.pcs.delete(pc)
   throw Error('No local connection')
  }
  return {text:pack(pc.localDescription),answer:s=>pc.setRemoteDescription(unpack(s)),cancel:()=>pc.close()}
 }
 destroy(){
  this.closed=true
  this.peers?.forEach(p=>p.destroy())
  for(const pc of this.pcs)pc.close()
 }
}
