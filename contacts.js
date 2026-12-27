// World and ferry-local triangle grids. Keep the contact point for the paw,
// camera and impact effects, so the apparent surface is also the hit surface.
import {Vector3,Triangle} from './three.js'
const {floor,min,max}=Math
const cell=x=>floor(x/1.5)
const point=new Vector3(),probe=new Triangle()
function triangle(batch,i,out){
 const {positions,indices}=batch
 out.a.fromArray(positions,indices[i]*3)
 out.b.fromArray(positions,indices[i+1]*3)
 out.c.fromArray(positions,indices[i+2]*3)
 return out
}
// One indexed vertex buffer per object. A cell indexes runs of triangle IDs,
// so even a large reef needs no persistent Triangle or Vector3 per face.
export class Surfaces{
 constructor(){
  this.grid=new Map()
  this.serial=0
  this.moving=[]
  this.revision=0
 }
 add(s,kind,start=0,limit=s.i.length,x=0,y=0,z=0){
  if(start===limit)return
  const positions=new Float32Array(s.p),indices=new Uint32Array(start===0&&limit===s.i.length?s.i:s.i.slice(start,limit))
  if(x||y||z)for(let j=0;j<positions.length;j+=3){
   positions[j]+=x;positions[j+1]+=y;positions[j+2]+=z
  }
  const bounds=new Float32Array(indices.length*2)
  const batch={positions,indices,bounds,kind,seen:new Uint32Array(indices.length/3),active:true}
  const p=positions
  for(let i=0;i<indices.length;i+=3){
   const j=i*2,a=indices[i]*3,b=indices[i+1]*3,c=indices[i+2]*3
   const x0=bounds[j]=min(p[a],p[b],p[c]),x1=bounds[j+1]=max(p[a],p[b],p[c])
   const y0=bounds[j+2]=min(p[a+1],p[b+1],p[c+1]),y1=bounds[j+3]=max(p[a+1],p[b+1],p[c+1])
   const z0=bounds[j+4]=min(p[a+2],p[b+2],p[c+2]),z1=bounds[j+5]=max(p[a+2],p[b+2],p[c+2])
   for(let u=cell(x0);u<=cell(x1);u++)for(let v=cell(z0);v<=cell(z1);v++){
    const key=1024*u+v
    let list=this.grid.get(key)
    if(!list)this.grid.set(key,list=[])
    let entry=list[list.length-1]
    if(entry?.batch!==batch){
     entry={batch,ids:[],low:y0,high:y1}
     list.push(entry)
    }
    entry.ids.push(i)
    entry.low=min(entry.low,y0);entry.high=max(entry.high,y1)
   }
  }
  return batch
 }
 // Release exactly the cells covered by one streamed seabed tile.
 removeTile(batch,x,z,size){
  if(!batch)return
  batch.active=false
  for(let u=cell(x);u<=cell(x+size);u++)for(let v=cell(z);v<=cell(z+size);v++){
   const key=1024*u+v,list=this.grid.get(key)
   if(!list)continue
   const i=list.findIndex(e=>e.batch===batch)
   if(i>=0)list.splice(i,1)
   if(!list.length)this.grid.delete(key)
  }
 }
 // Small rigid sections use local coordinates. During a collapse the
 // collision mesh follows the same rotation and translation as its paint.
 attach(mesh,shape,kind){
  const local=new Surfaces()
  local.add(shape,kind)
  mesh.geometry.computeBoundingSphere()
  const sphere=mesh.geometry.boundingSphere
  this.moving.push({mesh,local,radius:sphere.radius+sphere.center.length(),sample:new Vector3(),inverse:mesh.quaternion.clone()})
 }
 patch(p,r,kind){
  const nearby=new Set()
  this.nearest(p,r,kind,nearby)
  return nearby
 }
 nearest(p,range,kind,patch){
  const serial=++this.serial
  const {x,y,z}=p,x0=cell(x-range),z0=cell(z-range),x1=cell(x+range),z1=cell(z+range)
  let distance=range*range,hit,where,spot
  for(let u=x0;u<=x1;u++)for(let v=z0;v<=z1;v++){
   const list=this.grid.get(1024*u+v)
   if(!list)continue
   for(const entry of list){
    if(y-range>entry.high||y+range<entry.low)continue
    const batch=entry.batch
    if(!batch.active||kind&&batch.kind!==kind)continue
    const B=batch.bounds,seen=batch.seen,ids=entry.ids
    for(let q=0;q<ids.length;q++){
     const i=ids[q],j=i*2,k=i/3
     if(seen[k]===serial||y-range>B[j+3]||y+range<B[j+2]||
        x-range>B[j+1]||x+range<B[j]||z-range>B[j+5]||z+range<B[j+4])continue
     seen[k]=serial
     triangle(batch,i,probe).closestPointToPoint(p,point)
     const d=point.distanceToSquared(p)
     if(!(d<distance))continue
     if(patch){patch.add(probe.clone());continue}
     hit=batch;where=i;distance=d;range=Math.sqrt(d)
     if(!spot)spot=new Vector3()
     spot.copy(point)
    }
   }
  }
  let found=hit&&{kind:hit.kind,point:spot,range,face:{tri:triangle(hit,where,new Triangle()),batch:hit}}
  if(!patch)for(const part of this.moving){
   const {mesh,local,radius,sample,inverse}=part
   if(!mesh.visible)continue
   if(mesh.position.distanceToSquared(p)>(radius+range)**2)continue
   sample.subVectors(p,mesh.position).applyQuaternion(inverse.copy(mesh.quaternion).invert())
   const h=local.nearest(sample,range,kind)
   if(!h)continue
   h.point.applyQuaternion(mesh.quaternion).add(mesh.position)
   h.moving=mesh
   found=h;range=h.range
  }
  return found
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
