// World and ferry-local triangle grids. Keep the contact point for the paw,
// camera and impact effects, so the apparent surface is also the hit surface.
import {Vector3,Triangle} from './three.js'
const {floor,min,max}=Math
const cell=x=>floor(x/1.5)
const point=new Vector3(), center=new Vector3()
export class Surfaces{
 constructor(){
  this.grid=new Map()
  this.serial=0
 }
 add(s,kind,start=0,limit=s.i.length,x=0,y=0,z=0){
  const vert=j=>new Vector3().fromArray(s.p,s.i[j]*3).add(center)
  center.set(x,y,z)
  for(let j=start;j<limit;j+=3){
   const a=vert(j),b=vert(j+1),c=vert(j+2)
   const tri=new Triangle(a,b,c)
   const part={tri,kind,x0:min(a.x,b.x,c.x),x1:max(a.x,b.x,c.x),
    y0:min(a.y,b.y,c.y),y1:max(a.y,b.y,c.y),z0:min(a.z,b.z,c.z),z1:max(a.z,b.z,c.z),serial:0}
   for(let i=cell(part.x0);i<=cell(part.x1);i++)for(let k=cell(part.z0);k<=cell(part.z1);k++){
    let key=1024*i+k,list=this.grid.get(key)
    if(!list)this.grid.set(key,list=[])
    list.push(part)
   }
  }
 }
 // Decals use the very same triangles the player can touch.
 patch(p,r,kind){
  const nearby=new Set()
  for(let i=cell(p.x-r);i<=cell(p.x+r);i++)for(let k=cell(p.z-r);k<=cell(p.z+r);k++){
   for(let face of this.grid.get(1024*i+k)??[]){
    if(face.kind!==kind||p.y-r>face.y1||p.y+r<face.y0||nearby.has(face.tri))continue
    if(face.tri.closestPointToPoint(p,point).distanceToSquared(p)<r*r)nearby.add(face.tri)
   }
  }
  return nearby
 }
 nearest(p,range,kind){
  const serial=++this.serial
  const {x,y,z}=p, endX=cell(x+range),endZ=cell(z+range)
  let distance=range*range,hit,spot
  for(let i=cell(x-range);i<=endX;i++)for(let k=cell(z-range);k<=endZ;k++){
   const list=this.grid.get(1024*i+k)
   if(!list)continue
   for(let face of list){
    if(face.serial===serial||kind&&face.kind!==kind||y-range>face.y1||y+range<face.y0||
      x-range>face.x1||x+range<face.x0||z-range>face.z1||z+range<face.z0)continue
    face.serial=serial
    face.tri.closestPointToPoint(p,point)
    const d=point.distanceToSquared(p)
    if(d<distance){
     hit=face;distance=d;range=Math.sqrt(d)
     if(!spot)spot=new Vector3()
     spot.copy(point)
    }
   }
  }
  if(hit)return {kind:hit.kind,range,point:spot,face:hit}
 }
}

// A row of overlapping spheres follows the animated spine, including the
// pitched nose in a dive, the outside of the flippers, and the end of the tail.
const shape=[[-.525,.122,.212],[-.285,.058,.231],[-.015,0,.248],[.255,0,.216],[.49,-.025,.205],[.689,-.04,.168],[.803,-.064,.105]]
export function skin(root,pup,head){
 const beads=shape.map(()=>({p:new Vector3(),r:0}))
 function refresh(){
  for(let j=0;j<beads.length;j++){
   let [z,y,r]=shape[j],b=beads[j]
   if(j===0)r=r*head.scale.z+.004
   if(pup&&j>4)z=.49+(z-.49)*.73
   b.r=r*root.scale.x
   if(j===0)b.p.set(0,.017,-.069).applyQuaternion(head.quaternion).multiply(head.scale).add(head.position)
   else b.p.set(0,y,z)
   b.p.multiply(root.scale).applyQuaternion(root.quaternion).add(root.position)
  }
 }
 function shift(v){
  root.position.add(v)
  for(let bead of beads)bead.p.add(v)
 }
 const normal=new Vector3()
 function clear(others,wall,limit){
  refresh()
  for(let pass=0;pass<8;pass++){
   let moved=false
   for(let other of others){
    if(root.position.distanceToSquared(other.root.position)>4.41)continue
    let depth=0
    for(let b of beads)for(let q of other.beads){
     let size=b.r+q.r+.021,dd=b.p.distanceToSquared(q.p)
     if(dd>=(size-depth)**2||size<=depth)continue
     depth=size-Math.sqrt(dd)
     normal.subVectors(b.p,q.p)
     // Two surface swimmers separate sideways, without forcing the pup underwater.
     if(Math.abs(root.position.y-other.root.position.y)<.22)normal.y=0
     if(normal.lengthSq()<1e-8)normal.set(1,0,0)
    }
    if(depth>.0002){shift(normal.setLength(depth+.002));moved=true}
   }
   for(let b of beads){
    let h=wall(b.p,b.r)
    if(!h)continue
    normal.subVectors(b.p,h.point)
    if(h.kind==='hull'&&h.range<0)normal.negate()
    if(root.position.y>-.115&&Math.abs(normal.y)<.45*normal.length())normal.y=0
    if(normal.lengthSq()<1e-10)normal.set(0,1,0)
    shift(normal.setLength(b.r-h.range+.002))
    moved=true
   }
   if(root.position.y>limit){shift(normal.set(0,limit-root.position.y,0));moved=true}
   if(!moved)break
  }
 }
 return {root,beads,clear,refresh}
}
