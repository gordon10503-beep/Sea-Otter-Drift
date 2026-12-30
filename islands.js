import {HOME_RADIUS as LIMIT,passages,outposts} from './world.js?v=323'
import {isles} from './coast.js?v=400'
// The distant coast and its traffic are built from metres in the same
// coordinate system as the ferry. The new destinations have their own RNG.
export const bells=[[-45.7,-18],[54,-15],[33,48],[-31,50],[4,-59]]
export const zones=[
 ...outposts.map(([name,x,z,r])=>[x,z,r,name]),
 ...passages.map(([name,x,z,r])=>[x,z,r,name]),
 [23,-16.4,5.47,'Canal Bridge'],[11.65,-15.35,8.9,'Fish Market'],[31,-15.8,8.1,'Rescue Station'],
 [-52,-20,20,'Gull Village'],[54,-22,20,'Sun Arch'],[36,49,23,'Coral Lagoon'],
 [-36,52,19,'Wreck Reef'],[4,-60,16,'Bell Point']
]
export function outerBay({relics,footing,trestle,Shape,coast,floor,tint,nature,beam,hoop,T,seabed}){
 let state=82287
 const rnd=()=>((state=Math.imul(1664525,state)+1013904223>>>0)/4294967296)
 const {cos,sin,PI,hypot,abs}=Math
 const put=(g,k='rock')=>{
  if(k)coast.add(g,k)
  let m=g.mesh()
  m.userData.island=true
  if(k==='rock'||k==='reef'||k===null)m.userData.relief=true
  return m
 }
 for(let x=-LIMIT-10;x<LIMIT+10;x+=10)for(let z=-LIMIT-10;z<LIMIT+10;z+=10){
  if(x>=-50&&x<50&&z>=-50&&z<50||hypot(x+5,z+5)>LIMIT+11)continue
  let g=new Shape()
  const n=isles.some(([a,b,r])=>hypot(x+5-a,z+5-b)<r+8)?(hypot(x,z)>81?18:24):5
  g.grid(n,n,(s,t)=>{
   const X=x+s*10,Z=z+t*10,Y=floor(X,Z)
   return [X,Y,Z,seabed(X,Z,Y,tint)]
  })
  coast.add(g,'sand');g.mesh().userData.bottom=true
 }
 // A small fishing village on a stone quay.
 const white=0xf5e6c1,slate=0x254e60
 for(let i=0;i<4;i++){
  const x=-51.4+Math.sin(i*1.1)*.42,z=-27+i*3.42,g=new Shape()
  const paint=[0xba4737,0xe6a842,0x4b9993,0xb75133][i],h=3.2+i%2*.58
  trestle(g,x,z,1.83,1.44,-2.12)
  g.box(x,-.71,z,4.2,3.06,3.43,0xaead9b);g.box(x,.8,z,4.34,.16,3.45,0x817565)
  g.box(x,h*.5+.49,z,3.44,h-.8,3.08,paint)
  for(let d of [-1,1]){
   g.geom(new T.BoxGeometry(3.87,.145,1.99),x,h+.5,z+d*.87,slate,d*.49)
   g.box(x+1.71,h*.5+.46,z+d*1.505,.112,h-.75,.111,white)
   g.box(x+1.775,2.09,z+.76*d,.1,1.02,.94,white)
   for(let a of [-1,1])g.box(x+1.84,2.09,z+.76*d+a*.203,.052,.858,.349,0x315469)
   g.box(x+1.85,2.19,z+d*.76,.055,.056,.866,white)
   g.box(x+2.02,.92,z+d*1.48,.145,1.57,.173,0x564538)
  }
  g.tri([x+1.713,h,z-1.55],[x+1.713,h+1,z],[x+1.713,h,z+1.55],paint)
  g.box(x-.82,h+.72,z+.51,.49,1.49,.42,0x8c523f)
  g.box(x-.82,h+1.46,z+.51,.56,.2,.53,slate)
  put(g,'office')
 }
 let g=new Shape()
 g.box(-48.7,.62,-22,1,.18,14,0xb68553)
 for(let j=0;j<8;j++){
  footing(g,-48.32,-29+j*2,1,.117,0x624b40)
  g.pole(-48.32,1.02,-29+j*2,.12,.105,white)
 }
 put(g,'wood')
 // A diveable arch with an open channel through the sandstone.
 g=new Shape()
 // Sweep eroded sandstone ledges around a single open arch. Every
 // horizontal course follows the same crown, including on the soffit.
 const arch=[new Shape(),new Shape()]
 for(let half=0;half<2;half++)arch[half].grid(18,24,(u,v,i,j)=>{
  const a=(half+u)*.5*PI,t=v*2*PI,w=cos(t),s=sin(t)
  const rough=.085*sin(17*a+t*2)+.056*cos(31*a-3*t)
  const r=4.79+(1.3+.28*cos(a*2)+rough)*Math.sign(w)*abs(w)**.64
  const x=54+r*cos(a)+.24*sin(a*3),y=.07+r*sin(a)
  const z=-23+Math.sign(s)*abs(s)**.6*(2.1+.35*cos(a*4)+rough)+.1*sin(y*12)
  const band=.087*sin(15*y+x)+.079*cos(y*6+x*.32)+.04*sin(2*x+27*y)
  const c=y<.29?0x555852:w<-.86?0x8e654b:y>5.61&&w>.45?0x8e984b:0xd6a170
  return [x,y,z,tint(c,.85+.12*s+.11*sin(a)+band+.075*rnd())]
 })
 for(let d of [-1,1]){
  const x=54+d*4.79
  nature.rock(g,x,-3.3,-23,1.92,5.65,2.69,.08,0xaa7757)
  nature.rock(g,x+d*.73,.45,-23.45,2.22,1.81,2.14,.35,0xbe895a)
  nature.rock(g,x+d*.52,1.07,-21.77,1.52,1.86,1.44,.08,0xbb8157)
 }
 put(g)
 for(let j=0;j<5;j++)nature.fir(arch[j<2?1:0],51.96+j,5.67-.11*(j-2)**2,-23+.42*sin(j*5),1.06+rnd()*1.62,rnd,true)
 relics.register('sun','Sun Arch',49,-20.29,arch,'sandstone')
 // A canted fishing trawler. Its deck and wheelhouse can be explored from below.
 g=new Shape()
 g.grid(32,3,(u,v,i,j)=>{
  let a=u*PI*2,w=[.51,.96,1,0][j]
  return [cos(a)*w*5.7,j===3?1:j-1,sin(a)*w*1.75,tint(j>1?0x9f6247:0x4c6c67,.79+rnd()*.33)]
 })
 g.box(1.22,1.77,0,2.72,1.61,2.21,0x987759)
 for(let d of [-1,1])for(let i=0;i<3;i++)g.box(.41+i*.81,1.99,d*1.118,.69,.6,.07,0x183344)
 g.box(1.22,2.64,0,3.16,.17,2.62,0x40635e)
 g.pole(-1.1,3.38,0,.08,5,0xa6744a)
 g.box(-1.1,5.37,0,2.3,.091,.084,0x875134)
 hoop(g,.03,1.45,1.17,.21,0xc88344)
 const shift=new T.Matrix4().makeRotationX(.57).setPosition(-36,floor(-36,52)+.79,52),v=new T.Vector3()
 for(let i=0;i<g.p.length;i+=3)v.fromArray(g.p,i).applyMatrix4(shift).toArray(g.p,i)
 put(g,'wreck')
 // Coral fans, orange tube sponges and plate corals in the shallow gardens.
 for(let j=0;j<23;j++){
  const a=j*2.4,r=1.7+10*rnd(),x=(j<17?36:-35)+r*cos(a),z=(j<17?49:51)+r*sin(a),y=floor(x,z)
  if(y>-.96)continue
  g=new Shape()
  nature.rock(g,x,y,z,1.34,.59,1.26,rnd(),0x62765c,false)
  for(let k=0;k<8;k++){
   let u=k*2.4,X=x+.64*cos(u),Z=z+.64*sin(u),c=[0xfa7f59,0xf0b53d,0xa887c3,0xd87185][k%4]
   let h=.28+rnd()*.46
   if(k%3===0)g.ball(X,y+.57,Z,.49,.07,.4,c,.2,u,.18,8)
   else if(k%3===1){
    g.pole(X,y+.38+h/2,Z,.064,h,c,.11,7)
    g.pole(X,y+.38+h,Z,.077,.016,0x8c483d,.08,7)
   }else{
    for(let d of [-1,1])for(let b of [-1,1]){
     beam(g,[X,y+.38,Z],[X+.17*d,y+h+.33,Z+.09*b],.047,c)
     beam(g,[X+.17*d,y+h+.33,Z+.09*b],[X+.246*d,y+h+.527,Z+.17*b],.031,c)
    }
   }
  }
  put(g,'reef').userData.submerged=true
 }
 for(let [x,z] of bells){
  g=new Shape()
  g.pole(x,.103,z,.53,.52,0xc33b30,.39,14)
  g.pole(x,.343,z,.415,.13,white,.4)
  g.pole(x,.64,z,.301,.55,0xe04b28,.18)
  g.pole(x,1.04,z,.054,.57,slate)
  g.pole(x,1.37,z,.195,.262,0xffae21,.115)
  g.pole(x,1.51,z,.12,.062,white)
  for(let side of [-1,1])beam(g,[x+side*.31,.4,z],[x+.078*side,1.57,z],.036,0xee4c21)
  put(g,'bell')
 }
 // Lantern Strait. Tall, sea-worn vermilion gates frame an open passage.
 const vermilion=0xc84824,gold=0xf8b852,black=0x273337
 g=new Shape()
 for(const d of [-1,1]){
  const x=d*4.32
  footing(g,x,-96,.475,.79,slate)
  g.pole(x,3.51,-96,.47,6.73,vermilion,.4,14)
  for(const z of [-97.3,-94.7]){
   footing(g,x,z,2.33,.255,vermilion)
   g.pole(x,.21,z,.306,.97,black)
  }
  g.box(x,1.92,-96,.412,.37,4.67,vermilion)
  for(const y of [.66,5.72,6.46])g.pole(x,y,-96,.511,.17,black)
  beam(g,[d*2.45,5.521,-96],[d*9.52,5.521,-96.52],.046,black)
  beam(g,[d*5.9,6.734,-96],[d*9.52,5.521,-96.52],.032,black)
  for(let j=0;j<5;j++){
   const X=d*(2.6+j*1.69),Z=-96-j*.126
   beam(g,[X,5.521,Z],[X,4.92,Z],.03,black)
   g.ball(X,4.56,Z,.279,.415,.279,j%2?0xff7042:0xffd37d,0,0,0,9)
   for(const y of [4.26,4.85])g.pole(X,y,Z,.195,.09,black)
  }
 }
 const posts=g;g=new Shape()
 g.box(0,5.49,-96,12.7,.406,.441,vermilion)
 g.box(0,6.07,-96,.89,1.4,.43,gold)
 g.box(0,6.11,-95.76,.69,1.19,.08,black)
 for(let j=0;j<20;j++){
  const x=(j-9.5)*.704,k=x/7.04
  const y=6.59+.56*k**4
  g.box(x,y,-96,.747,.424,.72,vermilion,0,k**3*.31)
  g.box(x,y+.29,-96,.752,.23,.99,black,0,k**3*.31)
 }
 relics.register('lantern','Lantern Gate',4.32,-94.39,[posts,g],'gate')
 // Windward Point. Only the towers reach the sea. The rotors always
 // clear the highest wave and the patrol cabin.
 const rotors=[],fieldRadius=3.57
 for(const [x,z,height] of [[89,-8,11],[97,1,14],[86,9,10]]){
  g=new Shape()
  footing(g,x,z,1.065,.89,slate)
  g.pole(x,.77,z,.785,1.69,gold,.73,13)
  const mount=g;g=new Shape()
  g.pole(x,(height+1.38)*.5,z,.52,height-1.38,0xe2eeea,.247,12)
  for(let i=0;i<8;i++)g.box(x-.78,.26+i*.28,z,.085,.05,.33,black)
  g.pole(x,1.62,z,.96,.146,black,.96,16)
  g.ball(x,height,z,.58,.514,1.018,white,0,0,0,11)
  g.pole(x,height+.532,z-.19,.084,.205,vermilion)
  // The tall blue service turbine remains in operation even on old saves.
  const protectedMast=height===14
  if(protectedMast){
   mount.pole(x,.65,z,.81,.48,0x157d9d)
   mount.pole(x,.9,z,.81,.08,white)
   put(mount,'office');put(g,'office')
  }
  const site=protectedMast?null:relics.register('wind'+rotors.length,'Wind turbine',x,z+.89,[mount,g],'wind')
  const blades=new Shape()
  for(let j=0;j<3;j++){
   const a=j*PI*2/3
   blades.grid(14,4,(u,v)=>{
    const h=height*(.03+u*.4),w=(.122+.26*sin(u*PI)**.86)*(v-.5)+.49*u*u
    return [cos(a)*h-sin(a)*w,sin(a)*h+cos(a)*w,.095*sin(v*PI),u>.89?vermilion:v<.22?0xb8d1d1:0xfffcf1]
   })
  }
  blades.ball(0,0,0,.35,.35,.49,0xe4ebe9)
  const rotor=put(blades,null)
  if(!site){
   rotor.position.set(x,height,z+.97)
   rotors.push({rotor,site,x,z})
   continue
  }
  site.parts[1].mesh.add(rotor)
  rotor.position.set(0,height,.08)
  // Open lightning cage, so the swimmer stays visible through both sides.
  const rim=new Shape(),cyan=[.32,1.58,2],amber=[1.9,1.32,.19]
  const sphere=(u,v)=>[fieldRadius*cos(v)*cos(u),fieldRadius*sin(v),fieldRadius*cos(v)*sin(u)]
  for(let j=-2;j<=2;j++){
   const row=i=>sphere(i*PI/24,j*PI/6+(i%2?.034:0))
   for(let i=0;i<48;i++)beam(rim,row(i),row(i+1),j?.016:.037,i%12<3?amber:cyan)
  }
  for(let j=0;j<10;j++){
   const bolt=i=>sphere(j*PI/5+.065*sin(i*2.3+j),PI*(i/24-.5))
   for(let i=0;i<24;i++)beam(rim,bolt(i),bolt(i+1),.023,(i+j)%7<2?amber:cyan)
  }
  const sparks=rim.mesh()
  sparks.position.set(x,0,z);sparks.visible=false
  rotors.push({rotor,site,sparks,x,z})
 }
 // A trio of small sailing dinghies tied up in the lee of the keys.
 for(const [x,z,c] of [[-6,96,0x20a0a5],[4,97,0xff6745],[9,90,0xf8bf48]]){
  g=new Shape()
  g.grid(32,5,(u,v)=>{
   const a=u*2*PI,k=.42+.58*v
   return [x+.87*cos(a)*k,-.52+1.092*v+.21*sin(a)**4,z+2.32*sin(a)*k,v>.84?white:c]
  })
  g.ball(x,.44,z,.83,.12,2.23,0xb97644,0,0,0,14)
  g.pole(x,3,z,.041,5.26,white)
  beam(g,[x,1.11,z],[x+1.24,1.11,z+1.32],.051,slate)
  g.grid(9,12,(u,v)=>{
   const spread=(1-v)*u
   return [x+spread*1.24+.45*sin(u*PI)*(1-v),1.15+4.35*v,z+spread*1.32,v>.74||v<.13?c:0xfff2d4]
  })
  g.tri([x-.06,5.12,z],[x-.06,1.31,z],[x-.97,1.19,z-1.75],white)
  g.tri([x,5.5,z],[x,5.22,z],[x+.68,5.37,z],c)
  put(g,'wreck')
 }
 // Whale Fall. A curved spine, paired ribs with space to swim between,
 // jawbones and tube sponges. Each piece follows the local seabed.
 const ivory=0xe2d5ad
 g=new Shape()
 for(let i=0;i<27;i++){
  const x=-99+i*.427,z=.52*sin(i*.193),y=floor(x,z)+.34
  const r=.255+.066*sin(i*.189)
  g.ball(x,y,z,r,r*.96,r,ivory,0,0,0,8)
  if(i<4||i>17)continue
  const span=.82+1.18*sin((i-2)*.18)
  for(const side of [-1,1]){
   let p=[x,y,z]
   for(let j=1;j<=8;j++){
    const a=j*.305,q=[x-.31*j/8,y+span*(1-cos(a)),z+side*span*sin(a)]
    beam(g,p,q,.102-j*.005,ivory);p=q
   }
  }
 }
 for(const d of [-1,1]){
  let y=floor(-99,0)+.38
  g.ball(-99.42,y,d*.658,.97,.62,.57,ivory,0,0,0,9)
  beam(g,[-99.47,y,d*1.1],[-102.63,y+.31,d*.19],.147,ivory)
  for(let j=0;j<21;j++){
   const x=-101+10.75*rnd(),z=d*(1.52+rnd()*1.73),h=.36+rnd()*.68
   g.pole(x,floor(x,z)+h*.4,z,.056,h,j%2?0xe17640:0xe8ad57,.137,7)
  }
 }
 put(g,'reef').userData.submerged=true
 let shock=-2
 const live=(s,t)=>s.count===relics.knockGoal&&(s.at===null||t>s.at+1.6)
 // Sparks pulse just beyond the nominal sphere. Reserve room for the
 // swimmer's nose and tail even when a damaged tower switches on mid-stroke.
 function exclude(p,t,pad,v){
  const limit=fieldRadius+pad
  for(const {x,z,site} of rotors){
   if(!site||!live(site,t))continue
   const dx=p.x-x,dz=p.z-z,r2=dx*dx+p.y*p.y+dz*dz
   if(r2>=limit*limit)continue
   const r=Math.sqrt(r2),a=r?dx/r:1,b=r?dz/r:0,c=r?p.y/r:0
   p.x=x+a*(limit+.01);p.z=z+b*(limit+.01);p.y=c*(limit+.01)
   if(v){
    const kick=Math.max(0,3.6-v.x*a-v.z*b-v.y*c)
    v.x+=kick*a;v.z+=kick*b;v.y+=kick*c
   }
   return true
  }
  return false
 }
 return {
  spin(t){
   rotors.forEach(({rotor,site,sparks},i)=>{
    if(!site||site.count<relics.knockGoal)rotor.rotation.z=i*1.2+t*(.64+i*.12)
    if(!site)return
    sparks.visible=live(site,t)
    if(sparks.visible){sparks.rotation.y=t*.43;sparks.rotation.x=.14*sin(3*t);sparks.scale.setScalar(1+.012*sin(34*t))}
   })
  },
  exclude,
  repel(p,v,t){
   if(!exclude(p,t,1.15,v)||t-shock<=1.25)return false
   shock=t
   return true
  },
  shake(t){const age=t-shock;return age<.58?sin(age*62)*(1-age/.58):0}
 }
}
