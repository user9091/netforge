import React,{useState,useEffect} from 'react'
import {routingTable,goodV,validRoute,subnet,usable,other,services} from './network.mjs'
import {Plus,X,Terminal,Play,Pause} from 'lucide-react'
export function Prefix({face,update}){
 return <label>Prefix length<select value={face.bits??24} onChange={e=>update({bits:+e.target.value})}>{Array.from({length:30},(_,i)=><option key={i} value={i+1}>/{i+1}</option>)}</select><small>{usable(face)?subnet(face):'Check host and prefix'}</small></label>
}
export function Routes({r,graph,update}){
 const routes=r.routes||[],name=id=>graph.nodes.find(n=>n.id===id)?.name||'Missing peer'
 const peers=graph.links.filter(l=>l.mode==='Transit'&&other(l,r.id)!=null).map(l=>other(l,r.id))
 const table=routingTable(r,graph.nodes,graph.links)
 return <><h3>Routing</h3>
 <label className="listen"><input type="checkbox" checked={!!r.ospf} onChange={e=>update({ospf:e.target.checked})}/>OSPF · Area 0</label>
 <small>Both peers must participate. Advertises local VLAN networks. Cost sums transit links only.</small>
 <h3>Static routes</h3>
 {routes.map((route,i)=>{
 const edit=values=>update({routes:routes.map(x=>x===route?{...x,...values}:x)})
 return <div key={i} className="port"><div>Route {i+1}<button title="Remove route" onClick={()=>update({routes:routes.filter(x=>x!==route)})}><X/></button></div>
 <label>Destination CIDR<input placeholder="0.0.0.0/0" value={route.cidr} onChange={e=>edit({cidr:e.target.value.trim()})}/></label>
 {!validRoute(route.cidr)&&<small className="red">Use a network address and prefix.</small>}
 <label>Next router<select value={route.via} onChange={e=>edit({via:Number(e.target.value)})}><option value={0}>Select peer</option>{peers.map(p=><option key={p} value={p}>{name(p)}</option>)}</select></label></div>})}
 {peers.length?<button className="soft" onClick={()=>update({routes:[...routes,{cidr:'',via:peers[0]}]})}><Plus/>Add route</button>:<small>Cable two routers directly for a transit link.</small>}
 <h3>Forwarding table</h3>
 {table.map(row=><div className="routeRow" key={row.cidr}><b>{row.cidr}</b><small>{row.type} · {row.via?name(row.via):'VLAN '+row.v}{row.type==='OSPF'?' · cost '+row.distance:''}</small></div>)}
 {!table.length&&<small>No active routes</small>}</>
}
export function SwitchShell({device,graph,change}){
 const [mode,set]=useState(''),[cmd,type]=useState(''),[log,write]=useState([]),[port,select]=useState(0)
 const links=graph.links.filter(l=>other(l,device.id)!=null),num=l=>l.ports[device.id]
 const prompt=device.name+(mode?'('+mode+')':'')+'#'
 function run(e){
  e.preventDefault()
  const c=cmd.trim().toLowerCase().replace(/\s+/g,' '),parts=c.split(' '),last=parts.at(-1),link=links.find(l=>num(l)===port)
  const show=l=>'Gi0/'+num(l)+' '+(l.up?'enabled':'disabled')+' '+l.mode+' '+l.v
  let output=''
  function patch(v){change({...graph,links:graph.links.map(x=>x===link?{...x,...v}:x)});output=show({...link,...v})}
  if(c==='?'||c==='help')output='show interfaces status\nshow vlan brief\nconfigure terminal\ninterface gi0/1\nswitchport mode access|trunk\nswitchport access vlan 20\nswitchport trunk allowed vlan 20,30\nshutdown | no shutdown\nexit | end'
  else if(['show interfaces status','show vlan brief','show running-config','show interfaces trunk'].includes(c))output=links.filter(l=>!c.endsWith('trunk')||l.mode==='Trunk').map(show).join('\n')||'No matching cabled ports'
  else if(c==='configure terminal'||c==='conf t')set('config')
  else if(c==='end')set('')
  else if(c==='exit')set(mode==='config-if'?'config':'')
  else if(mode&&/^(int|interface) (gi|gigabitethernet)0\/\d+$/.test(c)){
   let n=Number(c.split('/')[1])
   if(links.some(l=>num(l)===n)){select(n);set('config-if')}else {set('config');output='Port not cabled'}
  }else if(mode==='config-if'&&link){
   if(c==='no shutdown'||c==='shutdown')patch({up:c!=='shutdown'})
   else if(/^switchport mode (access|trunk)$/.test(c))patch({mode:last==='access'?'Access':'Trunk'})
   else if(/^switchport access vlan \d+$/.test(c)&&goodV(last)&&link.mode==='Access')patch({v:last})
   else if(/^switchport trunk allowed vlan [\d,]+$/.test(c)&&last.split(',').every(goodV)&&link.mode==='Trunk')patch({v:last})
   else output='Check mode and VLAN IDs. Type ? for commands.'
  }else output='Select a cabled interface in configuration mode. Type ? for commands.'
  write([...log.slice(-12),prompt+' '+cmd,output].filter(Boolean));type('')
 }
 return <details className="shellBox"><summary><Terminal/>Switch console</summary><small>Starts in privileged mode. Type ? for commands. VLANs are implicit. Changes affect both ends of a simulated link.</small>
 <div className="console"><pre>{log.join('\n')}</pre><form onSubmit={run}><span>{prompt}</span><input aria-label="IOS command" value={cmd} autoCapitalize="off" autoComplete="off" onChange={e=>type(e.target.value)}/><button>Enter</button></form></div></details>
}
const mac=id=>'02:00:00:'+id.toString(16).padStart(6,'0').match(/../g).join(':')
export function InspectorTrace({packets,s}){
 const [index,set]=useState(0),[playing,play]=useState(false)
 const frame=packets[index]||packets[0],port=services[s].split(' ').at(-1)
 useEffect(()=>{
 if(!playing)return
 if(index>=packets.length-1){play(false);return}
 const timer=setTimeout(()=>set(i=>i+1),1000)
 return ()=>clearTimeout(timer)
 },[playing,index,packets.length])
 return <section className="packetDetails">
 <div><b>Packet inspector</b><button className="soft" onClick={()=>{if(index===packets.length-1)set(0);play(!playing)}}>{playing?<Pause/>:<Play/>}{playing?'Pause':'Replay'}</button></div>
 <small>Illustrative headers · {services[s]} · Link {index+1} of {packets.length}</small>
 <input type="range" aria-label="Packet position" min="0" max={packets.length-1} value={index} onChange={e=>{play(false);set(+e.target.value)}}/>
 <div className="packetHeader" key={index}><b>{frame.direction} · {frame.link}</b>
 <span>Link　{frame.frame}</span><span>MAC　{mac(frame.source)} → {mac(frame.dest)}</span>
 <span>IPv4　{frame.ip} · TTL {frame.ttl}</span>
 <span>{s?'TCP　'+(frame.direction==='Request'?'51002 → '+port:port+' → 51002'):'ICMP　Echo '+frame.direction}</span></div>
 <small>MAC labels represent simulated devices. Compare the fields before and after a router. Each router reduces TTL by one.</small></section>
}
