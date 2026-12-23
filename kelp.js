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
  const a=j*2.4,r=j?.65+.16*(j%3):0,H=(h-.24)*[1,.54,.82,.38,.94,.68,.29][j]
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
 // Long blades stream in the same tide. Offset their roots so the surface
 // reads as a drifting mat, even when viewed from straight overhead.
 const mat=new Shape()
 for(let i=0;i<24;i++){
  const phase=i*2.399+x,side=i%2?1:-1
  const offset=side*(.47+1.57*(.5+.5*sin(phase)))
  const start=-2.1+.85*cos(phase*3.1)+.48*(i%4)
  const length=1.65+1.15*(.5+.5*sin(i*7.9))
  ribbon(mat,phase,.17+.14*(.5+.5*cos(phase)),(t,w)=>{
   const u=start+t*length
   const bend=.22*sin(u*1.7+phase)+.21*u
   return [u,.018+.062*sin(t*9+phase)+w*.39*sin(phase+12*t),offset+bend+w]
  })
 }
 const crown=mat.mesh()
 return {plant,crown}
}

// Soft folds across the width, a fine midrib and irregular edges. The
// colour follows the fold so the software and GPU paths share the shading.
function ribbon(s,phase,width,point){
 const olive=.5+.5*sin(phase*3)
 s.grid(6,30,(u,t)=>{
  const side=2*u-1
  const ripple=sin(t*34+phase)+.42*cos(t*53-phase)
  const span=(.07+.93*sin(PI*t)**.58)*(.94+.1*ripple)
  const w=side*span*width*.5
  const [x,y,z]=point(t,w)
  const light=.78+.16*cos(t*12+phase+side)+.18*olive+.16*(1-Math.abs(side))+(u===.5?.15:0)
  return [x,y+span*(.012*side*side*ripple+.009*cos(side*4+t*13)),z,
   [(.47-.13*olive)*light,(.315+.04*olive)*light,.066*light]]
 })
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

// Curl several overlapping strips across the torso. Keep the neck, paws
// and webbed feet free. Use the coat's solid pass to avoid screen-door fading.
export function makeWrap(Shape,otter,material){
 const s=new Shape()
 for(let j=0;j<4;j++){
  const phase=j*2.41
  ribbon(s,phase,.165+.026*sin(j*3),(t,w)=>{
   const a=(t-.5)*(3.9+.4*cos(j))+.22*sin(phase)
   const r=.19+j*.006+.009*sin(phase+11*t)
   return [(r+.023)*sin(a),-r*cos(a),-.045+.106*j+w+.102*sin(a+phase*.43)+.016*cos(13*t+j)]
  })
 }
 // Trailing ends drift out to one side of the animal.
 for(const side of [-1,1])ribbon(s,side*1.4,.15,(t,w)=>[
  side*(.189+.64*t+.044*sin(t*10)), -.078*(1-t)+.037*sin(11*t)+w*.3,
  .16+.14*side+.22*t+.09*sin(6*t)+w
 ])
 return s.mesh(otter,material)
}
