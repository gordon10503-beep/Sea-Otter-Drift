// The survey boat faces local -Z. Only the local hull moves through contact
// space. The ballast and lifted net have their own world positions.
const {PI,sin,cos,atan2,max,min,exp}=Math,tau=2*PI
const X=-109,Y=-31,Z=114
const gold=0xffb331,ochre=0xd87821,orange=0xf05b2c,cream=0xffefc9,
 teal=0x297987,navy=0x132d40,rubber=0x0e212e,iron=0x536f77,brass=0xe4a34d
const sides=[-1,1]
function ease(t){
 const k=max(0,min(1,t))
 return k*k*(3-2*k)
}

// Cross sections from the window frame to the stern bearing.
const sections=[
 [-1.19,.35,.27,.07],[-1.125,.558,.388,.057],[-.998,.696,.505,.042],
 [-.78,.774,.583,.027],[-.53,.802,.627,.018],[-.37,.81,.643,.012],
 [-.12,.816,.652,.012],[.22,.786,.633,.016],[.346,.748,.606,.022],
 [.473,.707,.57,.033],[.613,.627,.507,.044],[.769,.532,.431,.057],
 [.93,.404,.334,.066],[1.087,.276,.232,.074],[1.25,.16,.146,.077],
 [1.36,.089,.085,.08]
]
function shell({tint},hull){
 hull.grid(28,sections.length-1,(u,v,k,j)=>{
  const [z,w,h,y]=sections[j],a=u*tau,s=sin(a),c=cos(a)
  const paint=c<-.57?navy:c<-.41?iron:c<-.12?ochre:
   j===8||j===9?cream:j>=11?orange:gold
  const gloss=.87-.16*s+.24*c+.034*cos(8*a+3.8*j)
  return [w*s,y+h*c,z,tint(paint,gloss)]
 })
 hull.ball(0,.023,-1.086,.496,.41,.125,gold,0,0,0,16)
 for(const j of [3,10,13]){
  const [z,w,h,y]=sections[j]
  hull.grid(24,2,(u,v)=>{
   const a=u*tau
   return [(w+.018)*sin(a),y+(h+.018)*cos(a),z+(v-.5)*.046,v===.5?iron:navy]
  })
 }
}
// Turned flanges and recessed glass use a single local lathe around Z.
function ring(g,x,y,z,r,w,depth,col,n=21){
 g.grid(n,4,(u,v)=>{
  const a=u*tau,b=v*tau,d=r+w*cos(b)
  return [x+d*sin(a),y+d*cos(a),z+depth*sin(b),col]
 })
}
function windows({beam,tint},hull,fine,light){
 for(const d of sides){
  const x=d*.315,y=.075
  hull.ball(x,y,-1.079,.309,.312,.18,ochre,0,0,0,16)
  ring(hull,x,y,-1.173,.249,.059,.081,navy)
  ring(hull,x,y,-1.244,.235,.042,.028,cream)
  ring(hull,x,y,-1.261,.203,.018,.02,brass)
  for(let i=0;i<10;i++){
   const a=(i+.5)*tau/10
   fine.ball(x+.24*sin(a),y+.24*cos(a),-1.271,.012,.012,.009,iron,0,0,0,5)
  }
  // A dark glass centre with a kingfisher-blue lower reflection.
  hull.grid(24,5,(u,v)=>{
   const a=u*tau,r=.2*v,k=v*v*(.46-.4*cos(a))
   return [x+r*sin(a),y+r*cos(a),-1.262-.071*(1-v*v),
    [.024+.096*k,.075+.77*k,.139+.818*k]]
  })
  fine.ball(x-.066,y+.086,-1.313,.046,.027,.008,0x80bfd1,.23,.15,-.46,8)
  fine.ball(x+.072,y+.048,-1.32,.016,.016,.007,0xe1fffd,0,0,0,6)
  const glint=[1.72,2.27,2.31]
  light.ball(x-.072,y+.091,-1.329,.03,.032,.009,glint,0,0,0,7)
  for(const a of [0,PI/2])light.ball(x-.072,y+.091,-1.331,.009,.059,.007,glint,0,0,a,6)
  light.grid(15,1,(u,v)=>{
   const a=2.3+1.61*u,r=.158+.016*v
   return [x+r*sin(a),y+r*cos(a),-1.289+.011*v,tint([.35,1.72,1.94],.65+.43*sin(u*PI))]
  })
  // Hooded work lights, mounted to the frame under the windows.
  const a=.512*d
  beam(hull,[a,-.235,-.814],[a,-.235,-1.097],.105,iron)
  ring(hull,a,-.235,-1.1,.092,.023,.026,brass,14)
  hull.ball(a,-.235,-1.099,.084,.083,.029,0x8b744c)
  light.ball(a,-.235,-1.111,.084,.083,.037,[2.43,2.17,1.21])
 }
}

function fittings({beam},hull,fine,light){
 // An offset survey mast leaves the lifting eye and circular hatch clear.
 hull.pole(0,.617,-.17,.354,.125,navy,.328,18)
 hull.pole(0,.691,-.17,.327,.043,cream,.292,18)
 hull.pole(0,.73,-.17,.266,.05,orange,.259,18)
 for(let j=0;j<8;j++)fine.pole(.299*sin(j*PI/4),.717,-.17+.299*cos(j*PI/4),.014,.021,iron,.014,6)
 for(const d of sides)fine.pole(.092*d,.796,-.17,.022,.106,iron)
 beam(fine,[-.1,.85,-.17],[.1,.85,-.17],.025,navy)
 hull.pole(-.23,.64,.336,.113,.238,iron,.091)
 hull.pole(-.23,.898,.336,.023,.326,brass)
 hull.ball(-.23,1.068,.336,.068,.068,.068,orange)
 light.ball(-.23,1.068,.336,.076,.076,.076,[2.18,.58,.23])
 hull.pole(.231,.658,.288,.099,.263,navy,.074)
 hull.ball(.231,.816,.288,.067,.075,.067,brass)
 light.ball(.231,.816,.288,.072,.081,.072,[.5,2.19,2.26])
 for(const d of sides){
  // Strapped flotation pontoons and the curved landing frame below them.
  const x=.774*d
  hull.ball(x,-.179,-.04,.163,.155,.818,cream,0,0,0,16)
  for(const s of sides){
   const z=-.04+s*.461
   ring(hull,x,-.179,z,.125,.023,.035,navy,12)
   beam(hull,[d*.554,-.32,z],[d*.569,-.691,z],.043,iron)
   beam(hull,[d*.569,-.729,z+s*.272],[d*.569,-.634,z+s*.424],.046,brass)
  }
  beam(hull,[d*.569,-.729,-.79],[d*.569,-.729,.708],.048,cream)
  beam(hull,[x,.104,-.53],[x,.213,-.45],.025,cream)
  beam(hull,[x,.213,-.45],[x,.213,.1],.025,cream)
  beam(hull,[x,.213,.1],[.68*d,.134,.137],.025,cream)
  // Service vents, scattered paint chips, and an orange tailplane.
  for(let j=0;j<5;j++)fine.box(.801*d,.056,-.376+.082*j,.043,.127,.034,navy,0,-.11*d)
  for(let j=0;j<8;j++){
   const z=-.592+.133*j,y=-.161+.043*sin(j*4)
   const w=.16*Math.sqrt(1-((z+.04)/.818)**2-((y+.179)/.155)**2)
   fine.ball(x+d*w,y,z,.014,.013,.017,0x9f6544,0,0,0,5)
  }
  // Three short paint strokes mark its survey fleet on each shoulder.
  for(let j=0;j<3;j++)fine.grid(1,3,(u,v)=>{
   const y=.12+.227*v,w=.792*Math.sqrt(1-((y-.017)/.64)**2)
   return [d*w,y,.105+j*.056+u*.031+.06*v,cream]
  })
  hull.box(d*.5,.04,.916,.555,.062,.295,orange,.32*d)
  hull.box(d*.755,.04,.83,.075,.066,.294,cream,.32*d)
 }
 for(let j=0;j<4;j++){
  const a=j*PI/2
  beam(hull,[.121*sin(a),.08+.121*cos(a),1.18],[.411*sin(a),.08+.411*cos(a),1.393],.031,iron)
 }
 hull.ball(0,.42,.88,.053,.31,.186,orange,.41,0,0,10)
 hull.ball(0,.611,.966,.052,.048,.153,cream,-.22,0,0,9)
 beam(hull,[0,.08,1.21],[0,.08,1.536],.092,brass)
 ring(hull,0,.08,1.411,.445,.043,.112,navy)
 ring(fine,0,.08,1.505,.45,.025,.024,gold)
}

function propeller({Shape},body){
 const fan=new Shape()
 for(let i=0;i<4;i++){
  const a=i*PI/2
  fan.ball(.218*sin(a),.218*cos(a),0,.088,.175,.029,brass,.26,-.3,-a-.23,9)
 }
 fan.ball(0,0,.028,.115,.115,.103,ochre)
 const prop=fan.mesh(body)
 prop.position.set(0,.08,1.491)
 return prop
}

function claw({Shape,beam},body){
 const gripper=new Shape()
 gripper.ball(0,.018,.038,.131,.13,.153,navy)
 beam(gripper,[0,0,0],[.067,-.19,-.189],.064,brass)
 gripper.ball(.067,-.19,-.189,.089,.086,.086,iron)
 beam(gripper,[.067,-.19,-.189],[.067,-.142,-.432],.043,cream)
 for(const s of sides){
  beam(gripper,[.067,-.142,-.432],[.067+.079*s,-.13,-.531],.031,orange)
  beam(gripper,[.067+.079*s,-.13,-.531],[.067+.047*s,-.125,-.601],.027,navy)
 }
 const arm=gripper.mesh(body)
 arm.position.set(.204,-.371,-.897)
 return arm
}

function tangle({Shape,beam,floor,scene}){
 const mesh=new Shape(),line=new Shape(),sinker=new Shape(),foam=new Shape()
 const rope=0x668477,hemp=0xe5c279
 // Net follows the hull, narrowing around the propeller cage. Hems carry
 // orange corks. Both sets of diagonal threads share knots at each row.
 function knot(u,v){
  const a=(u-.5)*4.09
  const r=.99-.396*ease((v-.36)*2.22)
  const sag=exp(-((u-.40)**2)*120-v*12)
  return [r*sin(a),.033+r*cos(a)-.568*sag,-.96+v*2.59+.22*sin(a)-.098*cos(a*2)-.31*sag]
 }
 for(let j=0;j<9;j++){
  const v=j/8
  for(let i=0;i<=18;i++){
   const u=i/18,p=knot(u,v)
   if(!j||j===8){
    if(i<18)beam(mesh,p,knot((i+1)/18,v),.017,hemp)
    if(i%3===0)mesh.ball(...p,.057,.053,.08,j?brass:orange,0,0,0,7)
   }
   if(j===8)continue
   if(i===0||i===18)beam(mesh,p,knot(u,(j+1)/8),.021,hemp)
   if((i+j)%2)continue
   for(const d of sides){
    if(i+d<0||i+d>18)continue
    // A flat braid follows the pressure hull with only four triangles.
    mesh.grid(1,2,(s,t)=>[...knot(u+d*t/18+(s-.5)*.0064,(j+t)/8),d<0?rope:0xaab995])
   }
  }
 }
 const base=[.8,floor(X+.8,Z+1.5)-Y+.12,1.5]
 sinker.box(...base,.64,.38,.54,iron)
 for(const d of sides){
  const start=knot((d+1)/2,.75)
  const mid=[start[0]+d*.08,-1.36,start[2]]
  beam(line,start,mid,.025,rope)
  beam(line,mid,base,.022,rope)
  sinker.pole(base[0]+d*.19,base[1]+.16,base[2],.056,.157,brass)
 }
 for(let j=0;j<21;j++){
  const y=sin(7*j),r=.016+.023*(1+cos(5*j))
  foam.ball(.79*sin(2.4*j),y,.17+.87*cos(2.4*j),r,r*1.15,r,[.69,1.67,1.84],0,0,0,5)
 }
 const net=mesh.mesh(scene),cable=line.mesh(scene),block=sinker.mesh(scene),bubbles=foam.mesh(scene)
 const meshes=[net,cable,block,bubbles]
 for(const m of meshes)m.position.set(X,Y,Z)
 function pose(t,near){
  net.visible=near&&t<3.4
  block.visible=near
  cable.visible=near&&t<.88
  bubbles.visible=near&&t>0&&t<3.25
  if(net.visible){
   const s=ease(t/.87),fold=ease((t-1.38)/2.02)
   net.position.set(X+1.74*fold,Y+1.46*s+t*1.62,Z+.74*s)
   net.rotation.z=.43*s
   net.scale.set((1+.31*s)*(1-fold),1-fold,1-fold)
  }
  if(cable.visible){
   const f=ease(t/.88)
   cable.position.y=Y+base[1]*f
   cable.scale.y=1-f
  }
  if(bubbles.visible){
   const size=1-ease((t-1.29)/1.96)
   bubbles.position.y=Y+.22+2.36*t
   bubbles.rotation.y=.72*t
   bubbles.scale.set(size,.31+size*t*.86,size)
  }
 }
 return {meshes,pose}
}

export function littleSub(kit){
 const {Shape,coast,scene}=kit
 const hull=new Shape(),fine=new Shape(),light=new Shape()
 shell(kit,hull)
 windows(kit,hull,fine,light)
 fittings(kit,hull,fine,light)
 const body=hull.mesh(scene),arm=claw(kit,body)
 const prop=propeller(kit,body),detail=fine.mesh(body),lamps=light.mesh(body)
 const net=tangle(kit)
 for(const m of [body,detail,lamps,prop,arm,...net.meshes]){
  m.layers.set(1)
  m.userData.submerged=true
 }
 const contact=new Shape()
 contact.ball(0,.015,-.16,.83,.662,1.236,navy,0,0,0,12)
 contact.ball(0,.078,1.138,.435,.41,.47,navy,0,0,0,8)
 for(const d of sides)contact.box(.78*d,-.176,-.04,.292,.28,1.34,navy)
 coast.attach(body,contact,'wreck')
 body.position.set(X,Y,Z)
 let prior,last,start,delay=0
 function tick(time,working,p){
  // A restored boat is already clear. Only the live intervention should
  // play the lift. Pausing the simulation also freezes the wake and net.
  if(working!==prior){
   start=prior===undefined&&working?time-4.2:time
   delay=0
   last=time
   prior=working
  }
  const t=working?max(0,time-start):0
  const range=p?body.position.distanceToSquared(p):0
  // Stop the travel clock if an otter enters the turning circle. The
  // rotor can idle here until there is room to continue on the same path.
  if(working&&p&&range<2.29**2)delay+=max(0,time-last)
  last=time
  const age=max(0,t-delay),lift=ease((age-.93)/1.88)
  const run=max(0,age-2.68),speed=ease(run/1.44)
  const phase=tau/24*(run<1.44?run*(run/1.44)**2*(1-run/2.88):run-.72)
  const a=phase%tau,s=sin(a),c=cos(a)
  const dx=4.6*s,dz=3.95*c+1.38*s
  const nod=sin(5.7*t)*exp(-1.58*t),hover=.047*sin(time*1.88)*lift
  body.position.set(X-4.6*(1-c),Y+lift*(1.98+1.175*(1-c)+.23*sin(a*3))+hover,Z-3.95*s-1.38*(1-c))
  body.rotation.set(.09*nod+.086*speed*(s+.5*cos(3*a)),atan2(dx,dz),-.054*speed*c,'YXZ')
  body.visible=!p||range<66**2
  detail.visible=range<28**2
  lamps.visible=t>.21
  prop.rotation.z=-(8*t*ease(t/1.36)+3*run)
  arm.rotation.x=.5*nod+.17*lift+.045*lift*sin(2.1*time)
  net.pose(t,body.visible)
 }
 return {tick,body}
}
