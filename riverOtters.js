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
const faceRings=[
 [-.134,0,0,0],[-.125,0,.043,.029],[-.108,.002,.061,.041],
 [-.083,.01,.073,.051],[-.057,.021,.083,.064],[-.026,.026,.094,.07],
 [.011,.022,.097,.074],[.048,.014,.093,.072],[.082,0,.077,.063],
 [.104,-.012,.051,.041],[.119,-.02,0,0]
]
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
  const cream=face?ease((.05-C)*2)*(.55+.45*ease((-z+.024)*9)):
   ease((-C-.09)*1.74)*(.21+.79*ease((-z+.04)*4.1))*(1-ease(z*4))
  const tone=.97+.092*cos(11*a+z*18)+.05*sin(26*a-z*6)+.05*C-.04*S+lift*19
  const rgb=back.map((v,k)=>mix(v,chin[k],cream)*tone)
  if(!face)rings.push(j)
  strand.push(a/tau+.007*sin(9*a+z*15),z*1.76,lift)
  normals.push(n*S,n*C,n*nz)
  return g.v((w+lift)*S,y+(h+lift)*C,z,rgb)
 }
 for(let j=0;j<profile.length;j++)for(let i=0;i<=cols;i++){
  const k=vertex(j,i*tau/cols)
  if(i*j)g.i.push(k-cols-2,k-cols-1,k,k-cols-2,k,k-1)
 }
 const skin=g.i.length,underfur=g.p.length
 // Slightly staggered guard hairs break up the edge at portrait distance.
 for(let j=1;j<(face?9:11);j++)for(let i=0;i<50;i++){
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
  // Rounded ears, high-set eyes, a broad nose pad and two whisker pads.
  g.ball(.089*d,.057,.033,.013,.019,.019,palette.ear,0,0,0,10)
  g.ball(.093*d,.057,.022,.011,.012,.011,0x241d1d,0,0,0,8)
  const eye=group(head,d*.055,.045,-.078),e=new Shape()
  e.ball(0,0,0,.0122,.0116,.0108,0x0c1014,0,0,0,12)
  e.ball(-.002,.004,-.010,.0028,.0023,.0017,0xe6f8ff,0,0,0,7)
  eye.rotation.y=-d*.62;e.mesh(eye);eyes.push(eye)
  g.ball(.031*d,-.004,-.113,.034,.027,.026,tint(palette.chin,.87),0,d*.03,0,14)
  // Short dark seam between the lip and the lighter chin.
  g.grid(7,1,(u,v)=>[d*u*.045,-.026-.003*sin(u*PI)+u*u*.01+.0024*v,
   -.132+.005*u*u,0x37231f])
  g.ball(.015*d,.021,-.143,.006,.003,.0023,0x060b11,0,0,d*.46,8)
  for(let j=0;j<12;j++){
   const x=.033+.008*(j%3),y=.008-.006*(j%4),l=.076+.029*sin(5*j)
   g.ball(d*x,y,-.137,.0014,.0015,.0013,0x5c514b,0,0,0,4)
   g.grid(6,1,(u,v)=>[d*(x+l*u),y+.024*u*cos(j)-.019*u*u+.0015*v*(1-.9*u),
    -.137+.057*u*u+.018*u*sin(j*4),tint(0xf5f1df,.7+.3*u)])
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
 g.ball(0,-.029,-.097,.044,.0175,.036,palette.chin,0,0,0,10)
 g.ball(0,.021,-.13,.029,.016,.016,0x17191b,0,0,0,12)
 g.ball(-.006,.032,-.135,.014,.004,.006,0x5a5a58,0,0,0,8)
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
