import {ease} from './math.js?v=83'

export const cityPin=['Pacific City',100,-121]
export const cityFittings=[
 {id:'cityFender',design:'bridgeFender',name:'Market fender',x:89,y:.18,z:-102.38,hits:6,kind:'wood',region:'city'},
 {id:'cityDavit',design:'cedarJib',name:'Mail davit',x:108,y:.18,z:-102.45,hits:8,kind:'wood',region:'city'}
]
const {sin,cos,abs,hypot,PI}=Math
const navy=0x20354a,teal=0x26757b,cream=0xffe5ba,brick=0xb44b36,steel=0x658494,
 rust=0x983927,gold=0xffb136,glass=0x367190,light=[1.7,1.25,.54],rubber=0x17212f
const sides=[-1,1]

// Four pile-supported quays, with the deep water underneath left open.
function district({Shape,beam,T,coast,floor},x,z,id){
 const shell=new Shape(),g=new Shape(),trim=new Shape()
 const box=(a,b,c,w,h,l,color)=>g.box(x+a,b,z+c,w,h,l,color)
 const post=(a,b,c,r,h,color)=>g.pole(x+a,b,z+c,r,h,color)
 const rail=(a,b,c,u,v,w,r,col)=>beam(g,[x+a,b,z+c],[x+u,v,z+w],r,col)
 const wall=[brick,cream,teal,steel][id]
 shell.box(x,.91,z,14,.46,14,navy)
 box(0,1.18,0,14.12,.14,14.12,0xb4a49a)
 for(const d of sides){
  for(const k of [-6,-2,2,6]){
   const a=x+k,c=z+d*6,y=floor(a,c)-.6
   shell.pole(a,(y+.8)/2,c,.33,.8-y,0x4a3835,.29)
   for(const b of [-1.2,.38])g.pole(a,b,c,.36,.15,steel)
   if(k<6)rail(k,-1.7,d*6,k+4,.68,d*6,.092,0x704332)
   if(d===1&&abs(k)===2)continue
   g.geom(new T.TorusGeometry(.31,.105,6,16),a,.56,z+d*7.03,rubber)
   rail(k,.83,d*7,k+.24,1.25,d*6.73,.027,cream)
   post(k,1.43,d*6.61,.111,.42,navy)
   post(k,1.65,d*6.61,.148,.08,gold)
  }
  for(let j=-6;j<=6;j+=2){
   post(d*6.78,1.63,j,.042,.82,steel)
   box(d*7,.9,j,.12,.33,1,j%4?gold:navy)
  }
  rail(d*6.78,2, -6,d*6.78,2,6,.043,cream)
  for(const j of [-5,5]){
   post(d*6,2.55,j,.078,2.66,navy)
   post(d*6,3.96,j,.17,.45,light)
   post(d*6,4.24,j,.24,.11,navy)
  }
  // Mussels and ribbon kelp hang below the old timber braces.
  for(const k of [-6,-2,2,6]){
   for(let j=0;j<18;j++){
    const a=j*2.4+k,u=x+k+.313*cos(a),v=z+d*6+.313*sin(a)
    const y=-.47-1.81*(j/18)**2
    trim.ball(u,y,v,.073,.136,.081,j%3?0x26233a:0x434361,.45,a,.21,5)
   }
   for(let j=0;j<4;j++){
    trim.grid(1,7,(s,t)=>[x+k+.32*sin(j)+(s-.5)*.12+.42*t*t,-.51-t*(1.76+.82*sin(j+k)),z+d*6+.32*cos(j)+.11*sin(j+8*t),j%2?0x8b8631:0x428058])
   }
  }
  // Face the ladders into the canal.
  const side=x<100?1:-1
  rail(7.11*side,-.8,d*.32,7.11*side,1.68,d*.32,.043,gold)
 }
 for(let i=0;i<8;i++)rail(Math.sign(100-x)*7.12,i*.29-.68,-.32,Math.sign(100-x)*7.12,i*.29-.68,.32,.04,cream)
 // A clock market, a terraced hotel, a warehouse and a stepped office tower.
 const levels=[2,5,3,9][id],w=[10.8,9,7.6,10.3][id],cx=id===2?-1.5:0
 for(let n=0;n<levels;n++){
  const y=1.25+n*2.58,span=w-(id===3?Math.floor(n/3)*1.55:id===1&&n>2?1.5:0)
  const depth=id===2?7:span*.83
  shell.box(x+cx,y+1.29,z,span,2.58,depth,wall)
  box(cx,y+2.51,0,span+.25,.16,depth+.25,id===1?navy:cream)
  for(const d of sides){
   for(let k=-2;k<=2;k++){
    const offset=k*span*.19,door=!n&&!k
    const col=door?navy:(n*5+k+d+id)%4===0?light:glass
    const sy=door?1.09:1.38,h=door?2.16:1.54
    const pane=span*.146
    box(cx+offset,y+sy,d*(depth/2+.035),pane,h,.087,col)
    box(cx+d*(span/2+.035),y+sy,offset*.81,.087,h,pane*.79,col)
    if(n<4){
     trim.box(x+cx+offset,y+sy,z+d*(depth/2+.1),.058,h,.066,cream)
     trim.box(x+cx+d*(span/2+.1),y+sy,z+offset*.81,.064,h,.064,cream)
     box(cx+offset,y+sy+h/2,d*(depth/2+.11),pane+.2,.106,.25,navy)
    }
   }
   if(id===1&&n){
    box(0,y+.03,d*(depth/2+.52),span,.17,1.14,cream)
    box(0,y+.85,d*(depth/2+1),span,.066,.08,navy)
    for(let k=-6;k<=6;k++)box(k*span/13,y+.45,d*(depth/2+1),.05,.81,.048,navy)
   }
  }
 }
 const roof=1.25+levels*2.58
 for(let j=0;j<3;j++){
  box(cx-1.8+j*1.57,roof+.38,-1,1.15,.75,1.73,steel)
  for(let k=0;k<4;k++)box(cx-1.8+j*1.57,roof+.3+k*.105,-.12,.89,.053,.04,navy)
 }
 if(id===0){
  for(let j=-6;j<=6;j++){
   const col=j%2?cream:0xf05d34
   box(j*.81,3.67,5.45,.815,.17,2,col)
   box(j*.81,3.48,6.4,.81,.34,.086,col)
   if(abs(j)>1){
    box(j*.81,1.68,5.23,.79,.78,.83,0x95542e)
    for(let k=0;k<4;k++)trim.ball(x+j*.81-.29+.19*k,2.11,z+5.23,.114,.12,.29,k%2?gold:0x8eb449)
   }
  }
  for(const d of sides)box(d*5,2.5,6.24,.13,2.6,.13,navy)
  box(0,roof+1.67,2.77,3,3.34,3,brick)
  g.pole(x,roof+4,z+2.77,2.29,1.4,teal,.17,8)
  const y=roof+1.84
  rail(0,y,4.23,0,y,4.46,1.24,navy)
  rail(0,y,4.46,0,y,4.53,1.09,cream)
  for(let j=0;j<12;j++)box(.9*sin(j*PI/6),y+.9*cos(j*PI/6),4.54,.106,.106,.06,brick)
  rail(0,y,4.58,.68,y+.43,4.58,.061,navy)
  rail(0,y,4.58,-.29,y+.42,4.58,.069,navy)
 }else if(id===3){
  box(0,roof+1,0,4.5,2,4,teal)
  box(0,roof+2.53,0,2.8,1.12,2.4,navy)
  post(0,roof+5,0,.079,4.2,cream)
  post(0,roof+7.1,0,.15,.31,light)
 }else if(id===2){
  for(let j=0;j<5;j++){
   const b=1.97+1.44*(j%2),a=-4+j*1.39
   box(a,b,5.18,1.36,1.38,2.67,[brick,navy,gold,teal,brick][j])
   if(j%2)box(a,1.97,5.18,1.36,1.38,2.67,steel)
   for(const d of sides)box(a+d*.36,b,6.54,.05,1.28,.052,cream)
  }
 }else{
  for(const a of [-3,0,3]){
   post(a,roof+.51,2,.077,1.06,navy)
   g.pole(x+a,roof+1.2,z+2,1.15,.46,brick,.14)
  }
 }
 for(const d of sides){
  const a=id===2?-5.7:d*5.62,c=id===2?d*3.6:-5.42
  box(a,1.53,c,1.36,.61,1.21,brick)
  post(a,2.53,c,.095,1.47,0x624127)
  for(let j=0;j<5;j++)trim.ball(x+a+.37*sin(j*2.4),3.17+j*.17,z+c+.32*cos(j*2.4),.61,.58,.66,j%2?0x386446:0x729245,0,j,0,6)
 }
 coast.add(shell,'rock')
 return {solid:shell.mesh(),front:g.mesh(),trim:trim.mesh(),x,z}
}

// A retired streetcar under the market. Its missing panels leave a clear
// view of the benches and old fare bell from both sides.
function streetcar({Shape,beam,coast,floor,T}){
 const x=89,z=-110,g=new Shape(),y=floor(x,z)+.68
 const faded=0xbb4326
 for(const d of sides){
  const v=z+d*.72
  for(let j=-4;j<=4;j++){
   const u=x+j*.79
   g.box(u,y-.53,z,.18,.16,2.03,0x513825)
   const bottom=floor(u,v)-.42
   if(bottom<y-.54)g.pole(u,(y-.54+bottom)/2,v,.118,y-.54-bottom,rust)
  }
  g.box(x,y-.42,v,7.06,.12,.11,0x574242)
  for(const j of [-2,-1.4,1.4,2]){
   g.geom(new T.TorusGeometry(.26,.082,5,12),x+j,y-.06,v,navy)
   beam(g,[x+j,y-.06,v],[x+j,y-.06,z],.068,rust)
  }
  g.box(x,y+.54,z+d*.91,5.56,.68,.11,faded)
  g.box(x,y+.88,z+d*.91,5.56,.09,.16,cream)
  g.box(x,y+1.99,z+d*.91,5.58,.27,.11,0xd9a745)
  for(let j=-3;j<=3;j++){
   if(d===1&&j===1)continue
   g.box(x+j*.91,y+1.42,z+d*.91,.096,1,.11,0x72412e,0,j===-1?.14:0)
  }
  g.box(x+2.73*d,y+.61,z,.105,.94,1.87,faded)
  g.ball(x+2.8*d,y+.74,z,.11,.186,.186,cream)
  g.box(x,y+.63,z+d*.62,4.51,.113,.42,0x573925)
 }
 g.box(x,y+.21,z,5.63,.16,1.95,navy)
 g.box(x,y+2.19,z,5.92,.19,2.21,0x29655d)
 g.box(x,y+2.37,z,3.82,.18,.93,0x824936)
 g.pole(x,y+1.74,z+.95,.16,.21,gold,.077)
 beam(g,[x,y+1.81,z+.95],[x,y+2.14,z+.95],.027,navy)
 coast.add(g,'wreck')
 const car=g.mesh()
 car.layers.set(1);car.userData.submerged=true
 return {car,x,y:y+1.65,z:z+1.12}
}

function crane({Shape,beam,coast}){
 const mast=new Shape(),x=94,z=-128
 for(const d of sides)for(const k of sides){
  beam(mast,[x+d,1.23,z+k],[x+d*.54,10,z+k*.54],.136,gold)
  for(let j=0;j<4;j++){
   const h=1.3+j*2.1,r=1-j*.11
   beam(mast,[x+d*r,h,z+k*r],[x-d*(r-.11),h+2.1,z+k*(r-.11)],.049,rust)
  }
 }
 for(const d of sides){
  for(const y of [9.47,10.56])mast.box(96.86,y,z+d*.45,10.36,.17,.13,gold)
  for(let j=0;j<10;j++)beam(mast,[91.7+j,9.5,z+d*.45],[92.7+j,10.53,z+d*.45],.058,gold)
  beam(mast,[94,12.32,z],[101.9,10.6,z+d*.46],.038,navy)
 }
 mast.box(94,11.42,z,.29,2.46,.29,rust)
 mast.box(92.26,8.88,z,1.1,1.21,1.4,steel)
 mast.box(95.37,8.39,z,1.46,1.79,1.58,gold)
 mast.box(95.37,8.64,z,1.49,.96,1.61,navy)
 coast.add(mast,'wreck')
 mast.mesh()
 const lift=new Shape(),rope=new Shape()
 lift.box(0,.44,0,1.16,.16,1.05,brick)
 for(const d of sides){
  for(const y of [.58,.79]){
   lift.box(0,y,d*.48,1.21,.144,.083,0xd49346)
   lift.box(d*.56,y,0,.085,.144,1.05,0xd49346)
  }
  beam(lift,[.52*d,.86,0],[0,1.48,0],.036,navy)
  rope.pole(.053*d,.5,0,.023,1,navy)
 }
 for(let j=-2;j<=2;j++)lift.ball(j*.18,.85,.09,.133,.26,.095,j%2?cream:0xff8553,0,0,j*.25)
 lift.box(0,1.48,0,.32,.21,.3,navy)
 const basket=lift.mesh(),cable=rope.mesh()
 return (t,age)=>{
  const down=ease(age/2.8)*ease((14-age)/2.8)
  const a=99.6+1.52*(1-down)*sin(t*.44)
  basket.position.set(a,5.72-5.76*down,z)
  cable.position.set(a,basket.position.y+1.48,z)
  cable.scale.y=9.45-cable.position.y
 }
}

function launch({Shape,beam,coast,wave}){
 const g=new Shape()
 g.grid(20,3,(u,v)=>{
  const a=u*PI*2,w=.68+.26*v
  return [w*cos(a)*(1+.14*sin(a)),v*.86-.44,2.22*w*sin(a),v<.2?navy:v<.8?brick:cream]
 })
 g.box(0,.41,0,1.47,.09,2.26,cream)
 g.box(0,.85,.11,1.24,.87,1.64,teal)
 g.box(0,1,.11,1.25,.43,1.66,navy)
 g.box(0,1.37,.14,1.54,.16,1.98,cream)
 for(const d of sides){
  for(let i=-1;i<=1;i++){
   g.box(d*.62,1,.11+.77*i,.055,.49,.079,cream)
   g.ball(d*.86,.26,.96*i,.115,.24,.124,rubber)
  }
  g.pole(d*.22,1.53,.1,.075,.19,d<0?0xfe3c23:0x35e7b5)
 }
 beam(g,[0,1.42,.42],[0,2.1,.42],.043,navy)
 g.box(0,2.12,.42,.61,.063,.09,cream)
 const boat=g.mesh()
 coast.attach(boat,g,'boat')
 return (t,visible)=>{
  boat.visible=visible
  if(!visible)return
  const a=t*.135,x=100+26*sin(a),z=-121+1.38*cos(a)
  boat.position.set(x,wave(x,z),z)
  boat.rotation.set(.029*sin(2*t),Math.atan2(-26*cos(a),1.38*sin(a)),.043*sin(t*2.7),'YXZ')
 }
}

export function pacificCity({makeKit,notice,sound,give}){
 let root,quays,boat,hoist,tram,ringAt=-10,start=-Infinity,now=0,taken=false
 const near=p=>Math.abs(p.x-100)<24&&Math.abs(p.z+121)<26
 function tick(p,t){
  now=t
  const d=hypot(p.x-100,p.z+121)
  if(!root){
   if(d>100)return
   const kit=makeKit(),{scene,Shape,beam,coast}=kit
   root=scene
   quays=[[89,-110],[111,-110],[89,-132],[111,-132]].map(([x,z],i)=>district(kit,x,z,i))
   const bridge=new Shape()
   for(const z of [-110,-135]){
    bridge.box(100,4.25,z,z===-135?18:14,.44,2.16,navy)
    for(const d of sides){
     const v=z+d
     for(let j=0;j<10;j++){
      const x=94+j*1.2
      beam(bridge,[x,4.5,v],[x+1.2,5.91,v],.069,brick)
      beam(bridge,[x,5.91,v],[x+1.2,4.5,v],.069,brick)
      if(j%2===0)bridge.ball(x,3.97,v,.12,.14,.12,light)
     }
     bridge.box(100,6,v,12.4,.14,.16,brick)
     bridge.box(100+d*5.55,2.77,v,.29,3.1,.31,navy)
    }
   }
   bridge.mesh();coast.add(bridge,'bridge')
   hoist=crane(kit);boat=launch(kit);tram=streetcar(kit)
   coast.revision++
  }
  root.visible=d<106
  boat(t,d<63)
  tram.car.visible=d<74
  if(!root.visible)return
  for(const q of quays){
   const range=hypot(p.x-q.x,p.z-q.z)
   q.front.visible=range<83
   q.trim.visible=range<38
  }
  hoist(t,t-start)
 }
 function prompt(p){
  if(tram&&now-ringAt>4&&hypot(p.x-tram.x,p.z-tram.z,p.y-tram.y)<2.6)return 'Ring fare bell'
  if(p.y<-.38||hypot(p.x-99.6,p.z+128)>3)return
  const age=now-start
  if(age>=18)return 'Lower basket'
  if(age>=2.8&&age<11.2&&!taken&&hypot(p.x-99.6,p.z+128)<1.8)return 'Take shell'
 }
 function perform(p){
  const action=prompt(p)
  if(!action)return false
  if(action==='Ring fare bell'){
   ringAt=now
   sound.tap('bell',2)
   notice('Last stop, Fish Market. The tracks used to end above the waves.',4)
   return true
  }
  if(now-start>=18){
   start=now;taken=false
   sound.tap('ladder',1)
   notice('A delivery for the smallest customer.',2.6)
  }else{
   taken=true
   if(give()){sound.collect();notice('A shell gift from the night shift.',3)}
   else notice('Paws full! Leave one for the next swimmer.',3)
  }
  return true
 }
 function hint(p){
  if(!near(p))return
  if(tram&&now-ringAt>4&&hypot(p.x-tram.x,p.z-tram.z)<5&&p.y>tram.y+2.6)return 'Below the market · Follow the rails down'
  if(p.y<-.5)return
  if(hypot(p.x-99.6,p.z+128)<8){
   if(now-start>=18)return 'Swim under the yellow crane'
   if(now-start>2.8&&now-start<11.2&&!taken)return 'Swim closer to the basket'
  }
 }
 return {near,tick,prompt,perform,hint}
}
