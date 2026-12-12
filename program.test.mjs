import test from 'node:test'
import assert from 'node:assert/strict'
import {data,entry,order,levels,groups,levelIds,moduleOf,routes,slugFor} from './catalog.js'
import {data as core} from './course.js'

test('Four learning paths cover every lesson exactly once with stable legacy links',()=>{
 assert.deepEqual(levels.map((_,i)=>levelIds(i).length),[40,40,40,50])
 assert.equal(data.length,170)
 assert.deepEqual([...order].sort((a,b)=>a-b),data.map((_,i)=>i))
 assert.deepEqual(data.slice(0,30),core)
 assert.deepEqual(['bridging','loops','epsr','rtsp','multicast','bandwidth'].map(k=>routes[k]),[24,25,26,27,28,29])
 assert.equal(order.at(-1),23)
 for(const id of order){
  assert.equal(routes[slugFor(id)],id)
  assert.ok(groups[moduleOf(id)].ids.includes(id))
  assert.equal(new Set(data[id][8].split('|')).size,3,data[id][0])
 }
})
test('All 140 additional lessons have a complete exercise, solutions, and distinct records',()=>{
 for(let id=30;id<data.length;id++){
  const x=entry(id)
  for(const field of ['title','intro','record','meaning','task','answer','solution','tip','question','why'])assert.ok(x[field].trim(),x.title+' / '+field)
  assert.equal(x.unit.items[x.step].title,x.title)
  assert.ok(x.unit.story.trim()&&x.unit.subtitle.trim())
  assert.equal(new Set(x.unit.items.map(y=>y.record)).size,5)
  assert.deepEqual(data[id][8].split('|'),x.choices)
 }
})

import {scenes} from './visuals.js'
test('Every lesson has a visual and the comparison scenes have both states',()=>{
 const devices=new Set(['pc','rt','sw','plc','hmi','cam','fw','cell','cloud','db','srv','fiber'])
 assert.equal(scenes.length,data.length)
 assert.equal(scenes[0].kind,'topology')
 for (const id of order.slice(1)) {
  const s=scenes[id],title=data[id][0]
  assert.ok(s?.kind,title)
  if(['osi','prefix','frame','bits'].includes(s.kind)) continue
  assert.ok(s.action?.trim(),title)
  assert.equal(s.notes.length,2,title)
  assert.ok(s.notes.every(note=>note?.length>10),title)
  if(s.nodes){
   assert.equal(s.nodes.length,['fork','ring'].includes(s.kind)?4:3,title)
   assert.ok(s.nodes.every(({name,icon})=>name&&devices.has(icon)),title)
   assert.equal(s.labels.length,2,title)
   assert.equal(new Set(s.states).size,2,title)
  }else if(s.kind==='terminal'){
   assert.ok(devices.has(s.icon)&&s.lines&&s.more,title)
  }else if(s.kind==='plot'){
   assert.ok(s.samples.every(series=>series.length===8&&series.every(Number.isFinite)),title)
  }else{
   assert.equal(s.kind,'gauge',title)
   assert.ok(s.rows.every(row=>row.length===3&&row.slice(1).every(Number.isFinite)),title)
  }
 }
})
