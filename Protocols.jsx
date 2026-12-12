import React,{useState,useEffect} from 'react'
import {Play,Pause,ChevronLeft,ChevronRight} from 'lucide-react'
import {Device} from './Art'

// Each step shows one representative message. A true flag means right to left.
const traces={
 DHCP:['Client',0,'DHCP server',3,[
 [0,'DISCOVER','The client has no lease. It broadcasts from UDP 68 to UDP 67 on the local LAN.'],
 [1,'OFFER','A server proposes 192.0.2.18/24, a lease time and options. The address is still tentative.'],
 [0,'REQUEST','The client broadcasts the selected server ID and requested address. Other servers can withdraw their offers.'],
 [1,'ACK','The server confirms the lease. After checking for an address conflict the client can use the address. Renewal starts before expiry.']]],
 ARP:['Host',0,'Gateway',2,[
 [0,'Who has 192.0.2.1?','The target server is off the local subnet. The host broadcasts a request for its gateway MAC to FF:FF:FF:FF:FF:FF. This diagram singles out the owner.'],
 [1,'192.0.2.1 is at 02:00:00:00:00:01','The gateway replies directly to the host. The host caches the IPv4 to MAC mapping.'],
 [0,'IPv4 frame','The frame now targets the gateway MAC. Its enclosed packet still targets the remote server IP.']]],
 'IPv6 ND':['Host',0,'Router',2,[
 [0,'Router Solicitation','A host with a link-local address asks all routers on ff02::2 for network information.'],
 [1,'Router Advertisement','The router advertises an autonomous /64 prefix and a nonzero router lifetime. Its link-local source is a default router candidate.'],
 [0,'Neighbor Solicitation','The host forms a tentative SLAAC address. It sends a duplicate address check from :: to the corresponding solicited-node multicast group. The router is only one possible listener.'],
 [0,'First routed packet','No duplicate appeared during the check. With the router MAC learned from the advertisement, the host sends off-link traffic.']]],
 TCP:['Client',0,'Web server',3,[
 [0,'SYN · seq 100','The client chooses a starting sequence number and opens a connection from port 51002 to port 443.'],
 [1,'SYN ACK · seq 700 · ack 101','The server acknowledges the SYN and supplies its own initial sequence number. Each SYN consumes one sequence number.'],
 [0,'ACK · seq 101 · ack 701','The three-way handshake completes at the server. TLS can now negotiate its own secure session.'],
 [0,'100 bytes · seq 101','The first payload occupies sequence numbers 101 through 200.'],
 [1,'ACK · ack 201','The receiver expects byte 201 next. An ACK confirms receipt in TCP, without proving the application processed the data.']]],
 DNS:['Workstation',0,'Resolver',3,[
 [0,'A query · plant.example','The client asks its recursive resolver for an IPv4 address over UDP port 53.'],
 [1,'A · 192.0.2.8 · TTL 300','After external lookups omitted here, the resolver returns an answer cacheable for five minutes.'],
 [0,'Another query · 60 s later','The workstation has cleared its local cache. It sends a new query to the same resolver.'],
 [1,'Cached A record · TTL 240','The resolver can answer without another upstream lookup. The remaining lifetime decreases.']]],
 OSPF:['R1',2,'R2',2,[
 [0,'Hello · area 0','On a point-to-point link, R1 advertises its router ID and timers. OSPFv2 uses IP protocol 89.'],
 [1,'Hello · R1 seen','R2 lists R1 in a Hello. With matching settings and mutual recognition the routers can form an adjacency.'],
 [0,'Database Description','During exchange the peers summarize their link-state databases. Only one direction is shown.'],
 [1,'Link State Request','R2 asks for a newer advertisement identified in the summary.'],
 [0,'Link State Update','R1 supplies the advertisement. R2 updates its database and can calculate a shortest path.'],
 [1,'Link State Acknowledgment','Reliable flooding confirms receipt. Once both databases are synchronized the adjacency reaches Full.']]],
 'OPC UA':['SCADA',0,'UA server',3,[
 [0,'OpenSecureChannel','After transport setup the client requests a secure channel using an agreed security policy and trusted certificates.'],
 [1,'Channel token','The server responds with channel parameters. The peers derive keys for subsequent protected messages.'],
 [0,'CreateSession','The client requests an application session. A separate ActivateSession step binds an authorized identity.'],
 [0,'CreateSubscription','After activation the client requests a publishing interval, then adds monitored items such as a simulated temperature.'],
 [0,'PublishRequest','The client queues a request so the server can report a change or keepalive.'],
 [1,'PublishResponse','The client receives a data value, status and timestamp. Check quality and freshness before displaying it.']]],
 MQTT:['Publisher',0,'Broker',3,[
 [0,'CONNECT','Over an established TLS connection the gateway requests an MQTT session with a unique client identifier.'],
 [1,'CONNACK','The broker accepts the session. Topic permissions still apply.'],
 [0,'PUBLISH · QoS 1 · ID 42','The gateway sends a simulated count on line7/count. It retains the message until acknowledgment.'],
 [1,'PUBACK · ID 42','The broker acknowledges the transfer. Subscriber delivery is separate. A consumer should handle duplicate business events.']]],
 RTSP:['Viewer',0,'Camera',3,[
 [0,'DESCRIBE','The viewer requests the stream description over the RTSP control connection.'],
 [1,'200 OK · SDP','The camera describes the video track and encoding. The viewer now knows which track to request.'],
 [0,'SETUP · interleaved 0–1','The viewer requests video and control channels on the existing TCP connection.'],
 [1,'200 OK · Session 7','The camera accepts this example transport and identifies the session.'],
 [0,'PLAY · Session 7','The viewer asks to start streaming. A successful control reply precedes media in this example.'],
 [1,'RTP · channel 0','Media frames share the TCP connection. With UDP transport the negotiated media path could fail separately.']]]
}
export function ProtocolPlayer({initial='DHCP'}){
 const [key,select]=useState(initial),[index,step]=useState(0),[playing,play]=useState(false)
 const [left,l,right,r,steps]=traces[key], [back,title,body]=steps[index],end=index===steps.length-1
 function jump(i){play(false);step(i)}
 useEffect(()=>{
  if(!playing)return
  const timer=setTimeout(()=>end?play(false):step(index+1),5200)
  return ()=>clearTimeout(timer)
 },[index,playing,end])
 return <section className="protocol" aria-label="Protocol player">
 <div className="walkHead"><b>Protocol player</b><select aria-label="Protocol" value={key} onChange={e=>{select(e.target.value);jump(0)}}>{Object.keys(traces).map(k=><option key={k}>{k}</option>)}</select></div>
 <div className="exchange"><div><Device i={l}/>{left}</div><div className="wire"><i key={key+index+playing} style={{animationDirection:back?'reverse':'normal'}}/></div><div><Device i={r}/>{right}</div></div>
 <div className="message" key={key+index} aria-live="polite"><small>{index+1} / {steps.length} · {back?right:left} → {back?left:right}</small><b>{title}</b><p>{body}</p></div>
 <div className="walkHead"><button className="soft" aria-label="Previous message" disabled={!index} onClick={()=>jump(index-1)}><ChevronLeft/></button>
 <button className="primary" onClick={()=>{if(end&&!playing)step(0);play(!playing)}}>{playing?<Pause/>:<Play/>}{playing?'Pause':end?'Replay':'Play'}</button>
 <button className="soft" aria-label="Next message" disabled={end} onClick={()=>jump(index+1)}><ChevronRight/></button></div>
 <small>Selected messages only · Timing is illustrative</small></section>
}
