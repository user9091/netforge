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
 return {a:a.id,b:b.id,ports:{[a.id]:port(a),[b.id]:port(b)},up:true,mode:endpoint?'Access':'Trunk',v:endpoint?String(vlans(endpoint.type)):'20,30,40,50,60'}
}
export function sample(fault=''){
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
const validIP=ip=>{let a=ip.split('.');return a.length===4&&a.every(x=>/^([1-9]\d{0,2}|0)$/.test(x)&&+x<=255)&& +a[0]>0&&+a[0]<224&&+a[0]!==127&&+a[3]>0&&+a[3]<255}
const prefix=ip=>ip.slice(0,ip.lastIndexOf('.'))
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
  if(!validIP(n.ip))return fail(n.name+' needs a valid /24 host address (.1–.254).',n.id)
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
 if(prefix(a.ip)===prefix(b.ip)){
  let v=allowed(edge(a))[0],err=segment(from,to,v)
  if(err)return err
  steps.push('Same /24 • local delivery bypasses routing policy.')
 }else{
  let r=nodes.find(gateway)
  if(!r)return fail('Different /24 networks need a firewall or router with a trunk to the switch.')
  let pair=[]
  for(let n of [a,b]){
   let list=r.interfaces.filter(i=>prefix(i.ip)===prefix(n.ip))
   if(list.length!==1||!validIP(list[0]?.ip||'')||!goodV(list[0]?.v)||r.interfaces.filter(x=>x.v===list[0].v).length!==1)return fail('Configure one valid gateway interface for '+prefix(n.ip)+'.0/24 on a unique VLAN.',r.id)
   if(list[0].ip!==n.gw)return fail(n.name+' needs gateway '+list[0].ip+' for '+(n===a?'outbound':'return')+' traffic.',n.id)
   pair.push(list[0].v)
  }
  let err=segment(from,r.id,pair[0]);if(err)return err
  if(r.type==='Firewall'&&!r.rules.some(q=>q.from===from&&q.to===to&&q.s===s))return fail('Default deny on '+r.name+'. No permit for '+a.name+' → '+b.name+' using '+services[s]+'. Check whether this flow is approved.',r.id)
  steps.push(r.type==='Firewall'?'Exact permit matched • stateful return allowed.':'Router selected the directly connected subnet.')
  err=segment(r.id,to,pair[1]);if(err)return err
 }
 if(!b.services.includes(s))return fail(b.name+' is reachable but '+services[s]+' is disabled. Check the destination service.',b.id)
 if(s===5)steps.push('RTSP control verified. Use the RTSP & RTP lesson to test negotiated media delivery.')
 return {ok:true,msg:b.name+' responded to '+services[s]+'.',path,steps}
}
