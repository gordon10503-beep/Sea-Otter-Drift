import {ease,mix} from './math.js?v=83'

const {PI,sin,cos,min,max,exp,hypot}=Math
const iron=0x223542,wire=0x526660,brass=0xc18436,teal=0x266984,cream=0xffe6be,
      gold=0xffaf23,rust=0x9d3c22,cedar=0xa86638,rope=0xd99d56,red=0xed4826
const sides=[-1,1],base=-.6,top=.39,front=-.145,back=-1.515,mid=(front+back)/2

// The roof stays rigid as the sides concertina. Each fishery has a
// different entrance, from a slatted cedar ridge to a brass sampling hood.
function roof({beam,tint},g,id,rail){
 const deep=id==='deepPot',wood=id==='inletPot'
 for(const d of sides){
  g.box(d,top,mid,.094,.084,1.46,rail)
  if(!wood)g.box(d,top,mid,.102,.035,.54,deep?brass:rust)
 }
 for(const z of [front,back])g.box(0,top,z,2.09,.085,.084,rail)
 if(wood){
  g.box(0,.785,mid,.116,.09,1.55,0x603226)
  for(const d of sides)for(let j=0;j<=8;j++){
   const z=mix(front,back,j/8)
   g.box(.5*d,.592,z,1.09,.058,.094,tint(cedar,.82+.22*sin(j*5+d)),0,-d*.381)
   g.box(d,.397,z,.108,.098,.044,rope)
  }
  for(let j=-3;j<=3;j++){
   const h=.353-.086*Math.abs(j)
   g.box(j*.22,top+h/2,front,.045,h,.055,cedar)
   g.box(j*.22,top+h/2,back,.045,h,.055,cedar)
  }
 }else if(deep){
  // Barrel vault with three brass ribs, a needle gauge and lamp guards.
  for(let i=0;i<=12;i++){
   const a=i*PI/12,x=cos(a),y=top+.32*sin(a)
   g.box(x,y,mid,.04,.04,1.37,i%3?wire:teal)
   if(!i)continue
   const b=a-PI/12
   for(const z of [front,mid,back])beam(g,[cos(b),top+.32*sin(b),z],[x,y,z],.043,brass)
  }
  beam(g,[0,.618,-.56],[0,.618,-.087],.179,teal)
  beam(g,[0,.618,-.09],[0,.618,-.047],.152,brass)
  beam(g,[0,.618,-.05],[0,.618,-.024],.119,cream)
  beam(g,[.023,.597,-.013],[-.071,.679,-.013],.013,rust)
  for(const d of sides){
   g.box(.462*d,.495,front,.188,.084,.109,iron)
   g.box(.462*d,.495,-.076,.137,.042,.04,0x67efff)
  }
 }else{
  // A salt-crusted red hoop and a narrowing throat in the crab net.
  for(let i=0;i<20;i++){
   const point=(k,r)=>[.56*r*cos(k*PI/10),r===1?.681:.26,mid+.399*r*sin(k*PI/10)]
   const a=point(i,1),b=point(i,.51)
   beam(g,a,point(i+1,1),.04,i%5?rust:cream)
   beam(g,a,b,.012,rope)
   beam(g,b,point(i+1,.51),.015,iron)
   const k=1/max(Math.abs(a[0]),Math.abs((a[2]-mid)/.685))
   beam(g,a,[a[0]*k,top,mid+(a[2]-mid)*k],i%5?.014:.035,i%5?wire:red)
  }
 }
 // A short knotted rope still holds each scraped, striped cork.
 for(const d of sides){
  const x=d*.948,z=mid+d*.332,y=d<0?.714:.64
  beam(g,[d,top,z],[x,y,z],.021,rope)
  g.pole(x,y,z,.092,.206,rope,.071,8)
  if(wood){
   // The three painted rings on the floats in Jo's inlet.
   for(let j=-1;j<=1;j++)g.pole(x,y+j*.063,z,.088-j*.006,.034,j?red:cream,.085-j*.006,8)
  }else g.pole(x,y-.018,z,.093,.077,d<0?red:cream,.088,8)
  g.pole(x,y+.108,z,.033,.063,iron,.028,6)
 }
}

function frame({beam,tint,floor},site,bed,net,gate,rail){
 const wood=site.id==='inletPot'
 for(const z of [front,back]){
  bed.box(0,base,z,2.11,.078,.121,rail)
  for(const d of sides){
   const y=floor(site.x+d,site.z+z)-site.y-.08
   bed.box(d,(base+y)/2,z,.118,base-y,.122,rail)
   bed.box(d,base,z,.151,.128,.155,iron)
   net.box(d,(top+base)/2,z,.083,top-base,.08,rail)
   for(const h of [top-.109,base+.116])net.box(d,h,z,.096,.064,.104,wood?rope:brass)
  }
 }
 for(let i=-5;i<=5;i++)bed.box(i*.2,base,mid,wood?.088:.039,.046,1.37,rail)
 // Colonies cling to the seaward rail, leaving the hinges free.
 for(const x of [-.57,.29,.631])for(let i=0;i<4;i++){
  const r=.023+.017*(1+sin(5*x+1.72*i)),u=x+.06*i
  const z=front+.058+.013*cos(5*i)
  bed.pole(u,base+.009,z,r,r*1.41,i%2?0x9288a6:0xc4a388,r*.56,6)
  bed.pole(u,base+.009+r*.72,z,r*.27,.009,iron,r*.27,6)
 }
 for(const d of sides){
  for(let i=1;i<8;i++){
   const z=mix(front,back,i/8)
   net.box(d,-.105,z,.027,.99,wood?.071:.026,tint(rail,1+.2*cos(i+d)))
  }
  for(const h of [-.37,-.11,.15])net.box(d,h,mid,.033,.028,1.37,wood?rope:wire)
  beam(net,[d,base,front],[d,top,back],.024,wood?rope:rust)
  bed.box(d,base,mid,.085,.073,1.37,rail)
  beam(bed,[d*.694,base,front],[d*.859,base,front],.068,brass)
  gate.box(d*.916,-.105,front,.06,.967,.064,rail)
 }
 for(const g of [net,gate]){
  const z=g===gate?front:back
  for(const h of [-.354,-.084,.153,.347])g.box(0,h,z,1.88,h===.347?.051:.022,.026,wood?rope:wire)
  if(site.id==='wreckPot'){
   for(const d of sides)for(let i=-2;i<=2;i++){
    const x=i*.36
    beam(g,[x,base,z],[x+.215*d,.347,z],.012,wire)
   }
  }else for(let i=-4;i<=4;i++)g.box(i*.195,-.12,z,wood?.048:.021,.965,.032,rail)
 }
 gate.box(0,0,-.088,.539,.465,.102,iron)
 gate.box(0,0,-.031,.47,.393,.062,gold)
 if(site.id==='deepPot'){
  // Porcelain count tag with two struck-out lines.
  gate.box(-.656,.151,-.12,.294,.181,.025,cream)
  for(const y of [.098,.154,.205])gate.box(-.664,y,-.105,.19,.014,.009,teal)
  gate.box(-.654,.176,-.099,.252,.015,.01,rust,0,.27)
 }
 for(const d of sides)for(const k of sides)beam(gate,[d*.184,k*.143,0],[d*.184,k*.143,.025],.023,rust)
}

// Each fish faces +X. Keep the whole school in one reusable vertex buffer,
// flexing the forked tails as the fish dart through the opened gate.
function school({Shape},root,id){
 const g=new Shape(),starts=[]
 const backColour=id==='inletPot'?0x297d80:id==='deepPot'?0x626fd9:0xb74521
 for(let i=0;i<5;i++){
  starts.push(g.p.length)
  g.ball(0,0,0,.182,.079,.05,cream,0,0,0,7)
  g.ball(-.008,.032,0,.167,.057,.049,backColour,0,0,0,7)
  for(const d of sides){
   g.ball(.118,.015,d*.038,.016,.017,.009,iron,0,0,0,5)
   g.tri([-.119,0,0],[-.257,d*.089,0],[-.217,0,.011],gold)
   g.tri([.051,.013,.042*d],[-.054,-.046,.084*d],[-.028,.01,.049*d],gold)
  }
  g.tri([.039,.071,0],[-.078,.131,0],[-.117,.054,0],backColour)
 }
 starts.push(g.p.length)
 const fish=g.mesh(root),attr=fish.geometry.attributes.position,p=attr.array,rest=p.slice()
 fish.name='school'
 // Both renderers must include the full orbit, even if the first
 // frame was drawn in the confined pose.
 fish.geometry.computeBoundingSphere()
 fish.geometry.boundingSphere.radius=3.7
 return (time,released,age,near)=>{
  fish.visible=near
  if(!near)return
  for(let i=0;i<5;i++){
   const phase=i*2.4,t=time*1.98+phase
   // Recoil from the swinging grille. Rise only once through the doorway.
   const start=age-.39-i*.061
   const recoil=released?ease(age/.23):0,dash=released?ease(start/.68):0
   const rise=released?ease((start-.42)/.37):0,roam=released?ease((start-.73)/1.25):0
   const a=time*.91-i*.35,r=1.83+.24*sin(phase)
   const x=mix(mix(.624*sin(t),.318*(i-2),dash),r*sin(a),roam)
   const h=mix(.046-.081*i,.13-.056*i,recoil)+.084*cos(t)
   const y=mix(mix(h,.37+.127*i,rise),1.35+.24*cos(a*2+phase),roam)
   const z=mix(mix(mid-.22*recoil+(.307-.14*recoil)*cos(t),1.21+.13*i,dash),mid+r*cos(a),roam)
   const dx=mix(.624*cos(t)*(1-dash),cos(a),roam),dz=mix(mix(-.307*sin(t),1,dash),-sin(a),roam)
   const len=hypot(dx,dz)||1,c=dx/len,s=-dz/len,size=.79+.067*i
   const flick=.32*sin(time*14+phase)
   for(let j=starts[i];j<starts[i+1];j+=3){
    const u=rest[j]*size,v=rest[j+2]*size+max(0,-u)*flick
    p[j]=x+c*u+s*v
    p[j+1]=y+rest[j+1]*size
    p[j+2]=z-s*u+c*v
   }
  }
  attr.needsUpdate=true
 }
}

export function buildPot(kit,site){
 const {Shape,scene,group,beam,coast}=kit
 const root=group(scene,site.x,site.y,site.z)
 const bed=new Shape(),net=new Shape(),gate=new Shape(),lid=new Shape()
 const rail=site.id==='inletPot'?cedar:site.id==='deepPot'?teal:rust
 frame(kit,site,bed,net,gate,rail)
 roof(kit,lid,site.id,rail)
 bed.mesh(root)
 const mesh=net.mesh(root),door=gate.mesh(root),hood=lid.mesh(root)
 door.name='grille'
 hood.name='lid'
 mesh.geometry.translate(0,-base,0)
 mesh.position.y=base
 door.geometry.translate(0,-base,-front)
 door.position.set(0,base,front)
 const split=new Shape()
 const path=[[-.082,.194,.01],[.034,.048,.01],[-.031,-.027,.01],[.092,-.192,.01]]
 for(let i=1;i<path.length;i++)beam(split,path[i-1],path[i],.018,iron)
 beam(split,path[1],[.137,.088,.011],.011,iron)
 const crack=split.mesh(door)
 crack.position.set(0,-base,-front)
 const air=new Shape()
 for(let i=0;i<18;i++){
  const r=.018+.014*(1+cos(3*i))
  air.ball(.68*sin(i*2.4),.69*cos(i*1.88),.28*sin(i*3),r,r,r,0xb4f4ff,0,0,0,5)
 }
 const bubbles=air.mesh(root),swim=school(kit,root,site.id)
 root.traverse(m=>{
  if(!m.isMesh)return
  m.userData.submerged=true
  m.layers.set(1)
 })
 // A simple closed hull prevents swimming through the mesh and keeps
 // every strand of netting out of the camera and patrol collision grid.
 const hull=new Shape()
 hull.box(0,-.075,mid,2.066,1.13,1.43,iron)
 hull.box(0,.561,mid,1.21,.238,1.32,iron)
 hull.box(0,0,-.07,.53,.46,.14,iron)
 const batch=coast.add(hull,'wreck',0,hull.i.length,site.x,site.y,site.z)
 function tick(time,count,lastHit,p){
  const released=count>=site.hits
  if(batch.active===released){
   batch.active=!released
   coast.revision++
  }
  const distance=(p.x-site.x)**2+(p.y-site.y)**2+(p.z-site.z)**2
  root.visible=distance<66**2
  if(!root.visible)return
  const age=count&&Number.isFinite(lastHit)?max(0,time-lastHit):Infinity
  const damage=min(1,count/site.hits)
  const kick=age<1?sin(age*28)*exp(-5*age):0
  const open=released?ease(age/.46):0,fall=released?ease((age-1.05)/.61):0
  const bounce=released&&age>1.66&&age<2.15?.037*sin((age-1.66)*PI/.49):0
  door.rotation.x=-1.51*open-(.052*damage+.094*kick)*(1-open)
  crack.scale.set(.53+.7*damage,.52+.46*damage,1)
  mesh.scale.y=1-.817*fall+bounce
  hood.position.y=(top-base)*(mesh.scale.y-1)
  hood.rotation.z=.036*kick+.053*fall
  const u=age/(released?1.46:.54)
  bubbles.visible=u<1
  if(bubbles.visible){
   const spread=(released?1:.52)*sin(u*PI)
   bubbles.position.set(.11*sin(5*u),(released?2.7:1.02)*u,.029+.16*u)
   bubbles.scale.set(spread,.82*spread,spread)
  }
  swim(time,released,age,distance<26**2)
 }
 tick(0,0,null,site)
 return {tick}
}
