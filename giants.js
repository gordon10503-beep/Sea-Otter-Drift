// A breathing circuit in open water west of Whale Fall. Local +Z is the nose.
export const soundPin=['Whale Sound',-156,0]
const {PI,sin,cos,hypot,max,min}=Math,turn=2*PI
const clamp=x=>min(1,max(0,x))
export function passage(t,calf=false){
 const a=(t-(calf?1.8:0))*turn/88,r=calf?11:15
 const breath=(t-(calf?1.3:0))%22
 const lift=Math.exp(-((Math.sin(breath*PI/22)*3.1)**2))
 return {x:-156+r*cos(a),z:(r+10)*sin(a),yaw:Math.atan2(-r*sin(a),(r+10)*cos(a)),
  y:-(calf?.46:.88)-(calf?4.3:5.1)*(1-lift),breath}
}
function whale({Shape,group,tint},calf){
 const root=group(),g=new Shape(),dark=calf?0x536f81:0x304c60,ivory=0xc5dad9
 const sections=[[-6,.08,.09],[-5.6,.24,.14],[-5,.23,.28],[-4,.34,.47],[-3,.49,.65],[-2,.77,.89],[-1,1,1.06],[0,1.17,1.2],[1,1.24,1.22],[2,1.21,1.07],[3,1.13,.87],[4,.91,.6],[4.7,.53,.34],[5,.02,.02]]
 // Pale pleated throat, slate mantle and mottled chin.
 g.grid(36,sections.length-1,(u,v,i,j)=>{
  const [z,w,h]=sections[j],x=sin(turn*u),y=cos(turn*u)
  const groove=y<-.45&&z>-.1&&i%2
  return [x*w,y*h+(groove?.047:0)-.14*max(0,z-2)/3,z,
   tint(y<-.45&&z>-4?ivory:dark,(groove?.62:.87)+.19*y+.06*sin(i*7+j*12))]
 })
 for(const d of [-1,1]){
  g.ball(d*1.17,-.08,2.48,.087,.083,.102,0x111921)
  g.ball(d*1.235,-.052,2.51,.023,.023,.023,ivory)
  for(let i=0;i<9;i++){
   const z=2+i*.31,f=(z-2)/3
   g.ball(d*(1.18-.73*f*f),-.23+.17*sin(PI*f),z,.054,.04,.21,0x1c3340,0,-d*f*.45)
   g.ball(d*(.54-.29*f),.82-.58*f,z,.073,.07,.08,dark)
  }
  // Tapered, scalloped pectorals and the two lobes of the fluke.
  for(const fin of [true,false])g.grid(12,18,(u,v)=>{
   const w=(fin?.64:.78)*Math.sqrt(1-v)*(.83+.24*sin(PI*v))
   const edge=cos(turn*u)
   return [d*(fin?.83+3.1*v:2.06*v),fin?-.19-.92*sin(v*2.1)+w*.27*sin(turn*u):.29*v*v+w*.19*sin(turn*u),
    (fin?1.46-2.34*v:-5.56-.8*v*v)+w*edge+(fin&&edge>.8?.065*sin(v*46):0),
    tint(fin&&v>.16||sin(turn*u)<-.25?ivory:dark,.77+.19*sin(turn*u))]
  })
 }
 g.ball(0,.7,-2.78,.11,.49,.38,dark,.72)
 for(const d of [-1,1])g.ball(.093*d,1.18,1.21,.076,.04,.19,0x142a39)
 const body=g.mesh(root),attr=body.geometry.attributes.position,base=attr.array.slice()
 body.frustumCulled=false
 if(calf)root.scale.setScalar(.52)
 const spray=new Shape()
 for(let j=0;j<27;j++){
  const h=.24+2.2*(j%7)/7,r=.068+.026*sin(j*8)
  spray.ball(h*.22*sin(j*4),h,h*.19*cos(j*4),r,r*2.4,r,[1.5,1.68,1.8],0,0,0,6)
 }
 for(let i=0;i<7;i++)spray.ball(.1*sin(i*2),.16+i*.12,.07*cos(i*3),.085+i*.018,.25,.091+i*.014,[1.35,1.58,1.7])
 const mist=spray.mesh(root)
 mist.position.set(0,1.09,1.21)
 return (t,q,reply,eye,still)=>{
  root.position.set(q.x,q.y,q.z)
  root.rotation.set(.08*sin(turn*q.breath/22),q.yaw,(calf?.84:.23)*reply,'YXZ')
  const u=q.breath/1.45
  mist.visible=u>=0&&u<1
  if(mist.visible)mist.scale.set(.28+u,sin(PI*u),.28+u)
  // Keep the lens clear if a whale swims through the camera.
  const dx=eye.x-q.x,dz=eye.z-q.z
  body.visible=hypot((dx*cos(q.yaw)-dz*sin(q.yaw))/1.48,eye.y-q.y,(dx*sin(q.yaw)+dz*cos(q.yaw))/5.8)>(calf?.61:1.2)
  if(!body.visible)return
  const stroke=.3*sin(t*1.54)+reply*1.94
  for(let i=0;i<base.length;i+=3){
   const x=base[i],z=base[i+2],tail=clamp(-z/6),fin=clamp((Math.abs(x)-1.2)/2.7)
   attr.array[i+1]=base[i+1]+(still?0:(tail?1.18*tail*tail*sin(2.12*t+z*.39):0)+fin*stroke)
  }
  attr.needsUpdate=true
 }
}

// Objects lost from the neighbouring waterfronts. Set each footing on local sand.
export const relics=[
 [100,-90,'Lift cargo door','Streetcar wheels. This delivery missed the last train.'],
 [125,82,'Turn the capstan','The old drum turns. Mussels hitch a ride.'],
 [-120,-68,'Ping hydrophone','The cable runs west. Two voices answer.']
]
function relic({Shape,beam,hoop,floor},index,x,z){
 const iron=0x354c54,rust=0xaa5736,gold=0xf3ab43,pale=0xd9d2ab
 const g=new Shape(),part=new Shape(),y=floor(x,z)
 if(index===0){
  for(const d of [-1,1]){
   g.box(0,1.12+d*1.05,0,3.6,.14,2.7,rust)
   g.box(d*1.74,1.12,0,.14,2.13,2.7,rust)
   for(let j=-5;j<=5;j++)g.box(d*1.82,1.12,j*.24,.1,1.96,.12,iron)
   g.box(d*1.76,1.1,1.34,.13,2.22,.14,gold)
   part.box(.83*d,0,0,1.65,1.93,.1,0x376775)
   for(let k=1;k<=4;k++)part.box(d*k*.33,0,.08,.06,1.84,.06,pale)
   part.box(d*.26,-.08,.13,.39,.1,.09,gold)
  }
  g.box(0,1.1,-1.32,3.5,2.18,.12,iron)
  for(const a of [-.78,.78]){
   hoop(g,a,.91,.86,.62,iron)
   for(let j=0;j<6;j++)beam(g,[a,.91,.86],[a+.6*cos(j*PI/3),.91+.6*sin(j*PI/3),.86],.058,rust)
  }
 }else if(index===1){
  g.box(0,.2,0,3,.43,2.6,iron)
  part.pole(0,1,0,.65,1.6,rust)
  for(let i=0;i<7;i++)part.pole(0,.52+i*.15,0,.73,.117,0xba9864)
  for(const h of [.4,1.61])part.pole(0,h,0,.96,.17,iron)
  for(let i=0;i<6;i++){
   const a=i*PI/3
   beam(part,[0,1.82,0],[1.4*sin(a),1.82,1.4*cos(a)],.07,gold)
   for(let j=0;j<4;j++)part.ball(.83*sin(a+j*.15),1.7,.83*cos(a+j*.15),.09,.07,.17,0x314154,0,a)
  }
 }else{
  g.pole(0,.17,0,1.6,.55,iron,1.1)
  for(const d of [-1,1])beam(g,[d,.3,0],[0,2.1,0],.11,rust)
  g.pole(0,1.38,0,.18,2.1,gold)
  for(let j=-2;j<=2;j++){
   part.pole(j*.41,0,0,.14,.86,iron)
   part.pole(j*.41,.27,0,.15,.12,gold)
  }
  part.box(0,-.45,0,2.1,.11,.22,pale)
  let a=[0,.4,0]
  for(let i=1;i<18;i++){
   const b=[-i*.66,floor(x-i*.66,z+sin(i*.61))-y+.068,sin(i*.61)]
   beam(g,a,b,.077,iron);a=b
  }
 }
 for(const d of [-1,1])for(const s of [-1,1]){
  const a=(index===2?.82:1.35)*d,b=(index===2?.78:1)*s
  const h=floor(x+a,z+b)-y
  g.pole(a,(h-1.7)/2,b,.32,2.3+Math.abs(h),iron)
  for(let j=0;j<6;j++)g.pole(a+.24*sin(j),max(.29,h)+.06+j*.029,b+.24*cos(j),.096,.29+j*.06,j%2?0xc37b63:0xf4b28a,.14,7,true)
 }
 const base=g.mesh(),m=part.mesh()
 base.position.set(x,y,z)
 m.position.set(x,y+[1.13,0,2.58][index],z+(index===0?1.39:0))
 for(const mesh of [base,m]){mesh.layers.set(1);mesh.userData.submerged=true}
 return age=>{
  const u=clamp(age)*clamp((9-age)/1.5)
  if(!index)m.position.y=y+1.13+u*1.85
  else m.rotation.y=turn*clamp(age/4)
 }
}

export function giants({makeKit,sound,notice,reduced}){
 let pod,reply=-100,lastVoice=-100,breath=-1
 const sites=relics.map(([x,z],i)=>({x,z,i,start:-100}))
 function target(p){
  return sites.find(s=>s.root&&hypot(p.x-s.x,p.y-s.y,p.z-s.z)<3.65)
 }
 function prompt(p,t){
  const s=target(p)
  if(s&&t-s.start>10)return relics[s.i][2]
 }
 function perform(p,t){
  if(!prompt(p,t))return false
  const s=target(p)
  s.start=t
  sound.salvage(s.i)
  notice(relics[s.i][3],4)
  return true
 }
 function call(p,t){
  if(hypot(p.x+156,p.z)>42||t-reply<7)return false
  reply=lastVoice=t
  sound.whales(.95,true)
  notice('A little flipper waves back.',3)
  return true
 }
 function tick(eye,t,listen=true){
  for(const s of sites){
   const d=hypot(s.x-eye.x,s.z-eye.z)
   if(!s.root&&d<80){
    const kit=makeKit()
    s.root=kit.scene;s.y=kit.floor(s.x,s.z)+1.3
    s.pose=relic(kit,s.i,s.x,s.z)
   }
   if(s.root&&(s.root.visible=d<74))s.pose(t-s.start)
  }
  const distance=hypot(eye.x+156,eye.z)
  if(!pod&&distance<99){
   const kit=makeKit()
   pod={root:kit.scene,adult:whale(kit,false),calf:whale(kit,true)}
  }
  if(!pod||!(pod.root.visible=distance<96))return
  const q=passage(t),wave=sin(PI*clamp((t-reply-.4)/4)),still=reduced()
  pod.adult(t,q,wave,eye,still)
  pod.calf(t,passage(t,true),wave,eye,still)
  if(!listen)return
  const d=hypot(eye.x-q.x,eye.z-q.z),volume=clamp(1-d/62)
  if(volume&&q.breath<.45&&breath!==Math.floor(t/22)){
   breath=Math.floor(t/22)
   sound.blow(volume)
  }
  if(volume&&eye.y<-.3&&t-lastVoice>17){
   lastVoice=t
   sound.whales(volume,false)
  }
 }
 return {tick,prompt,perform,call,near:p=>hypot(p.x+156,p.z)<42}
}
