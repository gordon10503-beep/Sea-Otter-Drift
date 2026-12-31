import {readSave,writeSave} from './saves.js?v=82'
import {ease,V} from './math.js?v=83'

export const shoreSites=[
 {id:'net',name:'Star Garden',x:123,z:69},
 {id:'bird',name:'Puffin Rock',x:-113,z:-80}
]
const {PI,sin,cos,hypot,max,min}=Math,turn=2*PI
const iron=0x324959,rope=0xae8763,white=0xffefd1,red=0xdd5137,gold=0xffb23c

// The discarded seine rolls up onto the yard's old wooden spindle.
function garden({Shape,beam,floor},s){
 const {x,y,z}=s,frame=new Shape(),web=new Shape(),bed=new Shape(),flowers=new Shape()
 for(const d of [-1,1]){
  const a=x+2.65*d,h=floor(a,z)
  frame.pole(a,(h+y+3)/2,z,.18,y+3-h+.6,0x754532)
  for(const b of [1.04,2.45,2.68])frame.pole(a,y+b,z,.206,.12,iron)
  frame.ball(a,y+3.24,z,.23,.21,.23,gold)
  beam(frame,[a,h+.2,z],[a,y+1.03,z],.1,rope)
 }
 beam(frame,[x-2.8,y+2.55,z],[x+2.8,y+2.55,z],.16,0x966238)
 for(let i=0;i<=16;i++){
  const u=(i-8)*.32
  beam(web,[u,0,0],[u,-2.33,.33],.024,0x63817a)
  if(i%2===0)web.ball(u,-2.33,.33,.112,.17,.12,i===8?gold:red)
 }
 for(let j=0;j<9;j++)beam(web,[-2.56,-j*.291,j*.041],[2.56,-j*.291,j*.041],.023,0x487172)
 const net=web.mesh()
 net.position.set(x,y+2.55,z)
 const handle=new Shape()
 for(let i=0;i<4;i++){
  const a=i*PI/2
  beam(handle,[0,0,0],[.61*cos(a),.61*sin(a),0],.06,rope)
 }
 handle.pole(0,0,0,.11,.3,gold)
 const spool=handle.mesh()
 spool.position.set(x+2.68,y+2.55,z+.26)
 // Uneven stone beds with radiating, tapered arms and rows of pale bumps.
 for(let i=0;i<7;i++){
  const a=x+2.35*cos(i*2.39),b=z-1.7+1.42*sin(i*2.39),h=floor(a,b)
  const r=.61+.19*sin(i*3.4)
  bed.ball(a,h-.06,b,r*1.3,r*.82,r,0x4a6870)
  if(i===3)s.focus=V(a,h+r*.82,b)
  const top=h+r*.82-.065,c=[0xe6713b,0xd46582,0xe7974e][i%3]
  bed.ball(a,top,b,r*.24,.088,r*.24,c)
  for(let k=0;k<5;k++){
   const q=k*turn/5+i*.5
   bed.grid(6,6,(u,v)=>{
    const w=r*(.135*(1-v)+.012),l=r*(.09+.72*v),t=turn*u
    return [a+l*cos(q)-w*sin(q)*cos(t),top+.024+w*sin(t)-r*.24*v*v,
     b+l*sin(q)+w*cos(q)*cos(t),c]
   })
   for(let j=1;j<=3;j++){
    const l=r*(.16+j*.13)
    bed.ball(a+l*cos(q),top+.127-.022*j*j*.42,b+l*sin(q),.026,.024,.026,white,0,0,0,6)
   }
  }
 }
 for(let j=0;j<22;j++){
  const a=(j-10)*.26,b=-3.81+.54*sin(j*2.7),h=floor(x+a,z+b)-y
  bed.pole(x+a,y+h+.04,z+b,.135,.52,0xb66a5b,.11,8)
  for(let i=0;i<10;i++){
   const t=turn*i/10
   const end=[a+.19*sin(t),h+.52+.14*sin(i+j),b+.19*cos(t)]
   beam(flowers,[a,h+.27,b],end,.04,j%2?0xf58671:0xfcb08b)
   flowers.ball(...end,.053,.057,.053,0xffe3c1,0,0,0,6)
  }
 }
 frame.mesh();bed.mesh()
 const fan=flowers.mesh()
 fan.position.set(x,y,z)
 return (t,age,called)=>{
  const u=ease(age/2.6)
  net.scale.y=net.scale.z=1-.965*u
  spool.rotation.z=u*turn*2
  fan.visible=age>1.2
  const open=ease((age-1.2)/3)*(1-.65*sin(PI*min(1,called/2)))
  // Raise the whole crown out of its tubes without changing the terrain.
  fan.position.y=y-.31*(1-open)
 }
}

function puffin({Shape,beam,group}){
 const body=group(),g=new Shape(),black=0x1d2b39
 g.ball(0,0,0,.205,.218,.366,black,-.18)
 g.ball(0,.226,.195,.18,.188,.182,black)
 g.ball(0,-.028,-.304,.14,.057,.142,black,.22)
 const wings=[]
 for(const d of [-1,1]){
  g.ball(.118*d,.222,.255,.074,.135,.12,white)
  g.ball(.171*d,.252,.308,.022,.024,.022,0x132132)
  g.ball(.189*d,.26,.316,.006,.007,.007,white)
  // Golden breeding plumes and a deep, striped triangular bill.
  for(let j=0;j<4;j++){
   beam(g,[d*.151,.31-j*.009,.25],[d*(.224-j*.01),.33-j*.015,.045],.014,0xffd986)
   beam(g,[d*(.224-j*.01),.33-j*.015,.045],[d*.18,.21-j*.018,-.036],.011,0xf4bc51)
  }
  g.ball(.105*d,-.114,-.32,.064,.025,.112,0xe66227,.03)
  const wing=new Shape()
  wing.grid(10,12,(u,v)=>[d*(.135+.35*v),.046*sin(turn*u)*(1-v),.14*cos(turn*u)*(1-v*v)-.16*v*v,black])
  wings.push(wing.mesh(body))
 }
 g.grid(12,9,(u,v,i,j)=>[.081*sin(turn*u)*(1-v),.197+.128*cos(turn*u)*(1-v*v)-.055*v,.31+.248*v,
  j<2?0x48565c:j===2||j===6?gold:0xed5527])
 g.mesh(body)
 const prey=new Shape()
 prey.ball(0,0,0,.16,.033,.037,0xd1edf7)
 prey.tri([-.13,0,0],[-.215,.055,0],[-.215,-.055,0],0x97c6de)
 prey.ball(.118,.012,.028,.012,.012,.012,black)
 const fish=prey.mesh(body)
 fish.position.set(0,.105,.49)
 return (s,t,age)=>{
  s.bird=body
  const u=age%22,down=ease((u-1)/6),up=ease((u-8)/6)
  const dive=down-up,a=turn*(down+up)*.5
  body.position.set(s.x+2.1*cos(a),.073+.042*sin(t*2.1)+(s.y+2.6)*dive,s.z+1.65+1.22*sin(a))
  body.rotation.set(.94*sin(a),-a+.29*sin(2*t),.09*sin(t*2),'YXZ')
  wings.forEach((w,i)=>w.rotation.z=(i?1:-1)*(-.54+dive*(.54+.85*sin(t*10))))
  fish.visible=u>7&&u<17
 }
}

function rock(kit,s){
 const {Shape,beam,floor}=kit,{x,y,z}=s
 const g=new Shape(),float=new Shape(),cord=new Shape()
 // Listening buoy, its mooring and the broken anchor block below.
 g.box(x,y,z,2.7,1.34,1.94,0x626966,.21)
 g.box(x,y+.74,z,1.28,.26,1.24,iron,.21)
 beam(g,[x,y+.8,z],[x,-.47,z],.036,rope)
 for(let j=0;j<5;j++)g.pole(x,y+1.35+2*j,z,.088,.26,gold)
 for(let i=0;i<21;i++){
  const q=i*2.4,r=1.8+.76*sin(i),a=x+r*cos(q),b=z+r*sin(q),h=floor(a,b)
  g.ball(a,h-.11,b,.63,.57,.57,0x3a5056,.3,i)
  for(let k=0;k<6;k++){
   const l=k*1.047
   g.ball(a+.29*sin(l),h+.345,b+.25*cos(l),.085,.14,.135,k%2?0x84614d:0x344654,.4,l)
  }
 }
 for(let k=0;k<12;k++){
  const i=k*PI/6,j=(k+1)*PI/6
  beam(cord,[.8*cos(i),-.11+.12*sin(i*3),.8*sin(i)],[.8*cos(j),-.11+.12*sin(j*3),.8*sin(j)],.05,rope)
 }
 g.mesh()
 float.pole(0,0,0,.62,.4,red,.49)
 float.pole(0,.25,0,.49,.16,white,.42)
 float.pole(0,.56,0,.33,.51,red,.16)
 float.pole(0,.98,0,.062,.49,iron)
 float.ball(0,1.25,0,.14,.18,.14,[2,1.32,.22])
 const buoy=float.mesh(),line=cord.mesh(),bird=puffin(kit)
 return (t,age)=>{
  const sway=.06*sin(t*1.89)
  buoy.position.set(x,sway,z);buoy.rotation.z=sway
  line.position.copy(buoy.position)
  line.visible=age<1.5
  line.scale.setScalar(1-.95*ease(age/1.5))
  bird(s,t,Number.isFinite(age)?max(0,age-1):t%4*.12)
 }
}

const slot='otter-coastlines-v1'
export function coastlines({makeKit,notice,sound,read=readSave,write=writeSave}){
 const saved=read(slot),future=saved?.version>1
 const done=new Set(saved?.version===1&&Array.isArray(saved.done)?saved.done.filter(id=>typeof id==='string'):[])
 const sites=shoreSites.map(s=>({...s,since:done.has(s.id)?-Infinity:null,called:-Infinity}))
 const range=(s,p)=>hypot(p.x-s.x,p.z-s.z)
 function tick(p,t){
  for(const s of sites){
   const d=range(s,p)
   if(!s.root&&d<80){
    const kit=makeKit()
    s.root=kit.scene
    s.y=kit.floor(s.x,s.z)
    s.pose=s.id==='net'?garden(kit,s):rock(kit,s)
   }
   if(!s.root||!(s.root.visible=d<72))continue
   const age=s.since===null?-1:s.since===-Infinity?100+t:t-s.since
   s.pose(t,age,t-s.called)
  }
 }
 function nearby(p){
  return sites.find(s=>{
   if(!s.root)return false
   if(s.id==='bird')return hypot(range(s,p),p.y)<2.6
   const z=s.since===null?s.z:s.z-3.2
   return hypot(p.x-s.x,p.z-z,p.y-s.y-1.2)<3.35
  })
 }
 function prompt(p,t){
  const s=nearby(p)
  if(!s)return
  if(s.since===null)return s.id==='net'?'Roll up net':'Untangle buoy'
  if(t-s.since>4&&t-s.called>4&&s.id==='net')return 'Wave at anemones'
 }
 function perform(p,t){
  const s=nearby(p)
  if(!prompt(p,t))return false
  if(s.since!==null){
   s.called=t;sound.bubble()
   notice('They tuck in their tentacles, then open again.',3)
   return true
  }
  s.since=t;done.add(s.id)
  if(!future)write(slot,{version:1,done:[...done]})
  if(s.id==='net'){
   sound.salvage(1)
   notice('The old fishing net rolls away. Look behind it!',3)
  }else{
   sound.bubble();sound.collect()
   notice('The line is clear. Dive with the puffin!',3)
  }
  return true
 }
 function hint(p){
  const s=sites.find(q=>range(q,p)<9)
  if(!s)return
  if(s.id==='net'&&p.y> -10)return 'Star Garden · Dive to 14 m'
  if(s.id==='bird'&&s.since===null)return 'Swim to the red buoy at the surface'
 }
 // Freeze a framing point, leaving normal game and free-camera steering alone.
 function photo(p,aspect){
  const [garden,rock]=sites,scale=aspect<.83?1.47:1
  if(rock.bird&&range(rock,p)<8&&Math.abs(rock.bird.position.y-p.y)<5){
   const point=rock.bird.position.clone()
   point.y+=.13
   const offset=V(1.24,.37,1.1).applyAxisAngle(V(0,1,0),rock.bird.rotation.y)
   return {label:'Puffin',point,offset:offset.multiplyScalar(scale)}
  }
  if(garden.focus&&garden.since!==null&&range(garden,p)<8&&p.y< -9){
   return {label:'Sea star',point:garden.focus.clone(),offset:V(1.05,1.52,.15).multiplyScalar(scale)}
  }
 }
 return {tick,prompt,perform,hint,photo,location:p=>sites.find(s=>range(s,p)<8)?.name}
}
