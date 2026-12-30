import {ease,mix} from './math.js?v=83'
import {CatmullRomCurve3,DynamicDrawUsage,Sphere,Vector3} from './three.js'

const {PI,sin,cos,max,min,hypot}=Math,tau=PI*2
const bronze=0x985524,brass=0xe1a652,iron=0x243e42,patina=0x35716b,ink=0x081b25

function helmet({Shape,beam,tint},root){
 const g=new Shape()
 // A hammered copper bonnet. The old verdigris collects along the seams.
 g.grid(36,18,(u,v)=>{
  const a=tau*u,b=PI*(v-.5),x=cos(a)*cos(b),y=sin(b),z=sin(a)*cos(b)
  const stain=sin(x*11+y*5)+.65*sin(23*y-9*z)+.29*cos(41*x*z)
  const k=.73+.26*y-.25*x+.15*z+.17*stain
  return [.69*x,.493+.719*y,-.067+.68*z,tint(stain-y*.86>1.11?patina:0xc58445,k)]
 })
 // Concentric rolled edges around the open face and two barred side lights.
 for(const side of [-1,0,1]){
  const yaw=side*1.217,r=side?.252:.452,h=side?.529:.589
  const loc=(x,y,z)=>[x*cos(yaw)+z*sin(yaw),h+y,-.067+z*cos(yaw)-x*sin(yaw)]
  const band=(r0,r1,z0,z1,c)=>{
   g.grid(side?20:32,1,(u,v)=>{
    const a=tau*u,d=mix(r0,r1,v),light=.79+.21*sin(a)-.19*cos(a)+.09*v
    return [...loc(d*cos(a),d*sin(a),mix(z0,z1,v)),tint(c,light)]
   })
  }
  const front=side?.788:.738
  band(r*1.1,r*1.1,.372,front-.052,bronze)
  band(r*1.1,r*1.056,front-.052,front,brass)
  band(r*1.056,r*.866,front,front,0xc58e48)
  band(r*.866,r*.823,front,front-.026,brass)
  band(r*.823,0,front-.026,front-.026,side?0x103a41:ink)
  for(let i=0;i<12;i++){
   const a=tau*(i+.5)/12
   g.ball(...loc(r*.965*cos(a),r*.965*sin(a),front),.024,.024,.024,i%4?iron:patina,0,0,0,5)
  }
  if(side)for(const x of [-.103,0,.103]){
   const y=Math.sqrt(.051-x*x)
   beam(g,loc(x,y,front+.015),loc(x,-y,front+.015),.017,brass)
  }
 }
 // Buried neck flange, brass screw fitting and a battered lifting bail.
 g.pole(0,-.029,-.099,.844,.39,bronze,.593,20)
 g.pole(0,-.15,-.099,.858,.082,patina,.862,20)
 for(const side of [-1,1]){
  g.pole(.233*side,1.162,-.102,.087,.109,bronze)
  beam(g,[.233*side,1.191,-.102],[.141*side,1.311,-.102],.032,patina)
 }
 beam(g,[-.141,1.311,-.102],[.141,1.311,-.102],.033,brass)
 for(const [a,b,r,c] of [[.38,.58,.112,iron],[.574,.61,.134,brass],[.608,.724,.071,patina],[.711,.741,.125,bronze]]){
  beam(g,[a,.81,-.102],[b,.81,-.102],r,c)
 }
 for(let i=0;i<10;i++){
  const a=2.28+i*.062,x=.626*cos(a),y=.491+.63*sin(a)
  g.ball(x,y,.206,.04,.052,.04,i%2?0xb7a783:0x8d8b74,0,0,0,5)
 }
 const bonnet=g.mesh(root)
 bonnet.rotation.z=.209
}

function garden({Shape,tint},root,bed){
 const g=new Shape()
 for(let i=0;i<27;i++){
  const k=i*2.4,r=.713+.341*sin(i*5.49)**2,x=r*cos(k),z=r*sin(k)
  const s=.061+.155*cos(i*.58)**4
  g.ball(x,bed(x,z)-.023,z,s,s*.64,s*.81,i%3?0x717577:0xb08f6d,0,k,.23,5)
 }
 for(const side of [-1,1]){
  for(let i=0;i<6;i++){
   const x=side*(.809+.14*cos(i*2.6)),z=.014+.213*sin(i*3.46)
   const y=bed(x,z)-.054,h=.337+.465*sin(i+.22)**2
   g.grid(2,10,(u,v)=>{
    const w=(u-.5)*.143*sin(PI*(.09+.89*v)),a=v*6+2.6*i
    return [x+side*.23*v+.084*sin(a)*v+w*cos(a*.5),y+h*v-.074*w,
     z+.121*v*sin(5*v)+w*sin(a*.5),tint(i%2?0x8f8740:0x738734,.56+.54*v+.2*u)]
   })
  }
 }
 g.mesh(root)
}

function octopus({Shape,tint},body){
 const skin=new Shape(),eyes=new Shape()
 // Broad, breathing mantle, with raised papillae among smaller mottled patches.
 const shell=(a,b)=>{
  const r=cos(b)*(.947+.163*sin(b)),x=sin(a)*r,z=cos(a)*r,y=sin(b)
  return [.269*x-.052*y,.143+.302*y,.211*z-.064*y-.049]
 }
 skin.grid(34,20,(u,v)=>{
  const [x,y,z]=shell(tau*u,PI*(v-.5))
  const fleck=sin(54*x+33*y)*cos(79*z-45*y)+.61*sin(x*161+y*92)
  return [x,y,z,tint(fleck>1.02?0xff9552:0xfa5826,.82+.56*y-.61*x+.093*fleck)]
 })
 for(let i=0;i<32;i++){
  const a=2.4*i,b=.128+i*.039,s=.007+.01*sin(i*3.77)**2
  skin.ball(...shell(a,b),s,s*.91,s,i%3?0xf88844:0xffbc77,0,0,0,5)
 }
 skin.ball(0,-.016,.05,.251,.167,.194,0xf25a28,0,0,0,15)
 skin.ball(0,-.108,.057,.263,.102,.19,0xe85929,0,0,0,14)
 for(const d of [-1,1]){
  skin.ball(d*.177,.031,.158,.12,.102,.097,0xeb5325,0,-d*.28,d*.081,14)
  skin.ball(d*.193,.097,.16,.099,.047,.058,0xfa7031,0,0,-d*.22,11)
  eyes.ball(d*.178,0,.217,.074,.068,.061,0xbb4720,0,0,0,10)
  eyes.ball(d*.178,0,.229,.067,.061,.055,0xf8b44e,0,0,0,12)
  eyes.ball(d*.178,0,.266,.053,.024,.024,0x291521,0,0,0,11)
  eyes.ball(d*.178-.021,.012,.285,.01,.009,.006,0xffebbc,0,0,0,6)
  for(let j=0;j<5;j++)skin.ball(d*(.157+.021*j),-.043+.014*cos(j*2),.221-.013*j,.009,.009,.012,0xffbc7c,0,0,0,5)
 }
 skin.mesh(body)
 const gaze=eyes.mesh(body)
 gaze.position.y=.034
 return gaze
}

// Eight unequal, tapering arms. Precompute the two centre lines at rest and
// greeting, then bend the tube and its paired sucker cups together per ring.
function arms({Shape,tint},body,bed){
 const g=new Shape(),runs=[],n=24
 const curve=points=>new CatmullRomCurve3(points.map(p=>new Vector3(...p))).getSpacedPoints(n)
 const greeting=curve([[-.14,-.068,.016],[-.326,-.067,.038],[-.511,.077,.12],
  [-.624,.372,.165],[-.65,.564,.195],[-.56,.636,.203],[-.492,.583,.22],[-.534,.533,.236]])
 for(const side of [-1,1])for(let j=0;j<4;j++){
  const route=[
   [[.14,-.068,0],[.292,-.159,.066],[.475,-.209,.106],[.71,-.16,.086],
    [.78,.017,.109],[.685,.115,.14],[.604,.065,.154],[.645,.011,.159]],
   [[.14,-.061,.039],[.32,-.17,.116],[.471,-.36,.167],[.685,-.41,.21],
    [.829,-.317,.24],[.793,-.211,.275],[.731,-.239,.284]],
   [[.114,-.072,.081],[.212,-.18,.183],[.29,-.375,.252],[.476,-.514,.305],
    [.625,-.486,.39],[.604,-.39,.412],[.53,-.396,.42]],
   [[.046,-.081,.096],[.067,-.22,.236],[.112,-.442,.325],[.21,-.51,.432],
    [.352,-.454,.484],[.326,-.354,.495],[.235,-.39,.517]]
  ][j]
  const points=curve(route.map(([x,y,z],i)=>[x*side,y+.021*sin(i*side+j),z+.032*side*i/route.length]))
  const waving=side<0&&j===0
  const rings=points.map((p,i)=>{
   const t=i/n,r=.089*(1-t)**.86+.004
   const offset=bed(p.x,p.z+.744)+r-.716
   // Carry the curl up the slope instead of flattening the tip against
   // the sand. Each inner surface rolls independently as the arm flexes.
   p.y+=side>0&&j?(.236*p.x+.053*j*t):0
   p.y=max(p.y,offset)
   return {p,dest:waving?greeting[i]:p,t,r,centre:new Vector3()}
  })
  for(const [i,q] of rings.entries()){
   const {r}=q
   q.start=g.p.length
   for(let k=0;k<9;k++){
    const a=tau*k/8,c=cos(a),s=sin(a)
    const col=s>.53?0xff9761:0xf55c2b
    const v=g.v(r*c,r*s,0,tint(col,.86+.135*c+.13*cos(i*2.13+j+k)))
    if(i*k){
     const prev=rings[i-1].start/3+k
     g.i.push(prev-1,prev,v,prev-1,v,v-1)
    }
   }
   if(i>=3&&i<=20&&i%2===0)for(const side of [-1,1]){
    g.grid(6,2,(u,v)=>{
     const c=cos(u*tau),s=sin(u*tau),w=v===0?.39:v===.5?.307:.164
     return [r*(side*.411+c*w),r*(v===.5?1.163:v?.997:.779),r*s*w,v===.5?0xffdd9e:v?0xa34434:0xf39b66]
    })
   }
   q.end=g.p.length
  }
  const twist=side<0?[.36,-1.96,.82,1.84]:[-1.12,1.83,-1.36,.54]
  runs.push({rings,waving,phase:side*(j+1)*.94,twist:twist[j]})
 }
 const m=g.mesh(body),attr=m.geometry.attributes.position,rest=attr.array.slice()
 m.name='arms'
 attr.setUsage(DynamicDrawUsage)
 m.geometry.boundingSphere=new Sphere(new Vector3(),1.58)
 return (time,wave,spread)=>{
  for(const {rings,waving,phase,twist} of runs){
   const lift=waving?wave:0
   for(const {p,dest,t,centre} of rings){
    centre.lerpVectors(p,dest,lift)
    centre.x+=.024*t*sin(3.22*time-4*t+phase)+lift*t*t*.143*sin(time*5.13)
    centre.y+=.021*t*t*cos(2.1*time+5*t+phase)
    centre.z+=.036*t*t*sin(1.73*time+phase)
    const reach=mix(.29,1,ease(spread*1.45-t*.45))
    centre.x*=reach
    centre.y*=.49+.51*reach
    centre.z*=reach
   }
   for(let i=0;i<=n;i++){
    const {centre,start,end}=rings[i],a=rings[max(0,i-1)].centre,b=rings[min(n,i+1)].centre
    const dx=b.x-a.x,dy=b.y-a.y,dz=b.z-a.z,len=hypot(dx,dy,dz)||1,flat=hypot(dx,dy)||1
    const u=dx/flat,v=dy/flat,t=i/n
    const roll=twist*(.76+.21*sin(t*6+phase+time*.72))+.45*cos(t*5+phase)
    const c=cos(roll),s=sin(roll)
    for(let j=start;j<end;j+=3){
     const x=rest[j]*c-rest[j+1]*s,y=rest[j+1]*c+rest[j]*s,z=rest[j+2]
     attr.array[j]=centre.x-v*x-u*dz/len*y+dx/len*z
     attr.array[j+1]=centre.y+u*x-v*dz/len*y+dy/len*z
     attr.array[j+2]=centre.z+flat/len*y+dz/len*z
    }
   }
  }
  attr.needsUpdate=true
 }
}

export function reefOctopus(kit,site){
 const {scene,group,floor}=kit,{x,z}=site,y=floor(x,z)
 const root=group(scene,x,y,z),bed=(u,v)=>floor(x+u,z+v)-y
 helmet(kit,root)
 garden(kit,root,bed)
 const body=group(scene),eyes=octopus(kit,body),move=arms(kit,body,bed)
 for(const node of [root,body])node.traverse(m=>{
  if(!m.isMesh)return
  m.userData.submerged=true
  m.layers.set(1)
 })
 let lastTime,lastAge,lastCall
 function tick(time,age,p,callAge=Infinity){
  const distance=(p.x-x)**2+(p.y-y)**2+(p.z-z)**2
  root.visible=distance<40**2
  body.visible=age>=0&&distance<25**2
  if(!body.visible)return
  if(time===lastTime&&age===lastAge&&callAge===lastCall)return
  lastTime=time
  lastAge=age
  lastCall=callAge
  const arrive=ease(age/7),peek=ease(age/2.48)
  const wave=ease(callAge/.76)*(1-ease((callAge-4.75)/1.68))
  const breath=sin(2.86*time),lift=arrive*wave
  const scale=.72+.12*peek+.16*arrive
  body.position.set(x-.118+.067*arrive+.035*sin(time*.71)*lift,
   y+.561+.177*arrive+.015*breath+.111*lift,z+.379+.311*peek+.053*arrive+.088*lift)
  body.scale.set(scale*(1-.018*breath),scale*(1+.032*breath),scale)
  body.rotation.z=.039*sin(1.38*time)-.118*lift
  eyes.scale.y=1-.924*max(0,cos(time*1.051-1.72))**175
  move(time,lift,ease((age-.48)/6.52))
 }
 tick(0,-1,{x,y,z})
 return {tick,body}
}
