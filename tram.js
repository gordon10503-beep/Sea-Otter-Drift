// Blue Channel sightseeing service. One continuous loop with a slow boarding stop.
export function seaTram({Shape,group,scene,coast,floor,marker,V,courses}){
 const {sin,cos,atan2,max,min,PI}=Math
 const hull=new Shape(),navy=0x173649,ochre=0xe59223,trim=0xfcc865
 hull.ball(0,0,0,.99,.91,2.65,ochre,0,0,0,28)
 hull.ball(0,-.29,0,.96,.69,2.48,navy,0,0,0,24)
 hull.box(0,.835,0,1.21,.18,1.85,navy)
 hull.box(0,.94,0,1.13,.05,1.73,0xa66736)
 hull.box(0,.86,1.51,.54,.9,.74,navy)
 hull.pole(0,1.49,1.52,.075,.74,trim)
 hull.box(0,1.85,1.43,.17,.16,.34,navy)
 hull.box(0,0,2.25,2.21,.12,.46,ochre)
 hull.box(0,0,2.25,.11,1.47,.45,ochre)
 hull.ball(0,.07,-2.05,.75,.63,.7,0x14435a,0,0,0,18)
 for(let k=-4;k<=4;k++)hull.box(0,.968,.177*k,1.08,.012,.019,trim)
 for(const d of [-1,1]){
  hull.box(.282*d,.96,1.51,.038,.082,.77,trim)
  for(let j=0;j<5;j++)hull.box(.279*d,1.16,1.31+j*.092,.024,.124,.041,0x537985)
 }
 const lights=new Shape()
 for(const d of [-1,1]){
  hull.box(d*.96,-.22,-.96,1.09,.12,.6,navy)
  for(let i=-1;i<=1;i++){
   const x=d*(.98-.07*i*i)
   hull.ball(x,.09,i,.08,.3,.3,navy)
   lights.ball(x+.045*d,.09,i,.063,.224,.224,[1.7,1.34,.55])
  }
  hull.ball(d*.48,-.11,-2.51,.21,.21,.2,navy)
  lights.ball(d*.48,-.11,-2.64,.17,.17,.13,[2,2,1.47])
  lights.ball(d*.135,1.23,1.13,.105,.058,.045,0xffdc78)
 }
 const body=hull.mesh(),lamp=lights.mesh(body),fan=new Shape()
 for(let j=0;j<3;j++){
  const a=j*PI*2/3
  fan.ball(.28*sin(a),.28*cos(a),0,.113,.34,.073,trim,0,0,-a)
 }
 const prop=fan.mesh(body)
 prop.position.z=2.7
 body.layers.set(1);lamp.layers.set(1);prop.layers.set(1)
 const p=body.position,berth=V(19,floor(19,45)+1.18,45)
 p.copy(berth);body.rotation.y=-PI/2
 coast.attach(body,hull,'wreck')
 const icon=marker('tram')
 let age=0
 const service={body,lamp,seat:V(),active:false,aboard:false,tick}
 function tick(dt){
  const active=service.active=courses.every(c=>c.done)
  lamp.visible=active
  if(active){
   age+=dt
   const phase=max(0,age-6)%52
   const a=min(1,phase/46)*2*PI
   const x=19+6.8*sin(a),z=26+19*cos(a)
   const h=max(floor(x,z)+3.1,-6.2-3.35*cos(a*2))
   const f=min(1,age/6)
   p.set(x,berth.y+(h-berth.y)*f*f*(3-2*f),z)
   body.rotation.y=atan2(-6.8*cos(a),19*sin(a))
   prop.rotation.z+=dt*5
  }
  service.seat.copy(p);service.seat.y+=1.16
  icon(p.x,p.z,active)
 }
 tick(0)
 return service
}
