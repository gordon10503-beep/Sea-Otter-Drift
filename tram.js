import {tourRules} from './tuning.js?v=82'
// East, north, west and south passages, then home through Blue Channel.
// Heights are hull centres. At -.98 the boarding deck clears the waves.
const stops=[
 [19,-10.5,34],[33,-5,32],[51,-4,31],[73,-6,30],
 [80,-.98,12],[82,-.98,0],[86,-5,-17],[76,-8,-39],
 [56,-7,-60],[37,-.98,-70],[16,-.98,-81],[0,-.98,-88],
 [-21,-8,-78],[-43,-8,-59],[-71,-.98,-44],[-82,-.98,-21],
 [-85,-4,0],[-77,-9,19],[-57,-8,34],[-34,-4,42],
 [-22,-.98,67],[0,-.98,80],[10,-6,76],[5,-8,55],
 [7,-7,42],[11,-9,36]
]
function itinerary(V){
 const points=[],n=stops.length
 let length=0
 for(let j=0;j<=n*48;j++){
  const i=Math.floor(j/48),u=j/48-i
  const [a,b,c,d]=[-1,0,1,2].map(k=>stops[(i+n+k)%n])
  const p=V(...b.map((v,k)=>k===1?v+(c[k]-v)*u*u*(3-2*u):
   v+.5*u*(c[k]-a[k]+u*(2*a[k]-5*v+4*c[k]-d[k]+u*(3*(v-c[k])+d[k]-a[k])))))
  if(j)length+=p.distanceTo(points[j-1].p)
  points.push({p,length})
 }
 function sample(m){
  let lo=0,hi=points.length-1
  while(hi-lo>1){
   const mid=(lo+hi)>>1
   if(points[mid].length<m)lo=mid
   else hi=mid
  }
  const a=points[lo],b=points[hi]
  return a.p.clone().lerp(b.p,(m-a.length)/(b.length-a.length))
 }
 return {length,sample}
}
// Blue Channel sightseeing service. One continuous loop with a slow boarding stop.
export function seaTram({Shape,group,scene,coast,floor,marker,V,courses}){
 const {sin,cos,atan2,max,min,PI}=Math
 const hull=new Shape(),navy=0x173c49,ochre=0x308689,trim=0xf8b544
 hull.ball(0,0,0,.99,.91,2.65,ochre,0,0,0,28)
 hull.ball(0,-.29,0,.96,.69,2.48,navy,0,0,0,24)
 hull.box(0,.835,0,1.21,.18,1.85,navy)
 hull.box(0,.94,0,1.13,.05,1.73,0xa66736)
 // Lantern room repeats the arcade's brass galleries and fluted dome.
 const glow=[1.85,1.58,.53],beacon=new Shape(),windows=[]
 hull.pole(0,.83,1.47,.47,.65,navy,.39,12)
 for(const y of [1.1,1.24,1.79])hull.pole(0,y,1.47,.51,.075,trim,.51,16)
 for(let j=0;j<8;j++){
  const a=PI*j/4
  hull.pole(.411*cos(a),1.51,1.47+.411*sin(a),.035,.56,navy,.034,6)
 }
 hull.ball(0,1.82,1.47,.51,.29,.51,0x248381,0,0,0,16)
 hull.pole(0,2.14,1.47,.095,.39,trim,.014,8)
 hull.pole(0,1.51,1.47,.35,.55,navy,.35,16)
 beacon.pole(0,1.51,1.47,.363,.55,glow,.363,16)
 // Brass hoops follow the ellipsoid and leave the boarding deck clear.
 for(const z of [-1.64,-.55,.55,1.64]){
  const r=Math.sqrt(1-(z/2.65)**2)
  hull.grid(32,2,(u,v)=>[1.012*r*cos(PI*2*u),.929*r*sin(PI*2*u),z+(v-.5)*.084,v===.5?trim:0x95642e])
 }
 hull.box(0,0,2.25,2.21,.12,.46,ochre)
 hull.box(0,0,2.25,.11,1.47,.45,ochre)
 hull.ball(0,.07,-2.05,.75,.63,.7,0x14435a,0,0,0,18)
 for(let k=-4;k<=4;k++)hull.box(0,.968,.177*k,1.08,.012,.019,trim)
 for(const d of [-1,1]){
  hull.box(.282*d,.96,1.51,.038,.082,.77,trim)
  for(let j=0;j<5;j++)hull.box(.279*d,1.16,1.31+j*.092,.024,.124,.041,0x537985)
 }
 const lights=new Shape()
 for(let i=0;i<3;i++)windows.push(new Shape())
 for(const d of [-1,1]){
  hull.box(d*.96,-.22,-.96,1.09,.12,.6,navy)
  for(let i=-1;i<=1;i++){
   const x=d*(.98-.07*i*i)
   hull.ball(x,.09,i,.08,.3,.3,navy)
   hull.ball(x+.026*d,.09,i,.078,.262,.262,trim)
   hull.ball(x+.047*d,.09,i,.068,.223,.223,navy)
   windows[i+1].ball(x+.061*d,.09,i,.069,.214,.214,glow)
  }
  hull.ball(d*.48,-.11,-2.51,.21,.21,.2,navy)
  lights.ball(d*.48,-.11,-2.64,.17,.17,.13,[2,2,1.47])
  hull.box(d*.96,-.146,-.93,1.08,.028,.076,trim)
 }
 // Scale vertices once so the collision grid and visible hull agree.
 const scale=1.45
 for(const g of [hull,lights,beacon,...windows])
  for(let i=0;i<g.p.length;i++)g.p[i]*=scale
 const body=hull.mesh(),lamp=lights.mesh(body),fan=new Shape()
 const stages=[beacon,...windows.reverse()].map(g=>g.mesh(body))
 stages.push(lamp)
 for(let j=0;j<4;j++){
  const a=j*PI/2
  fan.ball(.46*sin(a),.46*cos(a),0,.16,.52,.12,trim,0,0,-a,8)
 }
 const prop=fan.mesh(body)
 prop.position.z=2.68*scale
 for(const m of [body,prop,...stages])m.layers.set(1)
 const p=body.position,berth=V(19,floor(19,34)+2.26,34)
 p.copy(berth);body.rotation.y=-PI/2
 coast.attach(body,hull,'wreck')
 const icon=marker('tram')
 const smooth=u=>{u=max(0,min(1,u));return u*u*(3-2*u)}
 // Former ellipse averaged 1.24 m/s while underway.
 const route=itinerary(V),speed=tourRules.cruise*tourRules.speedScale,travel=route.length/speed
 let age=0
 const service={travel,body,lamp,stages,seat:V(),active:false,aboard:false,tick,get age(){return age},seek(t){age=t;tick(0)}}
 function tick(dt){
  const active=service.active=courses.every(c=>c.done)
  if(active){
   age+=dt
   const phase=max(0,age-tourRules.launchAt)%(travel+tourRules.boardingPause)
   const m=min(route.length,phase*speed)
   const at=route.sample(m)
   const ahead=route.sample((m+1)%route.length)
   const behind=route.sample((m+route.length-1)%route.length)
   p.copy(berth).lerp(at,smooth((age-2.15)/3.65))
   body.rotation.y=atan2(behind.x-ahead.x,behind.z-ahead.z)
   prop.rotation.z+=dt*6*smooth((age-1.62)/1.1)
  }
  stages.forEach((m,i)=>{m.visible=active&&age>=[.54,1.05,1.31,1.57,2.06][i]})
  service.seat.copy(p);service.seat.y+=1.17*scale
  icon(p.x,p.z,active,p.y)
 }
 tick(0)
 return service
}
