// State after convergence for a four-switch ring A-B-C-D-A.
// A is the root/master. Equal RSTP costs and B's lower bridge ID
// give C a root port toward B and an alternate toward D.
export const spans=['A–B','B–C','C–D','D–A']
export function ringState(mode,cut=-1){
 const blocked=cut!==-1?-1:mode==='EPSR'?3:mode==='RSTP'?2:-1
 const loop=blocked<0&&cut<0
 const paths=[1,-1].map(direction=>{
   let path=[0],n=0
   for(let i=0;i<4;i++){
     const next=(n+direction+4)%4,edge=direction===1?n:next
     if(edge===blocked||edge===cut)break
     path.push(next)
     n=next
   }
   return path
 }).filter(p=>p.length>1)
 return {blocked,loop,paths}
}
