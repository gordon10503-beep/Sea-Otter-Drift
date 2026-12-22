// North Quay. Only the water-facing foundations enter the contact index.
export function northQuay({Shape,coast,beam,T}){
 const quay=new Shape(),g=new Shape(),white=0xf8f4df,steel=0x2e4656
 quay.box(24,-8.42,-41,38,19,14,0x637373)
 quay.box(24,1.05,-41,38,.29,14,0xc9bb9f)
 for(const x of [10,22,37]){
  quay.box(x,.87,-31,6,.48,7,0x825740)
  for(const d of [-1,1])for(let z=-33;z<=-28;z+=2.4)quay.pole(x+d*2.77,-8.2,z,.18,18.9,steel)
 }
 coast.add(quay,'office')
 quay.mesh().userData.island=true
 const colors=[0x498598,0x82adc1,0x226082,0x396481]
 for(let row=0;row<2;row++)for(let i=0;i<9;i++){
  if(i===2&&row)continue
  const x=7+i*4.22,z=-38-row*6,n=(row?[8,12,0,8,15,21,14,19,11]:[4,5,3,6,4,8,11,6,8])[i]
  const face=row||i>4?colors[(3*i+row)%4]:[0xd19b74,0xab6246,0xdabda1][i%3]
  g.box(x,1.2+n*.5,z,3.6,n,3.76,face)
  for(let j=1;j<=n;j++){
   g.box(x,.68+j,z,3.65,.57,3.82,row?0x294a63:steel)
   g.box(x,.96+j,z,3.69,.08,3.87,0x98bac1)
  }
  for(let a=-2;a<=2;a++)g.box(x+.89*a,1.2+n*.5,z,.104,n,3.9,face)
  g.box(x,1.24+n,z,3.82,.24,4,white)
  g.box(x+.51,1.54+n,z,1.64,.58,2,steel)
 }
 for(let d of [-1,1]){
  beam(g,[15+1.5*d,1,-44],[15,17,-44],.22,white)
  beam(g,[15,10,-44],[15+1.8*d,16,-44],.14,white)
 }
 for(const [y,r,h,end,c] of [[16,.75,.75,2.56,white],[16.6,2,.54,2.13,steel],[17,2.36,.45,.7,white],[17.42,.68,.43,.28,0xf86935],[19,.15,3,.035,white]])g.pole(15,y,-44,r,h,c,end,32)
 for(const x of [10,37]){
  g.box(x,2.47,-31.5,4.8,2.76,6.3,0xb85337)
  g.box(x,2.31,-28.33,4.51,1.55,.14,steel)
  for(let j=-3;j<=3;j++)g.box(x+j*.69,2.31,-28.21,.085,1.6,.12,white)
  for(const d of [-1,1])g.box(x+d*1.24,4.14,-31.5,2.83,.18,6.81,0x633c31,0,-d*.31)
  g.tri([x-2.46,3.8,-28.34],[x+2.46,3.8,-28.34],[x,4.54,-28.34],0xc86542)
 }
 for(let x=6;x<43;x+=1.75){
  g.pole(x,1.94,-34.68,.09,1.72,0x573d33)
  g.ball(x,2.88,-34.68,.67,.94,.64,x%2<1?0x589742:0x367553,0,0,0,7)
 }
 const wheel=new Shape()
 for(const d of [-1,1]){
  beam(g,[22+d*2.36,1.1,-28],[22,6.58,-28],.14,white)
  beam(g,[22+d*2.36,1.1,-31],[22,6.58,-31],.14,white)
  wheel.geom(new T.TorusGeometry(4.83,.075,5,72),0,0,d*.31,white)
 }
 beam(g,[22,6.58,-31],[22,6.58,-28],.32,white)
 for(let i=0;i<32;i++){
  const a=i*Math.PI/16,x=4.82*Math.cos(a),y=4.82*Math.sin(a)
  beam(wheel,[0,0,0],[x,y,0],.032,white)
  wheel.ball(x,y,0,.258,.29,.46,steel,0,0,0,8)
  wheel.ball(x,y,0,.284,.274,.36,i%4?white:0xff6240,0,0,0,8)
 }
 g.mesh().userData.island=true
 const ride=wheel.mesh()
 ride.position.set(22,6.58,-29.5)
 ride.userData.island=true
 return t=>ride.rotation.z=t*.075
}
