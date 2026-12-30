import * as T from './three.js'
const {sin,cos,PI,sqrt,max,min,abs}=Math
const tau=2*PI
// Cross sections from the rounded cloth nose to the tail seam.
const rings=[
 [-1.05,0,0,-.047],[-1.035,.079,.091,-.023],[-.996,.148,.163,-.003],
 [-.92,.202,.209,.006],[-.82,.245,.244,0],[-.69,.279,.275,0],
 [-.52,.309,.311,0],[-.32,.333,.34,0],[-.11,.338,.348,0],
 [.11,.318,.327,0],[.32,.271,.277,0],[.53,.204,.207,0],
 [.74,.135,.135,.01],[.9,.083,.093,.025],[1,.003,.004,.036]
]
function surface(s,a,lower=false){
 const j=min(rings.length-2,Math.floor(s)),t=s-j
 const [z,w,h,y]=rings[j].map((v,i)=>v+(rings[j+1][i]-v)*t)
 const gape=max(0,1-(s/6.28)**2)
 const seam=1-.026*Math.exp(-1200*(cos(a)+.1)**2)
 return [w*sin(a)*seam,y+h*cos(a)*seam-(lower?.079*gape:0),z+(lower?.083*gape:0)]
}
export function plush(Shape,beam,tint,material,gl){
 const g=new Shape(),trim=new Shape(),blue=0x487992,cream=0xf7f4ee,ink=0x14171d
 const coords=[],normals=[],patches=[]
 let seed=171
 const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 const V=(p)=>new T.Vector3(...p)
 function vertex(p,c,u,v,n,lift=0){
  coords.push(u,v,lift);normals.push(Math.round(n.x*127),Math.round(n.y*127),Math.round(n.z*127))
  return g.v(...p,c)
 }
 // A fabric panel has its own grain direction. Continue the pile over the fins.
 function panel(cols,rows,fn,hue,amount,span,length,flip=1){
  function sample(u,v){
   const p=V(fn(u,v))
   const du=V(fn(min(1,u+.002),v)).sub(V(fn(max(0,u-.002),v))).normalize()
   const dv=V(fn(u,min(1,v+.002))).sub(V(fn(u,max(0,v-.002)))).normalize()
   const n=dv.clone().cross(du).normalize().multiplyScalar(flip)
   if(n.lengthSq()<.01)n.copy(dv).multiplyScalar(v<.5?-1:1)
   return {p,du,dv,n,c:hue(u,v)}
  }
  for(let j=0;j<=rows;j++)for(let i=0;i<=cols;i++){
   const u=i/cols,v=j/rows,{p,c,n}=sample(u,v)
   const k=vertex(p.toArray(),tint(c,.94+.052*rnd()),u*span,v*length,n)
   if(i*j)g.i.push(k-cols-2,k-cols-1,k,k-cols-2,k,k-1)
  }
  patches.push(()=>{
   for(let i=0;i<amount*(gl?1:.52);i++){
    const u=rnd(),v=rnd(),{p,du,dv,n,c}=sample(u,v)
    const w=.003+.005*rnd(),l=.013+.021*rnd(),h=l*(.24+.24*rnd())
    const b=.91+.14*rnd()
    const tip=(x,y,z,s)=>vertex(p.clone().addScaledVector(du,x).addScaledVector(dv,y).addScaledVector(n,z).toArray(),tint(c,b*s),u*span+x,v*length+y,n,z)
    const k=tip(-w,0,.001,.93)
    tip(w,0,.001,1);tip((rnd()-.5)*.014,l,h,1.15)
    g.i.push(k,k+1,k+2)
   }
  })
 }
 const lip=1.99
 panel(62,56,(u,v)=>surface(14*v,(2*u-1)*lip),u=>abs(2*u-1)> .83?cream:blue,10400,1.54,2.2)
 panel(34,56,(u,v)=>surface(14*v,lip+(tau-2*lip)*u,true),()=>cream,4900,.99,2.2)
 for(const d of [-1,1]){
  // The pink inset joins the upper and lower jaws, including at the nose.
  trim.grid(32,8,(u,v)=>{
   const a=surface(6.28*u,d*lip),b=surface(6.28*u,d*lip,true)
   return [...a.map((x,i)=>x+(b[i]-x)*v),tint(0xe99191,.78+.25*v)]
  })
  for(let j=0;j<6;j++){
   // Flat scallops share the curve and fabric edge of the upper jaw.
   trim.grid(10,4,(u,v)=>{
    const k=.944*j+.04+.927*u
    const p=surface(k,d*lip)
    const depth=.041*(1-(k/6.28)**2)*sqrt(max(0,1-(u*2-1)**4))
    return [p[0]+d*.005*min(1,k),p[1]+.008-v*(depth+.008),p[2]-.007+.018*v,tint(cream,1-.07*v)]
   })
  }
  const [x,y,z]=surface(4.62,d*1.52)
  trim.ball(x,y,z,.021,.042,.049,0x8e5038,0,d*.4,0,18)
  trim.ball(x+.008*d,y,z-.005,.019,.034,.041,ink,0,d*.4,0,18)
  trim.ball(x+.025*d,y+.01,z-.02,.007,.009,.009,cream)
  for(let i=0;i<4;i++){
   const stitch=j=>{
    const p=surface(6.45+i*.38+.21*j/6,d*(1.29+j*.061))
    p[0]+=.009*d
    return p
   }
   for(let j=0;j<6;j++)beam(trim,stitch(j),stitch(j+1),.005,0x304f63)
  }
  panel(20,16,(u,v)=>{
   const w=sqrt(1-v*v)*(1-.48*v)
   return [d*(.238+.424*v),-.091-.194*v+.098*w*cos(tau*u),-.246+.405*v+.211*w*sin(tau*u)]
  },()=>blue,920,.6,.7,-d)
  panel(18,14,(u,v)=>{
   const w=sqrt(1-v*v)*(1-.5*v)
   return [.063*w*sin(tau*u),.024+d*v*(d>0?.359:.279),.873+.31*v+.132*w*cos(tau*u)]
  },()=>blue,480,.37,.49,d)
 }
 panel(20,16,(u,v)=>{
  const w=sqrt(1-v*v)*(1-.5*v)
  return [.074*w*sin(tau*u),.262+.379*v,.066+.231*v+.237*w*cos(tau*u)]
 },()=>blue,850,.8,.55)
 const skin=g.i.length,underfur=g.p.length
 for(const fill of patches)fill()
 const body=g.mesh(undefined,material),color=body.geometry.attributes.color,coat=color.array.slice()
 body.geometry.setAttribute('strand',new T.Float32BufferAttribute(coords,3))
 body.geometry.setAttribute('coatNormal',new T.Int8BufferAttribute(normals,3,true))
 body.scale.set(.90,.84,1.08)
 Object.assign(body.userData,{skin,underfur})
 const lights=[]
 for(let j=0;j<3;j++){
  const lamp=new Shape()
  for(const side of [-1,1])lamp.ball(.33*side,.029,-.46+.07*j,.014,.027,.013,[.62,1.9,2])
  const mesh=lamp.mesh(body)
  lights.push(mesh)
 }
 const shimmer=new Shape()
 for(let i=0;i<17;i++){
  const a=i*2.4,r=.014+(i%3)*.009
  shimmer.ball(.53*Math.sin(a),i*.081,.74*Math.cos(a),r,r,r,[.65,1.52,1.87],0,0,0,6)
 }
 const bubbles=shimmer.mesh(body)
 trim.mesh(body)
 let prev=-1
 body.userData.wake=(t,pose)=>{
  const k=Math.min(1,Math.max(0,(t-.58)/1.18))
  if(k!==prev){
   for(let i=0;i<coat.length;i++)color.array[i]=coat[i]*(.15+.85*k)
   color.needsUpdate=true;prev=k
  }
  lights.forEach((lamp,i)=>{lamp.visible=t>.39+i*.29&&(t<3.3+i*.12||pose>.1)})
  bubbles.visible=t<3.45||pose>.1
  bubbles.position.y=(t*1.36)%1.3-.72
  bubbles.rotation.y=t*1.7
 }
 return body
}
