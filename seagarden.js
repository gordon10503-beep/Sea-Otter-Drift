import {ease,mix,clamp} from './math.js?v=83'

const {sin,cos,hypot,PI,min,max}=Math,tau=2*PI
const noise=n=>.5+.5*sin(n*37.623+sin(n*19.6)*4.6)

// A hollow lip with a shaded inner wall. Also used for the shorter,
// fluted bases of the anemones in the inlet.
function tube(g,tint,x,y,z,h,r,lean,paint,rim){
 const profile=[[.68,0],[1,.36],[.83,.91],[.93,1],[.61,.97],[.52,.69]]
 g.grid(9,5,(u,v,i,j)=>{
  const a=tau*u,[w,t]=profile[j],d=w*r*(1+.08*sin(3*a+z))
  return [x+d*sin(a)+lean*t*t,y+t*h+.093*d*cos(2*a),z+d*cos(a),
   j===5?0x301b32:tint(j>=3?rim:paint,.7+.27*t-.17*sin(a)+.12*cos(4*a))]
 })
 const lip=g.p.length/3-10
 for(let i=1;i<8;i++)g.i.push(lip,lip+i,lip+i+1)
}

// The tissue folds around a brighter central vein. A single sweep joins
// successive blades, so a kelp plant follows the current from its holdfast.
function ribbon(g,tint,x,y,z,h,w,phase,side,kelp){
 const n=kelp?10:7
 g.grid(2,n,(u,t)=>{
  const a=phase+t*3.8,twist=.72*sin(a)+.23*t
  const width=(2*u-1)*w*(.062+.94*sin(PI*t)**.73)*(1+.18*cos(13*t+phase))
  const curl=kelp?.34*sin(t*3.76):.1*t*t
  const X=x+h*(side*t+.155*(sin(a)-sin(phase))+.18*t*t)+width*cos(twist)
  const Z=z+h*(.082*(cos(a)-cos(phase))+.154*t*sin(phase))+width*sin(twist)
  const colour=kelp?(u===.5?0xb2a139:0x7c8523):(u===.5?0x6ba447:0x347b4e)
  return [X,y+h*(t+curl)+.013*(u===.5?1:0)*sin(PI*t),Z,tint(colour,.62+.47*t+.105*sin(phase+16*t))]
 })
}

function fronds(kit,g,x,y,z,phase,kelp){
 const {tint,beam}=kit
 if(kelp){
  const rise=1.02+1.24*noise(phase)
  const stem=t=>[x+(.21+.34*cos(phase))*t+.21*(sin(phase+4*t)-sin(phase)),y+rise*t,z+.13*sin(5*t)]
  for(let i=1;i<=9;i++){
   const t=i/9,here=stem(t)
   beam(g,stem(t-1/9),here,.022-.009*t,0x81702b)
   g.ball(...here,.047,.076,.045,0xcb9e30,0,0,.2,5)
   const a=phase+2.14*i
   ribbon(g,tint,...here,.5+.67*noise(a),.083+.029*cos(a),a,(i%2?.48:-.54)+.15*sin(a),true)
  }
 }else{
  for(let i=0;i<15;i++){
   const a=phase+i*2.64
   ribbon(g,tint,x+.12*sin(a),y,z+.074*cos(3*a),.53+.95*noise(a),
          .025+.016*noise(a+1),a,.16+.29*cos(a),false)
  }
 }
}

function anemone(g,tint,x,y,z,a){
 const r=.112+.047*noise(a)
 tube(g,tint,x,y,z,.17,r,0,0xb44f3d,0xffba78)
 for(let i=0;i<23;i++){
  const b=i*2.4+a,d=r*(.44+.52*noise(b)),h=.081+.127*noise(i+a)
  const X=x+sin(b)*d,Z=z+cos(b)*d
  g.grid(1,3,(u,t)=>{
   const w=(u-.5)*.039*(1-.66*t),arc=t*(.062+.034*sin(b+4*t))
   return [X+arc*sin(b)+w*cos(b)+.042*t,y+.16+t*h,Z+arc*cos(b)-w*sin(b),
    t===1?0xfff4cb:tint(i%3?0xf58258:0xea6574,.81+.36*t)]
  })
 }
}

// Branches split in a loose plane with a slight depth ripple. Each fork
// shares a bent stem, with pale polyps along the last branchlets.
function fan(g,tint,x,y,z,a,h){
 const point=(u,v)=>[x+h*u,y+h*v,z+.19*u*sin(a)+.061*sin(7*u+v*2)]
 function stem(u,v,X,Y,r,col){
  const [A,B,C]=point(u,v),[D,E,F]=point(X,Y),d=hypot(X-u,Y-v)
  const w=r*(v-Y)/d,q=r*(X-u)/d
  const k=g.v(A+w,B+q,C,tint(col,.77))
  g.v(A-w,B-q,C,tint(col,.69));g.v(A,B,C+r,tint(col,1.17))
  g.v(D+w*.68,E+q*.68,F,col);g.v(D-w*.68,E-q*.68,F,col)
  g.i.push(k,k+2,k+3,k+3,k+2,k+4,k+2,k+1,k+4,k,k+3,k+4,k,k+4,k+1)
 }
 let u=0
 for(let i=1;i<=9;i++){
  const v=i*.095,next=.08*sin(5*v+a)
  stem(u,v-.095,next,v,.046-.029*v,0xd54b26)
  u=next
  const sign=i%2?1:-1,span=sign*(.39-.21*v+.083*noise(i+a))
  let U=u,V=v
  for(let j=1;j<=5;j++){
   const t=j/5,X=u+span*(1.41*t-.42*t*t),Y=v+t*(.057+.21*t)*(1.33-v)
   stem(U,V,X,Y,.027-.014*t,0xfc6121)
   const tip=X+sign*(.07+.035*sin(j+i)),lift=Y+.063+.067*noise(j+i+a)
   stem(X,Y,tip,lift,.013,0xff9951)
   g.tri(point(tip-.017,lift),point(tip,lift+.031),point(tip+.017,lift),[1.63,1.02,.53])
   U=X;V=Y
  }
 }
}

function school({Shape,tint},id){
 const fish=new Shape(),ranges=[]
 const paint=id==='deepPot'?0x66cfea:id==='inletPot'?0x5ca699:0xd77b33
 for(let i=0;i<7;i++){
  ranges.push(fish.p.length)
  fish.grid(7,6,(u,v,k,j)=>{
   const t=2*v-1,r=(1-t*t)*(.095+.014*t)
   return [.251*t,r*cos(u*tau),.53*r*sin(u*tau),tint(k===0||k===7?0x366076:k===2||k===5?paint:0xf4dfa8,.87+.13*v)]
  })
  for(const sign of [-1,1]){
   fish.tri([-.188,.031*sign,0],[-.344,.111*sign,0],[-.306,0,0],0xffbe53)
   fish.tri([.05,.013,.04*sign],[-.097,-.033,.118*sign],[-.05,.011,.046*sign],paint)
   fish.ball(.139,.019,.034*sign,.018,.019,.008,0x172339,0,0,0,4)
  }
  fish.tri([-.142,.034,0],[.073,.079,0],[-.079,.133,0],paint)
 }
 ranges.push(fish.p.length)
 return {fish,ranges}
}

export function seaGarden(kit,site){
 const {Shape,tint,scene,group,floor,T}=kit
 const {x,z,id}=site,deep=id==='deepPot',kelp=id==='wreckPot'
 const y=floor(x,z),bed=(u,v)=>floor(x+u,z+v)-y,root=group(scene,x,y,z)
 const rock=new Shape(),spines=new Shape(),life=new Shape(),patches=[]
 const ledges=[[-1.89,-1.99,.71,.47],[deep?.18:-.16,deep?-3.12:-3.46,.83,.57],[1.93,-2.36,.67,.39]]
 for(const [i,[X,Z,r,h]] of ledges.entries()){
  const Y=bed(X,Z),a=1.59+2.19*i
  rock.grid(13,5,(u,t,k,j)=>{
   const angle=tau*u,d=r*[1.42,1.31,.97,.88,.64,0][j]*(1+.17*sin(4*angle+a)+.096*cos(7*angle))
   const U=X+d*sin(angle)+.22*d*cos(a),V=Z+.69*d*cos(angle)
   const H=mix(bed(U,V),Y,t)+h*[-.64,.18,.48,.51,.96,1][j]+.14*d*sin(3*angle+a)
   const base=j===2?0x413842:j===3?0xa37c67:deep?0x614f65:0x706259
   return [U,H,V,tint(base,.67+.37*t-.19*sin(angle)+.1*cos(3*angle))]
  })
  for(let j=0;j<11;j++){
   const b=a+j*2.42,U=X+r*1.29*sin(b),V=Z+r*.91*cos(b),q=.095+.21*noise(b)
   rock.ball(U,bed(U,V),V,q*1.27,q*.69,q*.96,j%3?0x725952:0x9c7865,.28*b,a,.37,5)
  }
  for(let j=0;j<3;j++){
   const b=a+j*2.36,U=X+.29*sin(b),V=Z+.2*cos(b),H=Y+h+.023
   spines.ball(U,H,V,.126,.107,.126,0x472c52,0,0,0,6)
   for(let k=0;k<38;k++){
    const t=k/38,q=k*2.4,d=.218*(1-t*t)**.5,f=sin(q),s=cos(q)
    spines.tri([U+.07*f-.022*s,H+.084*t,V+.07*s+.022*f],[U+.07*f+.022*s,H+.084*t,V+.07*s-.022*f],
     [U+d*f,H+.233*t,V+d*s],k%3?0x382440:0x784780)
   }
  }
  const start=life.p.length,H=Y+h-.093
  if(deep){
   fan(life,tint,X,H,Z,a,1.19+.23*noise(a))
   fan(life,tint,X+.27*cos(a),H,Z-.087,a+1,.51+.43*noise(a+2))
   for(let j=0;j<5;j++){
    const b=j*2.36+a
    tube(life,tint,X+.31*sin(b),H,Z+.13+.086*cos(b),.22+.41*noise(b),.078+.022*sin(b),.12*sin(b),0xb44755,0xffaa68)
   }
  }else{
   for(let j=0;j<3;j++){
    const b=a+j*2.27
    fronds(kit,life,X+.26*sin(b),H,Z+.13*cos(b),b,kelp)
    if(!kelp)anemone(life,tint,X+.32*cos(b),H,Z+.16+.089*sin(b),b)
   }
  }
  patches.push({start,end:life.p.length,X,H,Z})
 }
 const {fish,ranges}=school(kit,id)
 const stone=rock.mesh(root),grazers=spines.mesh(root),garden=life.mesh(root),shoal=fish.mesh(root)
 for(const mesh of [stone,grazers,garden,shoal]){
  mesh.layers.set(1)
  mesh.userData.submerged=true
 }
 const plants=garden.geometry.attributes.position,bodies=shoal.geometry.attributes.position
 garden.geometry.computeBoundingSphere()
 garden.geometry.boundingSphere.radius+=.5
 shoal.geometry.boundingSphere=new T.Sphere(new T.Vector3(0,1,-1),6)
 function tick(time,age,p,callAge=Infinity){
  const dx=p.x-x,dz=p.z-z,dy=p.y-y
  root.visible=dx*dx+dy*dy+dz*dz<38**2
  if(!root.visible)return
  garden.visible=age>0
  grazers.visible=age<3
  grazers.position.y=-.53*ease(age/3)
  shoal.visible=age>3
  if(!garden.visible)return
  // Once grown, only the current changes the ribbons. Leave the stony
  // fans' buffers alone and reuse the pose while a photograph is paused.
  let changed=false
  for(let i=0;i<patches.length;i++){
   const patch=patches[i],{start,end,X,H,Z}=patch
   const k=ease((age-i*.59)/6.81),sway=deep?0:.074*sin(1.27*time+i)
   if(patch.growth===k&&patch.sway===sway)continue
   const scale=k*[.84,1,.79][i]
   for(let j=start;j<end;j+=3){
    const up=life.p[j+1]-H
    plants.array[j]=mix(X,life.p[j],k)+scale*up*sway
    if(patch.growth!==k){
     plants.array[j+1]=H+up*scale
     plants.array[j+2]=mix(Z,life.p[j+2],k)
    }
   }
   patch.growth=k
   patch.sway=sway
   changed=true
  }
  if(changed)plants.needsUpdate=true
  if(!shoal.visible)return
  const call=ease(callAge/1.34)*(1-ease((callAge-4)/2.4))*(1-ease((hypot(dx,dz)-3)/3))
  for(let i=0;i<ranges.length-1;i++){
   const phase=i*2.39,a=time*.75+i*.44+.28*sin(phase)
   const rx=mix(2.31,1.01,call),rz=mix(.73,.94,call)
   const X=call*clamp(dx,-2,2)+rx*sin(a),Z=mix(-1.48,clamp(dz,-2,1),call)+rz*cos(a)
   const H=bed(X,Z)+mix(1.24+.31*sin(phase+time),clamp(dy,.88,1.87),call)+.12*cos(phase)
   const c=rx*cos(a),s=-rz*sin(a),k=(.69+.18*noise(i))*ease((age-3)/2.2)
   const scale=k/hypot(c,s),flick=.29*sin(12*time+phase)
   for(let j=ranges[i];j<ranges[i+1];j+=3){
    const u=fish.p[j],v=fish.p[j+2]+min(0,u)*flick
    bodies.array[j]=X+scale*(c*u-s*v)
    bodies.array[j+1]=H+k*fish.p[j+1]
    bodies.array[j+2]=Z+scale*(s*u+c*v)
   }
  }
  bodies.needsUpdate=true
 }
 tick(0,-1,{x,y,z})
 return {tick}
}
