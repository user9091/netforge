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
