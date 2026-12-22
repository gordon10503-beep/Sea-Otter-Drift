const clamp=(x,a,b)=>Math.max(a,Math.min(x,b))
export const defaults={look:60,pinch:75,smooth:true,steerDepth:true,turns:false,groupZoom:true,fx:true}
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
  x=clamp(x-dx*.009*gain,-1.25,1.25)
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
