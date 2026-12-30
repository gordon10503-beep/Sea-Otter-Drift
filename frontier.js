import {clamp,ease,V} from './math.js?v=83'

export const winterNote={
 id:'winter',kind:'History',title:'A little window',x:7,z:-108,
 goal:'Beyond Lantern Gate, break a floe in Snow. Dash through thin ice or Knock twice on thick ice.',
 text:'Hana’s winter notebook · “Father drew a circle on the ice each morning. Inside it, two noses. Then one. For years I left the circle empty.” Today a small wet paw has smudged the pencil.'
}

// Two pockets behind the headlands. Leave the centre channel and the tour open.
const sites=[[7,-108,1.65],[4.8,-105.7,1.12],[10.2,-109,1.39],[7.8,-111.2,1.24],
 [4.5,-110.2,1.06],[12.9,-108.5,.96],[-6,-106.4,1.43],[-8.6,-108.7,1.74],
 [-11.7,-109.4,1.08],[-5.7,-110.7,1.19],[-4.1,-108.4,.78]]
export function inWinterBay(p){
 return p.y>=-.5&&sites.some(([x,z,r])=>Math.hypot(p.x-x,p.z-z)<r+1.6)
}

const {sin,cos,hypot,atan2,PI,exp}=Math
const step=PI/6
function contour(seed){
 return Array.from({length:12},(_,i)=>{
  const a=i*step+seed,r=.94+.06*sin(17*i+seed)
  return [cos(a)*r,sin(a)*r]
 })
}

// The raised icy lip, pale faceted top and deep blue underside are shared by
// the sheet and the separated wedges. Each outline surrounds its local origin.
function slab(Shape,rim){
 const g=new Shape()
 for(let i=0;i<rim.length;i++){
  const [x,z]=rim[i],[u,v]=rim[(i+1)%rim.length]
  const a=[x,1,z],b=[u,1,v],c=[u,-1,v],d=[x,-1,z]
  g.tri([0,1,0],b,a,[0xc7ebf3,0xd4f1f6,0xcceff7][i%3])
  g.tri(a,b,c,0x80c9df);g.tri(c,d,a,0x65b6d4)
  g.tri([0,-1,0],d,c,0x519cbd)
  g.tri(a,b,[x*.91,1.012,z*.91],0xfaffff)
 }
 return g
}

// Hit the actual polygon edge, then cut from that point into a common
// junction. The six paths are also the boundaries of the moving ice.
function fracture(f,heading){
 const rim=f.rim
 const start=Math.floor((heading-f.x)/step)
 const index=(start%12+12)%12
 const cross=([x,z])=>cos(heading)*z-sin(heading)*x
 const a=cross(rim[index]),b=cross(rim[(index+1)%12])
 const u=clamp(a/(a-b))
 const cx=.15*cos(heading)+.1*sin(f.x),cz=.15*sin(heading)+.1*cos(f.z)
 return Array.from({length:6},(_,i)=>{
  const k=(index+2*i)%12,[x,z]=rim[k],p=rim[(k+1)%12],q=rim[(k+2)%12]
  const along=i?.5+.44*sin(5*f.x+1.8*i):u
  const dx=x+along*(p[0]-x)-cx,dz=z+along*(p[1]-z)-cz
  const path=Array.from({length:6},(_,j)=>{
   const bend=j>0&&j<5?.051*sin(i*1.9+j*8.8+f.z):0
   return [cx+dx*j/5-dz*bend,cz+dz*j/5+dx*bend]
  })
  return {path,p,q,edge:[p[0]-x,p[1]-z]}
 })
}

// The first five segments run inward. Then each ring of tips advances
// together. Draw ranges work on the software renderer and on WebGL.
function fissures(Shape,rays){
 const g=new Shape()
 function segment([x,z],[u,v],w){
  const k=w/hypot(u-x,v-z),a=(v-z)*k,b=(x-u)*k
  for(const h of [1.038,-1.038]){
   const l=[x-a,h,z-b],r=[x+a,h,z+b],t=[u+a*.8,h,v+b*.8],s=[u-a*.8,h,v-b*.8]
   g.tri(l,r,t,0x1c5e83);g.tri(t,s,l,0x347298)
   g.tri(r,t,[x+2*a,h,z+2*b],0xfaffff)
  }
 }
 // At water level, show the seam turning down the vertical face too.
 function edge({path,edge:[u,v]}){
  const [x,z]=path[5],len=hypot(u,v)
  const tip=(h,d)=>[x+(u*d+.005*v)/len,h,z+(v*d-.005*u)/len]
  const cut=(a,b,w,h)=>{
   const l=tip(a,w-.016),r=tip(a,w+.016),t=tip(b,h+.012),s=tip(b,h-.012)
   g.tri(l,r,t,0x215878);g.tri(t,s,l,0x276988)
   g.tri(r,t,tip(a,w+.031),0xedfaff)
  }
  cut(1.018,.16,0,.012)
  cut(.16,-1.018,.012,-.008)
 }
 const first=rays[0].path
 for(let j=5;j>0;j--){
  segment(first[j],first[j-1],.017)
  if(j===5)edge(rays[0])
 }
 for(let j=0;j<5;j++)for(const ray of rays.slice(1)){
  const {path}=ray
  segment(path[j],path[j+1],.016-.001*j)
  if(j===4)edge(ray)
  if(j===2){
   const [x,z]=path[j+1],[a,b]=path[j]
   segment([x,z],[x+(x-a)*.5+z-b,z+(z-b)*.5-x+a],.008)
  }
 }
 return g
}

// Every cut has identical topology. Retain both attributes and indices
// across hits, including when a different floe reuses the same pieces.
function reuse(mesh,shape){
 if(!mesh)return shape.mesh()
 const g=mesh.geometry,{position,color}=g.attributes
 position.array.set(shape.p);position.needsUpdate=true
 color.array.set(shape.c);color.needsUpdate=true
 g.computeBoundingSphere()
 return mesh
}

function posePiece(c,t){
 const {mesh,quiet,i}=c,age=Math.max(0,t-c.start)
 mesh.visible=age<c.life
 if(!mesh.visible)return
 const spread=quiet?1:1-exp(-c.speed*(age+c.lead))
 const melt=ease((c.life-age)/1.36)
 const arc=quiet?0:Math.max(0,age*(c.lift-4.9*age))
 const rock=quiet?0:sin(age*13)*exp(-2.9*age)
 const drift=quiet?0:1-exp(-.8*age)
 const bob=quiet?0:.032*spread*sin(age*3+i)
 mesh.position.set(c.x+c.dx*spread+.21*drift,c.y+arc+bob+.046*rock,c.z+c.dz*spread)
 mesh.rotation.set(-c.nz*rock*.78,drift*c.spin,c.nx*rock*.78+bob*2)
 const r=c.radius*(1-c.shrink*spread)*melt
 mesh.scale.set(r,c.height*(1-.48*spread)*melt,r)
}

export function frontier({Shape,onBreak,onWake,reduced=()=>false}){
 const floes=sites.map(([x,z,r],i)=>({x,z,r,delay:i%4*.075,growth:0,size:0,broken:0,split:false}))
 const chips=[]
 let snow=0
 function tick(dt,fall,p,t){
  // Use the snow front at the site, independent of the player's latitude.
  if(!fall&&!snow&&!chips.some(c=>c.mesh.visible)&&!floes.some(f=>f.broken))return
  snow=clamp(snow+dt*(fall-.54)*.24)
  for(const f of floes){
   f.broken=Math.max(0,f.broken-dt)
   const near=hypot(p.x-f.x,p.z-f.z)
   const limit=clamp((snow-f.delay)*1.35)
   const growth=Math.min(limit,f.growth+dt*.18)
   if(!f.broken&&(p.y<-.34||near>f.r*growth+.36||growth<f.growth))f.growth=growth
   if(f.growth<.1)f.split=false
   f.size=f.r*f.growth
   const deep=f.r>1.2&&f.growth>.74
   f.thick=deep&&!f.split
   const visible=f.size>.16&&near<55
   if(visible&&!f.mesh){
    f.rim=contour(f.x)
    f.mesh=slab(Shape,f.rim).mesh()
    f.rays=fracture(f,f.z)
    f.lines=fissures(Shape,f.rays).mesh(f.mesh)
    f.mesh.position.set(f.x,0,f.z)
   }
   if(!f.mesh)continue
   f.mesh.visible=visible
   if(!visible)continue
   f.mesh.position.y=.03+.016*sin(t*1.7+f.x)
   f.mesh.scale.set(f.size,deep?.158:.068,f.size)
   f.lines.visible=!f.thick
   const age=f.split&&!reduced()?Math.max(0,t-f.cracked):3
   const recoil=age<1?.036*sin(20*age)*exp(-5*age):0
   f.mesh.rotation.set(recoil*(f.nz||0),0,-recoil*(f.nx||0))
   // Each segment or edge consumes 18 indices. Six reach the junction.
   const lines=f.lines.geometry,segments=lines.index.count/18
   const progress=age<.1?6*age/.1:6+(segments-6)*clamp((age-.1)/.22)
   lines.setDrawRange(0,18*Math.max(2,Math.ceil(progress)))
  }
  for(const c of chips)if(c.mesh.visible)posePiece(c,t)
 }
 // Keep existing traffic paths intact. Only the player earns the notebook.
 function dip(p){
  if(!snow||p.z> -101)return 0
  let depth=0
  for(const f of floes)if(f.size>.16){
   depth=Math.max(depth,clamp((f.size+1.45-hypot(p.x-f.x,p.z-f.z))*.84))
  }
  return depth
 }
 function clearPath(p,r,t){
  if(!snow||p.z> -101||p.y<-.4)return
  for(const f of floes){
   if(f.size&&hypot(p.x-f.x,p.z-f.z)<f.size+r){
    smash(f,t,p,'wake')
   }
  }
 }
 function smash(f,t,point,kind){
  if(!f.size)return
  const radius=f.size,quiet=reduced(),wake=kind==='wake'
  const visible=f.mesh?.visible&&radius>.16
  const direction=kind==='rise'?V(0,1,0):V(f.x-point.x,0,f.z-point.z).normalize()
  // Collision opens immediately, even when the visual pieces are still moving.
  f.size=f.growth=0;f.broken=wake?5:18
  if(visible){
   if(wake&&!f.split)f.rays=fracture(f,atan2(point.z-f.z,point.x-f.x))
   f.mesh.visible=false
   // Keep up to three overlapping impacts, reusing the oldest burst first.
   let slot=chips.findIndex((c,i)=>i%6===0&&t-c.start>=4.4)
   if(slot<0)slot=chips.length
   if(slot>=18)slot=[0,6,12].sort((a,b)=>chips[a].start-chips[b].start)[0]
   for(let i=0;i<6;i++){
    const {path,p,q}=f.rays[i],next=f.rays[(i+1)%6].path
    const ring=[...path,p,q,...next.slice(1).reverse()]
    const x=(path[5][0]+next[5][0]+p[0]+q[0])*.16+path[0][0]*.36
    const z=(path[5][1]+next[5][1]+p[1]+q[1])*.16+path[0][1]*.36
    const len=hypot(x,z)
    const c=chips[slot+i]??={i}
    c.mesh=reuse(c.mesh,slab(Shape,ring.map(([u,v])=>[u-x,v-z])))
    c.x=f.x+x*radius;c.y=f.mesh.position.y;c.z=f.z+z*radius
    c.nx=x/len;c.nz=z/len
    const push=quiet?.31:.43+.19*sin(i*4+f.z)
    c.dx=push*c.nx+direction.x*.25;c.dz=push*c.nz+direction.z*.25
    c.lift=(kind==='rise'?2.45:1.76)+.44*sin(i*3.55)
    c.speed=5.6+1.3*cos(5*i+f.x);c.spin=1.28*sin(i*7+f.x)
    c.shrink=.41+.14*sin(i*8.1+f.z)
    c.quiet=quiet;c.height=f.mesh.scale.y;c.radius=radius
    c.start=t;c.lead=kind==='knock'||wake?0:.18;c.life=3.8+.48*cos(i*4.7)
    posePiece(c,t)
   }
  }
  if(wake){
   if(visible)onWake?.(V(f.x,.03,f.z).addScaledVector(direction,-radius),direction)
  }else onBreak(V(point.x,.03,point.z),direction,kind)
 }
 function target(p){
  if(p.y<-.32||p.z> -102)return
  let best=1.14,hit
  for(const f of floes){
   if(f.size<=.16)continue
   const x=f.x-p.x,z=f.z-p.z,d=hypot(x,z),gap=d-f.size
   if(!d||gap>=best)continue
   best=gap
   hit={kind:'ice',floe:f,point:V(p.x+x*gap/d,.05,p.z+z*gap/d)}
  }
  return hit
 }
 function strike(f,t,point=V(f.x,.05,f.z+f.size)){
  if(f.thick){
   f.split=true;f.thick=false;f.cracked=t
   const heading=atan2(point.z-f.z,point.x-f.x)
   f.nx=cos(heading);f.nz=sin(heading)
   if(f.mesh){
    f.rays=fracture(f,heading)
    reuse(f.lines,fissures(Shape,f.rays))
    f.lines.visible=true
    f.lines.geometry.setDrawRange(0,reduced()?f.lines.geometry.index.count:36)
   }
   return false
  }
  smash(f,t,point,'knock');return true
 }
 function resolve(p,v,previousY,dash,t){
  if(p.y<-.32||p.z> -102)return
  for(const f of floes){
   if(f.size<=.16)continue
   const x=p.x-f.x,z=p.z-f.z,d=hypot(x,z)
   if(d>=f.size+.28)continue
   // Always punch out from below, even without a stone.
   if(previousY<-.32||!d||dash&&!f.thick){smash(f,t,p,previousY<-.32||!d?'rise':'dash');continue}
   const k=(f.size+.28-d)/d,into=Math.min(0,(x*v.x+z*v.z)/(d*d))
   p.x+=k*x;p.z+=k*z;v.x-=into*x;v.z-=into*z
  }
 }
 return {tick,target,strike,resolve,dip,clearPath,get snow(){return snow}}
}
