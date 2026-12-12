import React,{useState as state,useRef,useEffect} from 'react'
import {Check,CircleAlert,Lightbulb,Terminal} from 'lucide-react'
import {Bridge,Ring,Stream} from './Advanced'
import {data} from './catalog'
import {CaseLab} from './Program'
const shuffle=(s,n)=>{let a=s.split('|'),p=n%(a.length);return a.slice(p).concat(a.slice(0,p))}
export function Feedback({ok,children}){return <div role="status" className={'feedback '+(ok?'good':'bad')}>{ok?<Check size={18}/>:<CircleAlert size={18}/>}{children}</div>}
export function Quiz({id,pass}){let [choice,set]=state(''),[answer,submit]=state(''),q=data[id],correct=q[8].split('|')[0]
return <><h2>Knowledge check</h2><p>{q[7]}</p>{shuffle(q[8],id*5+1).map(c=><button key={c} className={'option '+(choice===c?'selected':'')} onClick={()=>{submit('');set(c)}}>{c}</button>)}
{answer&&<Feedback ok={answer===correct}>{answer===correct?'Correct. '+q[9]:'Try again. '+q[9]}</Feedback>}
<button className="primary" disabled={!choice} onClick={()=>{submit(choice);if(choice===correct)pass()}}>Check answer</button></>}
function Select({options,value,onChange,label}){return <select aria-label={label} value={value||''} onChange={e=>onChange(e.target.value)}><option value="">Choose…</option>{options.map(o=><option key={o}>{o}</option>)}</select>}
function Fields({id,pass}){
let s=data[id][6],type=s.startsWith('#'),fields=s.replace(/^#/,'').split(';').map(t=>t.split('=')),[v,set]=state({}),[checked,check]=state(false),[hint,show]=state(false)
let wrong=fields.map(([k,a],i)=>v[i]?.trim().replace(/, /g,',').toUpperCase()!==a.split('|')[0].toUpperCase()),ok=!wrong.includes(true)
return <><div className="fields">{fields.map(([name,a],i)=>{
let update=value=>{check(false);set({...v,[i]:value})}
return <label key={name} className={checked&&wrong[i]?'wrong':''}>{name}{type?<input value={v[i]||''} onChange={e=>update(e.target.value)} placeholder="Enter value"/>:<Select options={shuffle(a,id+2*i+Math.floor(i/2)+1)} value={v[i]} onChange={update} label={name}/>}</label>})}</div>
{checked&&<Feedback ok={ok}>{ok?'All settings match the brief.':'Review the highlighted fields and test again.'}</Feedback>}
<button className="primary" onClick={()=>{check(true);if(ok)pass()}}>Check configuration</button> <button className="soft" onClick={()=>show(!hint)}><Lightbulb size={16}/>{hint?'Hide solution':'Show solution'}</button>{hint&&<p>{fields.map(([k,a])=>k+' → '+a.split('|')[0]).join(' • ')}</p>}</>}
const flows=['SCADA PLC TCP 4840','SCADA Relay TCP 443','MES Relay TCP 443']
function Rules({id,pass}){
let goal=id===22?flows:[flows[id===13?0:2]], [rules,set]=state(()=>goal.map(()=>['','','',''])),[tested,test]=state(false),[deny,policy]=state('Deny')
let samples=[...goal,'MES PLC TCP 4840','SCADA PLC TCP 502','MES Relay TCP 80','PLC SCADA TCP 4840','SCADA PLC UDP 4840','MES PLC TCP 443','SCADA Relay UDP 443','MES Relay UDP 443']
let results=samples.map(s=>{let allow=deny==='Allow'||rules.some(r=>r.every((v,j)=>v==='Any'||v===s.split(' ')[j]));return [s,allow,allow===goal.includes(s)]})
let ok=rules.every(r=>goal.includes(r.join(' ')))&&results.every(r=>r[2])
return <>{rules.map((rule,i)=><section className="rule" key={i}><b>Permit {i+1}</b><div className="fields">{['Source','Destination','Protocol','Destination port'].map((name,j)=><label key={j}>{name}<Select label={name} value={rule[j]} options={j<2?['PLC','SCADA','Relay','MES','Any']:j===2?['TCP','UDP','Any']:['80','443','502','4840','Any']} onChange={v=>{let next=rules.map(r=>[...r]);next[i][j]=v;set(next);test(false)}}/></label>)}</div></section>)}
<label>Default action <Select label="Default action" options={['Deny','Allow']} value={deny} onChange={v=>{policy(v);test(false)}}/></label>
<div><button className="primary" onClick={()=>{test(true);if(ok)pass()}}>Test rules</button></div>
{tested&&<><Feedback ok={ok}>{ok?'All paths verified.':'Match the exact approved flows. Avoid wildcard permissions.'}</Feedback>{results.map(([s,a,p])=><div className="result" key={s}><span>{s}</span><span className={p?'green':'red'}>{a?'Allow':'Deny'} · {p?'Pass':'Fail'}</span></div>)}</>}</>}
function CLI({id,pass}){
let trunk=id===10,port=trunk?'gi0/24':'gi0/1',steps=['enable','configure terminal',...(trunk?[]:['vlan 20','name CONTROL','exit']),'interface '+port,...(trunk?['switchport mode trunk','switchport trunk native vlan 999','switchport trunk allowed vlan 10,20']:['switchport mode access','switchport access vlan 20']),'no shutdown','end',trunk?'show interfaces trunk':'show vlan brief']
let [step,go]=state(0),[log,write]=state([]),[cmd,set]=state(''),ref=useRef(),[guide,show]=state(false)
let done=step===steps.length,prompt='SW1'+(step===0?'>':step===1||step>=steps.length-1?'#':step<=2||(!trunk&&step===5)?'(config)#':!trunk&&step<5?'(config-vlan)#':'(config-if)#')
useEffect(()=>{ref.current.scrollTop=ref.current.scrollHeight},[log])
function run(e){e.preventDefault();let value=cmd.toLowerCase().trim().replace(/\s+/g,' ').replace('gigabitethernet','gi').replace(/^conf t$/,'configure terminal').replace('int gi','interface gi').replace('no shut','no shutdown').replace('shutdowndown','shutdown').replace('20, 10','10,20').replace('10, 20','10,20')
let valid=value===steps[step]?.toLowerCase(),out=[...log,prompt+' '+cmd];set('')
if(valid){go(step+1);if(step===steps.length-1){out.push(trunk?'Gi0/24 • trunking • native 999 • allowed 10,20':'20   CONTROL    active    Gi0/1');pass()}}
else out.push(value==='?'?'Next command: '+steps[step]:'% Outside this guided sequence. Type ? for the next command.')
write(out)}
return <><div className="console"><div><Terminal size={17}/> SW1 · Guided simulator · {step}/{steps.length}</div><pre ref={ref}>{log.join('\n')}</pre>{!done&&<form onSubmit={run}><span>{prompt}</span><input aria-label="Switch command" autoCapitalize="off" spellCheck="false" autoComplete="off" value={cmd} onChange={e=>set(e.target.value)} /><button>Enter</button></form>}</div>
{done&&<Feedback ok>Verified on SW1. In a real maintenance window, review the running configuration before saving it.</Feedback>}
<p>Enter one command per line. Type ? for a hint. This simulator accepts the guided command sequence only.</p>
<button className="soft" onClick={()=>show(!guide)}>{guide?'Hide':'Show'} command guide</button> <button className="soft" onClick={()=>{write([]);go(0);set('')}}>Restart terminal</button>{guide&&<pre>{steps.join('\n')}</pre>}</>}
export function Lab({id,pass}){let s=data[id][6],Part=({case:CaseLab,bridge:Bridge,loop:Ring,epsr:Ring,stream:Stream})[s]||(s==='cli'?CLI:s==='fw'||s==='matrix'?Rules:Fields)
if(s==='case')return <CaseLab id={id} pass={pass}/>
return <><h2>{s==='cli'?'Switch console':s==='fw'||s==='matrix'?'Firewall simulator':'Your task'}</h2><p>{data[id][5]}</p>{s!=='trace'&&<Part id={id} type={s} pass={pass}/>}</>}
