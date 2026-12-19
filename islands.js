// The distant coast and its traffic are built from metres in the same
// coordinate system as the ferry. The new destinations have their own RNG.
export const outerIsles=[
 [-61,-22,9,4],[-53,-35,6,2.6],[57,-33,9,5.1],[68,-11,6,2.8],
 [47,51,8,3.4],[23,58,6,2.7],[-47,53,7,2.8],[4,-68,7,3.8]
]
export const bells=[[-45.7,-18],[54,-15],[33,48],[-31,50],[4,-59]]
export const zones=[
 [23,-16.4,5.47,'Canal Bridge'],[11.65,-15.35,8.9,'Fish Market'],[31,-15.8,8.1,'Rescue Station'],
 [-52,-20,20,'Gull Village'],[54,-22,20,'Sun Arch'],[36,49,23,'Coral Lagoon'],
 [-36,52,19,'Wreck Reef'],[4,-60,16,'Bell Point']
]
export function outerBay({Shape,coast,floor,tint,pine,beam,hoop,T}){
 let state=82287
 const rnd=()=>((state=Math.imul(1664525,state)+1013904223>>>0)/4294967296)
 const {cos,sin,PI,hypot}=Math
 const put=(g,k='rock')=>{
  if(k)coast.add(g,k)
  let m=g.mesh()
  m.userData.island=true
  return m
 }
 for(let x=-90;x<90;x+=10)for(let z=-90;z<90;z+=10){
  if(x>=-50&&x<50&&z>=-50&&z<50||hypot(x+5,z+5)>91)continue
  let g=new Shape()
  const n=outerIsles.some(([a,b,r])=>hypot(x+5-a,z+5-b)<r+11)?14:6
  g.grid(n,n,(s,t)=>{
   const X=x+s*10,Z=z+t*10,Y=floor(X,Z)
   return [X,Y,Z,tint(Y>.99?0x719b4f:Y>-.95?0xf2dda6:0xd0bf98,.87+.14*rnd())]
  })
  coast.add(g,'sand');g.mesh().userData.bottom=true
 }
 for(const [x,z,r] of outerIsles){
  let g=new Shape()
  for(let j=0;j<32;j++){
   let a=j*2.4,t=r*(.16+.77*rnd()),X=x+t*sin(a),Z=z+t*cos(a),Y=floor(X,Z)
   if(t<r*.71)pine(g,X,Y-.14,Z,1+rnd()*4)
   else g.ball(X,Y-.36,Z,.5+rnd()*.65,.34+rnd(),.61+rnd()*.94,0x85897b,0,a,.07,7)
  }
  put(g)
 }
 // A small fishing village on a stone quay.
 const white=0xf5e6c1,slate=0x254e60
 for(let i=0;i<4;i++){
  const x=-51.4+Math.sin(i*1.1)*.42,z=-27+i*3.42,g=new Shape()
  const paint=[0xba4737,0xe6a842,0x4b9993,0xb75133][i],h=3.2+i%2*.58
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
  g.pole(-48.32,-2,-29+j*2,.117,6,0x624b40)
  g.pole(-48.32,1.02,-29+j*2,.12,.105,white)
 }
 put(g,'wood')
 // A diveable arch with an open channel through the sandstone.
 g=new Shape()
 for(let j=0;j<17;j++){
  const a=PI*j/16,t=1.22+.38*sin(17*a)**2
  g.ball(54+4.7*cos(a),.24+4.87*sin(a),-23+.39*cos(a*4),t,1.32,2.43+.46*rnd(),j%3?0xc59867:0xb08560,.07,.12,a,9)
 }
 for(let d of [-1,1]){
  g.ball(54+d*4.73,-3.2,-23,1.82,5.43,2.58,0xa38769,0,.18,.08,10)
  g.ball(54+d*5.19,.45,-24,2.26,1.83,2,0xa78d6b,0,.35,.14,9)
 }
 for(let j=0;j<6;j++)pine(g,51.9+j*.81,5.69+.42*sin(j*.72),-23,1.18+rnd()*1.4)
 put(g)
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
  g.ball(x,y,z,1.34,.61,1.26,0x62765c,0,rnd(),0,8)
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
}
