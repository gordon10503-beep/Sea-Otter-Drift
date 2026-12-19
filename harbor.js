import {rescueSwimmer} from './rescue.js?v=13'
import {Vector3} from './three.js'
const V=(...v)=>new Vector3(...v)
const {sin,cos,PI,atan2,min,max,abs,hypot}=Math
const clamp=x=>max(0,min(1,x))

// The launch draws more water than an otter. Test the full turning radius
// along each leg, including the hull of the moving ferry.
function waterways(coast,ferryContact,floor){
 const test=V(),cells=new Map()
 function open(x,z,pad=0){
  if(x*x+z*z>78.55**2||floor(x,z)>-1.02)return false
  test.set(x,0,z)
  return !coast.nearest(test,1.4+pad)&&!ferryContact(test,1.43+pad)
 }
 function line(a,b,sight=false){
  const dx=b.x-a.x,dz=b.z-a.z
  const n=Math.ceil(hypot(dx,dz)/(sight?.28:.56))
  for(let i=1;i<=n;i++){
   const t=i/n,x=a.x+dx*t,z=a.z+dz*t
   // Pad by the chord error so a sampled leg cannot graze a reef between tests.
   if(!sight){if(!open(x,z,.035))return false}
   else if(i<n){
    test.set(x,.77-.56*t,z)
    if(coast.nearest(test,.155)||ferryContact(test,.155))return false
   }
  }
  return true
 }
 function approach(a,p){
  const dx=p.x-a.x,dz=p.z-a.z,d=hypot(dx,dz)
  const f=clamp(1-2.62/max(d,.01))
  return V(a.x+dx*f,0,a.z+dz*f)
 }
 // A* can go around a whole island without abandoning the current hull.
 // Cache static water cells, but retest the changing ferry outline each time.
 const steps=[[0,1],[1,0],[0,-1],[-1,0],[1,1],[-1,1],[-1,-1],[1,-1]]
 function cell(x,z){
  let key=x*256+z
  if(abs(x+7.6)<10&&abs(z+13)<6)return open(x,z,.045)
  if(!cells.has(key))cells.set(key,open(x,z,.045))
  return cells.get(key)
 }
 function plot(a,p,home=false){
  const goal=home?p:approach(a,p)
  if(line(a,goal)&&(home||line(a,p,true)))return [goal]
  const queue=[],costs=new Map()
  function push(q){
   let i=queue.length
   while(i){
    const k=(i-1)>>1
    if(queue[k].rank<=q.rank)break
    queue[i]=queue[k];i=k
   }
   queue[i]=q
  }
  function pop(){
   const q=queue[0],end=queue.pop()
   if(queue.length){
    let i=0
    while(i*2+1<queue.length){
     let k=i*2+1
     if(k+1<queue.length&&queue[k+1].rank<queue[k].rank)k++
     if(queue[k].rank>=end.rank)break
     queue[i]=queue[k];i=k
    }
    queue[i]=end
   }
   return q
  }
  let best=null,score=Infinity
  const start={x:Math.round(a.x),z:Math.round(a.z),cost:0,rank:0,parent:null}
  push(start)
  for(let i=0;queue.length&&i<5200;i++){
   const q=pop()
   if(q!==start&&q.cost>costs.get(q.x*256+q.z))continue
   const d=hypot(p.x-q.x,p.z-q.z)
   if(q!==start&&d<score){
    const clear=d<11&&line(q,p,true)
    const value=d+(clear?0:11)
    if(value<score){score=value;best=q}
    if(clear&&d<(home?1:3.46))break
   }
   if(best&&score<8&&q.rank>best.cost+14)break
   for(const [dx,dz] of steps){
    const x=q.x+dx,z=q.z+dz,key=x*256+z,cost=q.cost+(dx&&dz?1.4142:1)
    if((costs.get(key)??Infinity)<=cost||!cell(x,z))continue
    if(dx&&dz&&(!cell(x,q.z)||!cell(q.x,z)))continue
    if(q===start&&!line(a,{x,z}))continue
    costs.set(key,cost)
    push({x,z,cost,rank:cost+1.21*hypot(p.x-x,p.z-z),parent:q})
   }
  }
  // Follow only visible legs. Each segment must fit the entire launch.
  let route=[]
  for(let q=best;q?.parent;q=q.parent)route.push(V(q.x,0,q.z))
  const path=[]
  let prev=a
  for(let i=0;i<route.length;){
   let j=i
   while(j<route.length&&!line(prev,route[j]))j++
   if(j===route.length)break
   prev=route[j];path.push(prev);i=j+1
  }
  return path
 }
 return {open,line,plot,approach}
}

// The launch stays on the surface. It remembers the last place it saw
// the player, so a deep swimmer can slip past underneath.
export function harbor({Shape,group,scene,coast,ferryContact,floor,wave,sound,$,notify,award,marker,onCaught=()=>{}}){
 const boat=group(scene),red=0xe73929,blue=0x165481,cream=0xf7f3e6,black=0x132e40
 boat.visible=true
 let s=new Shape()
 s.grid(36,8,(u,v,i,j)=>{
  const a=2*PI*u,r=[0,.64,.95,1,1,.994,.99,.97,0][j]
  const high=[-.29,-.29,.046,.143,.157,.269,.286,.384,.39][j]
  const c=[black,black,blue,blue,red,red,cream,cream,cream][j]
  const shade=.88+.09*v-.115*sin(a)
  return [r*.56*sin(a)*(1+.15*cos(a)),high+max(0,-cos(a))**3*r*v*.13,1.27*r*cos(a),
   [(c>>16)*shade/255,((c>>8)&255)*shade/255,(c&255)*shade/255]]
 })
 s.box(0,.64,.09,.845,.54,1.23,cream)
 for(let d of [-1,1]){
  s.box(d*.429,.744,.09,.024,.28,1.12,0x285772)
  s.box(d*.45,.49,.11,.022,.121,.8,blue)
  s.box(d*.45,.736,.08,.03,.32,.055,cream)
  s.box(d*.448,.832,.09,.021,.026,1.067,0x679faf)
  s.box(d*.488,.957,-.45,.047,.05,.082,d<0?red:0x45e5be)
  s.ball(d*.519,.298,.095,.054,.054,.694,black)
  s.box(d*.492,.555,.081,.02,.08,.27,cream)
  for(let j=0;j<5;j++)s.box(d*.514,.57,.36+j*.044,.022,.052,.019,black)
  // Two arcs of guardrail wrap around the raised bow.
  for(let j=0;j<6;j++){
   const a=(j+.5)*.216
   s.box(d*.431*sin(a),.618,-1.068*cos(a),.241,.022,.023,0xc4dbd9,-d*atan2(1.068*sin(a),.431*cos(a)))
   if(!(j%2))s.pole(d*.431*sin(a),.516,-1.068*cos(a),.014,.204,cream,undefined,6)
  }
 }
 s.box(0,.746,-.542,.788,.25,.049,0x285772)
 s.box(0,.74,-.576,.036,.28,.032,cream)
 s.box(0,.832,-.569,.784,.032,.012,0x8cbdc6)
 s.box(0,.65,-.565,.784,.042,.012,0x173b50)
 s.box(0,.888,-.579,.868,.042,.078,cream)
 for(let d of [-1,1])s.box(.2*d,.747,-.58,.015,.18,.018,black,0,-.43)
 s.pole(-.374,1.287,.46,.011,.611,black,undefined,6)
 s.pole(-.374,1.129,.46,.031,.216,cream,undefined,6)
 s.ball(.13,1.068,-.346,.124,.091,.106,cream)
 s.box(0,.95,.08,.99,.093,1.42,blue)
 s.box(0,1.06,.2,.58,.117,.19,black)
 s.box(0,.28,1.25,.44,.65,.273,black)
 s.pole(.26,1.323,.58,.016,.7,cream)
 s.box(.114,1.55,.58,.284,.174,.02,red)
 s.mesh(boat)
 const lights=[0xff3521,0x51d7ff].map((c,i)=>{
  const lamp=group(boat,(i-.5)*.317,1.143,.2)
  let f=new Shape();f.ball(0,0,0,.143,.103,.091,c)
  f.box(0,.025,-.089,.143,.04,.014,0xfff7df)
  f.box(0,.025,.089,.143,.04,.014,0xfff7df)
  f.mesh(lamp);return lamp
 })
 const icon=marker('patrol'),water=waterways(coast,ferryContact,floor)
 const trail=V(),target=V()
 let heat=0,hidden=0,nearTime=0,retire=0,linger=0,lock=false,text=''
 let route=[],planAt=0,seenAt=0,inSight=false,stalled=0,wash=0
 let engaged=false,pace=0
 const dist=p=>hypot(p.x-boat.position.x,p.z-boat.position.z)
 // The cutter is a permanent member of the world. Between calls it makes a
 // small circuit in front of the pier, or sails back from its last call.
 const berth=a=>V(-2.25+2.88*sin(a),0,-1.82-1.14*cos(a))
 let loop=-.57,cruising=true,nextHome=0,returnPath=[],dispatches=0
 const swimmer=rescueSwimmer({Shape,group,scene,floor,coast,ferryContact,marker,sound})
 const diver=swimmer.root
 let below=0,breath=0,diverSight=false,cover=false
 boat.position.copy(berth(loop))
 boat.rotation.y=-PI*.5
 icon(boat.position.x,boat.position.z,true,boat.rotation.y)
 function alert(n,p){
  // A report changes the destination only. The boat stays on its current
  // course until it can turn, even if the call comes from across the bay.
  if(!heat){
   nearTime=0;below=0;stalled=0;engaged=false;dispatches++
   sound.whistle(false)
  }
  boat.visible=true;cruising=false
  heat=min(3,heat+n);hidden=0;seenAt=planAt=0
  trail.copy(p);route=[]
 }
 function finish(t,reason){
  if(!heat)return
  heat=0;nearTime=0;hidden=0;lock=false;below=0
  route=[];stalled=0;pace=0;engaged=false;swimmer.leave()
  nextHome=0;returnPath=[];retire=t+2.2
  $('plead').hidden=true
  if(reason==='gift'){
   notify('The diver accepts! All forgiven.  +15',2.6)
   award(15,'gift');sound.collect()
  }else if(reason==='cute'){
   notify('Forgiven! The patrol wants a photo.  +15',2.6)
   award(15,'cute');sound.whistle(true)
   $('love').classList.add('sent')
  }else if(reason==='escape'){
   notify('Lost the patrol!  +10',2.3);award(10,'escape')
  }else{
   onCaught()
   sound.whistle(false);linger=t+6
  }
 }
 function steer(dt,next,rate,pursuing=false){
  const b=boat.position,dx=next.x-b.x,dz=next.z-b.z,d=hypot(dx,dz)
  if(d<.001)return true
  const turn=atan2(-dx,-dz)-boat.rotation.y,delta=atan2(sin(turn),cos(turn))
  const yaw=delta*clamp(dt*7)
  if(pursuing)rate*=max(0,cos(delta-yaw))
  const step=min(d,rate*dt),n=max(1,Math.ceil(step/.27))
  for(let j=1;j<=n;j++){
   const f=step*j/(n*d)
   if(!water.open(b.x+dx*f,b.z+dz*f))return false
  }
  boat.rotation.y+=yaw
  b.x+=dx*step/d;b.z+=dz*step/d
  return true
 }
 function chase(dt,t){
  const b=boat.position,range=dist(trail)
  if(t>=planAt||hypot(trail.x-target.x,trail.z-target.z)>(range>24?4:1.6)){
   route=water.plot(b,trail)
   target.copy(trail)
   planAt=t+(route.length>1?1.1:.39)
  }
  const next=route[0]
  if(!next){pace=0;return}
  const d=hypot(next.x-b.x,next.z-b.z)
  // Smoothly blend out of the long-distance sprint before reaching swimmers.
  const f=clamp((range-9)/30),bonus=14.6*f*f*(3-2*f)
  const limit=2.57+heat*.86+bonus
  const desired=min(limit,route.length===1?d*2.5:Math.sqrt(4+22*d))
  pace+=max(-dt*14,min(dt*9,desired-pace))
  if(!steer(dt,next,min(limit,pace),true)){
   // A blocked leg triggers another search from the exact current position.
   pace=0;route=[];planAt=t+.14
  }else if(d<.14)route.shift()
 }
 function cruise(dt,t,p){
  const b=boat.position
  if(cruising){
   const next=berth(loop+dt*.31)
   if(p.y>-.79&&dist(p)<2.12&&next.distanceToSquared(p)<b.distanceToSquared(p))return
   if(steer(dt,next,1.2))loop+=dt*.31
   return
  }
  if(t<retire){
   const a=atan2(b.x-p.x,b.z-p.z)
   for(let turn of [0,.67,-.67,1.32,-1.32,1.83,-1.83]){
    if(steer(dt,V(b.x+sin(a+turn),0,b.z+cos(a+turn)),2.4))break
   }
   return
  }
  const goal=berth(loop)
  if(b.distanceTo(goal)<.18){cruising=true;return}
  if(p.y>-.8&&dist(p)<2.24)return
  if(t>=nextHome){
   nextHome=t+3
   returnPath=water.line(b,goal)?[goal]:water.plot(b,goal,true)
   if(!returnPath.length){loop+=.38;nextHome=t+.58;return}
  }
  const q=returnPath[0]
  if(!q)return
  const cruiseSpeed=2.37+4.5*clamp((dist(goal)-12)/38)
  if(!steer(dt,q,cruiseSpeed)){returnPath=[];nextHome=t+.19}
  else if(q.distanceTo(b)<.17){returnPath.shift();if(!returnPath.length)nextHome=t}
 }
 function show(p,angle,pleading){
  const agent=diver.visible?diver:boat,location=agent.position
  const distance=Math.round(location.distanceTo(p))
  const limit=diver.visible?5:8-heat
  const msg=hidden>.16?'Hiding · '+Math.ceil(3.35-hidden)+' s':
   nearTime>.5?'Spotted · '+Math.ceil(limit-nearTime)+' s':
   (diver.visible?'Diver':!heat?'Patrol':pace>6?'Boost':engaged?'Chase':'Incoming')+' · '+distance+' m'
  if(msg!==text){text=msg;$('watchText').textContent=msg}
  const bearing=angle-atan2(p.x-location.x,p.z-location.z)
  $('bearing').style.transform='rotate('+bearing+'rad)'
  $('watch').hidden=false
  $('plead').hidden=!heat||pleading||diver.visible||p.y<=-.12
  $('plead').setAttribute('data-ready',lock?'yes':'no')
  $('watch').setAttribute('data-level',String(heat))
  $('watch').setAttribute('data-diver',String(diver.visible))
  icon(boat.position.x,boat.position.z,true,boat.rotation.y)
 }
 function tick(dt,t,p,angle,pleading){
  const b=boat.position
  boat.visible=true
  const oldX=b.x,oldZ=b.z
  if(heat){
   const range=dist(p)
   if(t>=seenAt){
    inSight=range<18&&water.line(b,p,true)
    seenAt=t+.13
   }
   if(inSight&&range<13)engaged=true
   if(!pleading&&p.y<-.81){
    below+=dt
    if(!diver.visible&&below>.24&&range<10.5&&(inSight||range<4.4)){
     if(swimmer.deploy(b,p)){
      pace=0
      nearTime=0;breath=0;below=0;dispatches++
      notify('Diver in pursuit! Hide in kelp or dash away.',2.1)
     }
    }
   }else if(p.y>-.38||pleading){
    if(diver.visible){swimmer.leave();nearTime=0;seenAt=0}
    below=0
   }
   const kelp=p.y<-.47&&hypot(p.x-16,p.z-1)<10
   lock=!diver.visible&&inSight&&range<=10.5&&p.y>-.12
   // Hold alongside a dock if the last few metres would put the hull
   // inside a piling. Avoid oscillating between two nearby grid cells.
   const berth=inSight&&range<5.55&&(
    abs(p.z+8.2)<2.1&&p.x<3&&p.x>-25||
    range<4.85&&!water.line(b,water.approach(b,p))
   )
   let close=range<3.75||berth
   // Distance at the instant of a faraway report is not an escape.
   // Once spotted, a swimmer can still lose the boat behind a headland.
   let unseen=kelp||engaged&&(range>24||!inSight&&range>10)
   if(diver.visible){
    const d=diver.position.distanceTo(p)
    if(t>=breath){diverSight=swimmer.line(p);breath=t+.15}
    cover=kelp||swimmer.stuck>1.35||below>1.3&&(!diverSight||d>10)
    unseen=unseen||cover
    close=d<2.55&&diverSight
    swimmer.swim(dt,t,p,heat,!unseen)
   }else if(p.y<-.81&&engaged&&range<10.5)unseen=true
   if(!unseen&&!diver.visible)trail.copy(p)
   hidden=unseen?hidden+dt:max(0,hidden-dt*1.7)
   if(!pleading){
    nearTime=close&&!unseen&&(diver.visible||inSight)?nearTime+dt:max(0,nearTime-dt*2)
    if(hidden>3.35)finish(t,'escape')
    else if(nearTime>(diver.visible?5:8-heat))finish(t,'caught')
    else{
     if(berth||swimmer.entering){
      pace=0
      const turn=atan2(b.x-p.x,b.z-p.z)-boat.rotation.y
      boat.rotation.y+=atan2(sin(turn),cos(turn))*clamp(dt*5)
     }else chase(dt,t)
     const blocked=!diver.visible&&!close&&hypot(b.x-oldX,b.z-oldZ)<dt*.095
     stalled=blocked?stalled+dt:0
     if(stalled>1.8&&!route.length)planAt=min(planAt,t+.22)
     if(stalled>6)finish(t,'escape')
    }
   }else chase(dt,t)
  }else cruise(dt,t,p)
  wash+=(clamp(hypot(b.x-oldX,b.z-oldZ)/max(.0001,dt*3.4))-wash)*clamp(dt*4)
  boat.rotation.order='YXZ'
  boat.rotation.x=.016*sin(t*1.63)+.022*wash
  boat.rotation.z=.032*sin(t*2.3)
  b.y=wave(b.x,b.z)
  lights.forEach((m,i)=>m.scale.setScalar(heat?.97+.19*sin(t*8+i*PI):.71))
  show(p,angle,pleading)
 }
 function touch(p,r){
  const hit=swimmer.touch(p,r)
  if(hit)return hit
  if(!boat.visible||abs(p.y)>.48+r||dist(p)>1.42+r)return
  const q=boat.position.clone(),axis=V(sin(boat.rotation.y),0,cos(boat.rotation.y))
  q.addScaledVector(axis,min(.73,max(-.72,axis.dot(p.clone().sub(q)))))
  const gap=p.distanceTo(q)-.56
  if(gap<r)return {point:q.lerp(p,min(.995,.56/(.56+gap||1))),kind:'patrol',range:gap}
 }
 return {boat,diver,swimmer,tick,alert,touch,finish,get focus(){return diver.visible?diver:boat},get dispatches(){return dispatches},get heat(){return heat},get wash(){return wash},get boost(){return clamp((pace-5)/12)},canGift(p){return heat>0&&p.y<-.45&&diver.visible&&!swimmer.entering&&diver.position.distanceTo(p)<=5&&swimmer.line(p)},get canPlead(){return lock&&heat>0},slow:t=>t<linger}
}

export function surfboard({Shape,group,scene,marker,spot,id}){
 const root=group(scene,spot.x,0,spot.z),icon=marker('board'+id)
 const s=new Shape()
 s.grid(38,5,(u,v,i,j)=>{
  const a=u*PI*2,r=[0,.91,1,.99,.91,0][j],z=cos(a)*.987*r
  return [sin(a)*.328*r,[-.071,-.069,-.038,.014,.036,.039][j]+.063*max(0,-z)**4,z,[0xc72e1b,0xc72e1b,0xffca60,spot.paint,spot.paint,spot.paint][j]]
 })
 s.box(0,.046,0,.453,.019,1.31,0x274557)
 for(let i=-5;i<=5;i++)s.box(0,.058,i*.11,.407,.01,.024,0x446679)
 for(let d of [-1,1]){
  s.box(.255*d,.05,.15,.039,.022,.66,0xffdd87)
  s.ball(.129*d,-.10,.737,.05,.128,.136,0x173b50)
 }
 s.mesh(root)
 return {root,icon,spot,id,heading:spot.owner?.[3]||0}
}
