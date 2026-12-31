import {shelfLife} from './shelfLife.js?v=451'
import {slots,readSave,writeSave} from './saves.js?v=82'
// Otter Drift · Lantern Gardens. Distances in metres. All three currents
// work in either direction and can be entered at any of their four lights.
// Surveyed lanes, with seven metres of open water beyond both ends.
export const gardens=[
 ['Lantern Arcade',3,17],['Fan Coral Grove',-48,19],['Moonfish Steps',51,24]
]
const paths=[
 [[8,5],[3,12],[1,21],[5,30]],
 [[-55,8],[-53,16],[-43,20],[-41,30]],
 [[40,26],[47,21],[56,22],[62,30]]
]
export const courses=gardens.map(([name],i)=>({
 name,done:false,rings:paths[i].map(([x,z],j,path)=>{
  const a=path[Math.max(0,j-1)],b=path[Math.min(3,j+1)]
  const angle=Math.atan2(b[0]-a[0],b[1]-a[1])
  return {x,y:[-5,-6,-5.5,-6.5][j],z,angle,id:'ring'+i+j,kind:'place',name:name+' '+(j+1)}
 })
}))
export function laneDistance(x,z){
 let best=Infinity
 for(const {rings} of courses)for(let j=0;j<3;j++){
  const a=rings[j],b=rings[j+1],dx=b.x-a.x,dz=b.z-a.z,L=Math.hypot(dx,dz)
  const t=Math.max(j?0:-7/L,Math.min(j===2?1+7/L:1,((x-a.x)*dx+(z-a.z)*dz)/(L*L)))
  best=Math.min(best,(x-a.x-t*dx)**2+(z-a.z-t*dz)**2)
 }
 return Math.sqrt(best)
}
export function gateExit(rings,j,vx,vz){
 const g=rings[j],x=Math.sin(g.angle),z=Math.cos(g.angle)
 const d=vx*x+vz*z<0?-1:1
 return rings[j+d]||{x:g.x+8*x*d,y:g.y,z:g.z+8*z*d}
}
try{
 const saved=readSave(slots.trails)
 for(const c of courses)c.done=!!saved?.includes(c.name)
}catch{}
export function circuit(){
 const lit=new Set()
 let reset=0
 return (id,t)=>{
  if(reset&&t>=reset){lit.clear();reset=0}
  if(id==null||lit.has(id))return 0
  lit.add(id)
  if(lit.size===4)reset=t+45
  return lit.size
 }
}
export function depths({Shape,beam,coast,floor,tint,T,award,reduced=()=>false}){
 const {sin,cos,PI,hypot}=Math,tau=2*PI
 const brass=0xf8b544,ink=0x235461,stone=0x41848a,lit=[1.85,1.58,.53]
 const lights=[],schools=[],drifters=[]
 function submerged(m){
  m.layers.set(1);m.visible=false;m.userData.submerged=true
  return m
 }
 const put=g=>submerged(g.mesh())
 function ring(g,x,y,z,r,w,c){
  g.geom(new T.TorusGeometry(r,w,5,36),x,y,z,c)
 }
 // Patinated ribs and a lantern room on a fluted stone base
 function tower(g,x,z,top,r,low){
  g.pole(x,(low+top)/2,z,r*1.23,top-low,ink,r,12)
  for(let j=0;j<8;j++){
   const a=j*PI/4
   g.pole(x+r*cos(a),(low+top)/2,z+r*sin(a),r*.19,top-low,stone,.09,5)
  }
  for(const dy of [-1.4,-.23,0,1.04]){
   g.pole(x,top+dy,z,r*1.36,.155,dy===0||dy===-1.4?stone:brass,r*1.36,12)
  }
  g.pole(x,top+.5,z,r*.82,1,lit,r*.82,10)
  for(let j=0;j<6;j++)g.pole(x+r*cos(j*PI/3),top+.5,z+r*sin(j*PI/3),.062,1,ink,.065,5)
  for(const d of [-1,1])g.pole(x,top+.5+.34*d,z,r*1.04,.052,brass,r*1.04,10)
  g.ball(x,top+1.08,z,r*1.3,.82*r,r*1.3,0x248381)
  g.pole(x,top+1.55,z,.14,.84,brass,.014,6)
 }
 function build([name,cx,z],k){
  const g=new Shape(),touch=circuit(),gates=[]
  for(let j=0;j<4;j++){
   const {x,y,z:Z,angle}=courses[k].rings[j],start=g.p.length
   const C=cos(angle),S=sin(angle)
   for(const d of [-1,1]){
    const X=x+3.65*d,low=floor(x+3.65*d*C,Z-3.65*d*S)-.94
    if(k===0||j===0||j===3)tower(g,X,Z,y+.68+d*.38,.58,low)
    else g.pole(X,(low+y+.8)/2,Z,.52,y+.8-low,stone,.26,9)
    if(k===1){
     // Forked red fans grow outwards, leaving the current open.
     function branch(x,y,a,h,n){
      const X=x+h*sin(a),Y=y+h*cos(a)
      beam(g,[x,y,Z],[X,Y,Z],.024*n,n===1?0xffce87:n===2?0xff868a:0xe84a69)
      if(n>1)for(const sign of [-1,1])branch(X,Y,a+.49*sign,h*.73,n-1)
     }
     branch(X,y+.85,d*.38,1.1,5)
    }
    if(k===0)for(let i=0;i<8;i++){
     const p=n=>[x+d*3.65*cos(n*PI/16),y+.6+2.4*sin(n*PI/16),Z]
     beam(g,p(i),p(i+1),.21,stone)
     beam(g,p(i).map((v,a)=>a===2?v+.21:v),p(i+1).map((v,a)=>a===2?v+.21:v),.045,brass)
    }
   }
   // Rotate scenery and its contact triangles together into the bend.
   for(let n=start;n<g.p.length;n+=3){
    const dx=g.p[n]-x,dz=g.p[n+2]-Z
    g.p[n]=x+dx*C+dz*S;g.p[n+2]=Z+dz*C-dx*S
   }
   if(k===2){
    const bell=new Shape()
    bell.grid(18,7,(u,v)=>{
     const a=u*tau,r=.62*sin(v*1.8)
     return [r*cos(a),.62*cos(v*1.8)+.06*sin(6*a)*v,r*sin(a),tint(0xee81ff,.75+.4*v+.15*sin(8*a))]
    })
    for(let a=0;a<6;a++)bell.grid(1,8,(u,v)=>[.39*cos(a)+.13*sin(v*7+a)+(u-.5)*.04,-.09-v*(1+a*.12),.39*sin(a)+.11*v,0xffcfff])
    drifters.push({m:put(bell),X:x+(-1)**j*5*C,Y:y+2.6,Z:Z-(-1)**j*5*S})
   }
   const halo=new Shape()
   ring(halo,0,0,0,1.36,.044,lit)
   for(let i=0;i<12;i++)halo.ball(1.54*cos(i*PI/6),1.54*sin(i*PI/6),0,.057,.11,.056,0xffec88,0,0,i*PI/6,5)
   const m=put(halo)
   m.position.set(x,y,Z)
   m.rotation.y=angle
   gates.push(m)
  }
  coast.add(g,'reef')
  const building=put(g)
  lights.push({name,x:cx,z,gates,touch,building})
 }
 // Reuse a handful of colourful planting patterns around the bay.
 const patches=[]
 function bed(i,far=false){
  const g=new Shape(),color=[0xff6369,0xff9243,0xda66ff,0x56ebff][i%4]
  let state=i+211
  const rnd=()=>((state=Math.imul(state,1664525)+1013904223>>>0)/4294967296)
  for(let j=0;j<55;j++){
   const a=j*2.4,r=3*rnd(),x=r*sin(a),z=r*cos(a),h=.24+rnd()*.82
   if(!far)g.grid(1,3,(u,v)=>[x+(u-.5)*.17*(1-v)+.35*v*v,v*h-.13,z+.15*v,tint(j%3?0x67d249:0x32d692,.35+v*.86)])
  }
  for(let j=0;j<4;j++){
   const a=j*2.4,x=1.4*cos(a),z=1.4*sin(a),h=.54+rnd()*1.18
   for(let d=-2;d<=2;d++){
    const X=x+d*.21,Y=h*(1-.12*Math.abs(d)),Z=z+.17*sin(j+d)
    g.grid(far?3:5,far?1:4,(u,v)=>{
     const r=(.094+.08*v*v)*(v===1?.75:1)
     return [x+(X-x)*v+r*cos(tau*u),v*Y-.15,z+(Z-z)*v+r*sin(tau*u),tint(color,.47+v*.7+.21*cos(u*tau))]
    })
    if(!far)g.ball(X,Y-.14,Z,.13,.074,.13,0xffefb3,0,0,0,5)
   }
  }
  for(let j=0;j<3;j++){
   const x=cos(j*2.4)*1.9,z=sin(j*2.4)*1.9,h=1.4+rnd()*3.7
   beam(g,[0,-.14,0],[x,h,z],.055,0x409e68)
   g.grid(far?10:18,far?2:3,(u,v)=>{
    const a=u*5.94+j,r=v*(.86+.17*sin(7*a))
    return [x+r*cos(a),h+v*v*.42+.21*r*cos(a),z+r*sin(a),tint(i%2?0x84db47:0x2ed494,.38+.63*v+.17*cos(11*a))]
   })
  }
  return put(g)
 }
 const count=64
 // West of the ferry lanes, follow the shelf down to the bell.
 const approach=[[-44,32,-3,1],[-65,45,-3.7,.79],[-73,65,-3.8,1.18],
  [-88,80,-7,.91],[-105,92,-4,1.06],[-116,103,-13,.87],[-120,108,-22,.76]]
 let spines,swamAt
 function fish(amber){
  const g=new Shape(),fin=amber?0xf78127:0xd2b865
  // Ring sections along the spine, with a dark back and pale underside.
  const axis=[.194,.163,.104,.02,-.064,-.139,-.174]
  const profile=[.006,.036,.063,.074,.052,.022,.012]
  g.grid(8,6,(u,v,k,l)=>{
   const a=tau*u,r=profile[l],h=cos(a)
   const c=h>.62?(amber?0xb84612:0x215376):h<-.25?0xfff1cd:amber?0xffaf28:0x92c8cc
   return [axis[l],r*h,r*sin(a)*.63,tint(c,.91+.13*sin(l*1.8)+.1*sin(a))]
  })
  for(const d of [-1,1]){
   g.tri([-.15,0,0],[-.249,d*.079,0],[-.211,0,0],fin)
   g.tri([.09,0,d*.033],[-.012,-.043,d*.087],[.022,.012,d*.048],amber?0xffc156:0x537e86)
   g.ball(.134,.014,d*.031,.015,.015,.006,0x101f29,0,0,0,5)
   g.ball(.139,.019,d*.037,.005,.005,.003,0xffffff,0,0,0,5)
  }
  g.tri([.061,.064,0],[-.032,.112,0],[-.084,.034,0],amber?fin:0x315970)
  return g
 }
 function school(extra=false){
  if(!schools.length){
   const g=new Shape(),gold=fish(true),silver=fish(false)
   // Gold and silver differ only in colour. Pose each instance from
   // one fish's rest coordinates when the first school comes into view.
   spines=new Float32Array(silver.p)
   g.p=new Float32Array(count*spines.length)
   g.c=new Float32Array(g.p.length)
   for(let j=0;j<count;j++){
    const offset=j*spines.length
    g.c.set(j%7?silver.c:gold.c,offset)
    for(const i of silver.i)g.i.push(offset/3+i)
   }
   const m=put(g)
   m.frustumCulled=false
   schools.push(m)
  }else{
   // Preserve each school's own bounds and object creation order. All six
   // share the same local swim cycle, so one set of vertex buffers suffices.
   const first=schools[0],g=new T.BufferGeometry()
   g.setAttribute('position',first.geometry.attributes.position)
   g.setAttribute('color',first.geometry.attributes.color)
   g.setIndex(first.geometry.index)
   const m=submerged(new T.Mesh(g,first.material))
   m.frustumCulled=false
   first.parent.add(m)
   if(extra)return m
   schools.push(m)
  }
 }
 const outerLife=shelfLife({Shape,tint,floor,reduced},()=>school(true),count)
 function plant(){
  const i=patches.length,model=bed(i),silhouette=bed(i,true).geometry,batch=[]
  patches.push(batch)
  for(let j=i;j<600;j+=6){
   const a=j*2.39996,r=108*Math.sqrt(j/600)
   let x=cos(a)*r,z=sin(a)*r
   if(j<60){
    const [,X,Z]=gardens[j%3]
    x=X+(j%2?1:-1)*(5.45+1.95*sin(j*14.1));z=Z+12*cos(j*1.72)
   }
   if(j>=60&&j<80){x=-2+sin(j*5)*7;z=4+5*cos(j*2)}
   const y=floor(x,z)
   if(y> -6||laneDistance(x,z)<5.4)continue
   batch.push({model,silhouette,x,y,z,j})
  }
  school()
  return batch
 }
 function cloneBed(b){
  const m=b.mesh=b.model.clone()
  m.position.set(b.x,b.y-.22,b.z)
  m.rotation.y=b.j*1.6
  m.scale.setScalar(.58+.28*(1+sin(b.j*9)))
  // The fixed bed only swaps geometry as the camera moves.
  m.updateMatrix()
  m.matrixAutoUpdate=false
  b.model.parent.add(m)
 }
 let ready=false,wasUnder=false,next=0
 const prepared=[]
 // Run once per presented surface frame. At most one planting pattern
 // and its nearby hidden clones, then revisit one batch as we travel.
 function prepare(p,eye){
  if(p.y<-.12||eye.y<0)return
  const index=patches.length<6?patches.length:next++%6
  const batch=patches[index]??plant()
  if(patches.length===6)outerLife.prepare(eye)
  // Each batch has its own 7 m preload margin beyond the visible beds.
  const last=prepared[index]
  if(last&&(eye.x-last.x)**2+(eye.z-last.z)**2<4**2)return
  prepared[index]={x:eye.x,z:eye.z}
  for(const b of batch){
   if(!b.mesh&&(eye.x-b.x)**2+(eye.z-b.z)**2<94**2)cloneBed(b)
  }
 }
 function diveLife(p,t,under,eye,photo=false){
  if(!ready){
   gardens.forEach(build)
   ready=true
  }
  if(!under&&!wasUnder&&p.y>-.15)return
  wasUnder=under
  // Keep a cold-start path for immediate dives and the free camera.
  if(patches.length<6&&(p.y<-.12||under&&(photo||!schools.length)))plant()
  for(const batch of patches)for(const b of batch){
   const range=(eye.x-b.x)**2+(eye.z-b.z)**2
   const show=under&&range<87**2
   if(show&&!b.mesh)cloneBed(b)
   if(!b.mesh)continue
   b.mesh.visible=show&&(range>2.9||eye.y>b.y+6)
   // Keep the same seeded stems and crowns, thinning only the small details.
   if(range>40**2)b.mesh.geometry=b.silhouette
   else if(range<37**2)b.mesh.geometry=b.model.geometry
  }
  for(const {name,x,z,gates,touch,building} of lights){
   building.visible=under&&hypot(eye.x-x,eye.z-z)<86
   if(!photo)touch(null,t)
   gates.forEach((m,j)=>{
    if(!photo){
     const d=p.distanceTo(m.position)
     // Award progress only once per lap, but fire the jet on every entry.
     if(d>1.82)m.userData.inside=false
     if(d<1.31&&!m.userData.inside){
      m.userData.inside=true
      m.userData.until=t+1
      const n=touch(j,t)
      if(!n)award(name,0,j,false)
      else{
       m.userData.used=true
       if(n===4)for(const gate of gates)gate.userData.reset=t+45
       const course=courses.find(c=>c.name===name)
       const first=n===4&&!course.done
       if(first){
        course.done=true
        writeSave(slots.trails,courses.filter(c=>c.done).map(c=>c.name))
       }
       award(name,n,j,first&&courses.every(c=>c.done))
      }
     }
     if(t>=m.userData.reset){m.userData.used=d<1.31;delete m.userData.reset}
     const on=!!m.userData.used
     courses.find(c=>c.name===name).rings[j].lit=on
     if(m.userData.green!==on){
      const c=m.geometry.attributes.color
      m.userData.base??=c.array.slice()
      c.array.set(m.userData.base)
      if(on)for(let i=0;i<c.count;i++)c.setXYZ(i,.15,1.55,1.21)
      c.needsUpdate=true
      m.userData.green=on
     }
    }
    m.visible=building.visible&&(eye.distanceToSquared(m.position)>7||Math.abs((eye.x-m.position.x)*sin(m.rotation.y)+(eye.z-m.position.z)*cos(m.rotation.y))>.84)
    m.rotation.z=.48*t+j
    m.scale.setScalar(1+.035*sin(t*3+j)+Math.max(0,(m.userData.until||0)-t)*.55)
   })
  }
  for(const {m,X,Y,Z} of drifters){
   m.visible=under&&hypot(eye.x-X,eye.z-Z)<74
   m.position.set(X+.5*sin(t*.8+Z),Y+.45*sin(t*1.5+Z),Z)
   m.scale.y=1+.15*sin(3*t+Z)
  }
  // Clone only the mesh handles. All schools share the animated fish buffer.
  if(under&&schools.length===6&&eye.x< -3&&eye.z>0){
   for(const [x,z,y,size] of approach){
    school()
    const m=schools.at(-1)
    m.geometry.setDrawRange(0,m.geometry.index.count/count*(24+schools.length%4*8))
    m.scale.setScalar(size)
    m.userData.route={x,z,y:Math.max(y,floor(x,z)+3.2)}
   }
  }
  const outerFish=outerLife(eye,t,under)
  schools.forEach((m,i)=>{
   const a=t*.29+i*3.81,route=m.userData.route
   if(route){
    m.rotation.y=i*1.7+t*.12
    m.position.set(route.x+2.1*sin(a),route.y+.55*cos(a*.69),route.z+1.8*cos(a))
   }else{
    const [,x,z]=i===4?["Cove",-3,2]:gardens[i%3]
    m.position.set(x+3.3*sin(a),(i===4?-2.1:-4.9)+(i===4?.67:1.64)*sin(a*.7),z+5*cos(a))
   }
   m.visible=under&&eye.distanceToSquared(m.position)<(route?56:82)**2
  })
  const visible=outerFish||schools.find(m=>m.visible)
  if(visible&&swamAt!==t){
   swamAt=t
   const attr=visible.geometry.attributes.position,B=attr.array
   for(let j=0;j<count;j++){
    const u=j*.217+t*.53+.15*sin(j*4.1+t),r=2.6+sin(j*27)*.83
    const dx=cos(u),dz=-sin(u),size=.69+.25*cos(j*11)
    const X=r*sin(u),Y=(j/count-.5)*3.7+sin(j*63+t)*.36,Z=r*dx
    const beat=sin(t*(8+j%4)+j*2.4)*.92
    for(let k=0,b=j*spines.length;k<spines.length;k+=3,b+=3){
     const l=spines[k],tail=Math.max(0,.04-l)
     const side=spines[k+2]+tail*tail*beat
     B[b]=X+size*(dx*l-dz*side)
     B[b+1]=Y+size*spines[k+1]
     B[b+2]=Z+size*(dz*l+dx*side)
    }
   }
   attr.needsUpdate=true
  }
 }
 diveLife.prepare=prepare
 return diveLife
}
