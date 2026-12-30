import {V} from './math.js?v=83'
const {sin,cos,PI,min,max}=Math

// Each swimmer owns its escape direction and recovery timer. The landmark
// records the last impact so the same collapsing mesh cannot dunk it twice.
export function collapseResponse({relics,leadSkin,coast,pos,vel,contact,floor,surf,sound}){
 // Let the impact dunk the swimmer, then kick out past a free edge.
 let tumble=null
 function catchCollapse(time,diveMode){
  if(tumble||!relics.seams.some(s=>s.at!==null&&time>s.at&&s.dunkAt!==s.at))return
  leadSkin.refresh()
  for(const b of leadSkin.beads){
   const hit=coast.nearest(b.p,b.r+.075),m=hit?.moving
   if(!m||hit.point.y<b.p.y+.025)continue
   const site=relics.seams.find(s=>s.at!==null&&time>s.at&&s.dunkAt!==s.at&&
    s.parts.some(p=>p.mesh===m||p.halves?.some(h=>h.mesh===m)))
   if(!site)continue
   site.dunkAt=site.at
   m.geometry.computeBoundingBox()
   m.updateMatrix()
   const box=m.geometry.boundingBox.clone().applyMatrix4(m.matrix)
   let best=Infinity
   for(let i=0;i<16;i++){
    const x=cos(i*PI/8),z=sin(i*PI/8)
    let cost=0,d=.25
    for(;d<12;d+=.25){
     const q=V(pos.x+x*d,pos.y-.5,pos.z+z*d),h=contact(q,.42)
     if(h&&h.moving!==m)cost+=4
     if(floor(q.x,q.z)+.52>q.y)cost+=3
     if(q.x<box.min.x-.88||q.x>box.max.x+.88||q.z<box.min.z-.88||q.z>box.max.z+.88)break
    }
    if(contact(V(pos.x+x*(d+.85),pos.y,pos.z+z*(d+.85)),.65))cost+=2
    if(cost+d<best){
     best=cost+d
     tumble={x,z,at:time,until:time+max(.46,d/5+.1),rise:!diveMode&&pos.y>-.4}
    }
   }
   surf.impulse(pos,V(0,-3,0),time,true);sound.bubble()
   break
  }
 }
 function slipFree(dt,time,diveMode,mounted){
  if(!tumble)return
  const t=tumble
  if(diveMode)t.rise=false
  if(mounted||time>t.until+5){tumble=null;return}
  if(time<t.until){
   vel.x=t.x*5;vel.z=t.z*5
   if(time-t.at<.24)vel.y=min(vel.y,-3)
  }else if(t.rise&&pos.y<-.001)vel.y=min(3.6,vel.y+24*dt)
  else tumble=null
 }
 return {catchCollapse,slipFree,cancelTumble(){tumble=null}}
}
