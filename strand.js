// Small tide pockets share the nearby bank mesh. Keep the two shortcuts,
// village, harbour wall, northern quays and the carved arch untouched.
const reserved=new Set([0,2,4,5,6,7,12])
const {sin,cos,abs,hypot,PI}=Math
const shale=[0x46515b,0x586461,0x856456,0x999993,0x635665,0x79756f]

function log(g,beam,at,rand){
 const size=.78+.27*rand(),lean=rand()-.5
 const a=at(-size,.023),b=at(-.08,.072),c=at(.46,.015),d=at(size,-.052)
 // Set the crooked spine slightly into the sand. Lift only the broken fork.
 beam(g,a,b,.119,0xb79b7c)
 beam(g,b,c,.101,0xc9ae89)
 beam(g,c,d,.073,0x9c8166)
 const tip=at(.73,.22+lean*.23)
 tip[1]=c[1]+.19+lean*.105
 beam(g,c,tip,.051,0xb79f80)
 const joint=at(-.34,-.18)
 joint[1]=b[1]+.21
 beam(g,b,joint,.063,0x937963)
 for(const side of [-1,1]){
  const end=at(-.49+side*.168,-.29+lean*.18)
  end[1]=joint[1]+.15+side*.073
  const bend=joint.map((v,i)=>v+.67*(end[i]-v))
  bend[1]+=.038
  beam(g,joint,bend,side<0?.043:.029,0xa1896e)
  beam(g,bend,end,side<0?.027:.018,side<0?0xbba282:0xd7c29c)
 }
 // Worn heartwood on the thick end and a bleached seam along the top.
 const end=a.map((v,i)=>v+.045*(v-b[i]))
 beam(g,a,end,.088,0xe0c8a0)
 beam(g,[a[0],a[1]+.106,a[2]],[b[0],b[1]+.107,b[2]],.018,0xe2cdaa)
 // A ragged strip of bark along the seaward face.
 g.grid(10,1,(u,v)=>{
  const p=at(-size+u*(size-.08),-.086-.028*v)
  p[1]=a[1]+(b[1]-a[1])*u+.069-.049*v+.013*sin(u*15+v)
  return [...p,v?0x775641:0x9e7c5e]
 })
}

function wrack(g,tint,at,rand){
 const current=rand()<.5?-1:1
 for(let i=0;i<5;i++){
  const [x,y,z]=at(.31+rand()*.19,-.19+rand()*.1)
  const h=.18+.29*rand(),width=.026+.035*rand(),sweep=.34+rand()*.72
  const colour=i%2?0x7e6f32:0x576b35
  g.grid(1,5,(u,t)=>{
   const curl=sin(7*t+i),r=width*(.08+sin(PI*t))*(2*u-1)
   return [x+current*h*t*t*sweep+r*curl,y-.055+h*t*(1.6-.78*t)+r*.32,
    z+.059*sin(t*4+i)+r*cos(3*t),tint(colour,.53+.46*t+.21*u)]
  })
 }
}

function star(g,tint,floor,x,z,r,phase){
 const coral=phase<3?0xef723b:0xb46487
 const top=[x,floor(x,z)+r*.34,z]
 const edge=i=>{
  const a=phase+i*PI/5,d=r*(i%2?.402:.92+.14*cos(i*4+phase))
  const u=x+d*cos(a),v=z+d*sin(a)
  return [u,floor(u,v)+(i%2?.014:.003),v]
 }
 for(let i=0;i<10;i++)g.tri(top,edge(i+1),edge(i),tint(coral,i%2?.78:1.15))
}

export function strand(g,{floor,tint,beam,shore},isle,index){
 if(reserved.has(index))return
 let seed=(index+13)*87431
 const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
 const [cx,cz,,,kind]=isle,open=kind==='beach'||kind==='lagoon'
 const site=a=>{
  const u=cos(a),v=sin(a),r=shore(isle,u,v)-.058
  return [cx+r*u,cz+r*v]
 }
 let first
 for(let i=0;i<28;i++){
  const a=rand()*2*PI,[x,z]=site(a)
  // Keep clear of Jo's waterfront, the river mouth and station piers.
  if(x>130&&abs(z)<12||x< -90&&z< -80&&z> -110)continue
  if(first&&hypot(x-first[0],z-first[1])<4)continue
  // Favour open sand and gaps between the existing boulder fields.
  if(open?(sin(a)>.29||cos(a)<-.46):sin(3*a+index)+.53*cos(5*a-.5*index)>-.62)continue
  const [lx,lz]=site(a-.033),[rx,rz]=site(a+.033),len=hypot(rx-lx,rz-lz)
  const tx=(rx-lx)/len,tz=(rz-lz)/len
  function at(u,v){
   const X=x+tx*u-tz*v,Z=z+tz*u+tx*v
   return [X,floor(X,Z)+.012,Z]
  }
  if([-.98,-.45,0,.45,.98].some(u=>abs(at(u,0)[1])>.26))continue
  if(!first&&(open||kind==='pine'||index%3===0))log(g,beam,at,rand)
  for(let j=0;j<8;j++){
   const [X,Y,Z]=at((rand()-.5)*1.47,(rand()-.58)*.48)
   if(Y<-.23||Y>.48)continue
   const r=.068+.173*rand()**2,c=shale[rand()*shale.length|0]
   g.ball(X,Y-.024,Z,r,r*(.36+.29*rand()),r*(.55+.33*rand()),tint(c,.81+.32*rand()),0,rand()*PI,0,5)
  }
  wrack(g,tint,at,rand)
  if(first||index%2===0||index===1){
   const [X,,Z]=at(-.48,-.221)
   star(g,tint,floor,X,Z,.142+.074*rand(),rand()*2*PI)
  }
  if(first)break
  first=[x,z]
 }
}
