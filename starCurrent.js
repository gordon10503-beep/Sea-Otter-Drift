// An optional shortcut beyond Fan Coral Grove. No trail rewards or save keys.
export const currentGates=[[-44,35],[-52,37],[-60,41],[-66,48],[-70,56],[-74,64],[-81,70],[-88,77],[-95,83],[-102,89],[-109,95],[-116,101]]
 .map(([x,z],i)=>({x,y:-4.5,z,kind:'place',id:'flow'+i,name:'Starfall current '+(i+1)}))

const {sin,cos,hypot,PI}=Math
const wreckGates=[1,5,8]
const wrecks=[
 [-52,33,'The seabed crawler · Its track snapped on the way home.'],
 [-78,62,'The listening dish · Still pointed toward the bell.'],
 [-97,80,'The survey glider · A final ping from the broken wing.']
]

// Use the actual travel direction. Steering across the current, letting
// go, a vertical command or starting another action releases it immediately.
export function currentRide(onEnter){
 let last=-1,target=-1,until=0
 function stop(){last=target=-1;until=0}
 function swim(p,input,t){
  if(p.y> -2||p.y< -7||p.x> -39||p.z<30){stop();return}
  const speed=hypot(input.x,input.z)
  if(last>=0&&hypot(p.x-currentGates[last].x,p.z-currentGates[last].z)>2.2)last=-1
  if(speed<.3||Math.abs(input.y)>speed*.65){target=-1;return}
  for(const [j,g] of currentGates.entries()){
   if(last===j||(p.x-g.x)**2+(p.y-g.y)**2+(p.z-g.z)**2>1.48**2)continue
   const a=currentGates[j-1]||g,b=currentGates[j+1]||g
   const dot=(b.x-a.x)*input.x+(b.z-a.z)*input.z
   if(Math.abs(dot)<.32*speed*hypot(b.x-a.x,b.z-a.z))continue
   last=j;target=j+Math.sign(dot);until=t+1.25
   onEnter(j,t)
   break
  }
  const gate=currentGates[target]
  if(!gate||t>=until)return
  const x=gate.x-p.x,y=gate.y-p.y,z=gate.z-p.z
  if(x*input.x+z*input.z<.22*speed*hypot(x,z)){target=-1;return}
  input.set(x,y,z).setLength(11.8)
 }
 return {swim,stop}
}

function eddy({Shape},amber=false){
 const g=new Shape()
 // Broken bands spiral into the flow. Amber tips mark a machine below.
 for(let j=0;j<6;j++){
  const a=j*PI/3
  g.grid(12,2,(u,v)=>{
   const t=a+.93*u,r=1.52+.16*u+(v-.5)*(.035+.105*u)
   return [r*cos(t),r*sin(t),.12*sin(PI*u),v===1?[.69,2.15,2.4]:[.12,1.04,1.47]]
  })
  for(let i=0;i<4;i++){
   const t=a-.063*i,r=1.47-.042*i,w=.058-.011*i
   g.ball(r*cos(t),r*sin(t),-.18*i,w,w,w,amber?[2.6,1.36,.16]:[1.25,2.1,2.26],0,0,0,5)
  }
 }
 return g.mesh()
}

const iron=0x294556,rust=0x94442c,paint=0xe39832,ivory=0xf5ddac,black=0x122736
function salvage({Shape,beam,T,floor},j){
 const [x,z]=wrecks[j],y=floor(x,z)
 const g=new Shape(),signal=new Shape()
 function rim(a,b,c,r,w,col,rx=0,ry=0){
  g.geom(new T.TorusGeometry(r,w,5,20),a,b,c,col,rx,ry)
 }
 if(j===0){
  // A thrown track, arm with an open grab and a cracked sample tray.
  g.box(0,.75,0,1.58,.78,2.38,paint)
  g.box(0,1.2,-.4,1.31,.22,1.12,iron)
  for(const d of [-1,1]){
   for(let i=-2;i<=2;i++){
    g.ball(d*.87,.38,i*.5,.29,.34,.34,black)
    rim(d*1.14,.38,i*.5,.18,.046,rust,0,PI/2)
   }
   for(let i=-5;i<=5;i++){
    const loose=d>0&&i>0
    const u=d*.93+(loose?.23*i:0)
    g.box(u,loose?floor(x+u,z+i*.235)-y+.04:.7,i*.235,.55,.089,.199,iron,loose?.45:0)
   }
   g.box(.48*d,1.23,.67,.084,.25,.88,rust)
   g.ball(.53*d,.88,1.2,.16,.16,.09,ivory)
  }
  beam(g,[0,1.2,0],[.32,2.12,.26],.155,rust)
  beam(g,[.32,2.12,.26],[1.38,1.33,.65],.135,paint)
  for(const d of [-1,1])beam(g,[1.38,1.33,.65],[1.62,.87,.65+d*.26],.065,iron)
 }else if(j===1){
  // Parabolic receiver, missing panels, exposed radial ribs and feed horn.
  g.pole(0,.38,0,.84,1.34,iron,.34)
  rim(0,.75,0,.51,.08,rust,PI/2)
  const dish=(a,r)=>[r*cos(a),1.08+.3*r*r+.28*r*cos(a),r*sin(a)]
  for(let i=0;i<12;i++){
   const a=i*PI/6
   if(i!==2&&i!==3&&i!==9)g.grid(4,5,(u,v)=>[...dish(a+u*.51,.21+v*1.54),i%3?0x8da6a8:ivory])
   for(let k=0;k<4;k++)beam(g,dish(a,k*.445),dish(a,(k+1)*.445),.036,rust)
   if(i%4===0)beam(g,dish(a,1.58),[-.43,2.72,0],.033,iron)
  }
  g.pole(-.43,2.68,0,.22,.39,paint,.11)
 }else{
  // A bent glider with exposed battery ribs and a detached stabiliser.
  g.ball(0,.65,0,.48,.45,2.1,paint)
  g.ball(0,.65,1.67,.31,.32,.48,ivory)
  for(let i=-3;i<=3;i++)rim(0,.65,i*.32,.485-.018*i*i,.039,i%2?iron:rust)
  for(const d of [-1,1]){
   const length=d===1?1.1:2.25
   g.box(d*(.28+length/2),.57,-.16,length,.12,.65,ivory,d*.26)
   g.box(d*.38,.71,-1.59,.76,.095,.36,rust,d*.35)
  }
  g.box(1.88,floor(x+1.88,z+.56)-y+.045,.56,1.12,.13,.62,paint,1.17)
  g.box(0,1.02,-1.48,.11,.75,.51,iron)
  rim(0,.65,-2.11,.39,.067,paint)
  beam(g,[0,.65,-1.78],[0,.65,-2.18],.068,iron)
  for(let i=0;i<3;i++)beam(g,[0,.65,-2.13],[.34*cos(i*2.094),.65+.34*sin(i*2.094),-2.13],.061,black)
 }
 const mast=[-.54,0,-.18][j],h=[1.78,3.23,1.56][j]
 beam(g,[mast,.48,0],[mast,h,0],.046,iron)
 for(let i=0;i<3;i++)signal.pole(mast,h-.18*i,0,.113,.109,[2.4,1.45,.32])
 // Pin the silt and loose debris to the local floor, even on the slope.
 for(let i=0;i<22;i++){
  const a=i*2.4,r=1.2+1.5*sin(i*3.76)**2,u=r*cos(a),v=r*sin(a)
  g.ball(u,floor(x+u,z+v)-y-.06,v,.31,.18,.23,i%4?0x435767:rust,0,a,0,6)
 }
 const body=g.mesh(),lamp=signal.mesh(body)
 body.position.set(x,y,z)
 return {body,lamp,reply:0}
}

export function starCurrent(kit,sound,notice,reduced){
 const markers=[],sites=[],flashes=[]
 const ride=currentRide((j,t)=>{
  flashes[j]=t+.6
  sound.dash()
  if(!j||j===currentGates.length-1)notice('Starfall current · Steer aside to leave',2)
 })
 function show(m){
  m.layers.set(1)
  m.userData.submerged=true
  return m
 }
 function draw(eye,t,under){
  if(!markers.length){
   if(!under||eye.x> -14||eye.z<7)return
   const ring=eddy(kit),gold=eddy(kit,true)
   currentGates.forEach((g,i)=>{
    const a=currentGates[i-1]||g,b=currentGates[i+1]||g
    const source=wreckGates.includes(i)?gold:ring
    const m=show(i<2?source:source.clone())
    if(i>=2)ring.parent.add(m)
    m.position.set(g.x,g.y,g.z)
    m.rotation.order='YXZ'
    m.rotation.y=Math.atan2(b.x-a.x,b.z-a.z)
    markers.push(m)
   })
  }
  markers.forEach((m,i)=>{
   const d=eye.distanceToSquared(m.position)
   m.visible=under&&d>2.5&&d<32**2
   if(!m.visible)return
   m.rotation.z=i+(reduced()?0:t*.77)
   m.scale.setScalar(1+(reduced()?0:Math.max(0,(flashes[i]||0)-t)))
  })
  wrecks.forEach(([x,z],j)=>{
   const visible=under&&(eye.x-x)**2+(eye.z-z)**2<33**2
   if(!sites[j]&&visible){
    const site=sites[j]=salvage(kit,j)
    show(site.body);show(site.lamp)
    const trail=new kit.Shape()
    const gate=currentGates[wreckGates[j]]
    for(let k=0;k<7;k++){
     const f=k/7,h=gate.y-1.85-site.body.position.y
     trail.ball((gate.x-x)*(1-f)+.24*sin(k*2),h+(3-h)*f,(gate.z-z)*(1-f),.105,.125,.105,[2.4,1.45,.32],0,0,0,6)
    }
    site.beads=show(trail.mesh(site.body))
   }
   const site=sites[j]
   if(!site)return
   site.body.visible=visible
   if(!visible)return
   site.lamp.visible=reduced()||t<site.reply||sin(t*2+j)>.15
   site.beads.position.y=reduced()?0:.09*sin(t*1.7)
  })
 }
 function call(p,t){
  for(const [j,s] of sites.entries()){
   if(!s||p.distanceToSquared(s.body.position)>5**2)continue
   s.reply=t+3
   sound.surveySignal()
   notice(wrecks[j][2],4)
   return true
  }
  return false
 }
 function hint(p,t){
  for(const s of sites)if(s&&t>=s.reply&&p.distanceToSquared(s.body.position)<25)return 'Call beside the old survey gear'
 }
 return {...ride,draw,call,hint}
}
