// Draw each gouge directly on the struck triangles. Hull marks remain in the
// ship's coordinate system as it pitches. No screen overlays or image assets.
import {Vector3} from './three.js'
const V=(...a)=>new Vector3(...a)
const {sin,cos,abs,min,max,PI}=Math
const cross=(a,b,p)=>(b[0]-a[0])*(p[1]-a[1])-(b[1]-a[1])*(p[0]-a[0])
function clip(poly,triangle){
 for(let k=0;k<3&&poly.length;k++){
  const a=triangle[k],b=triangle[(k+1)%3],next=[]
  let p=poly[poly.length-1],u=cross(a,b,p)
  for(const q of poly){
   const v=cross(a,b,q)
   if((u<0)!==(v<0)){
    const t=u/(u-v)
    next.push([p[0]+t*(q[0]-p[0]),p[1]+t*(q[1]-p[1])])
   }
   if(v>=0)next.push(q)
   p=q;u=v
  }
  poly=next
 }
 return poly
}
function draw(g,m,grid){
 const {kind,p,n,level}=m,origin=V(...p),N=V(...n).normalize()
 const X=V(0,1,0)
 if(abs(N.y)>.94)X.set(0,0,1)
 X.cross(N).normalize()
 const Y=N.clone().cross(X)
 let seed=m.seed
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 const faces=[]
 for(const tri of grid.patch(origin,.55,kind)){
  const T=tri.getNormal(V())
  if(T.dot(N)<0)T.negate()
  const den=T.dot(N)
  if(den<.5)continue
  const coords=[tri.a,tri.b,tri.c].map(v=>{
   const r=v.clone().sub(origin)
   return [X.dot(r),Y.dot(r)]
  })
  if(cross(...coords)<0)coords.reverse()
  const dz=T.dot(tri.a.clone().sub(origin))/den
  const dx=-T.dot(X)/den,dy=-T.dot(Y)/den
  if(abs(dz)>.115)continue
  faces.push({coords,dx,dy,dz})
 }
 function patch(poly,col,layer=0){
  for(const {coords,dx,dy,dz} of faces){
   const pts=clip(poly,coords)
   if(pts.length<3)continue
   const base=g.p.length/3
   for(const [x,y] of pts){
    const z=dz+dx*x+dy*y+.0016+.00074*layer
    g.v(origin.x+x*X.x+y*Y.x+z*N.x,origin.y+x*X.y+y*Y.y+z*N.y,origin.z+x*X.z+y*Y.z+z*N.z,col)
   }
   for(let i=2;i<pts.length;i++)g.i.push(base,base+i-1,base+i)
  }
 }
 function stroke(a,b,w,col,l=0,s=.73){
  const dx=b[0]-a[0],dy=b[1]-a[1],k=w/(Math.hypot(dx,dy)||1)
  const x=dy*k,y=-dx*k
  patch([[a[0]-x,a[1]-y],[a[0]+x,a[1]+y],[b[0]+x*s,b[1]+y*s],[b[0]-x*s,b[1]-y*s]],col,l)
 }
 function flake(x,y,r,c,l){
  patch(Array.from({length:7},(_,i)=>{
   const a=i*PI*2/7,k=r*(.66+.62*rand())
   return [x+cos(a)*k,y+.84*sin(a)*k]
  }),c,l)
 }
 const wear=(level-1)/5
 if(kind==='hull'||kind==='ladder'){
  // Torn paint, primer, then the narrow silver edge of exposed metal.
  const slope=(rand()-.5)*.85
  const scale=kind==='hull'?1:.5
  for(let i=0;i<min(6,level+1);i++){
   let len=scale*(.165+rand()*.101+.156*wear)
   let x0=(rand()-.5)*.105-len*.51,y0=(i%2?1:-1)*.023*i,dy=slope+rand()*.25
   let a=[x0,y0+x0*dy]
   for(let j=1;j<=8;j++){
    const x=x0+len*j/8,b=[x,y0+dy*x+.012*(rand()-.5)]
    const w=(.006+rand()*.008+.003*wear)*(i?.68:1)*(.25+sin(PI*(j-.5)/8))
    stroke(a,b,w*1.46,0x0a202e)
    stroke(a,b,w,0xc87851,1)
    stroke(a,b,w*.62,j%3?0xf0e9cc:0xb3c6ca,2)
    if(rand()>.62)flake(x,b[1]-.01,.005+.008*rand(),0xc9d6d5,2)
    a=b
   }
  }
 }else{
  const wood=kind==='wood'
  function branch(a,theta,len,width,steps,split){
   for(let i=0;i<steps;i++){
    const angle=theta+.85*(rand()-.5),b=[a[0]+cos(angle)*len/steps,a[1]+sin(angle)*len/steps]
    const w=width*(1-.84*i/steps)
    stroke(a,b,w*1.53,wood?0xd69a62:0xfaf2cf,0,.99)
    stroke(a,b,w,wood?0x2b160f:0x302f32,1,.96)
    if(i===2&&split)branch(b,theta+(rand()<.5?-1:1)*.75,len*.42,width*.55,4,false)
    a=b
   }
  }
  const spin=rand()*PI*2
  for(let i=0;i<(wood?3:4)+Math.floor(level/2);i++){
   const angle=wood?(i%2?1:-1)*PI*.5+rand()*.77-.38:spin+i*2.399+.4*rand()
   branch([0,0],angle,(.109+rand()*.127+.137*wear)*(wood?.83:1),.009+.005*wear,6,true)
  }
  flake(0,0,.039+.029*wear,wood?0xf1be79:0xeee5cb,2)
  flake(0,0,.028+.025*wear,wood?0x49291a:0x534e46,3)
 }
}
export function makeMarks({Shape,ferry,pier,hull,coast,repair}){
 const key='otter-cove-marks-v1',list=[],kinds=['wood','hull','office','ladder']
 function dispose(m){
  if(m.mesh){m.mesh.removeFromParent();m.mesh.geometry.dispose()}
 }
 function put(m){
  const ship=m.kind==='hull'
  const g=new Shape()
  draw(g,m,ship?hull:coast)
  if(!g.i.length)return
  m.mesh=g.mesh(ship?ferry:pier)
  list.push(m)
  if(list.length>48)dispose(list.shift())
 }
 function save(){
  repair.hidden=!list.length
  try{localStorage.setItem(key,JSON.stringify(list.map(({p,n,kind,level,seed})=>({p,n,kind,level,seed}))))}catch{}
 }
 try{
  const saved=JSON.parse(localStorage.getItem(key))
  const triple=v=>Array.isArray(v)&&v.length===3&&v.every(x=>Number.isFinite(x)&&abs(x)<100)
  if(Array.isArray(saved))for(let m of saved.slice(-48)){
   if(kinds.includes(m?.kind)&&triple(m.p)&&triple(m.n)&&Number.isInteger(m.level)&&m.level>0&&m.level<=6&&Number.isInteger(m.seed))put(m)
  }
 }catch{}
 repair.hidden=!list.length
 repair.onclick=()=>{list.splice(0).forEach(dispose);save()}
 return (kind,world)=>{
  if(!kinds.includes(kind))return
  const ship=kind==='hull',at=ship?ferry.worldToLocal(world.clone()):world
  const hit=(ship?hull:coast).nearest(at,.177,kind)
  if(!hit)return
  const norm=hit.face.tri.getNormal(V())
  if(norm.dot(at.clone().sub(hit.point))<0)norm.negate()
  const i=list.findIndex(m=>m.kind===kind&&V(...m.p).distanceTo(hit.point)<.153&&V(...m.n).dot(norm)>.68)
  if(i>=0){
   const m=list.splice(i,1)[0]
   if(m.level<6){dispose(m);m.level++;put(m)}
   else list.push(m)
  }else{
   put({kind,p:hit.point.toArray(),n:norm.toArray(),level:1,seed:Math.floor(Math.random()*1000000)})
  }
  save()
 }
}
