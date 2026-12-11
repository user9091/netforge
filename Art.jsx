import React from 'react'
const ink='#202329', light='#fffef6', mid='#d8dae0', side='#8e94a2', dark='#485062', orange='#ff681e', green='#72f7aa'
const seq=(n,fn)=>Array.from({length:n},(_,i)=><React.Fragment key={i}>{fn(i)}</React.Fragment>)
function Box({x,y,w,d,h,c=mid,s=side,t=light}){return <g transform={`translate(${x} ${y})`}>
<path fill={t} d={`M0 0l${d} -${d/2} ${w} ${w/4} -${d} ${d/2}z`}/>
<path fill={s} d={`M${w} ${w/4}l${d} -${d/2}v${h}l-${d} ${d/2}z`}/>
<path fill={c} d={`M0 0l${w} ${w/4}v${h}L0 ${h}Z`}/>
<path stroke={light} strokeWidth="1.6" d={`M2 ${h-2}V2.5l${w-4} ${(w-4)/4}`}/>
</g>}
function PC(){return <>
<Box x={25} y={89} w={72} d={35} h={13}/>
<g transform="translate(25 89) skewY(14)"><path d="M6 5H37M46 5h14"/><path stroke={orange} strokeWidth="4" d="M63 6h5"/></g>
<Box x={42} y={79} w={40} d={24} h={9}/>
<Box x={27} y={24} w={64} h={53} d={33}/>
<g transform="translate(27 24) skewY(14)">
<rect x={6} y={6} width={52} height={38} rx={5} fill="#79808c"/>
<rect x={9} y={7} width={49} height={35} rx={5} fill="#182931"/>
<path d="M15 16l5 4-5 4m9 0h8" stroke={green} strokeWidth={3}/><path stroke={green} d="M45 47h6"/>
</g>
{seq(6,i=><path d={`M${99+i*3} ${48-i*1.5}v14`} strokeWidth={1.5}/>)}
<path d="M107 103q35 3 17 15l-9 5" fill="none"/>
<Box x={5} y={116} w={70} d={20} h={5}/>
{seq(3,j=>seq(j===2?3:10,i=><path d={`M${23-j*5+i*6} ${110+j*2.6+i*1.5}l4 1`} strokeWidth={2.5}/>))}
<path d="M32 121l25 6"/>
<Box x={94} y={127} w={13} d={13} h={6}/>
</>}
function Switch(){return <>
<Box x={8} y={75} w={93} d={42} h={25} c="#676e80" s="#404756" t="#c6ccda"/>
<g transform="translate(8 75) skewY(14)">
{seq(8,i=><g transform={`translate(${6+i*9} 8)`}><rect width="7" height="9" fill={ink} stroke="#c8cbd1" strokeWidth="1"/><path stroke={i%3?green:'#ffb141'} strokeWidth="2" d="M0 -3h4"/></g>)}
<path stroke="#d3dae1" d="M80 9h8m-8 4h8"/><circle className="led" cx="84" cy="19" r="2" fill={green} stroke="none"/>
</g>
{seq(7,i=><path d={`M${112+i*4} ${100-i*2}v11`} />)}
<g transform="matrix(1 .25 -1 .5 77 76)" stroke={dark} strokeWidth={3}><path fill="none" d="M-17 -6h31l-5 -5m5 5-5 5M17 6h-31l5 5m-5 -5 5 -5"/></g>
</>}
function Router(){return <>
{[0,1].map(i=><g key={i} transform={`translate(${42+82*i} ${61+21*i})`}><rect x="-5" y="-11" width="10" height="16" fill={dark}/><rect x="-3" y="-54" width="6" height="45" rx="3" fill="#616577"/></g>)}
<Box x={12} y={79} w={80} h={18} d={45} s="#a73e10" c={orange} t="#ff984c"/>
<Box x={12} y={73} w={80} h={8} d={45} c="#414553" s="#303340" t="#faf9f3"/>
<g transform="translate(12 73) skewY(14)">
{seq(6,i=><path stroke={i===5?orange:green} strokeWidth="2.5" d={`M${6+i*8} 5h4`}/>)}
{seq(12,i=><path d={`M${7+i*4} 14v7`}/>)}
<rect x="62" y="14" width="11" height="6" fill={ink}/></g>
<path fill="none" strokeWidth="3" d="M56 72l35 9m-7 -6 7 6-11 2M59 85l30 -16m-25 9-5 7 11 -1"/>
</>}
function Server(){return <>
<Box x={29} y={29} w={57} d={40} h={91}/>
<g transform="translate(29 29) skewY(14)">{seq(3,i=><g transform={`translate(5 ${7+i*19})`}>
<rect width="47" height="16" fill={dark} rx="1"/>
{seq(6,j=><path d={`M${4+j*4} 4v8`}/>)}
<path stroke={green} className="led" d="M34 5h8"/><path stroke={orange} d="M34 10h5"/></g>)}
{seq(3,j=><path d={`M7 ${70+j*4}h22`}/>)}
<rect x="39" y="69" width="10" height="10" fill={orange}/></g>
{seq(7,i=><path d={`M${94+i*4} ${106-i*2}v14`} strokeWidth="2"/>)}
</>}
export function Device({i}){let Picture=[PC,Switch,Router,Server][i]
return <svg viewBox="0 0 150 150" aria-hidden="true"><path d={['M3 120l64 -36 78 21-65 38z','M1 104l45 -23 101 23-42 25z','M6 104l45 -23 93 21-42 23z','M19 123l47 -26 68 16-47 26z'][i]} fill="#787687" opacity=".22"/><g stroke={ink} strokeWidth="2.6" strokeLinejoin="round"><Picture/></g></svg>}
