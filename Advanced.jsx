import React,{useState} from 'react'
import {Play,RotateCcw,Radio,Check,Video,ArrowRightLeft} from 'lucide-react'
import {Device} from './Art'
import {ringState,spans} from './ring.mjs'
const coords=[[22,21],[78,21],[78,77],[22,77]]
const letter=i=>'ABCD'[i]
const modes=['Unprotected','RSTP','EPSR']
export function Ring({type='free',pass=()=>{}}){
 const initial=type==='loop'?modes[0]:'EPSR'
 const [mode,setMode]=useState(initial),[cut,breakLink]=useState(-1),[run,setRun]=useState(0),[stage,advance]=useState(0)
 const {blocked,loop,paths}=ringState(mode,cut)
 const epsr=mode==='EPSR'
 const status=loop?'Loop active':cut>=0?'Link down':epsr?'Complete':'Stable tree'
 const note=loop?'Both copies return to A and keep circulating. The animation stops after two laps.':
 cut>=0?(epsr?'Failed state. A allows protected data on its secondary port. The broken link keeps the ring open.':'The failed link leaves one physical path between each pair of switches.'):
 epsr?'A blocks data on its secondary port toward D. Control VLAN 4000 still carries health checks around the ring.':'A is root. With equal link costs, B wins the tie over D. C’s port toward D discards data.'
 const goals=type==='loop'?['Trace an unprotected broadcast','Select RSTP and trace again']:['Break B–C and trace the failover','Restore B–C and trace recovery']
 function clear(){setRun(0);advance(0);setMode(initial);breakLink(-1)}
 function trace(){
  setRun(r=>r+1)
  let valid=type==='epsr'?epsr&&cut===(stage===0?1:-1):cut===-1&&mode===modes[stage]
  if(valid&&stage<2){advance(stage+1);if(stage===1)pass()}
 }
 return <div className="ringLab">
 <div className="ringControls">{modes.map(m=><button key={m} aria-pressed={mode===m} onClick={()=>{setMode(m);setRun(0)}}>{m}</button>)}<button title="Reset ring" onClick={clear}><RotateCcw/></button></div>
 <div className="ringBoard">
 <svg className="ringLines" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
 {coords.map(([x,y],i)=>{const [a,b]=coords[(i+1)%4];return <line key={i} x1={x} y1={y} x2={a} y2={b} stroke={cut===i?'#dc5045':blocked===i?'#9499a2':loop?'#dd7338':'#299969'} strokeWidth=".92" strokeDasharray={cut===i||blocked===i?'2 2':undefined}/>})}
 {epsr&&cut<0&&<path className="health" d="M25 24H75V74H25Z" fill="none" stroke="#638adc" strokeDasharray="1.5 1.5" strokeWidth=".55"/>}
 {run>0&&paths.map((p,i)=><circle key={run+'-'+i} r="1.5" fill="#ff691b" stroke="white" strokeWidth=".35"><animateMotion path={p.map((n,j)=>(j?'L':'M')+coords[n].join(' ')).join(' ')} dur={(p.length-1)*.85+'s'} repeatCount={loop?2:1} fill="freeze"/></circle>)}
 </svg>
 {coords.map(([x,y],i)=><div key={i} className="ringNode" style={{left:x+'%',top:y+'%'}}><Device i={1}/><strong>{letter(i)}{epsr?i?' · Transit':' · Master':i===0&&mode==='RSTP'?' · Root':''}</strong></div>)}
 {spans.map((name,i)=><button key={i} className={'spanButton '+(cut===i?'red':blocked===i?'':'green')} style={{left:[50,78,50,22][i]+'%',top:[21,49,77,49][i]+'%'}} aria-label={(cut===i?'Restore ':'Break ')+name} onClick={()=>{breakLink(cut===i?-1:i);setRun(0)}}>{name}<small>{cut===i?'Restore':blocked===i?'Blocked':'Break'}</small></button>)}
 <div className="ringCenter"><b className={loop||cut>=0?'red':'green'}>{status}</b><small>Data VLAN 20</small></div>
 </div>
 <div className="ringInfo">
 <small>Choose a link to break or restore it. One fault at a time.</small>
 <p>{note}</p>
 <button className="primary" onClick={trace}><Play/>Trace broadcast</button>
 {run>0&&<div className="routes" key={run} role="status">{paths.map(p=><b key={p[1]}>{p.map(letter).join(' → ')}{loop?' → …':''}</b>)}<small>{loop?'Duplicate frames return to A.':'Each other switch receives one copy from A.'}</small></div>}
 {type!=='free'&&<div className="objectives">{goals.map((s,i)=><div className={stage>i?'green':''} key={s}>{stage>i?<Check/>:i+1} {s}</div>)}</div>}
 </div></div>
}
const rounds=[
 ['AA','BB',1,'Ports 2 and 3','BB is unknown. Flood within VLAN 20, excluding the ingress port.'],
 ['BB','AA',2,'Port 1','The first frame taught the bridge that AA is behind port 1.'],
 ['CC','AA',1,'No ports','AA is already on the segment where this frame arrived. Filter it.']
]
export function Bridge({pass}){
 const [index,next]=useState(0),[error,wrong]=useState(false)
 const frame=rounds[index]
 function answer(option){
  if(option!==frame[3])return wrong(true)
  wrong(false);next(index+1);if(index===2)pass()
 }
 return <div className="advanced">
 <h3>Forwarding database</h3>
 <div className="bridgePorts">{[1,2,3,4].map(port=><div key={port} className={frame?.[2]===port?'selected':''}><small>Port {port}</small><b>{rounds.slice(0,index).filter(r=>r[2]===port).map(r=>r[0]).join(', ')||'—'}</b><small>VLAN {port===4?30:20}</small></div>)}</div>
 {index>0&&<div className="feedback good">{rounds[index-1][4]}</div>}
 {frame&&<><p>Frame {index+1} of 3 · {frame[0]} to {frame[1]} arrives on port {frame[2]}. Which ports transmit a copy?</p>
 {['Port 1','Ports 2 and 3','Ports 2, 3 and 4','No ports'].map(o=><button className="option" key={o} onClick={()=>answer(o)}>{o}</button>)}</>}
 {error&&<div className="feedback bad" role="status">{frame[4]} Try again.</div>}
 <button className="soft" onClick={()=>{next(0);wrong(false)}}><RotateCcw/>Clear table</button></div>
}
const instructions=['Request the session description.','Negotiate transport for the video track.','Start the selected video track.','Release this session before changing transport or finishing.']
export function Stream({pass}){
 const [stage,set]=useState(0),[udp,transport]=useState(true),[log,write]=useState([]),[failed,observe]=useState(false),[error,warn]=useState(false)
 const playing=stage===3,live=playing&&!udp
 function send(command){
  const expected=['DESCRIBE','SETUP','PLAY','TEARDOWN'][stage]
  if(command!==expected)return warn(true)
  warn(false)
  let response=['200 OK · SDP describes one H.264 video track',udp?'200 OK · UDP client ports 5000 and 5001':'200 OK · TCP interleaved channels 0 and 1',udp?'200 OK · RTP blocked on UDP 5000':'200 OK · RTP and RTCP share TCP 554','200 OK · Session released'][stage]
  write([...log.slice(-7),command+'    '+response])
  if(playing){
   if(udp)observe(true)
   else if(failed)pass()
  }
  set((stage+1)%4)
 }
 return <div className="advanced">
 <div className="videoPanel"><div><Video/>Camera 01</div><ArrowRightLeft/><div className={live?'green':''}><Radio/>{live?'Receiving video':playing?'No media':'Viewer idle'}</div></div>
 <label>Media transport<select disabled={stage>1} value={udp?'udp':'tcp'} onChange={e=>transport(e.target.value==='udp')}><option value="udp">RTP / RTCP over UDP</option><option value="tcp">Interleaved over TCP</option></select></label>
 <p>{instructions[stage]} {stage<2&&(failed?'Try TCP interleaving.':'First reproduce the UDP fault.')}</p>
 <div className="commands">{['PLAY','TEARDOWN','DESCRIBE','SETUP'].map(c=><button key={c} className="soft" onClick={()=>send(c)}>{c}</button>)}</div>
 {error&&<div className="feedback bad">Out of sequence. {instructions[stage]}</div>}
 {log.length>0&&<pre className="console" role="log">{log.join('\n')}</pre>}
 {playing&&udp&&<div className="feedback bad">PLAY succeeded. The firewall only permits TCP 554. Close this session, then set up a new one with interleaved media.</div>}
 </div>
}
