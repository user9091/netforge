import {ProtocolPlayer} from './Protocols'
import {Prefix,Routes,SwitchShell,InspectorTrace} from './Equipment'
import React,{useEffect,useRef,useState} from 'react'
import {Cable,Trash2,Undo2,Play,Plus,Check,ChevronDown,X,Settings2,CircleAlert,MousePointer2,HelpCircle,ShieldCheck,Activity,Power,Save} from 'lucide-react'
import {Ring} from './Advanced'
import {Video} from 'lucide-react'
import {Device} from './Art'
import {types,host,other,gateway,services,sample,cable,point,testFlow,allowed,goodV} from './network.mjs'
const key='netforge-factory-v1'
const presets=[['working','Line 7 example'],['ospf','OSPF failover'],['static','Static routing'],['camera','RTSP camera'],['blank','Empty canvas'],['port','Repair 01 · VLAN'],['policy','Repair 02 · Policy'],['service','Repair 03 · Service']]
function load(){try{return JSON.parse(localStorage.getItem(key))||sample()}catch{return sample()}}
function readSlot(){try{return JSON.parse(localStorage.getItem(key+'-saved'))}catch{return null}}
function Icon({type}){
 if(type==='Camera')return <svg viewBox="0 0 80 80" aria-hidden="true"><Video x={9} y={10} width={62} height={62} stroke="#21242d" fill="#fc924e" strokeWidth={1.25}/></svg>
 if(type==='PLC')return <svg viewBox="0 0 90 85" aria-hidden="true"><g stroke="#21242d" strokeWidth="1.7" strokeLinejoin="round"><path fill="#d4d9e4" d="M8 21 26 12 82 26 64 35Z"/><path fill="#535b6b" d="M64 35 82 26V65L64 74Z"/>{[0,1,2,3].map(i=><g key={i} transform={'translate('+(8+i*14)+' '+(21+i*3.5)+') skewY(14)'}><rect width="14" height="39" fill={i?'#9098a7':'#ff722b'}/><rect x="3" y="5" width="8" height="22" fill="#283141"/><path stroke="#76efa2" d="M5 10h4m-4 5h4m-4 5h4"/><path d="M3 33h8"/></g>)}</g></svg>
 if(type==='Firewall')return <svg viewBox="0 0 90 85" aria-hidden="true"><g stroke="#272634" strokeWidth="1.8" strokeLinejoin="round"><path d="M9 21 28 12 82 26 63 35Z" fill="#ffb77f"/><path d="M63 35 82 26V64L63 73Z" fill="#ad4724"/><g transform="translate(9 21) skewY(14)"><rect width="54" height="38" fill="#ff7439"/><path d="M0 12h54M0 25h54M18 0v12m18 0v13M18 25v13"/></g></g><ShieldCheck x="39" y="34" width="32" height="32" stroke="#232532" fill="#ffefda"/></svg>
 return <Device i={['PC','HMI'].includes(type)?0:type==='Switch'?1:type==='Router'?2:3}/>
}
function Pick({label,value,set,items}){return <label>{label}<select value={value} onChange={e=>set(+e.target.value)}>{items.map(([i,n])=><option value={i} key={i}>{n}</option>)}</select></label>}
const protocols=services.map((s,i)=>[i,s])
const input=(label,v,set,max=18)=><label>{label}<input value={v} maxLength={max} onChange={e=>set(e.target.value)}/></label>
function Rules({router,update,hosts}){
 let [draft,set]=useState({from:0,to:0,s:1}),opts=[[0,'Choose host'],...hosts],names=Object.fromEntries(hosts)
 let allowed=draft.from&&draft.to&&draft.from!==draft.to&&!router.rules.some(r=>r.from===draft.from&&r.to===draft.to&&r.s===draft.s)
 return <><h3>Firewall policy</h3><small>Exact host permits • stateful replies • default deny</small>
 {router.rules.map((r,i)=><div key={i} className="permit"><span>{names[r.from]} → {names[r.to]}<small>{services[r.s]}</small></span><button title="Remove permit" onClick={()=>update({rules:router.rules.filter(x=>x!==r)})}><X/></button></div>)}
 <div className="pair"><Pick label="From" value={draft.from} set={from=>set({...draft,from})} items={opts}/><Pick label="To" value={draft.to} set={to=>set({...draft,to})} items={opts}/></div>
 <Pick label="Service to permit" value={draft.s} set={s=>set({...draft,s})} items={protocols}/>
 <button className="soft" disabled={!allowed} onClick={()=>{update({rules:[...router.rules,draft]});set({...draft,from:0,to:0})}}><Plus/>Add permit</button></>
}
function Inspector({device:d,graph,edit,change,connect,remove,close,hosts}){
 let update=obj=>edit({...d,...obj})
 let attached=graph.links.filter(l=>other(l,d.id)!=null)
 return <><div className="insTitle"><Settings2/>{d.type} settings<button onClick={close} title="Close settings"><X/></button></div>
 {input('Device name',d.name,name=>update({name}),14)}
 <div className="insActions"><button className={d.up?'green':''} onClick={()=>update({up:!d.up})}><Power/>{d.up?'Online':'Offline'}</button><button onClick={connect}><Cable/>Connect</button><button title="Delete device" onClick={remove}><Trash2/></button></div>
 {d.type==='Switch'&&<SwitchShell {...{device:d,graph,change}}/>}
 {host(d)&&<><h3>IPv4</h3><Prefix face={d} update={update}/>{input('IP address',d.ip,ip=>update({ip}))}{input('Default gateway',d.gw,gw=>update({gw}))}
 <h3>Listening services</h3>{services.map((s,i)=><label className="listen" key={i}><input type="checkbox" checked={d.services.includes(i)} onChange={e=>update({services:e.target.checked?[...d.services,i]:d.services.filter(j=>i!==j)})}/>{s}</label>)}</>}
 {gateway(d)&&<><h3>Gateway interfaces</h3><small>Use one subnet per VLAN. Remove interfaces this router does not own.</small>{d.interfaces.map((a,i)=>{
 let replace=v=>update({interfaces:d.interfaces.map(x=>x===a?{...a,...v}:x)})
 return <div key={i}><div className="interface">{input('VLAN',a.v,v=>replace({v}),4)}{input('Gateway IP',a.ip,ip=>replace({ip}))}<button title="Delete interface" onClick={()=>update({interfaces:d.interfaces.filter(x=>x!==a)})}><X/></button></div><Prefix face={a} update={replace}/></div>})}<button className="soft" onClick={()=>update({interfaces:[...d.interfaces,{v:'',ip:''}]})}><Plus/>Interface</button>
 <Routes r={d} graph={graph} update={update}/>{d.type==='Firewall'&&<Rules router={d} update={update} hosts={hosts}/>}</>}
 <h3>Links ({attached.length})</h3>
 {!attached.length&&<small>Select Connect and choose a peer.</small>}
 {attached.map(l=>{
 let peer=graph.nodes.find(x=>x.id===other(l,d.id)),set=obj=>change({...graph,links:graph.links.map(x=>x===l?{...x,...obj}:x)})
 return <div className="port" key={peer.id}><div><b>Gi0/{l.ports[d.id]} · {peer.name}</b><button title="Disconnect cable" onClick={()=>change({...graph,links:graph.links.filter(x=>x!==l)})}><X/></button></div>
 {l.mode==='Transit'?<label>Transit cost (1–65535)<input type="number" min="1" max="65535" value={l.cost} onChange={e=>set({cost:e.target.value})}/></label>:<><div className="pair"><label>Link mode<select value={l.mode} onChange={e=>set({mode:e.target.value})}><option>Access</option><option>Trunk</option></select></label>{input(l.mode==='Access'?'VLAN':'Allowed IDs',l.v,v=>set({v}),55)}</div>
 {l.mode==='Trunk'&&<small>Separate VLANs with commas.</small>}
 {(!allowed(l).every(goodV)||l.mode==='Access'&&allowed(l).length>1)&&<small className="red">Use valid IDs from 1–4094.</small>}</>}
 <label className="listen"><input type="checkbox" checked={l.up} onChange={()=>set({up:!l.up})}/>Link enabled</label></div>})}
 </>}
const clamp=(num,min,max)=>Math.max(min,Math.min(max,num))
function bound(x,y){return {x:clamp(Math.round(x),68,832),y:clamp(Math.round(y),66,424)}}
export default function Factory(){
 let [slot,backup]=useState(readSlot),[graph,save]=useState(load),[selected,select]=useState(null),[wire,mode]=useState(false),[anchor,start]=useState(0),[history,record]=useState([]),[msg,tell]=useState(''),[help,guide]=useState(false),[result,report]=useState(null),[preview,move]=useState(null),[stored,persist]=useState(true)
 let [flow,choose]=useState({from:6,to:1,s:1}),[stamp,tick]=useState(0)
 let canvas=useRef(),drag=useRef(),ins=useRef(),scroller=useRef(),action=useRef()
 let {nodes,links}=graph,get=id=>nodes.find(n=>n.id===id),device=get(selected),hosts=nodes.filter(host).map(n=>[n.id,n.name]),here=i=>preview?.id===i?preview:get(i)
 let from=host(get(flow.from))?flow.from:hosts[0]?.[0],to=host(get(flow.to))&&flow.to!==from?flow.to:hosts.find(([i])=>i!==from)?.[0]
 useEffect(()=>{try{localStorage.setItem(key,JSON.stringify(graph));persist(true)}catch{persist(false)}},[graph])
 useEffect(()=>{if(ins.current)ins.current.scrollTop=0},[selected])
 useEffect(()=>{let esc=e=>{if(e.key==='Escape'){mode(false);start(0);guide(false);tell('')}};window.addEventListener('keydown',esc);return ()=>window.removeEventListener('keydown',esc)},[])
 function change(next){record(old=>[...old.slice(-59),graph]);save(next);report(null);tell('')}
 function edit(n){change({...graph,nodes:nodes.map(x=>n.id===x.id?n:x)})}
 function reset(){mode(false);start(0);select(null);report(null);tell('');guide(false)}
 function saveSlot(){
  try{localStorage.setItem(key+'-saved',JSON.stringify(graph));backup(graph);tell('Design saved. Restore it from Load design.')}catch{tell('Storage unavailable. This design is only available during this visit.')}
 }
 const [ring,openRing]=useState(false)
 function preset(value){
  if(!value)return
  reset();openRing(false);change(value==='saved'?slot:value==='blank'?{nodes:[],links:[]}:sample(value==='working'?'':value));choose(['ospf','static'].includes(value)?{from:1,to:6,s:1}:value==='camera'?{from:4,to:1,s:5}:{from:6,to:1,s:1})
  scroller.current?.scrollTo?.(0,0)
 }
 function show(id){select(id);guide(false);if(window.innerWidth<990)requestAnimationFrame(()=>ins.current?.scrollIntoView?.({block:'nearest'}))}
 function position(e){let b=canvas.current.getBoundingClientRect();return bound((e.clientX-b.left)*900/b.width,(e.clientY-b.top)*490/b.height)}
 function add(type,pos){
  if(!types.includes(type))return

  let id=Math.max(0,...nodes.map(d=>d.id))+1,n=1
  while(nodes.some(d=>d.name===point(type,id,0,0,n).name||host(d)&&d.ip===point(type,id,0,0,n).ip))n++
  if(!pos){for(let y of [81,245,409])for(let x of [84,230,376,522,668,814])if(!pos&&nodes.every(d=>Math.abs(d.x-x)>108||Math.abs(d.y-y)>112))pos={x,y}}
  if(!pos){tell('Drag a device to an open spot or move existing devices to make room.');return}
  if(nodes.some(d=>Math.abs(d.x-pos.x)<65&&Math.abs(d.y-pos.y)<70)){tell('Drop in a clear area of the grid.');return}
  let d=point(type,id,pos.x,pos.y,n);if(gateway(d)&&nodes.some(gateway))d.interfaces=[];change({...graph,nodes:[...nodes,d]});mode(false);start(0);show(id)
  requestAnimationFrame(()=>{let s=scroller.current;if(s)s.scrollLeft=pos.x/900*s.scrollWidth-s.clientWidth/2})
 }
 function remove(){
  let id=selected
  change({...graph,nodes:nodes.filter(n=>n.id!==id).map(n=>gateway(n)?{...n,routes:(n.routes||[]).filter(x=>x.via!==id),rules:n.rules.filter(r=>r.from!==id&&r.to!==id)}:n),links:links.filter(l=>other(l,id)==null)});reset()
 }
 function pick(d){
  if(!wire){show(d.id);tell('');return}
  let a=get(anchor)
  if(!a){start(d.id);tell('');return}
  if(a.id===d.id){start(0);tell('');return}
  if(![a,d].every(gateway)&&![a,d].some(n=>n.type==='Switch'))return tell('One end must be a switch. Select a switch or cancel Cable mode.')
  if(links.some(l=>other(l,a.id)===d.id))return tell('These devices are already connected.')
  if([a,d].some(n=>host(n)&&links.some(l=>other(l,n.id)!=null)))return tell('Endpoints have one port. Disconnect the existing cable first.')
  change({...graph,links:[...links,cable(a,d,links)]});mode(false);start(0);show(a.type==='Switch'?a.id:d.id)
 }
 function test(f){
  choose(f);report(testFlow(graph,f.from,f.to,f.s));tick(t=>t+1);mode(false);start(0);tell('')
 }
 function cableMode(id){mode(!wire||!!id);start(id);tell('');scroller.current?.scrollIntoView?.({block:'nearest'})}
 function pointer(e,n){
  if(e.button!==0||wire)return
  let b=canvas.current.getBoundingClientRect()
  drag.current={x:e.clientX,y:e.clientY,n,w:b.width,h:b.height}
  e.currentTarget.setPointerCapture?.(e.pointerId)
 }
 function motion(e){
  let a=drag.current;if(!a)return
  let dx=e.clientX-a.x,dy=e.clientY-a.y
  if(Math.hypot(dx,dy)<4&&!a.moved)return
  a.moved=true;a.pos={...a.n,...bound(a.n.x+dx*900/a.w,a.n.y+dy*490/a.h)};move(a.pos)
 }
 function finish(e){let a=drag.current;drag.current=null;move(null);if(a?.moved){if(nodes.some(d=>d.id!==a.n.id&&Math.abs(d.x-a.pos.x)<65&&Math.abs(d.y-a.pos.y)<70))tell('Move devices apart to keep both selectable.');else edit(a.pos);action.current=a.n.id;setTimeout(()=>action.current=null,180)}}
 let trace=result?.path.map(here).filter(Boolean)||[]
 let template=graph.fault
 return <div className="factory">
 <div className="factoryHead"><div><h1>Factory simulator</h1><small>{nodes.length} devices · {links.length} links · {stored?'Autosaved in this browser':'Local storage unavailable'}</small></div>
 <div className="tools"><button className="soft" onClick={()=>guide(!help)}><HelpCircle/>Guide</button><button className="soft" disabled={ring||!history.length} title="Undo last edit" onClick={()=>{save(history.at(-1));record(history.slice(0,-1));reset()}}><Undo2/>Undo</button>
 <button className="soft" disabled={ring} title="Save this design in the personal slot" onClick={saveSlot}><Save/>Save</button>
 <select value="" aria-label="Load a design"  onChange={e=>preset(e.target.value)}><option value="">Load design</option>{slot&&<option value="saved">My saved design</option>}{presets.map(([k,v])=><option key={k} value={k}>{v}</option>)}</select></div></div>
 {help&&<div className="guide"><b>Build a network</b><p>Drag equipment onto the grid or tap a device in the tray. Move equipment with a pointer or the arrow keys. Select Cable, then two devices. Select a switch to set its ports. Edits apply immediately.</p><b>Try a local link</b><p>Load Empty canvas. Add a PLC, HMI and switch. Cable both hosts to the switch on access VLAN 20. Send Modbus from HMI to PLC. Change one port to VLAN 30 and repeat.</p><b>Try routing</b><p>Attach one firewall or router over a trunk. Each LAN subnet needs a unique VLAN and a matching gateway. A firewall denies new sessions unless an exact permit matches. A router forwards directly connected networks. Trunk settings apply to both ends.</p><small>For multiple routers, cable them directly and enable OSPF on both, or specify static routes in both directions. Use matching prefixes on hosts and gateways. Use Ring simulator to study loops. The builder does not emulate convergence timing or real control commands. Save keeps one personal copy across challenges. Saving again replaces that copy. Load design changes the current canvas. Undo restores the last edit during this visit.</small></div>}
 <div className="labSwitch"><button aria-pressed={!ring} onClick={()=>openRing(false)}>Network builder</button><button aria-pressed={ring===true} onClick={()=>{reset();openRing(true)}}>Ring simulator</button><button aria-pressed={ring==='protocol'} onClick={()=>{reset();openRing('protocol')}}>Protocol player</button></div>
 {ring==='protocol'?<ProtocolPlayer/>:ring?<section className="ringStandalone"><h2>Ethernet ring</h2><p>Compare EPSR, RSTP and an unprotected loop. The four-switch model is separate from your saved design. It shows the data path after convergence. Animation speed is illustrative.</p><Ring/></section>:<div className="workspaceGrid"><div className="worktop">
 <div className="tray">{types.map(t=><button key={t} title={'Add '+t} draggable onDragStart={e=>{e.dataTransfer.setData('text/plain',t);e.dataTransfer.effectAllowed='copy'}} onClick={()=>add(t)}><Icon type={t}/>{t}</button>)}</div>
 <div className="boardtools"><button className={wire?'primary':'soft'} onClick={()=>cableMode(0)}><Cable/>{wire?'Cancel':'Cable'}</button>
 <small role="status" className={msg?'orange':''}>{msg||(wire?anchor?'From '+get(anchor)?.name+' · choose the second device':'Choose the first device':'Drag to place · Select to configure')}</small></div>
 <div className="boardscroll" ref={scroller}><div className="factoryBoard" ref={canvas} onDragOver={e=>e.preventDefault()} onDrop={e=>{e.preventDefault();add(e.dataTransfer.getData('text/plain'),position(e))}}>
 {!nodes.length&&<div className="empty">Add equipment from the tray to begin.</div>}
 <svg className="wiring" viewBox="0 0 900 490">
 {links.map(l=>{let a=here(l.a),b=here(l.b),hit=trace.some((n,i)=>other(l,n.id)===trace[i+1]?.id),on=l.up&&a.up&&b.up
 return <line key={l.a+'-'+l.b} x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke={on?hit?'var(--orange)':'#828995':'#d14340'} strokeWidth={hit?4:2.5} strokeDasharray={on?'':'7 5'}/>})}
 {trace.length>1&&<circle key={stamp} r="7" fill="#ff621d" stroke="white" strokeWidth="2"><animateMotion path={trace.map((p,i)=>(i?'L':'M')+p.x+' '+p.y).join(' ')} dur={Math.max(1,trace.length*.46)+'s'} repeatCount="2" fill="freeze"/></circle>}
 </svg>
 {links.map(l=>{let a=here(l.a),b=here(l.b);return <button className="cableLabel" key={l.a+'-'+l.b} title={'Configure link '+a.name+' to '+b.name} onClick={()=>show(a.type==='Switch'?a.id:b.id)} style={{left:(a.x+b.x)/18+'%',top:(a.y+b.y)/9.8+'%'}}>{!l.up?'Down':l.mode==='Transit'?'Cost '+l.cost:l.mode==='Trunk'?'Trunk':'V'+l.v}</button>})}
 {nodes.map(n=>{let d=here(n.id)
 return <button className={'equipment '+(n.id===anchor||n.id===selected?'chosen ':'')+(!n.up?'off ':'')+(wire?'wire':'')} key={n.id} style={{left:d.x/9+'%',top:d.y/4.9+'%'}} aria-label={'Select '+n.name} onPointerDown={e=>pointer(e,n)} onPointerMove={motion} onPointerUp={finish} onPointerCancel={()=>{drag.current=null;move(null)}} onClick={()=>{if(action.current!==n.id)pick(n)}} onKeyDown={e=>{if(e.key.startsWith('Arrow')){e.preventDefault();edit({...n,...bound(n.x+({ArrowLeft:-12,ArrowRight:12}[e.key]||0),n.y+({ArrowUp:-12,ArrowDown:12}[e.key]||0))})}}}>
 <Icon type={n.type}/><b>{n.name||n.type}</b><small>{!n.up?'Offline':n.ip|| (n.type==='Switch'?links.filter(l=>other(l,n.id)!=null).length+' links':n.type==='Firewall'?'Default deny':'Gateway')}</small></button>})}
 </div></div>
 <div className="testbench"><div className="flowinputs">{hosts.length>1?<><Pick label="Source" value={from} set={i=>{choose({...flow,from:i,to:i===to?from:to});report(null)}} items={hosts}/><Pick label="Destination" value={to} set={i=>{choose({...flow,from,to:i});report(null)}} items={hosts.filter(([i])=>i!==from)}/><Pick label="Traffic" value={flow.s} set={s=>{choose({from,to,s});report(null)}} items={protocols}/><button className="primary" onClick={()=>test({from,to,s:flow.s})}><Play/>Test flow</button></>:<small>Add at least two endpoints to test traffic.</small>}</div>
 {result&&<div className={'verdict '+(result.ok?'good':'bad')} role="status" key={stamp}><b>{result.ok?'Delivered':'Blocked'}</b> {result.msg}
 {result.steps.map((s,i)=><small key={i}>{s}</small>)}{result.ok&&<InspectorTrace packets={result.packets} s={flow.s}/>} {result.focus&&<button onClick={()=>show(result.focus)}>Inspect {get(result.focus)?.name}</button>}</div>}</div>
 </div>
 <section className="inspector" ref={ins}>{device?<Inspector key={device.id} {...{device,graph,edit,change,hosts,remove}} close={()=>select(null)} connect={()=>cableMode(device.id)}/>:<><div className="insTitle"><Activity/>{template?'Repair challenge':'Test scenarios'}</div>
 {template?<><p>Restore the SCADA connection to the PLC over OPC UA. Keep direct MES access to the PLC blocked.</p><button className="primary" disabled={!get(6)||!get(1)} onClick={()=>test({from:6,to:1,s:1})}>Check SCADA</button>
 {get(6)&&get(1)&&get(8)&&testFlow(graph,6,1,1).ok&&testFlow(graph,8,7,3).ok&&testFlow(graph,8,1,1).msg.startsWith('Default deny')&&<div className="feedback good"><Check/>Repair verified</div>}<small>Verify that MES can still reach the relay over HTTPS.</small></>:<p>Run a flow to see its path. Select any device to edit its settings.</p>}
 {[[6,1,1,'SCADA reads PLC'],[2,1,2,'Local HMI reads PLC'],[6,7,3,'SCADA publishes totals'],[8,7,3,'MES collects totals'],[8,1,1,'MES attempts PLC access']].filter(([a,b])=>host(get(a))&&host(get(b))&&['PLC','HMI','Switch','Firewall','Switch','SCADA','Relay','MES'].every((t,i)=>get(i+1)?.type===t)).map(([a,b,s,label])=><button key={label} className="scenario" onClick={()=>test({from:a,to:b,s})}><span>{label}<small>{services[s]} · {a===8&&b===1?'Expect deny':'Expect pass'}</small></span><Play/></button>)}
 <h3>Try OSPF failover</h3><small>Load OSPF failover. Test the flow and inspect the packet. On R1 disable the link to R2. Retest and compare the path through R3. Select a switch to open its console.</small><h3>Lab boundaries</h3><small>IPv4 /1–/30 LANs, shared trunk settings and single-area OSPF after convergence. All traffic is simulated. Open Guide for a walkthrough.</small></>}</section>
 </div>}</div>
}
