import {ease} from './math.js?v=83'

// Both surfaces and the small eye spots ride the same travelling wave.
// A long tapering tail follows the bend with a little delay.
export function starSkate({Shape,scene,group,tint,floor},{x,z}){
 const {sin,cos,PI,abs,max}=Math
 const body=group(scene),skin=new Shape(),face=new Shape()
 const bed=floor(x,z),ink=0x25283e,rim=0xcac1aa
 const point=(u,v,side=1)=>{
  const w=abs(u),bow=w**.76
  const X=u*1.26,Z=-.82+.89*bow+v*(1.66-1.59*bow)
  const arch=.021+.054*(1-w)+.134*Math.exp(-22*u*u)
  const Y=side*(.006+arch*sin(PI*v)**.72)+.048*(1-v)**4
  return [X,Y,Z]
 }
 for(const side of [1,-1])skin.grid(30,14,(a,v,i,j)=>{
  const u=2*a-1
  const speck=.92+.21*sin(41*i+j*7.1)+.08*sin(19*j+.71*i)
  const colour=i*j===0||i===30||j===14?rim:side===1?0x857090:0xd8c5ad
  return [...point(u,v,side),tint(colour,side===1?speck:.96+.06*sin(i))]
 })
 for(const d of [-1,1]){
  for(let i=0;i<20;i++){
   const u=d*(.24+.65*(i*.618%1)),v=.14+.66*(.41*i%1)
   const [a,b,c]=point(u,v)
   skin.ball(a,b+.006,c,.015,.007,.019,0xf6cb89,0,0,0,5)
  }
  const [a,b,c]=point(.523*d,.37)
  for(const [h,r,colour] of [[.008,.109,0xe8be89],[.016,.078,ink],[.025,.035,[.46,1.17,1.39]]])
   skin.ball(a,b+h,c,r,.011,r*.94,colour,0,0,0,8)
  face.ball(.115*d,.145,-.436,.081,.074,.127,0x99899e)
  face.ball(.121*d,.178,-.489,.057,.059,.068,ink)
  face.ball(.129*d,.197,-.548,.015,.017,.014,0xffffff,0,0,0,6)
  face.ball(.147*d,.136,-.281,.05,.027,.069,0x453b54)
  for(let i=0;i<5;i++)skin.ball(.156*d,-.137,.033*i-.217,.062,.011,.009,0x76626c,0,d*.18,0,5)
 }
 skin.grid(8,18,(u,v)=>[
  (.096-.084*v)*cos(2*PI*u),.044+(.085-.067*v)*sin(2*PI*u),.47+1.24*v,tint(0x786681,.86+.26*sin(2*PI*u))])
 for(const a of [1.21,1.44])skin.tri([0,.04,a],[0,.189,a+.14],[0,.049,a+.18],0x9f8990)
 for(let j=0;j<14;j++){
  const t=j/14
  skin.ball(0,.217-.129*t,-.04+t*1.34,.016,.026,.014,0xe7bd92,0,0,0,5)
 }
 const disc=skin.mesh(body),eyes=face.mesh(body),buffer=disc.geometry.attributes.position
 for(const mesh of [disc,eyes]){
  mesh.layers.set(1);mesh.userData.submerged=true
 }
 disc.geometry.computeBoundingSphere()
 disc.geometry.boundingSphere.radius+=.6
 function tick(time,age,p,callAge=Infinity){
  const d=(p.x-x)**2+(p.y-bed)**2+(p.z-z)**2
  body.visible=age>=0&&d<28**2
  if(!body.visible)return
  const turn=ease(callAge/1.7)*(1-ease((callAge-5)/2.6)),s=time*.47
  const t=time*3.52+.19*sin(time*.45),swoop=1-ease(age/6)
  body.position.set(x+1.09*sin(s)*(1-turn),
   bed+2.38+.21*cos(s*2)+.42*turn+1.07*swoop,z+.56+.97*cos(s)*(1-turn)+2.8*swoop)
  const facing=s-PI/2,delta=PI+.47-facing
  body.rotation.set(.087*sin(t)+.12*turn,facing+turn*Math.atan2(sin(delta),cos(delta)),.18*cos(s)*(1-turn),'YXZ')
  const rest=skin.p,out=buffer.array
  for(let i=0;i<rest.length;i+=3){
   const u=abs(rest[i])*.794,v=rest[i+2],tail=max(0,v-.66)
   out[i]=rest[i]+.14*tail*sin(t-2.4*v)
   out[i+1]=rest[i+1]+.41*u*u*sin(t-3.7*v-1.1*u)+.054*tail*cos(t-3.1*v)
  }
  buffer.needsUpdate=true
 }
 return {tick,body}
}
