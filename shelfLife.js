// Local seeds keep the outer beds independent of the route taken to them.
import {LIMIT} from './world.js?v=323'
const {sin,cos,hypot,PI}=Math
function random(seed){
 let state=seed
 return ()=>((state=Math.imul(1664525,state)+1013904223>>>0)/4294967296)
}

// Each tuft has a single buried holdfast. Fold the long blades along a
// curved midrib, with alternating side leaves that trail in the same flow.
function tuft({Shape,tint},id){
 const rnd=random(173+id*1931),g=new Shape()
 const olive=[0x929138,0xc69334,0x68933a,0x498857][id%4]
 g.ball(0,-.16,0,.68,.51,.56,0x364947,.12,id,.18,7)
 if(id<8){
  for(let j=0;j<4;j++){
   const h=j===0?1:.34+.59*rnd(),phase=rnd()*6.28
   const lean=(rnd()-.3)*.32,side=(rnd()-.5)*.48
   const stem=t=>[lean*t+.052*t*sin(6*t+phase),t,side*t+.055*t*cos(5*t+phase)]
   // Heights are in metres here. The entire clump is scaled on placement.
   const length=6*h
   g.grid(3,12,(u,v)=>{
    const [x,y,z]=stem(length*v),w=.034+.012*(1-v)
    return [x+w*cos(2*PI*u),y,z+w*sin(2*PI*u),tint(olive,.56+.4*v)]
   })
   for(let k=0;k<9;k++){
    const v=.18+.092*k,[x,y,z]=stem(length*v)
    const a=phase+k*2.74,reach=.51+.81*rnd(),rise=.36+.53*rnd()
    g.grid(2,5,(u,t)=>{
     const w=(u-.5)*(.025+.39*sin(t*PI)**.7),b=a+.55*t
     return [x+t*(reach*cos(b)+.49)-w*sin(b),
      y+t*rise+.26*sin(t*4.3)+.064*sin(t*11+a)+.067*(u===.5?1:0)*sin(t*PI),
      z+t*reach*sin(b)+w*cos(b),tint(olive,(.59+.49*v+.12*t)*(u===.5?1.14:.81))]
    })
   }
   const [x,y,z]=stem(length)
   g.ball(x,y,z,.078,.121,.078,0xd2ab42,0,0,0,5)
  }
 }else{
  const hue=[0xe68446,0xad547f,0xe35540,0x9483d5][id%4]
  for(let j=0;j<10;j++){
   const x=rnd()-.5,z=rnd()-.5,h=.3+rnd()*.87,r=.055+.095*rnd()
   g.grid(7,4,(u,v)=>{
    const a=2*PI*u,w=r*[.86,.77,1,1.22,.64][Math.round(v*4)]
    return [x*(.72+v)+w*sin(a),h*[0,.52,.88,1,.91][Math.round(v*4)],z*(.68+v)+w*cos(a),
     v===1?0x512936:v===.75?0xffd089:tint(hue,.56+v)]
   })
  }
 }
 for(let i=0;i<17;i++){
  const x=rnd()-.5,z=rnd()-.5,h=.21+.7*rnd()
  g.grid(1,4,(u,t)=>[x+.35*t*t+(u-.5)*.11*(1-t),h*t-.09,z+.14*t*sin(i),tint(0x62955c,.46+.58*t)])
 }
 return g.mesh()
}

export function shelfLife(kit,makeSchool,schoolSize){
 const {floor,reduced}=kit,templates=[],beds=[],fish=[]
 let lastX=Infinity,lastZ=Infinity,used=0,groups=0,active=false
 // Cache terrain samples only. Mesh ownership stays with the reusable pools.
 const spacing=13,cells=new Map()
 function sample(cell,rnd){
   const {x,z}=cell
   cell.plants=[]
   const y=floor(x,z)
   if(y< -10){
    let top=y
    for(let k=0;k<8;k++)top=Math.max(top,floor(x+5*cos(k*.7854),z+5*sin(k*.7854)))
    if(top< -7){
     // Consume the same local draws even when the swim path crosses Old Drain.
     const spot={x,z,y:Math.max(top+3.4,y*(rnd()<.42?.33:.78)),phase:rnd()*6.28}
     if(!(x>103&&x<126&&z< -70&&z> -105))cell.spot=spot
    }
   }
   const bearing=1.18*sin(x*.05+z*.033)+.48*rnd()
   for(let k=0;k<5;k++){
    const along=k?13*rnd()-6.5:0,across=k?6*rnd()-3:0
    const a=x+along*cos(bearing)-across*sin(bearing),b=z+along*sin(bearing)+across*cos(bearing)
    const h=floor(a,b),id=(k===1||k===4||h> -5?8:0)+Math.floor(rnd()*4)+(k===2&&h<=-5?4:0)
    const scale=.67+.86*rnd(),angle=bearing+rnd()*1.6,phase=rnd()*6.28
    if(hypot(a-123,b-69)<5||hypot(a+113,b+80)<4)continue
    if(a>107&&a<121&&b< -74&&b> -101)continue
    if(h> -2.6||h< -23)continue
    cell.plants.push({a,b,h,id,scale,angle,phase,k})
   }
 }
 function place(eye){
  lastX=eye.x;lastZ=eye.z;used=groups=0
  const candidates=[]
  const cx=Math.floor(eye.x/spacing),cz=Math.floor(eye.z/spacing)
  // A one-cell margin around the 9x9 search prevents churn at boundaries.
  for(const [key,cell] of cells){
   if(Math.abs(cx-cell.i)>5||Math.abs(cz-cell.j)>5)cells.delete(key)
  }
  for(let i=cx-4;i<=cx+4;i++)for(let j=cz-4;j<=cz+4;j++){
   const key=i+','+j
   let cell=cells.get(key)
   if(!cell){
    const rnd=random(Math.imul(i,73856093)^Math.imul(j,19349663)^23459)
    const x=(i+.08+.84*rnd())*spacing,z=(j+.08+.84*rnd())*spacing
    if(hypot(x,z)<105||hypot(x,z)>LIMIT+4)continue
    if(hypot(x+118,z-116)<25||hypot(x,z-151)<12)continue
    cell={i,j,x,z,rnd}
    cells.set(key,cell)
   }
   const d=hypot(eye.x-cell.x,eye.z-cell.z)
   if(d>50)continue
   if(!cell.plants){
    sample(cell,cell.rnd)
    cell.rnd=null
   }
   if(cell.spot)candidates.push({...cell.spot,d})
   for(const {a,b,h,id,scale,angle,phase,k} of cell.plants){
    if(d>39&&k>1||d>28&&k>3)continue
    const model=templates[id]??=tuft(kit,id)
    model.visible=false
    let m=beds[used]
    if(!m){
     m=beds[used]=model.clone()
     m.layers.set(1);m.userData.submerged=true
     model.parent.add(m)
    }
    used++
    m.geometry=model.geometry
    m.position.set(a,h-.17,b)
    m.scale.set(scale,Math.min(scale,(-h-1.1)/6.6),scale)
    m.rotation.set(0,angle,0,'YXZ')
    m.userData.phase=phase
   }
  }
  candidates.sort((a,b)=>a.d-b.d)
  for(const spot of candidates.slice(0,6)){
   const m=fish[groups]??=makeSchool()
   groups++
   m.userData.spot=spot
   m.scale.setScalar(.77+spot.phase*.061)
   m.geometry.setDrawRange(0,(m.geometry.index.count/schoolSize)*(16+Math.floor(spot.phase*3)))
  }
 }
 function update(eye,t,under){
  const near=under&&hypot(eye.x,eye.z)>56
  if(!active&&!near)return
  if(near)update.prepare(eye)
  active=near
  const still=reduced()
  beds.forEach((m,i)=>{
   m.visible=near&&i<used&&eye.distanceToSquared(m.position)>1.6
   if(m.visible)m.rotation.z=still?0:.056*sin(t*.92+m.userData.phase)+.032*sin(t*.68+m.position.x*.24)
  })
  fish.forEach((m,i)=>{
   m.visible=near&&i<groups
   if(!m.visible)return
   const {x,y,z,phase}=m.userData.spot,a=t*.39+phase
   m.position.set(x+1.5*cos(a),y+.58*sin(a*.76),z+1.4*sin(a))
   m.rotation.y=phase-.16*t
  })
  return near&&groups?fish[0]:null
 }
 update.prepare=eye=>{
  if(hypot(eye.x,eye.z)>56&&hypot(eye.x-lastX,eye.z-lastZ)>4)place(eye)
 }
 return update
}
