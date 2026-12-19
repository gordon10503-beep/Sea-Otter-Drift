// All measurements are in metres. Local -Z points toward the nose.
// The coat is attached to the animal in cylindrical coordinates. A continuous
// undercoat, clumps of damp hair and individual guard hairs share the same flow.
import * as T from './three.js'
const {PI,sin,cos,abs,sqrt,min,max,exp}=Math, tau=2*PI
const mix=(a,b,t)=>a+(b-a)*t, sat=t=>min(1,max(0,t))
const blend=(a,b,t)=>[mix(a[0],b[0],t),mix(a[1],b[1],t),mix(a[2],b[2],t)]
const bell=(x,y)=>exp(-x*x-y*y)
let state=13766
const random=()=>((state=Math.imul(1664525,state)+1013904223>>>0)/4294967296)

// Band-limited, directionally combed detail that also covers the skin between tufts.
export function growUndercoat(){
 const texels=new Uint8Array(512*512),grain=new Float32Array(512*512)
 for(let i=0;i<grain.length;i++)grain[i]=random()-.5
 function sample(x,y){
  let i=Math.floor(x),j=Math.floor(y),f=x-i,t=y-j,k=(j&511)*512,n=((j+1)&511)*512
  return mix(mix(grain[k+(i&511)],grain[k+((i+1)&511)],f),mix(grain[n+(i&511)],grain[n+((i+1)&511)],f),t)
 }
 for(let y=0;y<512;y++)for(let x=0;x<512;x++){
  let a=x*tau/512,b=y*tau/512
  let t=x+2.4*sin(9*a+7*b)+1.1*sin(17*a-13*b)+.6*sin(39*a+22*b)
  let locks=sample(t/4,y/21),strands=sample(t,y/8)
  let light=131+63*locks+78*strands+26*grain[y*512+x]
  texels[y*512+x]=Math.round(light)
 }
 const texture=new T.DataTexture(texels,512,512,T.RedFormat)
 texture.wrapS=texture.wrapT=T.RepeatWrapping
 texture.generateMipmaps=true
 texture.minFilter=T.LinearMipmapLinearFilter
 texture.magFilter=T.LinearFilter
 texture.needsUpdate=true
 return {texture,texels}
}
function interp(v,k){
 // Piecewise cubic ring interpolation without a hard change of slope at each ring.
 const i=min(v.length-2,Math.floor(k)),t=k-i
 return v[i].map((p,n)=>{
  const q=v[i+1][n]
  let m=.5*(q-v[max(0,i-1)][n]),l=.5*(v[min(v.length-1,i+2)][n]-p)
  return mix(p,q,t*t*(3-2*t))+t*(1-t)*(m*(1-t)-l*t)
 })
}
const skull=[
 [-.222,-.009,.005,.008],[-.218,-.007,.045,.029],[-.202,-.005,.084,.052],
 [-.175,.005,.107,.070],[-.14,.019,.120,.076],[-.100,.022,.141,.105],
 [-.041,.031,.158,.124],[.032,.032,.160,.129],[.108,.014,.145,.121],
 [.162,-.006,.104,.094],[.195,-.012,.055,.056],[.206,-.013,0,0]
]
const trunk=[
 [-.481,.096,0,0],[-.439,.092,.093,.083],[-.395,.082,.118,.106],
 [-.344,.062,.132,.121],[-.263,.034,.148,.138],[-.12,.016,.164,.153],[.038,.005,.176,.154],
 [.205,.002,.178,.150],[.38,.003,.156,.13],[.49,-.008,.112,.092],[.57,-.015,.043,.046]
]
export function makeOtter({Shape,group,tint,coat,gl}){
 const otter=group(),head=group(otter,0,.096,-.425),tail=group(otter,0,0,.49),limbs=[],eyes=[]
 head.scale.set(.805,.823,.865)
 function grow(parent,profile,face){
  const s=new Shape(),attr=[],normals=[],n=profile.length-1
  // The soft surface under the coat supplies the direction of light on each
  // tuft. Interpolating slopes keeps the ring seams out of the highlights.
  const slopes=profile.map((r,i)=>{
   let a=profile[max(0,i-1)],b=profile[min(n,i+1)]
   return [1,2,3].map(j=>(b[j]-a[j])/(b[0]-a[0]))
  })
  function ring(k,a){
   let [z,y,w,h]=interp(profile,k),S=sin(a),C=cos(a),x=w*S
   y+=h*C
   const side=abs(x)
   let snout=face?bell((side-.043)/.046,(z+.212)/.048):0
   let eye=face?bell((side-.086)/.035,(y-.061)/.035)*exp(-(((z+.134)/.038)**2)):0
   if(face){
    // Connected whisker pads with a shallow groove under the nose.
    z+=.006*eye-.011*snout+.004*bell(x/.011,(z+.22)/.03)
    y+=.005*snout*C
    x*=1+.036*bell((z+.1)/.052,(y+.012)/.052)
   }
   let flow=.007*sin(5*a+29*z)+.004*sin(12*a-42*z)+.002*sin(23*a+9*z)
   let m=1+.032*sin(18*a+z*9)+.019*sin(7*a-z*37)+.019*sin(29*a-z*31)
   let color
   if(face){
    let mask=bell(x/.071,(z+.164)/.045)*sat(.36+C)
    let crown=sat(.46+.52*C-.13*S)
    let cream=sat((-z-.136)*18)*sat(1.4-C)
    color=blend([.55,.59,.615],[.919,.932,.926],crown)
    color=blend(color,[.55,.522,.478],mask*.87)
    color=blend(color,[.831,.784,.677],cream)
    color=tint(color,1-.47*eye-.19*bell(x/.065,(z+.216)/.02)*sat(C+.25))
    color=blend(color,[.721,.749,.758],sat((z-.036)*6.1)*.69)
    if(y<-.016)color=tint(color,1-.21*sat((-y-.016)*19))
   }else{
    let collar=sat((.066-z+flow*2+.024*cos(6*a))*2.9)
    collar=collar*collar*(3-2*collar)
    let chest=sat((-C-.37)*1.85)*sat((.40-z)*2.7)
    color=blend([.262,.308,.362],[.767,.796,.828],collar)
    color=blend(color,[.80,.813,.793],chest)
    // Pale guard hairs continue from the crown down the nape.
    color=blend(color,[.854,.873,.881],sat((-z-.248)*6.2)*sat(.47+.56*C))
    let shade=1-.095*bell((z+.335)/.087,(y-.131)/.112)
    color=tint(color,shade*(.82+.126*abs(C)-.063*S))
   }
   let u=a/tau-.55*flow+(face?.015*sin(2*a)*sin(z*12):0)
   const i=min(n-1,Math.floor(k)),l=slopes[i],b=slopes[i+1]
   const nx=S*max(.005,h),ny=C*max(.005,w)
   const nz=-nx*S*mix(l[1],b[1],k-i)-ny*(mix(l[0],b[0],k-i)+C*mix(l[2],b[2],k-i))
   const g=126/sqrt(nx*nx+ny*ny+nz*nz)
   return {x,y,z,C,S,flow,c:tint(color,m),u,v:(face?1.5:1.19)*z+.03*sin(a*7),eye,nx:g*nx,ny:g*ny,nz:g*nz}
  }
  function vertex(r,c,offset=0,lift=0,du=0){
   let {x,y,z,C,S,u,v}=r
   attr.push(u+du,v,lift)
   normals.push(r.nx,r.ny,r.nz)
   return s.v(x+offset*C+lift*S,y-offset*S+lift*C,z,c)
  }
  let cols=face?72:56,rows=face?44:32
  for(let j=0;j<=rows;j++)for(let i=0;i<=cols;i++){
   let r=ring(n*j/rows,tau*i/cols)
   let b=vertex(r,tint(r.c,.92))
   if(i*j)s.i.push(b-cols-2,b-cols-1,b,b-cols-2,b,b-1)
  }
  const base=s.i.length,underfur=s.p.length
  const count=face?(gl?7200:3200):(gl?9800:4400)
  for(let j=0;j<count;j++){
   let k=.3+random()*(n-.72),a=tau*random(),r=ring(k,a)
   let L=face?sat((r.z+.205)*9)*.84+.16:1
   if(face&&r.eye>.42)L*=.27
   let shag=face?1:.77+.56*exp(-(((r.z+.24)/.17)**2))
   let w=(.0025+.0053*random())*L*shag
   let length=(.023+random()*.032)*L*shag
   let k2=min(n,k+length/max(.032,profile[Math.floor(k)+1][0]-profile[Math.floor(k)][0]))
   let lift=length*(.185+.22*random())
   let drape=(.8*r.flow+.005*(random()-.5)+(face?.005*sin(2*a):0))*L
   let mid=ring(mix(k,k2,.52),a),tip=ring(k2,a)
   let hue=.89+random()*.17
   let b=vertex(r,tint(r.c,hue*.68),-w,.0008,-w)
   vertex(r,tint(r.c,hue*.88),w,.0012,w)
   vertex(mid,tint(mid.c,hue*1.025),drape*.41-w*.64,lift*.78,-w*.65)
   vertex(mid,tint(mid.c,hue*.86),drape*.41+w*.51,lift*.67,w*.51)
   vertex(tip,tint(tip.c,hue*1.13),drape,lift)
   s.i.push(b,b+1,b+2,b+1,b+3,b+2,b+2,b+3,b+4)
   // Sparse longer hairs soften the silhouette, particularly around the nape.
   if(j%3!==0){
    let h=w*.144,t=vertex(mid,tint(r.c,.90),drape*.4-h,lift*.91)
    vertex(mid,tint(r.c,1.1),drape*.4+h,lift*.91)
    vertex(tip,tint(tip.c,hue*1.17),drape+h*3,lift*1.32)
    s.i.push(t,t+1,t+2)
   }
  }
  let mesh=s.mesh(parent,coat)
  mesh.geometry.setAttribute('strand',new T.Float32BufferAttribute(attr,3))
  mesh.geometry.setAttribute('coatNormal',new T.Int8BufferAttribute(normals,3,true))
  mesh.userData.fur=face?'face':'body';mesh.userData.skin=base;mesh.userData.underfur=underfur
 }
 grow(otter,trunk,false);grow(head,skull,true)
 let s=new Shape()
 for(let side of [-1,1]){
  // The narrow folded ear has an internal ridge and a collar of pale hairs.
  s.ball(side*.151,.049,.035,.024,.030,.032,0x555653,.35,0,0,14)
  s.ball(side*.163,.047,.021,.012,.019,.021,0x373634)
  s.grid(18,4,(u,v)=>{
   let a=tau*(u*.79-.16),r=.023+sin(v*PI)*.006
   return [side*(.162+.012*sin(v*PI)),.048+r*cos(a),.033+r*sin(a),tint(0x817d70,.8+.31*cos(a))]
  })
  for(let j=0;j<56;j++){
   let a=random()*tau,y=.045+.032*cos(a),z=.037+.034*sin(a)
   s.tri([side*.151,y,z],[side*.153,y+.004,z],[side*(.167+random()*.009),y-.008,z+.012+random()*.018],tint(0xc5c7bd,.64+.41*random()))
  }
  const eye=group(head,side*.087,.064,-.14),e=new Shape()
  eye.rotation.y=-side*.53
  e.grid(28,5,(u,v)=>{
   let a=tau*u
   return [(.018+.011*v)*cos(a),(.019+.009*v)*sin(a),-.008+v*v*.014,blend([.134,.136,.129],[.545,.537,.49],v)]
  })
  e.ball(0,0,-.002,.019,.020,.0145,0x11171b,0,0,0,18)
  e.ball(0,-.002,-.014,.013,.012,.003,0x080f14)
  e.ball(-.005,.007,-.0153,.0035,.0027,.0015,0xe1f5fa)
  e.ball(.002,.009,-.015,.0015,.001,.001,0x9abec8)
  e.mesh(eye);eyes.push(eye)
  // Tapered whiskers radiate in rows from the cheeks.
  for(let j=0;j<16;j++){
   let row=j%3,x=.041+random()*.042,y=.003-.011*row+random()*.006,z=-.228+.34*(x-.041)
   let l=.065+random()*.101,k=.021-.025*row+random()*.037
   s.ball(x*side,y,z,.0018,.0016,.001,0x68655f,0,0,0,5)
   s.grid(9,1,(u,v)=>[side*(x+u*l),y+k*u-.049*u*u+.00138*v*(1-u*.91),z-.021*sin(u*PI)+(.058+.02*row)*u*u,tint(0xf9f7e9,.63+.35*u)])
  }
  for(let j=0;j<440;j++){
   let a=random()*.057+.013,x=side*a,y=random()*.041-.031,z=-.2265+.014*(a/.071)**3+.008*(y/.035)**2
   s.tri([x,y,z],[x+.002*side,y-.002,z],[x+side*(.006+.016*random()),y-.004-random()*.014,z+random()*.006],tint(0xe5dac2,.70+random()*.32))
  }
  // A shallow lip line follows the pad contour.
  s.grid(16,1,(u,v)=>[side*.069*u,-.031-.008*sin(PI*u)+.003*v,-.218+.022*u*u,0x413831])
 }
 // Tapered rhinarium with a muted, broken highlight over the nostrils.
 s.grid(44,16,(u,v)=>{
  const a=tau*u,t=v*PI,b=-cos(t),r=sin(t),w=.047*(1+.28*b)
  let x=r*w*sin(a),y=.017+.032*b,z=-.221-.024*r*cos(a)
  const wrinkle=bell((abs(x)-.021)/.009,(y-.008)/.008)
  let h=bell((x+.011)/.016,(y-.034)/.006)
  return [x,y,z+.004*wrinkle,tint([.123,.136,.15],(.79+b*.35+random()*.13+1.3*h)*(1-.62*wrinkle))]
 })
 for(let d of [-1,1])s.ball(d*.021,.009,-.240,.009,.005,.0025,0x070b0e,0,0,d*.31)
 s.mesh(head)
 const chin=group(head,0,-.036,-.164)
 s=new Shape();s.ball(0,-.011,-.007,.066,.021,.045,0xb9b29e,0,0,0,18)
 for(let j=0;j<330;j++){
  let a=tau*random(),y=-.01-.013*random(),x=.059*sin(a),z=-.01-.044*cos(a)
  s.tri([x,y,z],[x+.003,y,z],[x*1.06,y-.012*random(),z+.006],tint(0xd3cdbb,.72+.33*random()))
 }
 s.mesh(chin)
 for(let d of [-1,1])for(let back of [true,false]){
  let limb=group(otter,d*(back?.086:.138),-.056,back?.43:-.19),f=new Shape()
  f.grid(22,16,(u,v)=>{
   let a=u*tau,r=.046-.018*v+.009*sin(PI*v)
   let width=back?.037+.022*v:.047-.014*v+.011*sin(PI*v)
   return [width*sin(a),r*cos(a),v*.202-.023,tint(back?0x53616c:0x828c92,.82+.14*cos(a)-v*.09)]
  })
  for(let j=0;j<(back?165:306);j++){
   let a=tau*random(),u=random()*.75,z=u*.202-.023,r=.047-.018*u+.009*sin(PI*u)
   let x=(back?.037+.022*u:.047-.014*u+.011*sin(PI*u))*sin(a),y=r*cos(a)
   f.tri([x,y,z],[x+.004*cos(a),y-.004*sin(a),z],[x*1.12,y*1.1,z+.022+random()*.018],tint(back?0x62717e:0xa4afb1,.58+.45*random()))
  }
  const wrist=f.p.length/3
  f.ball(0,0,.178,back?.060:.046,back?.025:.035,back?.073:.048,0x363d42)
  for(let j=-2;j<=2;j++){
   let x=(back?.022:.016)*j,z=.196+j*d*.008-.003*j*j
   f.ball(x,0,z,back?.017:.013,back?.014:.022,back?.089:.046,0x2b3031,0,j*.059,0,9)
   if(!back)f.ball(x*1.15,-.007,z+.037,.007,.006,.012,0x655c50)
  }
  f.mesh(limb);limbs.push({limb,d,back,wrist})
 }
 s=new Shape()
 s.grid(26,18,(a,u)=>{
  let r=.073*(1-u**1.32)+.003
  return [r*cos(a*tau),.61*r*sin(a*tau)-.053*u*u,.41*u-.043,tint(0x455560,.83+.15*sin(a*tau)+.07*cos(13*a*tau))]
 })
 for(let i=0;i<570;i++){
  let u=random()*.94,a=tau*random(),r=.073*(1-u**1.32)+.003,x=r*cos(a),y=.61*r*sin(a)-.053*u*u,z=.41*u-.043
  s.tri([x,y,z],[x-.004*sin(a),y+.004*cos(a),z],[x*.97,y-.003,z+.022],tint(0x536271,.63+.45*random()))
 }
 s.mesh(tail)
 otter.traverse(m=>{if(m.isMesh&&!m.userData.fur)m.userData.fine=true})
 return {otter,head,tail,limbs,eyes,chin}
}

// Reuse the full base mesh for companions, then thin only the guard hairs.
export function companionCoat(m,pup,gl,local=false){
 const src=m.geometry,skin=m.userData.skin,face=m.userData.fur==='face'
 const n=skin+3*Math.floor((src.index.count-skin)*(local?(gl?.19:.12):(gl?.36:.24))/3)
 const idx=src.index.array.slice(0,n)
 let last=0
 for(let i of idx)last=max(last,i)
 let g=new T.BufferGeometry();g.setIndex(new T.BufferAttribute(idx,1))
 for(let key of ['position','color','strand','coatNormal']){
  const attr=src.attributes[key]
  g.setAttribute(key,new T.BufferAttribute(attr.array.slice(0,(last+1)*3),3,attr.normalized))
 }
 const c=g.attributes.color.array,p=g.attributes.position.array,uv=g.attributes.strand.array
 for(let j=0;j<c.length;j+=3){
  if(pup){
   let angle=uv[j]*tau,h=uv[j+2]*(face?.51:.83)
   p[j]+=h*sin(angle);p[j+1]+=h*cos(angle)
   // Dark seal-grey guard hairs with a softer, silvery muzzle.
   const shine=face?.63:.66,edge=face?.016:.009
   c[j]=c[j]*shine+edge;c[j+1]=c[j+1]*(shine+.014)+edge;c[j+2]=c[j+2]*(shine+.023)+edge
  }else{c[j]*=.90;c[j+1]*=.905;c[j+2]*=.935}
 }
 m.geometry=g
}

// The stone defines a single frame for both wrists. Only the player's two
// forelegs need deforming. The pups keep sharing the original swimming mesh.
export function makeGrip({Shape,otter,limbs,tint}){
 const s=new Shape()
 s.grid(44,24,(u,v)=>{
  const a=tau*u,b=PI*v,y=-cos(b),x=sin(b)*sin(a),z=-sin(b)*cos(a)
  const radius=1+.047*sin(4*x+3*z-5*y)+.023*cos(8*z+6*y)+.02*sin(7*x-3*y)
  const seam=y+.39*x+.10*sin(6*z+2*x)+.025*sin(8*x+15*z)
  const mineral=exp(-(((seam-.20)/.082)**2))+.37*exp(-(((seam-.41)/.03)**2))
  const light=.88+.23*y-.13*x-.044*z-.12*x*x+.33*mineral+.12*(random()-.5)
  return [.075*x*radius,.059*y*radius,.060*z*radius,tint(0xaba18f,light)]
 })
 const stone=s.mesh(otter)
 stone.visible=false
 const arms=limbs.filter(l=>!l.back).map(({limb,d,wrist})=>{
  const base=limb.children[0],mesh=new T.Mesh(base.geometry.clone(),base.material)
  mesh.visible=false;mesh.frustumCulled=false
  mesh.geometry.attributes.position.setUsage(T.DynamicDrawUsage)
  otter.add(mesh)
  return {limb,d,wrist,mesh,input:base.geometry.attributes.position}
 })
 const P=new T.Vector3(),Q=new T.Vector3(),axis=new T.Vector3(),cross=new T.Vector3()
 function hold(weight){
  stone.visible=weight>.52
  stone.scale.setScalar(sat((weight-.52)/.42))
  for(const {limb,d,wrist,mesh,input} of arms){
   limb.visible=weight<=0
   mesh.visible=weight>0
   if(!mesh.visible)continue
   const out=mesh.geometry.attributes.position
   const shoulder=new T.Vector3(d*.120,-.067,-.208)
   const hand=new T.Vector3(d*.091,-.008,.022).applyQuaternion(stone.quaternion).add(stone.position)
   const span=hand.clone().sub(shoulder)
   const bend=sat((.36-span.length())/.18)
   // Allow the elbows to spread as the stone comes back to the chest.
   const arch=new T.Vector3(d*(.044+.053*bend),-.018-.037*bend,.047*bend)
   const up=new T.Vector3(0,1,0).applyQuaternion(stone.quaternion)
   for(let i=0;i<input.count;i++){
    const x=input.getX(i),y=input.getY(i),z=input.getZ(i)
    if(i<wrist){
     const t=(z+.012)/.19
     axis.copy(span).addScaledVector(arch,4-8*t).normalize()
     cross.crossVectors(axis,up)
     if(cross.lengthSq()<.01)cross.set(1,0,0)
     cross.normalize()
     Q.copy(shoulder).addScaledVector(span,t).addScaledVector(arch,4*t*(1-t))
     Q.addScaledVector(cross,x).addScaledVector(axis.cross(cross),y)
    }else{
     // The fingers wrap around opposite sides of the same rock. Roll the
     // wrists inward so the claws peek around its front as in a real grip.
     const t=z-.178,u=max(0,t)
     Q.set(d*(.091+y*.84-.28*u-3.7*u*u),d*x-.006+.135*t,.022-t*1.04)
     Q.applyQuaternion(stone.quaternion).add(stone.position)
    }
    if(weight<1){
     P.set(x,y,z).applyQuaternion(limb.quaternion).add(limb.position)
     Q.lerp(P,1-weight)
    }
    out.setXYZ(i,Q.x,Q.y,Q.z)
   }
   out.needsUpdate=true
  }
 }
 return {stone,hold}
}

// Bind the front of the continuous torso (including all the hairs) into the
// skull. The first ring lives inside the head, the last stays on the shoulders.
// Translation dominates here because the otter tilts its chin almost 140°
// during a roll. Rotating the whole collar through that angle would fold it.
export function bindSpine(root,head,tail,limbs){
 const body=root.children.find(m=>m.userData.fur==='body')
 const p=body.geometry.attributes.position
 const rest=p.array.slice(),index=[],weight=[],rear=[],hip=[]
 const feet=limbs.filter(part=>part.back)
 const blend=x=>{let f=sat(x);return f*f*(3-2*f)}
 for(let j=0;j<p.count;j++){
  let z=rest[3*j+2]
  if(z>.008){
   rear.push(3*j);hip.push(blend((z-.008)/.51))
  }
  if(z>-.176)continue
  index.push(j*3)
  weight.push(blend((-z-.176)/.25))
 }
 p.setUsage(T.DynamicDrawUsage)
 body.frustumCulled=false
 let lastY=99,lastZ=99,lastX=99,lastSide=0,lastLift=0
 return (side,lift)=>{
  let dy=head.position.y-.096,dz=head.position.z+.425,dx=.039*sin(head.rotation.y)
  const a=p.array
  if(abs(lastY-dy)+abs(lastZ-dz)+abs(lastX-dx)>.00036){
   lastY=dy;lastZ=dz;lastX=dx
   for(let i=0;i<index.length;i++){
    const j=index[i],w=weight[i]
    a[j]=rest[j]+dx*w
    a[j+1]=rest[j+1]+dy*w
    a[j+2]=rest[j+2]+dz*w
   }
   p.needsUpdate=true
  }
  if(abs(lastSide-side)+abs(lastLift-lift)<.00033)return
  lastSide=side;lastLift=lift
  // The kick travels down the back into the broad hind feet and tail.
  // The hair, limbs and skin all follow the same weighted cross sections.
  for(let i=0;i<rear.length;i++){
   const j=rear[i],w=hip[i]
   a[j]=rest[j]+side*w;a[j+1]=rest[j+1]+lift*w
  }
  tail.position.set(side*.99,lift*.99,.49)
  for(const {limb,d} of feet)limb.position.set(d*.086+side*.92,-.056+lift*.92,.43)
  p.needsUpdate=true
 }
}
