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

// Extra hardware for the lesson diagrams, drawn on the same 150-unit grid.
function Controller(){return <>
<Box x={8} y={45} w={100} d={33} h={68} c="#536379" t="#ced9df" s="#364150"/>
{seq(5,i=><g transform={'translate('+(11+i*19)+' '+(46+i*4.75)+') skewY(14)'}>
<rect width="18" height="66" rx="1" fill={i?'#314156':'#ebf3ef'}/>
<rect y="5" width="18" height="8" fill={i===0?orange:'#0aa6a6'}/>
<path d="M5 18h8m-8 6h6" stroke="#64ffab" strokeWidth="3" className="led"/>
{seq(3,j=><rect x="4" y={33+j*9} width="10" height="6" fill="#b4c5ce"/>)}</g>)}
<path d="M14 39l100 25m-95-29 100 25m-95-29 100 25" stroke="#657380"/>
</>}
function Panel(){return <>
<Box x={17} y={28} w={104} d={16} h={79} t="#bdcfdf" c="#506075"/>
<g transform="translate(17 28) skewY(14)">
<rect x={7} y={7} width={89} height={58} fill="#0f2336"/>
<g stroke="#2d4959" strokeWidth="1">{seq(4,i=><path d={'M11 '+(17+i*12)+'h80'}/>)}</g>
<path d="M11 42h10l5 -15 9 27 6 -19 6 6h9l5 -22 6 32 9 -18 5 8h11" stroke="#53f9c0" fill="none" strokeWidth="3" className="vizScope"/>
<path d="M12 71h18m45 0h10" stroke={orange} strokeWidth="4"/><circle cx={91} cy={71} r="2" fill={green} stroke="none" className="led"/>
</g></>}
function Barrier(){return <>
<Box x={12} y={48} w={99} d={28} h={65} c="#e05f31" s="#953929" t="#ffa271"/>
<g transform="translate(12 48) skewY(14)" stroke="#682926">
<path d="M0 16h99M0 32h99M0 48h99M24 0v16m0 16v16M74 0v16m0 16v16M49 16v16m0 16v17"/>
<path fill="#fff8ed" d="M50 8l22 8v17q-3 16-22 24Q31 49 28 33V16Z"/>
<rect x={40} y={28} width={20} height={16} fill="#334354" rx={2}/><path d="M44 28v-4a6 6 0 0 1 12 0v4" fill="none" stroke={ink} strokeWidth={4}/>
</g></>}
function Camera(){return <>
<path d="M104 67v40l-39 13" fill="none" stroke={ink} strokeWidth={15}/><path d="M104 67v40l-39 13" fill="none" stroke="#a2acb9" strokeWidth={10}/>
<Box x={12} y={60} w={57} d={70} h={43} c="#536279"/>
<path d="M8 56l72-37 65 16-72 38-65-17z" fill="#fff5dc"/>
<g transform="translate(40 88) skewY(14)"><circle r="20" fill="#202836"/><circle r="14" fill="#426b88"/><circle r="9" fill="#161d28"/><circle r="4" cx="-4" cy="-6" fill="#94e3ff" stroke="none"/></g>
<circle cx={61} cy={82} r={3} fill={orange} className="led"/></>}
function Cell(){return <>
<Box x={4} y={87} w={87} d={52} h={23} c="#536278" t="#9daab7"/>
<path d="M20 81l85 21M37 73l85 21" stroke="#26354a" strokeWidth={6}/>
<g className="vizCarton"><Box x={26} y={62} w={34} d={24} h={26} c="#e79b4c" s="#a65b31" t="#ffe2ae"/></g>
<g transform="translate(89 83)">
<path d="M0 0l29-43-31-14-20 16" fill="none" stroke={ink} strokeWidth="19"/>
<path d="M0 0l29-43-31-14-20 16" stroke={orange} fill="none" strokeWidth="13"/>
<circle cx="29" cy="-43" r="9" fill={mid}/><circle cx="29" cy="-43" r="4" fill="#424e61"/>
<path d="M-18-42h-15v12m14-10v15h-10" stroke="#c5cee4" strokeWidth={5} fill="none"/></g>
</>}
function Cloud(){return <>
<path d="M35 112Q0 111 7 80Q10 63 31 63C26 20 91 5 102 47Q124 44 126 69C154 76 145 113 123 113Z" fill="#78b0de"/>
<path d="M35 103Q0 102 7 71Q10 54 31 54C26 11 91-4 102 38Q124 35 126 60C154 67 145 104 123 104Z" fill="#e4f4ff"/>
<path d="M48 75l16-15m-16 15 16 14M98 75L82 60m16 15L82 89" strokeWidth={6} stroke="#326eaa" fill="none"/></>}
function Disk(){return <g>
{seq(3,i=><g transform={'translate(0 '+(100-32*i)+')'}>
<path d="M18 0v23a55 18 0 0 0 110 0V0" fill="#4385b0"/><ellipse cx="73" rx="55" ry="18" fill="#bce6f4"/>
<path d="M36 23l14 4" strokeWidth="4" stroke="#7effc6" className="led"/></g>)}</g>}
function Optic(){return <>
<path d="M-1 128Q28 123 44 91" strokeWidth="20" stroke={ink} fill="none"/><path d="M-1 128Q28 123 44 91" strokeWidth="14" stroke="#42c4ec" fill="none"/>
<Box x={25} y={75} w={40} d={41} h={30} c="#218eb0" s="#15688e" t="#77daf9"/>
<Box x={48} y={60} w={44} d={42} h={40} c="#c1d8df"/>
{seq(2,i=><g transform={'translate('+(85+i*20)+' '+(42+i*5)+')'}><path d="M0 0l26-23" stroke={ink} strokeWidth="14"/><path d="M0 0l26-23" stroke="#f9d28b" strokeWidth="9"/><circle cx="26" cy="-23" r="5" fill={orange}/></g>)}</>}
export function Hardware({type}){
 const basic=['pc','sw','rt','srv'].indexOf(type)
 if(basic>=0)return <Device i={basic}/>
 const Icon={plc:Controller,hmi:Panel,fw:Barrier,cam:Camera,cell:Cell,cloud:Cloud,db:Disk,fiber:Optic}[type]
 return <svg viewBox="0 0 150 150" aria-hidden="true"><g stroke={ink} strokeWidth="2.4" strokeLinejoin="round"><Icon/></g></svg>
}
