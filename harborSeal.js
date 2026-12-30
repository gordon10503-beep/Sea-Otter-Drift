import {ease,mix,clamp} from './math.js?v=83'
import {Float32BufferAttribute,Int8BufferAttribute,DynamicDrawUsage} from './three.js'

const {PI,sin,cos,atan2,hypot,abs,min,max,exp}=Math
const tau=PI*2
// Longitudinal sections, from nose to hips. The short neck tucks inside
// the shoulders when the seal raises its head to breathe.
const trunk=[
 [-.47,.058,.022,.023],[-.408,.053,.11,.106],[-.342,.04,.141,.137],
 [-.27,.018,.164,.166],[-.173,.003,.19,.187],[-.066,0,.204,.201],
 [.051,-.006,.202,.195],[.16,-.01,.181,.175],[.247,-.013,.153,.143],
 [.323,-.018,.127,.116],[.392,-.017,.098,.087],[.451,-.018,.078,.059],
 [.496,-.022,.05,.032],[.512,-.022,0,0]
]
const skull=[
 [-.204,-.012,0,0],[-.193,-.012,.058,.041],[-.169,-.014,.087,.067],
 [-.142,-.006,.105,.089],[-.108,.003,.122,.112],[-.069,.011,.139,.133],
 [-.023,.015,.15,.141],[.022,.014,.147,.137],[.061,.003,.137,.123],
 [.093,-.009,.119,.112],[.137,-.02,.083,.081],[.172,-.024,0,0]
]

// Both the silver coat and its irregular, charcoal rosettes are sampled
// on the same surface. No texture downloads or world-seed draws.
function pelt({Shape,tint,coat},parent,profile){
 const face=profile===skull,g=new Shape(),normals=[],strands=[]
 const silver=tint(0xb1c1c8,1),cream=tint(0xf3ebd7,1),slate=tint(0x526373,1)
 const end=profile.length-1,columns=36
 function vertex(row,a,spot=0){
  const j=min(end-1,Math.floor(row)),u=row-j
  const [z0,y0,w0,h0]=profile[j],[z1,y1,w1,h1]=profile[j+1]
  const s=sin(a),c=cos(a),lift=spot?.001:0,z=mix(z0,z1,u)
  const x=(mix(w0,w1,u)+lift)*s,y=mix(y0,y1,u)+(mix(h0,h1,u)+lift)*c
  const nz=-((w1-w0)*s*s+(h1-h0)*c*c+(y1-y0)*c)/(z1-z0)
  const scale=126/hypot(1,nz)
  normals.push(scale*s,scale*c,scale*nz)
  strands.push(a/tau+.014*sin(5*a+z*23),z*1.2,0)
  const bib=ease(.16-c+(face?.65*ease((-z-.04)*9):0))
  const back=ease(c+.1)*(.53+.13*sin(7*a+11*z)+.06*sin(17*a-31*z))
  const color=silver.map((v,i)=>mix(mix(v,slate[i],back),cream[i],bib) * (spot||1))
  return g.v(x,y,z,color)
 }
 for(let j=0;j<=end;j++)for(let i=0;i<=columns;i++){
  const k=vertex(j,tau*i/columns)
  if(i*j)g.i.push(k-columns-2,k-columns-1,k,k-columns-2,k,k-1)
 }
 for(let i=0;i<(face?27:93);i++){
  const a=2.399963*i+.14*sin(11*i),row=(face?5.3:2.4)+(face?3.7:9)*(.5+.5*sin(3.71*i+1.2))
  if(cos(a)<-.48)continue
  const radius=(face?.076:.15)*(.75+.32*cos(11*i))
  const tone=i%5?(.47+.14*cos(3*i)):1.36
  const center=vertex(row,a,tone)
  for(let k=0;k<9;k++){
   const b=k*tau/9,r=radius*(1+.18*sin(3*b+i))
   vertex(row+r*(face?2.7:2.05)*sin(b),a+r*cos(b),tone+.06)
   g.i.push(center,center+1+k,center+1+(k+1)%9)
  }
 }
 const skin=g.mesh(parent,coat)
 skin.geometry.setAttribute('strand',new Float32BufferAttribute(strands,3))
 skin.geometry.setAttribute('coatNormal',new Int8BufferAttribute(normals,3,true))
 skin.userData.skin=g.i.length;skin.userData.underfur=g.p.length
 return skin
}

function portrait(kit,body){
 const {Shape,group,tint}=kit,head=group(body,0,.052,-.377)
 pelt(kit,head,skull)
 const g=new Shape(),eyes=[]
 g.ball(0,-.064,-.157,.069,.032,.043,0xfff2d9,0,0,0,14)
 g.ball(0,.007,-.187,.046,.025,.026,0xa5a49d,0,0,0,14)
 for(const d of [-1,1]){
  const eye=group(head,d*.075,.033,-.146),e=new Shape()
  eye.rotation.y=-d*.53
  e.ball(0,.002,0,.031,.029,.014,0x434755,0,0,0,14)
  e.ball(0,0,-.005,.026,.025,.015,0x11151d,0,0,0,16)
  e.ball(0,.002,-.012,.021,.021,.01,0x070b13,0,0,0,12)
  e.ball(.007,.011,-.021,.0057,.0053,.002,0xffffff,0,0,0,7)
  e.ball(-.008,-.006,-.021,.0023,.002,.001,0x9cc5d5,0,0,0,6)
  e.mesh(eye);eyes.push(eye)
  // Harbour seals have two V-shaped nostrils and no projecting ear flaps.
  g.ball(d*.018,.01,-.209,.0067,.015,.0046,0x21242a,0,-d*.32,-d*.48,10)
  g.ball(d*.041,-.025,-.166,.057,.043,.044,0xfff2d7,0,-d*.18,0,16)
  g.grid(12,1,(u,v)=>[d*.064*u,-.053-.008*sin(PI*u)+.003*v,
   -.203+.011*u*u,0x473f3d])
  for(let j=0;j<11;j++){
   const x=.033+.009*(j%4)+.004*sin(j*4),y=-.012-.012*Math.floor(j/4)
   const z=-.166-.044*Math.sqrt(1-((x-.041)/.057)**2-((y+.025)/.043)**2)
   g.ball(d*x,y,z,.002,.002,.002,0x695c50,0,0,0,5)
   const length=.106+.037*sin(j*5.6)
   g.grid(7,1,(u,v)=>[d*(x+length*u),y+(.031*cos(2*j)-.018)*u+.012*sin(PI*u)+.0018*v*(1-.86*u),
    z-.042*u+(.073+.026*sin(j*4))*u*u,tint(0xfff3d8,.76+.36*u)])
  }
 }
 g.mesh(head)
 return (t,pitch,greeting)=>{
  head.rotation.set(-pitch*.85+.09+.041*sin(t*2.3),.096*sin(1.73*t),
   greeting*(.31+.066*sin(2.55*t))+.033*sin(t*2))
  for(const eye of eyes)eye.scale.y=1-.93*exp(-(((t%5.8-1.6)/.075)**2))
 }
}

// Broad outer digits and a scalloped web between five raised rays.
function flipper({Shape,group,tint},body,d,hind){
 const pivot=group(body,d*(hind?.049:.146),hind?-.021:-.069,hind?.388:-.19)
 const g=new Shape()
 g.grid(30,10,(u,v)=>{
  const a=u*tau,s=sin(a),c=cos(a),ray=cos(5*PI*s)
  const breadth=hind?.037+.065*v:.028+.03*sin(PI*v)+.019*v
  const z=v*((hind?.31:.246)+(hind?.061*s*s:.038*s)-.013*ray*v)
  const x=d*(s*breadth*(1-.18*v*v)+(hind?.102:.169)*v)
  const y=c*(.043-.034*v)*(1-.28*v*ray)*(1-v**14)-.018*sin(v*PI)
  return [x,y,z,tint(0x667787,.84+.2*c-.13*v*ray+.21*(1-v))]
 })
 g.mesh(pivot)
 return {pivot,d,hind}
}

export function harborSeal(kit,site){
 const {scene,group,wave=()=>0}=kit,body=group(scene,site.x,site.y,site.z)
 const coat=pelt(kit,body,trunk),pose=portrait(kit,body),feet=[]
 for(const d of [-1,1])for(const hind of [true,false])feet.push(flipper(kit,body,d,hind))
 const points=coat.geometry.attributes.position,rest=points.array.slice()
 const bend=new Float32Array(points.count)
 for(let i=0;i<bend.length;i++)bend[i]=ease((rest[3*i+2]+.031)*2.09)
 let last=-Infinity
 points.setUsage(DynamicDrawUsage)
 body.visible=false
 function tick(time,age,p,callAge=Infinity,yaw){
  const dx=p.x-site.x,dz=p.z-site.z,range=hypot(dx,dz)
  body.visible=age>=0&&range<42
  if(!body.visible){last=-Infinity;return}
  const t=time*.46,invite=ease(callAge/2.65)*ease((9-callAge)/2)*ease((4.65-range)/.65)
  // At the edge of the cove there may be no room directly ahead. Keep
  // the full nose-to-nose distance by greeting from the sheltered side.
  const a=Number.isFinite(yaw)&&hypot(dx-1.73*sin(yaw),dz-1.73*cos(yaw))<4?yaw:atan2(dx,dz)
  let x=mix(2.24*sin(t),dx-1.73*sin(a),invite)
  let z=mix(1.63*cos(t),dz-1.73*cos(a),invite)
  const dt=time-last
  last=time
  const continuous=dt>=0&&dt<.32
  if(continuous){
   const oldX=body.position.x-site.x,oldZ=body.position.z-site.z
   const step=min(1,dt*2.7/max(.0001,hypot(x-oldX,z-oldZ)))
   x=mix(oldX,x,step);z=mix(oldZ,z,step)
  }
  const idle=atan2(-2.24*cos(t),1.63*sin(t))
  const look=atan2(x-dx,z-dz)-idle
  let heading=idle+invite*atan2(sin(look),cos(look))
  if(continuous){
   const turn=heading-body.rotation.y
   heading=body.rotation.y+clamp(atan2(sin(turn),cos(turn)),-3.35*dt,3.35*dt)
  }
  const surface=ease(.46+.86*sin(.61*time)),bob=sin(2.2*time)
  const greet=ease((callAge-1.8)/1.3)*invite
  const pitch=mix(.35*surface+.16*cos(.61*time),.72+.035*bob,greet)
  const y=mix(site.y-.32+.54*surface,-.104,greet)+.022*bob-.78*(1-ease(age/2.3))
  body.position.set(site.x+x,y+wave(site.x+x,site.z+z),site.z+z)
  body.rotation.set(pitch,heading,.067*sin(2*t),'YXZ')
  pose(time,pitch,greet)
  // Lateral propulsion travels from the hips to the rear pair. Webbing
  // fans open on the power stroke and folds on the glide.
  const beat=time*4.6+.36*sin(2*t),sweep=(.082-.061*greet)*sin(beat)
  for(let i=0;i<bend.length;i++)points.array[i*3]=rest[i*3]+sweep*bend[i]
  points.needsUpdate=true
  for(const {pivot,d,hind} of feet){
   if(hind){
    pivot.position.x=.049*d+sweep*.96
    pivot.rotation.set(.09*sin(beat),.38*sin(beat-.67)*(1-.7*greet)+d*.14*cos(beat*2),d*.21)
   }else pivot.rotation.set(.38+.39*sin(beat*.5+d),d*(.07+.24*greet),d*(.21*cos(beat*.5)+.16))
  }
 }
 return {body,tick}
}
