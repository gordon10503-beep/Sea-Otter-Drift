import {clamp,ease,mix} from './math.js?v=83'

// A short fictional season. The clock advances only during simulation.
const fronts=['Clear','Rain','Storm','Fog','Snow','Fog']
const modes=['Rain','Storm','Fog','Snow']
export function climate(){
 let elapsed=0,nextSample=0,mode='Auto',target='Clear',age=0,latitude=0,exposure=0
 const start=[0,0,0,0],blend=start.slice()
 const air={name:'Clear',rain:0,fog:0,rainTravel:0,snow:0,wind:0,storm:0,mist:0,shade:0,cold:0,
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
   air.fog=fog
   air.rainTravel+=dt*(1.45+4.6*storm)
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

// Fade each streak along and across its flight. Four indexed vertices per
// drop, with the same depth test as the otter and no depth writes over water.
function rainMaterial(T){
 return new T.ShaderMaterial({
  transparent:true,depthWrite:false,side:T.DoubleSide,forceSinglePass:true,
  vertexShader:`
   varying vec2 streak;
   varying float strength;
   void main(){
    int j=gl_VertexID%4;
    streak=vec2(j==1||j==2?1.:-1.,j>=2?1.:0.);
    vec4 p=modelViewMatrix*vec4(position,1.);
    strength=(.86-.42*smoothstep(2.,11.,-p.z))*smoothstep(.6,1.8,-p.z);
    gl_Position=projectionMatrix*p;
   }`,
  fragmentShader:`
   varying vec2 streak;
   varying float strength;
   void main(){
    float v=streak.y;
    float cap=max(0.,1.-v*9.);
    float edge=1.-smoothstep(.12,1.,length(vec2(streak.x,cap)));
    vec3 tint=mix(vec3(.96,.99,1.),vec3(.56,.78,.94),smoothstep(.08,.55,v));
    gl_FragColor=vec4(tint,strength*edge*(1.-smoothstep(.08,1.,v)));
   }`
 })
}

// Keep two triangles per drop and a separate six-point snow silhouette.
export function showers(Shape,T){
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
 // Independent phases avoid parallel rows of drops across the horizon.
 if(T){
  rain.material=rainMaterial(T)
  rain.renderOrder=2
  rain.layers.set(1)
 }
 const drops=Array.from({length:limit},(_,i)=>{
  const jitter=n=>wrap(Math.sin((i+1)*n)*43758.5453,1)
  return {x:jitter(47)*18,z:jitter(73)*18,y:jitter(31)*8,s:.62+.8*jitter(11)}
 })
 const rim=Array.from({length:12},(_,j)=>[Math.cos(j*Math.PI/6),Math.sin(j*Math.PI/6)])
 return (cam,t,air,reduced,under)=>{
  const scale=under?0:reduced?210:limit
  const {x,y,z}=cam.position,m=cam.matrixWorld.elements
  for(const mesh of [rain,snowfall]){
   const snow=mesh===snowfall,g=mesh.geometry,p=g.attributes.position
   const count=Math.min(limit,Math.round(scale*(snow?air.snow:air.rain)))
   mesh.visible=count>0
   if(!count)continue
   // Keep rain concentrated around a low swimming camera without adding drops.
   const height=Math.max(y-(snow?6:4),.09)
   mesh.position.set(x,height,z)
   for(let i=0;i<count;i++){
    if(snow){
     const phase=i*2.39996
     const X=wrap(phase*4.14+t*.43+.28*Math.sin(t+phase)-x+9,18)-9
     const Z=wrap(i*6.75487-z+9,18)-9
     const Y=wrap(i*8.137-t*1.04-height,12)
     const w=X*X+Z*Z<1.44?0:.034*(1+.32*Math.sin(phase))
     const a=i*13,angle=phase+(reduced?0:t*(i%2?.73:-.51))
     const u=w*Math.cos(angle),v=w*Math.sin(angle)
     p.setXYZ(a,X,Y,Z)
     for(let j=0;j<12;j++){
      const [cx,cy]=rim[j],r=j%2?.46:1
      const dx=(u*cx-v*cy)*r,dy=(v*cx+u*cy)*r
      p.setXYZ(a+1+j,X+dx*m[0]+dy*m[4],Y+dx*m[1]+dy*m[5],Z+dx*m[2]+dy*m[6])
     }
    }else{
     const a=i*4,d=drops[i],storm=air.storm??0
     const X=wrap(d.x+(air.rainTravel??1.45*t)-x+9,18)-9
     const Z=wrap(d.z-z+9,18)-9,speed=9+1.8*d.s
     const Y=wrap(d.y-t*speed-height,8)
     const w=X*X+Z*Z<1.44?0:(T ? .016 : .009)*d.s
     const dx=w*m[0],dz=w*m[2],length=(.21+.15*storm)*d.s
     const tail=X-length*(1.45+4.6*storm)/speed
     p.setXYZ(a,X-dx,Y,Z-dz)
     p.setXYZ(a+1,X+dx,Y,Z+dz)
     p.setXYZ(a+2,tail+dx*.29,Y+length,Z+dz*.29)
     p.setXYZ(a+3,tail-dx*.29,Y+length,Z-dz*.29)
    }
   }
   g.setDrawRange(0,count*(snow?36:6))
   p.needsUpdate=true
   mesh.updateMatrixWorld()
  }
 }
}

// One seamless sky band, sampled twice at different speeds. The texture
// uses its own seed and wraps once per turn, even across the orbit seam.
function bankTexture(){
 const canvas=document.createElement('canvas')
 const w=canvas.width=512,h=canvas.height=128
 const ctx=canvas.getContext('2d'),image=ctx.createImageData(w,h)
 const field=new Float32Array(w*h)
 let seed=9813
 for(let n=8;n<=128;n*=2){
  const grid=Float32Array.from({length:n*(n/2+1)},()=>{
   seed=Math.imul(seed,1664525)+1013904223>>>0
   return seed/4294967296-.5
  })
  for(let j=0;j<h;j++){
   const y=j*n/(2*h),row=Math.floor(y)*n,v=ease(y%1)
   for(let i=0;i<w;i++){
    const x=i*n/w,a=row+Math.floor(x),b=row+(Math.floor(x)+1)%n,u=ease(x%1)
    field[j*w+i]+=mix(mix(grid[a],grid[b],u),mix(grid[a+n],grid[b+n],u),v)*(8/n)**.72
   }
  }
 }
 for(let i=0;i<field.length;i++){
  const y=Math.floor(i/w)/h,shade=clamp(.48+field[i]*.84)
  const k=i*4
  image.data[k]=26+shade*190
  image.data[k+1]=49+shade*182
  image.data[k+2]=78+shade*163
  image.data[k+3]=255*ease(y*4)*ease((1-y)*5)
 }
 ctx.putImageData(image,0,0)
 return canvas
}
let bank
export function overcast(ctx,W,H,horizon,f,angle,time,air){
 const cover=clamp(air.fog+air.rain)
 if(!cover||horizon<0)return
 bank??=bankTexture()
 const turn=Math.PI*2*f
 ctx.save()
 for(let i=0;i<2;i++){
  const height=f*(i?.37:1.14)
  const top=horizon-height*(i?.85:1)
  if(top>H)continue
  const offset=angle*f+time*f*(i?.013:.005)
  ctx.globalAlpha=cover*(i?.24:.39)*(.55+.45*air.storm)
  for(let x=offset-Math.ceil(offset/turn)*turn;x<W;x+=turn)
   ctx.drawImage(bank,x,top,turn,height)
 }
 ctx.restore()
}
