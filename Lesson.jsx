import React,{useState,useRef} from 'react'
import {Check,Lightbulb,Terminal,ChevronDown,RotateCcw,BookOpen} from 'lucide-react'
import {data} from './course'
import readings from './readings.json'
import {Feedback} from './Labs'

export function Lesson({id,start}){
 const q=data[id],lesson=readings[id]
 const [pick,choose]=useState(null)
 const sections=useRef({})
 const choices=lesson.choices.map((_,i)=>(i+id+1+Math.floor(id/3))%3)
 function jump(name){
  const element=sections.current[name]
  element.focus({preventScroll:true})
  element.scrollIntoView?.({block:'start'})
 }
 function heading(name){
  return {ref:node=>{sections.current[name]=node},tabIndex:-1,className:'chapterTitle'}
 }
 return <div className="reading">
 <h2 {...heading('Concept')}>{q[2]}</h2>
 <p>{q[3]}</p>
 <div className="chapterLinks" aria-label="Lesson sections">
 {['Worked example','Troubleshooting','Practice'].map(name=><button key={name} onClick={()=>jump(name)}>{name}</button>)}
 </div>
 <h3>{lesson.title}</h3>
 <p>{lesson.concept}</p><p>{q[4]}</p>
 <h2 {...heading('Worked example')}><small>Worked example</small>{lesson.example}</h2>
 <p>{lesson.setup}</p>
 <div className="lessonTable" role="region" aria-label={lesson.example} tabIndex={0}>
 <table><thead><tr>{lesson.columns.map(label=><th scope="col" key={label}>{label}</th>)}</tr></thead>
 <tbody>{lesson.rows.map(([name,...values])=><tr key={name}><th scope="row">{name}</th>{values.map((value,i)=><td key={i} data-label={lesson.columns[i+1]}>{value}</td>)}</tr>)}</tbody></table></div>
 <p>{lesson.reasoning}</p>
 <section className="diagnose">
 <h2 {...heading('Troubleshooting')}><small>Troubleshooting · Self-check</small>{lesson.question}</h2>
 {choices.map(i=><button key={i} aria-pressed={pick===i} className={'diagnosticChoice '+(pick===i?'selected':'')} onClick={()=>choose(i)}>{lesson.choices[i][0]}{i===0&&pick===0&&<Check className="green"/>}</button>)}
 {pick!==null&&<Feedback ok={pick===0}>{lesson.choices[pick][1]}</Feedback>}
 {pick===null?<small>Choose a response for feedback. This check is ungraded.</small>:<button className="retry" onClick={()=>choose(null)}><RotateCcw/>Try again</button>}
 </section>
 <h2 {...heading('Practice')}>Try it yourself</h2>
 <p>{lesson.prompt}</p>
 <details><summary><Lightbulb/><span>Explain the answer</span><ChevronDown/></summary><p>{lesson.solution}</p></details>
 <div className="readingEnd"><button className="primary" onClick={start}><Terminal/>Start lab</button>
 <button className="retry" onClick={()=>jump('Concept')}><BookOpen/>Back to concepts</button></div>
 </div>
}
