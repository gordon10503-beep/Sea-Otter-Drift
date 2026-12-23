const clamp=(x,a,b)=>Math.max(a,Math.min(x,b))
export const defaults={look:60,pinch:75,invertX:false,smooth:true,steerDepth:true,turns:false,groupZoom:true,fx:true}
export function preferences(raw){
 const settings={...defaults}
 try{
  const saved=JSON.parse(raw)
  for(const key in defaults){
   const v=saved?.[key]
   if(typeof v!==typeof defaults[key])continue
   settings[key]=typeof v==='boolean'?v:clamp(Math.round(v),20,120)
  }
 }catch{}
 return settings
}

// Track only pointers that started on the water. Taps and pinches don't
// take over the current orbit, and releasing a pinch starts a fresh drag.
export function gestures(settings,rotate,zoom){
 const fingers=new Map()
 let dragging=false,x=0,y=0
 function reset(){fingers.clear();dragging=false;x=y=0}
 function end(e){
  if(fingers.delete(e.pointerId))dragging=false
 }
 function move(e){
  const id=e.pointerId,b=[e.clientX,e.clientY]
  if(e.type==='pointerdown'){
   if(fingers.size<2){fingers.set(id,b);dragging=false;x=y=0}
   return
  }
  const a=fingers.get(id)
  if(!a)return
  const dx=b[0]-a[0],dy=b[1]-a[1],d=Math.hypot(dx,dy)
  if(fingers.size===2){
   const p=[...fingers.values()].find(v=>v!==a)
   fingers.set(id,b)
   const before=Math.hypot(p[0]-a[0],p[1]-a[1]),after=Math.hypot(p[0]-b[0],p[1]-b[1])
   if(Math.min(before,after)>32&&d>0)zoom(clamp(Math.log(before/after),-.22,.22)*settings.pinch/100)
   return
  }
  if(!dragging&&d<4)return
  fingers.set(id,b)
  dragging=true
  const gain=settings.look/100*Math.min(1,90/Math.max(1,d))
  x=clamp(x-dx*.009*gain*(settings.invertX?-1:1),-1.25,1.25)
  y=clamp(y+dy*.006*gain,-.85,.85)
 }
 function tick(dt){
  if(!x&&!y)return
  const fraction=settings.smooth?1-Math.exp(-dt*24):1
  const k=Math.min(fraction,dt*9/Math.hypot(x,y))
  rotate(x*k,y*k)
  x*=1-k;y*=1-k
  if(Math.abs(x)+Math.abs(y)<.0001)x=y=0
 }
 return {move,end,reset,tick}
}

// Unit positions are in camera space. If the pursuer is behind the lens,
// steer around the horizon rather than inverting a negative projection.
export function signalPoint(local,projected,aspect,bearing){
 const x=projected.x,y=projected.y
 if(local.z<-.05&&Math.abs(x)<.88&&y>-.73&&y<.74)
  return {x,y:y+.055,turn:0,onScreen:true}
 let dx=local.x/aspect,dy=local.y
 if(local.z>=-.05){
  dx=Math.sin(bearing)/aspect
  dy=Math.cos(bearing)
 }
 if(Math.abs(dx)+Math.abs(dy)<1e-6)dy=-1
 const k=1/Math.max(Math.abs(dx)/.88,dy/.69,-dy/.59)
 return {x:dx*k,y:dy*k,turn:Math.atan2(-dx*aspect,-dy),onScreen:false}
}

// Forward follows deliberate look input. Ignore the normal downward framing
// angle and automatic camera tilts. Depth buttons take priority over pitch.
export function swimVector(x,z,h,bearing,pitch,y=0){
 const m=Math.hypot(x,z)
 if(m<.06)return [0,h,0]
 // Ease in 15% extra pitch response over the first metre underwater.
 // Cap at straight up/down so a steep look never reverses forward input.
 const gain=1.14*(1+.15*Math.min(1,Math.max(0,-y)))
 const tilt=y>-.12||h||z>=0?0:Math.sign(pitch)*Math.min(Math.PI/2,Math.max(0,Math.abs(pitch)-.26)*gain)
 const f=z*Math.cos(tilt),k=1/Math.max(1,m)
 return [(x*Math.cos(bearing)+f*Math.sin(bearing))*k,h||z*Math.sin(tilt)*k,(f*Math.cos(bearing)-x*Math.sin(bearing))*k]
}
export function immersion(y){
 const t=Math.min(1,Math.max(0,.5-y/.48))
 return t*t*(3-2*t)
}

// Keep small, persistent corrections separate from the player's orbit.
// The probe returns the safe distance along an azimuth and elevation.
export function followLens(){
 let side=0,lift=0,hold=0,recheck=0,goal=0,up=0
 function reset(){side=lift=hold=recheck=goal=up=0}
 function solve(dt,want,pitch,upper,probe,previous,manual=false){
  if(manual){
   // A drag owns both axes. Only shorten the boom, never counter-rotate.
   reset()
   const clear=probe(0,pitch)
   const distance=Math.max(Math.min(want,1.42),clear)
   const rate=distance<previous?12:3.6
   const arm=previous?previous+(distance-previous)*(1-Math.exp(-rate*dt)):distance
   return {side:0,angle:pitch,arm}
  }
  const limit=x=>clamp(x,-1.48,upper)
  const base=limit(pitch),direct=probe(0,base)
  const threshold=Math.min(3.8,want*.84)
  recheck-=dt
  if(direct>=threshold){
   hold-=dt
   if(hold<=0)goal=up=0
  }else if(recheck<=0){
   hold=.32;recheck=.115
   const sign=side<0?-1:1
   let best=direct
   goal=up=0
   // Try lifting first to retain the player's heading at shelves.
   for(const [turn,tilt] of [[0,.36],[0,.76],[0,-.37],[.52,.12],[-.52,.12],[.96,.16],[-.96,.16],[1.48,.28],[-1.48,.28],[2.1,.12],[-2.1,.12],[0,1.28]]){
    const a=limit(base+tilt),delta=turn*sign
    if(!turn&&a===base)continue
    const score=probe(delta,a)-Math.abs(delta-side)*.34-Math.abs(a-base-lift)*.22
    if(score>best+.08){best=score;goal=delta;up=a-base}
    if(best>=want-.18)break
   }
  }
  const step=(delta,rate)=>clamp(delta*(1-Math.exp(-8*dt)),-rate*dt,rate*dt)
  side+=step(goal-side,2.9);lift+=step(up-lift,2.2)
  if(Math.abs(side)<.001&&!goal)side=0
  if(Math.abs(lift)<.001&&!up)lift=0
  const angle=limit(base+lift)
  const safe=side||lift?probe(side,angle):direct
  // Preserve headroom even inside a narrow opening. The foreground mask
  // covers the few frames when the lens must pass through a solid object.
  const distance=Math.max(Math.min(1.48,want),safe)
  const arm=previous?Math.min(want,previous+(distance-previous)*(1-Math.exp(-dt*(distance<previous?14:4)))):distance
  return {side,angle,arm}
 }
 return {solve,reset}
}
