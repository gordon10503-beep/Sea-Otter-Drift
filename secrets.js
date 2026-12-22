import {rewards} from './tuning.js?v=82'
import {slots,readSave,writeSave} from './saves.js?v=82'
// These retired structures are local to this save. Damage belongs to
// one visible joint, not to the whole building or an area around the player.
export const knockGoal=rewards.hitsPerSupport
const key=slots.damage
const stage=knockGoal/5
const clamp=x=>Math.max(0,Math.min(1,x))
const smooth=x=>{const u=clamp(x);return u*u*(3-2*u)}
const {sin,cos,PI}=Math
export function oldHarbour({footing=()=>{},Shape,coast,beam,hoop,floor,V,button}){
 const saved=readSave(key)||{}
 const seams=[],ink=0x233a3e,sea=0x256769,cream=0xffe4b3,rust=0xaa4620,wood=0x7a4930,glass=0x1e4751
 function make(id,name,x,z,front){
  const boat=id==='tug',kind=boat?'wreck':'wood'
  const previous=Number.isInteger(saved[id])?Math.max(0,saved[id]):0
  // Legacy saves used 50. Preserve completed wrecks and leave the last
  // hit to the player when the goal drops below an unfinished count.
  const count=previous>=(saved.goal||50)?knockGoal:Math.min(knockGoal-1,previous)
  const piece={id,name,boat,x,z,kind,count,front,parts:[],splits:[],point:V(x,.148,z+front),base:floor(x,z),at:null}
  seams.push(piece)
  return piece
 }
 function section(site,g,part){
  const mesh=g.mesh()
  mesh.userData.island=true
  mesh.position.set(site.x,0,site.z)
  site.parts.push({mesh,part})
  coast.attach(mesh,g,site.kind)
  return mesh
 }
 // Fractures follow the actual surface. The original split branches every
 // six knocks, including when the player returns on a later visit.
 function joint(s,parent){
  const z=s.front+.012*(s.face??1)
  for(let i=0;i<5;i++){
   const g=new Shape(),side=i%2?1:-1
   const a=[0,.27,z],b=[side*(.06+i*.042),.41-i*.048,z],c=[b[0]+side*.033,b[1]-.043,z],d=[c[0]+side*(.13+i*.03),c[1]+(i%3-1)*.12,z]
   if(!i){
    beam(g,[.05,-.14,z],[-.08,.12,z],.028,0x321d17)
    beam(g,[-.08,.12,z],a,.029,0x321d17)
    beam(g,a,[.086,.57,z],.023,0x321d17)
   }
   beam(g,a,b,.017,0x291915);beam(g,b,c,.015,0x291915);beam(g,c,d,.012,0x291915)
   // Match the centreline of the tug's tapered hull, including the flare.
   if(s.boat)for(let j=0;j<g.p.length;j+=3){
    const w=.72+.28*Math.sqrt(clamp((g.p[j+1]+.69)/1.52)),u=g.p[j]/(2.99*w)
    g.p[j+2]+=1.049*w*Math.sqrt(1-u*u)*(1-.26*u)-s.front
   }
   if(s.style==='span')for(let j=0;j<g.p.length;j+=3)g.p[j]*=.66
   const split=g.mesh(parent)
   if(!parent)split.position.set(s.x,0,s.z)
   split.visible=s.count>=stage*i
   s.splits.push(split)
  }
 }
 {
  const s=make('tug','Pilot Tug',-16,1.5,.98),h=new Shape()
  // Swept prow, keel, rubbing strip and rust-stained riveted waterline.
  h.grid(36,9,(u,v)=>{
   const a=u*2*PI,X=cos(a),w=.72+.28*Math.sqrt(v)
   return [2.99*X*w,-.69+1.52*v+.24*Math.max(0,X)**4,1.049*sin(a)*w*(1-.26*X),v<.3?0x553026:v<.79?sea:v<.89?cream:ink]
  })
  h.ball(0,-.65,0,2.17,.136,.775,ink,0,0,0,15)
  h.ball(-.05,.804,0,2.976,.082,1.037,wood,0,0,0,22)
  for(let d of [-1,1]){
   for(let x of [-1.74,1.53]){
    hoop(h,x,.37,d*(x<0?1:.756),.253,0x20292a)
    beam(h,[x,.89,d*.66],[x,.58,d*(x<0?1:.756)],.028,cream)
   }
  }
  h.box(.32,1.29,0,1.81,.94,1.51,cream)
  h.box(.32,1.76,0,1.87,.5,1.54,glass)
  for(const d of [-1,1])for(let x=-.57;x<=1.24;x+=.59)h.box(x,1.76,d*.77,.068,.52,.067,cream)
  h.box(.32,2.06,0,2.14,.13,1.78,sea)
  h.pole(-1.12,1.65,0,.332,1.69,rust,.245,12)
  h.pole(-1.12,2.455,0,.26,.27,ink,.26,12)
  h.pole(.38,2.72,0,.04,1.29,cream)
  h.box(.38,3.03,0,.925,.053,.09,ink)
  h.tri([.38,3.27,0],[.38,2.98,0],[1.06,3.16,.08],0xf39540)
  joint(s,section(s,h,0))
 }
 {
  const s=make('shed','Bait Shed',11,11.5,1.605),pier=new Shape(),house=new Shape(),roof=new Shape()
  for(let i=-2;i<=2;i++)for(const d of [-1,1]){
   const x=i*.96,z=d*1.33
   footing(pier,x,z,1.045,.15,wood,s.x+x,s.z+z)
   if(i<2&&i%2===0)beam(pier,[x,-.3,z],[x+.96,-2.63,z],.071,wood)
   pier.pole(x,.56,z,.163,.17,ink,.163,9)
   if(i<2)beam(pier,[x,.89,z],[x+.96,-.2,z],.06,wood)
  }
  for(let j=0;j<22;j++)pier.box((j-10.5)*.226,1.06,0,.22,.148,3.36,j%3?0xb07b4f:0xc69d6a)
  // Continuous weathered timber sill facing the channel.
  for(let j=0;j<5;j++)pier.box(0,-.22+j*.26,1.49,4.48,.252,.23,j%2?0xb58459:0x996344)
  joint(s,section(s,pier,0))
  house.box(0,2.11,-.18,3.85,2.03,2.33,sea)
  for(let i=-11;i<=11;i++)house.box(i*.169,2.135,1,.164,2,.06,i%3?0x589481:0x83a98c)
  house.box(-.78,2,1.04,.85,1.8,.09,wood)
  house.ball(-.48,1.95,1.117,.053,.061,.045,cream)
  house.box(.79,2.2,1.07,1.37,.86,.085,cream)
  house.box(.79,2.2,1.13,1.21,.72,.06,glass)
  house.box(.79,2.2,1.18,.046,.74,.043,cream)
  hoop(house,.10,2.86,1.165,.303,0xf78131)
  for(let d of [-1,1]){
   house.box(d*1.895,2.12,1.035,.115,2.12,.125,cream)
   roof.box(d*1.095,3.458,-.18,2.32,.156,3.21,rust,0,-d*.33)
   for(let j=-6;j<=6;j++)roof.box(d*1.099,3.551,j*.249-.18,2.334,.08,.059,0x843d28,0,-d*.33)
   roof.tri([-2.1,3.055,d*1.296-.18],[2.1,3.055,d*1.296-.18],[0,3.86,d*1.296-.18],wood)
  }
  section(s,house,1);section(s,roof,2)
 }
 // Disused waterfront buildings share the cracked south-facing piling.
 // Keep the foundations, cabin and roof separate so they break in stages.
 for(const [id,name,x,z,paint] of [
  ['signal','Signal Tower',-39,-20,0xf2a845],
  ['ice','Ice Works',43,-10,0x79becd],
  ['bath','Bath House',17,39,0xb84b42]
 ]){
  const s=make(id,name,x,z,1.605)
  const tower=id==='signal',ice=id==='ice'
  const base=new Shape(),walls=new Shape(),cap=new Shape()
  const h=tower?3.5:1.18,w=tower?1.26:2.05
  for(const d of [-1,1]){
   for(const e of [-1,1]){
    footing(base,d*1.86,e*1.21,1.2,.155,wood,x+d*1.86,z+e*1.21)
    beam(base,[d*1.86,-.62,e*1.21],[-d*1.86,-3.35,e*1.21],.09,wood)
    base.pole(d*1.86,.27,e*1.21,.174,.16,ink)
    if(tower){
     beam(walls,[d*1.86,1,e*1.21],[d*1.1,h,e*.92],.123,cream)
     beam(walls,[d*1.86,1,e*1.21],[-d*1.1,h,e*.92],.063,wood)
    }
   }
   beam(base,[0,.24,1.34],[d*1.86,1,1.21],.078,wood)
   base.box(0,.96,d*1.47,4.9,.15,.16,ink)
  }
  for(let j=-10;j<=10;j++)base.box(j*.23,1.08,0,.225,.148,3.32,j%3?wood:0xb28860)
  base.box(0,.22,1.455,4.13,1.42,.30,tower?0xab8d74:ice?0x8eacb0:0xad7759)
  for(const d of [-1,1])base.box(1.46*d,.19,1.615,.14,1.37,.078,wood)
  joint(s,section(s,base,0))
  walls.box(0,h,-.1,2*w+.38,.14,2.8,cream)
  walls.box(0,h+.94,-.1,w*2,1.88,2.32,paint)
  for(let j=-1;j<=1;j++){
   const cx=j*w*.62
   walls.box(cx,h+1.08,1.082,w*.54,.99,.08,cream)
   walls.box(cx,h+1.08,1.13,w*.47,.85,.052,glass)
   walls.box(cx,h+1.08,1.16,.046,.88,.035,cream)
  }
  for(const d of [-1,1]){
   walls.box(d*w,h+1.08,-.1,.075,.91,1.87,glass)
   for(let j=-1;j<=1;j++)walls.box(d*w,h+1.08,j*.91-.1,.11,1,.052,cream)
   walls.box(d*w,h+.93,1.06,.12,1.89,.13,cream)
  }
  const y=h+1.92
  if(tower){
   cap.box(0,y,-.1,3.2,.22,2.92,ink)
   cap.pole(0,y+.83,0,.049,1.64,cream)
   cap.tri([0,y+1.66,0],[0,y+1.1,0],[1.15,y+1.49,0],rust)
   for(const d of [-1,1])cap.box(0,y+.38*d,-.65,1.59,.068,.06,ink)
   hoop(walls,0,h+.28,1.22,.28,rust)
  }else if(ice){
   cap.box(0,y,0,4.61,.24,2.99,sea)
   for(const d of [-1,1]){
    cap.pole(1.32*d,y+.7,0,.49,1.34,cream,.49,12)
    for(const k of [.29,1.15])cap.pole(1.32*d,y+k,0,.51,.16,sea,.51,12)
   }
   for(let j=-1;j<=1;j++)beam(walls,[-.39*cos(j*PI/3),h+.94-.39*sin(j*PI/3),1.24],[.39*cos(j*PI/3),h+.94+.39*sin(j*PI/3),1.24],.052,cream)
  }else{
   for(const d of [-1,1]){
    cap.box(1.14*d,y+.36,0,2.57,.21,3.3,ink,0,-d*.31)
    cap.tri([-2.21,y,d*1.41],[2.21,y,d*1.41],[0,y+.72,d*1.41],wood)
    walls.ball(d*1.7,h+1.35,1.29,.17,.27,.17,0xffb445)
   }
   cap.pole(-1.1,y+.82,-.64,.2,1.4,wood)
   cap.pole(-1.1,y+1.5,-.64,.26,.16,cream)
  }
  section(s,walls,1);section(s,cap,2)
 }
 // Waterfront meshes arrive in world coordinates. Keep the collision
 // triangles in the same local frame as the rendered masonry.
 function register(id,name,x,z,geometry,style){
  const s=make(id,name,x,z,0)
  s.style=style
  s.face=style==="wheel"||style==="clock"?-1:1
  s.kind=style==='sandstone'?'rock':style==='span'||style==='gate'?'wood':'office'
  if(style==='span')s.base=floor(23,z)
  geometry.forEach((g,i)=>{
   for(let j=0;j<g.p.length;j+=3){g.p[j]-=x;g.p[j+2]-=z}
   const piece=section(s,g,i)
   if(style!=="span"&&style!=="wheel"&&i>=3)piece.visible=false
  })
  // The seawall stays standing when the shop above it falls.
  joint(s,style==='span'?s.parts[0].mesh:undefined)
  if(style==='wheel'&&geometry.length===4){
   const east=make(id+'East',name,x+5,z,0)
   // A wheel already destroyed in a one-support save stays destroyed.
   if(saved[east.id]===undefined&&s.count===knockGoal)east.count=knockGoal
   east.face=-1;east.kind=s.kind;east.owner=s;s.other=east
   joint(east)
   for(const side of [s,east])if(side.count===knockGoal)button.hidden=false
  }
  if(s.count===knockGoal&&(!s.other||s.other.count===knockGoal)){pose(s,9);button.hidden=false}
  return s
 }
 // Cut the existing indexed panels on demand. Keep the original colours
 // and give each half its own pivot and matching collision triangles.
 function fracture(site,part){
  const src=part.mesh.geometry,xyz=src.attributes.position?.array
  if(!xyz||!src.index)return []
  const colors=src.attributes.color.array,index=src.index.array
  const halves=[new Shape(),new Shape()]
  for(let i=0;i<index.length;i+=3){
   const triangle=[]
   for(let j=i;j<i+3;j++){
    const k=index[j]*3
    triangle.push([xyz[k],xyz[k+1],xyz[k+2],colors[k],colors[k+1],colors[k+2]])
   }
   const plane=v=>v[0]+.19*v[2]-.09*v[1]+.26
   for(let side=0;side<2;side++){
    const g=halves[side],poly=[]
    let a=triangle[2],u=plane(a)
    for(const b of triangle){
     const v=plane(b)
     if((u<0)!==(v<0))poly.push(a.map((n,k)=>n+(b[k]-n)*u/(u-v)))
     if((v>=0)===!!side)poly.push(b)
     a=b;u=v
    }
    if(poly.length<3)continue
    const base=g.p.length/3
    for(const [x,y,z,r,b,c] of poly)g.v(x,y,z,[r,b,c])
    for(let j=2;j<poly.length;j++)g.i.push(base,base+j-1,base+j)
   }
  }
  return halves.map((g,i)=>{
   const mesh=g.mesh()
   mesh.userData.island=true
   coast.attach(mesh,g,site.kind)
   mesh.geometry.computeBoundingBox()
   const pivot=mesh.geometry.boundingBox.getCenter(V())
   return {mesh,pivot,side:i?1:-1}
  })
 }
 function scatter(site,part,t){
  const land=!!site.style
  const age=t-(land?.64:.33+.18*part.part)
  if(age<0)return
  const halves=part.halves??=fracture(site,part)
  if(!halves.length)return
  const root=part.mesh
  root.visible=false
  for(const {mesh,pivot,side} of halves){
   const k=smooth((age-(side>0?.09:0))/(land?1.09:1.9))
   mesh.rotation.copy(root.rotation)
   mesh.rotation.z+=side*k*(land?.17:.64)
   mesh.rotation.x+=side*k*(land?.086:.46)
   mesh.rotation.y+=side*k*.25
   mesh.position.copy(root.position)
    .add(pivot.clone().applyQuaternion(root.quaternion))
    .sub(pivot.clone().applyQuaternion(mesh.quaternion))
   mesh.position.x+=side*k*(land?.28:.67)
   mesh.position.z+=side*k*(land?.32:.72)
   mesh.position.y+=Math.sin(k*PI)*.22
   mesh.layers.mask=root.layers.mask
  }
 }
 function pose(s,t){
  if(s.style==='wheel'||s.style==='clock'){
   for(const split of s.splits)split.visible=false
   const fall=smooth(t/2.24),settle=smooth((t-1.71)/2.94)
   if(s.style==='wheel'){
    const rim=s.parts[2].mesh
    if(s.other){
     for(const split of s.other.splits)split.visible=false
     const fragment=s.parts[3].mesh,k=smooth(t/1.4)
     fragment.position.set(22,7.6-.36*k,-55.61+.44*k)
     fragment.rotation.x=.18*k
     fragment.rotation.z=0
     rim.rotation.z=0
    }
    // The axle tips out to sea. The two braces peel apart behind it.
    rim.rotation.x=-fall*PI/2
    rim.position.set(22,1.12+6.48*cos(fall*PI/2)+(s.base+.25)*settle,-55.61-8.2*sin(fall*PI/2))
    for(let j=0;j<2;j++){
     const m=s.parts[j].mesh,angle=fall*(j?1.32:1.51)
     m.rotation.x=-angle
     m.position.set(s.x+(j?1:-1)*fall*1.62,1.1*(1-cos(angle))+settle*(s.base+.35),s.z-1.8*fall)
    }
   }else for(const {mesh,part} of s.parts){
    const a=1.54*smooth((t-.12*part)/1.96)
    mesh.rotation.x=-a
    mesh.rotation.z=(part?-.37:.04)*fall
    mesh.position.set(s.x,1.1*(1-cos(a))+settle*(s.base+.6),s.z-(part?3:1.6)*fall)
   }
   return
  }
  if(['wind','gate','sandstone'].includes(s.style)){
   for(const split of s.splits)split.visible=false
   for(const {mesh,part} of s.parts){
    const fall=smooth((t-part*.26)/1.95),settle=smooth((t-1.15)/2.6)
    if(s.style==='wind'){
     if(!part)continue // foundation remains live
     mesh.rotation.x=-1.54*fall
     mesh.position.y=settle*Math.min(-2,s.base+2.7)
    }else if(s.style==='gate'){
     mesh.rotation.x=-(part?1.57:1.24)*fall
     mesh.position.y=settle*(part?s.base+.52:-2.2)
     mesh.position.z=s.z-(part?1:0)*fall
    }else{
     mesh.position.x=s.x+(part?-1:1)*fall*1.6
     mesh.rotation.x=-fall*(part?1.32:1.55)
     mesh.position.y=-3.65*settle
    }
   }
   return
  }
  if(s.style){
   if(s.style!=='span')for(const split of s.splits)split.visible=false
   for(const {mesh,part} of s.parts){
    if(s.style==='span'){
     const f=smooth((t-(part<2?.38:part*.041))/3.4)
     mesh.position.y=(s.base-1.2)*f
     mesh.rotation.z=(part===0?-.16:.18)*Math.sin(PI*f)
     mesh.rotation.x=(part<2?.11:(part%2?1:-1)*(.38+.11*part))*f
     mesh.position.z=s.z+(part<2?0:(part%2?1:-1)*1.17*f)
     if(f===1)mesh.layers.set(1)
    }else{
     // The stall breaks apart on land. Only spans and vessels sink.
     const h=s.style==='tall'?8.16:6.13
     if(part<2){
      mesh.visible=t<.64
      mesh.position.x=s.x+.047*sin(32*t)
     }else if(part===2){
      const fall=Math.min(1,Math.max(0,(t-.64)/1.12))
      const bounce=Math.max(0,1-Math.abs(t-1.91)/.15)
      mesh.position.y=(2.69-h)*fall*fall+.12*bounce
      mesh.rotation.z=.126*fall
      mesh.position.z=s.z+.38*fall
     }else{
      const row=part-3
      mesh.visible=t>=.64
      const drop=Math.min(1,Math.max(0,(t-.64)/(.69+.13*row)))
      mesh.position.y=(h-2.9)*(.19+.31*row)*(1-drop*drop)
      mesh.position.z=s.z+.42*(1-drop)*sin(row*3+1)
     }
    }
   }
   if(s.style!=='span')scatter(s,s.parts[2],t)
   return
  }
  for(const {mesh,part} of s.parts){
   const f=smooth((t-(s.boat?0:part*.23))/(s.boat?5.35:2.9))
   const fall=smooth((t-part*.18)/1.48)
   mesh.position.y=(s.base+(s.boat?.56:1.2-part*.82))*f
   mesh.position.x=s.x+(s.boat?-.4:part*.55)*f
   mesh.rotation.z=s.boat?.36*smooth(t/3.8):[.3,-.45,.66][part]*fall
   mesh.rotation.x=s.boat?-.18*smooth(t/1.64):.17*part*fall
   if(f===1)mesh.layers.set(1)
  }
  if(!s.boat)for(const piece of s.parts)scatter(s,piece,t)
 }
 for(const s of seams)if(s.count===knockGoal)pose(s,9)
 function target(p){
  for(const s of seams)if(s.count<knockGoal&&(p.z-s.point.z)*(s.face??1)>-.035&&p.distanceToSquared(s.point)<1.24**2){
   return {kind:s.kind,point:s.point.clone(),seam:s}
  }
 }
 function save(){
  writeSave(key,{goal:knockGoal,...Object.fromEntries(seams.map(s=>[s.id,s.rebuild?0:s.count]))})
  button.hidden=!seams.some(s=>s.count===knockGoal&&!s.rebuild)
 }
 button.hidden=!seams.some(s=>s.count===knockGoal)
 button.onclick=()=>{for(const s of seams)if(s.count===knockGoal)s.rebuild=true;save()}
 function strike(s,p,time){
  if(target(p)?.seam!==s)return false
  s.count++
  if(s.count<knockGoal)s.splits[Math.floor(s.count/stage)].visible=true
  else{
   const site=s.owner??s
   if(!site.other||site.count===knockGoal&&site.other.count===knockGoal){
    site.at=time+.27;site.splash=0;coast.revision++
   }
  }
  save()
  return true
 }
 function update(time,surf,sound){
  for(const s of seams){
   if(s.at===null||time<s.at)continue
   const t=time-s.at
   pose(s,t)
   if(t>=s.splash*.44&&s.splash<5){
    const j=s.splash++,x=1.4*sin(j*2.4),z=1.23*cos(j*2.4)
    surf.impulse(V(s.x+x,0,s.z+z),V(-x,0,-z),time,true)
    sound.tap(j===0?'wreck':j%2?'wood':'water',j)
    if(!j)sound.knock(s.boat,true,s.boat)
    coast.revision++
   }
   if(t>5.4){s.at=null;coast.revision++}
  }
 }
 return {target,strike,update,seams,register,knockGoal}
}
