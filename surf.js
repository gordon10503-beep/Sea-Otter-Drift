// Water displaced along the actual curved swim path. All distances in metres.
// One indexed mesh holds the airborne spray and the bubbles below the surface.
import * as T from './three.js'
const {abs,cos,sin,min,max,hypot,exp,PI}=Math
const clip=x=>max(0,min(1,x))
const rand=Math.random

export function makeSurf(scene,solid,wave,grid,base){
 const capacity=264,segments=10,stride=segments*2+3
 const geometry=new T.BufferGeometry(),indices=[]
 const points=new Float32Array(capacity*stride*3),colors=new Float32Array(points.length)
 for(let k=0;k<capacity;k++){
  let a=k*stride
  for(let i=0;i<segments;i++){
   let l=a+2*i,r=a+2*((i+1)%segments)
   indices.push(l,r,l+1,r,r+1,l+1)
  }
  let h=a+segments*2
  indices.push(h,h+1,h+2)
 }
 const set=(name,values)=>geometry.setAttribute(name,new T.BufferAttribute(values,3).setUsage(T.DynamicDrawUsage))
 set('position',points);set('color',colors);geometry.setIndex(indices)
 const spray=new T.Mesh(geometry,solid)
 spray.frustumCulled=false;spray.visible=false;scene.add(spray)
 const particles=Array.from({length:capacity},()=>({end:-1}))
 const rings=Array.from({length:52},()=>({end:-1}))
 let next=0,ring=0,emit=0,nextCrest=0
 function ripple(x,z,t,strength,dx=0,dz=0){
  let q=rings[ring++%rings.length]
  Object.assign(q,{x,z,dx,dz,born:t,end:t+.68+strength*.54,strength,seed:rand()*6.28})
 }
 function bead(x,y,z,vx,vy,vz,r,t,wet){
  const q=particles[next++%capacity]
  Object.assign(q,{x,y,z,vx,vy,vz,r,born:t,end:t+(wet?1.34+rand()*.89:.86),wet})
 }
 // A short fan at the two shoulders and a lower, broader kick at the feet.
 function fan(p,t,s,c,n,power,board,below,offset){
  for(let i=0;i<n;i++){
   const d=i%2?1:-1,lateral=d*((board?.29:.145)+rand()*.086)
   const rear=offset+(rand()-.5)*.32
   let x=p.x+s*rear+c*lateral,z=p.z+c*rear-s*lateral
   const spread=d*(.26+rand()*1.94)*power
   const back=power*(rand()*2.27-.33)
   const r=(.003+rand()**2*.009)*(.61+.52*power)
   if(below){
    bead(x,p.y+(rand()-.5)*.24,z,.44*(c*spread+s*back),.14+rand()*.35,
      .44*(c*back-s*spread),r*2.4,t,true)
   }else{
    bead(x,wave(x,z)+.042,z,c*spread+s*back,(.86+2.21*rand())*power,
      c*back-s*spread,r,t,false)
   }
  }
 }
 function impulse(p,dir,t,board){
  const length=hypot(dir.x,dir.z),s=length?-dir.x/length:0,c=length?-dir.z/length:1
  const below=p.y<-.13
  if(!below)ripple(p.x,p.z,t,1)
  fan(p,t,s,c,32,1.08,board,below,.43)
  fan(p,t,s,c,22,.91,board,below,-.21)
 }
 function move(p,yaw,dt,t,rate,kick,board){
  const below=p.y<-.16,s=sin(yaw),c=cos(yaw)
  if(rate<.23)return
  const intensity=clip(rate*.26)
  if(!below&&t>=nextCrest){
   nextCrest=t+.095-.047*intensity
   const side=board?.29:.15
   const amp=(.24+.29*intensity+.28*kick)*clip(rate)
   for(let d of [-1,1]){
    let x=p.x+s*.26+c*d*side,z=p.z+c*.26-s*d*side
    ripple(x,z,t,amp,c*d*.54+s*.11,-s*d*.54+c*.11)
   }
  }
  emit+=dt*(below?13+20*intensity+110*kick:10+46*intensity+140*kick)*clip(rate*.48)
  const count=Math.floor(emit)
  if(count){
   emit-=count
   fan(p,t,s,c,count,.26+.28*intensity+.43*kick,board,below,rand()<.32?-.25:.41)
  }
 }
 // The sea is a nonuniform grid centred on the player. Disturb only cells
 // reached by an expanding crest, preserving ripples when the swimmer turns.
 function first(x){
  let a=0,b=grid+1
  while(a<b){let m=(a+b)>>1;if(base[m*3]<x)a=m+1;else b=m}
  return a
 }
 function wakes(p,t,attributes){
  const xyz=attributes.position.array,col=attributes.color.array
  for(let q of rings){
   if(t>=q.end)continue
   let age=t-q.born,w=age/(q.end-q.born),power=q.strength*(1-w)**1.6
   let x=q.x+age*q.dx-p.x,z=q.z+age*q.dz-p.z
   let radius=.043+age*(.29+.56*q.strength)
   const width=.066+.054*w,r=radius+width*1.7
   if(abs(x)>5+r||abs(z)>5+r)continue
   const left=first(x-r),right=first(x+r),end=first(z+r)
   for(let j=first(z-r);j<end;j++)for(let i=left;i<right;i++){
    const k=3*(i+(grid+1)*j)
    const dx=base[k]-x,dz=base[k+2]-z
    const offset=(Math.sqrt(dx*dx+dz*dz)-radius)/width
    if(abs(offset)>1.6)continue
    const crest=power*max(0,1-abs(offset))
    const broken=.68+.32*sin(q.seed+dx*26+dz*18+w*7)
    const foam=crest*broken*.75
    xyz[k+1]+=.028*crest-.009*power*max(0,1-abs(offset+.89)*2)
    if(attributes.seaInfo)attributes.seaInfo.array[k/3*2+1]+=foam
    col[k]+=(.91-col[k])*foam
    col[k+1]+=(1-col[k+1])*foam
    col[k+2]+=(.99-col[k+2])*foam
   }
  }
 }
 const unit=Array.from({length:segments},(_,i)=>[cos(2*PI*i/segments),sin(2*PI*i/segments)])
 function draw(t,cam){
  let j=0
  const a=cam.matrixWorld.elements
  for(let q of particles){
   if(t>=q.end)continue
   const u=t-q.born,drift=q.wet?(1-exp(-4*u))*.25:u
   const x=q.x+q.vx*drift,z=q.z+q.vz*drift
   const y=q.y+q.vy*u+(q.wet?.076*u*u:-4.905*u*u)
   if(q.wet?y>-.01:y<wave(x,z)-.015){q.end=-1;continue}
   // Keep the bubble centres transparent and the reflected sky on the upper rim.
   // Fade droplets falling directly past a close chase camera.
   const lens=clip(((a[12]-x)*a[8]+(a[13]-y)*a[9]+(a[14]-z)*a[10]-.2)*1.45)
   if(!lens)continue
   const size=lens*q.r*clip((q.end-t)*4),ratio=q.wet?.93+.08*cos(u*9):1.05+.26*abs(q.vy-9.81*u)
   function vertex(h,v,brightness){
    h*=size;v*=size*ratio
    points[j]=x+h*a[0]+v*a[4];points[j+1]=y+h*a[1]+v*a[5];points[j+2]=z+h*a[2]+v*a[6]
    colors[j]=brightness*(q.wet?.75:.89);colors[j+1]=brightness*.98;colors[j+2]=brightness
    j+=3
   }
   for(const [h,v] of unit){
    let sun=.83+.23*v-.17*h
    vertex(h,v,sun)
    let inner=q.wet?.79:.35
    vertex(h*inner,v*inner,q.wet?.61+.16*v:.88)
   }
   vertex(-.72,.27,1.24);vertex(-.11,.71,1.2);vertex(-.24,.31,1.16)
  }
  spray.visible=j>0
  if(j){
   geometry.setDrawRange(0,j/(3*stride)*(segments*6+3))
   geometry.attributes.position.needsUpdate=geometry.attributes.color.needsUpdate=true
   // The mesh contains world coordinates that move beyond the first computed bounds.
   geometry.boundingSphere=null
  }
 }
 // A collar of droplets thrown outward from the rolling shoulders.
 function shake(p,yaw,t,size){
  const wet=p.y<-.14
  if(!wet)ripple(p.x,p.z,t,.48*size)
  for(let i=0;i<26;i++){
   const angle=i*2.4,side=cos(angle)*size,back=(sin(angle)*.34-.12)*size
   const x=p.x+cos(yaw)*side*.16+sin(yaw)*back,z=p.z-sin(yaw)*side*.16+cos(yaw)*back
   const speed=(.58+rand()*1.25)*size
   bead(x,wet?p.y+.06:wave(x,z)+.064,z,(x-p.x)*speed*4,wet?.18+.45*rand():1.18+rand()*1.44,(z-p.z)*speed*3,(.01+rand()*.018)*size,t,wet)
  }
 }
 return {impulse,move,draw,wakes,first,shake}
}

// A repeating patch of short waves. Red and green encode the slope. Trace a
// ray from each sample to a virtual bottom. Where rays converge the blue
// channel lights up, forming fine connected caustics without screen effects.
export function waveField(){
 const n=256,texels=new Uint8Array(n*n*4),height=new Float32Array(n*n)
 const rays=new Float32Array(n*n)
 const id=(x,y)=>(x&255)+((y&255)<<8)
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){
  const u=x*PI/128,v=y*PI/128,i=id(x,y)
  const a=u+.087*sin(3*v+2*u)+.046*cos(5*v-4*u)
  const b=v+.064*cos(u*4-v*2)+.032*sin(u*6+v*3)
  height[i]=sin(4*a+3*b)+.64*sin(5*a-7*b)+.22*cos(13*a+b)+.38*cos(3*a+11*b)+.09*sin(16*b-7*a)
 }
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){
  let i=4*id(x,y)
  const dx=height[id(x+1,y)]-height[id(x-1,y)],dy=height[id(x,y+1)]-height[id(x,y-1)]
  texels[i]=255*clip(.5+dx*.338)
  texels[i+1]=255*clip(.5+dy*.338)
  texels[i+3]=255*clip(.5+height[id(x,y)]*.202)
  for(let j=0;j<2;j++)for(let k=0;k<2;k++){
   const px=x+j*.5+6.1*dx,py=y+k*.5+6.1*dy
   const u=Math.floor(px),v=Math.floor(py),a=px-u,b=py-v
   rays[id(u,v)]+=(1-a)*(1-b);rays[id(u+1,v)]+=a*(1-b)
   rays[id(u,v+1)]+=(1-a)*b;rays[id(u+1,v+1)]+=a*b
  }
 }
 for(let i=0;i<rays.length;i++)texels[4*i+2]=255*clip((rays[i]-2.46)*.060)
 const texture=new T.DataTexture(texels,n,n,T.RGBAFormat)
 texture.wrapS=texture.wrapT=T.RepeatWrapping
 texture.generateMipmaps=true;texture.minFilter=T.LinearMipmapLinearFilter
 texture.magFilter=T.LinearFilter;texture.needsUpdate=true
 return {texture,texels}
}
