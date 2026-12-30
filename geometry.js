import * as T from './three.js'
import {V} from './math.js?v=83'
const {max,sqrt}=Math

// Shared primitive cache and mesh builder. No world generation or gameplay here.
export function geometryKit(scene,solid){
 const rgb=h=>Array.isArray(h)?h:[(h>>16)/255,((h>>8)&255)/255,(h&255)/255]
 function tint(a,k){
  if(Array.isArray(a))return [a[0]*k,a[1]*k,a[2]*k]
  return [(a>>16)/255*k,((a>>8)&255)/255*k,(a&255)/255*k]
 }
 const sphereCache=[],poleCache=new Map(),unitBox=new T.BoxGeometry()
 const rotation=new T.Matrix4(),euler=new T.Euler()
 const group=(parent=scene,x=0,y=0,z=0)=>{let g=new T.Group();parent.add(g);g.position.set(x,y,z);return g}
 class Shape{
  constructor(){this.p=[];this.c=[];this.i=[]}
  v(x,y,z,color){this.p.push(x,y,z);if(Array.isArray(color))this.c.push(color[0],color[1],color[2]);else this.c.push((color>>16)/255,((color>>8)&255)/255,(color&255)/255);return this.p.length/3-1}
  tri(a,b,c,color){let i=this.v(...a,color);this.v(...b,color);this.v(...c,color);this.i.push(i,i+1,i+2)}
  grid(nx,ny,fn){
  let i=this.p.length/3
  for(let j=0;j<=ny;j++)for(let k=0;k<=nx;k++,i++){
  this.v(...fn(k/nx,j/ny,k,j))
  if(j*k)this.i.push(i-nx-2,i-nx-1,i,i-nx-2,i,i-1)
  }}
  // Reuse the tessellation of repeated fittings. Transform vertices on
  // insertion without cloning, walking and rotating each Three.js primitive.
  geom(g,x,y,z,color,rx=0,ry=0,rz=0,sx=1,sy=1,sz=1){
   const p=g.attributes.position.array,n=g.attributes.normal.array,b=this.p.length/3
   const m=rotation.makeRotationFromEuler(euler.set(rx,ry,rz,'ZYX')).elements
   const [red,green,blue]=rgb(color)
   const ax=-.16*m[0]+.32*m[1]+.09*m[2],ay=-.16*m[4]+.32*m[5]+.09*m[6],az=-.16*m[8]+.32*m[9]+.09*m[10]
   for(let i=0;i<p.length;i+=3){
    const u=p[i]*sx,v=p[i+1]*sy,w=p[i+2]*sz
    const dx=n[i]/sx,dy=n[i+1]/sy,dz=n[i+2]/sz
    const shade=.77+(ax*dx+ay*dy+az*dz)/sqrt(dx*dx+dy*dy+dz*dz||1)
    this.p.push(x+m[0]*u+m[4]*v+m[8]*w,y+m[1]*u+m[5]*v+m[9]*w,z+m[2]*u+m[6]*v+m[10]*w)
    this.c.push(red*shade,green*shade,blue*shade)
   }
   const idx=g.index.array
   for(let i=0;i<idx.length;i++)this.i.push(b+idx[i])
  }
  ball(x,y,z,w,h,l,color,rx=0,ry=0,rz=0,n=10){
   const g=sphereCache[n]??=new T.SphereGeometry(1,n,n<=6?4:max(5,n>>1))
   this.geom(g,x,y,z,color,rx,ry,rz,w,h,l)
  }
  box(x,y,z,w,h,l,color,ry=0,rz=0){this.geom(unitBox,x,y,z,color,0,ry,rz,w,h,l)}
  pole(x,y,z,r,h,color,top=r,n=10,open=false){
   const key=n+':'+top/r+(open?':open':'')
   let g=poleCache.get(key)
   if(!g){g=new T.CylinderGeometry(top/r,1,1,n,1,open);poleCache.set(key,g)}
   this.geom(g,x,y,z,color,0,0,0,r,h,r)
  }
  mesh(parent=scene,mat=solid){
  let g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(this.p,3));g.setAttribute('color',new T.Float32BufferAttribute(this.c,3));g.setIndex(this.i)
  let m=new T.Mesh(g,mat);parent.add(m);return m
  }}
 function beam(g,a,b,r,col){
  let from=V(...a),delta=V(...b).sub(from),mid=from.addScaledVector(delta,.5)
  const length=delta.length()
  if(!length)return
  const turn=euler.setFromQuaternion(new T.Quaternion().setFromUnitVectors(V(0,1,0),delta.normalize()),'ZYX')
  const cylinder=poleCache.get('7:1')??new T.CylinderGeometry(1,1,1,7)
  poleCache.set('7:1',cylinder)
  g.geom(cylinder,mid.x,mid.y,mid.z,col,turn.x,turn.y,turn.z,r,length,r)
 }
 function hoop(g,x,y,z,r,col){
  g.geom(new T.TorusGeometry(r,.24*r,7,22),x,y,z,col)
 }
 return {Shape,group,beam,hoop,tint}
}
