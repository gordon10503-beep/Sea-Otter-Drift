// Replaceable dock hardware. All three faces point down the +Z approach.
// Offsets in each builder are relative to the strike point at mean sea level.
export const fixtureSites=[
 {id:'cedarJib',name:'Cedar hoist',x:164.04,y:.18,z:-6.19,hits:8,kind:'wood',region:'cedar'},
 {id:'bridgeFender',name:'Bridge fender',x:171,y:.18,z:-6.06,hits:6,kind:'wood',region:'cedar'},
 {id:'stationGauge',name:'Tide gauge',x:-129.72,y:.18,z:-91.69,hits:10,kind:'wreck',region:'station'}
]

const {PI,cos,sin,min,max,exp}=Math
const iron=0x213846,blue=0x41717b,rust=0xad4d2e,oak=0x9e5834,end=0xe8ae6e,
      pitch=0x402c2a,gold=0xf6ac37,cream=0xffe9c4,red=0xe14a27,rope=0xd8bc8c
const both=[-1,1]

function cedarJib({Shape,beam},anchor,part){
 // A gallows on two cantilevered brackets at the end of the finger pier.
 anchor.box(-.46,.514,-.382,1.19,.154,.254,pitch)
 beam(anchor,[-.71,1.13,-.45],[-.04,.56,-.37],.068,oak)
 for(const x of [-.68,-.28,.028]){
  anchor.box(x,.514,-.382,.066,.168,.278,iron)
  anchor.ball(x,.514,-.237,.033,.033,.013,cream,0,0,0,5)
 }
 const mast=new Shape()
 mast.box(0,1.072,-.199,.223,2.53,.233,oak)
 mast.box(0,2.332,-.199,.285,.073,.281,iron)
 for(const y of [.41,.658,1.29,1.946,2.21])mast.box(0,y,-.199,.242,.072,.25,iron)
 // Winch drum, twin cheeks, crank and handle.
 beam(mast,[0,1.026,-.38],[0,1.026,.057],.132,rope)
 for(const z of [-.056,.063])beam(mast,[0,1.026,z],[0,1.026,z+.029],.185,iron)
 beam(mast,[0,1.026,.105],[.146,.816,.105],.036,gold)
 beam(mast,[.146,.816,.095],[.146,.816,.266],.045,pitch)
 part(mast,[0,1.03,-.199],{dx:-1.73,dz:1.15,roll:1.55,lean:.034})
 const arm=new Shape()
 arm.box(.714,1.958,-.195,1.856,.146,.179,oak)
 beam(arm,[.049,1.297,-.196],[.811,1.948,-.196],.078,end)
 beam(arm,[0,2.244,-.196],[1.472,2.027,-.196],.023,iron)
 for(const x of [.191,.812,1.431,1.572]){
  arm.box(x,1.958,-.195,.062,.165,.194,x<1?iron:cream)
  arm.ball(x,1.958,-.09,.026,.026,.015,gold,0,0,0,5)
 }
 beam(arm,[1.41,1.849,-.294],[1.41,1.849,-.083],.097,iron)
 beam(arm,[1.41,1.849,-.096],[1.41,1.849,-.066],.044,gold)
 const jib=part(arm,[.712,1.954,-.195],{dx:.7,dz:.57,roll:-.16,lean:-.086})
 const basket=new Shape()
 // Slatted salmon crate with a two-point sling and a pair of striped floats.
 for(const d of both){
  const x=1.41+.364*d
  basket.box(x,.817,-.187,.077,.384,.381,oak)
  beam(basket,[x,.986,-.187],[1.41,1.314,-.187],.018,rope)
  for(const z of [-.395,.022]){
   basket.box(x,.819,z,.061,.382,.036,iron)
  }
  const u=1.41+.161*d
  basket.pole(u,1.003,-.189,.091,.184,d<0?red:gold,.082,8)
  basket.pole(u,1.015,-.189,.094,.044,cream,.091,8)
  basket.pole(u,1.115,-.189,.033,.064,iron)
 }
 for(const z of [-.395,.022]){
  basket.box(1.41,.921,z,.766,.091,.035,end)
  basket.box(1.41,.789,z,.766,.091,.035,oak)
 }
 basket.box(1.41,.646,-.186,.781,.062,.445,pitch)
 beam(basket,[1.41,1.307,-.187],[1.41,1.81,-.187],.021,rope)
 const crate=part(basket,[1.41,.844,-.187],{dx:.44,dz:1.48,roll:-.24,pitch:1.03})
 // Locate the rope eye at the sheave even as the arm sags. A knock starts
 // a much slower pendulum swing in the load than in the timberwork.
 return (time,age)=>{
  const swing=.038*sin(time*2.6)+(age<3?.18*sin(6*age)*exp(-1.24*age):0)
  crate.rotation.set(0,0,swing)
  crate.position.set(.698,-.105,.008).applyQuaternion(jib.quaternion).add(jib.position)
  crate.position.x+=1.005*sin(swing)
  crate.position.y-=1.005*cos(swing)
 }
}

function bridgeFender({Shape,beam,hoop},anchor,part){
 // Iron straps on both piles hold two rough timbers and rubber bumpers.
 for(const d of both){
  const x=d*1.22
  anchor.box(x,.376,-.491,.22,1.094,.224,pitch)
  for(const y of [.016,.745]){
   anchor.box(x,y,-.5,.244,.122,.312,iron)
   beam(anchor,[x,y,-.366],[x,y,-.324],.043,end)
  }
 }
 for(const d of both){
  const beamY=.375+.195*d,rail=new Shape()
  rail.box(0,beamY,-.261,2.806,.342,.223,d<0?0x74452f:oak)
  rail.box(0,beamY+.17,-.262,2.813,.022,.229,d<0?0x995835:end)
  for(const k of both){
   rail.box(k*1.386,beamY,-.261,.048,.346,.227,pitch)
   for(const x of [.36,1.22])beam(rail,[k*x,beamY,-.149],[k*x,beamY,-.111],.045,iron)
   // Paired faded chevrons point to the split joining plate.
   rail.box(.497*k,beamY,-.144,.088,.321,.019,cream,0,d*k*-.33)
  }
  part(rail,[0,beamY,-.261],{dx:d*1.84,dz:1.07+d*.251,roll:.082*d,pitch:d*1.18,lean:.032*d})
  const tire=new Shape(),x=d*.9
  hoop(tire,x,.34,-.044,.274,0x17272d)
  for(const k of both){
   beam(tire,[x+.101*k,.585,-.041],[x+.135*k,.754,-.262],.023,rope)
   tire.box(x+.105*k,.594,-.028,.054,.127,.139,rope,0,-k*.419)
  }
  part(tire,[x,.34,-.044],{dx:.41*d,dz:1.568,roll:.81*d,pitch:1.57,lean:-.089*d,sink:.11})
 }
}

function stationGauge({Shape,beam,hoop},anchor,part){
 // Extend from the side of the western pile, clear of its old red fender.
 for(const y of [.187,1.474]){
  anchor.box(.257,y,-1.056,.638,.138,.187,blue)
  anchor.box(0,y,-.678,.164,.126,.773,iron)
  beam(anchor,[0,y,-.371],[.487,y,-1.036],.044,rust)
  anchor.box(0,y,-.306,.471,.147,.096,rust)
  for(const d of both)beam(anchor,[d*.191,y,-.271],[d*.191,y,-.224],.036,cream)
 }
 const gauge=new Shape()
 gauge.box(0,.583,-.182,.31,2.361,.163,blue)
 gauge.box(0,.593,-.092,.237,2.304,.024,cream)
 for(let i=0;i<23;i++){
  const major=i%5===0
  gauge.box(major?0:-.052,-.492+i*.1,-.073,major?.218:.119,.027,.019,major?red:iron)
 }
 for(const x of [-.157,.157])gauge.box(x,.585,-.083,.028,2.349,.043,iron)
 // Hooded analogue recorder, enamel dial and red needle.
 beam(gauge,[0,1.977,-.263],[0,1.977,-.04],.352,blue)
 beam(gauge,[0,1.977,-.043],[0,1.977,-.015],.28,cream)
 hoop(gauge,0,1.977,-.036,.29,iron)
 for(let i=-4;i<=4;i++){
  const a=.535*i
  gauge.box(.188*sin(a),1.977+.188*cos(a),.006,.019,.059,.017,i===4?red:iron,0,-a)
 }
 gauge.ball(0,1.977,.045,.041,.041,.02,gold,0,0,0,6)
 gauge.box(0,2.325,-.121,.737,.072,.465,rust)
 for(const y of [-.418,1.572])gauge.box(-.247,y,-.172,.377,.069,.096,iron)
 gauge.pole(-.403,.582,-.174,.027,2.054,iron)
 const staff=part(gauge,[0,.875,-.178],{dx:-1.91,dz:1.087,roll:1.42,pitch:.53,lean:.057,sink:1.6})
 const needle=new Shape()
 beam(needle,[0,-.066,0],[0,.184,0],.017,red)
 const hand=needle.mesh(staff)
 hand.position.set(0,1.102,.201)
 const bob=new Shape()
 bob.pole(-.404,.157,-.17,.133,.349,red,.117,8)
 bob.pole(-.404,.179,-.17,.136,.076,cream,.134,8)
 for(const y of [-.024,.333])bob.pole(-.404,y,-.17,.092,.041,iron)
 bob.box(-.267,.29,-.097,.173,.047,.052,gold)
 const float=part(bob,[-.404,.157,-.17],{dx:-.91,dz:1.823,roll:1.155,float:true})
 return (time,age,sea)=>{
  float.position.set(-.404,-.718+sea,.008).applyQuaternion(staff.quaternion).add(staff.position)
  float.quaternion.copy(staff.quaternion)
  hand.rotation.z=.668+3*sea
 }
}

// A common brass face marks the stone target. The dark split spreads as
// the pins work loose.
function strikePlate({Shape,beam},part){
 const plate=new Shape()
 plate.box(0,.18,-.107,.462,.439,.144,iron)
 plate.box(0,.18,-.033,.402,.383,.052,gold)
 for(const d of both)for(const k of both){
  beam(plate,[d*.159,.18+k*.146,-.016],[d*.159,.18+k*.146,.009],.026,pitch)
 }
 const pad=part(plate,[0,.18,-.09],{dx:.656,dz:.53,roll:-1.4,pitch:1.33,sink:1.22})
 const split=new Shape()
 const points=[[-.102,.184,.001],[.029,.038,.001],[-.038,-.026,.001],[.081,-.191,.001]]
 for(let i=1;i<points.length;i++)beam(split,points[i-1],points[i],.017,pitch)
 beam(split,points[1],[.149,.089,.001],.011,pitch)
 const crack=split.mesh(pad)
 crack.position.z=.09
 return crack
}

// The splinters and spray each share a draw call. Scale around the impact
// point so a single prebuilt crown opens into a ring, then falls into the sea.
function particles({Shape},root,metal){
 const flakes=new Shape(),water=new Shape()
 for(let i=0;i<12;i++){
  const a=i*2.4,x=cos(a),z=sin(a),r=.424+.137*cos(5*a)
  flakes.box(x*r,.103*sin(a*3),.17+.134*z,.027,.064+.047*z*z,.031,
   i%3?(metal?rust:end):gold,a,3*a)
  const h=.134+.273*(.5+.5*sin(4*a))
  water.grid(1,4,(u,v)=>{
   const radial=r*(.73+.69*v),w=(u-.5)*.185*(1-.91*v)
   return [x*radial-z*w,h*v*(1.6-.6*v),z*radial+x*w,v>.4?0xd8fcff:0x88cfd7]
  })
  water.ball(x*r*1.5,h+.057,z*r*1.5,.028,.049,.028,0xe5faff,0,0,a,5)
 }
 const chips=flakes.mesh(root),spray=water.mesh(root)
 return (age,broken,sea)=>{
  chips.visible=age<.476
  if(chips.visible){
   const u=age/.476
   chips.position.y=.18+u*(1.242-1.483*u)
   chips.scale.set(u,.95,u)
   chips.rotation.z=2.86*u
  }
  const t=(age-.48)/.546
  spray.visible=broken&&t>=0&&t<1
  if(spray.visible){
   spray.position.set(0,sea-.037,.647)
   spray.scale.set(.55+1.19*t,sin(t*PI),.55+1.19*t)
  }
 }
}

export function buildFitting(kit,site){
 const {Shape,scene,group,coast,wave}=kit
 const root=group(scene,site.x,0,site.z),anchor=new Shape(),pieces=[]
 const at=(shape)=>coast.add(shape,site.kind,0,shape.i.length,site.x,0,site.z)
 // Contact uses the resting face. Only a few centimetres of sway are
 // decorative. Switch off the whole loose section at the final blow.
 function part(shape,[x,y,z],motion){
  const mesh=shape.mesh(root)
  mesh.geometry.translate(-x,-y,-z)
  pieces.push({mesh,batch:at(shape),x,y,z,...motion})
  return mesh
 }
 const build={cedarJib,bridgeFender,stationGauge}[site.design||site.id]
 const animate=build(kit,anchor,part)
 anchor.mesh(root)
 at(anchor)
 const crack=strikePlate(kit,part),effects=particles(kit,root,site.kind==='wreck')
 function tick(time,count,lastHit,position){
  const broken=count>=site.hits
  if(pieces[0].batch.active===broken){
   for(const p of pieces)p.batch.active=!broken
   coast.revision++
  }
  const dx=position.x-site.x,dz=position.z-site.z
  root.visible=dx*dx+dz*dz<45*45
  if(!root.visible)return
  const age=count&&Number.isFinite(lastHit)?max(0,time-lastHit):Infinity
  const damage=min(count,site.hits-1)/site.hits
  const wobble=age<1?sin(age*31)*exp(-5*age):0
  const sea=wave(site.x,site.z)
  effects(age,broken,sea)
  crack.visible=!broken
  crack.scale.set(.55+damage,.58+.46*damage,1)
  for(const p of pieces){
   const {mesh,x,y,z,lean=0,pitch=0,sink=0}=p
   mesh.visible=!broken||age<5.5
   if(!mesh.visible)continue
   // The index float tracks the wave up its guide until the guide snaps.
   const start=y+(p.float?sea:0)
   const tilt=lean*damage+(.031+damage*.03)*wobble
   if(!broken){
    mesh.position.set(x,start,z-.051*wobble)
    mesh.rotation.set(.041*wobble,0,tilt)
    mesh.scale.setScalar(1)
    continue
   }
   // Throw pieces sideways to clear the paw, then let them bob and drift.
   // Use the hit time so photo pauses and reloads need no replay.
   const flight=min(1,age/.48),drift=max(0,age-.48),bob=sin(4.4*drift+x*5)
   const u=flight*(2-flight)
   const fall=wave(site.x+x+p.dx,site.z+z+p.dz)+.064*bob-.107*exp(-4*drift)-sink*drift
   mesh.position.set(x+p.dx*(u+.032*drift),start+(fall-start)*flight*flight+.73*flight*(1-flight),z+p.dz*flight+.117*drift)
   mesh.rotation.set(pitch*u+.103*bob*u,.086*drift,tilt*(1-u)+p.roll*u+.05*bob*u)
   mesh.scale.setScalar(min(1,5.5-age))
  }
  if(!broken)animate?.(time,age,sea)
 }
 tick(0,0,null,site)
 return {tick}
}
