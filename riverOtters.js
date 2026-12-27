// North American river otters. The nose points down local −Z. The tail is
// part of the same skin as the back, so it stays tapered throughout a dive.
import {clamp,ease,mix} from './math.js?v=83'
const {sin,cos,PI,atan2,hypot,abs,min,max,exp}=Math
const tau=2*PI
const bodyRings=[
 // z, spine height, half width, half depth
 [-.32,.078,.028,.038],[-.29,.065,.069,.065],[-.245,.047,.071,.072],
 [-.20,.022,.077,.078],[-.136,.006,.084,.083],[-.06,0,.092,.09],
 [.024,-.004,.096,.087],[.108,-.006,.09,.084],[.18,-.008,.081,.073],
 [.226,-.015,.069,.058],[.268,-.02,.051,.044],[.31,-.022,.042,.036],
 [.356,-.023,.037,.031],[.402,-.024,.033,.026],[.449,-.026,.028,.022],
 [.496,-.029,.022,.017],[.543,-.03,.017,.013],[.586,-.031,.012,.009],
 [.623,-.03,.007,.005],[.644,-.026,0,0]
]
// Broad cheek bones and a low bridge. The muzzle belongs to the fur mesh,
// including the two subtle lobes either side of the upper lip.
const faceRings=[
 [-.131,-.005,0,0],[-.129,-.005,.026,.015],[-.122,-.004,.044,.026],
 [-.110,-.003,.056,.035],[-.096,.001,.064,.04],[-.081,.009,.078,.052],
 [-.063,.016,.09,.064],[-.035,.019,.098,.072],[-.003,.019,.101,.075],
 [.03,.015,.099,.074],[.062,.006,.089,.068],[.088,-.005,.077,.057],
 [.113,-.017,.05,.037],[.126,-.024,0,0]
]
function cheek(z,x,y){
 const lip=(abs(x)-.025)/.018
 return .006*exp(-lip*lip-((y+.003)/.024)**2)*ease((-z-.104)/.022)
}
// Find the front of the snout at each lip and whisker root. Only called at
// construction, so the fine lines stay attached through every head turn.
function snout(x,y){
 let lo=0,hi=6
 for(let step=0;step<10;step++){
  const r=(lo+hi)*.5,j=Math.floor(r),a=faceRings[j],b=faceRings[j+1]
  const y0=mix(a[1],b[1],r-j),w=mix(a[2],b[2],r-j),h=mix(a[3],b[3],r-j)
  if((x/w)**2+((y-y0)/h)**2>1)lo=r
  else hi=r
 }
 const j=Math.floor(hi),z=mix(faceRings[j][0],faceRings[j+1][0],hi-j)
 return z-cheek(z,x,y)
}
const shades=[
 {back:0x56453c,chin:0xe4ded2,ear:0x47352c},
 {back:0x865438,chin:0xe2bc95,ear:0x57352a}
]

// A shared wet-coat shader for both otter species. The river coat has short,
// close-lying tips and a narrower pale strip under the throat.
function coatMesh({Shape,tint,T,coat},parent,profile,palette,face){
 const g=new Shape(),strand=[],normals=[],rings=[],cols=32
 const back=tint(palette.back,1),chin=tint(palette.chin,1)
 function vertex(j,a,lift=0){
  const [z,y,w,h]=profile[j],S=sin(a),C=cos(a)
  const [za,ya,wa,ha]=profile[max(0,j-1)],[zb,yb,wb,hb]=profile[min(profile.length-1,j+1)]
  const nz=-((wb-wa)*S*S+(yb-ya+(hb-ha)*C)*C)/(zb-za)
  const n=126/hypot(1,nz)
  const x=(w+lift)*S,level=y+(h+lift)*C
  const bib=.002+.016*ease((-z-.074)*31)-.032*ease((z+.08)*8)
  const cream=face?ease(.55+(bib-level)*25)*(.62+.38*ease((-z+.024)*10)):
   ease((-C-.09)*1.74)*(.21+.79*ease((-z+.04)*4.1))*(1-ease(z*4))
  const muzzle=face?ease((-z-.071)*19):0
  const tone=.97+(.092*cos(11*a+z*18)+.05*sin(26*a-z*6)+.05*C-.04*S)*(1-.92*muzzle)+lift*19
  const rgb=back.map((v,k)=>mix(v,chin[k],cream)*tone)
  if(!face)rings.push(j)
  strand.push(mix(a/tau+.007*sin(9*a+z*15),.5+x*2.1,muzzle),z*1.76+muzzle*level*1.58,lift)
  normals.push(n*S,n*C,n*nz)
  return g.v(x,level,face?z-cheek(z,x,level):z,rgb)
 }
 for(let j=0;j<profile.length;j++)for(let i=0;i<=cols;i++){
  const k=vertex(j,i*tau/cols)
  if(i*j)g.i.push(k-cols-2,k-cols-1,k,k-cols-2,k,k-1)
 }
 const skin=g.i.length,underfur=g.p.length
 // Slightly staggered guard hairs break up the edge at portrait distance.
 for(let j=1;j<(face?profile.length-2:11);j++)for(let i=0;i<50;i++){
  const a=2.399963*i+.97*j
  const k=vertex(j,a,.001)
  vertex(j,a+.07,.001);vertex(j+1,a+.025+.04*sin(i),.0027+.0014*cos(i*4+j))
  g.i.push(k,k+1,k+2)
 }
 const m=g.mesh(parent,coat)
 m.geometry.setAttribute('strand',new T.Float32BufferAttribute(strand,3))
 m.geometry.setAttribute('coatNormal',new T.Int8BufferAttribute(normals,3,true))
 m.userData.skin=skin;m.userData.underfur=underfur
 return {mesh:m,rings:new Uint8Array(rings)}
}

function swimmer(kit,index){
 const {Shape,scene,group,tint}=kit,palette=shades[index]
 const root=group(scene),head=group(root,0,.078,-.312)
 root.scale.setScalar(index?.89:1.03)
 const back=coatMesh(kit,root,bodyRings,palette,false)
 coatMesh(kit,head,faceRings,palette,true)
 const g=new Shape(),eyes=[],feet=[]
 for(const d of [-1,1]){
  // Small folded pinnae sit just proud of the skull, above the waterline.
  g.ball(.085*d,.068,.019,.018,.021,.013,palette.ear,.05,-d*.48,d*.14,12)
  g.ball(.087*d,.070,.012,.012,.014,.008,tint(palette.ear,.49),0,-d*.48,d*.16,10)
  g.ball(.089*d,.062,.009,.009,.008,.006,tint(palette.back,1.12),0,-d*.35,0,8)
  const eye=group(head,d*.048,.038,-.080),e=new Shape()
  e.ball(0,.001,0,.0135,.012,.0095,tint(palette.ear,.70),0,0,0,12)
  e.ball(0,0,-.003,.0116,.011,.009,0x101014,0,0,0,14)
  e.ball(.002,.004,-.011,.0028,.0023,.0017,0xf5faff,0,0,0,7)
  e.ball(-.004,-.001,-.011,.001,.001,.0008,0x8ca0ac,0,0,0,5)
  eye.rotation.y=-d*.65;e.mesh(eye);eyes.push(eye)
  // Follow the lower arc of the snout. The curved ends turn into the fur.
  g.grid(12,1,(u,v)=>{
   const x=u*.042,y=-.011-.0049*sin(u*PI)+.002*u*u+.0019*v*(1-.7*u*u)
   return [d*x,y,snout(x,y)-.0015,tint(0x4a332e,.96+u*u)]
  })
  for(let j=0;j<13;j++){
   const a=1.14+j*.105,l=.063+.034*(.5+.5*sin(5*j+index))
   const x=(.027+.0075*(j%3)+.0025*sin(j*4))*sin(a),Y=.015*cos(a)+.0009*sin(3.74*j),Z=snout(x,Y)
   g.ball(d*x,Y,Z-.0004,.001,.0009,.0012,tint(palette.back,1.39),0,0,0,5)
   // Sink the root slightly into the fur. Stagger length, sweep and droop.
   g.grid(7,1,(u,v)=>[d*(x+l*u),
    Y+(.02*cos(2*j)-.014)*u+.009*sin(PI*u)+.0011*v*(1-.94*u),
    Z-.02*u+(.052+.018*sin(j*4))*u*u,tint(0xede5d2,.68+.35*u)])
  }
  // Webbing connects the five toes. Hind feet are small beside the
  // sea otter's broad flippers.
  for(const hind of [false,true]){
   const z=hind?.161:-.15,pivot=group(root,d*(hind?.065:.071),-.032,z)
   const leg=new Shape(),r=hind?1:.78
   leg.ball(0,-.019,.038,.024,.027,.065,palette.back,.39,0,0,8)
   leg.ball(.006*d,-.049,.113,.029*r,.009,.041*r,palette.ear,.11,0,0,8)
   for(let k=-2;k<=2;k++)leg.ball(.006*d+k*.011*r,-.052,.136-.003*k*k,
    .006*r,.006,r*.029,palette.ear,.12,k*.093,0,6)
   leg.mesh(pivot)
   feet.push({pivot,d,hind,z})
  }
 }
 // A dark nose with a shallow central notch, two inset nostrils and a wet rim.
 g.grid(24,10,(u,v)=>{
  const a=u*tau,b=PI*(v-.5),r=cos(b),H=sin(b)
  const x=.028*r*sin(a)*(1+.24*H),z=-.122-.015*r*cos(a)
  const y=.019+.015*H+.003*(x/.028)**2
  return [x,y,z,tint(0x201e20,.78+.29*H-.18*sin(a)+.36*exp(-((H-.58)**2)*52))]
 })
 for(const d of [-1,1]){
  g.ball(.0155*d,.019,-.134,.0057,.0026,.0022,0x08080a,0,-d*.28,d*.53,9)
 }
 g.grid(1,5,(u,v)=>{
  const y=.006-v*.017
  return [(u-.5)*.0019,y,snout(0,y)-.0016,0x503b33]
 })
 g.mesh(head)

 const points=back.mesh.geometry.attributes.position,rest=points.array.slice()
 back.mesh.geometry.boundingSphere=new kit.T.Sphere(new kit.T.Vector3(0,0,.12),.58)
 points.setUsage(kit.T.DynamicDrawUsage)
 // Move all guard hairs with their ring. The arc length of each section
 // stays constant, including the thin tail at the end of a tight turn.
 const offsets=bodyRings.map(()=>({x:0,y:0,z:0}))
 const body=root.position
 body.set(143+index,-.04,index?.94:-.94)
 root.rotation.y=PI/2
 let beat=index*1.31
 function swim(dt,drive){
  beat=(beat+dt*(3.8+drive*9))%tau
 }
 function pose(time,drive,turn,dive,greet){
  const t=time+index*1.81,swish=.018+.06*drive
  head.rotation.set(.065+.062*sin(t*2.7)-.1*dive+.13*greet,
    .16*sin(t*1.8)+turn*.28,.045*sin(t*3.2)+(index?-1:1)*.18*greet)
  for(const eye of eyes)eye.scale.y=1-.935*exp(-(((t%4.8-2.2)/.063)**2))
  // A travelling wave from shoulders to tail, reversing bend through turns.
  const lift=z=>swish*(z+.32)*sin(beat-z*9)
  for(let j=1;j<bodyRings.length;j++){
   const z=bodyRings[j][0],tail=max(0,z-.14),dz=z-bodyRings[j-1][0]
   const o=offsets[j],a=offsets[j-1]
   o.x=tail*tail*(.19*sin(beat*.72-z*6)-.58*turn)
   o.y=lift(z)
   o.z=a.z+Math.sqrt(max(.16*dz*dz,dz*dz-(o.x-a.x)**2-(o.y-a.y)**2))-dz
  }
  for(let i=0;i<rest.length;i+=3){
   const o=offsets[back.rings[i/3]]
   points.array[i]=rest[i]+o.x
   points.array[i+1]=rest[i+1]+o.y
   points.array[i+2]=rest[i+2]+o.z
  }
  points.needsUpdate=true
  for(const f of feet){
   const step=beat+(f.d<0?PI*(1-dive):0)+(f.hind?0:2.5)
   f.pivot.position.y=-.032+lift(f.z)
   f.pivot.rotation.set(.29+.36*sin(step)*drive,.14*f.d*(1+cos(step))+(f.hind?0:f.d*greet*.4),0)
  }
 }
 return {name:index?'Pip':'Reed',root,body,pose,swim}
}

export const riverCourse=[{x:158,z:-1.2},{x:174,z:1.2},{x:143,z:0}]
const home=riverCourse[2]

function leafRaft({Shape,scene,beam,tint},spot,i){
 const g=new Shape()
 // A few fallen maple leaves, one turned up at the tip.
 for(const [x,z,a,r,c] of [[0,0,.42,.24,0xffbd32],[.29,.18,1.81,.13,0xda5c27],[-.19,.25,-1.5,.095,0xfba736]]){
  const point=(u,v,h=0)=>[x+r*(u*cos(a)+v*sin(a)),h,z+r*(v*cos(a)-u*sin(a))]
  const stem=point(0,.42,.007)
  for(const d of [-1,1]){
   let last=stem
   for(const [u,v] of [[.62,.62],[.53,.3],[1,-.18],[.64,-.2],[.66,-.64],[.26,-.45],[0,-1.2]]){
    const next=point(d*u,v,.018*u+.016*v*v)
    g.tri(point(0,-.14,.021),last,next,tint(c,.84+.14*u+.08*d))
    last=next
   }
   beam(g,stem,point(d*.9,-.16,.026),.005,0xffdf8a)
  }
  beam(g,point(0,.98),point(0,-1.12,.027),.007,0x99522b)
 }
 const leaves=g.mesh(scene),foam=new Shape()
 for(let k=0;k<12;k++)foam.grid(4,1,(u,v)=>{
  const angle=(k+.74*u)*tau/12,r=.88+.04*v
  return [r*cos(angle),.016,r*sin(angle),0xffec9b]
 })
 const ripple=foam.mesh(leaves)
 leaves.visible=false
 leaves.position.set(spot.x,.033,spot.z)
 return (time,show,wave,waiting)=>{
  leaves.visible=show
  if(!show)return
  // While the otters play, leave an unlit clump just west of their loop.
  const x=waiting?spot.x-3.5:spot.x,z=waiting?spot.z-2.6:spot.z
  leaves.position.set(x,.034+wave(x,z),z)
  leaves.rotation.y=i*1.8+.21*sin(time*.87+i)
  ripple.visible=!waiting
  ripple.scale.setScalar(1.04+.16*sin(4*time))
 }
}

export function riverOtters(kit){
 const {wave,floor,onFinish}=kit
 const friends=[swimmer(kit,0),swimmer(kit,1)]
 const rafts=riverCourse.map((p,i)=>leafRaft(kit,p,i))
 let stage=-1,finishedAt=0
 const inCreek=p=>p.x>=132&&p.x<=183&&abs(p.z)<=10
 function release(){stage=-1}
 function canCall(pos){
  return inCreek(pos)&&pos.y> -1.6&&friends.some(f=>f.body.distanceToSquared(pos)<=100)
 }
 function call(pos){
  if(!canCall(pos))return false
  if(stage<0||stage===riverCourse.length)stage=0
  return true
 }
 function tick(dt,time,pos,pose=true,yaw=0){
  // The companions wait for a slow swimmer. No time limit or forced camera.
  if(stage>=0&&(!inCreek(pos)||pos.y< -5))release()
  const goal=riverCourse[stage]
  if(goal&&pos.y> -1.6&&hypot(pos.x-goal.x,pos.z-goal.z)<2.75){
   stage++
   if(stage===riverCourse.length){finishedAt=time;onFinish()}
  }
  const playing=stage>=0&&stage<riverCourse.length,finished=stage===riverCourse.length
  const near=pos.x>94&&pos.x<222&&abs(pos.z)<46
  // Keep the view clear for portraits after each group of leaves is reached.
  if(pose||!near)for(let i=0;i<rafts.length;i++){
   const waiting=stage<0&&i===rafts.length-1
   rafts[i](time,near&&(stage===i||waiting),wave,waiting)
  }
  for(let i=0;i<2;i++){
   const f=friends[i],p=f.body,root=f.root
   root.visible=near
   const t=time+i*2.19
   let x,z,depth
   const greet=finished?ease((time-finishedAt-.9)*1.5)*(.54+.46*sin(t*2.1)):0
   if(finished){
    // Stay belly-down just behind the sea otter's shoulders. The trio can
    // face a common camera even when the player turns back upriver.
    const side=(i?1:-1)*(.617+.032*cos(t)),lead=-.16+.04*sin(t*1.4)
    x=pos.x+side*cos(yaw)-lead*sin(yaw)
    z=pos.z-side*sin(yaw)-lead*cos(yaw)
    depth=clamp(-pos.y,0,1.8)
   }else if(playing){
    const dir=stage<2?1:-1
    if(!i){
     const target=riverCourse[stage]
     x=dir>0?min(pos.x+3.1,target.x):max(pos.x-3.1,target.x)
     z=target.z+.41*sin(t*1.68)
    }else{
     x=pos.x+.29*cos(t*.74)
     z=pos.z+(i?1:-1)*(.87+.11*cos(t))
    }
    depth=clamp(-pos.y,0,1.8)+.52*ease((sin(t*1.3)-.7)*3.4)
   }else{
    // A figure eight across the mouth of the creek.
    x=home.x+2.5*sin(t*.64)
    z=1.45*sin(t*1.28)+(i?.82:-.82)
    depth=.83*ease((sin(t*.82)-.46)*1.87)
   }
   x=clamp(x,139,177);z=clamp(z,-3,3)
   const dx=x-p.x,dz=z-p.z,len=hypot(dx,dz)
   const travel=min(len*(1-exp(-4.2*dt)),dt*(playing?7.45:finished?5.6:2.8))
   if(len>0){
    p.x+=dx*travel/len;p.z+=dz*travel/len
   }
   // Dip under a crossing swimmer. The projected spine leaves a clear
   // channel for the player's nose, shoulders and tail from either side.
   const side=(p.x-pos.x)*cos(yaw)-(p.z-pos.z)*sin(yaw)
   const along=(p.z-pos.z)*cos(yaw)+(p.x-pos.x)*sin(yaw)
   const gap=hypot(side,max(0,abs(along)-.68))
   if(gap<.6&&pos.y> -2)depth=max(depth,(-pos.y+.62)*ease((.6-gap)*4))
   const dive=clamp(depth*2)
   const y=max(floor(p.x,p.z)+.24,-.043+.021*greet-depth+(1-dive)*wave(p.x,p.z))
   const rise=clamp((y-p.y)*(1-exp(-9*dt)),-dt*2.5,dt*2.5)
   p.y+=rise
   const watching=len<.2&&abs(pos.x-p.x)<4
   const heading=finished&&len<.32?yaw+(i?.12:-.12):
    watching?atan2(p.x-pos.x,p.z-pos.z):atan2(-dx,-dz)
   const delta=atan2(sin(heading-root.rotation.y),cos(heading-root.rotation.y))
   const turn=clamp(delta,-1,1)
   root.rotation.y+=clamp(delta*(1-exp(-6*dt)),-dt*7,dt*7)
   root.rotation.order='YXZ'
   root.rotation.x=mix(root.rotation.x,.043+.46*atan2(rise,travel+.9*dt),1-exp(-6*dt))
   root.rotation.z=mix(root.rotation.z,.16*turn,1-exp(-8*dt))
   const drive=clamp(travel/(max(.0001,dt)*3.4))
   f.swim(dt,drive)
   if(pose&&near)f.pose(time,drive,turn,dive,greet)
  }
 }
 return {tick,call,canCall,release,friends,get stage(){return stage}}
}
