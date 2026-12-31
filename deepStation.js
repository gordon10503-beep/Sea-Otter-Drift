// Station-local origin at the recorder's height. The north face looks down -Z.
// The high legs leave a second way through beneath the observation room.
const X=-119,Y=-30,Z=124
const {PI,sin,cos,min,max}=Math,tau=2*PI
const iron=0x203547,ink=0x0d2235,slate=0x416073,teal=0x297076,brass=0xd79747,
 ivory=0xe5ce99,oxide=0xb84e2b,glass=0x07334a
const amber=[1.84,1.06,.37],blue=[.21,1.32,1.64]

// A vertical rolled rim. The profile shades the edge facing the water.
function rim(g,x,y,z,r,width,c,tint,n=20){
 g.grid(n,5,(u,v)=>{
  const a=tau*u,b=tau*v,d=r+width*cos(b)
  return [x+d*cos(a),y+d*sin(a),z-width*sin(b),tint(c,.72+.2*sin(b)+.14*sin(a))]
 })
}

function base({floor,beam,tint},g,d,hull){
 // Splayed, stepped feet follow the local seabed instead of assuming a
 // fixed distance to the bottom. Keep the centre of the slip open.
 for(const side of [-1,1])for(const row of [-1,1]){
  const x=side*4.41,z=row*1.93
  const bed=(floor?.(X+x,Z+z)??-35.5)-Y
  const low=min(-2.6,bed-.3),top=-1.39
  for(const s of [g,hull])s.pole(x,(low+top)/2,z,.37,top-low,teal,.26,8)
  g.pole(x,bed+.02,z,.71,.58,iron,.55,8)
  g.pole(x,bed+.33,z,.56,.12,oxide,.52,8)
  g.pole(x,-2.12,z,.34,.23,brass,.34,8)
  for(const dz of [-.15,.15])d.pole(x+side*.26,(top+bed)/2,z+dz,.041,top-bed,ivory,.041,6)
  beam(g,[x,-3.27,z],[side*2.84,-1.57,z],.12,slate)
  beam(g,[x,-3.68,z],[x,-1.53,-z],.088,iron)
  for(let i=0;i<6;i++){
   const a=i*2.4+x,h=.35+.29*(1+cos(i*2.63+z)),r=.072+.094*sin(i)**2
   d.ball(x+.36*cos(a),bed+h,z+.36*sin(a),r,.95*r,1.09*r,
    i%3?0x8a847c:0xcf987a,0,0,a,5)
  }
 }
 for(const s of [g,hull])s.box(0,-1.534,.215,10.59,.32,5.11,slate)
 for(const z of [-2.35,2.78]){
  g.box(0,-1.54,z,10.68,.21,.11,iron)
  g.box(0,-1.37,z,10.73,.11,.14,ivory)
  for(let i=-11;i<=11;i++){
   const x=i*.457
   d.box(x,-1.53,z,.147,.184,.124,i%4?teal:oxide,0,-.36)
  }
  // Stripes on the side decks mark the limits of the service platform.
  for(const side of [-1,1]){
   const x=side*3.53
   g.box(x,-1.755,z+.11,3.55,.22,.27,iron)
   for(let i=0;i<6;i++)d.box(side*(2.49+i*.46),-1.37,z<0?z+.3:z-.31,
    .137,.017,.51,tint(0xd4a44b,.76+.18*cos(i)),.48)
  }
 }
 for(let i=-3;i<=3;i++)g.box(i*1.44,-1.75,.19,.19,.24,5.08,iron)
}

function observatory({beam,tint},g,d,hull,lights){
 const r=2.23,foot=1.32
 g.pole(0,-.1,0,r,2.58,teal,r,24)
 hull.pole(0,.02,0,2.34,2.72,teal,2.34,24)
 hull.ball(0,foot,0,2.29,1.87,2.29,teal,0,0,0,16)
 for(const y of [-1.18,.95,1.19]){
  g.pole(0,y,0,2.35,.15,y===.95?oxide:iron,2.35,24)
  d.pole(0,y+.084,0,2.355,.047,brass,2.355,24)
 }
 g.pole(0,foot,0,2.29,.17,ivory,2.29,24)
 for(let i=0;i<12;i++){
  const a=i*PI/6,x=sin(a),z=cos(a)
  if(i!==6){
   g.box(x*2.2,-.09,z*2.2,.116,1.97,.15,slate,a)
   // Thick glass, with a lit inner face behind the protective frame.
   const window=(s,rad,w,h,c)=>s.box(x*rad,.17,z*rad,w,h,.072,c,a)
   window(g,2.28,.75,.85,iron)
   window(g,2.301,.59,.68,brass)
   window(g,2.317,.51,.57,glass)
   window(lights,2.321,.5,.55,i%3?amber:[1.64,.78,.23])
   d.box(x*2.37,.23,z*2.37,.54,.038,.041,iron,a)
  }
  d.pole(x*2.32,1.31,z*2.32,.054,.145,iron,.054,6)
 }
 // Meridian ribs bracket the curved panes. Sunken blue reflections remain
 // visible above the warmer lower panes after the recorder wakes.
 const pane=(a,b,radius)=>[radius*cos(b)*sin(a),foot+1.81*sin(b),radius*cos(b)*cos(a)]
 g.grid(48,8,(u,v)=>{
  const a=tau*u,b=v*PI/2
  return [...pane(a,b,r),tint(0x2d849e,.37+.5*v+.17*cos(8*a+3*v)+.21*sin(2*a))]
 })
 lights.grid(48,5,(u,v)=>{
  const a=tau*u,b=v*.99
  return [...pane(a,b,r+.036),tint([1.63,.93,.42],(1.1-.93*v)*(.89+.11*cos(4*a)))]
 })
 for(let i=0;i<12;i++){
  const a=i*PI/6
  g.grid(2,9,(u,v)=>[...pane(a+(u-.5)*.057,v*1.46,r+.063+.05*sin(u*PI)),u===0?slate:ivory])
 }
 for(const b of [.48,.94]){
  const h=foot+1.81*sin(b)
  g.grid(48,1,(u,v)=>[2.31*cos(b)*sin(u*tau),h+v*.055,2.31*cos(b)*cos(u*tau),iron])
 }
 g.pole(0,3.105,0,.48,.18,iron,.36,16)
 g.pole(0,3.26,0,.213,.215,brass,.193)
 g.ball(0,3.37,0,.166,.163,.166,glass)
 lights.ball(0,3.38,0,.179,.167,.179,blue)
 // Airlock on the far side with a ladder and a handwheel.
 for(const x of [-.86,.86]){
  beam(d,[x,-1.39,2.42],[x,1.04,2.42],.043,brass)
  beam(d,[x,1.04,2.42],[x,1.04,2.03],.043,brass)
 }
 for(let j=0;j<3;j++)d.box(0,-1.17+j*.25,2.42,1.76,.043,.096,iron)
 g.ball(0,.15,2.31,.78,.78,.173,slate,0,0,0,16)
 rim(d,0,.15,2.45,.588,.051,ivory,tint)
 rim(d,0,.15,2.534,.26,.026,oxide,tint,12)
 for(let j=0;j<3;j++){
  const a=j*tau/3
  beam(d,[0,.15,2.53],[.26*cos(a),.15+.26*sin(a),2.53],.02,oxide)
 }
}

function receiver({beam,tint},g,d,hull,lights,pulse){
 // The amber waveform is visible before the station has power. Its
 // continuous luminous ring becomes a cyan listening dial after repair.
 g.box(0,-.076,-2.23,1.81,2.2,.36,ivory)
 g.box(0,-.08,-2.449,1.63,2.01,.088,teal)
 g.box(0,.981,-2.457,2.02,.12,.539,oxide)
 hull.box(0,-.086,-2.439,1.89,2.19,.47,iron)
 hull.ball(0,0,-2.657,.754,.754,.167,iron,0,0,0,12)
 g.ball(0,0,-2.492,.809,.809,.222,iron,0,0,0,20)
 rim(g,0,0,-2.632,.659,.091,brass,tint,24)
 g.ball(0,0,-2.66,.556,.556,.115,ink,0,0,0,18)
 rim(pulse,0,0,-2.736,.538,.036,amber,tint,24)
 rim(lights,0,0,-2.664,.76,.021,blue,tint,24)
 const bars=[]
 for(let i=-4;i<=4;i++){
  const h=[.5,.23,.361,.132,.064][Math.abs(i)]
  bars.push(pulse.p.length/3)
  pulse.box(.083*i,0,-2.789,.04,h,.039,amber)
 }
 bars.push(pulse.p.length/3)
 for(let i=0;i<16;i++){
  const a=(i+.5)*PI/8
  d.ball(.663*cos(a),.663*sin(a),-2.722,.029,.029,.023,slate,0,0,0,5)
 }
 for(const s of [-1,1]){
  // Guards run through the casing instead of across the indicator.
  beam(d,[s*.888,-.96,-2.39],[s*.888,-.96,-2.64],.037,iron)
  beam(d,[s*.888,.89,-2.39],[s*.888,.89,-2.64],.037,iron)
  d.pole(s*.888,-.035,-2.64,.043,1.86,ivory)
  for(let i=0;i<4;i++)d.box(s*(.195+i*.104),-.902,-2.505,.067,.095,.032,brass)
 }
 return bars
}

function serviceBay({beam},g,d,hull,lights){
 // Three pressure bottles and the pipes which return to the main chamber.
 g.box(3.78,-1.269,.61,2.74,.25,1.08,iron)
 for(let i=0;i<3;i++){
  const x=2.91+.87*i,h=1.68+.52*cos(i*1.39),c=i===1?ivory:oxide
  for(const s of [g,hull])s.pole(x,(h-1.35)*.5,.61,.403,h+1.35,c,.403)
  g.ball(x,h,.61,.403,.29,.403,c)
  g.pole(x,h+.293,.61,.142,.268,iron)
  for(const y of [-.63,.49,h-.25])d.pole(x,y,.61,.422,.163,y>.6?ivory:slate)
  beam(g,[x,h+.4,.61],[x,h+.4,1.42],.08,brass)
  g.pole(x,h*.5,1.42,.08,h+.84,brass)
 }
 beam(g,[1.62,.095,1.42],[4.98,.095,1.42],.15,iron)
 // Reel with brass cheeks, a slack tail and the remaining turns of cable.
 const x=3.56,z=-1.22,y=-.466
 hull.box(x,-.575,z,2.18,1.63,1.59,iron)
 beam(g,[x-1.07,y,z],[x+1.07,y,z],.579,ink)
 for(let i=0;i<12;i++){
  const q=x-.71+.119*i
  beam(d,[q,y,z],[q+.087,y,z],.623,i%4?slate:teal)
 }
 for(const s of [-1,1]){
  const q=x+s*.866
  beam(g,[q-.1,y,z],[q+.1,y,z],.771,brass)
  g.box(q,-.897,z,.252,.951,.295,iron)
  g.box(q,-1.245,z,.367,.242,1.307,slate)
  lights.box(q,-1.256,z-.667,.23,.064,.024,blue)
 }
 let prev=[x+.27,y,z-.54]
 for(let i=1;i<=12;i++){
  const u=i/12,next=[x+.27-2.46*u,y+.398*u-1.02*sin(PI*u),z-.54-.422*sin(u*PI)]
  beam(d,prev,next,.043,brass)
  prev=next
 }
}

function sonar({beam,tint},g,d,hull,lights,dish){
 const x=-3.86,z=.31,y=2.78
 // A horizontal pressure vessel carries the listening head.
 for(const s of [g,hull]){
  s.ball(x,-.052,z,1.32,1.29,2.39,oxide,0,0,0,16)
  s.pole(x,1.81,z,.34,1.61,iron,.234,10)
 }
 hull.ball(x,y,z,1.19,1.35,.92,iron)
 beam(g,[x,-.23,.67],[-1.7,-.23,.67],.629,slate)
 for(const a of [-.86,.86]){
  const r=1.297*Math.sqrt(1-(a/2.39)**2)
  g.box(x,-1.249,z+a,2.18,.28,.34,iron)
  for(const side of [-1,1])g.box(x+.805*side,-.949,z+a,.247,.69,.34,teal,0,-side*.51)
  rim(d,x,-.05,z+a,r,.087,ivory,tint)
 }
 rim(g,x,0,-1.813,.636,.102,iron,tint)
 rim(d,x,0,-1.863,.541,.042,brass,tint)
 g.ball(x,0,-1.861,.528,.528,.223,glass,0,0,0,14)
 lights.ball(x,0,-1.874,.529,.529,.231,amber,0,0,0,14)
 for(const side of [-1,1]){
  beam(d,[x+.265*side,-.457,-2.103],[x+.265*side,.457,-2.103],.028,iron)
  for(const sign of [-1,1])beam(d,[x+.265*side,.457*sign,-2.103],[x+.265*side,.457*sign,-1.855],.028,iron)
  beam(g,[x+.77*side,.73,z],[x,1.91,z],.095,slate)
 }
 g.pole(x,1.269,z,.582,.219,brass,.52)
 g.pole(x,2.023,z,.38,.223,teal)
 lights.pole(x,2.157,z,.327,.069,blue)
 // Pivot at the back of the bowl. A drooping head scans across the bay
 // after power returns. Feed horn and struts stay on the same rigid mesh.
 dish.ball(0,0,0,.33,.33,.332,iron)
 dish.grid(32,6,(u,v)=>{
  const a=tau*u,r=v*1.39
  return [r*cos(a),r*sin(a),-.548*v*v,tint(ivory,.63+.27*v+.115*cos(8*a))]
 })
 rim(dish,0,0,-.541,1.389,.076,oxide,tint,32)
 for(let i=0;i<8;i++){
  const a=(i+.5)*PI/4
  const p=r=>[cos(a)*r,sin(a)*r,-.548*(r/1.39)**2-.035]
  for(let j=0;j<3;j++)beam(dish,p(.46*j),p(.46*(j+1)),.024,slate)
  if(i%2)beam(dish,p(1.29),[0,0,-1.11],.031,teal)
 }
 beam(dish,[0,0,-.91],[0,0,-1.217],.164,iron)
 dish.ball(0,0,-1.223,.124,.124,.069,brass)
 return [x,y,z]
}

export function deepStation(kit){
 const {Shape,coast,group,scene}=kit
 const root=group(scene,X,Y,Z),body=new Shape(),detail=new Shape(),hull=new Shape()
 const lights=new Shape(),dish=new Shape(),pulse=new Shape()
 base(kit,body,detail,hull)
 observatory(kit,body,detail,hull,lights)
 const bars=receiver(kit,body,detail,hull,lights,pulse)
 serviceBay(kit,body,detail,hull,lights)
 const pivot=sonar(kit,body,detail,hull,lights,dish)
 coast.add(hull,'wreck',0,hull.i.length,X,Y,Z)
 const submerged=s=>{
  const m=s.mesh(root)
  m.userData.submerged=true
  m.layers.set(1)
  return m
 }
 submerged(body)
 const fine=submerged(detail),lit=submerged(lights),head=submerged(dish),dial=submerged(pulse)
 fine.userData.fine=true
 lit.visible=false
 head.position.set(...pivot)
 head.rotation.order='YXZ'
 const attr=dial.geometry.attributes.position,rest=attr.array.slice()
 let active,woke
 function tick(time,powered,p){
  const d=(p.x-X)**2+(p.z-Z)**2
  root.visible=d<94**2
  if(!root.visible)return
  fine.visible=d+(p.y-Y)**2<45**2
  if(powered!==active){
   woke=active===false?time:-Infinity
   active=lit.visible=powered
  }
  const k=powered?min(1,max(0,(time-woke)/1.4)):0,raised=k*k*(3-2*k)
  head.rotation.y=.56+raised*(.79*sin(time*.64)-.56)
  head.rotation.x=-.34+raised*(.81+.093*cos(time*.78))
  if(!fine.visible)return
  // The old level meter barely twitches until the array is working.
  for(let j=0;j<bars.length-1;j++){
   const gain=1+(.07+.33*raised)*sin(time*(powered?5.4:2.2)-j*1.27)
   for(let i=bars[j];i<bars[j+1];i++)attr.setY(i,rest[i*3+1]*gain)
  }
  attr.needsUpdate=true
 }
 return {tick}
}
