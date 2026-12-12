// An isolated logical model. No traffic ever leaves this browser.
export const services=['ICMP echo','OPC UA · TCP 4840','Modbus · TCP 502','HTTPS · TCP 443','MQTT · TCP 8883','RTSP · TCP 554']
export const types=['PLC','HMI','Switch','Firewall','SCADA','MES','Relay','PC','Router','Camera']
export const gateway=d=>['Router','Firewall'].includes(d?.type)
export const host=d=>d && !gateway(d) && d.type!=='Switch'
export const vlans=t=>({PLC:20,HMI:20,SCADA:30,Relay:40,MES:50,PC:20,Camera:60}[t])
export const point=(type,id,x,y,n=1)=>{
 let v=vlans(type),i=({PLC:10,HMI:30,SCADA:12,Relay:15,MES:20,PC:50,Camera:10}[type]||0)+n-1
 return {type,id,x,y,name:type+(n>1?'-'+n:''),up:true,...(v?{ip:'10.7.'+v+'.'+i,gw:'10.7.'+v+'.1',services:({Camera:[0,5],PLC:[0,1,2],Relay:[0,3,4],SCADA:[0,1],MES:[0,3]}[type]||[0])}:type==='Switch'?{}:{interfaces:[20,30,40,50,60].map(v=>({v:String(v),ip:'10.7.'+v+'.1'})),rules:[]})}
}
export function cable(a,b,links){
 let endpoint=host(a)?a:host(b)?b:null
 function port(d){let i=1;while(links.some(l=>l.ports[d.id]===i))i++;return i}
 return {a:a.id,b:b.id,cost:10,ports:{[a.id]:port(a),[b.id]:port(b)},up:true,mode:endpoint?'Access':gateway(a)&&gateway(b)?'Transit':'Trunk',v:endpoint?String(vlans(endpoint.type)):'20,30,40,50,60'}
}
export function sample(fault=''){
 if(fault==='ospf'||fault==='static'){
  const nodes=['PC','Switch','Router','Router','Switch','SCADA','Router'].map((t,i)=>{
   const d=point(t,i+1,[70,213,366,535,688,830,450][i],[190,190,190,190,190,190,390][i])
   if(gateway(d)){
    d.name=({2:'R1',3:'R2',6:'R3'})[i]
    d.interfaces=i===6?[]:[{v:i===2?'20':'30',ip:i===2?'10.7.20.1':'10.7.30.1',bits:27}]
    d.ospf=fault==='ospf'
    d.routes=[]
   }
   if(host(d))d.bits=27
   return d
  })
  nodes[0].ip='10.7.20.11'
  nodes[4].name='Switch B'
  if(fault==='static'){
   nodes[2].routes=[{cidr:'10.7.30.0/27',via:4}]
   nodes[3].routes=[{cidr:'10.7.20.0/27',via:3}]
   nodes.pop()
  }
  const links=[]
  for(const [a,b] of [[1,2],[2,3],[3,4],[4,5],[5,6],[3,7],[7,4]]){
   if(!nodes[b-1]||!nodes[a-1])continue
   links.push(cable(nodes[a-1],nodes[b-1],links))
  }
  return {nodes,links}
 }
 if(fault==='camera'){
  const nodes=[point('Camera',1,92,245),point('Switch',2,327,245),point('Firewall',3,570,245),point('PC',4,805,245)]
  // A single switch carries both VLANs on a shared firewall trunk.
  nodes[1].x=450;nodes[1].y=162;nodes[2].x=450;nodes[2].y=390
  nodes[3].name='Viewer'
  nodes[2].rules=[{from:4,to:1,s:5}]
  const links=[]
  for(const n of [nodes[0],nodes[2],nodes[3]])links.push(cable(n,nodes[1],links))
  links[1].v='20,60'
  return {nodes,links}
 }
 let nodes=[point('PLC',1,87,125),point('HMI',2,87,363),point('Switch',3,266,245),point('Firewall',4,450,245),point('Switch',5,634,245,2),point('SCADA',6,813,83),point('Relay',7,813,245),point('MES',8,813,407)]
 nodes[2].name='Cell SW';nodes[4].name='Plant SW'
 nodes[3].rules=[{from:6,to:1,s:1},{from:6,to:7,s:3},{from:8,to:7,s:3}]
 let links=[]
 for(let [a,b] of [[1,3],[2,3],[3,4],[4,5],[5,6],[5,7],[5,8]])links.push(cable(nodes[a-1],nodes[b-1],links))
 links[2].v='20';links[3].v='30,40,50'
 if(fault==='port')links[0].v='30'
 if(fault==='service')nodes[0].services=[0,2]
 if(fault==='policy')nodes[3].rules.shift()
 return {nodes,links,fault}
}
function number(ip){
 const parts=String(ip).split('.')
 if(parts.length!==4||parts.some(x=>!/^([1-9]\d{0,2}|0)$/.test(x)||+x>255))return NaN
 return parts.reduce((n,x)=>n*256+Number(x),0)
}
const ipv4=n=>[24,16,8,0].map(i=>n>>>i&255).join('.')
export const bits=n=>Number(n.bits??24)
const block=n=>2**(32-bits(n))
const base=n=>Math.floor(number(n.ip)/block(n))*block(n)
export const subnet=n=>ipv4(base(n))+'/'+bits(n)
function contains(n,ip){return Math.floor(number(ip)/block(n))*block(n)===base(n)}
export function usable(n){
 const octet=number(n.ip)>>>24
 return Number.isInteger(bits(n))&&bits(n)>=1&&bits(n)<=30&&octet>0&&octet!==127&&octet<224&&number(n.ip)>base(n)&&number(n.ip)<base(n)+block(n)-1
}
export function validRoute(cidr){
 const [ip,len,...extra]=cidr.split('/')
 return !extra.length&&/^(0|[1-9]\d?)$/.test(len)&&+len<=32&&Number.isFinite(number(ip))&&number(ip)===base({ip,bits:len})
}
// Transit links model numbered peers as point-to-point adjacencies.
// Recompute single-area shortest paths for each topology snapshot.
export function routingTable(r,nodes,links){
 if(!r?.up||!gateway(r))return []
 const active=nodes.filter(n=>gateway(n)&&n.up)
 const neighbors=id=>links.filter(l=>l.up&&l.mode==='Transit'&&other(l,id)!=null&&Number.isInteger(+l.cost)&&+l.cost>0&&+l.cost<=65535)
 const routes=[]
 function advertise(node,distance,first){
  for(const face of node.interfaces.filter(i=>usable(i)&&goodV(i.v))){
   routes.push({cidr:subnet(face),type:first?'OSPF':'Connected',distance,via:first,owner:node.id,v:face.v})
  }
 }
 advertise(r,0,null)
 for(const rule of r.routes||[]){
  if(validRoute(rule.cidr)&&neighbors(r.id).some(l=>other(l,r.id)===rule.via)&&active.some(n=>n.id===rule.via))
   routes.push({...rule,type:'Static',distance:0})
 }
 const queue=r.ospf?[{node:r,distance:0,first:null}]:[],seen=new Set()
 while(queue.length){
  queue.sort((a,b)=>a.distance-b.distance||a.node.id-b.node.id)
  const {node,distance,first}=queue.shift()
  if(seen.has(node.id))continue
  seen.add(node.id)
  if(first)advertise(node,distance,first)
  for(const l of neighbors(node.id)){
   const next=active.find(n=>n.id===other(l,node.id)&&n.ospf)
   if(next&&!seen.has(next.id))queue.push({node:next,distance:distance+Number(l.cost),first:first||next.id})
  }
 }
 const rank={Connected:0,Static:1,OSPF:2}
 const length=r=>Number(r.cidr.split('/')[1])
 routes.sort((a,b)=>length(b)-length(a)||rank[a.type]-rank[b.type]||a.distance-b.distance)
 return routes.filter((route,i)=>routes.findIndex(x=>x.cidr===route.cidr)===i)
}
function lookup(r,ip,nodes,links){
 return routingTable(r,nodes,links).find(route=>{
  const [network,bits]=route.cidr.split('/')
  return contains({ip:network,bits},ip)
 })
}
export const goodV=v=>/^[1-9]\d{0,3}$/.test(v)&&Number(v)<4095
export const allowed=l=>l.v.split(',').map(s=>s.trim())
export const other=(l,id)=>l.a===id?l.b:l.b===id?l.a:null
export function testFlow({nodes,links},from,to,s){
 let get=id=>nodes.find(n=>n.id===id),a=get(from),b=get(to)
 let path=[from],steps=[]
 const fail=(msg,focus=path.at(-1))=>({ok:false,msg,path,steps,focus})
 if(!host(a)||!host(b)||from===to)return fail('Choose two different endpoints.')
 if(!a.up)return fail(a.name+' is powered off. Enable it before sending traffic.')
 let edge=n=>links.find(l=>other(l,n.id)!=null)
 for(let n of [a,b]){
  if(!usable(n))return fail(n.name+' needs a valid IPv4 host address and prefix (/1–/30).',n.id)
  if(nodes.some(x=>x.id!==n.id&&x.up&&(x.ip===n.ip||x.interfaces?.some(i=>i.ip===n.ip))))return fail('Address conflict at '+n.ip+'. Assign a unique address to '+n.name+'.',n.id)
  if(!edge(n))return fail(n.name+' has no link. Cable it to a switch.',n.id)
 }
 // Find paths through switches only. A gateway is never a transparent bridge.
 function reach(start,end,accept){
  let q=[[start]],seen=new Set([start])
  while(q.length){
   let p=q.shift(),last=p.at(-1)
   if(last===end)return p
   for(let l of links){
    let id=other(l,last)
    if(id==null||seen.has(id)||(id!==end&&get(id).type!=='Switch')||!accept(l,id))continue
    seen.add(id);q.push([...p,id])
   }
  }
 }
 function reason(l,id,v){
  let x=get(l.a),y=get(l.b),sw=x.type==='Switch'?x:y,access=host(x)||host(y),label=sw.name+' · Gi0/'+l.ports[sw.id]
  if(!l.up)return [label+' is disabled. Enable this link.',sw.id]
  if(!get(id).up)return [get(id).name+' is powered off. Enable the device.',id]
  if(access!==(l.mode==='Access'))return [label+' needs '+(access?'access mode for an untagged endpoint.':'a trunk between infrastructure devices.'),sw.id]
  if(!allowed(l).every(goodV)||access&&allowed(l).length!==1)return [label+' needs '+(access?'one valid VLAN.':'a valid VLAN list.'),sw.id]
  if(!allowed(l).includes(v))return [label+' '+(access?'uses VLAN '+l.v+' instead of VLAN '+v+'.':'does not carry VLAN '+v+'. Check the allowed list.'),sw.id]
 }
 function segment(start,end,v){
  let p=reach(start,end,(l,id)=>!reason(l,id,v))
  if(p){path.push(...p.slice(1));steps.push('VLAN '+v+' • '+p.map(i=>get(i).name).join(' → '));return}
  let raw=reach(start,end,()=>true)
  if(!raw)return fail('No physical path from '+get(start).name+' to '+get(end).name+'. Check cabling and switch uplinks.',start)
  for(let i=1;i<raw.length;i++){
   let id=raw[i],l=links.find(l=>other(l,raw[i-1])===id),problem=reason(l,id,v)
   if(problem)return fail(...problem)
   path.push(id)
  }
 }
 const packets=[],reverse=[]
 const local=contains(a,b.ip)
 if(local!==contains(b,a.ip))return fail('Subnet masks disagree about local delivery. Check both endpoint prefixes.',a.id)
 if(local){
  const v=allowed(edge(a))[0],err=segment(from,to,v)
  if(err)return err
  steps.push('Local delivery on '+subnet(a)+' bypasses routing policy.')
  reverse.push(...[...path].reverse())
 }else{
  const ends=[]
  for(const n of [a,b]){
   const candidates=nodes.filter(gateway).flatMap(r=>r.interfaces.map(face=>({r,face}))).filter(({face})=>face.ip===n.gw&&usable(face)&&subnet(face)===subnet(n))
   if(candidates.length!==1)return fail(n.name+' needs a unique gateway on '+subnet(n)+' with a matching prefix. Check '+(n===a?'outbound':'return')+' gateway settings.',n.id)
   const {r,face}=candidates[0]
   if(!r.up)return fail(r.name+' is powered off.',r.id)
   if(!goodV(face.v)||r.interfaces.filter(x=>x.v===face.v).length!==1)return fail('Assign a unique VLAN to the gateway interface.',r.id)
   ends.push({r,face})
  }
  let err=segment(from,ends[0].r.id,ends[0].face.v)
  if(err)return err
  const startPath=[...path]
  function forward(src,dst,target,back){
   const seen=new Set(),track=back?reverse:path
   let r=src.r
   while(r){
    const label=back?'Return path • ':''
    if(seen.has(r.id))return fail(label+'Routing loop at '+r.name+'. Review static next hops.',r.id)
    seen.add(r.id)
    if(r.type==='Firewall'){
     if(back?!path.includes(r.id):!r.rules.some(q=>q.from===from&&q.to===to&&q.s===s))
      return fail('Default deny on '+r.name+'. '+(back?'Return traffic has no matching state.':'No permit for '+a.name+' → '+b.name+' using '+services[s]+'. Check whether this flow is approved.'),r.id)
     if(!back)steps.push('Exact permit matched • stateful return allowed.')
    }
    const route=lookup(r,target.ip,nodes,links)
    if(!route)return fail(label+'No route from '+r.name+' to '+target.ip+'. Check routes and transit links.',r.id)
    steps.push(label+r.name+' • '+route.type+' '+route.cidr+(route.via?' via '+get(route.via).name:' on VLAN '+route.v)+(route.type==='OSPF'?' • cost '+route.distance:''))
    if(!route.via){
     if(r.id!==dst.r.id||route.v!==dst.face.v)return fail('Overlapping connected routes. Verify the gateway for '+target.name+'.',r.id)
     return
    }
    r=get(route.via);track.push(r.id)
   }
  }
  err=forward(ends[0],ends[1],b,false)
  if(err)return err
  const last=path.length-1
  err=segment(ends[1].r.id,to,ends[1].face.v)
  if(err)return err
  reverse.push(...path.slice(last).reverse())
  err=forward(ends[1],ends[0],a,true)
  if(err)return err
  reverse.push(...startPath.slice(0,-1).reverse())
 }
 // Project the simulated IPv4 datagram onto each link.
 for(const ids of [path,reverse]){
  let ttl=64,source=ids[0]
  for(let i=0;i<ids.length-1;i++){
   const node=get(ids[i]),dest=ids.slice(i+1).find(id=>gateway(get(id))||host(get(id)))
   const link=links.find(l=>other(l,node.id)===ids[i+1])
   if(gateway(node)){source=node.id;ttl--}
   packets.push({direction:ids===path?'Request':'Reply',link:node.name+' → '+get(ids[i+1]).name,ttl,source,dest,ip:get(ids[0]).ip+' → '+get(ids.at(-1)).ip,frame:link.mode==='Transit'?'Point-to-point':link.mode==='Access'?'Untagged • VLAN '+link.v:'802.1Q • VLAN '+allowed(edge(host(get(source))?get(source):get(dest)))[0]})
  }
 }
 if(!b.services.includes(s))return fail(b.name+' is reachable but '+services[s]+' is disabled. Check the destination service.',b.id)
 if(s===5)steps.push('RTSP control verified. Use the RTSP & RTP lesson to test negotiated media delivery.')
 return {ok:true,packets,reverse,msg:b.name+' responded to '+services[s]+'.',path,steps}
}
