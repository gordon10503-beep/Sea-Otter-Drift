import {LIMIT} from './world.js?v=323'
// The rescue swimmer has a separate 3-D route below the launch.
// Local -Z points out of the mask. All distances use the same metres as the otter.
import {Vector3} from './three.js'
const V=(...p)=>new Vector3(...p)
const {abs,sin,cos,min,max,atan2,hypot,PI,exp}=Math
export function rescueSwimmer({Shape,group,scene,floor,coast,ferryContact,marker,sound,friendly=false,id='diver'}){
 const root=group(scene),icon=marker(id)
 const suit=0x142e43,trim=0x254c60,hose=0x0b2131,gold=friendly?0x2197ed:0xffb333,lemon=friendly?0x52ccff:0xffe969,steel=0xc6d9d4
 const p=root.position,legs=[],arms=[]
 root.rotation.order='YXZ'
 root.visible=false
 let s=new Shape()
 s.ball(0,0,-.10,.192,.127,.34,suit)
 s.ball(0,.026,-.27,.23,.108,.169,trim)
 s.ball(0,.015,.17,.184,.115,.18,suit)
 s.ball(0,.015,.128,.191,.122,.049,0x455059)
 // Buoyancy vest, waist buckle, cylinder, tank bands and valve.
 s.ball(0,.106,-.084,.177,.093,.301,hose)
 s.ball(0,.206,-.105,.079,.079,.256,gold,0,0,0,14)
 s.ball(0,.208,-.329,.078,.078,.066,gold)
 s.ball(0,.208,.118,.079,.077,.04,0x3e4e55)
 s.box(0,.208,-.397,.056,.061,.073,steel)
 for(let z of [-.237,.029])s.ball(0,.208,z,.084,.085,.024,suit)
 s.box(0,-.095,.128,.062,.018,.05,steel)
 for(let d of [-1,1]){
  s.ball(.154*d,.013,-.221,.042,.134,.211,0xde531e)
  s.ball(.16*d,.055,-.26,.047,.118,.037,lemon)
  s.ball(.087*d,.01,.146,.071,.092,.039,trim)
 }
 // Hood, wraparound mask, reflected sky, regulator and hose.
 s.ball(0,.035,-.455,.123,.129,.155,suit,0,0,0,16)
 s.ball(0,.046,-.543,.107,.093,.071,0xcd936a)
 s.ball(0,.059,-.582,.124,.069,.043,gold)
 for(let d of [-1,1]){
  s.ball(d*.054,.059,-.608,.052,.046,.021,0x143546)
  s.ball(d*.054,.068,-.618,.045,.03,.016,0x59b8c9)
  s.ball(d*.058,.079,-.633,.031,.005,.004,0xcbf3f2,0,0,.23)
 }
 s.ball(0,-.019,-.601,.052,.043,.038,hose)
 s.ball(0,-.019,-.633,.032,.028,.011,steel)
 for(let k=-2;k<=2;k++)s.box(.009*k,-.019,-.644,.004,.031,.005,hose)
 for(let d of [-1,1]){
  s.box(d*.122,.057,-.49,.014,.039,.128,trim)
  s.box(d*.13,.056,-.521,.019,.026,.034,gold)
 }
 s.grid(8,19,(v,u)=>{
  let a=2*PI*v
  return [.19*sin(u*PI)+.01*cos(a),-.019+.218*u-.09*sin(2*u*PI)+.01*sin(a),-.602+.208*u,0x202b31]
 })
 s.mesh(root)
 for(let d of [-1,1]){
  const shoulder=group(root,d*.185,-.013,-.288)
  let arm=new Shape()
  arm.ball(d*.046,-.036,.079,.066,.067,.161,suit,.47,d*.32)
  arm.ball(d*.037,-.023,.027,.071,.073,.071,gold)
  arm.ball(d*.082,-.121,.189,.055,.055,.067,trim)
  arm.ball(d*.069,-.184,.079,.048,.048,.162,suit,-.50,.11*d)
  arm.ball(d*.055,-.246,-.054,.051,.036,.074,trim)
  arm.pole(d*.062,-.215,-.008,.047,.042,d<0?steel:gold,.047,8)
  arm.mesh(shoulder);arms.push(shoulder)
  const leg=group(root,d*.092,0,.214),shin=group(leg,0,0,.322)
  let thigh=new Shape()
  thigh.ball(0,0,.138,.085,.088,.226,suit)
  thigh.ball(d*.073,.006,.141,.016,.047,.125,trim)
  thigh.ball(0,0,.31,.069,.079,.093,0x234457)
  thigh.mesh(leg)
  let foot=new Shape()
  foot.ball(0,0,.133,.068,.069,.202,suit)
  foot.ball(0,0,.278,.053,.059,.028,gold)
  foot.ball(0,-.022,.331,.059,.06,.105,trim)
  foot.grid(6,6,(v,u)=>{
   let x=v*2-1
   return [x*(.054+.061*u),-.052-.046*u+.027*x*x,.346+u*(.33+.059*x*x),abs(x)>.79?0x142e43:abs(x)<.17?gold:lemon]
  })
  foot.mesh(shin);legs.push({leg,shin,d})
 }
 const lamp=group(root,-.102,.094,-.523),beam=new Shape()
 beam.ball(0,0,0,.034,.035,.073,0x4d6263)
 beam.ball(0,0,-.067,.03,.03,.012,0xfff7b0)
 beam.mesh(lamp)
 const lens=V(),aim=V(),mouth=V(),point=V(),test=V()
 let yaw=0,pitch=0,breath=0,stuck=0
 function clear(q,r){
  return q.y<=-.38&&q.y>floor(q.x,q.z)+r&&hypot(q.x,q.z)<LIMIT+.9&&!coast.nearest(q,r)&&!ferryContact(q,r)
 }
 function line(target){
  const steps=Math.ceil(p.distanceTo(target)/.26)
  for(let i=1;i<steps;i++){
   test.copy(p).lerp(target,i/steps)
   if(coast.nearest(test,.13)||ferryContact(test,.14)||test.y<floor(test.x,test.z))return false
  }
  return true
 }
 // A diver can hear an impact but cannot keep following a hidden swimmer.
 // Aim a little ahead of visible movement and search the last known point
 // after losing sight. The estimate is sampled at the same cadence as sight.
 const last=V(),velocity=V(),goal=V(),waypoint=V(),sample=V(),candidate=V()
 let seen=-Infinity,heard=0,avoid=0,probeAt=0,retryAt=0
 function report(target){
  last.copy(target)
  velocity.set(0,0,0)
  seen=-Infinity;avoid=probeAt=retryAt=0
  // A thirty-metre descent takes longer than the ordinary hiding timer.
  heard=min(9,Math.max(0,(p.distanceTo(last)-11)/4.1)+1.2)
 }
 function pursue(dt,t,target,visible,fresh){
  if(visible&&fresh){
   const gap=t-seen
   if(gap>.36)velocity.set(0,0,0)
   else if(gap>0){
    sample.subVectors(target,last).multiplyScalar(1/gap).clampLength(0,4.6)
    velocity.lerp(sample,1-exp(-gap*4))
   }
   last.copy(target);seen=t;heard=0
  }else if(!visible)heard=p.distanceToSquared(last)<6?0:max(0,heard-dt)
  const lead=visible?min(.55,max(0,(p.distanceTo(last)-2.4)*.082)):0
  return goal.copy(last).addScaledVector(velocity,lead)
 }
 // Probe once per stroke, including when there is no way through. Test a
 // second leg toward the report so a gap beats a dead end on the other side.
 function reach(origin,direction,range){
  let length=0
  for(let k=.4;k<=range+.05;k+=.4){
   if(!clear(sample.copy(origin).addScaledVector(direction,k),.42))break
   length=k
  }
  return length
 }
 function detour(t,target){
  if(t<avoid&&waypoint.distanceToSquared(p)>.39)return waypoint
  if(t<probeAt)return target
  probeAt=t+.32
  const dx=target.x-p.x,dz=target.z-p.z,heading=atan2(-dx,-dz)
  const tilt=atan2(target.y-p.y,hypot(dx,dz)),range=min(p.distanceTo(target),3.6)
  if(range<1.25)return target
  if(reach(p,aim.subVectors(target,p).normalize(),range)>=range-.4)return target
  let best=Infinity
  for(const [turn,slope] of bypass){
   const a=heading+turn,b=max(-1.46,min(1.46,(turn?tilt*.32:tilt)+slope))
   aim.set(-sin(a)*cos(b),sin(b),-cos(a)*cos(b))
   const length=reach(p,aim,range)
   if(length<1.2)continue
   candidate.copy(p).addScaledVector(aim,length)
   const distance=candidate.distanceTo(target)
   const next=reach(candidate,aim.subVectors(target,candidate).normalize(),min(distance,2.4))
   const score=distance+(range-length)*.94+.09*abs(slope)-next
   if(score<best){best=score;waypoint.copy(candidate)}
  }
  if(!Number.isFinite(best))return target
  avoid=t+.53
  return waypoint
 }
 // Start directly under the keel. In shallows wait for clearance rather
 // than searching for a convenient spot beside the swimmer.
 let descent=0,speed=0,stroke=0
 function deploy(boat,target){
  if(root.visible)return false
  point.set(boat.x,-.72,boat.z)
  if(!clear(point,.47)||point.distanceToSquared(target)<.83**2)return false
  p.copy(point);yaw=atan2(p.x-target.x,p.z-target.z);pitch=0
  report(target)
  root.rotation.set(pitch,yaw,0,'YXZ')
  root.visible=true;breath=Infinity;stuck=0;descent=.43;speed=0
  icon(p.x,p.z,true,yaw)
  sound.bubble();sound.bubble(.145)
  return true
 }
 function leave(){
  if(root.visible)icon(p.x,p.z,false)
  root.visible=false
 }
 function swim(dt,t,target,level,tracking,rate=1,partner=null,returning=false){
  const original=target
  if(!friendly&&tracking&&descent<=0&&(!returning||stuck>.18)){
   if(t<avoid||stuck>.14||!returning&&t-seen>.16)target=detour(t,target)
  }
  const dx=target.x-p.x,dz=target.z-p.z,dy=target.y-p.y
  const heading=atan2(-dx,-dz),tilt=max(-1.54,min(1.35,atan2(dy,hypot(dx,dz))))
  const dist=p.distanceTo(target)
  // Chase a cruising otter, but give a sprinting otter a way out.
  const desired=rate*(3.47+.32*level+min(1.7,max(0,dist-5)*.23))
  if(descent<=0)speed+=max(-dt*10,min(dt*5*rate,desired-speed))
  const pace=min(speed,max(0,(dist-(returning||target!==original?.2:1.36))*4))
  let turn=heading,lift=tilt,moving=false
  if(descent>0){
   descent=max(0,descent-dt)
   const depth=max(-1.55,floor(p.x,p.z)+.46)
   point.copy(p);point.y=max(depth,p.y-2.05*dt)
   if(clear(point,.39))p.copy(point)
   lift=-.24;moving=true
   if(!descent)breath=t+.2
  }else if(tracking&&pace>.02&&t>=retryAt){
   // Probe the mask and trailing fins separately to fit under the keel.
   for(let [side,slope] of [[0,0],[0,-.68],[0,.78],[.64,0],[-.64,0],[1.19,-.39],[-1.19,-.39],[1.65,0],[-1.65,0],[0,1.4]]){
    let a=heading+side,b=max(-1.54,min(1.35,tilt+slope))
    if(p.y>-.88&&b>0)b=0
    aim.set(-sin(a)*cos(b),sin(b),-cos(a)*cos(b))
    point.copy(p).addScaledVector(aim,pace*dt)
    if(partner&&point.distanceToSquared(partner)<1.65**2&&point.distanceToSquared(partner)<p.distanceToSquared(partner))continue
    if(!clear(point,.37)||!clear(test.copy(point).addScaledVector(aim,.54),.24)||
       !clear(test.copy(point).addScaledVector(aim,-.75),.24))continue
    turn=a;lift=b;p.copy(point);moving=true;break
   }
   // A blocked mask or fin means the same ten strokes will still fail on
   // the very next frame. Pause briefly and abandon the blocked waypoint.
   if(!moving&&!friendly){avoid=0;retryAt=t+.12}
  }
  stuck=tracking&&!moving&&dist>2.1?stuck+dt:0
  const k=1-exp(-dt*5.8)
  yaw+=atan2(sin(turn-yaw),cos(turn-yaw))*k;pitch+=(lift-pitch)*k
  stroke+=dt*(moving?5.4+.9*pace:3.9)
  root.rotation.set(pitch+.023*sin(stroke),yaw,.076*cos(stroke*.5),'YXZ')
  for(let {leg,shin,d} of legs){
   const beat=d*sin(stroke)
   leg.rotation.x=.11+beat*(moving?.29:.17)
   leg.rotation.y=.131*d;shin.rotation.x=-.36-.31*d*cos(stroke-.28)
  }
  arms[0].rotation.x=.21*cos(stroke*.53)
  arms[1].rotation.x=.18*sin(stroke*.53)
  lens.set(-.102,.094,-.59).applyQuaternion(root.quaternion).add(p)
  mouth.set(0,-.014,-.65).applyQuaternion(root.quaternion).add(p)
  aim.set(.06*sin(t*2),-.073,-1).normalize().applyQuaternion(root.quaternion)
  if(t>breath){sound.bubble();sound.bubble(.08);breath=t+2.1}
  icon(p.x,p.z,true,yaw)
 }
 function touch(q,r){
  if(!root.visible||q.distanceToSquared(p)>(1.4+r)**2)return
  const axis=V(0,0,1).applyQuaternion(root.quaternion)
  const along=max(-.47,min(.93,axis.dot(test.subVectors(q,p))))
  const near=p.clone().addScaledVector(axis,along)
  const width=along>.39?.176:.283,gap=q.distanceTo(near)-width
  if(gap<r)return {point:near.lerp(q,min(.998,width/(width+gap||1))),kind:'patrol',range:gap}
 }
 function wave(age){
  const lift=min(1,age*4,max(0,2.4-age)*3)
  arms[1].rotation.z=lift*(2.24+.4*sin(age*12))
  arms[1].rotation.x+=lift*.54
 }
 return {root,wave,deploy,swim,leave,line,touch,lens,aim,mouth,report,pursue,
  get searching(){return heard>0},get stuck(){return stuck},get entering(){return descent>0&&root.visible}}
}
const bypass=[[0,.84],[0,-.84],[.78,0],[-.78,0],[1.57,0],[-1.57,0],
 [0,1.46],[0,-1.46],[1.48,.74],[-1.48,.74],[1.47,-.74],[-1.47,-.74],[1.96,0],[-1.96,0]]
