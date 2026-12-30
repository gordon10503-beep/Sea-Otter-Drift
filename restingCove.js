import {readSave,readText,writeSave} from './saves.js?v=82'
import {ease} from './math.js?v=83'

const {sin,cos,min}=Math
const iron=0x273d48,cedar=0x955338,trim=0xf1d29b,plank=0xc18956,teal=0x256069,
 rust=0xbd4028,beamEnd=0x673e30,brass=0xfeb954,glass=0x234758,dim=0x687b74
const colours=[[1.72,.83,.31],[.28,1.55,1.8],[1.44,.65,1.92]]
const designs=['Scallop shells','Sea glass','Paper lanterns']
const key='otter-resting-cove-v1'

export function coveDecor(){
 const data=readSave(key)
 const writable=readText(key)==null||data?.version===1
 let style=Number.isInteger(data?.style)&&data.style>=0&&data.style<3?data.style:0
 return {get style(){return style},next(){
  style=(style+1)%designs.length
  const saved=writable&&writeSave(key,{...data,version:1,style})
  return designs[style]+(saved?'':' · This visit only')
 }}
}

// A converted watch hut on the south shore. Drive the piles into the
// individual soundings so the inspection lane underneath is open.
function watchHouse({Shape,coast,beam,hoop,floor,tint}){
 const frame=new Shape(),detail=new Shape(),hull=new Shape()
 const roof=4.46,slope=.59,ledge=2.88
 for(const z of [154.55,156.24,158.62])for(const x of [-3.43,-1.91,1.91,3.43]){
  const bottom=min(-.1,floor(x,z)-.41)
  const top=z===154.55&&Math.abs(x)>3?1.65:.79
  for(const g of [frame,hull])g.pole(x,(bottom+top)*.5,z,.13,top-bottom,beamEnd,.115,8)
  frame.pole(x,-.04,z,.137,.43,0x374943,.134,8)
  for(const y of [.24,.62,top-.07])frame.pole(x,y,z,.14,.069,iron,.14,8)
  if(top>1)frame.pole(x,top,z,.147,.08,trim)
 }
 for(const x of [-3.43,3.43]){
  beam(frame,[x,.58,154.56],[x,-.55,155.98],.089,cedar)
  beam(frame,[x,-.34,154.56],[x,.59,156.25],.089,plank)
  const side=Math.sign(x)
  for(let i=1;i<=6;i++){
   const z=154.56+i*.69
   frame.pole(x,1.16,z,.048,.72,teal)
   if(i===1||i===6)frame.pole(x,1.61,z,.092,.2,brass)
  }
  for(const y of [1.18,1.51])frame.box(x,y,156.97,.09,.087,3.62,trim)
  for(const z of [155.35,157.4]){
   hoop(detail,x,.51,z,.228,iron)
   beam(detail,[x,.72,z],[x,1.2,z],.023,plank)
  }
  for(let i=0;i<3;i++){
   const z=156.4+i*.78
   frame.box(side*2.32,2.06,z,.08,1.06,.62,glass)
   for(const y of [1.51,2.09,2.59])detail.box(side*2.38,y,z,.11,.052,.64,trim)
  }
 }
 for(const x of [-3.43,-1.91,1.91,3.43])frame.box(x,.67,156.63,.26,.28,4.64,beamEnd)
 for(let i=0;i<21;i++)frame.box(0,.821,154.37+i*.225,7.37,.13,.22,tint(plank,.91+.08*cos(i*4)))
 frame.box(0,.69,154.29,7.38,.255,.138,cedar)
 hull.box(0,.73,156.6,7.35,.32,4.67,iron)
 frame.box(0,1.894,157.26,4.55,2.03,3.06,teal)
 hull.box(0,1.89,157.26,4.59,2.1,3.07,teal)
 for(let i=0;i<13;i++)frame.box(0,1.01+.152*i,155.707,4.56,.14,.059,tint(teal,.88+.14*sin(i*4)))
 for(const x of [-2.24,-1.75,-.47,.47,1.75,2.24])frame.box(x,1.91,155.61,.107,2.1,.18,trim)
 // Half-glazed door, narrow copper sill, brass lever and a round fanlight.
 frame.box(0,1.796,155.594,.806,1.81,.094,rust)
 frame.box(0,2.185,155.54,.66,.69,.048,glass)
 for(let i=-1;i<=1;i++)frame.box(.193*i,1.376,155.53,.146,.72,.052,cedar)
 detail.box(-.26,1.81,155.47,.18,.049,.081,brass)
 frame.box(0,.91,155.33,1.04,.1,.52,beamEnd)
 for(const side of [-1,1]){
  const x=side*1.12
  frame.box(x,2.06,155.575,1.11,1.05,.094,glass)
  for(const y of [1.54,2.62])frame.box(x,y,155.49,1.32,.092,.22,trim)
  for(const dx of [-.18,.18])detail.box(x+dx,2.06,155.49,.037,1.04,.06,trim)
  detail.box(x,2.14,155.49,1.11,.044,.062,trim)
  frame.box(x,1.42,155.39,1.28,.218,.3,plank)
  for(let i=0;i<11;i++){
   const u=x-.53+.106*i
   detail.ball(u,1.56,155.34,.086,.088+.059*sin(5*i),.077,i%3?0x506b36:0xe48535,0,0,.47*cos(i),5)
  }
  const angle=-side*Math.atan(slope)
  frame.box(side*1.45,roof-1.45*slope,157.13,3.45,.159,4.27,rust,0,angle)
  hull.box(side*1.45,roof-1.45*slope,157.13,3.42,.18,4.25,iron,0,angle)
  for(let j=0;j<17;j++)detail.box(side*1.45,roof+.082-1.45*slope,155.05+.26*j,3.44,.072,.041,0x88372d,0,angle)
  frame.box(side*1.45,roof-1.45*slope,154.97,3.49,.174,.13,trim,0,angle)
  beam(frame,[2.24*side,2.41,155.46],[1.67*side,3.31,155.46],.092,plank)
  detail.box(side*2.71,2.73,157.12,.119,.125,4.34,iron)
 }
 for(const z of [155.38,158.87])frame.tri([-2.47,ledge,z],[2.47,ledge,z],[0,roof,z],0x95533c)
 for(let j=0;j<9;j++)detail.box(0,ledge+.08+j*.149,155.357,4.48-.49*j,.124,.079,cedar)
 frame.box(0,ledge,155.28,5.45,.15,.2,trim)
 frame.box(0,roof+.041,157.13,.16,.162,4.37,iron)
 hoop(frame,0,3.49,155.238,.283,trim)
 frame.ball(0,3.49,155.236,.26,.26,.053,glass)
 detail.box(0,3.49,155.153,.5,.039,.046,brass)
 detail.box(0,3.49,155.153,.039,.5,.046,brass)
 frame.box(1.67,3.82,158.29,.46,1.69,.55,beamEnd)
 for(let j=0;j<5;j++)detail.box(1.67,4+j*.14,158.29,.49,.034,.57,cedar)
 frame.box(1.67,4.69,158.29,.59,.127,.65,iron)
 frame.pole(-1.83,4.33,157.45,.045,2.69,iron)
 beam(frame,[-2.12,4.75,157.45],[-1.53,4.75,157.45],.036,brass)
 // The archive antenna has two fallen spars and a line of ceramic insulators.
 for(let i=0;i<3;i++)frame.box(-1.83,5.06+i*.21,157.45,1.36-.23*i,.043,.05,trim,0,-.17)
 frame.pole(-1.83,5.68,157.45,.087,.16,brass)
 for(const x of [-3.17,3.17]){
  frame.pole(x,1.14,156.16,.282,.55,cedar,.28,12)
  for(const y of [.99,1.31])detail.pole(x,y,156.16,.292,.043,iron,.292,12)
 }
 for(let j=0;j<4;j++)detail.box(2.6,.73-.294*j,154.095,.58,.061,.084,brass)
 for(const x of [2.31,2.89])frame.pole(x,.52,154.11,.036,1.38,teal)
 // Three floats record the return of the helmet, inlet and deep visitors.
 const lanterns=[]
 for(let i=0;i<3;i++){
  const x=(i-1)*.83,z=154.12
  frame.box(x,.743,z,.149,.145,.41,iron)
  beam(detail,[x,.75,z],[x,.437,z-.09],.018,trim)
  frame.ball(x,.424,z-.09,.167,.19,.167,dim,0,0,0,9)
  const g=new Shape()
  g.ball(x,.424,z-.09,.178,.199,.178,colours[i],0,0,0,9)
  lanterns.push(g.mesh())
 }
 coast.add(hull,'wood')
 const hut=frame.mesh(),fine=detail.mesh()
 hut.userData.island=fine.userData.fine=true
 return {fine,lanterns}
}

function garland({Shape,beam,hoop}){
 const rope=new Shape(),choices=[]
 const y=x=>1.23+.035*x*x
 let a=[-3.43,y(-3.43),154.51]
 for(let j=1;j<=24;j++){
  const x=-3.43+6.86*j/24,b=[x,y(x),154.51]
  beam(rope,a,b,.019,beamEnd)
  a=b
 }
 rope.mesh()
 for(let j=0;j<3;j++){
  const g=new Shape()
  for(let i=-5;i<=5;i++){
   const x=i*.563,h=y(x)-.21,z=154.51
   g.pole(x,h+.134,z,.014,.17,trim)
   if(j===0){
    for(let n=-3;n<=3;n++){
     const a=n*.31
     beam(g,[x,h+.08,z],[x+.136*sin(a),h+.052-.169*cos(a),z+.032*cos(a)],.028,n%2?trim:0xe89b72)
    }
   }else if(j===1){
    g.ball(x,h,z,.124,.125,.124,colours[(i+6)%3],0,0,0,9)
    hoop(g,x,h,z,.113,teal)
   }else{
    g.pole(x,h,z,.09,.182,i%2?0xff8043:0xffdc81,.09,8)
    for(const d of [-1,1])g.pole(x,h+.097*d,z,.096,.031,iron,.096,8)
    g.pole(x,h-.15,z,.015,.087,rust)
   }
  }
  choices.push(g.mesh())
 }
 return choices
}

// The ring traces a little backwater in front of the hut. The centre
// stays clear for a floating otter and its companions.
function tideRing({Shape,wave}){
 const g=new Shape(),sparks=new Shape()
 for(let j=0;j<27;j++){
  const a=j*2.4,l=.53+.22*cos(j*7),r=2.54+.22*sin(j*7),x=r*cos(a),z=.8*r*sin(a)
  if(z<-.83)continue
  // Short folded blades tethered to a gas bladder, with their ends
  // dipping just under the swell. Leave a gap on the approach from sea.
  g.grid(8,2,(t,s)=>{
   const w=(s-.5)*.22*sin(t*3.12)**.58+.09*sin(t*6+j)+.27*t*t
   return [x-t*l*sin(a)+w*cos(a),.025+.026*sin(9*t+j)-.16*t**4-.02*(2*s-1)**2,
    z+t*l*cos(a)+w*sin(a),s===.5?0xb29b36:j%3?0x607334:0x946c2e]
  })
  g.ball(x+.09*cos(a)*sin(j),.025,z+.09*sin(a)*sin(j),.07,.064,.083,0xad8542,0,0,0,5)
 }
 for(let i=0;i<98;i++){
  const a=i*2.4,r=1.5+1.28*sin(i*13)**2
  sparks.ball(r*cos(a),.042*sin(i*7),r*sin(a),.026,.031,.074,colours[i%3],0,-a,0,5)
 }
 const ring=g.mesh(),glints=sparks.mesh()
 return (time,age)=>{
  ring.position.set(0,wave(0,151)-.009,151)
  ring.rotation.x=.009*sin(time*1.7)
  glints.visible=age>=0&&age<12
  if(!glints.visible)return
  glints.position.set(0,wave(0,151)+.014,151)
  glints.rotation.y=-age*.46
  const k=ease(age/1.3)*ease((12-age)/2.1)
  glints.scale.set(.69+.29*k,k,.69+.29*k)
 }
}

export function restingCove(kit){
 const {fine,lanterns}=watchHouse(kit)
 const options=garland(kit),water=tideRing(kit)
 return {tick(time,d,style,lights,age){
  fine.visible=d<32**2
  options.forEach((mesh,i)=>mesh.visible=i===style&&d<40**2)
  lanterns.forEach((mesh,i)=>mesh.visible=lights[i])
  water(time,age)
 }}
}
