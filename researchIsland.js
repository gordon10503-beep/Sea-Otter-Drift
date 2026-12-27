// Breakwater Station. The old manual starter and the listening cage are
// independent repairs. Keep the water between them navigable in both states.
export const stationPages=[
 {id:'starter',kind:'History',title:'The amber watch',x:-116,z:-91,maxY:0,
  goal:'Tug the orange ring at the east end of Breakwater Station, northwest of the bay.',
  text:'A note inside the lamp box reads, “Leave a light on for the last boat.” The bulb still works. On the sill, two enamel mugs have caught a winter’s worth of rain.'},
 {id:'hydrophone',kind:'History',title:'A sound in the net',x:-126,z:-91,maxY:-4.2,
  goal:'Dive 4 m by the west ladder. A torn net covers the striped listening cage.',
  text:'Project Drift · Field log 17. “Another night of footsteps on the roof. We moved the microphone underwater today. The first thing we heard was a stone tapping on the ladder.”'}
]

const iron=0x233845,blue=0x3b5f70,pale=0xe4daba,oxide=0xb54a2b,wood=0x674b3c,
 brass=0xe6a947,orange=0xff6928,glass=0x244762,warm=[1.43,1.08,.57],cyan=[.45,1.54,1.85]
const {PI,sin,cos}=Math

// Pairs of barnacled piles leave a clear seven-metre lane below the laboratory.
// Only the structural parts enter the triangle grid.
function platform({Shape,beam,coast,floor},s,detail,lights){
 const piles=new Shape()
 for(const x of [-129,-126,-118,-115])for(const z of [-98.4,-92.75]){
  const bottom=Math.min(-1,floor(x,z)-.6)
  piles.pole(x,(bottom+2)/2,z,.28,2-bottom,wood,.24)
  for(const y of [-4.93,-1.55,-.4,.16,1.52]){
   detail.pole(x,y,z,.289,.14,y<0?0x38534a:iron,.289,8)
  }
  for(let j=0;j<8;j++){
   const a=2.4*j
   detail.ball(x+.245*sin(a),-.14+.24*cos(5*a),z+.245*cos(a),.087,.126,.091,j%2?0x878378:0x586256,0,0,a,5)
  }
  // Short kelp blades cling to the old tide marks under the pier.
  for(let i=0;i<9;i++){
   const a=x*1.44+z*.42+i*1.83,h=.26+.36*sin(3*a)**2
   const y=-1.53-3.38*(i%2)+.06*sin(a)
   detail.grid(1,4,(u,v)=>{
    const o=(u-.5)*.09*sin(v*PI),r=.249+.28*v
    return [x+r*cos(a)-o*sin(a)+.27*v*v,y+v*h,z+r*sin(a)+o*cos(a)+.05*sin(6*v),u?0x7a823f:0x566745]
   })
  }
  beam(piles,[x,.82,z],[x+(x< -122?1:-1)*1.13,1.96,z],.107,wood)
 }
 piles.box(-122,2.13,-95.6,16.4,.41,7.3,0x84766a)
 coast.add(piles,'wood')
 for(const z of [-99.26,-91.94]){
  detail.box(-122,2.31,z,16.42,.063,.12,wood)
  for(let i=0;i<12;i++){
   const x=-129.8+1.4*i
   detail.box(x,2.11,z,.087,.34,.087,iron)
   detail.box(x,2.14,z,.129,.063,.116,blue)
  }
 }
 // Horizontal girders, rusty channels, conduit and under-deck work lights.
 for(const z of [-98.45,-95.6,-92.68]){
  s.box(-122,1.89,z,16.4,.32,.24,iron)
  detail.box(-122,1.736,z,16.4,.064,.35,blue)
  for(const x of [-128,-124,-120,-116]){
   detail.box(x,1.674,z,.97,.088,.24,iron)
   lights.box(x,1.605,z,.86,.079,.125,warm)
  }
 }
 for(const x of [-129,-126,-118,-115])s.box(x,1.89,-95.6,.33,.32,7.2,wood)
 for(let i=0;i<3;i++)beam(detail,[-129,1.78+i*.093,-92.32],[-115,1.78+i*.093,-92.32],.043,i===1?blue:oxide)
 for(const x of [-129,-126,-118,-115])detail.box(x,1.86,-92.32,.12,.36,.18,iron)
 for(const z of [-99.2,-92]){
  for(let i=0;i<13;i++){
   const x=-130+1.33*i
   if(z===-92&&(i===3||i===4))continue
   detail.pole(x,2.81,z,.042,.99,blue)
   if(i<12&&(z!==-92||i!==2))for(const y of [2.77,3.3])detail.box(x+.665,y,z,1.36,.044,.044,y>3?pale:blue)
  }
 }
 for(const x of [-130,-114.04]){
  for(let j=0;j<5;j++)detail.pole(x,2.81,-98+j*1.28,.042,.99,blue)
  for(const y of [2.77,3.3])detail.box(x,y,-95.6,.044,.044,7.2,y>3?pale:blue)
 }
 // Ladder down to the cage, and a graduated depth staff across the channel.
 const ladder=new Shape()
 for(const x of [-124.95,-124.38])ladder.pole(x,1.04,-91.89,.048,4.33,pale)
 for(let i=0;i<13;i++)ladder.box(-124.665,-1+.316*i,-91.89,.61,.046,.065,iron)
 // Include the projecting intake in the same camera/stone contact batch.
 beam(ladder,[-123.15,1.15,-98.73],[-123.15,1.15,-99.67],.069,oxide)
 coast.add(ladder,'ladder')
 for(let i=0;i<12;i++)detail.box(-118,.1*i+.25,-92.467,i%5?.09:.19,.034,.05,pale)
 return [piles,ladder]
}

// A sea-facing chart room with a wraparound observation floor. The separate
// warm panes share the outlines of the unlit glass on the main mesh.
function laboratory({beam,hoop},s,d,lights){
 s.box(-125.6,3.96,-95.9,7.95,3.28,5.21,0x57767c)
 for(let i=0;i<14;i++)d.box(-125.6,2.47+.222*i,-93.28,7.92,.036,.053,blue)
 for(const x of [-129.42,-127.38,-125.34,-123.3,-121.74])s.box(x,3.98,-93.24,.124,3.29,.14,pale)
 for(const x of [-128.4,-126.36,-124.32]){
  d.box(x,4.19,-93.15,1.73,1.63,.13,iron)
  for(const sign of [-1,1]){
   d.box(x+.4*sign,4.19,-93.074,.72,1.41,.035,glass)
   lights.box(x+.4*sign,4.19,-93.053,.70,1.4,.036,warm)
  }
  d.box(x,4.55,-93,1.61,.061,.08,blue)
  d.box(x,3.35,-93.05,1.92,.098,.36,pale)
 }
 for(const x of [-126.92,-126.54]){
  d.pole(x,3.49,-92.951,.08,.183,pale)
  hoop(d,x+.078,3.5,-92.951,.048,pale)
  d.pole(x,3.583,-92.951,.078,.012,blue)
 }
 // The left window was boarded shut when the station closed.
 for(const slope of [-.84,.77])d.box(-128.4,4.15,-92.94,2.27,.185,.09,wood,0,slope)
 s.box(-122.52,3.57,-93.18,1.16,2.54,.19,iron)
 d.box(-122.52,3.53,-93.05,1.02,2.38,.11,oxide)
 hoop(d,-122.52,4.18,-92.956,.255,brass)
 d.ball(-122.52,4.18,-92.959,.23,.23,.045,glass,0,0,0,9)
 d.box(-122.2,3.33,-92.94,.2,.044,.083,brass)
 for(const sign of [-1,1]){
  const x=-125.6+sign*4
  for(let j=0;j<3;j++){
   const z=-97.6+j*1.64
   d.box(x,4.19,z,.15,1.39,1.16,pale)
   d.box(x+sign*.083,4.19,z,.051,1.23,1,glass)
   d.box(x+sign*.12,4.19,z,.045,1.34,.065,blue)
  }
 }
 s.box(-125.6,5.64,-95.9,8.42,.25,5.82,iron)
 s.box(-126.24,6.68,-95.6,5.53,1.91,3.93,pale)
 for(const sign of [-1,1]){
  for(let j=0;j<5;j++){
   const x=-128.36+j*1.06,z=-95.6+sign*1.99
   s.box(x,6.83,z,.966,1.11,.078,glass)
   lights.box(x,6.83,z+sign*.05,.95,1.08,.042,warm)
  }
  for(let j=0;j<3;j++){
   const z=-96.83+j*1.23,x=-126.24+sign*2.79
   s.box(x,6.83,z,.08,1.11,1.09,glass)
   lights.box(x+sign*.05,6.83,z,.042,1.08,1.08,warm)
  }
 }
 s.box(-126.24,7.69,-95.6,6.08,.185,4.42,oxide)
 s.box(-126.24,7.85,-95.6,5.7,.19,4,iron)
 s.pole(-126.24,8.38,-95.6,.305,1.01,pale,.196)
 // Broken shutter and a brace visible from the outer channel.
 for(const x of [-129.38,-121.9])beam(d,[x,4.83,-93.19],[x,5.51,-92.97],.09,wood)
 d.box(-124.3,4.2,-92.93,1.9,.165,.079,wood,0,.47)
 // From the northern passage, the repair shop backs onto a salt-stained
 // intake, a few surviving panes and a faded station number.
 for(const x of [-129.42,-127.38,-125.34,-123.3,-121.74])d.box(x,3.98,-98.54,.124,3.29,.14,pale)
 for(const x of [-128.39,-124.31]){
  d.box(x,4.12,-98.58,1.64,1.56,.16,iron)
  d.box(x,4.12,-98.67,1.51,1.41,.05,glass)
  d.box(x,4.12,-98.72,.085,1.41,.06,pale)
  d.box(x,4.35,-98.72,1.51,.065,.06,pale)
  lights.box(x,4.12,-98.697,1.5,1.4,.009,warm)
 }
 d.box(-126.36,3.73,-98.64,1.24,2.64,.211,blue)
 for(let j=0;j<9;j++)d.box(-126.36,3.61+j*.127,-98.757,1.05,.059,.087,iron)
 d.pole(-123.15,3.33,-98.73,.062,4.47,oxide)
 hoop(d,-123.15,1.15,-99.67,.119,iron)
 for(const x of [-123.3,-123])beam(d,[x,1.18,-98.99],[x,2.09,-98.99],.031,iron)
}

// Ribbed workshop roof, galvanised shutters and an old winch motor.
function workshop({beam,hoop},s,d){
 s.box(-117.24,3.78,-96.17,5.4,2.9,4.88,0xa14d32)
 for(const sign of [-1,1]){
  s.box(-117.24+sign*1.48,5.84,-96.17,3.27,.209,5.45,blue,0,-.39*sign)
  for(let i=0;i<10;i++)d.box(-117.24+sign*1.48,5.97,-98.79+.587*i,3.26,.076,.044,iron,0,-.39*sign)
  const z=-96.17+sign*2.44
  s.tri([-119.94,5.22,z],[-114.54,5.22,z],[-117.24,6.51,z],oxide)
  for(const dir of [-1,1])s.box(-117.24+dir*1.48,5.84,z+sign*.29,3.31,.16,.12,pale,0,-.39*dir)
  for(let i=0;i<4;i++)d.box(-117.24,5.57+i*.142,z+sign*.02,1.42-i*.18,.077,.08,iron)
 }
 for(let i=0;i<10;i++)s.box(-117.24,2.48+i*.25,-93.69,3.21,.224,.128,i%2?blue:0x527883)
 for(const x of [-118.93,-115.55])s.box(x,3.65,-93.6,.19,2.66,.26,pale)
 for(let j=0;j<3;j++)d.box(-114.507,4.11,-97.8+1.42*j,.06,.85,.99,glass)
 d.box(-117.24,4.25,-93.59,2.86,.49,.06,iron)
 for(let j=0;j<4;j++)d.box(-118.26+j*.68,4.25,-93.55,.57,.36,.052,0x83b6c2)
 s.box(-120.77,4.95,-96,.196,5.24,.24,iron)
 beam(s,[-120.77,7.51,-96],[-120.77,7.51,-91.62],.124,oxide)
 beam(s,[-120.77,5.81,-96],[-120.77,7.47,-93.51],.089,brass)
 d.pole(-120.77,6.65,-91.78,.022,1.66,iron)
 hoop(d,-120.77,5.66,-91.78,.163,brass)
 s.box(-120.77,3,-94.86,1.07,1.34,1.31,iron)
 for(const x of [-121.11,-120.43])d.pole(x,3.83,-94.84,.168,.41,oxide)
 // Access skids, life ring and a patch at the end of the quay.
 hoop(d,-115.09,2.83,-91.94,.34,orange)
 for(const sign of [-1,1])d.box(-115.09+sign*.34,2.83,-91.879,.14,.21,.14,pale)
 d.box(-115,2.53,-92.86,1.12,.36,.63,wood)
 d.box(-115,2.73,-92.86,1.2,.07,.69,0x975b39)
 for(const x of [-119.91,-114.57])d.box(x,3.78,-98.64,.18,2.87,.134,pale)
 d.box(-117.24,3.8,-98.66,2.12,1.77,.115,iron)
 d.box(-116.8,3.8,-98.74,.16,1.13,.09,pale)
 d.box(-117.62,4.3,-98.74,.83,.16,.09,pale)
 d.box(-117.63,3.77,-98.74,.16,1.19,.09,pale,0,.47)
}

// A mesh of broken floats and knotted lines is hauled up as a single piece.
function listeningCage({Shape,beam,coast},d){
 const cage=new Shape(),net=new Shape(),pulse=new Shape()
 const x=-126,z=-91.98,y=-4.2
 for(const sign of [-1,1]){
  const X=x+sign*.48
  beam(cage,[X,1.86,-92.21],[X,y-.71,z],.046,brass)
  cage.pole(x,y+sign*.66,z,.61,.154,oxide,.61,12)
  d.pole(x,y+sign*.57,z,.61,.053,pale,.61,12)
  for(const depth of [-.31,.31])d.pole(X,y,z+depth,.036,1.28,brass)
 }
 cage.pole(x,y,z,.35,1.32,iron,.35,12)
 for(let i=-3;i<=3;i++){
  d.pole(x,y+i*.15,z,.373,.047,0x4d7d8a,.373,12)
  pulse.pole(x,y+i*.15,z,.387,.039,cyan,.387,12)
 }
 d.pole(x,y-.82,z,.217,.196,blue)
 d.ball(x,y-.94,z,.163,.14,.163,brass,0,0,0,7)
 for(let i=0;i<=5;i++){
  const a=i*.25-.625
  const knot=(a,b)=>[a,b-.28*(1-a*a)+.08*sin(8*a),.69-.25*a*a+.056*sin(5*b+3*a)]
  const p=knot(a,.97)
  net.ball(...p,.089,.1,.089,i%2?0xead39f:orange,0,0,0,6)
  for(let k=0;k<5;k++){
   const b=.97-.326*k
   for(const sign of [-1,1]){
    const offset=a+.124*sign
    if(Math.abs(offset)>.7||i<2&&k===4)continue
    beam(net,knot(a,b),knot(offset,b-.163),.017,0x446345)
    beam(net,knot(offset,b-.163),knot(a,b-.326),.017,0x446345)
   }
  }
 }
 // The data line runs down from a deck-mounted reel. Two red fenders make
 // the ladder end of the span identifiable even from the far side.
 for(const x of [-129,-126]){
  d.pole(x,.99,-92.24,.024,1.86,wood)
  d.ball(x,.09,-92.24,.213,.65,.205,oxide,0,0,0,8)
  for(const sign of [-1,1])d.pole(x,.09+sign*.23,-92.24,.209,.065,pale)
 }
 d.box(-126,2.61,-92.38,1,.57,.76,iron)
 for(const sign of [-1,1])d.pole(-126+sign*.36,3.03,-92.35,.089,.76,blue)
 beam(d,[-126.45,3.29,-92.27],[-125.55,3.29,-92.27],.25,brass)
 for(let i=0;i<7;i++)d.pole(-126.24+.08*i,2.02,-91.92,.018,1.51,0x4a655c)
 coast.add(cage,'ladder')
 const curtain=net.mesh(),bands=pulse.mesh()
 curtain.position.set(x,y,z)
 bands.layers.set(1);bands.userData.top=-3.7
 // A single broken wavefront makes the ping legible even with audio muted.
 const echo=new Shape()
 for(let i=0;i<12;i++)echo.grid(3,1,(u,v)=>{
  const a=(i+.83*u)*PI/6
  return [sin(a),v-.5,cos(a),v?cyan:0x9bf7ed]
 })
 const wave=echo.mesh()
 wave.position.set(x,y,z);wave.layers.set(1)
 wave.userData.top=-3.7
 return {curtain,bands,cage,wave}
}

// The ring is a mechanical pull handle the otter can reach from the water.
function emergencyPull({Shape,beam,hoop,coast},d,lights){
 const panel=new Shape(),handle=new Shape()
 panel.box(-116,1.39,-92.12,1.17,1.29,.69,iron)
 panel.box(-116,1.39,-91.752,1.04,1.19,.084,brass)
 d.box(-116,1.45,-91.699,.89,.96,.06,oxide)
 for(const sign of [-1,1]){
  d.box(-116+sign*.35,1.44,-91.655,.065,.82,.035,pale)
  d.pole(-116+sign*.22,1.73,-91.625,.107,.096,iron)
 }
 d.box(-116,1.44,-91.613,.43,.33,.12,iron)
 lights.box(-116,1.44,-91.526,.34,.22,.059,warm)
 // Project Drift's paired leaves, still visible on the unlit panel.
 for(const sign of [-1,1])d.ball(-116+sign*.07,1.465,-91.485,.097,.046,.02,pale,0,0,sign*.73,7)
 d.box(-116,1.393,-91.485,.015,.095,.017,pale)
 d.pole(-116,1.14,-91.605,.075,.39,brass)
 handle.pole(0,.625,-.025,.044,.72,brass)
 hoop(handle,0,0,0,.29,orange)
 for(const sign of [-1,1])handle.box(.29*sign,0,.06,.115,.14,.08,pale)
 for(const x of [-116.34,-115.66])beam(d,[x,1.98,-92.08],[x,1.91,-93.54],.063,blue)
 coast.add(panel,'ladder')
 const ring=handle.mesh()
 ring.position.set(-116,.43,-91.58)
 return {ring,panel}
}

function aerial({Shape,beam},s,d,lights){
 const radar=new Shape()
 // Ribbed parabolic dish on a vertically rotating yoke. Its vertex and
 // receiver use local coordinates about the axis of the roof motor.
 const point=(a,r)=>[r*cos(a),.59+r*sin(a),.26*r*r-.24-.31*r*sin(a)]
 radar.grid(18,4,(u,v,i)=>[...point(u*2*PI,v*1.26),i%2?0xf5eddb:0xcecbbe])
 for(let i=0;i<18;i++){
  const a=2*PI*i/18
  beam(radar,point(a,1.26),point(a+PI/9,1.26),.034,oxide)
  if(i%6===0)beam(radar,point(a,1.23),[0,.93,1.13],.028,iron)
 }
 radar.ball(0,.93,1.13,.135,.134,.16,brass,0,0,0,7)
 beam(radar,[0,-.51,0],[0,.59,-.24],.111,iron)
 s.pole(-122.38,8.24,-96.84,.071,5.33,pale,.046)
 for(let i=0;i<5;i++)d.box(-122.38,8.41+.41*i,-96.84,2.2-.351*i,.067,.071,iron)
 lights.ball(-122.38,10.98,-96.84,.095,.125,.095,warm,0,0,0,7)
 beam(d,[-122.38,9.23,-96.84],[-124.26,7.94,-97.2],.022,iron)
 beam(d,[-122.38,9.23,-96.84],[-121.58,5.77,-94.35],.022,iron)
 const dish=radar.mesh()
 dish.position.set(-126.24,9.32,-95.6)
 return dish
}

export function researchIsland(kit){
 const {Shape,book,sound,notice,coast}=kit
 const structure=new Shape(),detail=new Shape(),windows=new Shape()
 const [piles,ladder]=platform(kit,structure,detail,windows)
 laboratory(kit,structure,detail,windows)
 workshop(kit,structure,detail)
 const {curtain,bands,cage,wave}=listeningCage(kit,detail)
 const {ring,panel}=emergencyPull(kit,detail,windows)
 const dish=aerial(kit,structure,detail,windows)
 // Only the cabin volumes, deck and waterline equipment can stop a camera.
 const cabins=new Shape()
 cabins.box(-125.6,3.96,-95.9,7.95,3.28,5.21,iron)
 cabins.box(-126.24,6.68,-95.6,5.53,1.91,3.93,iron)
 cabins.box(-117.24,3.78,-96.17,5.4,2.9,4.88,iron)
 coast.add(cabins,'office')
 const main=structure.mesh(),trim=detail.mesh(),light=windows.mesh()
 const footing=piles.mesh(),rungs=ladder.mesh(),gauge=panel.mesh(),sensor=cage.mesh()
 const whole=[main,footing,dish],near=[trim,rungs,gauge,sensor,ring]
 for(const m of [...whole,...near,light])m.userData.island=true
 trim.userData.fine=true
 let clock=0,tug=-Infinity,lift=-Infinity,ping=-Infinity,close=false
 function tick(dt,time,p){
  clock=time
  const d=(p.x+122)**2+(p.z+96)**2
  const distant=d<118**2
  close=d<(close?52:46)**2
  for(const m of whole)m.visible=distant
  for(const m of near)m.visible=close
  const started=book.has('starter'),free=book.has('hydrophone')
  const connected=started&&free
  if(!started)tug=-Infinity
  if(!free)lift=-Infinity
  if(!connected)ping=-Infinity
  light.visible=distant&&started
  if(distant){
   const age=time-Math.max(tug,lift)
   dish.rotation.y=connected?-.47+Math.min(1,age/1.4)*(.47+.97*sin(time*.54)):-.47
  }
  bands.visible=close&&free
  const elapsed=time-ping
  wave.visible=close&&elapsed<1.25
  if(wave.visible){
   const radius=.62+2.95*elapsed
   wave.scale.set(radius,.064*(1-elapsed/1.25),radius)
  }
  curtain.visible=close&&(!free||time-lift<1.65)
  if(!close)return
  ring.position.y=.43-.29*sin(PI*Math.min(1,time-tug))
  if(curtain.visible){
   const f=free?Math.min(1,(time-lift)/1.65):0
   curtain.position.y=-4.2+5.79*f
   curtain.scale.set(1-.69*f,1-.91*f,1)
  }
  if(bands.visible){
   const power=connected?.95+.1*sin(time*3)+.3*Math.exp(-2*elapsed):.54
   bands.scale.y=power
   bands.position.y=4.2*(power-1)
  }
 }
 function inReach(entry,p){
  const surface=entry.id==='starter'
  if(!surface&&entry.id!=='hydrophone')return false
  if(surface&&p.y<-.64)return false
  if(p.z< -92.2)return false
  const {x,z,maxY}=stationPages[surface?0:1]
  return (p.x-x)**2+(p.y-maxY)**2+(p.z-z)**2<2.35**2
 }
 function action(p){
  if(inReach(stationPages[0],p)&&!book.has('starter'))return 'starter'
  if(!inReach(stationPages[1],p))return
  if(!book.has('hydrophone'))return 'hydrophone'
  if(book.has('starter')&&!book.queued('hydrophone')&&!book.queued('starter')&&clock-ping>2.1)return 'ping'
 }
 const prompts={starter:'Tug starter ring',hydrophone:'Free hydrophone',ping:'Ping the bay'}
 function perform(p){
  const id=action(p)
  if(!id)return false
  if(id==='ping'||book.unlock(id)){
   if(id==='starter')tug=clock
   if(id==='hydrophone')lift=clock
   if(book.has('starter')&&book.has('hydrophone')){
    ping=clock;sound.surveySignal()
    notice(id==='ping'?'A distant echo.':'Breakwater Station is listening again.',3)
   }else{
    sound.collect()
    notice(id==='starter'?'Lights on! Dive by the west ladder.':'Net free! Try the orange ring above.',3)
   }
   tick(0,clock,p)
   return true
  }
  return false
 }
 tick(0,0,{x:-122,z:-96})
 return {tick,prompt:p=>prompts[action(p)]??null,perform,inReach}
}
