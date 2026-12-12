import {test} from 'node:test'
import assert from 'node:assert/strict'
import {testFlow as run, sample,point,cable} from './network.mjs'
test('Line 7 approved flows, refused paths and stateful direction',()=>{
 const g=sample()
 for(let [s,t,p] of [[6,1,1],[2,1,2],[6,7,3],[8,7,3]])assert.ok(run(g,s,t,p).ok)
 assert.deepEqual(run(g,6,1,1).path,[6,5,4,3,1])
 for(let [s,t,p] of [[1,6,1],[8,1,1],[6,1,2],[7,6,3]])assert.match(run(g,s,t,p).msg,/Default deny/)
})
test('Three repairs',()=>{
 for(let [f,err] of [['port',/instead/],['policy',/Default deny/],['service',/disabled/]]){
 let g=sample(f)
 assert.match(run(g,6,1,1).msg,err)
 if(f==='port')g.links[0].v='20'
 if(f==='policy')g.nodes[3].rules.push({from:6,to:1,s:1})
 if(f==='service')g.nodes[0].services.push(1)
 assert.ok(run(g,6,1,1).ok)
 }
})
test('Cable, switch power, trunk, missing gateway and IP diagnostics',()=>{
 for(let [edit,err] of [[g=>g.links.shift(),/no link/],[g=>g.links[2].v='99',/does not carry/],[g=>g.nodes[0].gw='',/gateway/],[g=>g.nodes[0].ip='10.0.1.256',/valid/],[g=>g.nodes[2].up=false,/powered off/],[g=>g.nodes[1].ip=g.nodes[0].ip,/conflict/],[g=>g.links[0].mode='Trunk',/access mode/],[g=>g.links[0].up=false,/disabled/]]){
 let g=sample();edit(g);assert.match(run(g,6,1,1).msg,err)
 }
})
test('New local network and routing via trunk',()=>{
 const nodes=['PLC','HMI','Switch','Router','SCADA'].map((t,i)=>point(t,i+1,0,0)),links=[],g={nodes,links}
 for(let i of [0,1,3,4])links.push(cable(nodes[2],nodes[i],links))
 assert.ok(run(g,2,1,2).ok)
 assert.ok(run(g,5,1,1).ok)
 links[0].v='60'
 assert.ok(!run(g,2,1,2).ok)
})

import {ringState} from './ring.mjs'
test('Closed rings forward one copy per switch only when protected',()=>{
 const open=ringState('Unprotected')
 assert.ok(open.loop)
 assert.deepEqual(open.paths,[[0,1,2,3,0],[0,3,2,1,0]])
 assert.equal(ringState('RSTP').blocked,2)
 assert.equal(ringState('EPSR').blocked,3)
 for(const mode of ['RSTP','EPSR']){
  for(const cut of [-1,0,1,2,3]){
   const r=ringState(mode,cut)
   assert.equal(r.loop,false)
   assert.deepEqual(r.paths.flatMap(p=>p.slice(1)).sort(),[1,2,3])
   if(cut!==-1)assert.equal(r.blocked,-1)
  }
 }
 assert.deepEqual(ringState('EPSR',1).paths,[[0,1],[0,3,2]])
})
test('RTSP permit covers only the viewer control connection',()=>{
 const camera=sample('camera')
 assert.ok(run(camera,4,1,5).ok)
 assert.match(run(camera,4,1,3).msg,/Default deny/)
 assert.match(run(camera,1,4,5).msg,/Default deny/)
 camera.nodes[0].services=[0]
 assert.match(run(camera,4,1,5).msg,/disabled/)
})
