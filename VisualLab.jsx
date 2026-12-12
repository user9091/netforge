import React,{useState} from 'react'
import {Play,Pause,RotateCcw,ArrowRight,Activity,Layers,Terminal,Waypoints,Radio,ChartColumn} from 'lucide-react'
import {Hardware} from './Art'
import {scenes} from './visuals'
import {layers} from './course'

const layout={
 flow:[[14,49],[50,49],[86,49]],
 radio:[[14,49],[50,49],[86,49]],
 fork:[[12,49],[44,49],[84,23],[84,74]],
 ring:[[16,23],[84,23],[84,74],[16,74]]
}
// Each edge joins two device indices. The letter selects direction or link state.
// Stagger the active segments so the new frame leaves the next device after arrival.
function phase(kind,mode,index){
 if(mode==='reverse')return 1-index
 if(kind==='fork')return mode.startsWith('return')?Number(index===0):Number(index!==0)
 if(kind==='ring'){
  if(mode==='loop'||mode==='epsr')return index
  if(mode==='tree')return [0,1,0,0][index]
  return index%2
 }
 return mode==='tail'?0:index
}
const paths={
 flow:{go:'01f 12f',duplex:'01d 12d',reverse:'01r 12r',local:'01f 12i',tail:'01i 12f',stop:'01f 12x',dead:'01x 12i'},
 radio:{left:'01d 12i',right:'01i 12d',off:'01x 12i',overlap:'01d 12i',split:'01d 12i'},
 fork:{top:'01f 12f 13i',bottom:'01f 12i 13f',both:'01f 12f 13f',none:'01i 12x 13x',returnBoth:'01r 12r 13r',returnBottom:'01r 12i 13r'},
 ring:{
  tree:'01f 12f 03f 32b',cut:'01f 12x 03f 32f',loop:'01f 12f 23f 30f',
  epsr:'01f 12f 23f 03b',fail:'01f 12x 03f 32f',dual:'01f 12f 03f 32f',
  lower:'01f 12x 03f 32f',alternate:'01i 12i 03f 32f',upper:'01f 12f 03i 32i',detour:'01i 12x 03f 32f'
 }
}
function wirePath(from,to,reverse,branch){
 const [[x,y],[u,v]]=reverse?[to,from]:[from,to]
 const start='M'+x*8+' '+y*2.4
 if(!branch)return start+' L'+u*8+' '+v*2.4
 // Route both branches through the same vertical trunk with rounded corners.
 const near=reverse?514:462,far=reverse?462:514
 return start+' H'+near+' Q488 '+y*2.4+' 488 '+(y*2.4+(v-y))
  +' V'+(v*2.4-(v-y))+' Q488 '+v*2.4+' '+far+' '+v*2.4+' H'+u*8
}
function NetworkScene({scene,step}){
 const {kind,nodes,states}=scene,mode=states[step],points=layout[kind]
 const edges=paths[kind][mode].split(' ')
 return <div className={'vNet '+kind} role="img" aria-label={nodes.map(n=>n.name).join(', ')+'. '+scene.notes[step]}>
 {kind==='radio'&&[0,2].map(i=><div key={i} className={'vWaves '+(mode==='overlap'||(mode==='split'&&i===2)?'otherBand':'')} style={{left:points[i][0]+'%'}}>{[0,1,2].map(j=><i key={j} style={{animationDelay:-j*1.1+'s'}}/>)}</div>)}
 <svg className="vLinks" viewBox="0 0 800 240" preserveAspectRatio="none" aria-hidden="true">
 {edges.map(([a,b,state],i)=>{
  const path=wirePath(points[a],points[b],state==='r',kind==='fork'&&a==='1')
  return <g key={mode+i} className={'edge-'+state} style={{'--hop':phase(kind,mode,i)}}>
  <path d={path} className="vBase"/>
  {'frd'.includes(state)&&<><path d={path} className="vSpark" pathLength="100"/>{state==='d'&&<path d={path} className="vSpark back" pathLength="100"/>}</>}
  </g>
 })}
 </svg>
 {edges.map(([a,b,state],i)=>{
  const [x,y]=points[a],[u,v]=points[b],vertical=x===u
  const mark={x:'×',b:'II',f:vertical?v>y?'↓':'↑':u>x?'→':'←',r:'←',d:'↔'}[state]
  return mark&&<span aria-hidden="true" key={i} className={'vMark edge-'+state} style={{left:(kind==='fork'&&a==='1'?69:(x+u)/2)+'%',top:(kind==='fork'&&a==='1'?v:vertical?52:y)+'%'}}>{mark}</span>
 })}
 {nodes.map(({icon,name},i)=><div className="vDevice" key={i} style={{left:points[i][0]+'%',top:points[i][1]+'%'}}><Hardware type={icon}/><strong>{name}</strong></div>)}
 {kind==='ring'&&<span className="vCenter">{mode==='loop'?'Loop':mode==='dual'?'A + B':edges.some(e=>e.endsWith('x'))?'Link down':edges.some(e=>e.endsWith('b'))?'Standby':'Selected path'}</span>}
 </div>
}
function Readout({scene:s,step}){
 if(s.kind==='terminal')return <div className="vTerminal">
 <div className="vMachine"><Hardware type={s.icon}/><strong>{s.device}</strong></div>
 <div className="vScreen"><div><i/><i/><i/><Terminal/></div><pre>{s.lines}</pre>
 <pre key={step} className="vOutput">{step?s.more:''}<span>▍</span></pre></div></div>
 const scale=Math.max(s.limit,...(s.rows?.flatMap(row=>row.slice(1))??s.samples.flat()))*1.12
 if(s.kind==='gauge')return <div className="vMeters">
 {s.rows.map(([label,...values],i)=><div className="vMeter" key={label}><div>{label}<strong>{values[step]} {s.unit}</strong></div><div className="vTrack">
 <div className={'vBar '+(values[step]>s.limit?'over':'')} style={{width:values[step]*100/scale+'%',animationDelay:i*.09+'s'}}/>
 <i style={{left:s.limit*100/scale+'%'}}/></div></div>)}
 </div>
 return <div className="vSamples">
 {s.samples[step].map((n,i)=><div key={i}><div className={'vBar '+(n>s.limit?'over':'')} style={{height:Math.max(2,n*100/scale)+'%',animationDelay:i*.055+'s'}}><b>{n}</b></div><span>{i+1}</span></div>)}
 <i style={{bottom:s.limit*100/scale+'%'}}/></div>
}
function Field({s,step}){
 if(s.kind==='bits'){
  const value=step,mask=s.mode===5,result=mask?255-value:s.mode===4?value&240:value
  return {label:['Octet','Decimal','Binary','Hexadecimal','AND · 240','Wildcard'][s.mode],action:'Toggle a bit',
   note:['One byte has eight bits. Each tile is a bit. Its weight counts only when switched on.',
   value===170?'Correct! 128 + 32 + 8 + 2 = 170.':'Add the lit weights to get '+value+'. Can you make 170 by toggling individual bits?',
   value===200?'Correct! 11001000 is 128 + 64 + 8 = 200.':'Try to make 200. Switch on the weights 128, 64 and 8, leaving all other bits off.',
   'Each four-bit group is one hexadecimal digit. The left group counts sixteens.',
   'Mask 11110000 keeps only the upper four bits. '+value+' AND 240 = '+result+'. Toggle a low bit and watch the result stay fixed.',
   'Wildcard bits set to 1 are ignored. Invert this octet for the mask, 255 − '+value+' = '+result+'.'][s.mode]}
 }
 if(s.kind==='prefix'){
 const size=2**(32-step),count=256/size
 return {label:'192.168.16.0 / '+step,action:'Change prefix',note:[
  'Each block has '+size+' addresses. Reserve the first for the network and the last for broadcast, leaving '+(size-2)+' usable hosts.',
  'Try to fit 31 hosts in the smallest block. The current /'+step+' offers '+(size-2)+' usable addresses. '+(step===26?'This is the smallest that fits.':step>26?'Use a larger block.':'Try a longer prefix.'),
  'Allocate the first block to 100 hosts. '+(step===25?'A /25 fits. Split the other half into a /26 and two /27s to serve 50 and 20 more hosts.':step>25?'Too small.':'This would consume all the space.'),
  'Test whether .64 and .96 share a block. With /'+step+' they '+(step<=26?'are together. A .96/27 overlaps this allocation.':'fall in separate blocks.'),
  count+' equal /'+step+' block'+(count===1?'':'s')+' cover this /24. Each added prefix bit doubles the number of blocks and halves their size.'
 ][s.mode||0]}
 }
 if(s.kind==='osi')return {label:'Layer '+(step+1)+' · '+layers[step].split(' • ')[0],action:'Follow data',note:[
 'The interface encodes the frame as physical signals. Start again to trace a new message.',
 'Ethernet wraps the packet in a frame addressed to the next local MAC.',
 'IP adds the source and destination addresses. Routers select the next hop.',
 'TCP adds port numbers and sequence information for reliable transport.',
 'This layer describes how applications coordinate a conversation.',
 'The sender represents data in a form the receiver can interpret, such as UTF-8.',
 'An application creates an HTTP request. Follow the message down the seven OSI layers.'
 ][step]}
 return {label:['Application','Transport','Internet','Link'][step],action:'Add header',note:[
 'The application supplies the message. Follow it down the TCP/IP stack.',
 'TCP adds a header with the port numbers and sequencing information.',
 'IP wraps the segment in a packet with source and destination IP addresses.',
 'Ethernet supplies local MAC addresses and a frame check sequence. The frame is ready for transmission.'
 ][step]}
}
function Model({s,step,set}){
 if(s.kind==='bits')return <div className="vBits"><div>{[128,64,32,16,8,4,2,1].map((w,i)=><button key={w} aria-pressed={!!(step&w)} onClick={()=>set(step^w)} aria-label={'Toggle '+w}><span>{w}</span>{step&w?1:0}</button>)}</div>
 <strong>DEC {step}　 HEX {step.toString(16).toUpperCase().padStart(2,'0')}{s.mode===4?'　 AND '+(step&240):s.mode===5?'　 MASK '+(255-step):''}</strong></div>
 if(s.kind==='prefix'){
  const size=2**(32-step)
  return <div className="vPrefix"><div className="vRange"><span>.0</span><b>{256/size} × {size} addresses</b><span>.255</span></div>
  <div className="vBlocks" key={step}>{Array.from({length:256/size},(_,i)=><span key={i} style={{animationDelay:Math.min(i,12)*.03+'s'}}>{size>=32?'.'+(size*i):''}</span>)}</div>
  <label>/{step}<input aria-label="Network prefix" type="range" min={24} max={30} value={step} onChange={e=>set(+e.target.value)}/><b>{size-2} hosts</b></label>
  </div>
 }
 if(s.kind==='osi')return <div className="vOSI"><div className="vTiles">{layers.map((layer,i)=><button key={i} aria-pressed={i===step} onClick={()=>set(i)} style={{'--layer':i}}><span>{i+1}</span>{layer.split(' • ')[0]}</button>).reverse()}</div>
 <div className="vOSIInfo" key={step}><Hardware type={['fiber','sw','rt','srv','hmi','db','pc'][step]}/><b>{['Signals','Frame','Packet','Segment','Session','Encoding','HTTP'][step]}</b><span>{['10110101','MAC → MAC','IPv4 / IPv6','TCP · 443','Dialogue','UTF-8','GET /'][step]}</span></div></div>
 return <div className="vFrame"><div className="vWrap">
 {['Ethernet','IP','TCP','Data','FCS'].map((key,i)=><div key={key} className={step>=[3,2,1,0,3][i]?'visible':''}><b>{key}</b></div>)}</div>
 <strong>{['Message','TCP segment','IP packet','Ethernet frame'][step]}</strong></div>
}
const kinds={osi:Layers,bits:Layers,frame:Layers,prefix:Layers,gauge:ChartColumn,plot:Activity,radio:Radio,terminal:Terminal}
export function VisualLab({id}){
 const s=scenes[id],first=s.start??(s.kind==='osi'?6:s.kind==='prefix'?26:0)
 const [step,set]=useState(first),[paused,pause]=useState(false)
 const Icon=kinds[s.kind]||Waypoints
 const custom=!s.notes
 const {action,label,note}=custom?Field({s,step}):{action:s.action,label:s.labels?.[step]??(s.unit?'Reference · '+s.limit+' '+s.unit:step?'Result':'Initial state'),note:s.notes[step]}
 const end=s.kind==='frame'?step===3:s.kind==='osi'?step===0:step===1
 const direct=['bits','prefix'].includes(s.kind)
 const motion=!['bits','frame','osi'].includes(s.kind)
 const [auto,run]=useState(false)
 const guided=['osi','frame'].includes(s.kind)
 React.useEffect(()=>{
  if(!auto||end)return
  const timer=setTimeout(()=>set(v=>v+(s.kind==='osi'?-1:1)),3400)
  return ()=>clearTimeout(timer)
 },[step,auto,end,s.kind])
 const move=value=>{run(false);set(value)}
 const next=()=>move(end||direct?first:s.kind==='osi'?step-1:step+1)
 return <section className={'visualLab'+(paused?' paused':'')} aria-label="Visual exercise">
 <div className="vStage">
 <div className="vHead"><Icon/><b key={label}>{label}</b><div/>
 {guided&&step!==first&&!end&&<button aria-label="Restart diagram" onClick={()=>move(first)}><RotateCcw/></button>}
 {guided&&<button className="vGuide" aria-label={auto&&!end?'Pause walkthrough':'Play walkthrough'} onClick={()=>{if(end)set(first);run(end||!auto)}}>{auto&&!end?<Pause/>:<Play/>}</button>}
 {motion&&<button className="vPause"  onClick={()=>pause(!paused)} aria-label={paused?'Resume animation':'Pause animation'}>{paused?<Play/>:<Pause/>}</button>}</div>
 {layout[s.kind]?<NetworkScene scene={s} step={step}/>:custom?<Model s={s} step={step} set={move}/>:<Readout scene={s} step={step}/>}
 </div>
 <div className="vFoot"><span key={step} aria-live="polite">{note}</span>
 <button className="vAction" disabled={direct&&step===first} onClick={next}>{direct||end?<><RotateCcw/>Reset</>:<>{action}<ArrowRight/></>}</button></div>
 </section>
}
