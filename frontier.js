import {clamp,V} from './math.js?v=83'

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

function plate(Shape,seed){
 const g=new Shape(),rim=[]
 for(let i=0;i<10;i++){
  const a=i*Math.PI/5+seed,r=.93+.07*Math.sin(17*i+seed)
  rim.push([Math.cos(a)*r,Math.sin(a)*r])
 }
 for(let i=0;i<10;i++){
  const [x,z]=rim[i],[u,v]=rim[(i+1)%10]
  const a=[x,1,z],b=[u,1,v],c=[u,-1,v],d=[x,-1,z]
  g.tri([0,1,0],b,a,[0xc7ebf3,0xd4f1f6,0xcceff7][i%3])
  g.tri(a,b,c,0x80c9df);g.tri(c,d,a,0x65b6d4)
  g.tri([0,-1,0],d,c,0x519cbd)
  g.tri(a,b,[x*.92,1.012,z*.92],0xfaffff)
 }
 return g.mesh()
}
function cracks(Shape){
 const g=new Shape()
 for(const a of [0,2.1,4.6]){
  let last=[0,1.024,0]
  for(let i=1;i<=5;i++){
   const t=a+.14*Math.sin(4*i+a),x=.17*i*Math.cos(t),z=.17*i*Math.sin(t)
   const next=[x,1.024,z]
   g.tri(last,next,[x-.04*Math.sin(t),1.024,z+.04*Math.cos(t)],0x316b91)
   last=next
  }
 }
 return g.mesh()
}

export function frontier({Shape,onBreak}){
 const floes=sites.map(([x,z,r],i)=>({x,z,r,delay:i%4*.075,growth:0,size:0,broken:0,split:false}))
 const chips=[]
 let snow=0
 function tick(dt,fall,p,t){
  // Use the snow front at the site, independent of the player's latitude.
  if(!fall&&!snow&&!chips.some(c=>c.visible)&&!floes.some(f=>f.broken))return
  snow=clamp(snow+dt*(fall-.54)*.24)
  for(const f of floes){
   f.broken=Math.max(0,f.broken-dt)
   const near=Math.hypot(p.x-f.x,p.z-f.z)
   const limit=clamp((snow-f.delay)*1.35)
   const growth=Math.min(limit,f.growth+dt*.18)
   if(!f.broken&&(p.y<-.34||near>f.r*growth+.36||growth<f.growth))f.growth=growth
   if(f.growth<.1)f.split=false
   f.size=f.r*f.growth
   f.thick=f.r>1.2&&f.growth>.74&&!f.split
   const visible=f.size>.16&&near<55
   if(visible&&!f.mesh){
    f.mesh=plate(Shape,f.x)
    f.lines=cracks(Shape)
    f.mesh.add(f.lines)
    f.mesh.position.set(f.x,0,f.z)
    f.lines.rotation.y=f.z
   }
   if(!f.mesh)continue
   f.mesh.visible=visible
   if(!visible)continue
   f.mesh.position.y=.03+.016*Math.sin(t*1.7+f.x)
   f.mesh.scale.set(f.size,f.thick?.158:.068,f.size)
   f.lines.visible=!f.thick
  }
  for(const c of chips){
   if(!c.visible)continue
   const age=t-c.start
   c.visible=age<4
   c.position.x+=c.dx*dt;c.position.z+=c.dz*dt
   c.position.y=.046+.04*Math.sin(t*3+c.dx)+Math.max(0,age*(1.5-3*age))
   c.rotation.y+=dt*c.dx
   const r=.23*clamp(4-age)
   c.scale.set(r,.22*r,r*(.46+.42*Math.abs(c.dx)))
  }
 }
 // Keep existing traffic paths intact. Only the player earns the notebook.
 function dip(p){
  if(!snow||p.z> -101)return 0
  let depth=0
  for(const f of floes)if(f.size>.16){
   depth=Math.max(depth,clamp((f.size+1.45-Math.hypot(p.x-f.x,p.z-f.z))*.84))
  }
  return depth
 }
 function clearPath(p,r){
  if(!snow||p.z> -101||p.y<-.4)return
  for(const f of floes){
   if(f.size&&Math.hypot(p.x-f.x,p.z-f.z)<f.size+r){
    f.growth=f.size=0;f.broken=5
    if(f.mesh)f.mesh.visible=false
   }
  }
 }
 function smash(f,t){
  if(!f.size)return
  f.size=f.growth=0;f.broken=18
  if(f.mesh)f.mesh.visible=false
  for(let i=0;i<6;i++){
   const a=i*1.047+f.x+.19*Math.sin(i*4),c=chips[i]??=plate(Shape,a)
   c.dx=(.38+.14*Math.sin(i))*Math.cos(a);c.dz=.47*Math.sin(a)
   c.start=t;c.visible=true;c.scale.set(.23,.08,.15)
   c.position.set(f.x+c.dx,.06,f.z+c.dz)
  }
  onBreak()
 }
 function target(p){
  if(p.y<-.32||p.z> -102)return
  let best=1.14,hit
  for(const f of floes){
   if(f.size<=.16)continue
   const x=f.x-p.x,z=f.z-p.z,d=Math.hypot(x,z),gap=d-f.size
   if(!d||gap>=best)continue
   best=gap
   hit={kind:'ice',floe:f,point:V(p.x+x*gap/d,.05,p.z+z*gap/d)}
  }
  return hit
 }
 function strike(f,t){
  if(f.thick){f.split=true;f.thick=false;return false}
  smash(f,t);return true
 }
 function resolve(p,v,previousY,dash,t){
  if(p.y<-.32||p.z> -102)return
  for(const f of floes){
   if(f.size<=.16)continue
   const x=p.x-f.x,z=p.z-f.z,d=Math.hypot(x,z)
   if(d>=f.size+.28)continue
   // Always punch out from below, even without a stone.
   if(previousY<-.32||!d||dash&&!f.thick){smash(f,t);continue}
   const k=(f.size+.28-d)/d,into=Math.min(0,(x*v.x+z*v.z)/(d*d))
   p.x+=k*x;p.z+=k*z;v.x-=into*x;v.z-=into*z
  }
 }
 return {tick,target,strike,resolve,dip,clearPath,get snow(){return snow}}
}
