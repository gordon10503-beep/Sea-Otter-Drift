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

// Two fixed buffers keep rain at two triangles per drop. Snow uses a
// six-point silhouette that turns on the camera plane as the flake falls.
export function showers(Shape){
 const limit=720,wrap=(v,l)=>v-l*Math.floor(v/l)
 function batch(snow){
  const shape=new Shape(),stride=snow?13:4
  for(let i=0;i<limit;i++){
   const n=i*stride,c=i%3?0xe2f3ff:0xfcffff
   for(let j=0;j<stride;j++)shape.v(0,0,0,c)
   if(snow)for(let j=0;j<12;j++)shape.i.push(n,n+1+j,n+1+(j+1)%12)
   else shape.i.push(n,n+1,n+2,n,n+2,n+3)
  }
  const mesh=shape.mesh()
  mesh.visible=false;mesh.frustumCulled=false;mesh.userData.fine=true
  return mesh
 }
 const rain=batch(false),snowfall=batch(true)
 const rim=Array.from({length:12},(_,j)=>[Math.cos(j*Math.PI/6),Math.sin(j*Math.PI/6)])
 return (cam,t,air,reduced,under)=>{
  const scale=under?0:reduced?210:limit
  const {x,y,z}=cam.position,m=cam.matrixWorld.elements
  const height=Math.max(y-6,.09)
  for(const mesh of [rain,snowfall]){
   const snow=mesh===snowfall,g=mesh.geometry,p=g.attributes.position
   const count=Math.min(limit,Math.round(scale*(snow?air.snow:air.rain)))
   mesh.visible=count>0
   if(!count)continue
   mesh.position.set(x,height,z)
   for(let i=0;i<count;i++){
    const phase=i*2.39996,drift=snow?.43:2.1
    const X=wrap(phase*4.14+t*drift+(snow?.28*Math.sin(t+phase):0)-x+9,18)-9
    const Z=wrap(i*6.75487-z+9,18)-9
    const Y=wrap(i*8.137-t*(snow?1.04:10.6)-height,12)
    const w=X*X+Z*Z<1.44?0:(snow?.034:.014)*(1+.32*Math.sin(phase))
    if(snow){
     const a=i*13,angle=phase+(reduced?0:t*(i%2?.73:-.51))
     const u=w*Math.cos(angle),v=w*Math.sin(angle)
     p.setXYZ(a,X,Y,Z)
     for(let j=0;j<12;j++){
      const [cx,cy]=rim[j],r=j%2?.46:1
      const dx=(u*cx-v*cy)*r,dy=(v*cx+u*cy)*r
      p.setXYZ(a+1+j,X+dx*m[0]+dy*m[4],Y+dx*m[1]+dy*m[5],Z+dx*m[2]+dy*m[6])
     }
    }else{
     const a=i*4
     p.setXYZ(a,X-w*m[0],Y,Z-w*m[2])
     p.setXYZ(a+1,X+w*m[0],Y,Z+w*m[2])
     p.setXYZ(a+2,X+w*m[0]-.02,Y+.188,Z+w*m[2])
     p.setXYZ(a+3,X-w*m[0]-.02,Y+.188,Z-w*m[2])
    }
   }
   g.setDrawRange(0,count*(snow?36:6))
   p.needsUpdate=true
   mesh.updateMatrixWorld()
  }
 }
}
