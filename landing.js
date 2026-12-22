import * as T from './three.js'
import {V,clamp,mix} from './math.js?v=83'
const {sin,cos,abs,sqrt,min,max,PI}=Math,tau=PI*2

// Build the ferry, the pier and ticket office together with their collision surfaces.
export function buildLanding({Shape,group,scene,coast,hull,floor,tint,beam,hoop,rand}){
 const toFerry=new T.Matrix4()
 const ferry=group(scene,-7.6,0,-13)
 let s=new Shape()
 const ivory=0xfff9e9,navy=0x173650,red=0xf36039,glass=0x204563
 s.grid(42,5,(v,u,i,j)=>{
  let a=tau*v,[y,r,c]=[[-1.4,.65,navy],[-.15,.96,navy],[.55,1,navy],[.56,1,ivory],[1.15,1,ivory],[1.16,0,ivory]][j]
  return [r*7.3*cos(a),y,r*1.94*Math.sign(sin(a))*abs(sin(a))**.5,tint(c,.8+.2*sin(a))]
 })
 // Closed keel, including the underside you can reach by diving.
 s.grid(42,1,(u,v)=>{
  let a=tau*u,r=v*.65
  return [r*7.3*cos(a),-1.4,r*1.94*Math.sign(sin(a))*sqrt(abs(sin(a))),navy]
 })
 hull.add(s,'hull')
 for(let i=0;i<2;i++){
  let y=1.8+i*1.33,l=10-2*i
  s.box(-.3,y,0,l,1.31,3.14,ivory)
  s.box(-.3,y+.66,0,l+.58,.14,3.55,ivory)
  s.box(-.3,y+.57,0,l+.59,.09,3.56,i?red:navy)
  for(let d of [-1,1]){
  for(let j=0;j<l;j++){
  s.box(j-l/2+.22,y+.04,d*1.578,.82,.74,.05,glass)
  s.box(j-l/2+.22,y+.28,d*1.609,.82,.09,.012,0x638ea5)
  }
  s.box(-.3+d*l/2,y+.06,0,.035,.74,2.83,glass)
  }
 }
 for(let i=-11;i<=11;i++)for(let d of [-1,1]){
  let r=d*(1.9-.014*i*i*.46)
  s.box(i*.53,1.4,r,.028,.54,.028,ivory)
  for(let y of [1.45,1.68])s.box(i*.53,y,r,.57,.028,.028,ivory,d*i*.024)
  if(i%4==0)s.ball(i*.51,.69,d*1.96,.145,.145,.06,navy)
 }
 s.box(-2.3,4.34,0,1.45,1.24,1.3,red,0,.18);s.box(-2.43,4.98,0,1.5,.22,1.33,navy,0,.18)
 s.pole(.8,4.82,0,.055,2.5,ivory);s.box(.8,5.42,0,1.32,.07,.07,ivory)
 s.box(.53,5.91,0,.57,.31,.035,red)
 s.ball(2,4,0,.38,.37,.38,ivory)
 for(let i of [-3.8,3.4]){s.ball(i,1.84,1.76,.29,.29,.08,red);s.ball(i,1.84,1.806,.158,.158,.07,ivory)}
 // Twin navigation lights, ventilator grilles and slanting window reflections.
 for(const d of [-1,1]){
  s.box(3.8,3.93,d*1.65,.26,.13,.14,d<0?0xe14137:0x25c798)
  for(let k=0;k<4;k++)s.box(-2.32,4.22+.12*k,d*.66,.82,.055,.026,navy)
  for(let k=0;k<8;k++)s.box(k-3.83,3.11,d*1.607,.083,.48,.008,0x50859a,0,-.4)
 }
 s.mesh(ferry);ferry.rotation.y=.17
 // Ferry landing. The decking is high enough for the swimmer to pass below it.
 const pier=group(),posts=[],deck=-8.2,wood=0x966548,iron=0x314450,paint=0xe8e9d7
 // Cast each footing into the local sand. Collars, algae and flared
 // stone shoes share the parent geometry and collision transform.
 function footing(g,x,z,top,r,paint=0x445e60,X=x,Z=z){
  const bed=floor(X,Z),low=min(bed-.88,top-.3)
  g.pole(x,(top+low)*.5,z,r*1.09,top-low,paint,r,9)
  if(bed>=top-.3)return
  g.pole(x,bed+.12,z,r*1.72,1.14,0x536c70,r*1.31,8)
  g.pole(x,bed+.62,z,r*1.32,.17,0x618059,r*1.28,8)
  for(let y=top-.25;y>bed+.84;y-=2.65){
   g.pole(x,y,z,r*1.14,.15,0x283e47,r*1.14,8)
   g.pole(x,y-.13,z,r*1.13,.094,0x86734b,r*1.11,8)
  }
 }
 function trestle(g,x,z,width,depth,top){
  for(const d of [-1,1]){
   const Z=z+d*depth
   for(const sign of [-1,1])footing(g,x+sign*width,Z,top,.21)
   const low=max(floor(x-width,Z),floor(x+width,Z))+.6
   for(let h=top-.28;h>low+1.6;h-=3.45){
    const b=max(low,h-3.45)
    for(const sign of [-1,1])beam(g,[x+sign*width,h,Z],[x-sign*width,b,Z],.078,0x76614b)
    g.box(x,b,Z,width*2,.18,.2,0x3c5057)
   }
  }
 }
 let pierPart=0
 s=new Shape()
 for(let i=0;i<136;i++){
  let x=-24.6+i*.2
  s.box(x,1.17,deck,.196,.13,3.2,tint(0xb78e65,.86+rand()*.2))
  if(i%5==0)s.box(x,1.24,deck,.028,.008,3.15,wood)
 }
 for(let side of [-1,1]){
  let z=deck+side*1.36
  s.box(-11.1,1.01,z,27.22,.24,.2,wood)
  s.box(-11.1,.932,z+side*.101,27.2,.05,.02,0x49352a)
  for(let i=0;i<=9;i++){
  let x=2.18-2.94*i
  posts.push([x,z])
  s.pole(x,-8.36,z,.185,19.96,0x5b4336,.16)
  s.pole(x,-8.98,z,.199,18.26,0x384943,.181)
  for(let h of [.17,.76,1.58])s.pole(x,h,z,.185,.08,iron)
  s.pole(x,1.66,z,.18,.12,0xe1d3b8)
  if(i<9){
  beam(s,[x,.85,z],[x-1.02,-.34,z],.071,wood)
  beam(s,[x-2.94,.85,z],[x-1.91,-.34,z],.071,wood)
  }
  if(side>0&&i%2==0){
  coast.add(s,'wood',pierPart)
  pierPart=s.i.length
  hoop(s,x,.57,z+.22,.322,0x252831)
  coast.add(s,'tire',pierPart)
  pierPart=s.i.length
  for(let d of [-1,1])beam(s,[x+d*.18,.82,z+.2],[x,1.39,z+.17],.023,0x978664)
  }
  if(i>2&&!(i==3&&side<0)){
  s.pole(x,1.77,z,.045,1.07,paint)
  if(i<9)for(let h of [1.8,2.27])s.box(x-1.47,h,z,2.98,.053,.05,paint)
  }
  }
 }
 // Covered waiting area with a ridged green roof, bench and boarding sign.
 for(let x of [-1.94,1.94])for(let d of [-1,1]){
  let z=deck+1.12*d
  s.box(x,2.49,z,.132,2.52,.132,paint)
  s.box(x,1.57,z,.17,.63,.17,0x25565b)
  beam(s,[x,3.1,z],[x-Math.sign(x)*.55,3.68,z],.068,paint)
 }
 for(let d of [-1,1]){
  let z=deck+d*.838
  s.geom(new T.BoxGeometry(4.96,.12,1.81),0,3.95,z,0x276b6d,d*.34)
  s.box(0,3.62,deck+d*1.71,5.03,.116,.11,0x205053)
  for(let i=-10;i<=10;i++)beam(s,[i*.241,4.315,deck],[i*.241,3.72,deck+d*1.71],.023,0x428080)
  s.box(0,3.59,deck+d*1.1,4.42,.14,.15,paint)
 }
 s.box(0,4.305,deck,5.05,.1,.11,0x214f5c)
 s.box(0,3.25,deck+1.12,1.04,.57,.09,ivory)
 s.box(0,3.25,deck+1.17,.96,.5,.025,0x1d5468)
 s.box(.04,3.24,deck+1.19,.074,.35,.02,ivory)
 s.box(-.022,3.36,deck+1.19,.166,.056,.02,ivory,0,.46)
 for(let j=0;j<5;j++)s.box(0,1.7+j*.124,deck-.65,2.9,.095,.082,wood)
 s.box(0,1.67,deck-.45,2.92,.09,.46,wood)
 for(let x of [-1.2,1.2])s.box(x,1.43,deck-.43,.09,.48,.36,iron)
 for(let x of [-4.12,2.36,-11.4,-18.3]){
  let z=deck+1.27
  s.pole(x,2.94,z,.061,3.44,iron)
  s.pole(x,4.6,z,.17,.084,iron)
  s.pole(x,4.84,z,.13,.42,0xffeca6,.2)
  s.pole(x,5.12,z,.295,.184,iron,.03)
  for(let d of [-1,1])s.pole(x+.129*d,4.83,z,.017,.45,iron)
  s.pole(x,1.5,z,.12,.52,iron)
 }
 for(let x of [-1.94,-9.56,-15.44]){
  let z=deck+1.59
  hoop(s,x,2.12,z,.335,0xff602d)
  for(let a=0;a<4;a++)s.box(x+.335*cos(a*PI/2),2.12+.335*sin(a*PI/2),z,.174,.113,.164,ivory,0,a*PI/2)
 }
 for(let x of [-5.4,-7.1]){
  beam(s,[x,1.17,-9.7],[x,1.17,-11.6],.07,iron)
  beam(s,[x,2.06,-9.7],[x,2.06,-11.6],.035,paint)
  for(let z of [-9.7,-10.6,-11.5])s.pole(x,1.63,z,.03,.9,paint)
 }
 s.box(-6.25,1.18,-10.62,1.78,.12,1.94,wood)
 coast.add(s,'wood',pierPart)
 pierPart=s.i.length
 for(let x of [-3.72,-3.18]){
  s.pole(x,.87,-6.45,.032,1.76,0xc2c7bb)
  for(let j=0;j<6;j++)s.box(-3.45,.06+j*.27,-6.45,.56,.043,.05,0xb5b9ac)
 }
 coast.add(s,'ladder',pierPart)
 s.mesh(pier)
 // A public counter at deck level with a concrete caisson down to the water.
 // The front wall stays open to swimmers on the south side of the pier.
 const officeX=-8.15,officeZ=-6.31
 {
  const x=officeX,z=officeZ,g=new Shape(),front=z+1.28
  const cream=0xffebc7,siding=0xdf7050,trim=0x205361
  // A weathered foundation with a damp tide line and a darker foot.
  trestle(g,x,z,1.83,1.02,-2.18)
  g.box(x,-.625,z,4.26,3.45,2.56,0xc5bea9)
  g.box(x,-1.325,z,4.282,2.05,2.582,0x627d75)
  g.box(x,.96,z,4.41,.13,2.66,0x80786e)
  g.box(x,1.13,z,4.58,.21,2.78,0xead4ad)
  for(let d of [-1,1]){
   let edge=x+1.86*d
   g.box(edge,.43,front+.034,.14,1.12,.088,wood)
   g.box(edge,.66,front+.106,.195,.13,.102,iron)
   g.box(edge,.094,front+.106,.194,.12,.101,iron)
  }
  // Painted clapboards, framed ticket windows and a wraparound ledge.
  for(let i=0;i<16;i++){
   g.box(x,1.29+i*.133,z,4.25,.127,2.54,tint(siding,.89+.045*sin(i*5)))
  }
  g.box(x,2.27,z,4.192,2.11,2.5,0x8c4336)
  for(let d of [-1,1]){
   for(let k of [-1,1])g.box(x+2.09*d,2.28,z+1.25*k,.115,2.14,.128,cream)
   g.box(x+d*2.14,2.45,z,.076,1.15,1.54,cream)
   for(let i of [-1,1])g.box(x+d*2.19,2.45,z+.352*i,.035,1.02,.663,glass)
   g.box(x+d*2.18,1.88,z,.212,.085,1.67,trim)
  }
  for(let i=-1;i<=1;i++){
   let a=x+.857*i
   g.box(a,2.42,front,.863,1.18,.108,cream)
   g.box(a,2.42,front+.07,.775,1.064,.04,0x244d62)
   g.box(a,2.78,front+.098,.775,.311,.019,0x6791a0)
   g.box(a,2.63,front+.113,.81,.035,.024,cream)
   g.box(a-.28,2.28,front+.1,.074,.58,.014,0x3a6677)
  }
  g.box(x,1.824,front+.094,2.84,.09,.38,trim)
  g.box(x,1.879,front+.102,2.85,.036,.36,cream)
  for(let i=-8;i<=8;i++){
   const c=i%2?cream:0xd84e35
   g.geom(new T.BoxGeometry(.18,.059,.65),x+.18*i,3.116,front+.234,c,.335)
   g.box(x+.18*i,2.961,front+.534,.18,.122,.034,c)
  }
  hoop(g,x-1.715,2.34,front+.115,.262,red)
  for(let i=0;i<4;i++)g.box(x-1.715+.264*sin(i*PI/2),2.34+.264*cos(i*PI/2),front+.122,.101,.14,.148,cream,0,i*PI/2)
  g.box(x+1.695,2.52,front+.055,.49,.742,.086,trim)
  g.box(x+1.695,2.52,front+.11,.4,.65,.035,cream)
  for(let i=0;i<6;i++)g.box(x+1.695,2.74-.085*i,front+.14,.31-i*.023,.022,.027,i?trim:red)
  // Gabled zinc roof.
  for(let side of [-1,1]){
   const y=3.641
   g.geom(new T.BoxGeometry(4.87,.135,1.72),x,y,z+side*.773,trim,.412*side)
   for(let i=-11;i<=11;i++)beam(g,[x+.207*i,4.06,z],[x+.207*i,3.38,z+side*1.55],.019,0x50808a)
   g.tri([x+2.125*side,3.26,z-1.28],[x+2.125*side,3.26,z+1.28],[x+2.125*side,3.94,z],cream)
   g.box(x,3.274,z+1.557*side,4.94,.115,.11,cream)
  }
  g.box(x,4.04,z,4.97,.098,.112,trim)
  coast.add(g,'office')
  g.mesh(pier)
 }

 // Salt stains, intertidal barnacles and short ribbons of eelgrass.
 s=new Shape()
 for(let [x,z] of posts){
  for(let j=0;j<22;j++){
  let a=rand()*tau,y=.36-rand()**1.7*2.8,r=.016+rand()*.029
  s.ball(x+.182*cos(a),y,z+.182*sin(a),r,r*.78,r,tint(j%3?0xbcb399:0x52564c,.62+.38*rand()),0,0,0,5)
  }
  for(let j=0;j<8;j++){
  let a=j*PI*.25,l=.41+rand()*.81
  s.grid(1,7,(v,u)=>{
  let w=.18+u*.25+.08*sin(7*u),b=.074*(v-.5)*(1-u)
  return [x+w*sin(a)+b*cos(a),-.27-u*l,z+w*cos(a)-b*sin(a),tint(0x91a242,.45+.32*v+.25*u)]
  })
  }
 }
 s.mesh()

 const byDeck=(x,z)=>x>-24.7&&x<2.55&&abs(z-deck)<1.76
 function ferryContact(p,r){
  if(abs(p.x+7.6)>7.65+r||abs(p.z+13)>3.35+r||p.y< -1.58-r)return
  const local=p.clone().applyMatrix4(toFerry)
  // A pup pushed past the moving wall by another swimmer must always be
  // separated toward open water. The hull tapers from waterline to keel.
  let {x,y,z}=local
  let scale=y<-.15?mix(.65,.96,clamp((y+1.4)/1.25)):mix(.96,1,clamp((y+.15)/.7))
  let inside=y>=-1.4&&y<1.16&&(x/(7.3*scale))**2+(z/(1.94*scale))**4<.996
  let hit=hull.nearest(local,inside?2.1:r)
  if(hit){
   hit.point.applyMatrix4(ferry.matrixWorld)
   if(inside)hit.range=-hit.range
  }
  return hit
 }
 function moveFerry(time){
  ferry.position.y=sin(time*.74)*.069;ferry.rotation.z=.012*sin(time)
  ferry.updateMatrixWorld()
  toFerry.copy(ferry.matrixWorld).invert()
 }
 return {ferry,pier,footing,trestle,deck,posts,officeX,officeZ,byDeck,ferryContact,moveFerry,ivory,red,navy}
}
