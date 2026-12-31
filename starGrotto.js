// A fissure divides the basalt roof. The middle of the swim, at z=114,
// stays open to the surface even when the deep station is unlit.
const {sin,cos,PI,min,max,abs}=Math
const tau=2*PI,X=-126,Z=114
const violet=[1.13,.49,2.6],gold=[2.25,1.13,.36],blue=[.24,1.85,2.4]
const at=(x,y,z)=>[X+x,y,Z+z]
const dim=(rgb,k)=>[rgb[0]*k,rgb[1]*k,rgb[2]*k]

// Long fractured prisms with a bevel at the cap. Every side has its own
// face shade, but shares the exact edge positions with its neighbours.
function column(g,kit,x,z,r,rz,top,n){
 const {floor,tint}=kit
 let base=floor(X+x,Z+z)
 const ring=[],turn=.13*sin(n*7)
 for(let i=0;i<6;i++){
  const a=i*tau/6+turn,k=.94+.06*sin(n*11.9+i*2.43)
  const dx=r*k*cos(a),dz=rz*k*sin(a)
  base=min(base,floor(X+x+dx,Z+z+dz))
  ring.push([dx,dz,.29*sin(a+n*2.4)])
 }
 base-=.4
 const stone=[0x324361,0x27485a,0x44486a,0x3b5771][n%4]
 const split=base+(top-base)*(.58+.21*cos(5*n))
 for(let i=0;i<6;i++){
  const light=.77+.19*sin(i+turn)+.11*cos(n*4.9-i)
  g.grid(1,5,(u,v,j,k)=>{
   const [a,b,h]=ring[(i+j)%6]
   const radius=[1,.97,.83,.99,.97,.73][k]
   const y=[base,split+h,split+.08+h,split+.18+h,top-.18+h,top+h][k]
   const shade=light*[.53,1.17,.33,.79,1.1,1.44][k]
   return [X+x+a*radius,y,Z+z+b*radius,tint(stone,shade)]
  })
  const point=([a,b,h])=>at(x+.73*a,top+h,z+.73*b)
  g.tri(at(x,top,z),point(ring[i]),point(ring[(i+1)%6]),[.22,.36+.04*light,.47])
 }
}

// Each span climbs towards the chimney. Its lower surface slopes up and
// out so a rising swimmer can slide towards open water.
function arch(g,side){
 const point=(t,i)=>{
  const s=2*t-1,arc=1-s*s,rough=.23*sin(17*t+side)+.11*cos(36*t)
  const x=-3.86+t*7.05
  const z=side*(3.95+.25*sin(5*t)+.33*s*side)
  const y=-27.39+1.86*arc+rough+.21*side
  const w=1.16+.24*cos(t*10+side),h=2.29+.29*sin(13*t)+.53*cos(23*t-2.4*side)
  const [a,b]=[[0,0],[.83,.21],[1,.58],[.65,h-.24],[.23,h],
   [-.59,h-.08],[-1,.88],[-.81,.33]][i%8]
  return at(x,y+b,z+w*a*side)
 }
 for(let i=0;i<8;i++){
  g.grid(11,1,(u,v)=>{
   const c=[.45,.61,.8,1.2,1.05,.87,.56,.47][i]*(.97+.13*cos(23*u+side))
   return [...point(u,i+v),dim([.26,.34,.48],c)]
  })
 }
 for(const u of [0,1])for(let i=1;i<7;i++)g.tri(point(u,0),point(u,i),point(u,i+1),0x374d65)
 return u=>point(u,0)
}

// A curved plume has paired, unfurling pinnae. The luminous tips on each
// colony form one short run in a shared colour buffer.
function plume(g,tips,x,y,z,h,angle,col){
 const a=cos(angle),b=sin(angle)
 const point=(v,w)=>[x+a*w+.18*h*v*v,y+h*v,z+b*w+.08*h*sin(v*3)]
 const length=abs(h)
 g.grid(3,4,(u,v)=>{
  const r=length*.038*(1-.77*v)
  const [x,y,z]=point(v,0)
  return [x+r*cos(u*tau),y,z+r*sin(u*tau),dim(col,.1+.24*v)]
 })
 for(const side of [-1,1])for(let k=1;k<=8;k++){
  const t=.11+.087*k+.019*side
  const w=side*length*sin(t*PI)*(.13+.064*sin(x*4+t*7)**2)
  const end=point(t+.12,w)
  g.grid(2,1,(u,v)=>{
   const s=t+.12*u*u+.059*v*(1-u)
   return [...point(s,w*u),dim(col,.16+.53*u)]
  })
  const r=.027*length
  tips.tri([end[0]-r,end[1],end[2]], [end[0],end[1]+r*1.4,end[2]],
   [end[0]+r,end[1]-.66*r,end[2]+r*.7],col)
 }
}

function grove(kit,g,fronds,tips,runs){
 const {floor,tint}=kit
 let count=0
 function stone(...args){column(g,kit,...args,count++)}
 // The west ridge has a broken outer row. Its taller crests are visible
 // from the surface as the otter approaches the trench.
 for(const [z,top] of [[-5.48,-28.3],[-3.32,-23.7],[-1.6,-24.9],[.54,-26.6],[2.6,-23.9],[4.52,-25.3]]){
  stone(-5.1+.33*sin(2*z),z,1.45,1.44,top)
 }
 for(const side of [-1,1]){
  for(const z of [-5.8,-4.54,-3.18,-1.75,-.26,1.43,2.66,3.92,5.08]){
   const rise=abs(abs(z)-3.94)
   const x=side<0?-3.92+.2*cos(z*1.1):3.2
   const top=-23.33-min(5.4,2.23*rise)+.7*cos(4*z+side)
   stone(x,z,side<0?1.02:.775,.99,top)
   // Copper shelves and lilac sponges grow at the fracture planes.
   const y=-30.25+1.19*sin(z*1.96-side)
   const edge=x-side*(side<0?.76:.52)
   for(let i=0;i<5;i++){
    const r=.136+.045*sin(4*i+z)
    const col=tint(i%2?0x8781c1:0xd2795d,.67+.23*cos(i+z))
    fronds.ball(X+edge,y+i*r,Z+z+.25*sin(i*2),r*1.9,r*.66,r*1.74,col,0,0,i*.13,5)
   }
  }
  // Low steps on each side carry lights at several heights.
  for(let i=0;i<7;i++){
   const z=-5.87+1.77*i+.26*sin(i*4+side)+side*.19
   const x=side*(2.43+.31*cos(i*3+side))
   const top=-33.07-.47*cos(i*2.1+side)
   stone(x,z,.69,.68,top)
   const start=tips.c.length
   const col=[blue,violet,gold,blue][(i+(side<0?0:2))%4]
   for(let j=0;j<3;j++){
    const h=(j===0?1.48:.96)+.35*sin(i*3+j)
    plume(fronds,tips,X+x+(j-1)*.19,top-.22,Z+z+.23*sin(j*4.1),h,i*2.41+j*1.2,col)
   }
   runs.push({start,end:tips.c.length,x:X+x,y:top+.69,z:Z+z})
  }
  const roof=arch(g,side)
  for(let j=0;j<11;j++){
   const [x,y,z]=roof(.1+.077*j+.028*cos(j*5))
   const start=tips.c.length,h=.44+.46*(1+sin(j*2.4+side))
   plume(fronds,tips,x,y+.28,z+.49*sin(j*3.8),-h,j*2.4,j%3?blue:violet)
   runs.push({start,end:tips.c.length,x,y:y-h,z})
  }
 }
 // A thin, meandering scatter of volcanic scree under the chimney.
 for(let i=0;i<52;i++){
  const z=-6.3+i*.222,x=.9*sin(z*.64)+1.01*cos(i*2.39)
  const y=floor(X+x,Z+z),r=.11+.25*(.5+.5*sin(i*15.43))
  fronds.ball(X+x,y-.06,Z+z,r*1.54,r*.84,r,tint(0x567790,.76+.25*sin(i*2)),0,z,0,5)
 }
}

// Comb rows run up the translucent-looking bell. The long pair of ribbons
// attached below the bell trails behind its swimming stroke.
function jelly({Shape},root,col){
 const g=new Shape()
 const bell=(a,t,rim=0)=>{
  const r=.32*sin(t*PI*.86)**.63+rim
  return [r*sin(a),.47-.78*t,r*cos(a)]
 }
 g.grid(16,10,(u,t)=>{
  const a=tau*u
  return [...bell(a,t),dim(col,.115+.15*cos(a*4)**2+.41*t**7)]
 })
 for(let j=0;j<8;j++){
  const a=j*tau/8
  g.grid(1,9,(u,t)=>[...bell(a+(u-.5)*.078,t,.007),dim(col,.74)])
  for(let i=1;i<=8;i++){
   const t=.105*i,b=.023+.027*sin(t*PI)
   g.grid(1,1,(u,v)=>[...bell(a+(u-.5)*b*4,t+v*.036,.014),i%3?col:gold])
  }
 }
 const ribbons=g.p.length
 for(const side of [-1,1]){
  g.grid(3,15,(u,t)=>{
   const w=(1-t)*.026
   return [side*(.13+.079*sin(11*t))+w*sin(u*tau),-.29-t*1.31,w*cos(u*tau)+.09*sin(t*6),dim(col,1.11-.58*t)]
  })
 }
 const mesh=g.mesh(root),attr=mesh.geometry.attributes.position
 const rest=attr.array.slice()
 function pulse(t){
  const wave=sin(2*t),size=1+.073*wave
  for(let i=0;i<rest.length;i+=3){
   const v=max(0,-rest[i+1]-.29),flex=i>=ribbons?v*v:0
   attr.array[i]=rest[i]*size+.105*flex*sin(2*t-4*v)
   attr.array[i+1]=rest[i+1]*(1-.062*wave)
   attr.array[i+2]=rest[i+2]*size+.092*flex*cos(2.3*t-4*v)
  }
  attr.needsUpdate=true
 }
 return {mesh,pulse}
}

export function starGrotto(kit){
 const {scene,group,Shape,coast}=kit
 const root=group(scene),g=new Shape(),fronds=new Shape(),tips=new Shape(),runs=[]
 grove(kit,g,fronds,tips,runs)
 coast.add(g,'rock')
 g.mesh(root)
 const plumeMesh=fronds.mesh(root),tipMesh=tips.mesh(root),glow=tipMesh.geometry.attributes.color
 const colours=glow.array.slice()
 const lights=[
  [-1.78,-29.72,-5.54,.69,blue],[1.64,-28.93,-3.73,.89,violet],
  [-1.63,-29.44,-.83,1.16,violet],[-1.16,-28.28,.14,.48,gold],
  [1.61,-30.16,1.13,.85,blue],[.93,-28.52,3.48,.74,gold],
  [-1.42,-29.56,4.87,.89,blue]
 ].map(([x,y,z,size,col],i)=>{
  const {mesh,pulse}=jelly(kit,root,col)
  mesh.scale.setScalar(size)
  return {mesh,pulse,x:X+x,y,z:Z+z,phase:i*2.41}
 })
 root.traverse(m=>{
  if(!m.isMesh)return
  m.layers.set(1)
  m.userData.submerged=true
 })
 function tick(time,active,p){
  const distance=(p.x-X)**2+(p.z-Z)**2+(p.y+30)**2
  root.visible=distance<94**2
  if(!root.visible)return
  tipMesh.visible=plumeMesh.visible=distance<54**2
  for(const {mesh,pulse,x,y,z,phase} of lights){
   mesh.visible=distance<61**2
   if(!mesh.visible)continue
   const t=time+phase
   mesh.position.set(x+.29*cos(t*.73),y+.27*sin(t*.91),z+.23*sin(t*.86))
   mesh.rotation.set(.18*cos(t),phase+t*.21,.21*sin(t*.86))
   pulse(t)
  }
  if(!tipMesh.visible)return
  for(const {x,y,z,start,end} of runs){
   const d=(p.x-x)**2+(p.y-y)**2+(p.z-z)**2
   const k=.34+13/(d+11)+(active?.21+.49*(.5+.5*cos(z*1.18-time*2.37))**3:0)
   for(let i=start;i<end;i++)glow.array[i]=colours[i]*k
  }
  glow.needsUpdate=true
 }
 return {tick}
}
