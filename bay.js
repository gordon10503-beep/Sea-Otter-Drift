import {language,translate} from './language.js?v=450'
import {coastlines} from './coastlines.js?v=450'
import {echoes} from './echoes.js?v=440'
import {giants} from './giants.js?v=430'
import {starCurrent,ringSpeed} from './starCurrent.js?v=421'
import {outerWaters,offshoreNotes} from './outerWaters.js?v=332'
import {homecoming,covePages} from './homecoming.js?v=400'
import {swell,shelter,drift,poolBed,tideLevel,channel} from './tides.js?v=410'
import {pacificCity,cityFittings,cityPin} from './pacificCity.js?v=421'
import {chimePools} from './chimePools.js?v=410'
import {createAbyss,deepNotes,lostGear} from './abyss.js?v=421'
import {harbourDamage} from './harbourDamage.js?v=421'
import {yardNote} from './drydock.js?v=323'
import {outerShelf} from './shelf.js?v=400'
import {trenchDepth} from './trench.js?v=330'
import {opening} from './arrival.js?v=97'
import {frontier,winterNote,inWinterBay} from './frontier.js?v=402'
import {weatherHud} from './weatherHud.js?v=321'
import {climate,showers,overcast} from './climate.js?v=452'
import {nagiShore,villageNotes} from './nagi.js?v=106'
import {photoMode,portraitMotion} from './photo.js?v=400'
import {listeningBuoy,stationNotes} from './drift.js?v=99'
import {finds,surveyObjects} from './finds.js?v=88'
import {nursery,observations} from './nursery.js?v=95'
import {recordPickup,restoreForage,resetBeds} from './forage.js?v=89'
import {sites as landmarks} from './fieldNotes.js?v=92'
import {openJournal,journalView,loadPictures,showPage} from './journal.js?v=441'
import {bindDepth,keyboardControls} from './controls.js?v=84'
import {collapseResponse} from './collapse.js?v=404'
import {createCameraRig} from './cameraRig.js?v=400'
import {createFrameLoop} from './frameLoop.js?v=83'
import {geometryKit} from './geometry.js?v=332'
import {createMaterials} from './materials.js?v=452'
import {buildLanding} from './landing.js?v=83'
import {createRenderer} from './renderer.js?v=421'
import {movementRules as speeds,companionRules,patrolRules,rewards} from './tuning.js?v=82'
import {slots,readText,writeText,readSave,writeSave,loadStats,loadMischief} from './saves.js?v=82'
import {northQuay} from './skyline.js?v=94'
import {plush} from './shoal.js?v=405'
import {seaTram} from './tram.js?v=82'
import {depths as makeDepths,gardens,courses,gateExit,laneDistance} from './depths.js?v=451'
import {preferences,defaults,gestures,signalPoint,swimVector,immersion} from './camera.js?v=102'
import {companionSave} from './companions.js?v=453'
import {station,groupFrame,callRadius,invite,approachSpeed,reached} from './formation.js?v=453'
import {LIMIT,HOME_RADIUS} from './world.js?v=323'
import {makeChart} from './chart.js?v=451'
import {restore,inspect,spend,findBed,odds,welcome,perks,prize} from './recovery.js?v=323'
import * as sound from './sound.js?v=430'
import * as T from './three.js'
import {makeOtter,growUndercoat,companionCoat,makeGrip,bindSpine} from './otter.js?v=15'
const $=id=>document.getElementById(id),{sin,cos,PI,sqrt,abs,min,max,hypot,atan2,exp}=Math,tau=2*PI
import {outerBay,bells,zones} from './islands.js?v=400'
import {coastModels,coastalGrain,groundHeight,isles,allIsles,shore,seabed} from './coast.js?v=400'
import {waterfront,moorings} from './waterfront.js?v=100'
import {harbor,surfboard} from './harbor.js?v=331'
import {oldHarbour,knockGoal} from './secrets.js?v=82'
import {makeMarks} from './marks.js?v=82'
import {makeSurf,waveField} from './surf.js?v=54'
import {Surfaces,skin} from './contacts.js?v=107'
import {V,clamp,mix,ease} from './math.js?v=83'
let seed=3432
const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
const canvas=$('world'),sky=$('sky'),sc=sky.getContext('2d'),gl=canvas.getContext('webgl2',{alpha:true,antialias:true}),cpu=gl?null:canvas.getContext('2d')
const gpu=gl?new T.WebGLRenderer({canvas,context:gl,alpha:true,antialias:true}):null
const scene=new T.Scene(),cam=new T.PerspectiveCamera(52,1,.035,323)
// Layer 1 is below the tide line and never appears in the mirror pass.
cam.layers.enable(1)
let W,H,frame,zbuf,time=0,under=false,lensKick=0,baseFov=51
const reduceMotion=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)')
let renderScale=1,frames=0,elapsed=0,quick=0
function balanceFrameTime(dt){
 if(!gl||dt<=0||dt>=.2)return
 frames++;elapsed+=dt
 if(elapsed<1.8)return
 const mean=elapsed/frames
 frames=elapsed=0
 quick=mean<.019?quick+1:0
 const next=mean>.037?max(.67,renderScale-.165):quick>=4?min(1,renderScale+.165):renderScale
 if(next!==renderScale){renderScale=next;quick=0;resize()}
}
function resize(){
 let r=gl?renderScale*min(1.8,1500/max(innerWidth,innerHeight)):min(1,680/max(innerWidth,innerHeight))
 W=Math.floor(innerWidth*r);H=Math.floor(innerHeight*r)
 if(gpu)gpu.setSize(W,H,false)
 else{canvas.width=W;canvas.height=H;frame=cpu.createImageData(W,H);zbuf=new Float32Array(W*H)}
 sky.width=W;sky.height=H;cam.aspect=W/H;baseFov=cam.aspect<.75?60:51
 cam.fov=baseFov+lensKick;cam.updateProjectionMatrix()
}
onresize=resize;resize()
const undercoat=growUndercoat(),ripples=waveField()
const grainMap=coastalGrain(T)
const {uniforms,material,landscape,solid,liquid,coat}=createMaterials({undercoat,ripples,grainMap})
const {Shape,group,beam,hoop,tint}=geometryKit(scene,solid)
const {otter,head,limbs,eyes,tail,chin}=makeOtter({Shape,group,tint,coat,gl})
// Keep the original kelp, rocks and ferry layout independent of coat detail.
seed=3627823853
let s
// Coastal ferry and cabin fittings
const coast=new Surfaces(), hull=new Surfaces()
const pierSeed=seed
const {ferry,pier,footing,trestle,deck,posts,officeX,officeZ,byDeck,ferryContact,moveFerry,ivory,red,navy}=
 buildLanding({Shape,group,scene,coast,hull,floor,tint,beam,hoop,rand})
seed=pierSeed
function slope(x,z){
 // Broken shelves around the shallow nursery and the deeper kelp gully.
 return 4.78*exp(-((x+2.32)**2/11.8+(z-5.6)**2/19.7))
  +4.68*exp(-((x-36)**2/194+(z-49)**2/127))
  +1.84*exp(-((x-54)**2/120+(z+22)**2/87))
  +2.55*exp(-((x-5.8)**2/35+(z+1.8)**2/28))
}
function floor(x,z){
 let h=-7.3+slope(x,z)+sin(x*.21)*.71+sin(z*.54+x*.21)*.33
 // Preserve the shoreline and stretch the submerged shelves. Broad
 // offshore channels run deeper than the nursery and ferry landing.
 const y=groundHeight(x,z,h)
 if(y>=-1)return y
 const fall=-1-y
 const offshore=clamp((hypot(x,z)-12)/52)
 const depth=y-fall*fall/(fall+1.6)*(1.14+.63*offshore+.13*sin(x*.081+z*.067))
 return poolBed(x,z,trenchDepth(x,z,depth))
}
const foliage=gl?material(false,false,true):null
if(foliage)foliage.defines.BOUGHS=1
const nature=coastModels({Shape,coast,floor,tint,beam,gl,foliage,landscape})
isles.forEach((isle,i)=>nature.grove(isle,i))
{
 const [a,b,r,m]=isles[0]
 s=new Shape()
 s.pole(a,m+2.35,b,1.14,5.4,ivory,.72,20)
 s.pole(a,m+3.2,b,.9,1.2,red,.81,20)
 s.pole(a,m+5,b,1.13,.22,navy)
 s.pole(a,m+5.68,b,.66,1.17,0xffdb8d)
 for(let j=0;j<8;j++)s.pole(a+.65*sin(j*.785),m+5.67,b+.65*cos(j*.785),.045,1.21,navy)
 s.pole(a,m+6.58,b,.99,.69,red,0);s.pole(a,m+7,b,.046,1,navy)
 for(let i=0;i<3;i++)s.box(a,m+.5+i*1.42,b+1.03-i*.1,.3,.62,.1,navy)
 coast.add(s,'rock')
 s.mesh().userData.island=true
}
s=new Shape()
for(let j=0;j<2;j++)s.grid(340,4,(u,v,i,k)=>{
 let a=tau*u,r=HOME_RADIUS+30+j*29+sin(a*9)*9
 let h=15+sin(a*7+j)*5+2*sin(a*19)+1.42*sin(a*32+2.5*j)+.71*sin(a*51)+rand()*1.24+7*j
 return [r*sin(a),-4+v*h,r*cos(a),tint(j?0x8ba6bd:0x558689,.77+.22*v+rand()*.1)]
})
const horizon=s.mesh()
// The collision grid includes the rendered seabed, so sloping beaches and
// rocks can be approached from above as well as from the side.
const pending=[]
for(let x=-50;x<50;x+=10)for(let z=-50;z<50;z+=10){
 const stones=[]
 let res=abs(x)<22&&abs(z)<22||isles.some(([a,b,r])=>hypot(x+5-a,z+5-b)<r+8)?24:12
 const build=()=>{
 const s=new Shape()
 s.grid(res,res,(u,v)=>{
 let X=x+u*10,Z=z+v*10,h=floor(X,Z)
 return [X,h,Z,seabed(X,Z,h,tint)]
 })
 coast.add(s,'sand')
 let sandEnd=s.i.length
 for(const args of stones)nature.rock(s,...args)
 coast.add(s,'rock',sandEnd)
 const tile=s.mesh()
 tile.userData.bottom=true
 return tile
 }
 for(let i=0;i<8;i++){
 let X=x+rand()*10,Z=z+rand()*10,h=floor(X,Z)
 if(h<-1.5&&hypot(X+2.2,Z-6.12)>1.18){
  let width=.25+rand(),height=.22+rand()*.6,length=rand()+.3,rot=rand()
  if(hypot(X+2.2,Z-6.8)>2.15){
   stones.push([X,h,Z,width,height,length,rot,i%3?0x66787b:0x6e8071,false])

  }
 }
 }
 // Keep all beaches and the opening view ready. Stream deep tiles
 // before a swimmer or camera can reach them. RNG order stays fixed.
 if(isles.some(([a,b,r])=>hypot(x+5-a,z+5-b)<r+10)||hypot(x+7,z-2)<20)build()
 else pending.push({x:x+5,z:z+5,build})
}
function streamBed(p){
 let batch=0
 for(let i=pending.length-1;i>=0;i--){
  const t=pending[i],d=(p.x-t.x)**2+(p.z-t.z)**2
  if(d>94**2||d>21**2&&batch>=1)continue
  prepareBed(t.build())
  pending.splice(i,1)
  batch++
 }
}
const relics=oldHarbour({footing,Shape,coast,beam,hoop,floor,V,button:$('salvage')})
const outer=outerBay({relics,footing,trestle,Shape,coast,floor,tint,nature,beam,hoop,T,seabed})
const city=northQuay({Shape,coast,beam,T,relics})
const port=waterfront({floor,footing,relics,splash:(x,z)=>{
 surf.impulse(V(x,0,z),V(0,-2,1),time,true)
 if(hypot(x-pos.x,z-pos.z)<18)sound.dash()
},Shape,group,scene,coast,tint,beam,hoop,T})
// Scenery uses a separate seed so kelp and wildlife remain in their familiar places.
seed=2378604042
const kelp=[],fish=[]
for(let i=0;i<52;i++){
 let a=rand()*tau,r=rand()**.5*10,x=16+r*sin(a),z=1+cos(a)*r,y=floor(x,z),h=-y*(.48+.55*rand())
 if(y>-2)continue
 s=new Shape()
 for(let n=0;n<3;n++){
 let l=h*(.65+.35*rand()),b=rand()*tau,k=rand()*.12+.095
 let stem=u=>[sin(u*6+b)*u*.6,u*l,cos(u*4+b)*u*.54]
 s.grid(1,16,(v,u)=>{let [x,y,z]=stem(u);return [x+(v-.5)*.045,y,z,0x889439]})
 for(let j=1;j<15;j++){
 let u=j/15,[x,y,z]=stem(u),a=b+j*2.4,len=.35+.6*rand()
 s.grid(2,5,(v,t)=>{
 let w=(v-.5)*sin(t*PI)*k*2,q=t*len*.7
 return [x+q*cos(a)-w*sin(a),y+len*(t*.81+.1*sin(6*t)+.04*v),z+q*sin(a)+w*cos(a),tint(n==1?0x9eaa39:0x6f9636,(.35+u*.6+v*.36))]
 })
 }}
 let g=group(scene,x,y,z);s.mesh(g);g.userData.height=h;if(laneDistance(x,z)<3.1)scene.remove(g);else kelp.push(g)
}
for(let j=0;j<6;j++){
 s=new Shape();let school=[]
 for(let i=0;i<13;i++){
 let x=rand()*3,y=rand()*1.6,z=rand()*2
 school.push({center:V(x,y,z),start:s.p.length,point:V()})
 // Tapered peduncle, countershading and a forked caudal fin.
 const gold=i%4===0,fin=gold?0xe76c21:0x538da1
 const axis=[.19,.148,.072,-.03,-.116,-.184],radii=[.005,.043,.072,.066,.032,.009]
 s.grid(8,5,(u,v,k,l)=>{
  const h=cos(tau*u),r=radii[l]
  const paint=h>.55?(gold?0xba4216:0x174162):h<-.3?0xffedc3:gold?0xffb53a:0x9cd8df
  return [x+axis[l],y+r*h,z+.64*r*sin(tau*u),tint(paint,l===2?1.14:.95)]
 })
 for(const d of [-1,1]){
  s.tri([x-.156,y,z],[x-.272,y+d*.078,z],[x-.214,y,z],fin)
  s.tri([x+.08,y,z+d*.041],[x-.028,y-.042,z+d*.082],[x+.02,y+.012,z+d*.048],fin)
  s.ball(x+.128,y+.015,z+.034*d,.012,.012,.007,0x122536,0,0,0,5)
 }
 s.tri([x+.04,y+.058,z],[x-.054,y+.096,z],[x-.091,y+.034,z],fin)
 }
 let mesh=s.mesh()
 mesh.userData.school=school
 mesh.userData.base=mesh.geometry.attributes.position.array.slice()
 fish.push(mesh)
}
// Rocky shelves grow eelgrass and anemones. Each cluster has one collectible.
const picks=[]
function urchin(size){
 let g=new Shape()
 g.ball(0,0,0,size,size*.86,size,0x482354,0,0,0,14)
 for(let i=0;i<230;i++){
  const y=rand()*1.87-.87,h=sqrt(1-y*y),a=i*2.39996,n=V(h*cos(a),y,h*sin(a))
  const base=n.clone().multiplyScalar(.86*size),end=n.clone().multiplyScalar(size*(1.26+rand()*.58))
  const cross=V(-sin(a),0,cos(a)).multiplyScalar(size*.075)
  const color=tint(i%5?(i%3?0x824598:0x5346a2):0xf5b8ff,.74+rand()*.4)
  let j=g.v(...base.clone().sub(cross),0x2c1736)
  g.v(...base.clone().add(cross),0x422054)
  g.v(...end,color)
  g.i.push(j,j+1,j+2)
 }
 return g
}
function scallop(){
 let g=new Shape()
 // One folded fan, with continuous ribs and a pale nacre lip.
 g.grid(48,6,(u,v,k,j)=>{
  const angle=(u-.5)*2.34,rib=.5+.5*cos(u*tau*12)
  const r=.012+v*(.214+.013*rib-.08*(u-.5)**2)
  const c=j===6?[1.75,1.39,.77]:j===5?[1.55,.67,.29]:[1.69,.92,.32]
  return [sin(angle)*r,.014+sin(v*PI)*.042+v*rib*.019,-cos(angle)*r,tint(c,.83+.28*rib)]
 })
 for(const d of [-1,1])g.tri([0,.025,-.068],[d*.074,.013,.018],[0,.013,.018],0xff9552)
 g.ball(0,.014,0,.045,.019,.023,0xffbb78,0,0,0,7)
 return g
}
const sites=[
 [-2.2,6.12,1],[-2.15,3.28,0],[-.67,5.83,0],[-3.8,5.45,0],
 [-2.15,-3.4,1],[-5.3,-5,0],[1,-7,1],[-10.3,-7.4,1],[3,-3.5,0],
 [7,4.5,1],[10,1,0],[14,-2,1],[15,2,0],[17,6,1],[21,-5,1],[23,-2,0],
 [-10,3,1],[-14,8,0],[-13,-16,0],[2,-19,1],[4,-24,0],[-11,-24,1],
 [8,16,1],[13,21,0],[2,29,1],[-4,25,0],[-9,16,1],[-23,11,0],[-20,-3,1],
 [23,-19,0],[29,18,1],[-18,-22,0],[5,32,0],[24,7,0],[-25,-18,1],
 [-44,-16,1],[-46,-23,0],[-38,-26,0],[47,-29,0],[53,-18,1],[60,-19,0],
 [34,51,1],[35,46,0],[39,46,0],[28,44,1],[-38,56,1],[-33,49,0],[-42,41,1],
 [-2,-59,0],[11,-60,1],[8,-49,0],[-55,18,0],[16,66,1],[61,18,1],
 [0,-94,0],[-6,-91,1],[2,-100,0],[-3,-104,1],[2,-107,0],
 [86,-1,0],[93,-5,1],[95,5,0],[99,0,1],[103,3,0],
 [1,92,0],[1,96,1],[2,99,0],[-5,94,1],[-1,106,0],
 [-88,1,0],[-93,4,1],[-91,-3,0],[-96,-2,1],[-95,6,0]
]
const purple=urchin(.125),peach=scallop()
// Only scale the wild specimens. The gift and the urchin in the paws
// retain their original proportions.
const wildModels=[peach.mesh(new T.Group()),purple.mesh(new T.Group())]
const reefBeds=[]
for(let [x,z,type] of sites){
 let y=floor(x,z)
 const variant=picks.length%6
 let bed=reefBeds[variant]
 if(!bed){
 const ground=new Shape()
 nature.rock(ground,0,-.052,0,.56,.194,.44,.25,0x77766e,false)
 for(let j=0;j<8;j++){
  let a=rand()*tau,r=.59+rand()*.66
  nature.rock(ground,cos(a)*r,-.08,sin(a)*r,.15+rand()*.2,.1+rand()*.16,.15+rand()*.22,rand()*2.3,tint(0x8d9080,.61+rand()*.42),false)
 }
 const collision={p:new Float32Array(ground.p),i:new Uint32Array(ground.i)}
 for(let j=0;j<36;j++){
  let a=rand()*tau,r=.62+rand()*.67,X=cos(a)*r,Z=sin(a)*r,l=.11+rand()*.43
  let color=[0x80ad56,0x789b30,0x377657,0xc3b34c][j%4]
  ground.grid(1,4,(u,t)=>[X+.16*t*t+(u-.5)*.08*(1-t),t*l-.05,Z+.12*sin(4*t+j)*t,tint(color,(.46+.54*t)*(.9+.31*u))])
 }
 // A small orange sea star on the rock and a fan of feeding tentacles.
 const starX=-.32,starZ=-.16
 for(let k=0;k<10;k++){
  let vertex=j=>[starX+sin(j*PI/5)*(j%2?.057:.143),.133,starZ+cos(j*PI/5)*(j%2?.057:.143)]
  ground.tri([starX,.173,starZ],vertex(k),vertex(k+1),k%2?0xf38d42:0xffb664)
 }
 for(let k=0;k<3;k++){
  let tx=.46+k*.13,tz=.07-.12*k,rose=k%2?0xd3676c:0xdd884c
  ground.pole(tx,.055,tz,.084,.19,rose,.06,7)
  for(let b=0;b<12;b++){
   let a=b*2.4,l=.09+rand()*.085
   ground.grid(1,3,(u,t)=>[tx+cos(a)*(.036+t*.068)+.016*(u-.5),.133+l*t,tz+sin(a)*(.036+t*t*.072)+.01*u,tint(rose,1.0+.51*t)])
  }
 }
 bed=reefBeds[variant]={collision,mesh:ground.mesh(new T.Group())}
 }else{
  // Preserve the random stream used by other effects and wildlife.
  for(let i=0;i<8*7+36*3+36;i++)rand()
 }
 coast.add(bed.collision,"reef",0,bed.collision.i.length,x,y,z)
 const base=bed.mesh.clone();scene.add(base);base.position.set(x,y,z);base.userData.submerged=base.userData.relief=true
 const model=wildModels[type].clone()
 scene.add(model);model.userData.submerged=true
 model.scale.setScalar(type?1.48:1.65)
 model.position.set(x,y+(type?.392:.218),z+.1)
 model.rotation.x=type?0:.37
 picks.push({model,type,radius:(type?.213:.115)*model.scale.x,until:0,site:picks.length})
}
// Static terrain and food are rebuilt separately so taking one does not remove its reef.

// Water grid uses fine ripples near the animal and coarser swells at the horizon.
// A world-space glint on each live scallop. Both render paths compare
// depth, so treasure behind a reef stays hidden.
const pearls=picks.filter(item=>!item.type)
const pearlPoint=V(),shellOffset=V(0,.16,-.16)
let attachHalo
function glow(model,height){
 const item={model,offset:V(0,height,.08)}
 pearls.push(item)
 attachHalo?.(item)
}
if(gl){
 const quad=new T.PlaneGeometry(1,1)
 const shine=new T.ShaderMaterial({
  uniforms:{clock:uniforms.clock},transparent:true,depthWrite:false,blending:T.AdditiveBlending,
  vertexShader:`varying vec2 v;varying float gain;uniform float clock;
  void main(){
   vec4 center=modelViewMatrix*vec4(0.,0.,0.,1.);
   float beat=sin(clock*3.3+modelMatrix[3].x*2.8);
   gain=(.72+.26*beat)*(1.-smoothstep(12.,25.,-center.z));
   v=uv*2.-1.;
   center.xy+=position.xy*(1.18+.15*beat);
   gl_Position=projectionMatrix*center;
  }`,
  fragmentShader:`varying vec2 v;varying float gain;
  void main(){
   float r=length(v);
   float star=exp(-min(abs(v.x),abs(v.y))*64.)*max(0.,1.-r*1.6);
   vec3 light=vec3(1.,.59,.12)*.57*exp(-7.*r*r)+vec3(1.,.95,.63)*(star+exp(-155.*r*r));
   gl_FragColor=vec4(light,gain);
  }`
 })
 attachHalo=shell=>{
  const halo=shell.halo=new T.Mesh(quad,shine)
  halo.position.copy(shell.model.position).add(shell.offset??shellOffset)
  halo.frustumCulled=false;halo.layers.set(1);scene.add(halo)
 }
}
if(gl)pearls.forEach(attachHalo)
function glints(pix,focal){
 for(const shell of pearls){
  const p=pearlPoint.copy(shell.model.position).add(shell.offset??shellOffset).applyMatrix4(cam.matrixWorldInverse)
  const d=-p.z
  if(!shell.model.visible||d<.45||d>25)continue
  const beat=sin(time*3.3+shell.model.position.x*2.8)
  const r=min(H*.21,(.59+.075*beat)*focal/d)
  const a=W*.5+p.x*focal/d,b=H*.5-p.y*focal/d
  const gain=(.72+.26*beat)*clamp((25-d)/13)
  for(let j=max(0,Math.floor(b-r));j<min(H,b+r);j++)for(let i=max(0,Math.floor(a-r));i<min(W,a+r);i++){
   const idx=j*W+i
   if(zbuf[idx]>1/d)continue
   const u=abs(i-a)/r,v=abs(j-b)/r,k=u*u+v*v
   if(k>1)continue
   const sun=exp(-7*k)*.57,star=exp(-min(u,v)*64)*max(0,1-sqrt(k)*1.6)+exp(-155*k)
   pix[4*idx]+=255*gain*(sun+star);pix[4*idx+1]+=255*gain*(sun*.59+star*.95);pix[4*idx+2]+=255*gain*(sun*.12+star*.63)
  }
 }
}
// Cache the real depth at half-metre intervals. Both renderers use the same
// contours and colours, including the pale sandbanks and the deep channel.
// Lazily cache the local half-metre cells instead of evaluating the
// full bathymetry out to the horizon on every page load.
const reach=LIMIT+12,stride=4*reach+1
const depths=new Float32Array(stride*stride).fill(NaN)
function depthAt(k,i,j){
 const d=depths[k]
 return d===d?d:(depths[k]=-floor(i*.5-reach,j*.5-reach))
}
// Preserve the original open-water shading in the bay. Blend in distant
// shoals on the approach, before the swimmer reaches the outer shelf.
let outerDepth=0
function bottomDepth(x,z){
 if(abs(x)>=reach||abs(z)>=reach)return 9
 const distant=abs(x)>=HOME_RADIUS+12||abs(z)>=HOME_RADIUS+12
 if(distant&&!outerDepth)return 9
 const u=(x+reach)*2,v=(z+reach)*2,i=u|0,j=v|0,k=j*stride+i
 const d=mix(mix(depthAt(k,i,j),depthAt(k+1,i+1,j),u-i),
  mix(depthAt(k+stride,i,j+1),depthAt(k+stride+1,i+1,j+1),u-i),v-j)
 return distant?mix(9,d,outerDepth):d
}
// A long offshore swell, two crossing capillary trains and a light crosswind.
const air=climate()
const refreshSky=weatherHud({$,air,
 open(){
  if(dialog.open||studio.open||sequence||reveal||intro.active())return
  clearControls()
  dialog.dataset.view='weather'
  dialog.setAttribute('aria-labelledby','weatherTitle')
  $('close').setAttribute('aria-label','Close weather')
  dialog.showModal()
  dialog.scrollTop=0
  $('pick'+$('forecast').value).focus()
 },close:()=>dialog.close()
})
const wave=(x,z)=>swell(x,z,time,air.wind)
s=new Shape()
const N=gl?150:96
s.grid(N,N,(u,v)=>{let f=t=>t*(4.64+14*t*t+153*t**6);return [f(2*u-1),0,f(2*v-1),0]})
let water=s.mesh(scene,liquid),wa=water.geometry.attributes,base=wa.position.array.slice()
const seaInfo=new Float32Array(wa.position.count*3)
water.geometry.setAttribute('seaInfo',new T.BufferAttribute(seaInfo,3).setUsage(T.DynamicDrawUsage))
wa.position.setUsage(T.DynamicDrawUsage);wa.color.setUsage(T.DynamicDrawUsage)
const radii=Float32Array.from({length:base.length/3},(_,j)=>hypot(base[3*j],base[3*j+2]))
const surf=makeSurf(scene,solid,wave,N,base)
const seabedTiles=[]
function prepareBed(m){
  m.material=landscape
  nature.shade(m)
  m.geometry.computeBoundingSphere()
  seabedTiles.push(m)
  m.geometry.computeBoundingBox()
  m.userData.top=m.geometry.boundingBox.max.y
  if(m.userData.top<-.05)m.layers.set(1)
}

scene.traverse(m=>{
 if(!m.isMesh)return
 if(m.userData.relief||m.userData.bottom)m.material=landscape
 if(m.userData.bottom){
  prepareBed(m)
 }
 if(m.userData.submerged||m.userData.top<-.05||fish.includes(m))m.layers.set(1)
})
water.frustumCulled=false
const shelf=outerShelf({Shape,coast,nature,floor,tint,landscape,prepareBed,seabedTiles})
function ocean(center=pos,heading=yaw,pace=speed){
 // The distant mountain backdrop recedes as the swimmer leaves the original bay.
 const distance=hypot(center.x,center.z)
 outerDepth=ease((distance-85)/33)
 const follow=ease((distance-88)/75)
 horizon.position.set(center.x*follow,0,center.z*follow)
 let p=wa.position.array,c=wa.color.array
 for(let i=0;i<p.length;i+=3){
 let X=p[i]=base[i]+center.x,Z=p[i+2]=base[i+2]+center.z
 const lee=shelter(X,Z)
 let y=p[i+1]=swell(X,Z,time,air.wind,lee),r=radii[i/3]
 let w=y*1.22+.028*sin(17*X+25*Z+time*3),l=clamp(r/24)
 let f=clamp((w-.085)*18)*.045,beacon=0
 if(gl)f*=.24
 let shade=1-.61*clamp((2.7-abs(Z+13+(X+7.6)*.17))*.8)*clamp(7.6-abs(X+7.6))
 if(X<2.5&&X>-24.8)shade*=1-.48*clamp(2.32-abs(Z-deck))
 if(X>2&&X<38&&Z<-10&&Z>-24){
  const edge=min(abs(X-12)-8,abs(X-31)-5)
  shade*=1-.54*clamp((1.6-max(edge,abs(Z+17)-5))*.69)
  if(X>19&&X<27)shade*=1-.41*clamp(1.44-abs(Z+13.31))
 }
 if(burst?.kind==='water'&&r<1.9){
  const radius=hypot(X-burst.point.x,Z-burst.point.z)
  for(let delay of [0,.235]){
   const age=time-burst.at-delay
   if(age<0||age>.73)continue
   let ring=exp(-(((radius-age*.97)/.055)**2))*clamp(1-age*1.36)
   p[i+1]+=.037*ring;f+=.32*ring
  }
 }
 if(air.rain>.01&&r<6){
  // Small expanding rings on the near water grid, anchored to the bay.
  const cellX=Math.floor(X),cellZ=Math.floor(Z)
  const phase=cellX*13.23+cellZ*43.72
  const age=time*1.74+phase-Math.floor(time*1.74+phase)
  const distance=hypot(X-cellX-.5+.22*sin(phase),Z-cellZ-.5+.22*cos(phase))
  const drop=air.rain*clamp(1-abs(distance-age*.27)*19)*(1-age)*clamp(6-r)
  f+=.42*drop
  p[i+1]+=.015*drop
 }
 if(r<2.4){
 let xx=base[i]*cos(heading)-base[i+2]*sin(heading),zz=base[i]*sin(heading)+base[i+2]*cos(heading)
 let edge=abs(xx)-.186-.26*zz+.045*sin(zz*14.-xx*3.+time*4.6)
 let fall=clamp(1+center.y*2)*clamp(1-zz*.54)*clamp((zz+.5)*4)
 let ripple=sin(23*r-time*4)*exp(-r*2.3)
 let wake=cos(edge*35+zz*4-time*4)*exp(-abs(edge)*7)*min(1.65,pace)*fall
 p[i+1]+=.017*wake+.019*ripple*clamp(1+center.y*2)
 f+=.08*ripple*clamp(1+center.y*2)+.16*max(0,wake)
 shade*=1-.66*clamp(1-hypot(xx*2.8,zz*1.36))*clamp(1+center.y)
 if(abs(edge)<.16)f+=.42*clamp((w+.09)*4)*clamp(pace)*fall*(1-abs(edge)/.16)
 }
 // Rings of white water spread from the foot of Cedar Falls.
 if(X>177&&X<186&&abs(Z)<4){
  const radius=hypot((X-182.04)*1.37,Z*.79)
  const pool=clamp(1-radius/3.23)
  const rush=sin(11*radius-time*6.4+.61*sin(4*Z+time))
  p[i+1]+=.036*pool*rush
  f+=pool*pool*(.36+.19*rush+.14*sin(Z*9+time*7))
 }
 const depth=bottomDepth(X,Z),shoal=clamp((13.85-depth)/12.3),sand=clamp(1-depth*.55)
 // Green-blue patches mark the kelp canopy. Breakers trace the contours
 // rather than drifting with the camera as the water mesh recentres.
 const canopy=clamp(1-((X-16)**2+(Z-1)**2)*.0081)
 const ripple=sin(X*1.3+Z*2.4+sin(Z*5-X)+time*1.24)
 const current=sin(.61*X-.21*Z+time*.32+1.22*sin(.36*Z+.33*X))
 if(depth<1.72&&depth>-.2){
  let crest=depth-.42-.22*sin(1.92*time+X*.72-Z*.4)-.073*ripple
  f+=(.44*exp(-crest*crest*55)+.12*exp(-((crest-.44)**2)*71))*(.77+.23*ripple)*(1-lee*.52)
  p[i+1]+=.032*exp(-crest*crest*12)
 }
 for(const cutter of cutters) if(cutter.boat.visible){
  let dx=X-cutter.boat.position.x,dz=Z-cutter.boat.position.z
  if(dx*dx+dz*dz<64){
   const a=cutter.boat.rotation.y,side=dx*cos(a)-dz*sin(a),behind=dx*sin(a)+dz*cos(a)
   const boost=cutter.boost
   const wake=clamp(1-abs(abs(side)-.4-behind*.29)*(4-boost*1.7))*clamp((behind+.9)*1.2)*clamp(1-behind*(.23-boost*.1))*cutter.wash*(1+.69*boost)
   f+=wake*(.25+.105*sin(behind*21+time*5));p[i+1]+=.039*wake
   shade*=1-.58*clamp(1.64-hypot(side*1.74,behind*.84))
   if(cutter.heat||cutter.active)beacon=clamp(1.22-hypot(side*.81,behind*.55))*(.55+.45*sin(time*5+side*32+behind*12))
  }
 }
 if(riding&&r<5){
  const across=base[i]*cos(heading)-base[i+2]*sin(heading),back=base[i]*sin(heading)+base[i+2]*cos(heading)
  const wash=clamp(1-abs(abs(across)-.28-back*.3)*4.35)*clamp(back+.54)*clamp(1-back*.23)*clamp(pace)
  f+=wash*(.31+.13*sin(back*28-time*12));p[i+1]+=.037*wash
 }
 if(abs(X-officeX)<2.56&&abs(Z-officeZ)<1.81)shade*=.63
 seaInfo[i]=depth
 seaInfo[i+1]=f
 seaInfo[i+2]=lee
 const chop=w*.54+.021*current+.009*ripple
 c[i]=(.017+.046*shoal+.26*sand+.045*l+chop*.38)*shade+f*.81
 c[i+1]=(.388+.337*shoal+.093*sand-.107*l+chop+.043*canopy)*shade+f
 c[i+2]=(.525+.161*shoal-.026*sand-.076*l+chop-.142*canopy)*shade+f
 // Cool slate in the north, tannin-stained shallows by the cedars.
 // Leave foam bright and taper the pigment near shore.
 const pigment=shade*clamp(1-f*1.5)*(.57+.43*shoal)
 if(lee&&X>117){
  const v=lee*pigment
  c[i]+=.078*v;c[i+1]-=.043*v;c[i+2]-=(.134+.032*current)*v
 }else if(Z< -70){
  const v=pigment*clamp((-Z-70)/23)
  c[i]+=.038*v;c[i+1]-=.044*v;c[i+2]+=.044*v
 }else if(depth>19){
  const v=pigment*clamp((depth-19)/12)
  c[i]+=.015*v;c[i+1]-=.19*v;c[i+2]-=.106*v
 }
 if(beacon){
  c[i]+=.37*beacon*(.5+.5*sin(time*8))
  c[i+2]+=.28*beacon*(.5-.5*sin(time*8))
 }
 }
 // Touch only the short patch of water occupied by each swimmer.
 for(const o of family){
  if(!o.root.visible||o.body.y<-.36)continue
  const x=o.body.x-center.x,z=o.body.z-center.z,s=sin(o.angle),co=cos(o.angle)
  const left=surf.first(x-1.15),right=surf.first(x+1.15),end=surf.first(z+1.15)
  const height=clamp(1+o.body.y*3)
  for(let v=surf.first(z-1.15);v<end;v++)for(let u=left;u<right;u++){
   const i=(v*(N+1)+u)*3,dx=base[i]-x,dz=base[i+2]-z
   if(dx*dx+dz*dz>1.3)continue
   const rr=sqrt(((dx*co-dz*s)*1.82)**2+((dx*s+dz*co)*.74)**2)
   const tint=1-.44*height*clamp(1-rr*2)
   c[i]*=tint;c[i+1]*=tint;c[i+2]*=tint
   p[i+1]+=.011*height*sin(28*rr-time*4)*exp(-2*rr)
  }
 }
 surf.wakes(center,time,wa)
 wa.seaInfo.needsUpdate=wa.position.needsUpdate=wa.color.needsUpdate=true
}
const startPoint=V(-2.2,0,7),startYaw=2.61
let pos=startPoint.clone(),yaw=startYaw,orbit=0,pitch=.229,zoom=2.56,speed=0,stick=[0,0],keys={}
const vel=V(),dialog=document.querySelector('dialog')
let manual=false,autoFrame=true,frameScale=1,aimZoom=zoom,zoomPress=0,faceUntil=0
function changeZoom(step){
 if(autoFrame){aimZoom=zoom;autoFrame=false;frameScale=1}
 aimZoom=clamp(aimZoom*exp(step),1.04,14)
 hint()
}
for(const [id,sign] of [['closer',-1],['farther',1]]){
 const b=$(id)
 bind(b,e=>{if(e.type==='pointerdown'){zoomPress=sign;changeZoom(sign*.158)}},()=>zoomPress=0)
 b.onclick=e=>{if(!e.detail)changeZoom(sign*.18)}
}
let oldView=[0,.2],floating=false,roll=0,beat=0,showPose=0
function rest(){
 if(pos.y<-.1||sequence)return
 stopSprint()
 if(riding)dismount()
 if(manual||!prefs.turns){showPose=0}else if(!floating){oldView=[orbit,pitch];showPose=1}else showPose=-1
 floating=!floating;hint()
}
function hint(){guide=false;$('hint').style.opacity=0}
function bind(el,move,release){
 el.onpointerdown=e=>{hint();el.setPointerCapture(e.pointerId);move(e)}
 el.onpointermove=e=>{if(el.hasPointerCapture(e.pointerId))move(e)}
 el.onlostpointercapture=release
}
// A second thumb may never produce a click while the stick owns the first touch.
// Only take the action on contact. Keep non-pointer activation for keyboards and AT.
function bindAction(id,action){
 const button=$(id)
 button.onpointerdown=e=>{
  if(e.button!==0)return
  e.preventDefault()
  action()
 }
 button.onclick=e=>{if(!e.detail&&!e.pointerType)action()}
}
bind($('pad'),e=>{
 let b=$('pad').getBoundingClientRect(),x=e.clientX-b.x-b.width/2,y=e.clientY-b.y-b.height/2
 let r=b.width*.32,k=max(hypot(x,y),r)
 stick=[x/k,y/k];$('knob').style.transform='translate('+stick[0]*r+'px,'+stick[1]*r+'px)'
},()=>{stick=[0,0];$('knob').style.transform=''})
const releaseDepth=bindDepth({
 $,getKeys:()=>keys,pos,hint,rest,clearControls
})
let prefs=preferences(readText(slots.camera))
const drag=gestures(prefs,(dx,dy)=>{
 if(!manual&&(tram.aboard||pos.y<-.12)){
  // Start from the visible line of sight, including the automatic detour.
  const look=cam.getWorldDirection(V())
  orbit=atan2(-look.x,-look.z)
  pitch=Math.asin(clamp(-look.y,-1,1))
  tiltBias=detour=0
 }
 manual=true;showPose=0;faceUntil=0
 orbit+=dx;pitch=clamp(pitch+dy,-1.548,1.548)
},changeZoom)
bind(canvas,drag.move,drag.end)
canvas.onpointerup=drag.end
canvas.onpointercancel=()=>drag.reset()
canvas.onwheel=e=>{
 e.preventDefault()
 const pixels=e.deltaY*(e.deltaMode===1?16:e.deltaMode===2?innerHeight:1)
 changeZoom(clamp(pixels*.0016,-.42,.42)*prefs.pinch/100)
}
function syncCamera(save){
 for(const key in defaults){
  const el=$(key)
  if(typeof prefs[key]==='boolean')el.checked=prefs[key]
  else{el.value=prefs[key];$(key+'Value').textContent=prefs[key]+'%'}
 }
 if(save)writeSave(slots.camera,prefs)
}
for(const key in defaults){
 const el=$(key)
 el.oninput=()=>{
  prefs[key]=el.type==='checkbox'?el.checked:Number(el.value)
  if(!prefs.turns)showPose=0
  if(key==='groupZoom'&&prefs.groupZoom)autoFrame=true
  syncCamera(true)
 }
}
// Only the swimmer and camera move. Journal, gear and patrol state stay live.
$('returnStart').onclick=()=>{
 clearControls()
 if(tram.aboard)exitTour()
 dismount()
 cancelTumble();current.stop()
 pair=null
 if(cuddle){cuddle.o.body.copy(cuddle.water);cuddle=null}
 floating=diveMode=manual=false
 showPose=roll=speed=bank=tiltBias=detour=faceUntil=orbit=0
 pos.copy(startPoint);vel.set(0,0,0);yaw=startYaw
 pitch=.229;autoFrame=true;frameScale=1;aimZoom=zoom=2.56
 lens.reset()
 dialog.close()
 notice('Back at Ferry Cove',2.4)
}
$('cameraReset').onclick=()=>{Object.assign(prefs,defaults);autoFrame=true;showPose=0;syncCamera(true)}
syncCamera(false)
$('focus').onclick=()=>{lens.reset();drag.reset();manual=false;autoFrame=true;showPose=0;faceUntil=0;orbit=yaw;pitch=.27;aimZoom=2.93;hint()}
function fieldPage(id){
 $('fieldBook').dataset.page=id
 for(const page of ['leads','records'])$(page).setAttribute('aria-pressed',String(page===id))
}
for(const id of ['leads','records'])$(id).onclick=()=>fieldPage(id)
$('fieldBook').ontoggle=()=>{
 if($('fieldBook').open)loadPictures($('fieldPages'))
}
function openPanel(missions,route=false){
 if(dialog.open||sequence)return
 clearControls()
 debugPanel(false)
 setP('resetStatus','')
 dialog.setAttribute('aria-labelledby','mapTitle')
 dialog.dataset.view=missions?'missions':'map'
 setP('mapTitle',missions?'Missions':'Bay map')
 $('close').setAttribute('aria-label',missions?'Close missions':'Close map')
 $('fieldBook').open=missions
 fieldPage(missions&&fieldBook.complete()?'records':'leads')
 setP('radio',patrol.heat?'Face the pursuer':'Prank call the patrol · +5')
 dialog.showModal()
 if(!missions){
  $('cameraOptions').open=false
  atlas.open(route)
 }
 dialog.scrollTop=0
 hint()
}
function debugPanel(open){
 $('debugPanel').hidden=!open
 $('debug').setAttribute('aria-expanded',String(open))
}
$('debug').onclick=()=>{
 setP('resetStatus','')
 debugPanel($('debugPanel').hidden)
}
$('cancelReset').onclick=()=>debugPanel(false)
$('resetNotes').onclick=()=>{
 if(!dialog.open||dialog.dataset.view!=='missions'||$('debugPanel').hidden)return
 const error=fieldBook.reset()
 if(!error){
  offshore.reset()
  cove.reset()
  mealSites.clear()
  forest.reset()
  buoy.reset()
  resetBeds(forest.patches,stats)
  score()
  atlas.clearField()
  survey.draw(pos,time)
  targetFind=null
  showUntil=0
  $('notice').style.opacity=0
  fieldPage('leads')
 }
 debugPanel(false)
 setP('resetStatus',error||'Discoveries reset. Swim back to a site to start again.')
 $('debug').focus?.()
}
$('missions').onclick=()=>openPanel(true)
$('chart').onclick=()=>openPanel(false)
$('close').onclick=()=>dialog.close()
$('score').onclick=$('chart').onclick
$('destination').onclick=()=>openPanel(false,true)
const keyboard=keyboardControls({
 getKeys:()=>keys,isRevealing:()=>reveal||intro.active(),isPaused:()=>dialog.open||studio.open,endReveal,hint,
 actions:{j:()=>openPanel(true),c:summon,r:releaseFamily,p:plead,f:perform,h:cuddlePup,k:knockAnywhere,Shift:boost,' ':rest}
})
onkeydown=keyboard.down
onkeyup=keyboard.up
function clearControls(){
 knockPointer=null;releaseDepth()
 keys={};stick=[0,0];zoomPress=0;drag.reset()
 $('knob').style.transform=''
 for(let id of ['up','down'])$(id).classList.remove('held')
 stopSprint()
}
onblur=clearControls
function contact(p,r){
 let hit=coast.nearest(p,r)
 let boat=ferryContact(p,hit?.range??r)
 if(boat)hit=boat
 let launch=patrol.touch(p,hit?.range??r)
 if(launch)hit=launch
 // Loose objects disappear from the collision set as soon as they're collected.
 if(p.y<-.32)for(let item of picks){
  if(!item.model.visible)continue
  const q=item.model.position,size=item.radius,d2=p.distanceToSquared(q)
  if(d2<((hit?.range??r)+size)**2){
   const d=sqrt(d2)
   hit={kind:item.type?'urchin':'shell',range:d-size,point:q.clone().lerp(p,min(.99,size/(d||1))),item}
  }
 }
 return hit
}
function resolve(p,pad){
 const radius=hypot(p.x,p.z)
 if(radius>LIMIT){p.x*=LIMIT/radius;p.z*=LIMIT/radius}
 for(const isle of allIsles){
  const [a,b,r]=isle,x=p.x-a,z=p.z-b,k=hypot(x,z)
  if(k>r*1.46+pad)continue
  const edge=shore(isle,x,z)+pad
  if(k<edge){p.x=a+(k?x/k:1)*edge;p.z=b+(k?z/k:0)*edge}
 }
 p.y=clamp(p.y,min(0,floor(p.x,p.z)+.46),0)
}
const leadSkin=skin(otter,false,head),bendSpine=bindSpine(otter,head,tail,limbs)
// Home waters, adult/pup scale. The first pup starts as a companion.

// The skeleton stays live at every distance. Only allocate deforming fur
// buffers for animals the camera has actually seen up close.
const coats=new Map()
function dress(m,pup,local){
 const key=[m.userData.fur,pup,local].join('/')
 if(!coats.has(key)){
  companionCoat(m,pup,gl,local)
  coats.set(key,m.geometry)
 }
 const src=coats.get(key)
 if(m.userData.fur==='face'){m.geometry=src;return}
 const g=new T.BufferGeometry()
 g.setIndex(src.index)
 for(const [k,v] of Object.entries(src.attributes))g.setAttribute(k,k==='position'?v.clone():v)
 m.geometry=g
}
function silhouette(pup){
 const g=new Shape(),back=pup?0x34343b:0x514d50,cap=pup?0x807974:0xc9c8bf
 g.ball(0,-.031,.04,.18,.169,.531,back,0,0,0,9)
 g.ball(0,.06,-.279,.148,.14,.217,cap,.36,0,0,7)
 g.ball(0,.11,-.462,.169,.145,.182,cap,0,0,0,9)
 g.ball(0,.074,-.6,.114,.077,.096,pup?0xb7aa98:0xdfd4bf,0,0,0,7)
 g.ball(0,.095,-.69,.042,.031,.027,0x211e20,0,0,0,5)
 g.ball(0,-.056,.65,.059,.055,.25,back,0,0,0,6)
 for(let d of [-1,1]){
  g.ball(d*.152,-.066,-.225,.043,.056,.129,back,-.4,d*.2,0,5)
  g.ball(d*.052,.086,-.628,.061,.053,.058,pup?0xaa9989:0xeee1ca,0,0,0,5)
  g.ball(d*.092,.137,-.601,.024,.023,.021,0x1c191a,0,0,0,5)
  g.ball(d*.148,.171,-.421,.028,.03,.02,back,0,0,0,5)
  g.ball(d*.113,-.062,.476,.057,.036,.171,back,0,d*.22,0,6)
 }
 return g.mesh(new T.Group())
}
const models=[silhouette(false),silhouette(true)]
const family=[
 [-2.85,5.68,.49],[-1.49,4.78,.91],[-.85,4.28,.60],
 [-43,-22,.97],[-43.8,-21,.57],[50,-17,.9],[13,4,.58],
 [34,45,.96],[35.4,45,.55],[-32,45,.92],[5,-54,.61],[-12,13,.87],
 // Three independent harbour swimmers and one resident at each outer stop.
 [-7.2,-3.6,.95],[7,-4,.9],[23,-9,.9],
 [-3,-90,.94],[88,3,.88],[3,88,.92],[-90,-4,.88]
].map(makeFriend)
function makeFriend([x,z,size],i){
 const side=i%2?1:-1
 const root=otter.clone(),src=[],dst=[]
 otter.traverse(m=>src.push(m));root.traverse(m=>dst.push(m))
 const bone=part=>dst[src.indexOf(part)]
 const pup=size<.73
 root.scale.setScalar(size)
 if(pup){
  bone(head).scale.multiplyScalar(1.115)
  bone(tail).scale.setScalar(.73)
  root.scale.z*=.91
 }
 root.position.set(x,0,z)
 scene.add(root)
 const distant=models[+pup].clone()
 distant.scale.copy(root.scale);distant.visible=root.visible=false;scene.add(distant)
 function prepare(){
  for(const m of dst)if(m.userData.fur)dress(m,pup,i>=3)
  return bindSpine(root,bone(head),bone(tail),feet)
 }
 const feet=limbs.map(l=>({...l,limb:bone(l.limb)}))
 return {friendId:i?x+','+z:null,home:V(x,0,z),pup,following:i===0,reply:-10,prepare,distant,skin:skin(root,pup,bone(head)),root,side,body:root.position,head:bone(head),chin:bone(chin),tail:bone(tail),eyes:eyes.map(bone),feet,angle:side*.35+PI,phase:i*2,rest:0}
}
const residents=[[-3.12,148.4,.95],[-2.2,148.75,.52]]
let coveSpawned=false
function coveFamily(){
 if(coveSpawned)return
 coveSpawned=true
 for(const resident of residents)family.push(makeFriend(resident,family.length))
}
let travel=0,bank=0
const {dashDuration,dashCooldown}=speeds
const dashVelocity=V()
let dashAt=-Infinity,sprinting=false,neutralTime=0
// Only a deliberate Dive enters depth steering. Waves, impacts and the
// camera crossing the waterline must never switch the swimmer's mode.
let diveMode=false
function swimPitch(){
 return diveMode&&manual&&prefs.steerDepth&&!riding&&!floating?pitch:0
}
function movement(){
 const x=stick[0]+(keys.d||keys.arrowright?1:0)-(keys.a||keys.arrowleft?1:0)
 const z=stick[1]+(keys.s||keys.arrowdown?1:0)-(keys.w||keys.arrowup?1:0)
 const h=(keys.e||keys.up?1:0)-(keys.q||keys.down?1:0)
 if(h<0)diveMode=true
 else if(pos.y>=0||(pos.y>-.12&&vel.y>=0))diveMode=false
 const tilt=swimPitch()
 return V(...swimVector(x,z,h,orbit+(pos.y<-.3?0:detour),tilt,pos.y))
}
function stopSprint(){
 if(!sprinting)return
 sprinting=false
 if(time-dashAt<dashDuration)vel.set(0,0,0)
}
function boost(){
 if(dialog.open||sequence||gear.missing||time-dashAt<dashCooldown)return
 // Snapshot the live stick direction, even if this tap falls between two frames.
 const input=movement()
 if(input.y>0&&pos.y>=-.01)input.y=0
 if(!input.lengthSq())input.set(...swimVector(0,-1,0,orbit+(pos.y<-.3?0:detour),swimPitch(),pos.y))
 dashVelocity.copy(input).normalize().multiplyScalar(riding&&input.y>=0?speeds.boardDash:speeds.dash)
 if(air.storm>.65&&pos.y>-.15&&!tram.aboard&&input.x>.72&&abs(input.y)<.25){
  dashVelocity.multiplyScalar(1.24)
  notice('Riding the swell!  +24%',1.7)
 }
 dashVelocity.y*=speeds.dashVerticalScale
 dashAt=time;sprinting=true;neutralTime=0
 surf.impulse(pos,dashVelocity,time,riding)
 sound.dash()
 hint()
}
let lastMode=''
function dashIndicator(){
 const age=time-dashAt
 const mode=gear.missing?'Wait':sprinting?(age<dashDuration?'Dash!':riding?'Fast':'2×'):'Dash'
 if(lastMode!==mode){
  lastMode=mode
  $('fast').setAttribute('data-mode',mode==='Wait'?'locked':mode==='Dash!'?'burst':sprinting?'fast':'ready')
  $('rate').textContent=mode
 }
 if(age<dashCooldown+.05)$('fast').style.setProperty('--charge',clamp(age/dashCooldown)+'turn')
}
bindAction('fast',boost)
let callTime=-10,pinging=false,followers=0,helpers=-1,swimBonus=0,slowBonus=0
function support(){
 let n=0
 for(const o of family)if(o.following&&o.body.distanceToSquared(pos)<=64)n++
 if(n===helpers)return
 helpers=n
 const bonus=perks(followers,n)
 swimBonus=bonus.swim;slowBonus=bonus.slow
 $('crewStatus').textContent=followers?
  followers+(followers===1?' friend':' friends')+' · Swim +'+swimBonus+'% · Pursuit −'+slowBonus+'%':
  'Call nearby otters for a swim boost.'
}
function groupCount(){
 let n=0
 for(const o of family)if(o.following){o.rank??=n;n++}
 followers=n;helpers=-1;support()
 $('roam').hidden=!n&&!family.some(o=>o.invite)
 $('roam').textContent=n?'Roam · '+n:'Roam'
}
const crewSave=companionSave(family)
if(residents.some(([x,z])=>crewSave.includes(x+','+z)))coveFamily()
crewSave.restore((o,rank)=>{
 const {side,lead,y}=station(rank,0,0,0,0,o.pup)
 o.body.set(pos.x+side,y,pos.z-lead)
 resolve(o.body,.76)
})
groupCount()
let joined=0,welcomeGifts=0
function summon(){
 pair=null
 if(!family.some(o=>o.invite)){joined=0;welcomeGifts=0}
 callTime=time
 atlas.ping(time);pinging=true;$('call').setAttribute('data-ping','yes')
 let replies=0,near=0
 for(const o of family){
  const distance=o.body.distanceTo(pos)
  if(distance>callRadius)continue
  if(invite(o,distance,time,replies))replies++
  o.reply=time+near*.13
  if(near<4)sound.call(o.pup,.56+near*.15,clamp((o.body.x-pos.x)*.12,-.8,.8),.55)
  near++
 }
 sound.call(false)
 if(replies)groupCount()
 if(!sequence&&!tram.aboard&&!riding&&!patrol.heat&&(abyss.call(pos)||cove.call(pos)||pools.call(pos,time)||current.call(pos,time)||giantsWest.call(pos,time)))return
 if(!sequence&&!tram.aboard&&!riding&&!patrol.heat&&offshore.call(pos)){
  $('roam').hidden=false
  return
 }
 const coming=family.filter(o=>o.invite).length
 notice(coming?coming+(coming===1?' otter swimming over':' otters swimming over'):near?'Everyone nearby is already following.':'No otters within '+callRadius+' m.')
}
function arrivals(){
 let added=0,gifts=0,changed=false
 for(const o of family){
  if(!o.invite)continue
  if(reached(o,time,o.body.distanceTo(pos))){
   o.rank=followers+added++;o.following=true
   o.shakeAt=time;o.sprayStep=0
   if(welcome(gear,o.friendId))gifts++
  }else if(time-o.invite.start>18){
   o.home.copy(o.body);o.home.y=0
  }else continue
  o.invite=null;changed=true
 }
 if(changed)groupCount()
 if(!added)return
 crewSave.save()
 saveGear()
 if(gifts)sound.collect()
 joined+=added;welcomeGifts+=gifts
 const token=welcomeGifts?' · +'+welcomeGifts+(welcomeGifts===1?' shell':' shells'):''
 notice(joined+' joined · Swim +'+swimBonus+'%'+token)
 mischief(0,'friends')
 hint()
}
function releaseFamily(){
 offshore.release()
 pair=null
 for(const o of family)if(o.following||o.invite){
  o.invite=null
  o.following=false;o.home.copy(o.body);o.home.y=0
 }
 crewSave.save()
 groupCount();sound.call(true);notice('The group is free to roam.');hint()
}
bindAction('call',summon)
bindAction('roam',releaseFamily)
// A resting pair uses the usual approach and collision solver. Only turn
// the forepaws toward one another once the shoulders are within reach.
let pair=null,pawFriend=null
function nearestPawFriend(){
 let best=null,distance=2.6**2
 for(const o of family){
  const d=o.body.distanceToSquared(pos)
  if(o.body.y<-.36||o.invite||d>=distance)continue
  best=o;distance=d
 }
 return best
}
function clasp(o){
 const side=Math.sign((o.body.x-pos.x)*cos(yaw)-(o.body.z-pos.z)*sin(yaw))||o.side
 pair={o,side,start:time,touch:null}
}
function beside(o){
 const across=pair.side*.324*(1+o.root.scale.x),along=-.19*(1-o.root.scale.z)
 return V(pos.x+across*cos(yaw)+along*sin(yaw),0,pos.z-across*sin(yaw)+along*cos(yaw))
}
// The pup climbs from its own side of the pair. Keep the shoreline exit
// fixed when the adult starts swimming so the pup never gets dragged along.
let cuddle=null
function cuddlePup(){
 if(cuddle||action!=='paws'||!pair?.o.pup||pair.touch===null||!floating||sequence)return
 const {o,side}=pair
 cuddle={o,side,start:time,water:o.body.clone(),exit:null}
 $('cuddle').hidden=true
}
function cradle(o,pose){
 const c=cuddle
 if(!c.exit&&pair?.o!==o){
  c.exit={at:time,from:o.body.clone(),weight:ease((time-c.start)/1.15)}
 }
 const leaving=!!c.exit
 const u=ease(leaving?(time-c.exit.at)/.66:(time-c.start)/1.15)
 const weight=leaving?c.exit.weight*(1-u):u
 const size=o.root.scale.x
 const high=.15+.15*size
 const restPoint=V(-c.side*.018,-high,.148).applyQuaternion(otter.quaternion).add(otter.position)
 const p=o.body
 if(leaving){
  p.copy(c.exit.from).lerp(c.water,u)
  p.y+=.065*sin(PI*u)
 }else{
  p.copy(c.water).lerp(restPoint,u)
  p.y+=.125*sin(PI*u)
  // Bring the adult's forepaws to either side of the pup.
  for(const {limb,d,back} of limbs)if(!back){
   limb.rotation.x=mix(limb.rotation.x,1.16,u)
   limb.rotation.y=mix(limb.rotation.y,-d*.17,u)
  }
 }
 const rock=sin(time*2.2)
 o.root.rotation.set(.04+.075*weight+.025*rock,o.angle,PI+c.side*(.22*sin(PI*u)+.065*weight),'YXZ')
 o.head.rotation.set(-2.25+.12*weight+.04*rock,-c.side*.16*weight,.04*rock)
 o.tail.rotation.x=.22+.48*weight
 for(const eye of o.eyes)eye.scale.y=clamp(abs(time%4.7-2)*10,.06,1)
 for(const {limb,d,back} of o.feet){
  limb.rotation.set(back?.24+.12*rock:1.94+.04*rock,back?d*.23:-d*.53,0)
 }
 if(pose)o.spine(0,0)
 outer.exclude(p,time,1.15*size)
 o.skin.refresh()
 if(leaving&&u===1)cuddle=null
}
function joinPaws(){
 if(!pair||cuddle)return
 const {o,side,start}=pair
 if(time-start>4&&pair.touch===null){
  pair=null;notice('Try floating together in open water.',2.4);return
 }
 if(o.rest<.94||cos(o.angle-yaw)<.98)return
 // A belly-up roll swaps the local left and right sides.
 const a=limbs.find(p=>!p.back&&p.d===-side).limb
 const b=o.feet.find(p=>!p.back&&p.d===side).limb
 const left=a.getWorldPosition(V()),right=b.getWorldPosition(V())
 const length=left.distanceTo(right)/(1+o.root.scale.z)
 if(length>.226||length<.09){if(pair.touch!==null)pair=null;return}
 const blend=ease((time-start)/.55)
 function reach(limb,root,target){
  const dir=root.worldToLocal(target).sub(limb.position).normalize()
  const aim=new T.Quaternion().setFromUnitVectors(V(0,0,1),dir)
  limb.quaternion.slerp(aim,blend)
 }
 reach(a,otter,right)
 reach(b,o.root,left)
 if(blend===1&&pair.touch===null){
  pair.touch=time
  sound.call(o.pup,.42)
 }
}
function familyGoal(o,i,curl){
 if(pair?.o===o)return beside(o)
 const p=o.body,t=time*.258,j=o.rank??0
 let dest
 if(o.invite){
  dest=pos.clone()
  // Pick a gap between pilings and keep that side until we clear the post.
  if(abs(p.z-deck)<10&&p.x<10&&p.x>-33){
   const dx=dest.x-p.x,dz=dest.z-p.z,d2=dx*dx+dz*dz
   let first=1
   for(const [x,z] of posts){
    const u=((x-p.x)*dx+(z-p.z)*dz)/d2
    if(!(u>0&&u<first))continue
    const rx=p.x+u*dx-x,rz=p.z+u*dz-z
    if(rx*rx+rz*rz>.72**2)continue
    const side=o.invite.post===x&&o.invite.row===z?o.invite.side:
     (rx*dz-rz*dx>=0?1:-1)
    first=u
    Object.assign(o.invite,{post:x,row:z,side})
    const k=side*1.05/sqrt(d2)
    dest.x=x+dz*k;dest.z=z-dx*k
   }
  }
 }else if(!o.following){
  const a=t*(o.pup?.93:.8)+i*2.39
  const diving=clamp((sin(t*.86-i*1.35)-.31)*1.48)
  const width=o.pup?1.44:2.85
  dest=V(o.home.x+width*cos(a),-2.24*diving,o.home.z+width*sin(a*1.18))
  const mother=family[i-1]
  if(o.pup&&mother&&!mother.pup&&!mother.following&&!mother.invite&&o.home.distanceToSquared(mother.home)<7)
   dest=mother.body.clone().add(V(.77*cos(mother.angle)+.21*sin(t*3),-mother.body.y*.19,.5-.48*sin(mother.angle)))
 }else{
  const {side,lead,y}=station(j,time,speed,pos.y,curl,o.pup)
  dest=V(pos.x+side*cos(travel)-lead*sin(travel),y,pos.z-side*sin(travel)-lead*cos(travel))
  // Ease away before the hard contact solver has to push two animals apart.
  for(const other of family){
   if(other===o||!other.following)continue
   const dx=p.x-other.body.x,dz=p.z-other.body.z
   const r2=dx*dx+dz*dz+(p.y-other.body.y)**2
   if(r2>=1.21||r2<.00001)continue
   const f=(1-curl)*.46*(1.1/sqrt(r2)-1)
   dest.x+=f*dx;dest.z+=f*dz
  }
 }
 // When recalled from beyond a headland, steer via a tangent, not through land.
 for(const isle of allIsles){
  const [x,z,r]=isle
  let ax=p.x-x,az=p.z-z,bx=dest.x-p.x,bz=dest.z-p.z
  let w=clamp(-(ax*bx+az*bz)/(bx*bx+bz*bz+.001))
  if(w>.01&&w<.995&&hypot(ax+bx*w,az+bz*w)<shore(isle,ax+bx*w,az+bz*w)+.54){
   const a=atan2(az,ax)+.48*(ax*bz-az*bx>=0?1:-1)
   const edge=shore(isle,cos(a),sin(a))+2.1
   dest.x=x+cos(a)*edge;dest.z=z+sin(a)*edge
  }
 }
 // Dive below the ferry if it blocks the route. A companion can swim under the deck.
 if(abs(p.x+7.6)<8.9&&abs(p.z+13)<5&&abs(dest.z-p.z)>2.1&&(dest.z+13)*(p.z+13)<0)dest.y=min(dest.y,-2.85)
 return dest
}

// Assign the two flanks separately. Reuse the same stations until the
// next swing so nobody changes sides halfway through a stroke.
function inviteHelpers(q){
 const workers=family.filter(o=>o.following&&o.body.distanceToSquared(q.point)<7**2)
  .sort((a,b)=>a.body.distanceToSquared(q.point)-b.body.distanceToSquared(q.point)).slice(0,2)
 workers.sort((a,b)=>a.body.x-b.body.x)
 return workers.map((o,j)=>{
  const side=workers.length===1?Math.sign(o.body.x-q.point.x)||1:j*2-1
  const size=o.root.scale.x
  const dock=V(q.point.x+side*(.38+size*.28),0,q.point.z+(q.seam.face??1)*(.405*size+.058))
  const contactPoint=V(q.point.x+side*.38,.12*size,q.point.z)
  return {o,dock,contactPoint,heading:q.seam.face===-1?PI-side*.59:side*.59,beat:.92+j*.205,done:false}
 })
}
function workPose(o,job,t,pose){
 const distance=job?o.body.distanceTo(job.dock):Infinity
 const weight=job?ease((.48-distance)/.31)*ease((t-.12)/.39)*ease((tapEnd-(sequence?.recovery??0))/.17):0
 if(weight>0){
  const strike=pulse(t,job.beat,.084)
  o.root.rotation.x+=weight*(.95-.17*strike)
  o.head.rotation.x-=weight*(.74-.16*strike)
  o.head.rotation.y*=1-weight
  if(pose){
   o.tools??=makeGrip({Shape,otter:o.root,limbs:o.feet,tint})
   const stone=o.tools.stone
   stone.position.set(0,-.14-.144*strike,-.348-.052*strike)
   stone.rotation.set(.47+.41*strike,0,0)
   o.tools.hold(weight)
   o.working=true
  }
 }else if(o.working){
  o.tools.hold(0)
  o.working=false
 }
}
function companions(dt,curl,pose){
 const placed=[leadSkin]
 travel+=atan2(sin(yaw-travel),cos(yaw-travel))*(1-exp(-dt*2.4))*clamp(speed*2)
 family.forEach((o,i)=>{
  const p=o.body,side=o.side,sway=time*.46+i*2.2
  const follows=o.following
  const far=p.distanceToSquared(pos)
  const prior=p.clone()
  const active=far<58**2
  // Keep the same coat around the distance boundary. Cover a switch to
  // close detail during an approach with spray from the leading stroke.
  const detailed=o.root.visible,margin=detailed?1.15:0
  o.root.visible=active&&(far<(2.4+margin)**2||p.distanceToSquared(cam.position)<((gl?8:5.1)+margin)**2)
  if(!detailed&&o.root.visible&&o.invite&&!reduceMotion?.matches)surf.shake(p,o.angle,time,o.root.scale.x)
  o.distant.visible=active&&!o.root.visible
  const clearance=1.15*o.root.scale.x
  if(!active&&!follows&&!o.invite&&cuddle?.o!==o){
   if(outer.exclude(p,time,clearance))o.skin.refresh()
   return
  }
  if(o.root.visible&&!o.spine)o.spine=o.prepare()
  if(cuddle?.o===o){
   cradle(o,pose)
   if(o.distant.visible){o.distant.position.copy(p);o.distant.quaternion.copy(o.root.quaternion)}
   placed.push(o.skin)
   return
  }
  const job=follows&&sequence?.seam?.count<knockGoal&&sequence.team.find(a=>a.o===o)
  let dest=job?job.dock.clone():familyGoal(o,i,curl)
  // Nearby swimmers tread water while watching the stone. Avoid rushing
  // into the space the shoulders occupied before the player reared up.
  const watching=!job&&sequence?.type==='tap'&&p.distanceToSquared(pos)<4
  if(!job&&pair?.o!==o)dest.y=min(dest.y,-ice.dip(p))
  const isAtSurface=dest.y>-.1
  resolve(dest,.76)
  outer.exclude(dest,time,clearance)
  let delta=dest.sub(p),len=delta.length()
  let stance=clamp(1-len*2.3)*clamp(1-speed*1.9)*(follows?1:0)
  let heading=atan2(-delta.x,-delta.z)
  let relax=atan2(p.x-pos.x,p.z-pos.z)+.39*sin(sway)
  heading+=atan2(sin(relax-heading),cos(relax-heading))*stance
  if(follows&&len<1.25){
   const turn=travel+.117*sin(sway)-heading
   heading+=atan2(sin(turn),cos(turn))*curl
  }
  if(job&&len<.68)heading=job.heading
  if(pair?.o===o)heading=yaw
  if(!watching)o.angle+=atan2(sin(heading-o.angle),cos(heading-o.angle))*(1-exp(-dt*(job?8:3)))
  let advance=min(len*(1-exp(-dt*(3.7+.29*(i%4)))),dt*(follows?min(11,7.2+max(0,len-2)*.63):2.25))
  if(o.invite){
   advance=min(len,dt*approachSpeed(o,time,sqrt(far),heading-o.angle,vel.length()))
  }else if(follows&&!job&&far<16){
   // Ease into the assigned lane after arrival, even on the far side.
   advance=min(advance,dt*(3.25+vel.length()))
  }
  if(watching)advance=0
  if(len>.0001)p.addScaledVector(delta,advance/len)
  resolve(p,.76)
  o.rest=mix(o.rest,(follows||pair?.o===o)&&len<2?curl:0,1-exp(-dt*2.7))
  let roll=o.rest,rate=clamp(advance/max(dt,.0001)/4)
  if(isAtSurface&&p.y>-.16)p.y+=clamp(wave(p.x,p.z)*.85+.013*roll-p.y,-dt*2.1,dt*2.1)
  o.phase+=dt*(2.15+(i%3)*.51+rate*6.1)
  let kick=sin(o.phase)
  o.root.rotation.set(.046+.045*kick+clamp(delta.y,-.3,.3),o.angle,.07*kick+PI*roll,'YXZ')
  o.head.position.set(0,.096-.195*roll,-.425-.009*roll)
  o.head.rotation.x=.045+sin(sway*4)*.08-2.29*roll
  o.head.rotation.x+=.18*exp(-(((time-o.reply-.6)/.18)**2))
  o.head.rotation.y=.2*sin(o.phase*.49)
  o.chin.rotation.x=-.21*exp(-(((time-o.reply-.6)/.143)**2))
  for(let e of o.eyes)e.scale.y=clamp(abs((time+i*2)%5.4-1.82)*9,.08,1)
  for(let {limb,d,back} of o.feet){
   limb.rotation.x=back?.18+.32*kick*d+roll*.51:mix(.57+.38*cos(o.phase),2+.18*kick,roll)
   limb.rotation.y=back?d*(.25+.21*kick):d*mix(.48+.29*kick,-.55,roll)
  }
  o.tail.rotation.y=(.095+.13*rate)*sin(o.phase-.74)
  o.tail.rotation.x=.1+.17*rate*cos(o.phase-.86)
  const start=o.patAt??-10,reaction=time-start
  if(reaction>=0&&reaction<1.15){
   const wiggle=sin(reaction*18)*exp(-reaction*3.6)
   o.head.rotation.z=wiggle*.67
   o.head.rotation.x+=wiggle*.4
   o.chin.rotation.x-=.29*sin(reaction*PI*2)**2
   for(let e of o.eyes)e.scale.y*=clamp(reaction*6,.05,1)
   for(let {limb,d,back} of o.feet)if(!back)limb.rotation.y+=wiggle*d*1.1
  }else o.head.rotation.z=0
  const age=time-(o.shakeAt??-10)
  if(age>=0&&age<.72&&!job){
   const amp=sin(PI*age/.72)**2*(reduceMotion?.matches?.16:1)
   const phase=age*34
   o.head.rotation.z+=.38*amp*sin(phase)
   o.head.rotation.y+=.25*amp*cos(phase)
   o.root.rotation.z+=.33*amp*sin(phase-1.25)
   o.tail.rotation.y+=.31*amp*sin(phase-2.5)
   for(const e of o.eyes)e.scale.y*=1-.93*amp
   if(o.sprayStep<3&&age>.1+.17*o.sprayStep){
    if(!reduceMotion?.matches)surf.shake(p,o.angle,time,o.root.scale.x)
    o.sprayStep++
   }
  }
  workPose(o,job,sequence?.t,pose)
  if(pose&&o.root.visible)o.spine(.019*rate*kick,.021*rate*cos(o.phase-.15))
  o.skin.clear(placed,contact,.057)
  // Include collision and separation pushes in the movement budget.
  const limit=dt*(follows||o.invite?13:4)
  if(p.distanceToSquared(prior)>limit*limit){
   p.sub(prior).setLength(limit).add(prior)
   o.skin.refresh()
  }
  if(outer.exclude(p,time,clearance))o.skin.refresh()
  if(o.distant.visible){
   o.distant.position.copy(p)
   o.distant.quaternion.copy(o.root.quaternion)
  }
  // A companion crossing the lens must not shove the camera forward.
  if(pos.y<-.65&&p.distanceToSquared(cam.position)<1.25&&
     o.skin.beads.some(b=>b.p.distanceToSquared(cam.position)<(b.r+.14)**2))
    o.root.visible=o.distant.visible=false
  placed.push(o.skin)
 })
 if(family.some(o=>o.invite))arrivals()
 if(offshore.playing)$('roam').hidden=false
 if(pose)atlas.update(time,orbit+detour,patrol.heat>0)
}

// Foraging and the ferry use a single context action. Position and inventory determine it.
const originalParts=otter.children.length
const pocket=urchin(.043).mesh(otter)
const {stone:pebble,hold}=makeGrip({Shape,otter,limbs,tint})
// Companions already share the original materials. Exempt just the hero.
const heroBody=material(false,false,false,true),heroFur=material(false,true,false,true)
otter.traverse(m=>{
 if(m.isMesh)m.material=m.material===coat?heroFur:heroBody
})
pocket.visible=pebble.visible=false
const shellChips=[]
for(let j=0;j<12;j++){
 let piece=new Shape()
 piece.tri([0,.016,-.008],[.013,-.011,.005],[-.019,-.007,.004],j%2?0xc78ade:0xffba6d)
 let chip=piece.mesh(otter);chip.visible=false;shellChips.push(chip)
}
const pots=lostGear(floor)
const returning=covePages(floor)
const catalogue=[...landmarks,...finds,...observations,...stationNotes,...villageNotes,winterNote,...offshoreNotes,yardNote,...deepNotes,...pots.map(p=>p.page),...returning]
const fieldBook=openJournal({entries:catalogue,render:journalView($)})
function shoreKit(){
 const root=group(scene)
 return {...geometryKit(root,solid),scene:root,T,coast,nature,floor,wave,coat,material,landscape,gl}
}
const offshore=outerWaters({book:fieldBook,notice,sound,makeKit(){
 coast.revision++
 return shoreKit()
}})
const cove=homecoming({makeKit:shoreKit,book:fieldBook,notice,sound,pages:returning,residents:coveFamily})
const abyss=createAbyss({makeKit:shoreKit,book:fieldBook,notice,sound})
const living=coastlines({makeKit:shoreKit,sound,notice})
const drain=echoes({makeKit:shoreKit,notice,sound})
const giantsWest=giants({makeKit:shoreKit,notice,sound,reduced:()=>!!reduceMotion?.matches})
const waterfrontCity=pacificCity({makeKit:shoreKit,notice,sound,give(){
 if(gear.gifts>=rewards.maxGifts)return false
 gear.gifts++;saveGear();return true
}})
const docks=harbourDamage({pots,extra:cityFittings,makeKit:shoreKit,button:$('rebuildDocks'),onHit:dockHit,onFinish:dockBreak})
let lastIceSound=-1
const ice=frontier({Shape,reduced:()=>!!reduceMotion?.matches,onWake(point,direction){
 if(point.distanceToSquared(pos)>14*14)return
 if(!reduceMotion?.matches)surf.impulse(point,direction,time,false)
 if(time-lastIceSound>.24){sound.tap('ice',.52);lastIceSound=time}
},onBreak(point,direction){
 if(!reduceMotion?.matches)surf.impulse(point,direction,time,false)
 sound.tap('ice',1)
 fieldBook.unlock('winter')
}})
const buoy=listeningBuoy({Shape,beam,book:fieldBook,family,wave})
for(const id of ['oldTake','newTake'])$(id).onclick=()=>{
 const recent=id==='newTake'
 const audible=sound.fieldTake(recent)
 for(const key of ['oldTake','newTake'])$(key).setAttribute('aria-pressed',String(key===id))
 $('tapeCaption').textContent=(audible?'':'Sound off · ')+(recent?
  'The same ferry hum. A low call, then two higher replies.':'A ferry propeller, a single test ping, then only water.')
}
dialog.addEventListener('close',sound.stopTake)
function readEntry(id,fresh=false){
 const entry=fresh?fieldBook.collect(id):fieldBook.takePage(id)
 if(!entry)return
 sound.stopTake()
 clearControls()
 showUntil=0
 $('notice').style.opacity=0
 showPage($,dialog,entry,catalogue.indexOf(entry)+1,fieldBook.counts(),fresh)
}
// A new entry remains in view until the reader explicitly closes the book.
dialog.addEventListener('cancel',e=>{
 if(dialog.dataset.view==='entry')e.preventDefault()
})
// Missions owns the whole queue. The swim HUD only offers a local page.
const mealSites=new Map()
function pageInReach(entry){
 const {id,x,z,r,minY=-Infinity,maxY=Infinity}=entry
 if(id===yardNote.id)return docks.nearBoat(pos)
 if(returning.includes(entry))return cove.inReach(entry,pos)
 if(deepNotes.includes(entry)||pots.some(q=>q.page===entry))return abyss.inReach(entry,pos)
 if(entry.place)return offshore.inReach(entry,pos)
 if(id==='winter')return inWinterBay(pos)
 if(r)return pos.y>=minY&&pos.y<=maxY&&(pos.x-x)**2+(pos.z-z)**2<=r*r
 const object=survey.objects.find(o=>o.id===id)
 if(object)return pos.distanceToSquared(object.point)<(object.range??2.25)**2
 if(id==='listening'||id==='rollcall')return buoy.nearby(pos)
 if(id==='hana'){
  const hana=port.villagers.find(a=>a.style==='elder')
  return !!hana&&pos.y>=-.14&&hypot(pos.x-hana.x,pos.z-hana.z)<4.9
 }
 if(id==='gift')return pos.y<-.45&&picks.some(q=>!q.type&&pos.distanceToSquared(q.model.position)<1.18**2)
 const bed=forest.near(pos)
 if(id==='raft'||id==='return')return forest.mature(bed,time)&&(id==='raft'?pos.y>=-.1:pos.y< -1)
 // An urchin may have been carried away from its bed before dinner.
 const meal=mealSites.get(id)
 return pos.y>=-.65&&(bed?.id===id||meal&&pos.distanceToSquared(meal)<3.5**2)
}
function presentEntry(){
 const button=$('collectNote')
 const blocked=dialog.open||studio.open||sequence||reveal||patrol.heat||tram.aboard||riding
 const entry=blocked?null:fieldBook.nextPage(pageInReach)
 button.hidden=!entry
 if(!entry){delete button.dataset.entry;return}
 button.dataset.entry=entry.id
 setP('collectNote','Collect · '+entry.title)
}
$('collectNote').onclick=()=>{
 const id=$('collectNote').dataset.entry
 presentEntry()
 if(id&&id===$('collectNote').dataset.entry)readEntry(id,true)
}
const survey=surveyObjects({Shape,floor,book:fieldBook,sound,glow})
const forest=nursery({Shape,floor,book:fieldBook,picks,otter,extra:[villageNotes[1]],material:heroBody,wave})
for(const patch of forest.patches)if(patch.item)glow(patch.item.model,.46)
let targetFind=null
const stats=loadStats()
restoreForage(picks,stats,readSave(slots.forage))
if(stats.shells&&fieldBook.firstRun)fieldBook.unlock('gift')
const gear=restore(readSave(slots.gear),stats.shells)
function saveGear(){
 writeSave(slots.gear,gear)
 setP('pouch',gear.missing?'No stone  ·  Search '+(gear.trial+1)+'/3':'Stone equipped')
 setP('reserve',gear.gifts+'/'+rewards.maxGifts+' shell gifts')
 setP('giftCount',gear.gifts+'/'+rewards.maxGifts)
 $('giftStock').setAttribute('data-full',String(gear.gifts===rewards.maxGifts))
 $('fast').disabled=$('knock').disabled=gear.missing
}
let hornPaid=false,nextHorn=0,lastWash=0,action='',nearby=null,showUntil=0,sequence=null,guide=true
const setP=(id,str)=>{if(id!=='location'&&id!=='mapTitle')str=translate(str);if($(id).textContent!==str)$(id).textContent=str}
function score(n=0){
 stats.points+=n
 setP('tally',stats.points+' collection pts   ·   '+stats.shells+' shells   ·   '+stats.cracked+' cracked   ·   '+stats.hulls+' ferry taps')
 writeSave(slots.forage,stats)
}
score()
function notice(str,seconds=2){
 showUntil=time+seconds
 setP('notice',str);$('notice').style.opacity=1
}
function take(item,duration){
 recordPickup(stats,item,duration)
 item.until=time+duration
 item.model.visible=false

}
// A knock samples the surroundings at arm height. Prioritize things in front
// and small fittings over a larger backing surface. Open water is playable too.
const voices={
 patrol:['Patrol','WEE-OO!','The captain saw that.'],
 bell:['Bell buoy','DONG!','Wake-up call!'],
 wreck:['Wreck','CLONG!','The wreck still has a bell.'],
 water:['Water','SPLOSH!','The sea knocks back.'],
 bubble:['Bubbles','BLOOP!','One very startled bubble.'],
 otter:['Otter','BOOP!','You have been squeaked at.'],
 office:['Harbour walls','THUNK!','That was fresh paint!'],
 wood:['Pier','TOK TOK!','Nobody’s home.'],
 tire:['Tyre','BOING!','Return to sender.'],
 ladder:['Ladder','DING!','Going up?'],
 hull:['Ferry','HONK!','The ferry answers!'],
 sand:['Sand','POOF!','You found more sand.'],
 rock:['Rock','CLACK!','Still a rock.'],
 reef:['Reef','TIK TIK!','The starfish gives it five stars.'],
 kelp:['Kelp','FWIP!','The kelp waves back.'],
 urchin:['Urchin','KRIK!','A very spiky coconut.'],
 shell:['Shell','TING!','Sounds like the ocean.'],
 fish:['Fish','BLIP!','The fish have left the chat.']
}
const jobs=[
 ['board','Ride a powerboard'],
 ['stealth','Distract a surfer and sneak aboard'],
 ['meet','Interact with someone on shore'],
 ['paint','Scratch the ferry and crack a wall'],
 ['canal','Slip under Canal Bridge during a chase'],
 ['bells','Ring the five outer buoys'],
 ['cute','Get forgiven by the patrol'],
 ['escape','Lose the patrol'],
 ['gift','Offer a shell to a diver'],
 ['friends','Call a local otter to join you']
]
const progress=loadMischief(stats)
const ranks=[[0,'Puddle pup'],[100,'Pier prankster'],[250,'Board bandit'],[500,'Cove outlaw'],[patrolRules.secondAt,'Most wanted'],[2000,'Bay legend'],[patrolRules.captainAt,'Public otter no. 1']]
function ranking(){
 const {naughty:n}=stats
 const at=ranks.findLastIndex(([target])=>n>=target)
 const [start,title]=ranks[at],next=ranks[at+1]
 const howMany=x=>x.toLocaleString('en-US')
 setP('rankName',title)
 setP('rankNext',next?howMany(n)+' / '+howMany(next[0]):'Top rank')
 $('rankFill').style.width=(next?100*(n-start)/(next[0]-start):100)+'%'
 setP('rankNote',n>=patrolRules.captainAt?'Three launches on duty.':n>=patrolRules.secondAt?'Third patrol at '+howMany(patrolRules.captainAt)+'.':(next[0]===patrolRules.secondAt?'':'Next · '+next[1]+'   ·   ')+'Second patrol at '+howMany(patrolRules.secondAt))
 $('score').setAttribute('data-rank',String(at))
}
function mischief(n=0,event){
 stats.naughty+=n
 if(event)progress.add(event)
 if(progress.has('hull')&&progress.has('office'))progress.add('paint')
 const found=bells.filter((_,i)=>progress.has('bell'+i)).length
 if(found===bells.length)progress.add('bells')
 ranking()
 setP('pts',stats.naughty.toLocaleString('en-US'))
 setP('totalN',stats.naughty.toLocaleString('en-US')+' Naughtiness')
 $('jobs').innerHTML=jobs.map(([id,label])=>'<li class="'+(progress.has(id)?'done':'')+'">'+label+(id==='bells'?' · '+found+'/5':'')+'</li>').join('')
 writeSave(slots.mischief,{n:stats.naughty,done:[...progress]})
}
mischief()
const atlas=makeChart({$,pos,picks,family,notice,callRadius,moorings})
$('fieldPages').onclick=e=>{
 const collect=e.target.closest('[data-collect]')?.dataset.collect
 if(collect){readEntry(collect,true);return}
 const read=e.target.closest('[data-read]')?.dataset.read
 if(read){readEntry(read);return}
 const id=e.target.closest('[data-field]')?.dataset.field
 if(!id)return
 if(stationNotes.some(e=>e.id===id)){
  atlas.pinField('Listening buoy',buoy.point)
  $('fieldBook').open=false
  dialog.close()
  return
 }
 const target=survey.objects.find(o=>o.id===id)
 const patch=forest.patches.find(o=>o.id===id)
 const canopy=id==='raft'&&forest.patches.filter(b=>b.start!==null)
  .sort((a,b)=>Number(forest.mature(b,time))-Number(forest.mature(a,time))||
   hypot(pos.x-a.x,pos.z-a.z)-hypot(pos.x-b.x,pos.z-b.z))[0]
 const site=id==='hana'?villageNotes[0]:catalogue.find(o=>o.id===id&&(o.r||o.place||o.id==='winter'))
 const shell=id==='gift'&&picks.filter(q=>!q.type&&q.model.visible)
  .sort((a,b)=>pos.distanceToSquared(a.model.position)-pos.distanceToSquared(b.model.position))[0]
 const follow=id===yardNote.id?docks.boatGoal:undefined
 const goal=follow?follow():site
 const point=canopy?V(canopy.x,0,canopy.z):target?.point??patch?.item?.model.position??shell?.model?.position??(goal&&V(goal.x,goal.maxY??0,goal.z))
 if(!point)return
 atlas.pinField(target?.title??site?.title??(canopy?'Float in kelp':shell?'Scallop shell':'Kelp bed'),point,follow)
 $('fieldBook').open=false
 dialog.close()
}
const mapMarker=atlas.marker
const patrol=harbor({Shape,group,scene,coast,ferryContact,floor,wave,sound,$,notify:notice,award:mischief,marker:mapMarker,onCaught:confiscate,points:()=>stats.naughty,pursuitRate:p=>(1-slowBonus*.01)*(hajNearby(p,companionRules.hajSlowRadius)?companionRules.hajPursuitScale:1)})
const tram=seaTram({Shape,group,scene,coast,floor,marker:mapMarker,V,courses})
const towerMaterial=material()
towerMaterial.defines.TOWER=1
tram.body.material=tram.stages[0].material=towerMaterial
const lens=createCameraRig({
 cam,tram,coast,floor,contact,ferryContact,byDeck,family,otter,uniforms,pos,reduceMotion
})
function exitTour(){
 tram.aboard=false
 vel.set(0,0,0)
 pos.y+=.24
}
const cutters=[patrol,patrol.escort,patrol.reserve]
const stoneMark=mapMarker('stone'),replacement=group(scene)
{
 const g=new Shape()
 g.ball(0,.11,0,.235,.143,.181,0x455562,.1,.24,-.08,18)
 g.ball(-.049,.189,.009,.14,.067,.124,0x829998,.09,.21,.18,12)
 for(let j=0;j<28;j++){
  const a=j*tau/28
  g.ball(.41*cos(a),.061,.41*sin(a),.038,.024,.038,0x80faff,0,0,0,5)
 }
 g.mesh(replacement)
}
const glint=new Shape()
glint.tri([-.105,.08,0],[.105,.08,0],[0,-.035,0],0xffdc73)
glint.tri([0,.16,0],[.105,.08,0],[-.105,.08,0],0xfff5bf)
const spark=glint.mesh(replacement),gift=peach.mesh(scene)
gift.visible=false;replacement.visible=false
function newStone(){
 const bed=findBed(pos,gear.trial,floor,(x,y,z)=>{
  for(let h=y+1.04;h<1.1;h+=.66){
   const q=V(x,h,z)
   if(coast.nearest(q,.78)||ferryContact(q,.78))return false
  }
  return true
 })
 replacement.position.copy(bed);replacement.visible=true
 stoneMark(bed.x,bed.z,true);atlas.follow('stone')
 saveGear()
}
function confiscate(){
 stopSprint();dismount()
 knockPointer=null;sequence=null;hold(0)
 gear.missing=true;gear.trial=0
 newStone()
 notice('Caught! Dash and Knock locked. Dive to the turquoise stone.',4)
}
function inReach(){
 return gear.missing&&pos.y<-.48&&replacement.position.distanceTo(pos)<1.65
}
function tryStone(){
 if(!inReach())return
 if(inspect(gear)){
  replacement.visible=false;stoneMark(0,0,false);saveGear()
  sound.collect();notice('Perfect fit! Dash and Knock restored.',2.65)
 }else{
  newStone();sound.bubble()
  notice((gear.trial===1?'Too crumbly!':'Too slippery!')+' Try the next stone · '+chance(),2.6)
 }
}
const chance=()=>gear.trial===2?'100%':(100*odds(gear.trial)).toFixed(1)+'%'
if(gear.missing)newStone()
else saveGear()
let canalEntry=0
function crossCanal(){
 if(progress.has('canal')||relics.seams.some(s=>s.id==='arch'&&s.count===knockGoal))return
 const z=pos.z+13.31
 if(!patrol.heat||abs(pos.x-23)>=3||abs(z)>3.6){canalEntry=0;return}
 if(abs(z)<1.05)return
 if(canalEntry&&canalEntry*z<0){
  mischief(20,'canal');sound.collect()
  notice('Slipped under the bridge!  +20',2.5)
 }
 canalEntry=Math.sign(z)
}
function lookAtPatrol(){
 if(dialog.open)return
 faceUntil=time+.84;showPose=0;hint()
}
bindAction('watch',lookAtPatrol)
bindAction('signal',lookAtPatrol)
$('radio').onclick=()=>{
 dialog.close()
 if(!patrol.heat){
  mischief(5,'radio');patrol.alert(1,pos,time,orbit)
  notice('Prank call! Patrol responding.  +5',1.85)
 }
 lookAtPatrol()
}
let lastSignal=0
function pursuitHUD(){
 const dive=patrol.diver.visible,unit=patrol.focus
 uniforms.lit.value=+dive
 if(dive){
  uniforms.lamp.value.copy(patrol.swimmer.lens)
  uniforms.lampDir.value.copy(patrol.swimmer.aim)
 }else abyss.light(uniforms,tram,pos)
 // Use the rendered camera, including any detour around an obstacle.
 const bearing=orbit+detour-atan2(pos.x-unit.position.x,pos.z-unit.position.z)
 $('bearing').style.transform='rotate('+bearing+'rad)'
 const el=$('signal')
 if(!patrol.heat){el.hidden=true;return}
 const world=unit.position.clone();world.y+=dive?.18:1.08
 const local=world.clone().applyMatrix4(cam.matrixWorldInverse)
 const projected=world.project(cam)
 const {x,y,turn,onScreen}=signalPoint(local,projected,cam.aspect,bearing)
 el.style.transform='translate(-50%,-50%) rotate('+turn+'rad)'
 el.hidden=false
 el.style.left=(50+x*50)+'%'
 el.style.top=(50-y*50)+'%'
 el.setAttribute('data-at',onScreen?'target':'edge')
 el.setAttribute('data-dive',String(dive))
 if(patrol.dispatches!==lastSignal){
  lastSignal=patrol.dispatches
  if(prefs.turns&&!onScreen&&sequence?.type==='tap'&&!manual)lookAtPatrol()
 }
}
const boards=moorings.map((spot,id)=>surfboard({Shape,group,scene,marker:mapMarker,spot,id}))
let board=boards[0],visitor=null,diverFriend=null
function attended(craft){
 const owner=port.owners[craft.id]
 return owner&&!owner.theft&&owner.body.position.distanceTo(craft.root.position)<4.2?owner:null
}
function meet(a){
 if(!a||a.busy>time)return
 let message=port.react(a,time)
 if(a.style==='mender'){
  notice(rack?.visible?'Ren · “See the young fish hiding in those blades?”':'Ren · “When the kelp went, the little fish lost their hiding place.”',5)
  return
 }
 if(a.style==='elder'){
  if(fieldBook.unlock('hana')||fieldBook.queued('hana'))notice('Hana has a story for your journal.',3)
  else if(rack?.visible)notice('Hana · “I wrote one in my book today. That was you.”',5)
  else if(fieldBook.has('nagi'))notice('Hana · “Look east. The shoots are coming up!”',5)
  else{
   atlas.pinField('Hana’s reef',forest.patches.find(b=>b.id==='nagi').item.model.position)
   notice('Hana · “Dive by the glowing urchin east of my pier.”',5)
  }
  return
 }
 if(a.style==='operator'&&!city.whirl(time))message='The wheel is out of service!'
 if(a.style==='seller'&&a.z< -46&&gear.gifts<rewards.maxGifts){
  gear.gifts++;saveGear();message='A shell for the cutest customer!'
 }
 const key='meet'+a.j,first=!progress.has(key)
 const prank=a.style==='angler'||a.style==='surfer'
 const gain=first?(prank?15:10):0
 if(a.style==='angler'){
  surf.impulse(pos,a.body.position.clone().sub(pos),time,false);sound.dash()
 }else sound.call(false)
 if(prank){
  if(first)mischief(gain,key)
  if(a.style==='angler')patrol.alert(1,pos)
 }else if(first){score(gain);sound.collect()}
 mischief(0,'meet')
 const tip=a.style==='surfer'?' Grab the board! 8 s':gain?'  +'+gain+(prank?'':' collection'):''
 notice('“'+message+'”'+tip,2.7)
}
function selectBoard(){
 if(riding)return true
 if(time<=boardReady||pos.y<-.14)return false
 let closest=1.59,near=null
 for(const craft of boards){
  const d=pos.distanceTo(craft.root.position)
  if(d<closest){closest=d;near=craft}
 }
 if(near)board=near
 return !!near
}
let riding=false,boardReady=0,rideHeading=0
function dismount(){
 if(!riding)return
 riding=false;boardReady=time+1.4
 // Step off on the side with the most space, keeping the board in the bay.
 for(let sign of [1,-1]){
  const next=pos.clone().add(V(.79*sign*cos(yaw),0,-.79*sign*sin(yaw)))
  if(!contact(next,.56)){pos.copy(next);break}
 }
 vel.multiplyScalar(.24)
}
function boardRide(){
 stopSprint()
 if(riding){dismount();return}
 riding=true;floating=false;roll=0;showPose=0;rideHeading=yaw;vel.set(0,0,0)
 pos.copy(board.root.position);pos.y=0
 const owner=attended(board),sneaky=owner?.distracted>time
 const first=!progress.has('ride'+board.id)
 const prize=first?(sneaky?45:owner?30:15):3
 progress.add('ride'+board.id)
 if(sneaky)progress.add('stealth')
 mischief(prize,'board')
 if(!sneaky){
  if(owner)port.react(owner,time,true)
  patrol.alert(owner?2:1,pos)
 }else sound.collect()
 notice((sneaky?'Clean getaway!':owner?'“Hey! Come back with my board!”':'Borrowed the powerboard!')+'  +'+prize,2.15)
}
function boardPose(){
 for(const other of boards)if(other!==board){
  const q=other.root.position
  q.y=wave(q.x,q.z)+.041
  other.root.rotation.set(.025*sin(time*3+other.id),other.heading,.041*sin(time*2),'YXZ')
  other.icon(q.x,q.z,true)
 }
 const b=board.root
 rideHeading=board.heading
 if(riding){
  b.position.copy(pos)
  board.heading=rideHeading=yaw
  pos.y=0;vel.y=0
  for(const {limb,d,back} of limbs){
   limb.rotation.x=back?-.031:.03
   limb.rotation.y=d*(back?.12:.27)
  }
 }
 b.position.y=wave(b.position.x,b.position.z)+.041
 b.rotation.set(.025*sin(time*3),rideHeading,.041*sin(time*2),'YXZ')
 if(riding)seatRider(b)
 board.icon(b.position.x,b.position.z,!riding)
}
// The otter rests on the deck in board space. Solve the combined hull
// horizontally, then apply the same wave, pitch and roll to both meshes.
function seatRider(b){
 otter.quaternion.copy(b.quaternion)
 otter.position.set(0,.286,0).applyQuaternion(b.quaternion).add(b.position)
}
function clearBoard(){
 const b=board.root,p=V()
 for(let pass=0;pass<5;pass++){
  let moved=false
  for(const offset of [-.79,-.39,0,.39,.79]){
   const r=abs(offset)>.7?.252:.36
   p.set(pos.x+offset*sin(yaw),.055,pos.z+offset*cos(yaw))
   const hit=contact(p,r)
   if(!hit)continue
   let x=p.x-hit.point.x,z=p.z-hit.point.z
   if(hit.kind==='hull'&&hit.range<0){x=-x;z=-z}
   const d=hypot(x,z)
   if(d<.00001)continue
   const push=(r-hit.range+.002)/d
   pos.x+=x*push;pos.z+=z*push
   const into=min(0,(vel.x*x+vel.z*z)/(d*d))
   vel.x-=x*into;vel.z-=z*into;moved=true
  }
  if(!moved)break
  resolve(pos,1.04)
 }
 pos.y=vel.y=0
 outer.exclude(pos,time,1.15)
 b.position.set(pos.x,wave(pos.x,pos.z)+.041,pos.z)
 seatRider(b);leadSkin.refresh()
}
function plead(){
 if(dialog.open||sequence||!patrol.heat)return
 if(pos.y<-.45&&patrol.diver.visible){
  if(!gear.gifts){notice('Gather an orange shell on the seabed first.');return}
  if(!patrol.canGift(pos)){notice('Swim into view within 5 m of the diver.');return}
  if(!spend(gear))return
  saveGear();stopSprint()
  gift.visible=true
  sequence={type:'gift',t:0,from:pos.clone(),to:patrol.giftTarget(pos).root.position.clone()}
  sound.bubble();vel.set(0,0,0);hint();return
 }
 if(pos.y<=-.12){notice('Surface so the patrol can see you.');return}
 if(!patrol.canPlead){
  notice(patrol.focus.position.distanceTo(pos)>10.5?'Let the patrol come within 10 m.':'Swim into view so the captain can see you.')
  return
 }
 faceUntil=0
 dismount()
 const wasFloating=floating
 if(!floating)rest()
 if(shark)sharkSide=Math.sign((shark.position.x-pos.x)*cos(orbit)-(shark.position.z-pos.z)*sin(orbit))||1
 sequence={type:'cute',t:0,wasFloating}
 vel.set(0,0,0)
 $('love').classList.remove('sent')
 sound.call(false,.81,.1,.64);sound.call(true,1.26,-.09,.74)
 showUntil=0
}
bindAction('plead',plead)
function charm(){
 const q=sequence
 if(q?.type!=='cute')return
 const k=ease((q.t-.38)/.52)*ease((2.56-q.t)/.52)
 head.rotation.x+=.22*k
 head.rotation.z+=k*(.32+.18*sin(q.t*6))
 head.rotation.y+=k*.22*sin(q.t*5)
 chin.rotation.x-=k*.23*(.5+.5*sin(q.t*23))
 for(let e of eyes)e.scale.y=1-.93*pulse(q.t,1.4,.095)
 for(const {limb,d,back} of limbs)if(!back){
  limb.rotation.x=mix(limb.rotation.x,1.89+.15*sin(12*q.t+d*.6),k)
  limb.rotation.y=mix(limb.rotation.y,-d*(.39+.14*cos(q.t*9)),k)
 }
}
function hearts(){
 const el=$('love')
 const holding=pair?.touch!=null&&time-pair.touch<1.74
 if(!holding&&sequence?.type!=='cute'){el.hidden=true;return}
 let t=holding?.81+time-pair.touch:sequence.t
 el.hidden=t<.8
 let p=head.getWorldPosition(V()).project(cam)
 el.style.left=clamp((1+p.x)*50,16,84)+'%'
 el.style.top=clamp((1-p.y)*50,28,75)+'%'
 el.style.opacity=clamp((2.54-t)*3)
}

const leaveMark=makeMarks({Shape,ferry,pier,hull,coast,repair:$('repair')})
const soundsFound=new Set(), counts={}
function journal(){
 setP('knockCount',soundsFound.size+' / '+Object.keys(voices).length)
 $('sounds').innerHTML=Object.entries(voices).map(([id,[name]])=>'<span class="'+(soundsFound.has(id)?'heard':'')+'">'+name+'</span>').join('')
}
journal()
function nearestPal(o,p){
 let range=Infinity,point
 for(let b of o.skin.beads){
  let d=b.p.distanceTo(p),gap=d-b.r
  if(gap<range){range=gap;point=b.p.clone().lerp(p,b.r/(d||1))}
 }
 return {kind:'otter',range,point,pal:o}
}
function chooseTap(){
 const seam=relics.target(pos)
 if(seam)return seam
 const fitting=docks.target(pos)
 if(fitting)return fitting
 const front=V(-sin(yaw),0,-cos(yaw)),probe=pos.clone().addScaledVector(front,.28)
 let best=1.23,hit
 function consider(h,bias=0){
  if(!h)return
  let delta=h.point.clone().sub(pos),d=delta.length(),f=delta.dot(front)/(d||1)
  if(d>1.32)return
  const rank=d+.26*(1-f)+bias
  if(rank<best){best=rank;hit=h}
 }
 // Sample the entire reach in the swimming direction. Especially useful
 // alongside the ferry when a fitting or a swimmer is closer to the nose.
 const reach=pos.clone().addScaledVector(front,.8)
 consider(ice.target(pos),-.5)
 consider(ferryContact(probe,1.33),-.31)
 consider(contact(reach,.6),-.14)
 consider(contact(probe,1.24))
 consider(contact(pos,1.08))
 if(abs(pos.z-deck)<3.4){
  for(let kind of ['tire','ladder'])consider(coast.nearest(probe,1.05,kind),-.24)
 }
 if(pos.y<-.32){
  for(let item of picks){
   if(!item.model.visible||item.model.position.distanceToSquared(pos)>2.08)continue
   let q=item.model.position,point=q.clone().add(pos.clone().sub(q).setLength(item.radius))
   consider({kind:item.type?'urchin':'shell',point,item},item.type?-.47:-.72)
  }
  for(let g of kelp){
   const b=g.position,y=clamp(pos.y-b.y,0,g.userData.height)
   const point=V(b.x-y*g.rotation.z,b.y+y,b.z+y*g.rotation.x)
   consider({kind:'kelp',point,plant:g},-.24)
  }
  for(let f of fish)for(let member of f.userData.school){
   consider({kind:'fish',point:member.point.clone(),school:f},-.28)
  }
 }
 // A friendly boop is a fallback, never a competitor to a physical prop.
 if(hit)return hit
 let bestAim=.92
 for(const o of family){
  if(!o.root.visible)continue
  const delta=o.body.clone().sub(pos),d=delta.length()
  if(d>1.27||d<.06)continue
  const aim=delta.dot(front)/d
  if(aim<=bestAim)continue
  const pal=nearestPal(o,probe)
  if(pal.point.distanceToSquared(pos)>.84**2)continue
  bestAim=aim;hit=pal
 }
 if(hit)return hit
 let point=pos.clone().addScaledVector(front,.57)
 const kind=pos.y<-.38?'bubble':'water'
 if(kind==='water')point.y=wave(point.x,point.z)
 return {kind,point}
}

function beginTap(hit){
 const windup=.72*roll
 if(floating)rest()
 const d=hit.point.clone().sub(pos)
 const direction=hypot(d.x,d.z)>.07?atan2(-d.x,-d.z):yaw
 const aim=(hit.kind==='water'||hit.kind==='bubble')?0:clamp(atan2(d.y,hypot(d.x,d.z)),-1.48,.44)
 // Never move the model independently from its collision body.
 sequence={...hit,type:'tap',t:-windup,count:0,direction,aim,origin:pos.clone()}
 if(hit.seam)sequence.team=inviteHelpers(sequence)
 vel.set(0,0,0)
 hint()
}
let knockPointer=null
function knockAnywhere(){
 if(dialog.open||sequence||gear.missing)return
 if(tram.aboard)exitTour()
 if(riding)dismount()
 beginTap(chooseTap())
}
bindAction('knock',knockAnywhere)
const knockButton=$('knock')
const pressKnock=knockButton.onpointerdown
knockButton.onpointerdown=e=>{
 pressKnock(e)
 if(e.button===0&&sequence?.type==='tap'&&knockPointer===null){
  knockButton.setPointerCapture(e.pointerId)
  knockPointer=e.pointerId
 }
}
knockButton.onpointerup=knockButton.onpointercancel=knockButton.onlostpointercapture=e=>{if(e.pointerId===knockPointer)knockPointer=null}
function perform(){
 if(dialog.open||sequence)return
 hint()
 if(action==='paws'){
  if(pair)pair=null
  else if(floating&&pawFriend&&pawFriend===nearestPawFriend())clasp(pawFriend)
  return
 }
 if(action==='shore'){
  if(!riding&&!tram.aboard&&!patrol.heat&&!abyss.perform(pos)&&!cove.perform(pos)&&!waterfrontCity.perform(pos)&&!giantsWest.perform(pos,time)&&!drain.perform(pos,time)&&!living.perform(pos,time))offshore.perform(pos)
  return
 }
 if(action==='buoy'){
  if(riding||tram.aboard||patrol.heat)return
  const id=buoy.sample(pos)
  if(id&&!fieldBook.queued(id))readEntry(id)
  return
 }
 if(action==='find'){
  const result=survey.use(targetFind,pos)
  if(result)notice(result,5)
  targetFind=null
  action=''
  $('do').hidden=true
  return
 }
 if(action==='tour'){
  if(tram.aboard)exitTour()
  else {tram.aboard=true;lens.reset();drag.reset();manual=false;detour=0;showPose=0;floating=false;stopSprint();notice('Sightseeing · F to hop off')}
  return
 }
 if(action==='wave'){
  if(!diverFriend||!diverFriend.u.line(pos)||pos.distanceTo(diverFriend.u.root.position)>3.3)return
  diverFriend.waveAt=time
  sound.call(false,0,0,.52);sound.bubble(.28)
  if(!diverFriend.met&&gear.gifts<rewards.maxGifts){
   gear.gifts++;saveGear();sound.collect()
   notice('The diver waves back · +1 shell gift')
  }else notice('The diver waves back!')
  diverFriend.met=true
  return
 }
 if(action==='meet')meet(visitor)
 else if(action==='stone')tryStone()
 else if(gear.missing&&action!=='pick'&&action!=='board')return
 else if(action==='board'){boardRide()}else if(action==='pick'&&nearby){
  take(nearby,76)
  score(10)
  sound.collect();notice(nearby.bed?'Kelp bed urchin +10 · Rise to eat':'Urchin collected  +10   ·   Rise to crack it',2.7)
 }else if(action==='crack'&&stats.holding&&pos.y>=-.1){
  if(!floating)rest()
  sequence={type:'crack',t:0,count:0}
  vel.set(0,0,0)
 }else if(action==='hull'){
  beginTap(ferryContact(pos,1.65)??chooseTap())
 }else knockAnywhere()
 action='';$('do').hidden=true
}
bindAction('do',perform)
bindAction('cuddle',cuddlePup)

let burst=null
let dockSplash
function dockHit({site,count},point){
 sound.tap(site.kind,count)
 if(!soundsFound.has(site.kind)){soundsFound.add(site.kind);journal()}
 burst={at:time,kind:site.kind,point,flip:count%2?1:-1}
 setP('pop',count===site.hits?'CRASH!':count+' / '+site.hits)
 if(count===1&&site.region==='deep'){
  patrol.alert(1,pos)
  notice('Metal carries underwater. Divers heard that!',2)
 }else if(count===1)notice(site.name+' · Hold Knock or K',2)
}
function dockBreak({site},point){
 knockPointer=null
 const yard=site.region==='yard',deep=site.region==='deep',reward=progress.has(site.id)?0:yard?250:deep?35:25
 if(reward)mischief(reward,site.id)
 dockSplash={at:time+(yard?.72:.48),point:yard?V(yardNote.x,0,yardNote.z):point,id:site.id}
 patrol.alert(yard?2:1,pos)
 if(deep)fieldBook.unlock(site.id)
 const line=deep?'The fish are free!':yard?'The little boat is free!':site.name+' broke loose!'
 notice(line+(reward?'  +'+reward+' Naughtiness':''),3.5)
}
function answer(q,job=null){
 if(q.fitting){
  docks.strike(q.fitting,pos,time)
  return
 }
 if(q.floe){
  if(q.floe.size&&q.point.distanceTo(pos)<1.5&&!ice.strike(q.floe,time,q.point)){
   sound.tap('ice')
   burst={at:time,kind:'ice',point:q.point.clone(),flip:1}
   setP('pop','CRACK!')
  }
  return
 }
 if(q.seam){
  if(!relics.strike(q.seam,job?job.o.body:pos,time))return
  if(!job&&hajNearby(pos,companionRules.hajHitRadius)&&++hajHits%companionRules.hajHitInterval===0&&q.seam.count<knockGoal&&relics.strike(q.seam,pos,time)){
   hajTap=time
   sound.call(true,0,0,.42)
   surf.impulse(shark.position,V(0,1,0),time,false)
  }
  q.connected=true
  const {count,name}=q.seam,site=q.seam.owner??q.seam
  const half=site.other&&Math.min(site.count,site.other.count)<knockGoal
  if(job)sound.call(job.o.pup,0,job.heading,.33)
  else sound.tap(q.kind,count)
  burst={at:time,kind:q.kind,point:(job?job.contactPoint:q.point).clone(),flip:count%2?1:-1}
  setP('pop',count===knockGoal?'KRAAASH!':count+' / '+knockGoal)
  if(count===knockGoal){
   knockPointer=null
   if(half){
    setP('pop','1 / 2 supports')
    notice('Wheel stopped! Knock the other cracked support 5 m '+(site===q.seam?'east.':'west.'),4)
    return
   }
   const reward=prize(gear)
   saveGear();mischief(reward,site.id);sound.collect()
   notice(name+(q.seam.boat?' sank!':' collapsed!')+' +'+reward+' Naughtiness · Gifts 3/3',3.3)
   patrol.alert(2,pos,time,orbit)
  }else if(job&&count<=3)notice('Your friends are helping! · '+count+'/'+knockGoal,1.45)
  else if(count===1||count%6===0)notice(name+' · '+count+'/'+knockGoal+' · Hold Knock or K',1.7)
  return
 }
 let kind=q.kind,first=!soundsFound.has(kind),bonus=first?5:0
 const n=counts[kind]??0
 counts[kind]=n+1
 if(kind==='hull'){
  const horn=time>=nextHorn
  sound.knock(true,false,horn)
  if(horn)nextHorn=time+4.6
  stats.hulls++
  bonus=hornPaid?0:25
  hornPaid=true
 }else sound.tap(kind,n)
 if(q.pal)q.pal.patAt=time
 if(q.plant)q.plant.userData.patAt=time
 if(q.school)q.school.userData.patAt=time
 if(q.item)q.item.patAt=time
 if(kind==='wood'||kind==='office'||kind==='hull'||kind==='tire')port.startle(q.point,time)
 if(first){soundsFound.add(kind);journal()}
 const naughty={hull:25,office:18,wood:8,ladder:8,tire:6,fish:5,patrol:20,bell:12,wreck:9,kelp:3}[kind]
 if(naughty){
  let event=kind
  if(kind==='bell'){
   const i=bells.findIndex(([x,z])=>hypot(x-pos.x,z-pos.z)<3)
   event='bell'+i;first=!progress.has(event)
  }
  bonus=first?naughty:max(2,Math.ceil(naughty/4))
  mischief(bonus,event)
  patrol.alert(kind==='patrol'?2:1,pos,time,orbit)
  if(kind==='hull')score()
 }else if(bonus)score(bonus)
 if(kind==='bell'&&progress.has('bells')&&(!shark||time-sharkStart>6)){
  beginArrival()
  notice(first?'Haj! +1 hit every 5 knocks · Nearby pursuit −10%':'Haj heard the bell!',2.3)
 }
 else if(first)notice(voices[kind][2]+'  +'+bonus+(naughty?'':' collection'),1.76)
 else if(n===2)notice(kind==='rock'?'Yep. Still a rock.':kind==='otter'?'You started a squeak choir.':'A very small percussionist.',1.5)
 if(kind==='otter'&&n%3===2)family.filter(o=>o.body.distanceTo(pos)<=callRadius).forEach((o,i)=>{
  o.patAt=time+.43+i*.14
  sound.call(o.pup,.51+i*.175,clamp((i-1)*.35,-1,1),.48)
 })
 if(!first&&naughty&&n!==2)notice('Naughtiness  +'+bonus,1.13)
 burst={at:time,kind,point:(q.impact??q.point).clone(),flip:n%2?1:-1}
 setP('pop',voices[kind][1])
}
// The two sound onsets are 235 ms apart. A longer wind-up lets both paws
// visibly settle around the stone before the quick pair of beats.
const firstBeat=.66,echoBeat=firstBeat+.235,tapEnd=1.34

const pulse=(t,onset,width)=>exp(-(((t-onset)/width)**2))
function tickActivity(dt){
 if(!sequence)return
 const q=sequence;q.t+=dt
 if(q.type==='gift'){
  const u=ease(q.t/.78)
  gift.position.copy(q.from).lerp(q.to,u)
  gift.position.y+=.22*sin(PI*u)
  gift.rotation.set(.46+u*3,time*2,0)
  gift.scale.setScalar(.85+.32*sin(PI*u))
  if(u===1){gift.visible=false;sequence=null;patrol.finish(time,'gift')}
 }else if(q.type==='cute'){
  if(q.t>1.58&&!q.forgiven){
   q.forgiven=true;patrol.finish(time,'cute')
  }
  if(q.t>2.56){sequence=null;if(!q.wasFloating&&floating)rest()}
 }else if(q.type==='crack'){
  const t=q.t-.94
  if(t>=0&&q.count<3&&t>=.38*q.count+.21){
   sound.knock(false,q.count===2);q.count++
   if(q.count===3){
    const growth=forest.eat(stats.bed,time)
    if(growth)mealSites.set(stats.bed,pos.clone())
    delete stats.bed
    stats.holding=false;stats.cracked++;score(40)
    notice(growth?'Dinner! +40 · Watch the kelp grow below':'Cracked and eaten! +40',2.4);sound.call(true,.24,.1,.55)
   }
  }
  if(t>1.55)sequence=null
 }else{
  if(q.t<0)return
  yaw+=clamp(atan2(sin(q.direction-yaw),cos(q.direction-yaw))*(1-exp(-dt*15)),-dt*11,dt*11)
  if(!q.looping&&q.t<firstBeat-.03&&q.kind!=='water'&&q.kind!=='bubble'){
   const delta=q.point.clone().sub(pos)
   const len=delta.length()
   if(len>.01&&q.origin.distanceTo(pos)<.97){
    pos.addScaledVector(delta,clamp(len-.59,-dt*1.4,dt*2.45)/len)
   }
  }
  if(q.t>=firstBeat&&!q.count){q.count=1;answer(q)}
  if(q.connected&&q.seam.count<knockGoal&&!gear.missing&&relics.target(pos)?.seam===q.seam){
   for(const job of q.team){
    if(job.done||q.t<job.beat)continue
    job.done=true
    const o=job.o
    if(o.following&&o.body.distanceTo(job.dock)<.24&&cos(o.angle-job.heading)>.84)answer(q,job)
   }
  }
  // Hold the chest and two-paw grip through the recoil. Loop only the
  // strike beats, leaving time for both helpers before the next swing.
  if(q.t>=.97&&!q.lowering){
   const held=keys.k||knockPointer!==null
   const repeat=held&&!gear.missing&&(q.seam?
    q.connected&&q.seam.count<knockGoal&&relics.target(pos)?.seam===q.seam:
    q.fitting?docks.inReach(pos)===q.fitting:
    (!q.floe||q.floe.size>0)&&!q.pal&&!q.item&&!q.school&&!q.moving&&q.point.distanceToSquared(pos)<1.5)
   if(!repeat)q.lowering=true
   else if(q.t>=1.18){
    q.t-=.675
    q.count=0;q.marked=0;q.connected=false;q.looping=true
    if(q.seam)for(const job of q.team)job.done=false
   }
  }
  if(q.looping&&!q.count&&!keys.k&&knockPointer===null&&q.t<.59){
   q.t=1.01;q.count=1;q.marked=2;q.lowering=true
  }
  if(q.lowering){
   q.recovery=(q.recovery??.97)+dt
   if(q.recovery>=tapEnd)sequence=null
  }
 }
}
// Pitch the chest up first. The collision solver sees the raised head and
// submerged tail before the forepaws aim at the contact point.
function brace(){
 const q=sequence
 if(!q||q.type!=='tap'||q.t<0)return
 const t=q.t,w=ease(t/.345)*ease((tapEnd-(q.recovery??0))/.32)
 const reach=pulse(t,firstBeat,.073)+pulse(t,echoBeat,.071)
 const angle=q.aim*w,lean=w*(1.10-.22*reach)
 q.stroke=reach
 q.frame=new T.Quaternion().setFromEuler(new T.Euler(angle,yaw,0,'YXZ'))
 // As the head comes up, the pelvis sinks and supports the chest.
 otter.position.y-=.103*w*clamp(1+pos.y*2)
 otter.rotation.x=mix(otter.rotation.x,0,w)+angle+lean
 otter.rotation.z*=1-w
 head.position.y-=.043*w
 head.position.z+=.007*w
 head.rotation.x=mix(head.rotation.x,-.115-.102*reach,w)-lean
 head.rotation.y*=1-.96*w
 head.rotation.z=mix(head.rotation.z,.064-.094*reach,w)
 chin.rotation.x-=.10*w*reach
}
let morsel
function poseActivity(){
 if(morsel)morsel.visible=false
 const q=sequence,crack=q?.type==='crack',tap=q?.type==='tap',t=q?.t||0
 let grip=0
 pocket.visible=stats.holding&&(!tap||t<.08||t>1.26)
 pocket.position.set(0,-.194,-.109)
 pocket.rotation.y=time*.52
 if(crack){
  const strike=pulse(t,1.15,.078)+pulse(t,1.53,.078)+pulse(t,1.91,.078)
  grip=ease((t-.62)/.27)*ease((2.46-t)/.31)
  // After the last strike, bring a small orange bite to the mouth.
  if(!morsel){
   const crumb=new Shape()
   crumb.ball(0,0,0,.05,.033,.055,0xffb74a)
   morsel=crumb.mesh(otter)
  }
  const bite=clamp((t-1.92)/.36)
  morsel.visible=bite>0&&bite<1
  morsel.position.set(0,-.25-.12*sin(PI*bite),-.13-.38*bite)
  morsel.scale.setScalar(1-.75*bite)
  head.rotation.x-=.14*sin(PI*bite)
  // Balanced on the chest, the urchin is directly under the shared stone.
  pebble.position.set(0,-.423+.104*strike,-.162+.053*strike)
  pebble.rotation.set(PI-.16+.16*strike,0,.045*sin(8*t))
  head.rotation.x-=.19*strike
  head.rotation.y*=1-.86*grip
 }else if(tap&&t>=0){
  grip=ease((t-.094)/.238)*ease((tapEnd-.043-(q.recovery??0))/.246)
  const hit=q.stroke
  const waterTap=q.kind==='water',free=waterTap||q.kind==='bubble'
  const atPier=(q.fitting||['wood','office','tire','ladder','hull'].includes(q.kind))&&pos.y>-.15
  const probe=V(0,atPier?.157:.028,-.543).applyQuaternion(q.frame).add(otter.position)
  const h=q.pal?nearestPal(q.pal,probe):q.kind==='hull'?ferryContact(probe,.75):contact(probe,.57)
  const spot=free?probe:q.seam||q.fitting?q.point:h?.kind===q.kind?h.point:q.point
  if(waterTap)spot.y=wave(spot.x,spot.z)
  if(!q.count)q.impact=spot.clone()
  let goal=spot.clone().sub(otter.position).applyQuaternion(q.frame.clone().invert())
  goal.x=clamp(goal.x,-.072,.072)
  goal.z=waterTap?-.441:clamp(goal.z+(q.pal?.099:.069),-.55,-.324)
  goal.y=clamp(goal.y+(waterTap?.039:.012),-.104,atPier?.173:.114)
  // Lift under the chin, recoil, then tuck the stone back down into the water.
  const ready=ease((t-.195)/.274)*ease((1.225-(q.recovery??0))/.247)
  const local=V(0,mix(.011,.238,ready),mix(-.294,-.395,ready)).lerp(goal,hit)
  const center=local.applyQuaternion(q.frame).add(otter.position)
  // Keep the stone and the two outer knuckles on the same side of the wall.
  for(const side of [0,-1,1]){
   const probe=center.clone().add(V(side*.09,0,side?.02:0).applyQuaternion(q.frame))
   const radius=side?.047:.065
   const block=contact(probe,radius)
   if(block){
    let normal=probe.sub(block.point).normalize()
    if(block.kind==='hull'&&block.range<0)normal.negate()
    center.addScaledVector(normal,radius-block.range+.001)
   }
  }
  if(t>=firstBeat&&!q.marked||t>=echoBeat&&q.marked===1){
   if(!q.floe&&!q.seam&&!q.fitting&&!h?.moving)leaveMark(q.kind,center)
   q.marked=(q.marked||0)+1
  }
  pebble.position.copy(otter.worldToLocal(center))
  pebble.quaternion.copy(otter.quaternion).invert().multiply(q.frame)
  pebble.rotateX(.096-.22*hit)
 }
 hold(grip)
 if(q?.pal)pebble.visible=false
 shellChips.forEach((m,j)=>{
  let age=t-1.91
  m.visible=crack&&age>0&&age<.44
  if(m.visible){
   m.position.set(cos(j*2.4)*age*.62,-.21-age*.57+age*age*2,-.12+sin(j*2.4)*age*.79)
   m.rotation.set(j,age*19,j+age*12)
  }
 })
}
function opportunities(bed){
 fieldBook.visit(pos,time)
 for(const trap of pots)if(abyss.inReach(trap.page,pos)&&docks.fallen(trap.id))fieldBook.unlock(trap.id)
 if(!riding&&!tram.aboard&&!patrol.heat&&docks.nearBoat(pos))fieldBook.unlock(yardNote.id)
 if(time>showUntil&&!sequence&&!patrol.heat&&!tram.aboard&&!dialog.open){
  const line=fieldBook.cue()
  if(line)notice(line,5)
 }
 if(time>showUntil)$('notice').style.opacity=0
 if(time>lastWash){sound.wash(speed,time,air);lastWash=time+(speed>.2?.31+rand()*.21:.56)}
 nearby=null
 let closest=1.94
 for(let item of picks){
  if(item.until>time)continue
  if(item.until){
   item.until=0;item.model.visible=true

  }
  let range=pos.distanceTo(item.model.position)
  if(item.type){
   if(!stats.holding&&range<closest&&pos.y<-.28){nearby=item;closest=range}
  }else if(range<1.18&&pos.y<-.45&&!sequence){
   take(item,62);fieldBook.unlock('gift');stats.shells++;gear.gifts=min(rewards.maxGifts,gear.gifts+1);saveGear();score(15);sound.collect()
   notice('Scallop +15 · Shell gifts '+gear.gifts+'/'+rewards.maxGifts)
  }
 }
 let hull=pos.y>-.8&&ferryContact(pos,1.54)
 if(gear.missing){
  spark.position.y=.61+.071*sin(4*time)
  spark.quaternion.copy(cam.quaternion)
 }
 visitor=riding?null:port.nearby(pos,time)
 diverFriend=pos.y<-.55&&patrol.visitors.find(v=>v.u.root.visible&&
  time-(v.waveAt??-10)>2.6&&pos.distanceToSquared(v.u.root.position)<9&&v.u.line(pos))
 action=sequence?'':tram.aboard||tram.active&&!riding&&pos.distanceTo(tram.seat)<2.25?'tour':inReach()?'stone':selectBoard()?'board':nearby?'pick':diverFriend?'wave':
  !gear.missing&&stats.holding&&pos.y>=-.1?'crack':visitor?'meet':!gear.missing&&hull?'hull':''
 targetFind=action||sequence||riding?null:survey.nearest(pos)
 const besideBuoy=buoy.approach(pos)
 if(!action&&!sequence&&!targetFind&&!riding&&!patrol.heat&&besideBuoy)action='buoy'
 if(targetFind)action='find'
 if(pair&&(!floating||pos.y<-.1||sequence||stats.holding||patrol.heat||tram.aboard||riding||action))pair=null
 pawFriend=(!cuddle||pair)&&!action&&!sequence&&floating&&roll===1&&!stats.holding&&!patrol.heat&&!riding&&!tram.aboard&&pos.y>=-.1?
  pair?.o??nearestPawFriend():null
 if(pawFriend)action='paws'
 const shoreAction=!action&&!sequence&&!riding&&!patrol.heat&&!tram.aboard&&(abyss.prompt(pos)||cove.prompt(pos)||waterfrontCity.prompt(pos)||giantsWest.prompt(pos,time)||drain.prompt(pos,time)||living.prompt(pos,time)||offshore.prompt(pos))
 if(shoreAction)action='shore'
 const fitting=!riding&&!tram.aboard&&!sequence&&!gear.missing&&docks.inReach(pos)
 const invitation=!riding&&!tram.aboard&&!patrol.heat&&(cove.hint(pos)||drain.hint(pos)||living.hint(pos)||waterfrontCity.hint(pos)||pools.hint(pos,time,floating)||current.hint(pos,time)||abyss.hint(pos)||offshore.hint(pos))
 $('do').hidden=!action
 $('cuddle').hidden=!!cuddle||action!=='paws'||!pair?.o.pup||pair.touch===null
 if(action==='paws')setP('do',cuddle?'Set down':pair?'Let go':'Hold paws')
 else if(action==='shore')setP('do',shoreAction)
 else if(action==='buoy')setP('do',buoy.prompt())
 else if(targetFind)setP('do',survey.label(targetFind))
 else if(action)setP('do',action==='wave'?'Wave to diver':action==='tour'?tram.aboard?'Hop off':'Ride submarine':action==='meet'?port.prompt(visitor):action==='stone'?'Test stone · '+chance():action==='board'?riding?'Jump off':attended(board)?attended(board).distracted>time?'Sneak aboard':'Steal board':'Ride powerboard':action==='pick'?nearby.bed?'Gather bed urchin   +10':'Gather urchin   +10':action==='crack'?'Crack & eat   +40':hornPaid?'Knock on ferry   +7':'Knock on ferry   +25')
 if(action||sequence)$('hint').style.opacity=0
 else if(gear.missing){
  const depth=-replacement.position.y
  setP('hint','Find a stone · '+depth.toFixed(1)+' m deep · '+chance())
  $('hint').style.opacity='1'
 }else if(stats.holding&&pos.y<-.1){
  setP('hint','Urchin in paw   ·   Hold Rise to surface')
  $('hint').style.opacity='1'
 }else if(!patrol.heat&&forest.mature(bed,time)&&pos.y>=-.1&&!floating){
  setP('hint','Float to wrap up in kelp')
  $('hint').style.opacity='1'
 }else if(fitting){
  setP('hint','Hold Knock · '+fitting.site.name)
  $('hint').style.opacity='1'
 }else if(invitation){
  setP('hint',invitation)
  $('hint').style.opacity='1'
 }else if(guide&&time<13&&hypot(pos.x+2,pos.z-7)<12){
  setP('hint','Hold Dive to find the urchin below')
  $('hint').style.opacity='1'
 }else $('hint').style.opacity=0
}

// The little cartoon sound floats up from the 3D hit, independently of orbit.
// Reuse one set of droplets, silt grains and reflected flashes for every hit.
const flecks=Array.from({length:16},(_,j)=>{
 const fleck=new Shape()
 fleck.ball(0,0,0,.009,.016,.009,0xffffff,0,0,0,6)
 let m=fleck.mesh()
 m.visible=false
 return m
})
function impact(){
 if(!burst)return
 const {at,point,kind}=burst
 const wet=kind==='water'||kind==='bubble'||kind==='fish',mud=kind==='sand'
 const colour=wet||kind==='ice'?[.74,.96,1]:mud?[.88,.74,.5]:[1,.835,.409]
 flecks.forEach((m,j)=>{
  const t=time-at-(j%2)*.235
  m.visible=t>=0&&t<.52
  if(!m.visible)return
  const a=j*2.4,k=t*(.39+.14*(j%5))
  const rise=(.65+.16*(j%6))*t-(mud||point.y<-.2?.72:2.9)*t*t
  m.position.set(point.x+k*cos(a),point.y+rise,point.z+k*sin(a))
  m.rotation.set(-.55+t*2,-a,cos(a))
  m.scale.setScalar(clamp((.52-t)*4)*(wet?1.1:1))
  let C=m.geometry.attributes.color
  if(!m.userData.colour||m.userData.colour!==kind){
   for(let n=0;n<C.count;n++)C.setXYZ(n,...colour)
   C.needsUpdate=true
   m.userData.colour=kind
  }
 })
}
function showBurst(){
 impact()
 let pop=$('pop')
 if(!burst)return
 const age=time-burst.at
 if(age>1.04){pop.style.opacity=0;burst=null;return}
 const p=burst.point.clone().project(cam)
 // Leave the two paws and the face visible behind the comic lettering.
 const x=clamp((p.x+1)*.5+burst.flip*.205,.17,.83),y=clamp((1-p.y)*.5,.29,.74)
 const pulse=1+.23*sin(age*27)*exp(-age*4)
 pop.style.left=(x*100)+'%'
 pop.style.top=(y*100)+'%'
 pop.style.opacity=clamp((1.04-age)*3.4)
 pop.style.transform='translate(-50%,'+(-125-135*age)+'%) rotate('+(burst.flip*9)+'deg) scale('+pulse+')'
}
// Schools swerve around the swimmers as individual fish, even when the
// centre of the whole school is some distance away.
const pools=chimePools({Shape,beam,coast,tint,wave,floor,sound,notice,reduced:()=>reduceMotion?.matches})
const current=starCurrent({Shape,T,beam,floor},sound,notice,()=>reduceMotion?.matches)
const diveLife=makeDepths({Shape,beam,coast,floor,tint,T,reduced:()=>!!reduceMotion?.matches,award(name,n,j,final){
 const course=courses.find(c=>c.name===name)
 const moving=hypot(vel.x,vel.z)>.18
 const next=gateExit(course.rings,j,moving?vel.x:-sin(yaw),moving?vel.z:-cos(yaw))
 if(!sequence&&!tram.aboard&&!gear.missing){
  dashVelocity.set(next.x-pos.x,next.y-pos.y,next.z-pos.z).setLength(ringSpeed)
  dashAt=time;sprinting=true;neutralTime=0
  surf.impulse(pos,dashVelocity,time,false);sound.dash()
 }
 if(!n)return
 if(final){gear.gifts=rewards.maxGifts;saveGear();score(300);tram.tick(0);atlas.follow('tram');wakeSub()}

 score(n===4?85:5);sound.collect()
 if(n===4){gear.gifts=min(rewards.maxGifts,gear.gifts+1);saveGear()}
 notice(final?'All trails! +300 bonus · Gifts full · A light stirs in Blue Channel':name+' · '+(n===4?'Complete! +85 · Gifts '+gear.gifts+'/'+rewards.maxGifts:n+'/4 lights · +5'))
}})
let hajTap=-10,hajHits=0
function hajNearby(p,r){
 return shark&&time-sharkStart>3.8&&shark.position.distanceToSquared(p)<r*r
}
let shark,lastSharkTime=0,sharkStart,sharkAngle,sharkSide=1
function beginArrival(){
 // Approach from the far side of the otter so the jump stays in view.
 sharkStart=time
 sharkAngle=-orbit-2.33
 if(!shark){
  shark=plush(Shape,beam,tint,coat,gl)
  lastSharkTime=time
  shark.position.set(pos.x+2.25*cos(sharkAngle),pos.y-3.4,pos.z+2.25*sin(sharkAngle))
  resolve(shark.position,.84)
  outer.exclude(shark.position,time,1.5)
 }
}
let rack
function village(){
 if(!rack&&hypot(pos.x+15,pos.z+90)<48)rack=nagiShore({Shape,coast,beam,port})
 if(rack)rack.userData.snow(ice.snow)
 if(rack)rack.visible=forest.mature(forest.patches.find(b=>b.id==='nagi'),time)
}
function wildlife(){
 survey.draw(pos,time)
 buoy.draw(pos,time)
 if(forest.draw(pos,time)&&time>showUntil&&!patrol.heat&&!tram.aboard)notice('Fish have returned · Float above the canopy',4)
 if(progress.has('bells')){
  if(!shark)beginArrival()
  const p=shark.position,dt=min(.1,time-lastSharkTime),age=time-sharkStart
  const rise=ease((age-.67)/1.48),greet=ease((age-3.6)/1.1)
  const jump=clamp((age-2.08)/1.45),arc=4*jump*(1-jump)
  const cute=sequence?.type==='cute'?ease(sequence.t/.66)*ease((2.56-sequence.t)/.54):0
  shark.userData.wake(age,cute)
  if(lastSharkTime-sharkStart<.85&&age>=.85)sound.bubble()
  const previous=lastSharkTime-sharkStart
  if(previous<2.13&&age>=2.13)sound.call(true,.05,0,.55)
  if((previous<2.15&&age>=2.15)||(previous<3.52&&age>=3.52)){
   if(p.y>-.83){surf.impulse(p,V(0,1,0),time,true);sound.dash()}
   else sound.bubble()
  }
  lastSharkTime=time
  const a=sharkAngle+1.51*ease((age-1.78)/2.02)+.49*max(0,age-3.8),r=2.25+.9*greet
  const target=V(pos.x+r*cos(a),min(-.23,pos.y+.48)+.12*sin(2*a),pos.z+r*sin(a))
  target.y=mix(pos.y-3.4,target.y,rise)+.45*sin(PI*rise)
  target.lerp(V(pos.x+1.14*sharkSide*cos(orbit),-.04,pos.z-1.14*sharkSide*sin(orbit)),cute)
  const ram=sin(PI*clamp((time-hajTap)/.52))
  target.lerp(pos,ram*.52)
  resolve(target,.84)
  const lift=arc*1.64*(1-cute)
  target.y+=lift
  outer.exclude(target,time,1.5)
  const delta=target.sub(p),d=delta.length()
  p.addScaledVector(delta,min(1-exp(-dt*(3+4*cute+11*arc)),dt*9/max(.001,d)))
  // Keep the regular seabed constraint while allowing a temporary breach.
  const air=max(0,p.y)
  resolve(p,.84)
  if(air>0)p.y=min(lift,air)
  outer.exclude(p,time,1.5)
  const face=atan2(-delta.x,-delta.z),look=orbit+PI
  const facing=look+1.17*sin(PI*jump)
  const turn=face+atan2(sin(facing-face),cos(facing-face))*max(cute,1-greet)-shark.rotation.y
  shark.rotation.order='YXZ'
  shark.rotation.y+=atan2(sin(turn),cos(turn))*(1-exp(-dt*6))
  shark.rotation.x=clamp(delta.y,-.34,.34)+cute*.56+.68*sin(tau*jump)-.54*ram
  shark.rotation.z=.14*sin(time*4)+cute*.41*sin(time*10)+arc*.42
 }
 current.draw(cam.position,time,under)
 diveLife(pos,time,under,cam.position)
 nature.detail(cam.position)
 outer.spin(time)
 city.spin(time,cam.position)
 port.update(time,pos,callTime)
 for(const owner of port.owners){
  if(!owner?.theft||!owner.leap||owner.splashed||time-owner.leap<.63)continue
  owner.splashed=true
  surf.impulse(owner.body.position,V(0,-1,2),time,false)
  if(owner.body.position.distanceTo(pos)<14)sound.dash()
 }
 for(let item of picks)if(item.patAt){
  let t=time-item.patAt
  item.model.rotation.z=.43*sin(t*24)*exp(-4*t)
 }
 kelp.forEach((g,i)=>{
  let t=time-(g.userData.patAt??-20)
  let dx=g.position.x-pos.x,dz=g.position.z-pos.z
  const bend=clamp(1.5-hypot(dx,dz))*.25
  g.rotation.z=.065*sin(time*.87+i*.25)+.29*sin(t*13)*exp(-t*2.3)-dx*bend
  g.rotation.x=.037*cos(time+i)+dz*bend
 })
 const swimmers=[leadSkin,...family.filter(o=>o.root.visible||o.distant.visible).map(o=>o.skin)]
 fish.forEach((f,i)=>{
  let a=time*.35+i*1.05,t=time-(f.userData.patAt??-20)
  f.position.set((i%2?14:1)+5*sin(a),-2-i*.65-air.cold*1.3,-4+5*cos(a))
  f.rotation.y=a
  const swim=f.userData.school,P=f.geometry.attributes.position,B=f.userData.base
  const turn=f.quaternion.clone().invert(),away=V()
  for(let j=0;j<swim.length;j++){
   let part=swim[j],point=part.point
   point.copy(part.center).applyQuaternion(f.quaternion).add(f.position)
   const orig=point.clone()
   if(t<2){
    let dart=2.2*sin(t*PI*.5)**.61*exp(-t*.68)
    point.addScaledVector(V(cos(j*7),.35*sin(j*1.8),sin(j*7)),dart)
   }
   for(let body of swimmers)if(point.distanceToSquared(body.root.position)<2.25){
    for(let b of body.beads){
     let d=point.distanceTo(b.p),radius=b.r+.32
     if(d<radius)point.add(away.subVectors(point,b.p).setLength(radius-d))
    }
   }
   point.y=clamp(point.y,floor(point.x,point.z)+.27,-.31)
   const shift=point.clone().sub(orig).applyQuaternion(turn)
   let end=swim[j+1]?.start??B.length
   const flick=(.06-air.cold*.019)*sin(time*11+j*1.67+i)
   for(let k=part.start;k<end;k+=3){
    P.array[k]=B[k]+shift.x
    P.array[k+1]=B[k+1]+shift.y
    P.array[k+2]=B[k+2]+shift.z+flick*max(0,(part.center.x-B[k])/.272)**2
   }
  }
  P.needsUpdate=true
 })
}
let tiltBias=0,detour=0
const {catchCollapse,slipFree,cancelTumble}=collapseResponse({
 relics,leadSkin,coast,pos,vel,contact,floor,surf,sound
})
function update(dt,pose=true){
 air.tick(dt,pos.x,pos.z)
 refreshSky()
 shelf.stream(pos)
 pools.tick(pos,time)
 living.tick(pos,time)
 drain.tick(pos,time)
 giantsWest.tick(pos,time)
 waterfrontCity.tick(pos,time)
 const wasPlaying=offshore.playing
 offshore.tick(dt,time,pos,pose,yaw)
 cove.tick(time,pos,yaw)
 abyss.tick(time,pos)
 docks.tick(dt,time,pos)
 if(dockSplash&&time>=dockSplash.at){
  const {id,point}=dockSplash
  if(docks.fallen(id)){
   if(!reduceMotion?.matches)surf.impulse(point,V(0,-1,1),time,true)
   sound.dash()
  }
  dockSplash=null
 }
 if(wasPlaying&&!offshore.playing)groupCount()
 ice.tick(dt,air.snow,pos,time)
 village()
 tram.tick(dt)
 if(pending.length)streamBed(pos)
 if(pinging&&time-callTime>=companionRules.pingSeconds){pinging=false;$('call').setAttribute('data-ping','no')}
 relics.update(time,surf,sound)
 drag.tick(dt)
 if(faceUntil>time){
  const b=patrol.focus.position,range=hypot(pos.x-b.x,pos.z-b.z)
  // A slight three-quarter view keeps the mask visible past the otter.
  const side=patrol.diver.visible?.74*clamp((4-range)/2.7):0
  const turn=atan2(pos.x-b.x,pos.z-b.z)+side-orbit
  let k=reduceMotion?.matches?1:1-exp(-dt*7.8)
  orbit+=atan2(sin(turn),cos(turn))*k
  const tilt=pos.y<-.5?clamp(.29+atan2(pos.y-b.y,range)*.34,.08,.6)-(!manual?.21:0):.175
  pitch=mix(pitch,tilt,k)
 }
 const zoomDir=zoomPress+(keys['-']?1:0)-(keys['+']||keys['=']?1:0)
 if(zoomDir)changeZoom(dt*zoomDir*1.33)
 const frameTarget=autoFrame&&prefs.groupZoom?groupFrame(followers,cam.aspect):1
 frameScale=mix(frameScale,frameTarget,1-exp(-dt*2.36))
 zoom=mix(zoom,min(14,aimZoom*frameScale),1-exp(-dt*13))
 moveFerry(time)
 const input=sequence?V():movement()
 if(riding&&input.y<0)dismount()
 const offering=sequence?.type==='gift'
 support()
 if(!offering)patrol.tick(dt,time,pos,orbit,sequence?.type==='cute')
 const barter=patrol.diver.visible&&pos.y<-.45
 const pardon=$('plead')
 if(barter){
  pardon.hidden=!!sequence
  pardon.setAttribute('data-ready',gear.gifts&&patrol.canGift(pos)?'yes':'no')
 }
 const caption=barter?'Bribe · '+gear.gifts+'/'+rewards.maxGifts:'Plead'
 if($('pardonText').textContent!==caption){
  setP('pardonText',caption)
  pardon.setAttribute('aria-label',barter?'Bribe the diver with one shell':'Plead for forgiveness')
  pardon.setAttribute('data-gift',String(barter))
 }
 crossCanal()
 if(sequence||gear.missing)stopSprint()
 const age=time-dashAt,dashing=sprinting&&age<dashDuration
 if(sprinting){
  // Allow a brief pass through centre when reversing with a thumb or changing keys.
  neutralTime=dashing||input.lengthSq()?0:neutralTime+dt
  if(neutralTime>.13)stopSprint()
 }
 dashIndicator()
 tickActivity(dt)
 if(input.x||input.z||input.y<0||dashing){
 if(floating&&!manual&&prefs.turns)pitch=min(.29,pitch)
 floating=false;showPose=0
 }
 roll=clamp(roll+(floating?1:-1)*dt*1.16)
 let curl=roll*roll*(3-2*roll)
 if(showPose>0){
 let turn=yaw-.63-orbit
 orbit+=atan2(sin(turn),cos(turn))*(1-exp(-dt*4))
 pitch=mix(pitch,.795,1-exp(-dt*4))
 showPose=max(0,showPose-dt*.7)
 }else if(showPose<0){
 let turn=oldView[0]-orbit
 orbit+=atan2(sin(turn),cos(turn))*(1-exp(-dt*5))
 pitch=mix(pitch,oldView[1],1-exp(-dt*5))
 showPose=min(0,showPose+dt*.8)
 }
 let txt=translate(pos.y<-.1?'Rise':floating?'Swim':'Float')
 if($('up').lastChild.nodeValue!==txt)$('up').lastChild.nodeValue=txt
 $('up').setAttribute('data-key',pos.y<-.1?'E':'Space')
 const pace=riding?(sprinting?speeds.boardSprint:speeds.board):(sprinting?speeds.sprint:speeds.swim)*(1+swimBonus*.01)
 // Only steer into the current during active travel. Never drift off a prompt.
 const flow=!sequence&&!tram.aboard&&!floating?air.wind*clamp(1+pos.y/3)*min(1,hypot(input.x,input.z)):0
 input.x=input.x*pace+flow*(riding?1.1:.6);input.z*=pace;input.y*=sprinting?speeds.verticalSprint:speeds.vertical
 if(dashing||tram.aboard||riding||sequence||gear.missing||keys.q||keys.e||keys.up||keys.down)current.stop()
 else current.swim(pos,input,time)
 const kick=dashing?1-ease((age-speeds.dashHold)/(dashDuration-speeds.dashHold)):0
 // The opening kick blends back into live steering, using the usual collision path.
 if(dashing)vel.copy(input).lerp(dashVelocity,kick)
 else vel.lerp(input,1-exp(-dt*(sprinting?10:6)))
 slipFree(dt,time,diveMode,riding||tram.aboard)
 // Taper downward thrust near the bed so swimming can slide up a shelf.
 if(vel.y<0)vel.y=max(vel.y,-max(0,pos.y-floor(pos.x,pos.z)-.54)*6)
 const priorX=pos.x,priorY=pos.y,priorZ=pos.z
 pos.addScaledVector(vel,dt)
 if(floating&&!sequence&&!tram.aboard&&!riding)drift(pos,time,dt)
 if(outer.repel(pos,vel,time)){
  sound.tap('tire',2);notice('BZZZT! Dive below 5 m.',1.6)
  surf.impulse(pos,V(0,2,0),time,true)
 }
 if(!tram.aboard)resolve(pos,riding?1.04:.84)
 if(!tram.aboard)ice.resolve(pos,vel,priorY,dashing||riding&&speed>1,time)
 if(pos.y==0&&vel.y>0||vel.y<0&&pos.y<=floor(pos.x,pos.z)+.4601)vel.y=0
 if(tram.aboard){
  if(gear.missing||dashing||input.lengthSq()>.01)exitTour()
  else{
   pos.lerp(tram.seat,1-exp(-dt*12));vel.set(0,0,0)
   yaw=tram.body.rotation.y
  }
 }
 speed=hypot(vel.x,vel.z)/speeds.swim
 let steer=0
 if(speed>.035){
  const angle=atan2(-vel.x,-vel.z)-yaw
  steer=atan2(sin(angle),cos(angle))
  yaw+=steer*(1-exp(-dt*(6+kick*16)))
 }
 bank=mix(bank,clamp(steer,-1,1)*clamp(speed),1-exp(-dt*8))
 let bob=tram.aboard?0:wave(pos.x,pos.z)*.84*clamp(1+pos.y*2)
 otter.position.copy(pos);otter.position.y+=bob+.001+.007*sin(time*2)
 const drive=clamp(vel.length()*.24),swim=riding||sequence?0:(1-curl)
 beat+=dt*(2.48+drive*6.3+kick*3.2)
 let stroke=sin(beat)
 // A swimming otter flexes vertically through the hips and drives with
 // its webbed hind feet. Forepaws make smaller sculls and tuck on a dash.
 const effort=swim*drive*(1-.70*kick),glide=.5+.5*cos(beat-.85)
 const hind=effort*(sin(beat-.4)*.73+.27*sin(2*beat-.7))
 const heel=effort*(.34*cos(beat-.9)+.13*sin(2*beat))
 const dx=.37*sin(yaw),dz=.37*cos(yaw)
 const slope=tram.aboard?0:(wave(pos.x-dx,pos.z-dz)-wave(pos.x+dx,pos.z+dz))*clamp(1+pos.y*3)
 otter.position.y+=curl*.033
 for(let eye of eyes)eye.scale.y=clamp(abs(time%4.77-3.2)*10,.065,1)*(1-.38*kick)
 const divePitch=clamp(vel.y*.245,-1.22,1.22)*clamp((pos.y-floor(pos.x,pos.z)-.46)*1.8)
 const pitchStroke=.012*stroke+.017*hind+.71*slope
 otter.rotation.set(.04+divePitch+pitchStroke,yaw,.032*stroke+PI*curl+.245*bank*swim,'YXZ')
 head.position.set(0,.096-.195*curl+swim*(.004*sin(time*2.3)-.015*kick),-.425-.009*curl)
 head.rotation.x=.02+.055*sin(time*1.7)-curl*(2.26+.1*sin(time*1.5))-.68*pitchStroke*swim
 chin.rotation.x=-.24*exp(-(((time-callTime-.18)/.148)**2))-.032*(1+sin(time*3))
 head.rotation.x+=.18*exp(-(((time-callTime-.18)/.14)**2))
 head.rotation.y=(.09*sin(time*1.25)+.11*sin(time*.65))*(1-.93*drive)+.31*bank*swim
 head.rotation.z=.046*sin(time*1.36)-.162*bank*swim
 if(!reduceMotion?.matches&&!sequence&&!pair&&!riding&&pos.y>-.1&&speed<.1){
  const shake=air.cold*exp(-(((time%7-3)/.31)**2))
  head.rotation.y+=shake*.23*sin(time*32)
  head.rotation.z+=shake*.12*cos(time*32)
 }
 for(let {limb,d,back} of limbs){
 limb.rotation.z=0
 limb.rotation.y=d*(back?.23+.22*stroke:.47+.38*stroke)
 limb.rotation.x=back?.17+.26*d*stroke:.63+.4*cos(beat)
 if(back){
  limb.rotation.y=mix(limb.rotation.y,d*(.19+.21*glide)+.19*bank,effort)
  limb.rotation.x=mix(limb.rotation.x,.12+heel+.065*d*stroke,effort)
  limb.rotation.z=d*hind*.34
 }else{
  limb.rotation.y=mix(limb.rotation.y,d*(.23+.14*glide)-.14*bank,effort)
  limb.rotation.x=mix(limb.rotation.x,.37+.24*sin(beat+.45*d),effort)
 }
 if(!back){
 limb.rotation.y=mix(limb.rotation.y,-d*.55,curl)
 limb.rotation.x=mix(limb.rotation.x,1.93+.23*sin(beat)+.1*d,curl)
 }else limb.rotation.x+=curl*.58
 if(dashing){
  limb.rotation.y=mix(limb.rotation.y,d*(back?.095:.17),kick)
  limb.rotation.x=mix(limb.rotation.x,back?-.09:.21,kick)
 }
 }
 boardPose()
 const zap=outer.shake(time)
 otter.rotation.z+=zap*.31
 head.rotation.y+=zap*.27
 charm()
 brace()
 if(pose)bendSpine(swim*(.013*drive*sin(beat-.24)-.046*bank),.035*hind)
 if(tram.aboard){otter.rotation.x=0;leadSkin.refresh()}
 else if(riding)clearBoard()
 else{
  catchCollapse(time,diveMode)
  const startPose=otter.position.clone()
  leadSkin.clear([],contact,max(.056,startPose.y))
  pos.add(otter.position.clone().sub(startPose))
  const y=clamp(pos.y,min(0,floor(pos.x,pos.z)+.46),0)
  otter.position.y+=y-pos.y;pos.y=y
  if(outer.exclude(pos,time,1.15)){
   otter.position.copy(pos);leadSkin.refresh()
  }
 }
 const advance=hypot(pos.x-priorX,pos.y-priorY,pos.z-priorZ)/max(.0001,dt)
 surf.move(pos,yaw,dt,time,min(advance,vel.length()),kick,riding)
 if((priorY<-.16)!==(pos.y<-.16)&&abs(vel.y)>1.1)surf.impulse(pos,vel,time,false)
 poseActivity()
 tail.rotation.x=.11+.068*sin(beat-.7)+.195*effort*cos(beat-1.1)
 tail.rotation.y=(.089+.119*effort)*sin(beat-.85)-.42*bank*swim
 ;({orbit,pitch,tiltBias,detour,lensKick}=lens.place({
  dt,bob,riding,diveMode,manual,orbit,pitch,tiltBias,detour,yaw,frameScale,
  autoFrame,zoom,prefs,kick,speed,lensKick,baseFov,W,H
 }))
 if(pose)pursuitHUD()
 // Only culling uses hysteresis. Lens travel and shading stay continuous.
 const lensHeight=cam.position.y-tideLevel(cam.position.x,cam.position.z,time)
 const wetness=immersion(lensHeight)
 if(under?lensHeight>.045:lensHeight<-.045)under=!under
 uniforms.wet.value=wetness;uniforms.clock.value=time
 $('light').style.opacity=wetness*clamp(.74-.04*cam.position.y)
 if(under)$('light').style.setProperty('--sun',(42+sin(orbit+.4)*33+sin(time*.5)*4)+'%')
 sound.setWater(!riding&&pos.y<-.16)
 const bed=forest.near(pos)
 const canRest=!cuddle&&floating&&roll===1&&pos.y>=-.1&&!sequence&&!stats.holding&&!riding&&!tram.aboard&&!patrol.heat
 if(canRest)cove.rest(pos)
 const tucked=forest.rest(bed,time,canRest)
 if(tucked===1&&fieldBook.unlock('raft')&&time>showUntil)notice('Journal · A blanket of kelp',3)
 if(tucked){
  for(const eye of eyes)eye.scale.y*=1-.94*tucked
  head.rotation.z+=.16*tucked
  for(const {limb,d,back} of limbs)if(!back){
   limb.rotation.x=mix(limb.rotation.x,1.73+.05*sin(time*2),tucked)
   limb.rotation.y=mix(limb.rotation.y,-d*.68,tucked)
  }
 }
 opportunities(bed)
 $('dial').style.transform='rotate('+(orbit+detour)+'rad)'
 companions(dt,curl,pose)
 joinPaws()
 if(ice.snow){
  if(pair)ice.clearPath(pair.o.body,.46,time)
  for(const c of cutters)if(c.boat.visible)ice.clearPath(c.boat.position,2.4,time)
  if(shark)ice.clearPath(shark.position,.74,time)
 }
 const edge=pos.z< -102&&pos.y>-.12&&!sequence&&!gear.missing&&ice.target(pos)
 const dockTarget=sequence?.fitting
 setP('depth',dockTarget?'Knock · '+dockTarget.count+' / '+dockTarget.site.hits:
  edge?(edge.floe.thick?'Thick · Knock ×2':edge.floe.split?'Knock again':'Thin · Dash'):pos.y>-.12?(air.name==='Clear'?'Surface':air.storm>.65?"Storm · Dash east":air.name):(-pos.y).toFixed(1)+' m deep')
 hearts()
 let near=(a,b)=>hypot(pos.x-a,pos.z-b)
 let zone=near(-15,-90)<13?[-15,-90,13,'Nagi Village']:pos.x>4&&pos.x<44&&pos.z< -25&&pos.z> -65?[24,-48,22,"North Quay"]:null
 if(!zone){
  let closest=Infinity
  for(const site of zones){
   const distance=near(site[0],site[1])
   if(distance<site[2]&&distance<closest){zone=site;closest=distance}
  }
 }
 const garden=pos.y< -2&&gardens.find(([,x,z])=>near(x,z)<12)
 if(garden)zone=[0,0,0,garden[0]]
 if(bed&&!riding&&!tram.aboard)setP('location',forest.label(bed,time))
 else $('location').textContent=living.location(pos)??(drain.near(pos)?'Old Drain':giantsWest.near(pos)?'Whale Sound':waterfrontCity.near(pos)?cityPin[0]:pools.near(pos)?channel.name:near(0,151)<21?'Resting Cove':near(-118,116)<28?'Starfall Deep':zone?zone[3]:near(officeX,officeZ)<3.85?'Ticket Office':near(0,deck)<7||byDeck(pos.x,pos.z)?'Ferry Pier':near(16,1)<11?'Kelp Forest':near(-4.15,-29)<17?'Beacon Isle':near(-19,28)<19?'Pebble Beach':pos.z>19&&hypot(pos.x,pos.z)<110?'Blue Channel':near(-7,-13)<26?'Ferry Cove':'Open Water')
}
// A sparse field of suspended plankton reveals depth as the camera moves.
const specks=new Shape()
for(let j=0;j<470;j++){
 let x=rand()*15-7.5,y=-rand()*18,z=rand()*15-7.5,k=.003+.009*rand()
 specks.tri([x,y,z],[x+k,y+k,z+k],[x-k,y+k,z],0xc9ffff)
}
const dust=specks.mesh()
let clouds=Array.from({length:42},()=>[rand()*tau,rand()*.29,rand()*.23+.05,Array.from({length:18},()=>[rand()-.5,rand()*.12,rand()*.21+.04])])
let precipitation
function atmosphere(){
 uniforms.fogBank.value=air.fog
 uniforms.front.value.set(air.mist,air.shade)
 uniforms.gust.value=reduceMotion?.matches?0:.014+.054*air.wind
 if(air.rain+air.snow>0)precipitation??=showers(Shape,gl?T:null)
 precipitation?.(cam,time,air,reduceMotion?.matches,under)
}
function weather(orbitAngle=orbit){
 atmosphere()
 let f=H*cam.projectionMatrix.elements[5]*.5,horizon=H*.5+Math.tan(Math.asin(-cam.matrixWorld.elements[9]))*f
 let g=sc.createLinearGradient(0,0,0,max(H*.25,horizon))
 g.addColorStop(0,under?'#1aa8ac':'#448fd2');g.addColorStop(.69,under?'#096484':'#9cd9f3');g.addColorStop(1,under?'#065367':'#ffeccf')
 sc.fillStyle=g;sc.fillRect(0,0,W,H)
 if(under){
  let d=clamp(-cam.position.y/15),s=sc.createLinearGradient(0,0,0,H)
  s.addColorStop(0,d>.6?'#37b5b7':'#51d2c8')
  s.addColorStop(.55,'rgb(5,'+Math.round(143-52*d)+','+Math.round(164-38*d)+')')
  s.addColorStop(1,'#0c4560');sc.fillStyle=s;sc.fillRect(0,0,W,H)
  return
 }
 // Through the transparent surface, the seabed ends in blue haze.
 // Continue that colour below the sky instead of revealing the sunset
 // colour at a culled deep tile, especially in low wildlife portraits.
 if(gl&&horizon<H){
  const distant=sc.createLinearGradient(0,horizon,0,horizon+max(8,H*.06))
  distant.addColorStop(0,'#ffeccf');distant.addColorStop(1,'#0b828f')
  sc.fillStyle=distant;sc.fillRect(0,horizon,W,H-horizon)
 }
 const sunAngle=orbitAngle-.47
 if(cos(sunAngle)>.25){
  let X=W*.5+f*Math.tan(sunAngle),Y=horizon-f*.46
  let halo=sc.createRadialGradient(X,Y,0,X,Y,.69*f)
  halo.addColorStop(0,'#fffde8ff');halo.addColorStop(.038,'#fffbe7f4')
  halo.addColorStop(.052,'#fffada94');halo.addColorStop(.19,'#fffbdd58');halo.addColorStop(1,'#fff4dc00')
  sc.fillStyle=halo;sc.fillRect(0,0,W,H)
 }
 for(let [a,y,w,parts] of clouds){
 let b=a+orbitAngle+time*.003;if(cos(b)<.28)continue
 let X=W/2+f*Math.tan(b),Y=horizon-(y+.055)*f,r=w*f
 if(X<-r||X>W+r)continue
 for(let [x,h,k] of parts){
 let q=sc.createRadialGradient(X+x*r,Y-h*r,0,X+x*r,Y-h*r,k*r)
 q.addColorStop(0,'#ffffffcf');q.addColorStop(.6,'#ffffff78');q.addColorStop(1,'#ffffff00')
 sc.fillStyle=q;sc.fillRect(X+x*r-k*r,Y-h*r-k*r,2*k*r,2*k*r)
 }}
 if(air.mist>0){
  sc.fillStyle='rgba(195,213,221,'+min(.96,air.mist*1.6)+')'
  sc.fillRect(0,0,W,H)
  sc.fillStyle='rgba(33,55,83,'+air.shade+')'
  sc.fillRect(0,0,W,H)
  overcast(sc,W,H,horizon,f,orbitAngle,reduceMotion?.matches?0:time,air)
 }
}
// Reuse a pool of small, camera-facing bubble rims and highlights.
let bubbles=[],nextBubble=0,breathAt=0,regulatorAt=0
const rim=new Shape()
rim.grid(16,1,(u,v)=>{
 let a=u*tau,r=.91+.09*v
 return [r*cos(a),r*sin(a),0,tint(0xb3f7ff,.61+.32*sin(a))]
})
rim.tri([-.79,.32,0],[-.22,.78,0],[-.39,.49,0],0xffffff)
for(let i=0;i<24;i++){
 const m=rim.mesh()
 m.visible=false
 bubbles.push({m,birth:-6})
}
function exhale(dt){
 const diving=pos.y<-.45
 if(patrol.diver.visible&&time>regulatorAt){
  regulatorAt=time+1.18
  for(const unit of patrol.swimmers)if(unit.root.visible)for(let i=0;i<5;i++){
   const b=bubbles[nextBubble++%bubbles.length]
   b.birth=time+.038*i;b.size=.013+rand()*.032
   b.m.position.copy(unit.mouth).x+=rand()*.11-.055
  }
 }
 if(diving&&time>breathAt){
  breathAt=time+1.4+rand()*1.8
  sound.bubble()
  for(let i=0;i<6;i++){
   let b=bubbles[nextBubble++%bubbles.length]
   b.birth=time+i*.044;b.size=.011+rand()*.024
   b.m.position.set(pos.x-.57*sin(yaw)+rand()*.12-.06,pos.y+.16,pos.z-.57*cos(yaw)+rand()*.12-.06)
  }
 }
 for(let b of bubbles){
  let age=time-b.birth
  let m=b.m
  m.visible=age>=0&&age<3.4&&m.position.y<-.03
  if(!m.visible)continue
  m.position.y+=(.6+11*b.size)*dt
  m.position.x+=dt*(.045+.09*sin(age*5+b.size*123))
  m.position.z+=.032*dt
  m.quaternion.copy(cam.quaternion)
  m.scale.setScalar(b.size*(1+age*.12))
 }
}

// On the first completion only, show the actual berth without advancing
// pursuit, dash timers, the player or their companions during the cutaway.
let reveal=false,resumeAge=null
$('replayWake').hidden=!tram.active
$('replayWake').onclick=()=>{
 if(!tram.active||reveal)return
 dialog.close()
 resumeAge=tram.age
 tram.seek(0)
 wakeSub()
}
const wakeScreen=$('wakeScreen')
function wakeSub(){
 $('replayWake').hidden=false
 if(reduceMotion?.matches&&resumeAge===null){tram.tick(5.75);return}
 reveal=true
 streamBed(tram.body.position)
 wakeScreen.hidden=false
 document.body?.setAttribute('data-wake','yes')
}
function endReveal(){
 if(intro.active()){intro.skip();return}
 if(!reveal)return
 const replay=resumeAge!==null
 if(replay){tram.seek(resumeAge);resumeAge=null}
 else tram.tick(max(0,5.75-tram.age))
 reveal=false
 wakeScreen.hidden=true
 document.body?.removeAttribute('data-wake')
 if(!replay)notice('Submarine online · Follow the marker to ride · +300 bonus',4)
}
wakeScreen.onclick=endReveal
function revealFrame(dt){
 uniforms.sight.value.set(0,0)
 const before=tram.age
 tram.tick(dt)
 const t=tram.age
 if(t>=5.75){endReveal();return}
 const p=tram.body.position
 const phase=t<.54?0:t<2.06?1:2
 setP('wakeText',['Blue Channel','Beacon online','All systems ready'][phase])
 for(const [i,at] of [.54,1.05,1.31,1.57,2.06,3.4].entries()){
  if(before<at&&t>=at)sound.beacon(i)
 }
 // Fit the long hull in portrait as well as wide landscape.
 const span=max(1,.53/cam.aspect)
 cam.position.copy(p).add(V((11.5-t*.6)*span,3.4*span,(-7-t*.69)*span))
 cam.lookAt(p);cam.updateMatrixWorld()
 under=true;uniforms.wet.value=1;uniforms.clock.value=time+t
 uniforms.lit.value=0
 $('light').style.opacity=.75
 for(let i=0;i<bubbles.length;i++){
  const b=bubbles[i].m;bubbles[i].birth=-6
  const u=(t-1.93-i*.067)%1.96
  b.visible=u>=0&&t>1.93+i*.067
  if(!b.visible)continue
  b.position.set(p.x-2.9+.44*sin(i*5+u),p.y+.27+u*2.64,p.z+(i%2?1:-1)*(.8+.32*u)+.19*cos(i))
  b.quaternion.copy(cam.quaternion)
  b.scale.setScalar((.035+.044*(i%3))*(1-u/2))
 }
 weather()
 if(gl)hardware()
 else{scene.updateMatrixWorld();software()}
}

const renderer=createRenderer({
 gl,gpu,cpu,scene,cam,uniforms,water,seabedTiles,pearls,landscape,heroBody,heroFur,
 towerMaterial,grainMap,undercoat,ripples,deck,pier,ferry,cutters,boards,otter,family,
 bottomDepth,glints
})
function hardware(focus){renderer.hardware({W,H,time,under,focus})}
function software(focus){renderer.software({W,H,time,under,frame,zbuf,focus})}

const studio=photoMode({$,settings:prefs,cam,pos,floor,canvas,sky,clear:clearControls,
 subject:()=>living.photo(pos,cam.aspect)??cove.photo(pos,cam.aspect),
 motion:()=>portraitMotion({otter,head,chin,tail,limbs,eyes,
  resting:roll>.9,braced:!!pair||riding||tram.aboard||stats.holding}),
 ready:()=>!dialog.open&&!reveal&&!sequence&&!intro.active(),
 paint(angle,focus){
  const prior=under,wet=uniforms.wet.value,sight=uniforms.sight.value.clone()
  uniforms.sight.value.set(0,0)
  const height=cam.position.y-tideLevel(cam.position.x,cam.position.z,time)
  under=height<0
  uniforms.wet.value=immersion(height)
  pools.tick(cam.position,time)
  living.tick(cam.position,time)
  drain.tick(cam.position,time)
  giantsWest.tick(cam.position,time,false)
  waterfrontCity.tick(cam.position,time)
  dust.visible=under
  try{
   // The free camera can dive while the otter stays on the surface.
   current.draw(cam.position,time,under)
   diveLife(pos,time,under,cam.position,true)
   weather(angle)
   if(gl)hardware(focus)
   else{scene.updateMatrixWorld();software(focus)}
  }finally{
   under=prior;dust.visible=prior;uniforms.wet.value=wet;uniforms.sight.value.copy(sight)
  }
 }
})
studio.addEventListener('close',renderer.releaseLens)
// Use the live rig and the same water, island and sky as play. Only the
// presentation transforms change, so a replay can return to a moving ride.
let restoreArrival
const intro=opening({$,read:readText,write:writeText,
 start(){
  clearControls()
  if(!rack)rack=nagiShore({Shape,coast,beam,port})
  const objects=new Set([cam,dust,rack,...port.villagers.flatMap(a=>[a.body,...a.arms]),...family.flatMap(o=>[o.root,o.distant])])
  otter.traverse(m=>objects.add(m))
  const saved=[...objects].map(o=>[o,o.visible,o.position.clone(),o.quaternion.clone(),o.scale.clone()])
  const {clock,wet,sight}=uniforms
  const previous=[clock.value,wet.value,sight.value.clone()]
  const submerged=under,light=$('light').style.opacity
  restoreArrival=()=>{
   for(const [o,visible,p,q,s] of saved){
    o.visible=visible;o.position.copy(p);o.quaternion.copy(q);o.scale.copy(s)
   }
   cam.updateMatrixWorld()
   clock.value=previous[0];wet.value=previous[1];sight.value.copy(previous[2])
   under=submerged;$('light').style.opacity=light
   clearControls()
  }
  for(const child of otter.children.slice(originalParts))child.visible=false
  rack.visible=dust.visible=under=false
  $('light').style.opacity=0
  uniforms.wet.value=0
  uniforms.sight.value.set(0,0)
 },
 restore(){restoreArrival();restoreArrival=null},
 draw(shot,t){
  const {x,z,n,az,range,height,aim,targetX=x}=shot
  const clock=time
  time=t
  try{
   for(const a of port.villagers){
    a.body.visible=true
    a.body.position.set(a.x,a.y,a.z)
    a.body.rotation.set(0,0,0)
    if(a.style==='elder')a.arms[0].rotation.x=-1.1-.38*sin(t*4)
   }
   const swimming=n===1||n===2,stroke=sin(t*(swimming?6:2.4))
   const y=wave(x,z)
   otter.position.set(x,y+.014*stroke,z)
   otter.rotation.set(.064+.033*stroke,shot.yaw,.053*sin(2.1*t),'YXZ')
   head.position.set(0,.104+.009*sin(t*3),-.425)
   head.rotation.set(.045+.095*sin(1.56*t),.19*sin(1.89*t),.063*sin(t*2))
   tail.rotation.set(.12+.09*stroke,.13*sin(t*3),0)
   chin.rotation.x=-.038*(1+sin(t*3))
   for(const eye of eyes)eye.scale.y=clamp(abs(t%4.7-3.1)*10,.065,1)
   for(const {limb,d,back} of limbs){
    limb.rotation.set(back?.16+.26*d*stroke:.62+.32*stroke,d*(back?.26:.46)+.22*stroke,0)
   }
   family.forEach((o,i)=>{
    o.root.visible=n===4&&i<3
    o.distant.visible=false
    if(o.root.visible){
     o.root.position.set(-2.2+[-.81,.88,1.61][i],.035*sin(2*t+i),[5.83,5.42,4.97][i])
     o.root.rotation.set(.03,PI+.25*(i-1),.06*sin(t+i))
    }
   })
   const distance=range*max(1,(n===1?.76:.51)/cam.aspect)
   cam.position.set(targetX+distance*sin(az),height,z+distance*cos(az))
   cam.lookAt(targetX,aim,z);cam.updateMatrixWorld()
   uniforms.clock.value=t
   ocean(otter.position,shot.yaw,swimming?1.4:.35)
   weather(az)
   if(gl)hardware()
   else{scene.updateMatrixWorld();software()}
  }finally{time=clock}
 }
})
$('replayArrival').onclick=()=>{
 if(reveal||sequence||intro.active())return
 dialog.close()
 intro.play()
}

const animate=createFrameLoop({
 revealing:()=>!!reveal||intro.active(),
 revealFrame:dt=>intro.active()?intro.frame(dt):revealFrame(dt),
 paused:()=>dialog.open||studio.open,
 balanceFrameTime,
 bursting:()=>sprinting&&time-dashAt<dashDuration,
 boarding:()=>!!riding,
 advance(dt,pose){
  time+=dt
  update(dt,pose)
 },
 draw(dt){
  wildlife()
  if(!under)diveLife.prepare(pos,cam.position)
  presentEntry();showBurst();exhale(dt);surf.draw(time,cam);ocean();weather()
  dust.visible=under
  dust.position.set(Math.round(pos.x/6)*6,0,Math.round(pos.z/6)*6)
  dust.position.y=.15*sin(time*.5)+min(0,cam.position.y+11)
  if(gl)hardware()
  else{scene.updateMatrixWorld();software()}
 }
})
language(catalogue)
requestAnimationFrame(ms=>{
 if(intro.firstRun()&&!reduceMotion?.matches&&!new URLSearchParams(location.search).has('scene')&&!dialog.open&&!studio.open)intro.play()
 animate(ms)
})
