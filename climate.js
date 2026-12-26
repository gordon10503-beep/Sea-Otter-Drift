import {clamp,ease,mix} from './math.js?v=83'

// A short fictional season. The clock advances only during simulation.
const fronts=['Clear','Rain','Storm','Fog','Snow','Fog']
const modes=['Rain','Storm','Fog','Snow']
export function climate(){
 let elapsed=0,nextSample=0,mode='Auto',target='Clear',age=0,latitude=0,exposure=0
 const start=[0,0,0,0],blend=start.slice()
 const air={name:'Clear',rain:0,snow:0,wind:0,storm:0,mist:0,shade:0,cold:0,
  choose(value){
   if(value===mode||value!=='Auto'&&!fronts.includes(value))return
   // A mode change can keep the same target but change the blend duration.
   mode=value
   for(let i=0;i<4;i++)start[i]=blend[i]
   age=0
  },
  tick(dt,x,z){
   elapsed+=dt
   const auto=fronts[Math.floor(elapsed/42)%fronts.length]
   const wanted=mode==='Auto'?auto:mode
   if(wanted!==target){
    for(let i=0;i<4;i++)start[i]=blend[i]
    target=wanted;age=0
   }
   if(elapsed>=nextSample){
    nextSample=elapsed+.25
    latitude=clamp((-z-18)/62)
    exposure=.55+.45*clamp(Math.hypot(x,z)/58)
   }
   age+=dt
   const u=ease(age/(mode==='Auto'?10:3))
   for(let i=0;i<4;i++)blend[i]=mix(start[i],+(target===modes[i]),u)
   const [rain,storm,fog,snow]=blend
   const k=1-Math.exp(-dt*2)
   air.name=target
   air.storm=storm
   air.cold=mix(air.cold,snow*(.67+.33*latitude),k)
   air.snow=snow
   air.rain=rain*.6+storm
   air.mist=fog+snow*.55+storm*.58+rain*.23
   air.shade=storm*.54+rain*.29+snow*.13+fog*.11
   air.wind=mix(air.wind,(rain*.36+storm+snow*.22)*exposure,k)
   return air
  }
 }
 return air
}

// One indexed mesh, deterministic world-space streaks and flakes. Keep
// the same positions when the photographer changes the viewing direction.
export function showers(Shape){
 const batch=new Shape(),limit=720
 for(let i=0;i<limit;i++){
  const n=4*i,c=i%3?0xe2f3ff:0xfcffff
  for(let j=0;j<4;j++)batch.v(0,0,0,c)
  batch.i.push(n,n+1,n+2,n,n+2,n+3)
 }
 const mesh=batch.mesh(),g=mesh.geometry,p=g.attributes.position
 mesh.visible=false;mesh.frustumCulled=false;mesh.userData.fine=true
 const wrap=(v,l)=>v-l*Math.floor(v/l)
 return (cam,t,air,reduced,under)=>{
  const count=under?0:Math.round((reduced?210:limit)*(air.rain+air.snow))
  mesh.visible=count>0
  if(!count)return
  const {x,y,z}=cam.position,m=cam.matrixWorld.elements
  const flakes=Math.round(count*air.snow/(air.snow+air.rain))
  const height=Math.max(y-6,.09)
  mesh.position.set(x,height,z)
  for(let i=0;i<count;i++){
   const snow=i<flakes
   const phase=i*2.39996,drift=snow?.43:2.1
   const X=wrap(phase*4.14+t*drift+(snow?.28*Math.sin(t+phase):0)-x+9,18)-9
   const Z=wrap(i*6.75487-z+9,18)-9
   const Y=wrap(i*8.137-t*(snow?1.04:10.6)-height,12)
   const w=X*X+Z*Z<1.44?0:(snow?.031:.014)*(1+.24*Math.sin(phase))
   const h=snow?w:.094,dx=snow?0:-.02
   const a=i*4
   p.setXYZ(a,X-w*m[0],Y,Z-w*m[2])
   p.setXYZ(a+1,X+w*m[0],Y,Z+w*m[2])
   p.setXYZ(a+2,X+w*m[0]+dx,Y+2*h,Z+w*m[2])
   p.setXYZ(a+3,X-w*m[0]+dx,Y+2*h,Z-w*m[2])
  }
  g.setDrawRange(0,count*6)
  p.needsUpdate=true
  mesh.updateMatrixWorld()
 }
}
