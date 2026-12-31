import {channel,flow,tideLevel} from './tides.js?v=410'
import {ease} from './math.js?v=83'

const {sin,cos,hypot,abs,PI}=Math
const {x:X,z:Z}=channel
const coral=0xe65f34,ink=0x1b2733,cream=0xffe2a2
const pools=[-10,0,10]

function crab(Shape,beam,color){
 const g=new Shape()
 g.ball(0,.14,0,.294,.145,.217,color,0,0,0,14)
 g.ball(0,.09,.039,.253,.055,.2,cream)
 for(const side of [-1,1]){
  for(let j=0;j<4;j++){
   const z=j*.09-.17,x=.41-.009*(j-2)**2
   const knee=[side*x,.16,z*1.5]
   beam(g,[side*.16,.1,z],knee,.027,color)
   beam(g,knee,[side*(x+.087),0,z*2.15],.018,0xba4526)
   g.ball(...knee,.036,.033,.034,cream,0,0,0,5)
  }
  const x=side*.114
  g.ball(x,.238,.137,.045,.083,.041,color)
  g.ball(x,.293,.154,.048,.051,.048,ink)
  g.ball(x-.011,.313,.194,.012,.012,.009,0xffffff)
  for(let i=0;i<4;i++)g.ball(side*(.09+i*.04),.275-i*.014,-.055,.018,.016,.016,cream,0,0,0,5)
 }
 const root=g.mesh(),claws=[]
 for(const d of [-1,1]){
  const p=new Shape()
  beam(p,[0,0,0],[d*.14,.069,.095],.047,color)
  p.ball(d*.144,.112,.139,.093,.089,.074,color)
  for(const k of [-1,1])p.ball(d*.144+.044*k,.19,.15,.031,.082,.039,cream,.1,0,-k*.27)
  const claw=p.mesh(root)
  claw.position.set(.18*d,.134,.134)
  claws.push(claw)
 }
 return {root,claws}
}

export function chimePools({Shape,beam,coast,tint,wave,floor,sound,notice,reduced}){
 const animals=[],heads=[]
 let rocks,detail,foam,reply=-10,turn
 const near=p=>abs(p.x-X)<8&&abs(p.z-Z)<17
 function build(){
  const ground=new Shape(),g=new Shape(),froth=new Shape()
  // Octagonal stacks descend into the shelf. Their flat tops carry wet
  // bands, limpets and little gardens at a fixed elevation in the tide.
  function stack(x,z,r,h,i){
   const y=floor(x,z)-1.1,c=[0x425163,0x605658,0x53676e,0x485766][i%4]
   // Split faces follow uneven seams and narrow to a worn cap.
   const angle=sin(x*7+z)*PI
   const bands=[y,h>.22?-.13:h-.32,h>.22?.08:h-.19,h-.086,h]
   function edge(j,k){
    const a=j*PI/4+angle
    const w=r*[1.14,1.03,1,.98,.84][k]*(1+.119*sin(3*a+i)+.062*cos(5*a+k))
    return [x+w*cos(a),bands[k]+(k===0||k===4?0:.047*sin(2*a+k)),z+w*sin(a)]
   }
   for(let j=0;j<8;j++){
    for(let k=0;k<4;k++){
     const l=edge(j,k),b=edge(j+1,k),a=edge(j,k+1),u=edge(j+1,k+1)
     const col=tint(k===1?0x294344:c,(.87+.22*cos(j*PI/4+angle))*[.73,.96,1,1.3][k])
     ground.tri(l,a,b,col);ground.tri(a,u,b,tint(col,1.08))
    }
    ground.tri(edge(j,4),[x,h,z],edge(j+1,4),tint(c,1.18+.11*sin(i+j)))
   }
   if(h>.22){
    const side=Math.sign(X-x)
    for(let l=0;l<8;l++){
     const a=.52*sin(i+l*.28),v=z+r*sin(a)*.88,u=x+side*r*cos(a)*.77
     const len=.21+.41*(.5+.5*sin(l*5+i))
     g.grid(1,5,(s,t)=>[u+side*r*.37*sin(t*2),h+.024-len*t*t,
      v+(s-.5)*.098*(1-t)+.055*sin(t*7+l),tint(l%3?0x83913c:0xb59149,1-.44*t)])
    }
    for(let l=0;l<10;l++){
     const a=.56*sin(l*4.6+i),v=z+r*sin(a),u=x+side*r*cos(a)
     g.ball(u,.014+.098*sin(l*1.68),v,.086,.133,.064,l%3?0x202539:0x384968,.37,l,.37,5)
    }
   }
   for(let j=0;j<7;j++){
    const a=i*4.66+j*.41,b=r*(.55+.24*cos(j*8))
    const u=x+cos(a)*b,v=z+sin(a)*b
    g.pole(u,h+.016,v,.044+.023*sin(a),.061,0xdacba9,.031,6)
    g.pole(u,h+.05,v,.019,.009,ink,.018,5)
   }
  }
  for(const [i,offset] of pools.entries()){
   const z=Z+offset,d=i===1?-1:1
   for(const side of [-1,1]){
    for(let j=-4;j<=4;j++){
     // Two breaks in the basalt let swimmers enter from the sides.
     if(side===-1&&i!==1&&abs(j)<2)continue
     const k=i*20+j+5+(side>0?10:0)
     const x=X+side*(4.96-.089*j*j+.29*sin(k*4.2))
     const top=.22+.52*cos(3.37*k)**2+(i===0?1.14:0)*sin(k)**4
     const v=z+1.11*j
     stack(x,v,.86+.19*cos(k),top,k)
     if(j%2===0)stack(x+side*.96,v+.22,1.03,top+.34+.46*sin(k)**2,k+1)
     for(let l=0;l<6;l++){
      const a=v+l*.18,b=x-side*(.95+.16*sin(k+l))
      froth.ball(b,0,a,.052,.014,.087,0xe1fbfa,0,0,0,5)
     }
    }
   }
   // Low shelves alternate sides. The middle stays open at every tide.
   const x=X+3.56*d
   stack(x,z,1.09,.004,i+2)
   const a=crab(Shape,beam,[0xdd5331,0xa34f75,coral][i])
   a.root.rotation.y=-d*1.12
   animals.push({...a,x,z,d})
   for(let j=0;j<4;j++){
    if(i!==1&&j>0&&j<3)continue
    const u=X-d*(3.57+.19*sin(j)),v=z+j*1.15-1.85
    stack(u,v,.68,-.13,j+i)
    const crown=new Shape()
    for(let k=0;k<23;k++){
     const w=k*2.4,r=.06+.16*(k%5)/5
     beam(crown,[r*cos(w),0,r*sin(w)],[(r+.083)*cos(w),.13+.065*sin(k*3.7), (r+.083)*sin(w)],.024,k%3?0x70e4b9:0xff9081)
    }
    const m=crown.mesh()
    m.position.set(u,-.116,v)
    heads.push(m)
    // Ochre stars cling to the stone just below the high water mark.
    for(let k=0;k<5;k++){
     const w=k*PI*.4+.5*j
     g.ball(u+.31*d+.092*cos(w),-.104,v+.094*sin(w),.139,.039,.048,j%2?0xff9035:0xcb5f99,0,-w,0,6)
    }
   }
  }
  // A retired wooden tide staff with a bronze bell, roof and depth marks.
  const x=X-3.64,z=Z+13
  stack(x,z,1.08,.19,2)
  for(const d of [-1,1]){
   g.box(x+.55*d,1.53,z,.155,2.79,.18,0x874c2e)
   g.box(x+.55*d,2.24,z,.176,.19,.2,0x244453)
   g.box(x+.41*d,2.94,z,.99,.11,.91,0x285a60,0,-d*.35)
   beam(g,[x+.55*d,1.91,z],[x+.08*d,2.58,z],.066,0x663a22)
  }
  g.box(x,2.61,z,1.58,.18,.31,0x9f4227)
  g.pole(x,2.15,z,.32,.49,0xd7983f,.17,14)
  g.pole(x,1.91,z,.37,.085,cream,.31,14)
  g.ball(x,1.82,z,.073,.107,.073,ink)
  beam(g,[x,2.35,z],[x,2.66,z],.035,ink)
  g.box(x+.63,.42,z+.63,.14,1.98,.13,cream)
  for(let i=0;i<14;i++)g.box(x+.63,i*.108-.15,z+.703,i%3?.068:.139,.042,.02,0xad321c)
  coast.add(ground,'rock');coast.add(g,'rock');coast.revision++
  rocks=ground.mesh();detail=g.mesh();foam=froth.mesh()
 }
 function tick(p,t){
  const dist=hypot(p.x-X,p.z-Z)
  const half=Math.floor(t/36)
  if(turn!=null&&half===turn+1&&dist<17&&p.y>-.7)sound.tap('bell',half%2)
  turn=half
  if(!rocks&&dist<69)build()
  if(!rocks)return
  rocks.visible=dist<78
  const close=dist<43,still=reduced()
  detail.visible=dist<67;foam.visible=close
  for(const m of heads)m.visible=close
  for(const a of animals)a.root.visible=close
  if(!close)return
  const height=tideLevel(X,Z,t)
  foam.position.y=wave(X,Z)+.023
  for(const m of heads)m.scale.y=.18+ease((height+.07)/.21)*.96
  animals.forEach(({root,claws,x,z,d},i)=>{
   const age=t-reply-i*.27
   const greeting=age>0&&age<2.5?sin(PI*age/2.5):0
   const walk=still?0:.39*sin(t*1.61+i)*(.55+.45*greeting)
   root.position.set(x-.19*d,.014,z+walk)
   claws.forEach((c,j)=>c.rotation.z=(j?1:-1)*(.34-greeting*(still?.81:.86+.49*sin(13*age+j))))
  })
 }
 function closeToCrab(p){
  return animals.some(a=>hypot(a.x-p.x,a.z-p.z,p.y)<3.4)
 }
 function call(p,t){
  if(!near(p)||!closeToCrab(p))return false
  reply=t
  sound.bubble(.2);sound.bubble(.47);sound.bubble(.74)
  notice('Three little crabs wave back.',2.8)
  return true
 }
 function hint(p,t,floating){
  if(!near(p)||p.y<-.6||t-reply<3)return
  if(closeToCrab(p))return 'Call to the shore crabs'
  if(abs(p.x-X)>2.2)return
  const direction=flow(t)
  if(abs(direction)<.16)return tideLevel(X,Z,t)>0?'High tide · Watch the anemones':'Low tide · Look for sea stars'
  return (direction<0?'Flood · North':'Ebb · South')+(floating?' · Swim to leave':' · Float to ride')
 }
 return {tick,near,call,hint}
}
