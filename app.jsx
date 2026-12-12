import React,{useState,useEffect,useRef} from 'react'
import {createRoot} from 'react-dom/client'
import {Network,Layers,Globe,Server,ShieldCheck,Cpu,Factory,Trophy,Workflow,Video,BookOpen,FlaskConical,Library,Search,Moon,Sun,ChevronDown,Clock3,Bookmark,Play,Pause,RotateCcw,Maximize,Minimize,Check,X,Menu,ArrowLeft,Terminal,BrainCircuit,GraduationCap,BookMarked,Activity,PanelLeft,ChevronRight,LockKeyhole,BookText} from 'lucide-react'
import {Lesson} from './Lesson'
import readings from './readings.json'
import FactoryLab from './Factory'
import {Device} from './Art'
import {Lab,Quiz,Feedback} from './Labs'
import {layers} from './course'
import {data,groups,entry,order,moduleOf,levels,levelIds,routes,slugFor} from './catalog'
import {Directory,CaseLesson,Review} from './Program'
const pad=n=>String(n).padStart(2,'0')
const modules=groups.map(g=>g.title)
const routeId=()=>Object.hasOwn(routes,location.hash.slice(1))?routes[location.hash.slice(1)]:undefined
const devices=[
['Workstation','192.168.1.10','Creates the IP packet for 10.0.0.5. The remote subnet requires a gateway, so the frame goes to the router’s local MAC.'],
['Switch','Layer 2','Looks up the gateway MAC in its VLAN table and forwards the frame on the router-facing port.'],
['Router','192.168.1.1','Removes the frame, chooses the connected 10.0.0.0/24 route and builds a new frame for the server. Its far interface is 10.0.0.1.'],
['Server','10.0.0.5','Receives the frame and delivers the packet to its local protocol stack. A remote reply uses 10.0.0.1.']]
function Topology({pass,complete}){
let [t,time]=useState(0),[run,start]=useState(false),[speed,rate]=useState(1),[full,expand]=useState(false),[device,inspect]=useState(-1),[seen,visit]=useState([]),[sent,send]=useState(false)
useEffect(()=>{if(run){let timer=setInterval(()=>time(old=>Math.min(3,old+speed*.016)),24);return ()=>clearInterval(timer)}},[run,speed])
useEffect(()=>{if(t>=3){start(false);send(true)}},[t])
useEffect(()=>{if(seen.length===4&&sent&&!complete)pass()},[seen,sent])
useEffect(()=>{let esc=e=>{if(e.key==='Escape')expand(false)};window.addEventListener('keydown',esc);return ()=>window.removeEventListener('keydown',esc)},[])
return <div className={'sim '+(full?'full':'')}>
<div className="board"><div className="live"><i/>Live simulation</div>
<button className="expand" title={full?'Exit fullscreen':'Expand simulation'} onClick={()=>expand(!full)}>{full?<Minimize/>:<Maximize/>}</button>
<div className="map"><div className="line"/><div className="travel" style={{width:t*25+'%'}}/>{t>0&&t<3&&<div className="packet" style={{left:12.5+25*t+'%'}}/>}
{devices.map(([name,ip],i)=><button key={name} className={'node '+(device===i||((run||t>0)&&Math.round(t)===i)?'focus':'')} onClick={()=>{inspect(device===i?-1:i);if(!seen.includes(i))visit([...seen,i])}}><Device i={i}/><strong>{name}</strong><small>{ip}</small></button>)}</div></div>
<div className="controls"><button className="primary" onClick={()=>{if(t===3)time(0);start(!run)}}>{run?<Pause/>:<Play fill="currentColor"/>}{run?'Pause':t===0||t===3?'Send packet':'Resume'}</button>
<span className="status">{t===3?'Delivered to server':t>0||run?['Sending frame','Switch forwarding','Router forwarding'][Math.floor(t)]:'Ready to send'}</span>
<button className="speed" title="Change playback speed" onClick={()=>rate(speed===1?2:speed===2?.5:1)}>{speed}x<ChevronDown size={14}/></button>
<button title="Reset simulation" onClick={()=>{start(false);time(0);inspect(-1)}}><RotateCcw size={18}/></button></div>
{device>=0&&<div className="detail"><button title="Close device details" onClick={()=>inspect(-1)}><X size={18}/></button><b>{devices[device][0]} · {seen.length}/4 inspected</b><p>{devices[device][2]}</p></div>}
</div>}
function Stack(){let [selected,select]=useState(2)
return <div className="stack">{layers.map((l,i)=><button className={i===selected?'selected':''} key={l} onClick={()=>select(i)}>L{i+1}　{l.split(' • ')[0]}{selected===i&&<span>{l.split(' • ')[1]}</span>}</button>).reverse()}</div>}
const terms=[
['ARP','Resolve a local IPv4 neighbor to a MAC address.',7],['DHCP','UDP 67/68 • Automatic network configuration.',8],['DNS','UDP/TCP 53 • Name resolution.',8],['Ethernet','Local frame delivery using MAC addresses.',1],['HMI','Human-machine interface for operator interaction.',18],['HTTPS','TCP 443 • HTTP over TLS. HTTP/3 uses UDP.',5],['MES','Manufacturing execution system for production and traceability.',19],['Modbus TCP','TCP 502 • Industrial object and register access.',15],['MQTT','TCP 1883 or 8883 with TLS • Publish/subscribe messaging.',17],['OPC UA','Commonly TCP 4840 • Industrial data and services.',16],['OSI','Seven-layer model of network communication.',3],['PLC','Programmable logic controller for machine control.',18],['SCADA','Supervisory control and data acquisition.',18],['VLAN','Virtual LAN • Layer 2 broadcast domain.',9],
['Bridge','Layer 2 forwarding, filtering and MAC learning.',24],
['Broadcast storm','Looping frames can saturate a broadcast domain.',25],
['EPSR','Ethernet Protection Switched Ring • Master and transit switches.',26],
['IGMP','IPv4 multicast group membership and snooping.',28],
['QoS','Quality of service • Traffic scheduling under congestion.',29],
['RSTP','Rapid Spanning Tree Protocol • Loop-free Ethernet paths.',25],
['RTP & RTCP','Media delivery and quality reports over negotiated transports.',27],
['RTSP','Real Time Streaming Protocol • Typically TCP 554.',27]
].concat(order.filter(i=>entry(i)).map(i=>[data[i][0],entry(i).intro,i])).sort((a,b)=>a[0].localeCompare(b[0]))
function App(){
let [saved,save]=useState(()=>{try{return JSON.parse(localStorage.netforge)||{}}catch{return {}}}),id=routeId()??(saved.lesson||0),m=moduleOf(id),q=data[id],done=saved.done||[],labs=saved.labs||[],marks=saved.marks||[],percent=Math.round(done.length/data.length*100)
useEffect(()=>{
 function onRoute(){
  const route=routeId()
  if(route!==undefined)go(route)
  else if(location.hash==='#simulator')nav('Simulator')
 }
 onRoute()
 window.addEventListener('hashchange',onRoute)
 return ()=>window.removeEventListener('hashchange',onRoute)
},[])
const [level,setLevel]=useState(groups[m].level)
let [open,toggle]=useState(m),[tab,setTab]=useState(0),[page,show]=useState(location.hash==='#simulator'?'Simulator':'Course'),[search,find]=useState(false),[query,type]=useState(''),[drawer,menu]=useState(false),[profile,account]=useState(false)
function update(obj){save(prev=>({...prev,...obj}))}
useEffect(()=>{try{localStorage.netforge=JSON.stringify(saved)}catch{}document.documentElement.classList.toggle('dark',!!saved.dark)},[saved])
useEffect(()=>{let key=e=>{if(e.key==='Escape'){menu(false);find(false);account(false)}if((e.key==='/'&&!['INPUT','SELECT'].includes(e.target.tagName))||((e.ctrlKey||e.metaKey)&&e.key==='k')){e.preventDefault();type('');find(true)}};document.addEventListener('keydown',key);return ()=>document.removeEventListener('keydown',key)},[])
function go(i,t=0){let slug=slugFor(i);setLevel(groups[moduleOf(i)].level);history.replaceState(null,'',location.pathname+location.search+(slug?'#'+slug:''));update({lesson:i});show('Course');toggle(moduleOf(i));setTab(t);find(false);menu(false);account(false);window.scrollTo(0,0)}
function nav(p){history.replaceState(null,'',location.pathname+location.search+(p==='Simulator'?'#simulator':''));show(p);type('');find(false);account(false);menu(false);window.scrollTo(0,0)}
const tabs=useRef(null)
function beginLab(){
 setTab(1)
 requestAnimationFrame(()=>{if(id===0)window.scrollTo(0,0);else tabs.current?.scrollIntoView?.({block:'start'})})
}
function pass(){if(!labs.includes(id))update({labs:[...labs,id]})}
let [solved,solve]=useState(()=>saved.solved||[])
function quizPass(){if(!solved.includes(id)){solve([...solved,id]);update({solved:[...solved,id]})}}
useEffect(()=>{if(labs.includes(id)&&solved.includes(id)&&!done.includes(id))update({done:[...done,id]})},[labs,solved,id])
const progress=<><div className="progress"><b>Course progress</b><b>{percent}%</b></div><div className="meter"><div style={{width:percent+'%'}}/></div><small>{done.length} of {data.length} lessons completed</small></>
function results(which){let a=which==='Reference'?terms:order.map(i=>[data[i][0],which==='Labs'?data[i][5]:modules[moduleOf(i)],i])
let matches=a.filter(([name,desc,i])=>(which!=='Bookmarks'||marks.includes(i))&&(name+' '+desc+' '+(which==='Reference'?'':modules[moduleOf(i)]+' '+data[i].slice(1,5).join(' ')+' '+(readings[i]?.title||'')+' '+(readings[i]?.example||'')+' '+(entry(i)?.meaning||''))).toLowerCase().includes(query.trim().toLowerCase()))
return matches.length?matches.map(([name,desc,i])=><button className="entry" key={name} onClick={()=>go(i,which==='Labs'?1:0)}>{which==='Labs'?<FlaskConical/>:<BookOpen/>}<span><b>{name}</b><small>{desc}</small></span>{(which==='Labs'?labs:done).includes(i)?<Check className="green"/>:<ChevronRight/>}</button>):<p>{which==='Bookmarks'&&!marks.length?'Bookmark a lesson to save it here.':'No matches. Try another term.'}</p>}
const navs=[['Course',BookOpen],['Labs',FlaskConical],['Simulator',Network],['Reference',Library]]
return <>
<header><div className="head"><button className="hamb" title="Course menu" onClick={()=>menu(true)}><Menu/></button><button className="brand" onClick={()=>go(0)}><svg width="36" height="36" viewBox="0 0 36 36" fill="currentColor"><path d="M18 1 35 10 18 19 1 10Z M1 14l17 9 17-9v6l-17 9-17-9Z M1 23l17 9 17-9v5l-17 8-17-8Z"/></svg>Netforge</button>
<nav>{navs.map(([p,I])=><button key={p} className={page===p?'active':''} onClick={()=>nav(p)}><I/>{p}</button>)}</nav>
<div className="right"><button title="Search lessons" className="search" onClick={()=>{type('');find(true);account(false)}}><Search/><span>Search</span><kbd>/</kbd></button><button title="Toggle theme" onClick={()=>update({dark:!saved.dark})}>{saved.dark?<Sun/>:<Moon/>}</button><button className="avatar" title="Learner profile" onClick={()=>account(!profile)}><svg viewBox="0 0 16 16"><path fill="#24211d" d="M4 3h8v2h2v3h1v6h-3v-2H4v2H1V8h1V5h2Z"/><path fill="#ffe3bc" d="M4 7h8v4H4Z"/><path d="M5 8h2v2H5zm4 0h2v2H9z"/></svg></button></div>
{profile&&<div className="pop">{progress}<button onClick={()=>nav('Bookmarks')}><Bookmark/>Bookmarks ({marks.length})</button><small>Progress saved in this browser</small></div>}</div></header>
<div className={'shell '+(page==='Simulator'?'simPage':'')}>
{drawer&&<div className="shade" onClick={()=>menu(false)}/>}
<aside className={drawer?'drawer':''}><div className="side"><div className="mobileNav">{navs.map(([p,I])=><button key={p} onClick={()=>nav(p)}><I/>{p}</button>)}</div>
<div className="pro">{progress}</div><Directory {...{id,done,go,page,level,setLevel,open,toggle}} scores={saved.scores} review={()=>nav('Review')}/>
<button className="marked" onClick={()=>nav('Bookmarks')}><BookMarked/>Bookmarks{marks.length>0&&' ('+marks.length+')'}</button>
</div></aside>
<main key={page+id}>{page==='Review'?<Review key={level} level={level} go={go} saveScore={score=>update({scores:{...saved.scores,[level]:Math.max(saved.scores?.[level]??0,score)}})}/>:page==='Simulator'?<FactoryLab/>:page==='Course'?<>
<div className="meta"><b>L{groups[m].level+1} · Module {pad(groups[m].position+1)}</b><span>/</span>Lesson {pad(groups[m].ids.indexOf(id)+1)}<div/><Clock3/>{[8,10,8,15,10,12,15,10,10,18,15,10,12,15,10,12,12,12,10,15,10,20,20,15,12,15,18,15,12,10][id]??8} min<button className={marks.includes(id)?'orange':''} title={marks.includes(id)?'Remove bookmark':'Bookmark lesson'} onClick={()=>update({marks:marks.includes(id)?marks.filter(i=>i!==id):[...marks,id]})}><Bookmark fill={marks.includes(id)?'currentColor':'none'}/></button></div>
<h1>{q[0]}</h1><p className="lead">{q[1]}</p>
{id===0&&<Topology pass={pass} complete={labs.includes(0)}/>}
{id===3&&<Stack/>}
<div className="tabs" ref={tabs}>{[['Lesson',BookOpen],['Hands-on Lab',Terminal],['Quiz',BrainCircuit]].map(([name,I],j)=><button className={tab===j?'active':''} key={name} onClick={()=>setTab(j)}><I/>{name}{(j===1&&labs.includes(id)||j===2&&solved.includes(id))&&<Check className="green"/>}</button>)}</div>
<article key={tab}>{tab===0?(entry(id)?<CaseLesson id={id} go={go} start={beginLab}/>:<Lesson id={id} start={beginLab}/>):tab===1?<Lab id={id} pass={pass}/>:<Quiz id={id} pass={quizPass}/>}
{tab===1&&labs.includes(id)&&<><Feedback ok>Lab completed</Feedback><button className="primary" onClick={()=>setTab(2)}>Take quiz</button></>}
{tab===2&&solved.includes(id)&&!labs.includes(id)&&<div><button className="soft" onClick={()=>setTab(1)}>Complete lab to finish lesson</button></div>}
{done.includes(id)&&<div className="finish"><Feedback ok>{done.length===data.length?'Course completed! Continue with supervised hardware practice.':'Lesson completed'}</Feedback><button className="primary" onClick={()=>id!==order.at(-1)?go(order[order.indexOf(id)+1]):done.length<data.length?go(order.find(i=>!done.includes(i))):nav('Labs')}>{id!==order.at(-1)?'Next lesson':done.length<data.length?'Continue course':'Review labs'}</button></div>}
</article></>:<><h1>{page}</h1><p>{page==='Labs'?'Practice any of the '+data.length+' guided tasks. Choose a level below for a 10-question review.':page==='Reference'?'Select a term to open its lesson. Port numbers are common defaults.':'Your saved lessons.'}</p>{page==='Labs'&&<div className="reviews">{levels.map((l,i)=><button className="soft" key={i} onClick={()=>{setLevel(i);nav('Review')}}>Level {i+1} review</button>)}</div>}<input className="filter"  placeholder={'Search '+page.toLowerCase()} value={query} onChange={e=>type(e.target.value)}/>{results(page)}</>}</main>
</div>
{search&&<div className="overlay" onClick={()=>find(false)}><section role="dialog" aria-label="Search lessons" onClick={e=>e.stopPropagation()}><div className="searchrow"><Search/><input autoFocus placeholder="Search lessons or modules" value={query} onChange={e=>type(e.target.value)}/><button title="Close search" onClick={()=>find(false)}><X/></button></div>{results('Course')}</section></div>}
</>}
createRoot(document.querySelector('#root')).render(<App/>)
