// Models for the two meal beds. All geometry is deterministic and decorative.
import {clamp,ease} from './math.js?v=83'
const {PI,sin,cos}=Math

// Fold each blade along a pale rib and scallop its edges.
function blade(s,x,y,z,angle,length,lift,width,phase,edge,rib){
 const c=cos(angle),d=sin(angle)
 s.grid(2,8,(u,v)=>{
  const w=sin(PI*v)**.62*width
  const r=v*length,side=(u-.5)*w*(1+.15*sin(17*v+phase))+.08*sin(v*5)*r
  const arch=sin(PI*v)*(.12*length+.042*sin(10*v+phase))+(u===.5?w*.16:0)
  return [x+r*c-side*d,y+v*lift+arch,z+r*d+side*c,u===.5?rib:edge]
 })
}

export function makeBed(Shape,x,y,z){
 const s=new Shape(),h=-y
 // Staggered stipes leave the front of the urchin rock open.
 for(let j=0;j<7;j++){
  const a=j*2.4,r=j?.65+.16*(j%3):0,H=h*[1,.54,.82,.38,.94,.68,.29][j]
  const stem=t=>[r*cos(a)+t*.42*sin(6*t+a),H*t,r*sin(a)+t*.42*cos(5*t+a)]
  const n=Math.ceil(H*1.6)
  s.grid(5,n,(u,t)=>{
   const [x,y,z]=stem(t)
   return [x+.038*cos(2*PI*u),y-.08,z+.038*sin(2*PI*u),0xb3ab37]
  })
  for(let i=1;i<=n;i++){
   const t=i/n,[x,y,z]=stem(t),angle=i*2.4+a
   const len=.72+.32*sin(i*7+a)
   s.ball(x,y-.065,z,.066,.097,.066,0xffbd36,0,0,0,6)
   blade(s,x,y-.08,z,angle,len,i===n?-.34:.38+.38*t,.35+.12*t,a,
     j%2?0x169862:0x258543,t>.6?0xe6ed47:0x9bd944)
  }
 }
 const plant=s.mesh()
 plant.position.set(x+.45,y,z-.25)
 plant.layers.set(1)
 // A separate fan rides the water instead of stretching as the stalk grows.
 const fan=new Shape()
 for(let j=0;j<13;j++){
  const angle=j*2.4,r=.6+.18*(j%5),x=r*cos(angle),z=r*sin(angle)
  fan.grid(2,7,(u,t)=>[x*t-.05*sin(angle)*(u-.5),-.02*(1-t)+.033*sin(5*t+j)*t,z*t+.05*cos(angle)*(u-.5),0x96b636])
  blade(fan,x,-.002,z,angle+.54,.86+.18*(j%4),-.09,.31,j,0x42772d,0xb8cc42)
  fan.ball(x,.005,z,.083,.074,.11,0xe6ac32,0,-angle,0,7)
 }
 const crown=fan.mesh()
 return {plant,crown}
}

// One moving mesh per school. Each juvenile swims tangent to its own orbit.
// The tail bends more than the head. A close swimmer scatters the shoal.
export function makeSchool(Shape){
 const s=new Shape(),ranges=[]
 for(let j=0;j<8;j++){
  const start=s.p.length
  s.grid(8,6,(u,v,i,k)=>{
   const r=[.008,.067,.1,.092,.064,.03,.012][k],a=2*PI*u
   const color=cos(a)<-.3?0xffedac:k===2||k===4?0xfff8cc:cos(a)>.7?0xd54e19:0xff9220
   return [.205-.4*v,r*cos(a),.6*r*sin(a),color]
  })
  for(const d of [-1,1]){
   s.ball(.128,.02,d*.042,.019,.019,.01,0x11253e,0,0,0,5)
   s.tri([-.15,0,0],[-.31,.109*d,0],[-.26,0,0],0xffad25)
   s.tri([.055,0,.045*d],[-.09,-.052,.12*d],[-.056,.028,.04*d],0xffc044)
  }
  s.tri([.08,.08,0],[-.04,.145,0],[-.12,.04,0],0xffb329)
  ranges.push([start,s.p.length])
 }
 const mesh=s.mesh(),attr=mesh.geometry.attributes.position
 mesh.geometry.computeBoundingSphere()
 mesh.geometry.boundingSphere.center.set(0,5,0)
 mesh.geometry.boundingSphere.radius=10
 mesh.layers.set(1)
 mesh.userData.submerged=true
 function swim(p,t,age,h,size){
  const base=mesh.position
  for(let j=0;j<ranges.length;j++){
   const a=.72*t+j*.78+.32*sin(t+j),c=cos(a),d=sin(a)
   const r=1.5+.25*sin(j*5+t)+4*(1-ease((age-7-j*.32)/2.7))
   const band=j%2?1.5+.075*h*(j>>1):h*.46+.46*(j>>1)
   const x=r*c,y=band+.32*sin(1.7*t+j),z=r*d
   const dx=x+base.x-p.x,dy=y+base.y-p.y,dz=z+base.z-p.z
   const avoid=1.3*clamp(1-(dx*dx+dy*dy+dz*dz)/3)
   const [start,end]=ranges[j]
   for(let i=start;i<end;i+=3){
    const u=s.p[i],w=s.p[i+2]+.07*clamp(-u*4)*sin(t*14+j+u*5)
    attr.array[i]=x+avoid*dx+size*(w*c-u*d)
    attr.array[i+1]=y+avoid*dy+size*s.p[i+1]
    attr.array[i+2]=z+avoid*dz+size*(u*c+w*d)
   }
  }
  attr.needsUpdate=true
 }
 return {mesh,swim}
}

// A loose blade over the belly, in the otter's local frame. No tether or input lock.
export function makeWrap(Shape,otter){
 const s=new Shape()
 s.grid(2,22,(u,v)=>{
  const a=(v-.5)*4.2
  return [.218*sin(a),-.198*cos(a),.075+.155*sin(a)+(u-.5)*.135,u===.5?0xe6ee55:0x559c38]
 })
 blade(s,.19,-.095,.18,.47,.65,.065,.15,1,0x387632,0xcbd942)
 s.ball(.203,-.052,.213,.04,.053,.044,0xfad150)
 return s.mesh(otter)
}
