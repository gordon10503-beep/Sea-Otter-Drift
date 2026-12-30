import {patrolRules} from './tuning.js?v=82'
import {LIMIT} from './world.js?v=323'
import {rescueSwimmer} from './rescue.js?v=331'
import {Vector3} from './three.js'
const V=(...v)=>new Vector3(...v)
const {sin,cos,PI,atan2,min,max,abs,hypot}=Math
const clamp=x=>max(0,min(1,x))

// The launch draws more water than an otter. Test the full turning radius
// along each leg, including the hull of the moving ferry.
function waterways(coast,ferryContact,floor,other,second){
 const occupied=(x,z)=>second&&hypot(x-second.x,z-second.z)<2.79||Math.abs(x-other.x)<3&&Math.abs(z-other.z)<3&&
  (x-other.x)**2+(z-other.z)**2<2.79**2
 const test=V(),cells=new Map()
 function open(x,z,pad=0){
  if(x*x+z*z>(LIMIT-1.45)**2||floor(x,z)>-1.02)return false
  test.set(x,0,z)
  return !coast.nearest(test,1.4+pad)&&!ferryContact(test,1.43+pad)
 }
 function line(a,b,sight=false){
  const dx=b.x-a.x,dz=b.z-a.z
  const n=Math.ceil(hypot(dx,dz)/(sight?.28:.56))
  for(let i=1;i<=n;i++){
   const t=i/n,x=a.x+dx*t,z=a.z+dz*t
   // Pad by the chord error so a sampled leg cannot graze a reef between tests.
   if(!sight){if(occupied(x,z)||!open(x,z,.035))return false}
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
 const stride=2*LIMIT+3
 const steps=[[0,1],[1,0],[0,-1],[-1,0],[1,1],[-1,1],[-1,-1],[1,-1]]
 let revision=coast.revision
 function cell(x,z){
  if(revision!==coast.revision){cells.clear();revision=coast.revision}
  if(occupied(x,z))return false
  let key=x*stride+z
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
  for(let i=0;queue.length&&i<10000;i++){
   const q=pop()
   if(q!==start&&q.cost>costs.get(q.x*stride+q.z))continue
   const d=hypot(p.x-q.x,p.z-q.z)
   if(q!==start&&d<score){
    const clear=d<11&&line(q,p,true)
    const value=d+(clear?0:11)
    if(value<score){score=value;best=q}
    if(clear&&d<(home?1:3.46))break
   }
   if(best&&score<8&&q.rank>best.cost+14)break
   for(const [dx,dz] of steps){
    const x=q.x+dx,z=q.z+dz,key=x*stride+z,cost=q.cost+(dx&&dz?1.4142:1)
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
export function harbor({Shape,group,scene,coast,ferryContact,floor,wave,sound,$,notify,award,marker,onCaught=()=>{},points=()=>0,pursuitRate=()=>1}){
 function buildLaunch(boat,captain=false){
  const red=captain?0xff3025:0xe73929,blue=captain?0xb31123:0x165481
  const cream=captain?0x242834:0xf7f3e6,black=captain?0x0c1017:0x132e40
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
  for(const d of [-1,1]){
   s.box(d*.43,.35,.08,.036,.039,1.14,cream)
   s.box(d*.46,.51,-.186,.024,.16,.062,red,0,0)
  }
  if(captain){
   // Twin hooded lamps and a slotted radar array share the hull batch.
   s.pole(0,1.27,.49,.035,.49,black)
   s.box(0,1.46,.49,.71,.094,.1,cream)
   for(let j=-4;j<=4;j++)s.box(j*.07,1.46,.436,.032,.06,.016,0xa6bdc9)
   for(const d of [-1,1]){
    s.pole(d*.34,1.075,-.44,.037,.12,black)
    s.ball(d*.34,1.15,-.44,.091,.084,.1,black)
    s.ball(d*.34,1.15,-.506,.073,.068,.046,0xffdc82)
    s.ball(d*.34,1.15,-.536,.052,.049,.023,0xfffbe1)
    s.box(d*.526,.5,.83,.02,.023,.51,0xb4cbd5)
    for(const z of [.62,.84,1.07])s.pole(d*.526,.43,z,.011,.155,0xb4cbd5,undefined,6)
   }
   // Scarlet visor, twin exhausts and a brass command pennant.
   s.box(0,1.007,.08,.97,.033,1.39,black)
   s.box(0,.917,-.636,.92,.062,.052,red)
   s.box(0,.426,-.55,.72,.085,.08,red)
   s.box(0,1.45,.58,.55,.062,.075,black)
   s.box(.111,1.565,.58,.29,.047,.029,0xffce61)
   for(let d of [-1,1]){
    s.pole(d*.31,.691,.901,.082,.62,black)
    s.pole(d*.31,.942,.901,.088,.12,red)
    s.box(.485*d,.532,.125,.03,.082,.94,red)
    s.box(.25*d,.868,-.618,.21,.038,.029,0xffdb78)
    for(let j=0;j<3;j++)s.box(d*.507,.54,.26-j*.117,.026,.173,.041,0xffda75,.0,0)
    s.box(.159*d,1.04,-.29,.33,.032,.086,red,d*.65)
   }
  }
  s.mesh(boat)
  return [0xff3521,captain?0xff462c:0x51d7ff].map((c,i)=>{
   const lamp=group(boat,(i-.5)*.317,1.143,.2)
   let f=new Shape();f.ball(0,0,0,.143,.103,.091,c)
   f.box(0,.025,-.089,.143,.04,.014,0xfff7df)
   f.box(0,.025,.089,.143,.04,.014,0xfff7df)
   f.mesh(lamp);return lamp
  })
 }
 const boat=group(scene),lights=buildLaunch(boat)
 const icon=marker('patrol')
 // A second cutter is moored in Blue Channel from the start. Its crew
 // only joins a chase after the bay's 1,000 point alert threshold.
 const backup=boat.clone(),mooring=V(-2.25,0,31),signal=marker('backup')
 backup.position.copy(mooring);scene.add(backup)
 const water=waterways(coast,ferryContact,floor,backup.position)
 const wingWater=waterways(coast,ferryContact,floor,boat.position)
 const stripe=new Shape()
 for(const d of [-1,1])stripe.box(.455*d,.634,-.22,.022,.31,.082,0xffbe33)
 stripe.box(0,1.049,.21,.83,.047,.37,0xffc72a)
 stripe.mesh(backup)
 const escort={boat:backup,wash:0,boost:0,active:false}
 const third=group(scene),beacons=buildLaunch(third,true),base3=V(26,0,17),flag3=marker('backup3')
 third.position.copy(base3)
 const captainWater=waterways(coast,ferryContact,floor,boat.position,backup.position)
 const reserve={boat:third,active:false,wash:0,boost:0}
 let route3=[],plan3=0,r3=Infinity,sight3=false
 let interceptAngle=null,passSide=0
 function captainGoal(b,p){
  // Score the openings around the predicted swimmer, favouring an opposite
  // bearing to the nearer cutter while the wing closes the other flank.
  const speed=hypot(motion.x,motion.z)
  const lead=min(.92,.16+r3*.048,5/max(.1,speed))
  const x=p.x+motion.x*lead,z=p.z+motion.z*lead
  const crew=[boat.position,backup.position].map(v=>{
   const r=hypot(v.x-x,v.z-z)
   return {dx:(v.x-x)/max(.01,r),dz:(v.z-z)/max(.01,r),r}
  }).sort((a,b)=>a.r-b.r)
  let best=-Infinity,goal=null
  for(let i=0;i<16;i++){
   const a=i*PI/8,u=cos(a),v=sin(a)
   const ahead=(u*motion.x+v*motion.z)/max(2,speed)
   const radius=3.16+.64*clamp(ahead)
   const q=V(x+u*radius,0,z+v*radius)
   if([boat,backup].some(h=>hypot(h.position.x-q.x,h.position.z-q.z)<2.86))continue
   const dot=c=>u*c.dx+v*c.dz
   const angleBonus=interceptAngle===null?0:.54*cos(a-interceptAngle)
   const score=-1.85*dot(crew[0])-.84*dot(crew[1])+1.48*ahead+angleBonus
    -.072*hypot(b.x-q.x,b.z-q.z)
   if(score<=best||!captainWater.open(q.x,q.z,.14)||!captainWater.line(q,p,true))continue
   best=score;goal=q
  }
  if(!goal)return captainWater.approach(b,p)
  interceptAngle=atan2(goal.z-z,goal.x-x)
  return goal
 }
 function intercept(dt,t,p){
  const b=third.position,active=points()>=patrolRules.captainAt&&heat>0
  if(reserve.active!==active){plan3=0;route3=[];interceptAngle=null;passSide=0}
  reserve.active=active
  r3=hypot(p.x-b.x,p.z-b.z)
  sight3=active&&r3<17&&water.line(b,p,true)
  if(t>=plan3){
   let goal=active?captainGoal(b,p):base3
   if(active&&p.y>-.8&&r3<18){
    const dx=goal.x-b.x,dz=goal.z-b.z
    const u=clamp(((p.x-b.x)*dx+(p.z-b.z)*dz)/max(.01,dx*dx+dz*dz))
    const clearance=hypot(b.x+u*dx-p.x,b.z+u*dz-p.z)
    if(clearance<2.65&&u>.01){
     // Sweep around the swimmer on a consistent side until the lane clears.
     const bearing=atan2(b.z-p.z,b.x-p.x)
     const side=passSide||Math.sign((b.x-p.x)*dz-(b.z-p.z)*dx)||1
     for(const dir of [side,-side]){
      const angle=bearing+dir*1.02
      const arc=V(p.x+4.32*cos(angle)+motion.x*.24,0,p.z+4.32*sin(angle)+motion.z*.24)
      if(captainWater.line(b,arc)){goal=arc;passSide=dir;break}
     }
    }else passSide=0
   }
   route3=captainWater.line(b,goal)?[goal]:captainWater.plot(b,goal,true)
   plan3=t+(active?(route3.length>1?.39:.18):2)
  }
  // The shared steering routine applies the companion slowdown once.
  const speed=active?min(21,7.5+r3*.43):3.5
  const next=route3[0],x=b.x,z=b.z
  if(next&&!swimmers[2]?.entering){
   const d=hypot(next.x-x,next.z-z)
   if(d<.24)route3.shift()
   else if(!steer(dt,next,min(speed,4.6*d),true,third)){
    plan3=min(plan3,t+.09)
    // Slide along a blocking hull rather than piling up behind it.
    const nearest=[boat,backup].sort((a,c)=>a.position.distanceToSquared(b)-c.position.distanceToSquared(b))[0].position
    const normal=atan2(z-nearest.z,x-nearest.x)
    const sign=sin(atan2(next.z-z,next.x-x)-normal)>=0?1:-1
    for(const offset of [sign,-sign]){
     const angle=normal+offset*1.31
     if(steer(dt,V(x+cos(angle),0,z+sin(angle)),4,false,third))break
    }
   }
  }
  beacons.forEach((light,i)=>light.scale.setScalar(active?1.05+.33*sin(15*t+PI*i):.62))
  b.y=wave(b.x,b.z);reserve.wash=clamp(hypot(b.x-x,b.z-z)/max(.001,dt*4));reserve.boost=clamp((speed-5)/13)
  flag3(b.x,b.z,reserve.active)
 }
 const alongside=p=>abs(p.z+8.2)<2.1&&p.x<3&&p.x>-25
 let escortSpeed=0,planWing=0,wingRoute=[],wingSight=false,wingRange=Infinity,closest=boat
 const trail=V(),target=V()
 let deepReport=false
 let heat=0,hidden=0,nearTime=0,retire=0,linger=0,lock=false,text=''
 let route=[],planAt=0,seenAt=0,inSight=false,stalled=0,wash=0
 let engaged=false,pace=0
 const dist=p=>hypot(p.x-boat.position.x,p.z-boat.position.z)
 // The cutter is a permanent member of the world. Between calls it makes a
 // small circuit in front of the pier, or sails back from its last call.
 const berth=a=>V(-2.25+2.88*sin(a),0,-1.82-1.14*cos(a))
 let loop=-.57,cruising=true,nextHome=0,returnPath=[],dispatches=0
 const swimmers=['diver','diver2','diver3'].map(id=>rescueSwimmer({Shape,group,scene,floor,coast,ferryContact,marker,sound,id}))
 const [leadDiver,wingDiver,thirdDiver]=swimmers
 const visitors=[[-6,10],[12,24],[28,33],[-19,-12],[42,18],[-34,37]].map(([x,z],i)=>{
  const u=rescueSwimmer({Shape,group,scene,floor,coast,ferryContact,friendly:true,marker:()=>()=>{},sound:{bubble(){}}})
  const y=Math.max(-5-i%3,floor(x,z)+1.8)
  u.root.position.set(x,y,z)
  return {x,y,z,u}
 })
 function tour(dt,t,p){
  visitors.forEach(({x,y,z,u},i)=>{
   u.root.visible=hypot(x-p.x,z-p.z)<56
   if(!u.root.visible)return
   const a=.23*t+i
   const q=V(x+3.5*sin(a),y+.7*cos(a*2),z+2.7*cos(a))
   const elapsed=t-(visitors[i].waveAt??-10)
   const waving=elapsed<2.4
   u.swim(dt,t,waving?p:q,0,true,waving?0:.28,p)
   u.wave(waving?elapsed:0)
  })
 }
 const homes=[boat,backup,third],idle={visible:false}
 const pursuing=()=>diver.visible&&!swimmer.returning
 let swimmer=leadDiver,diver=swimmer.root,below=0
 function focusDiver(unit){
  swimmer=unit;diver=unit.root
 }
 function recall(){
  for(const unit of swimmers){unit.returning=false;unit.leave()}
  focusDiver(leadDiver)
 }
 function giftTarget(p){
  if(!heat||p.y>=-.45)return
  return swimmers.find(u=>u.root.visible&&!u.returning&&!u.entering&&u.root.position.distanceTo(p)<=5&&u.line(p))
 }
 boat.position.copy(berth(loop))
 boat.rotation.y=-PI*.5
 icon(boat.position.x,boat.position.z,true,boat.rotation.y)
 function alert(n,p){
  // A report changes the destination only. The boat stays on its current
  // course until it can turn, even if the call comes from across the bay.
  if(!heat){
   nearTime=0;below=0;stalled=0;engaged=false;dispatches++
   tracking=false;flank=0;planWing=0;observed.copy(p)
   sound.whistle(false)
  }
  boat.visible=true;cruising=false
  heat=min(3,heat+n);hidden=0;seenAt=planAt=0
  trail.copy(p);route=[]
  deepReport=p.y<-.81
  if(deepReport){
   below=0;observed.copy(trail);planWing=plan3=0
   for(const unit of swimmers)if(unit.root.visible&&!unit.returning){
    unit.report(trail);unit.checkAt=0
   }
  }
 }
 function finish(t,reason){
  if(!heat)return
  heat=0;nearTime=0;hidden=0;lock=false;below=0
  boxed=false;escort.active=false;flank=0;flanking=false;wingRoute=[];planWing=0;wingRange=Infinity;wingSight=false
  route=[];stalled=0;pace=0;engaged=false;recall()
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
 function steer(dt,next,rate,pursuing=false,vessel=boat){
  const other=vessel===boat?backup.position:boat.position
  const b=vessel.position,dx=next.x-b.x,dz=next.z-b.z,d=hypot(dx,dz)
  if(d<.001)return true
  const turn=atan2(-dx,-dz)-vessel.rotation.y,delta=atan2(sin(turn),cos(turn))
  const yaw=delta*clamp(dt*(vessel===third?9:7))
  if(vessel===third)rate*=patrolRules.captainSpeedScale
  if(pursuing)rate*=max(0,cos(delta-yaw))*(heat?pursuitRate(vessel.position):1)
  const step=min(d,rate*dt),n=max(1,Math.ceil(step/.27))
  for(let j=1;j<=n;j++){
   const f=step*j/(n*d)
   const x=b.x+dx*f,z=b.z+dz*f
   if(!water.open(x,z))return false
   for(const v of homes)if(v!==vessel&&hypot(x-v.position.x,z-v.position.z)<min(2.65,hypot(b.x-v.position.x,b.z-v.position.z)))return false
   const gap=hypot(x-other.x,z-other.z)
   if(gap<2.65&&gap<hypot(b.x-other.x,b.z-other.z))return false
  }
  vessel.rotation.y+=yaw
  b.x+=dx*step/d;b.z+=dz*step/d
  return true
 }
 // Track a short, filtered surface velocity. A dive leaves both launches
 // guarding the last sighting while the diver searches underwater.
 const observed=V(),motion=V()
 let tracking=false,flank=0,flanking=false,boxed=false
 function observe(p,dt){
  if(tracking&&p.y>=-.81&&dt>0){
   const dx=p.x-observed.x,dz=p.z-observed.z
   const weight=1-Math.exp(-dt*5)
   if(hypot(dx,dz)>12*dt+.08)motion.set(0,0,0)
   else{
    motion.x+=(dx/dt-motion.x)*weight
    motion.z+=(dz/dt-motion.z)*weight
   }
  }else motion.set(0,0,0)
  tracking=p.y>=-.81
  if(tracking)observed.copy(p)
 }
 function wingGoal(p){
  const lead=boat.position,b=backup.position
  const dx=p.x-lead.x,dz=p.z-lead.z,range=max(.1,hypot(dx,dz))
  const bx=b.x-p.x,bz=b.z-p.z,r=hypot(bx,bz)
  const speed=hypot(motion.x,motion.z)
  const farSide=atan2(dx,dz)
  const leadTime=min(1.24,.29+r*.066,5/max(.1,speed))
  // Bias towards the escape lane without giving up the opposite side.
  const drift=atan2(motion.x*dz-motion.z*dx,range*max(2.7,speed))
  const angle=farSide+drift*.68
  const radius=range<6?2.78:3.52
  const goal=V()
  function tryLane(a,d,seconds){
   goal.set(p.x+d*sin(a)+motion.x*seconds,0,p.z+d*cos(a)+motion.z*seconds)
   return wingWater.open(goal.x,goal.z,.09)&&goal.distanceToSquared(lead)>8.1&&wingWater.line(goal,p,true)
  }
  // Don't drive straight through the player to reach the far side.
  // Go around a moving perimeter, holding the chosen turn across replans.
  const bearing=atan2(bx,bz)
  const diff=atan2(sin(angle-bearing),cos(angle-bearing))
  const wide=Math.abs(diff)>(flank?1.03:1.34)
  flanking=false
  if(wide&&r>.1){
   const preferred=flank||Math.sign(diff)||1
   const arc=min(1.04,abs(diff))
   for(const sign of [preferred,-preferred]){
    // In a narrow channel, close on the near side instead of reversing
    // the turn every replan and blocking the lead boat.
    if(sign!==preferred&&flank&&r<6&&wingWater.line(b,p,true))return wingWater.approach(b,p)
    for(const step of [arc,arc*.64,arc*.36]){
     const a=bearing+sign*step
     for(const d of [5.3,3.96,6.7]){
      if(!tryLane(a,d,min(.58,leadTime)))continue
      if(r<10&&!wingWater.line(b,goal))continue
      flank=sign;flanking=true
      return goal
     }
    }
   }
  }
  flank=0
  // If the predicted intercept is behind a wall, cover a clear exit.
  for(const ahead of [leadTime,0]){
   for(const offset of [0,.48,-.48,.96,-.96,1.4,-1.4,1.86,-1.86]){
    if(tryLane(angle+offset,radius,ahead))return goal
   }
   if(speed<.1)break
  }
  return wingWater.approach(b,p)
 }
 function moveWing(dt,t,p){
  const b=backup.position,unlocked=points()>=patrolRules.secondAt
  const active=unlocked&&heat>0
  if(escort.active!==active){
   escort.active=active;planWing=0;wingRoute=[];observed.copy(p);tracking=false
  }
  const initialX=b.x,initialZ=b.z
  if(active)observe(p,dt)
  const holding=active&&alongside(p)&&hypot(p.x-b.x,p.z-b.z)<5.55&&wingWater.line(b,p,true)&&
   (b.x-p.x)*(boat.position.x-p.x)+(b.z-p.z)*(boat.position.z-p.z)<0
  if(holding){wingRoute=[];planWing=0}
  if(!holding&&t>=planWing){
   const aim=active?wingGoal(observed):mooring
   wingRoute=wingWater.line(b,aim)?[aim]:wingWater.plot(b,aim,true)
   planWing=t+(wingRoute.length!==1?.56:active?.20:.55)
  }
  const goal=wingRoute.at(-1)??b
  const distance=hypot(goal.x-b.x,goal.z-b.z)
  if(distance>.17&&!(p.y>-.6&&hypot(p.x-b.x,p.z-b.z)<2.3&&!active)){
   const next=wingRoute[0]
   if(next){
    const d=hypot(next.x-b.x,next.z-b.z)
    const f=clamp((distance-8)/31)
    const intercept=flanking?3.4:min(1.65,hypot(motion.x,motion.z)*.48)
    const limit=active?min(18.9,3.56+.74*heat+intercept+13.6*f*f*(3-2*f)):3.65
    const desired=min(limit,wingRoute.length===1?d*(flanking?3.6:2.5):Math.sqrt(4+20*d))
    escortSpeed+=max(-dt*13,min(dt*8.5,desired-escortSpeed))
    if(!steer(dt,next,min(limit,escortSpeed),true,backup)){
     // Pass a launch in the channel sideways, without moving either hull
     // to a replacement point or crossing through the other boat.
     const angle=atan2(b.x-boat.position.x,b.z-boat.position.z)
     for(const offset of [1.38,-1.38,.45,-.45]){
      if(steer(dt,V(b.x+sin(angle+offset),0,b.z+cos(angle+offset)),3.12,false,backup))break
     }
     wingRoute=[];planWing=t+.22;escortSpeed=0
    }else if(d<.17){wingRoute.shift();if(!wingRoute.length)planWing=t}
   }
  }else{
   escortSpeed=0
   if(active){
    const turn=atan2(b.x-p.x,b.z-p.z)-backup.rotation.y
    backup.rotation.y+=atan2(sin(turn),cos(turn))*clamp(dt*5)
   }
  }
  const speed=hypot(initialX-b.x,initialZ-b.z)/max(.00001,dt)
  escort.wash+=(clamp(speed/3.4)-escort.wash)*clamp(dt*4)
  escort.boost=clamp((speed-5)/12)
  backup.rotation.order='YXZ'
  backup.rotation.z=.029*sin(t*2.42)
  backup.rotation.x=.02*sin(t*1.74)+.023*escort.wash
  b.y=wave(b.x,b.z)
  wingRange=active?hypot(b.x-p.x,b.z-p.z):Infinity
  wingSight=wingRange<18&&wingWater.line(b,p,true)
  signal(b.x,b.z,unlocked)
 }
 function chase(dt,t){
  const b=boat.position,range=dist(trail)
  if(t>=planAt||hypot(trail.x-target.x,trail.z-target.z)>(range>24?4:1.6)){
   route=water.plot(b,trail)
   target.copy(trail)
   planAt=t+(route.length>1?1.1:.39)
  }
  const next=route[0]
  if(!next){
   pace=0
   if(stalled>.38){
    // Back out of a narrow anchorage before trying the route again.
    for(let j=0;j<16;j++){
     const a=j*PI/8
     const q=V(b.x+sin(a)*1.4,0,b.z+cos(a)*1.4)
     if(water.open(q.x,q.z,.24)&&steer(dt,q,2.3)){route=[q];planAt=t+.68;break}
    }
   }
   return
  }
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
  // Use hysteresis when two launches are nearly equidistant.
  const margin=closest===backup?-.6:.6
  closest=escort.active&&wingRange+margin<dist(p)?backup:boat
  if(reserve.active&&r3+.4<hypot(p.x-closest.position.x,p.z-closest.position.z))closest=third
  const agent=pursuing()?diver:closest,location=agent.position
  const distance=Math.round(location.distanceTo(p))
  const limit=pursuing()?5:8-heat
  const msg=(heat&&(pursuing()?leadDiver.root.visible&&wingDiver.root.visible:escort.active)?(reserve.active?'×3 · ':'×2 · '):'')+(hidden>.16?'Hiding · '+Math.ceil(3.35-hidden)+' s':
   boxed?'Boxed · '+Math.ceil((limit-nearTime)/1.4)+' s':
   nearTime>.5?'Spotted · '+Math.ceil(limit-nearTime)+' s':
   (pursuing()?swimmer.searching?'Search':'Diver':!heat?'Patrol':pace>6?'Boost':engaged?'Chase':'Incoming')+' · '+distance+' m')
  if(msg!==text){text=msg;$('watchText').textContent=msg}
  $('watch').hidden=false
  $('plead').hidden=!heat||pleading||pursuing()||p.y<=-.12
  $('plead').setAttribute('data-ready',lock?'yes':'no')
  $('watch').setAttribute('data-level',String(heat))
  $('watch').setAttribute('data-diver',String(pursuing()))
  icon(boat.position.x,boat.position.z,true,boat.rotation.y)
 }
 function tick(dt,t,p,angle,pleading){
  const b=boat.position
  boat.visible=true
  tour(dt,t,p)
  // Every launch answers the same impact. A diver must actually see the
  // otter before it can adjust course away from that point underwater.
  if(p.y>=-.38)deepReport=false
  const destination=heat&&deepReport?trail:p
  intercept(dt,t,destination)
  swimmers.forEach((unit,i)=>{
   if(!unit.returning)return
   const home=homes[i].position.clone();home.y=-.64
   if(unit.root.position.distanceTo(home)<.94){unit.returning=false;unit.leave();return}
   unit.swim(dt,t,home,3,true,2.2,null,true)
  })
  if(!wingDiver.entering)moveWing(dt,t,destination)
  const oldX=b.x,oldZ=b.z
  if(heat){
   const range=dist(destination)
   if(t>=seenAt){
    inSight=range<18&&water.line(b,destination,true)
    seenAt=t+.13
   }
   if(inSight&&range<13||wingSight&&wingRange<13||sight3&&r3<13)engaged=true
   if(!pleading&&p.y<-.81){
    below+=dt
    if(below>.24){
     for(const [i,unit] of swimmers.entries()){
      if(unit.root.visible)continue
      const wing=unit===wingDiver
      if(unit===thirdDiver&&(!reserve.active||!deepReport&&!sight3))continue
      if(wing&&!escort.active)continue
      const distance=unit===thirdDiver?r3:wing?wingRange:range
      if(distance>=10.5||(!deepReport&&!(unit===thirdDiver?sight3:wing?wingSight:inSight)&&distance>=4.4))continue
      if(!unit.deploy(homes[i].position,destination))continue
      if(!deepReport){
       // A surface chase that turns into a dive leaves a splash for the
       // other boats. They cannot see subsequent turns through the water.
       deepReport=true;trail.copy(p);observed.copy(p)
      }
      unit.checkAt=0
      if(!wing)pace=0
      if(!pursuing()||unit===swimmer){nearTime=0;focusDiver(unit)}
      dispatches++
      notify(p.y< -20?'Divers heard you! Slip behind the rock or station.':leadDiver.root.visible&&wingDiver.root.visible?'Two divers! Break away or hide in kelp.':'Diver in pursuit! Hide in kelp or dash away.',2.1)
     }
    }
   }else if(p.y>-.38||pleading){
    if(pursuing()){for(const u of swimmers)if(u.root.visible)u.returning=true;nearTime=0;seenAt=0}
    below=0
   }
   const kelp=p.y<-.47&&hypot(p.x-16,p.z-1)<10
   lock=!pursuing()&&(sight3&&r3<=10.5||inSight&&range<=10.5||wingSight&&wingRange<=10.5)&&p.y>-.12
   // Hold alongside a dock if the last few metres would put the hull
   // inside a piling. Avoid oscillating between two nearby grid cells.
   const berth=!deepReport&&inSight&&range<5.55&&(
    alongside(p)||
    range<4.85&&!water.line(b,water.approach(b,p))
   )
   const wingHeld=wingSight&&wingRange<(alongside(p)?5.55:3.75)&&p.y>-.81
   // Only a visible angle of at least 120 degrees
   // counts as containment. Either side opening up restores normal timing.
   const wing=backup.position
   const dot=(b.x-p.x)*(wing.x-p.x)+(b.z-p.z)*(wing.z-p.z)
   boxed=escort.active&&!pursuing()&&p.y>-.35&&wingSight&&inSight&&
    range<5.6&&wingRange<5.6&&dot<-.5*range*wingRange
   if(!pursuing()&&p.y>-.35&&sight3&&r3<5.6){
    for(const v of [boat,backup]){
     const x=v.position.x-p.x,z=v.position.z-p.z,d=hypot(x,z)
     if(d<5.6&&x*(third.position.x-p.x)+z*(third.position.z-p.z)<-.5*d*r3&&water.line(v.position,p,true))boxed=true
    }
   }
   let close=sight3&&r3<3.75||boxed||range<3.75&&inSight||berth||wingHeld
   // Distance at the instant of a faraway report is not an escape.
   // Once spotted, a swimmer can still lose the boat behind a headland.
   let unseen=kelp||engaged&&(!sight3||p.y<-.81)&&(!wingSight||p.y<-.81)&&(range>24||!inSight&&range>10)
   if(pursuing()){
    // Either diver can maintain pursuit. Use 3-D sight for capture,
    // independent of whether the surface launches can see over a pier.
    let nearest=Infinity,preferred=swimmer,point=null
    unseen=true;close=false
    for(const unit of swimmers){
     if(!unit.root.visible||unit.returning)continue
     const d=unit.root.position.distanceTo(p)
     const fresh=t>=unit.checkAt||d<2.55
     if(fresh){
      unit.sight=d<23&&!kelp&&unit.line(p);unit.checkAt=t+.12
     }
     const sees=unit.sight&&!kelp&&unit.stuck<1.35
     const tracking=sees&&d<23
     const goal=unit.pursue(dt,t,p,tracking,fresh)
     if(tracking||(unit.entering||unit.searching)&&!kelp)unseen=false
     // The first diver with sight goes straight for the intercept. Only
     // reinforcements cut across, approaching from opposite sides.
     if(tracking&&!point)point=unit.root.position
     else if(tracking&&d>2.5){
      const a=atan2(point.z-goal.z,point.x-goal.x)+(unit===thirdDiver?-2.09:2.09)
      goal.x+=1.85*cos(a);goal.z+=1.85*sin(a)
      goal.y+=unit===thirdDiver?.85:-.38
     }
     let partner=null
     for(const other of swimmers){
      if(other===unit||!other.root.visible)continue
      const from=unit.root.position
      if(!partner||from.distanceToSquared(other.root.position)<from.distanceToSquared(partner))partner=other.root.position
     }
     unit.swim(dt,t,goal,heat,!kelp,pursuitRate(unit.root.position),partner)
     if(tracking&&!unit.entering&&d<2.55)close=true
     const score=d+(sees?0:25)+(unit===preferred?0:.55)
     if(score<nearest){nearest=score;focusDiver(unit)}
    }
   }else if(p.y<-.81){
    // A surface launch cannot catch a swimmer through a wreck. Give the
    // boats time to arrive, but end an unreachable call even in open sight.
    close=false
    if(engaged&&range<10.5||below>28)unseen=true
   }
   if(!unseen&&!pursuing()&&!deepReport)trail.copy(p)
   hidden=unseen?hidden+dt:max(0,hidden-dt*1.7)
   if(!pleading){
    nearTime=close&&!unseen&&(pursuing()||inSight||wingSight||sight3)?nearTime+dt*(boxed?1.4:1):max(0,nearTime-dt*2)
    if(hidden>3.35)finish(t,'escape')
    else if(nearTime>(pursuing()?5:8-heat))finish(t,'caught')
    else{
     if(berth||leadDiver.entering||wingHeld&&range<8&&!inSight){
      pace=0
      const turn=atan2(b.x-destination.x,b.z-destination.z)-boat.rotation.y
      boat.rotation.y+=atan2(sin(turn),cos(turn))*clamp(dt*5)
     }else chase(dt,t)
     const blocked=!pursuing()&&!close&&hypot(b.x-oldX,b.z-oldZ)<dt*.095
     stalled=blocked?stalled+dt:0
     if(stalled>1.8&&!route.length)planAt=min(planAt,t+.22)
     if(stalled>6&&!wingSight)finish(t,'escape')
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
  return thirdDiver.touch(p,r)||hullTouch(third,p,r)||leadDiver.touch(p,r)||wingDiver.touch(p,r)||hullTouch(boat,p,r)||hullTouch(backup,p,r)
 }
 function hullTouch(boat,p,r){
  if(!boat.visible||abs(p.y)>.48+r||hypot(p.x-boat.position.x,p.z-boat.position.z)>1.42+r)return
  const q=boat.position.clone(),axis=V(sin(boat.rotation.y),0,cos(boat.rotation.y))
  q.addScaledVector(axis,min(.73,max(-.72,axis.dot(p.clone().sub(q)))))
  const gap=p.distanceTo(q)-.56
  if(gap<r)return {point:q.lerp(p,min(.995,.56/(.56+gap||1))),kind:'patrol',range:gap}
 }
 return {boat,escort,reserve,visitors,swimmers,get diver(){return pursuing()?diver:idle},get swimmer(){return swimmer},giftTarget,tick,alert,touch,finish,get focus(){return pursuing()?diver:closest},get boxed(){return boxed},get dispatches(){return dispatches},get heat(){return heat},get wash(){return wash},get boost(){return clamp((pace-5)/12)},canGift(p){return !!giftTarget(p)},get canPlead(){return lock&&heat>0},slow:t=>t<linger}
}

export function surfboard({Shape,group,scene,marker,spot,id}){
 const root=group(scene,spot.x,0,spot.z),icon=marker('board'+id)
 const s=new Shape()
 s.grid(38,5,(u,v,i,j)=>{
  const a=u*PI*2,r=[0,.91,1,.99,.91,0][j],z=cos(a)*.987*r
  return [sin(a)*.328*r,[-.071,-.069,-.038,.014,.036,.039][j]+.063*max(0,-z)**4,z,[0xc72e1b,0xc72e1b,0xffca60,spot.paint,spot.paint,spot.paint][j]]
 })
 for(const d of [-1,1]){
  s.tri([0,.092,-.91],[.146*d,.057,-.677],[0,.069,-.764],0xffefb2)
  s.tri([0,.053,.69],[.123*d,.047,.78],[0,.051,.84],0x163c53)
 }
 s.box(0,.046,0,.453,.019,1.31,0x274557)
 for(let i=-5;i<=5;i++)s.box(0,.058,i*.11,.407,.01,.024,0x446679)
 for(let d of [-1,1]){
  s.box(.255*d,.05,.15,.039,.022,.66,0xffdd87)
  s.ball(.129*d,-.10,.737,.05,.128,.136,0x173b50)
 }
 s.mesh(root)
 return {root,icon,spot,id,heading:spot.owner?.[3]||0}
}
