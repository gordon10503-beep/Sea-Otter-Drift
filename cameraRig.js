import {followLens} from './camera.js?v=102'
import {V,clamp,mix,ease} from './math.js?v=83'

const {sin,cos,atan2,PI,abs,min,max,exp}=Math

// Scene references stay live. Input, travel and viewport values are sampled
// on each physics tick, including intermediate ticks between rendered frames.
export function createCameraRig({
 cam,tram,coast,floor,contact,ferryContact,byDeck,family,otter,uniforms,pos,reduceMotion
}){
 const lens=followLens(),probePoint=V()
 let arm=0,clearTime=0,framing=1

 function place({
  dt,bob,riding,diveMode,manual,orbit,pitch,tiltBias,detour,yaw,frameScale,
  autoFrame,zoom,prefs,kick,speed,lensKick,baseFov,W,H
 }){
  function swimView(target,dt,want,angle){
   const ride=tram.aboard
   if(ride&&!manual){
    const turn=yaw+1.06-orbit
    orbit+=atan2(sin(turn),cos(turn))*(1-exp(-dt*3))
    pitch=mix(pitch,.29-.16*ease((pos.y+1.7)/1.6),1-exp(-dt*4))
   }
   if(ride){want=clamp(autoFrame?5.4:zoom,2,10);angle=pitch}
   if(manual&&target.y<0&&pitch>0){
    // Move closer to stay underwater while there is room above the swimmer.
    want=mix(want,min(want,max(1.42,(-target.y-.14)/sin(pitch))),ease(-target.y/1.6))
   }
   const ceiling=Math.asin(clamp((-target.y-.18)/want,0,1))+.16*ease((pos.y+.24)/.48)
   function reach(delta,tilt){
    const dx=sin(orbit+delta)*cos(tilt),dy=sin(tilt),dz=cos(orbit+delta)*cos(tilt)
    // Overlapping spheres cover the near plane and the width of the otter.
    for(let r=.23;;r=min(want,r+.2)){
     const p=probePoint.set(target.x+dx*r,target.y+dy*r,target.z+dz*r)
     const pad=min(.38,.135+.063*r)
     const hit=coast.nearest(p,pad)
     // Orbit through the lantern's sightline without zooming into the rider.
     const lantern=manual&&ride&&hit?.moving===tram.body&&p.y>tram.body.position.y+1.48
     if(p.y<floor(p.x,p.z)+pad||hit&&!lantern||ferryContact(p,pad))
      return max(.1,r-pad)
     if(r>=want)return want
    }
   }
   const view=lens.solve(dt,want,manual?pitch:angle,min(1.48,ceiling),reach,arm,manual)
   arm=view.arm;detour=view.side
   cam.position.setFromSphericalCoords(arm,PI/2-view.angle,orbit+detour).add(target)
  }

  // Keep the lens on the same side of the surface as the swimmer.
  let target=pos.clone();target.y+=(riding?.34:.206)+bob*.4-.18*clamp(-pos.y/2)

  let bias=!manual?.21*clamp(-pos.y/2.2)+min(.156,(frameScale-1)*.18):0
  if(!manual&&pos.y>-.42&&byDeck(pos.x,pos.z))bias=min(bias,.15-pitch)
  tiltBias=mix(tiltBias,bias,1-exp(-dt*9))
  let angle=clamp(pitch+tiltBias,-1.548,1.548)
  let offset=V(sin(orbit)*cos(angle),sin(angle),cos(orbit)*cos(angle))
  let side=abs(sin(yaw-orbit))
  let factor=manual||!autoFrame?1:max(1,(.38+.48*side)/max(.34,cam.aspect)/1.12/frameScale)
  framing=mix(framing,factor,1-exp(-dt*7))
  let dist=zoom*framing
  if(tram.aboard||target.y<-.3||manual&&(pos.y<-.12||diveMode))swimView(target,dt,min(14,dist),angle)
  else{
  lens.reset()
  // Shorten the boom at real geometry. At a wall, swing to a free angle
  // rather than leaving the lens inside the snout or a swimming companion.
  function freeLength(dir,want){
   for(let r=.18;r<want+.102;r+=.128){
    const p=target.clone().addScaledVector(dir,min(want,r))
    const obstacle=contact(p,.119)
    if(obstacle||byDeck(p.x,p.z)&&p.y>.76&&p.y<4.35)return max(.08,r-.154)
    if(r>.62&&r>want-.45)for(let o of family){
     if(o.body.distanceToSquared(p)<1.1&&o.skin.beads.some(b=>p.distanceToSquared(b.p)<(b.r+.072)**2))return r-.155
    }
   }
   return want
  }
  let desired=min(14,dist)
  const straight=freeLength(offset,desired)
  // Keep the same escape side near a wall. Wait for clearance before
  // returning, and check the intermediate angle on every physics step.
  if(straight<.99){
   clearTime=0
   const sign=detour<0?-1:1
   let best=straight,goal=0
   for(const turn of [.48,-.48,.96,-.96,1.48,-1.48,2.1,-2.1,PI]){
    if(detour&&turn<0)continue
    const delta=sign*turn
    const alt=V(sin(orbit+delta)*cos(angle),sin(angle),cos(orbit+delta)*cos(angle))
    const d=freeLength(alt,min(desired,1.23))
    if(d>best+.025){goal=delta;best=d}
    if(best>=1.06)break
   }
   detour+=clamp(goal-detour,-dt*3.6,dt*3.6)
  }else if((clearTime+=dt)>.16)detour-=clamp(detour,-dt*2.8,dt*2.8)
  if(detour)offset.set(sin(orbit+detour)*cos(angle),sin(angle),cos(orbit+detour)*cos(angle))
  const safe=detour?freeLength(offset,desired):straight
  // Retract immediately to avoid clipping. Ease back out after a post passes.
  arm=arm?min(safe,mix(arm,safe,1-exp(-dt*6))):safe
  dist=arm
  cam.position.copy(target).addScaledVector(offset,dist)
  if(!manual){
  // Ease out excess boom height on a dive, without pinning the lens.
  const q=ease((-pos.y-.08)/.54)
  const ceiling=mix(pos.y+.33,-.23,q)
  cam.position.y-=q*max(0,cam.position.y-ceiling)
  }
  if(contact(cam.position,.072))cam.position.copy(target).addScaledVector(offset,dist)
  }
  // A small, damped change in field of view keeps the user's zoom and orbit intact.
  const widen=!prefs.fx||reduceMotion?.matches?0:kick*4.7+clamp(speed-1)*.87
  lensKick=mix(lensKick,widen,1-exp(-dt*(widen>lensKick?24:6)))
  if(abs(cam.fov-baseFov-lensKick)>.01){
   cam.fov=baseFov+lensKick;cam.updateProjectionMatrix()
  }
  cam.lookAt(target);cam.updateMatrixWorld()
  const range=cam.position.distanceTo(target)
  // Fade the entire lantern as its silhouette crosses the rider.
  const aft=cos(orbit+detour-tram.body.rotation.y)
  uniforms.towerFade.value=tram.aboard?ease((aft-.72)/.19):0
  const protect=tram.aboard||pos.y<-.12||cam.position.y<0
  uniforms.sight.value.set(protect?range:0,.445*H*.5*cam.projectionMatrix.elements[5]/max(1,range))
  if(protect){
   // Project the animated spine, keeping the deck and nearby floor intact.
   const a=otter.localToWorld(V(0,.10,-.51)).project(cam)
   const b=otter.localToWorld(V(0,.04,.55)).project(cam)
   uniforms.spine.value.set(a.x*W*.5,a.y*H*.5,b.x*W*.5,b.y*H*.5)
  }

  return {orbit,pitch,tiltBias,detour,lensKick}
 }
 return {place,reset:()=>lens.reset()}
}
