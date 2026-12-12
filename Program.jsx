import {ProtocolPlayer} from './Protocols'
import React,{useState,useEffect} from 'react'
import {Check,ChevronDown,Play,Pause,BookOpen,GraduationCap,RotateCcw,Network,Layers,Globe,Server,ShieldCheck,Cpu,Factory,Workflow,Video,Trophy,Radio,Wifi,Terminal} from 'lucide-react'
import {levels,groups,levelIds,entry,data,moduleOf} from './catalog'
const icons=[Network,Layers,Globe,Server,ShieldCheck,Cpu,Factory,Workflow,Video,Radio,Wifi,Terminal]
export function Directory({id,done,go,page,review,level,setLevel,open,toggle,scores}){
 const ids=levelIds(level)
 return <>
 <div className="levelMenu">
 <label>Learning path<select value={level} onChange={e=>{const i=+e.target.value;setLevel(i);toggle(groups.findIndex(g=>g.level===i))}}>
 {levels.map((l,i)=><option key={i} value={i}>{i+1} · {l.name}</option>)}</select></label>
 <small>{levels[level].summary}</small>
 <button className="levelReview" onClick={review}><GraduationCap/>Level {level+1} review <span>{scores?.[level]!==undefined?scores[level]+'/10':''}</span></button></div>
 <h4>Modules · {ids.filter(id=>done.includes(id)).length}/{ids.length} lessons</h4>
 {groups.map(({title,ids,level:l},j)=>{
 if(l!==level)return null
 const Icon=ids.every(i=>done.includes(i))?Check:ids.includes(23)?Trophy:icons[j%icons.length]
 return <div className="module" key={j}><button aria-expanded={open===j} className={open===j?'opened':''} onClick={()=>toggle(open===j?-1:j)}><Icon/>{title}<ChevronDown/></button>
 {open===j&&<div className="subs">{ids.map(i=><button key={i} className={page==='Course'&&id===i?'current':''} onClick={()=>go(i)}>{done.includes(i)?<Check className="green"/>:<i/>}{data[i][0]}</button>)}</div>}</div>
 })}
 </>
}
function Octet(){
 const [num,set]=useState(192)
 return <section className="widget"><b>Bit calculator</b><small>Toggle a weight to add or remove it.</small>
 <div className="octet">{[128,64,32,16,8,4,2,1].map(w=><button key={w} aria-pressed={!!(num&w)} onClick={()=>set(num^w)}><small>{w}</small>{num&w?1:0}</button>)}</div>
 <p>Decimal {num} · Hex {num.toString(16).padStart(2,'0').toUpperCase()}</p></section>
}
function Planner(){
 const [bits,set]=useState(26),[host,move]=useState(151)
 const range=2**(32-bits),first=Math.floor(host/range)*range,last=first+range-1
 return <section className="widget"><b>Subnet planner</b>
 <label>192.168.16.{host}/{bits} · {host===first?'Network':host===last?'Broadcast':'Usable host'}<input aria-label="Host octet" type="range" min="0" max="255" value={host} onChange={e=>move(+e.target.value)}/></label>
 <label>Prefix /{bits}<input aria-label="Prefix" type="range" min="24" max="30" value={bits} onChange={e=>set(+e.target.value)}/></label>
 <p>Mask 255.255.255.{256-range} · Block .{first}–.{last}</p>
 <p>{range-2} hosts · .{first+1} through .{last-1}</p></section>
}
function Walkthrough({item}){
 const {items,name}=item.unit
 const [i,set]=useState(item.step),[play,run]=useState(false)
 useEffect(()=>{if(!play)return
 const t=setTimeout(()=>i<4?set(i+1):run(false),5200)
 return ()=>clearTimeout(t)},[i,play])
 const current=items[i]
 return <section className="caseWalk"><div className="walkHead"><b>{name}</b><button className="soft" onClick={()=>{if(!play&&i===4)set(0);run(!play)}}>{play?<Pause/>:<Play/>}{play?'Pause':'Play case'}</button></div>
 <div className="walkSteps">{items.map((row,j)=><button key={j} aria-label={row.title} aria-pressed={i===j} onClick={()=>{run(false);set(j)}}>{j+1}</button>)}</div>
 <div key={i} className="walkBody"><small>Observation {i+1} of 5 · {current.title}</small><code>{current.record}</code><p>{current.meaning}</p></div>
 </section>
}
export function CaseLesson({id,start,go}){
 const item=entry(id),{unit,index}=item
 const [picked,choose]=useState('')
 const others=unit.items.filter(x=>x.title!==item.title)
 const review=others[(item.step+1)%4]
 const examples=[review,others[(item.step+2)%4],item].sort((a,b)=>a.title.localeCompare(b.title))
 return <div className="reading">
 <h2>{unit.subtitle}</h2><p>{item.intro}</p><p>{item.tip}</p>
 <h3>Worked example</h3><p>{unit.story}</p>
 <Walkthrough item={item}/>
 {[3,5,10,13,26].includes(index)&&<ProtocolPlayer initial={({3:"IPv6 ND",5:item.step===1?"DNS":"TCP",10:item.step===4?"ARP":"DHCP",13:"OSPF",26:"MQTT"})[index]}/> }
 {index===1&&<Octet/>}{index===2&&<Planner/>}
 <h3>Compare the evidence</h3>
 <div className="lessonTable"><table><thead><tr><th>Topic</th><th>Evidence</th><th>Interpretation</th></tr></thead>
 <tbody>{unit.items.map(x=><tr key={x.title} className={x.title===item.title?'highlight':''}><th>{x.title}</th><td data-label="Evidence">{x.record}</td><td data-label="Interpretation">{x.meaning}</td></tr>)}</tbody></table></div>
 <section className="diagnose"><h2 className="chapterTitle"><small>Case review</small>Which observation supports this conclusion?</h2><p>{review.meaning}</p>
 {examples.map(x=><button key={x.title} aria-pressed={picked===x} className={'diagnosticChoice '+(picked===x?'selected':'')} onClick={()=>choose(x)}>{x.record}</button>)}
 {picked&&<div role="status" className={'feedback '+(picked===review?'good':'bad')}>{picked===review?'Correct. ':'Try again. '}{picked.tip}</div>}</section>
 <h3>Try it yourself</h3><p>{item.task}</p><details><summary>Check your reasoning<ChevronDown/></summary><p>{item.answer} · {item.solution}</p></details>
 <div className="readingEnd"><button className="primary" onClick={start}><Terminal/>Start lab</button><button className="retry" onClick={()=>go(groups[moduleOf(id)].ids[(item.step+1)%5])}><BookOpen/>Related lesson</button></div>
 </div>
}
const normalize=s=>s.trim().toLowerCase().replace(/\s+/g,' ')
export function CaseLab({id,pass}){
 const item=entry(id),{items}=item.unit
 const [values,set]=useState({}),[tested,test]=useState(false),[hint,show]=useState(false)
 const checks=[0,1,3].map(j=>items[(item.step+j)%5])
 const options=[...items].sort((a,b)=>a.title.localeCompare(b.title))
 const ok=(v,i)=>i===3?normalize(v||'')===normalize(item.answer):checks[i].title===v
 const valid=[0,1,2,3].every(i=>ok(values[i],i))
 function change(i,v){set({...values,[i]:v});test(false)}
 return <><h2>{item.title} workshop</h2><p>{item.unit.story}</p>
 <h3>Match the records</h3><p>Identify the concept illustrated by each observation. Then complete the field task.</p>
 {checks.map((row,i)=><div key={i} className="labRecord"><label>{row.record}<select value={values[i]||''} onChange={e=>change(i,e.target.value)}><option value="">Choose a topic…</option>{options.map(x=><option key={x.title}>{x.title}</option>)}</select></label>
 {tested&&<small className={ok(values[i],i)?'green':'red'}>{ok(values[i],i)?'Correct. ':'Review this match. '}{row.meaning}</small>}</div>)}
 <label className="labRecord">{item.task}<input value={values[3]||''} autoComplete="off" onChange={e=>change(3,e.target.value)} placeholder="Enter your answer"/></label>
 {tested&&<div role="status" className={'feedback '+(valid?'good':'bad')}>{valid?'All four checks passed.':!ok(values[3],3)?'Review your field answer and the requested units.':'Check the mismatched records above.'}</div>}
 <button className="primary" onClick={()=>{test(true);if(valid)pass()}}>Check lab</button> <button className="soft" onClick={()=>show(!hint)}>{hint?'Hide solution':'Show solution'}</button>
 {hint&&<p>{checks.map(x=>x.title).join(' · ')}<br/>{item.answer} · {item.solution}</p>}</>
}
function sample(level){
 let list=levelIds(level)
 for(let i=list.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[list[i],list[j]]=[list[j],list[i]]}
 return list.slice(0,10)
}
export function Review({level,saveScore,go}){
 const [ids,draw]=useState(()=>sample(level)),[answers,set]=useState([]),[show,finish]=useState(false)
 const score=answers.filter((a,i)=>a===data[ids[i]][8].split('|')[0]).length
 const i=answers.length,id=ids[i],q=data[id]
 return <><h1>Level {level+1} review</h1><p>{levels[level].name} · 10 questions · Independent practice</p>
 <div className="meter"><div style={{width:i*10+'%'}}/></div>
 {show?<><h2>{score} / 10 correct</h2><button className="soft" onClick={()=>{draw(sample(level));set([]);finish(false)}}><RotateCcw/>New test</button>
 {ids.map((n,j)=>{const q=data[n],key=q[8].split('|')[0]
 return <section className="reviewItem" key={n}><b>{q[7]}</b><p className={answers[j]===key?'green':'red'}>Your answer · {answers[j]}</p><p>{key} · {q[9]}</p><button className="retry" onClick={()=>go(n)}><BookOpen/>{q[0]}</button></section>})}</>:q?<section key={id} className="reviewItem"><small>Question {i+1} of 10</small><h2>{q[7]}</h2>{q[8].split('|').sort((a,b)=>a.localeCompare(b)).map(x=><button className="option" key={x} onClick={()=>set([...answers,x])}>{x}</button>)}</section>:<button className="primary" onClick={()=>{saveScore(score);finish(true)}}>See results</button>}
 </>
}
