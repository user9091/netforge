import {data as core} from './course.js'
import units from './curriculum.json' with {type:'json'}

// IDs 0–29 were used before levels were introduced. Keep IDs independent of display order.
const extra=units.flatMap((unit,index)=>unit.items.map((item,step)=>({...item,unit,index,step})))
export const entry=id=>extra[id-core.length]
export const data=core.concat(extra.map(x=>[x.title,x.record,x.unit.subtitle,x.intro,x.tip,x.task,'case',x.question,x.choices.join('|'),x.why]))
const unit=i=>({title:units[i].name,ids:units[i].items.map((_,j)=>30+i*5+j)})
const section=(title,...ids)=>({title,ids})
export const levels=[
 {name:'Networking basics',summary:'TCP/IP, media, IPv4, IPv6 and IOS',parts:[
  section('Network basics',0,1,2),unit(0),section('OSI & transport',3,4,5),unit(1),
  section('IP addressing',6,7,8),unit(2),unit(3),unit(4),unit(5),section('Bridge workshop',24)]},
 {name:'Switching & wireless',summary:'VLANs, routing, wireless and access',parts:[
  unit(6),section('VLANs & loops',9,10,11,25),unit(7),section('Inter-VLAN routing',12),unit(8),unit(9),unit(10),unit(11),unit(12)]},
 {name:'Enterprise networks',summary:'OSPF, NAT, security, monitoring and automation',parts:[13,14,15,16,17,18,19,20].map(unit)},
 {name:'Industrial networks',summary:'OT architecture, production data and acceptance',parts:[
  section('Plant systems',18,19),unit(21),unit(22),section('Application protocols',15,16,17),unit(23),
  section('Firewalls & faults',13,14),unit(25),section('Redundancy & EPSR',20,26),unit(24),
  section('Video networks',27,28,29),unit(26),unit(27),section('Capstone project',21,22,23)]}
]
export const groups=levels.flatMap((l,level)=>l.parts.map((p,position)=>({...p,level,position})))
export const order=groups.flatMap(g=>g.ids)
export const moduleOf=id=>groups.findIndex(g=>g.ids.includes(id))
export const levelIds=level=>levels[level].parts.flatMap(p=>p.ids)
export const routes=Object.fromEntries(data.map(([title],i)=>[title.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/-$/,''),i]))
Object.assign(routes,{bridging:24,loops:25,epsr:26,rtsp:27,multicast:28,bandwidth:29})
export const slugFor=id=>Object.keys(routes).reverse().find(k=>routes[k]===id)
