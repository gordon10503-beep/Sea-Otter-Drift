// A west-facing, tide-driven marine railway. +Z on the drawing points
// seaward (world −X), and +X runs along the front of the workshop.
export const shedSite={
 id:'drydock',name:'Driftwood Yard',x:128.08,y:.12,z:54.6,
 hits:18,kind:'wood',region:'yard'
}
export const yardNote={
 id:'stowaways',place:shedSite.name,kind:'History',title:'Two stowaways',
 x:132,z:57,
 goal:'Swim under the hanging boat southeast of Ferry Cove. If it’s afloat, look just southwest of the yard.',
 text:'Two wooden otters share the bow seat. Someone has painted their whiskers back on, over and over. Under the seat, in a child’s hand, “One for the last otter we saw. One for the next.”'
}
export const doryLanding={x:123.7,z:60.4}
const {x:X,z:Z}=yardNote,turn=-Math.PI/2
const {sin,cos,PI,exp,min,max,hypot}=Math
const sides=[-1,1]
const iron=0x283b46,tar=0x322a29,cedar=0x84513a,oak=0xb97d4b,
 white=0xffedbe,red=0xbc5133,oxide=0x843f2e,copper=0x316271,
 brass=0xe4a441,cord=0xe2be86,glass=0x265775,amber=0xffcc68
const clamp=x=>max(0,min(1,x))
const ease=t=>{const q=clamp(t);return q*q*(3-2*q)}

function lantern(g,x,y,z){
 g.pole(x,y,z,.113,.29,amber,.097,7)
 for(const d of sides){
  g.pole(x+d*.095,y,z,.012,.32,iron,.012,5)
  g.pole(x,y+d*.16,z,.137,.052,iron,.131,7)
 }
 g.pole(x,y+.23,z,.147,.094,brass,.043,7)
}
function rope({beam},g,a,b,dip,r=.017){
 const [x,y,z]=a
 let prior=a
 for(let j=1;j<=9;j++){
  const t=j/9,next=[x+(b[0]-x)*t,y+(b[1]-y)*t-dip*4*t*(1-t),z+(b[2]-z)*t]
  beam(g,prior,next,r,cord)
  prior=next
 }
}

function pilings(kit,stump,s,d,side){
 const {floor,beam,tint}=kit
 for(const z of [-3.25,.24,3.52])for(const u of [2.4,5.23]){
  const x=side*u,f=floor(X-z,Z+x)-.36,cap=-.83-.08*side
  // The top of each stump is deep enough to swim over after the collapse.
  stump.pole(x,(f+cap)/2,z,.224,cap-f,0x513e37,.198,8)
  s.pole(x,(cap+1.22)/2,z,.2,1.22-cap,0x765139,.193,8)
  for(const y of [.81,.52,-.42])s.pole(x,y,z,.208,.075,iron,.208,8)
  for(let j=0;j<9;j++){
   const a=j*2.4,r=.034+.022*(1+sin(j*17+u))
   d.ball(x+.193*cos(a),-.17+.06*sin(3*a),z+.193*sin(a),r,r*.9,r,j%3?0x597552:0xc5bda5,0,0,0,5)
  }
  if(z===3.52)beam(stump,[x,-1.48,z],[side*(u===2.4?5.23:2.4),-4.18,z],.085,0x4b4641)
 }
 for(const x of [2.4,5.23])s.box(side*x,1.03,0,.29,.27,7.68,cedar)
 for(const z of [-3.25,.24,3.52]){
  s.box(side*3.84,1.19,z,3.5,.24,.23,oak)
  beam(s,[side*2.4,.1,z],[side*3.54,1.1,z],.091,cedar)
  beam(s,[side*5.23,.1,z],[side*4.08,1.1,z],.087,cedar)
 }
 s.box(side*3.84,1.365,.02,3.46,.129,7.62,oak)
 for(let i=0;i<24;i++)d.box(side*3.84,1.435,-3.64+i*.318,3.46,.038,.309,tint(oak,.88+.14*sin(i*2.55)))
 for(const z of [-3.25,.24,3.52]){
  for(const x of [2.4,5.23])s.box(side*x,2.87,z,.22,3.04,.22,cedar)
  beam(s,[side*2.4,3.22,z],[side*1.59,4.29,z],.098,oak)
 }
}

// The red planks face the slip. A different door, counter and equipment
// on each side keep the entrance legible from either approach.
function workshop(kit,s,d,side){
 const {beam,hoop}=kit
 const x=side*3.84
 s.box(x,2.82,-.56,3.09,2.77,5.51,side<0?oxide:red)
 for(let j=0;j<15;j++){
  const z=-3.21+.376*j
  for(const a of sides)d.box(x+1.55*a,2.8,z,.055,2.72,.065,side<0?red:0xda7449)
 }
 for(const a of sides){
  const z=a>0?2.22:-3.34
  for(let j=0;j<10;j++)d.box(x-1.39+j*.31,2.82,z,.044,2.73,.044,side<0?red:0xde7148)
  s.box(x,4.15,z,3.2,.144,.17,white)
  for(const sign of sides)s.box(x+1.46*sign,2.77,z,.155,2.62,.146,white)
  const open=a>0&&side>0
  if(open){
   s.box(x,2.44,z+.06,1.46,2.04,.07,tar)
   for(const sign of sides){
    d.box(x+sign*.36,2.43,z+.121,.69,1.99,.06,copper)
    d.box(x+sign*.36,2.83,z+.155,.54,.92,.024,0x8fb4c0)
    d.box(x+sign*.36,2.76,z+.176,.58,.05,.035,white)
    d.box(x+sign*.09,2.24,z+.19,.058,.16,.05,brass)
    s.box(x+sign*.76,2.47,z+.15,.104,2.09,.2,white)
   }
   s.box(x,3.52,z+.17,1.78,.12,.38,iron)
  }else{
   s.box(x,2.93,z+.066*a,2.34,1.32,.107,iron)
   for(let i=0;i<4;i++)for(let j=0;j<2;j++){
    d.box(x-.834+.555*i,2.623+.61*j,z+.126*a,.49,.529,.043,
     (i===1&&j)?0x9dc9cc:i===3&&side>0?amber:glass)
   }
   for(const sign of sides)d.box(x,2.93+sign*.708,z+.133*a,2.52,.09,.22,white)
   if(a>0){
    s.box(x,2.11,z+.54,2.3,.103,.64,oak)
    for(const sign of sides)beam(d,[x+.78*sign,1.79,z+.1],[x+.78*sign,2.08,z+.75],.05,cedar)
    for(let k=0;k<4;k++){
     const u=x-.72+k*.27,r=k%2?.089:.113
     d.pole(u,2.27,z+.56,r,.204,k%2?0x1c7e7e:0xce6437,r*.78,7)
     d.pole(u,2.411,z+.56,r*.56,.097,white,r*.65,7)
    }
    d.box(x+.59,2.314,z+.56,.58,.31,.46,0x365059)
    d.box(x+.59,2.371,z+.8,.139,.084,.035,brass)
   }
  }
 }
 for(const z of [-2.2,-.43,1.34])for(const a of sides){
  const u=x+1.59*a
  s.box(u,2.96,z,.107,1.15,1.36,iron)
  for(const sign of sides)d.box(u+.062*a,2.96,z+sign*.322,.035,1.037,.57,glass)
  d.box(u+.084*a,2.96,z,.033,.071,1.31,white)
  d.box(u+.071*a,2.33,z,.192,.081,1.46,white)
 }
 // Tide staff, hanging storm lantern and a striped life ring.
 const a=side*5.23
 d.box(a,1.26,3.695,.14,2.63,.07,white)
 for(let j=0;j<19;j++)d.box(a-.02,.17+.13*j,3.74,j%4?.06:.117,.035,.025,j%4?iron:red)
 lantern(d,side*2.4,2.78,3.78)
 d.box(side*2.4,3.08,3.674,.122,.088,.312,iron)
 if(side>0){
  s.box(x,1.95,3.34,2.76,.104,.13,cedar)
  rope(kit,d,[2.4,2.28,3.55],[5.23,2.28,3.55],.19,.024)
  hoop(d,4.58,1.88,3.611,.337,0xf05721)
  for(let j=0;j<4;j++){
   const a=j*PI/2+.69
   d.box(4.58+.337*cos(a),1.88+.337*sin(a),3.611,.173,.112,.175,white,0,a)
  }
  for(const u of [2.8,3.31])d.pole(u,1.7,2.98,.229,.48,0x484648,.215,8)
  beam(d,[2.68,1.91,2.98],[3.48,1.91,2.98],.09,brass)
  for(let j=0;j<7;j++)beam(d,[2.924+.049*j,1.91,2.98],[2.962+.049*j,1.91,2.98],.147,cord)
  beam(d,[3.48,1.91,2.98],[3.48,2.168,2.98],.041,iron)
  beam(d,[3.48,2.168,2.98],[3.68,2.168,2.98],.054,cedar)
 }
}

function truss(kit,s,d,side){
 const {beam}=kit
 for(const z of [-3.25,.24,3.52]){
  s.box(side*2.77,4.29,z,5.54,.23,.211,cedar)
  beam(s,[0,6.32,z],[5.82*side,4.21,z],.123,oak)
  for(let j=0;j<3;j++){
   const a=(j+.5)*1.78
   beam(s,[side*a,4.29,z],[side*a,6.32-a*.36,z],.064,cedar)
   beam(s,[side*(a-.813),4.29,z],[side*a,6.32-a*.36,z],.071,cedar)
  }
 }
 const tone=side>0?0x45798a:0x396f75
 s.box(side*2.94,5.352,0,6.29,.13,8.46,tone,0,side*-.346)
 for(let j=0;j<=29;j++){
  const z=-4.18+j*.288
  d.box(side*2.94,5.425,z,6.3,.058,.043,j%7===1?oxide:0x698e8c,0,side*-.346)
 }
 // Patches overlap the seams. A short moss strip follows the west gutter.
 const u=side>0?3.76:1.95
 d.box(side*u,6.51-.36*u,side>0?-1.8:1.27,1.74,.048,1.18,side>0?0xae6342:0x567b7c,0,-.346*side)
 for(const a of sides)s.box(side*2.94,5.321,a*4.185,6.32,.17,.136,white,0,side*-.346)
 s.box(side*5.872,4.226,0,.17,.19,8.49,iron)
 for(let i=0;i<9;i++){
  const z=-3.72+.783*i
  d.ball(side*5.93,4.29,z,.106,.064,.25,.5+sin(i*.4)>.8?0x497943:0x75893b,0,0,0,5)
 }
 s.box(side*2.8,4.27,4.091,5.6,.228,.19,white)
 s.tri([0,4.39,4],[0,6.28,4],[side*5.38,4.39,4],red)
 for(let j=1;j<17;j++){
  const x=j*.31,h=1.884-.348*x
  d.box(side*x,4.39+h/2,4.033,.055,h,.039,oxide)
 }
 // Louvered vents, stitched eaves and an inset round gable window.
 for(let j=0;j<4;j++)s.box(2.59*side,4.56+j*.132,4.092,1.192-j*.204,.084,.093,iron)
 d.box(0,5.16,4.058,.075,1.68,.092,white)
 if(side<0){
  s.box(0,6.461,0,.18,.142,8.54,iron)

  kit.hoop(d,0,5.12,4.157,.507,white)
  d.ball(0,5.12,4.15,.485,.047,.485,glass,PI/2,0,0,12)
  for(const angle of [0,PI/2])d.box(0,5.12,4.221,.87,.075,.061,white,0,angle)
  // Capped stove pipe tied into the port stove.
  s.pole(-3.9,5.45,-1.08,.237,1.31,iron,.192,9)
  s.pole(-3.9,6.083,-1.08,.287,.162,oxide,.211,9)
  d.pole(-3.9,5.749,-1.08,.228,.077,brass,.234,9)
 }else{
  s.pole(4.13,5.843,2.32,.044,1.93,iron)
  d.pole(4.13,6.819,2.32,.075,.134,brass)
  s.tri([4.13,6.639,2.32],[4.13,6.106,2.32],[5.18,6.31,2.36],0xff8a2c)
 }
 for(const z of [-1.15,1.08])s.box(side*1.28,4.155,z,2.56,.206,.178,iron)
}

function wheel(kit,d){
 const {Shape,beam}=kit,g=new Shape()
 for(const a of sides){
  const z=.238*a
  for(let i=0;i<14;i++){
   const b=i*PI/7,c=b+PI/7
   beam(d,[1.237*cos(b),1.237*sin(b),z],[1.237*cos(c),1.237*sin(c),z],.077,cedar)
   beam(a===1?g:d,[.106*cos(b),.106*sin(b),z],[1.237*cos(b),1.237*sin(b),z],.044,i%2?oak:cedar)
   if(a===1){
    g.box(1.19*cos(b),1.19*sin(b),0,.328,.065,.592,i%3?oak:oxide,0,b)
    d.ball(1.23*cos(b),1.23*sin(b),.307,.042,.042,.024,iron,0,0,0,5)
   }
  }
 }
 beam(g,[0,0,-.401],[0,0,.353],.232,iron)
 beam(g,[0,0,.356],[0,0,.407],.151,brass)
 return g
}

// A pair of painted driftwood carvings are hidden behind the gunwale.
function carver(g,x,z,size,c){
 const ball=(a,b,d,r,h,l,col)=>g.ball(x+size*a,.35+size*b,z+size*d,
  size*r,size*h,size*l,col,0,0,0,9)
 ball(0,.143,0,.189,.231,.177,c)
 ball(0,.34,.011,.185,.155,.165,white)
 for(const d of sides){
  ball(d*.147,.442,.032,.046,.046,.031,c)
  ball(d*.082,.364,.153,.023,.022,.021,tar)
  ball(d*.054,.31,.156,.063,.046,.041,0xf7dfb4)
  ball(d*.126,.17,.143,.048,.048,.077,c)
 }
 ball(0,.334,.195,.041,.028,.028,tar)
 ball(0,.165,.176,.101,.059,.061,0x747370)
}
function dory(kit,d){
 const {Shape,beam,hoop,tint}=kit,g=new Shape()
 // Clinker boards curve inwards from the rubbing strake to the keel.
 const hull=(u,v,side)=>{
  const r=2*u-1
  const w=.694*(1-.74*r*r-.247*r**3)
  return [side*(.39+.61*v)*w,-.278+.59*v+.124*r*r+.154*max(0,r)**4,(1.857+.212*v)*r]
 }
 const paint=[iron,oxide,0x15535e,0x278589,white]
 for(const sign of sides){
  for(let j=0;j<5;j++){
   g.grid(17,1,(u,v)=>[...hull(u,(j+v)/5,sign),tint(paint[j],.8+.18*v+.077*sin(u*6))])
  }
  if(sign<0)g.grid(17,1,(u,v)=>[...hull(u,0,v*2-1),cedar])
  for(let i=0;i<17;i++)beam(d,hull(i/17,1,sign),hull((i+1)/17,1,sign),.041,oak)
  // Oars, leather collars, a small oarlock and a faded blade.
  beam(d,[sign*.517,.392,-1.52],[sign*.668,.423,.94],.024,oak)
  d.box(sign*.661,.417,.877,.12,.043,.524,red)
  d.box(sign*.659,.418,.98,.123,.05,.089,white)
  d.pole(sign*.683,.363,.076,.027,.118,brass,.034,6)
 }
 g.grid(1,4,(u,v)=>[...hull(0,v,2*u-1),copper])
 for(let i=0;i<12;i++)beam(d,hull(i/12,0,0),hull((i+1)/12,0,0),.034,cedar)
 for(const z of [-1.19,-.196,.816])d.box(0,.305,z,z<-1?1.045:z<.5?1.28:1.16,.092,.344,oak)
 carver(d,-.198,.807,1,0x59433a)
 carver(d,.17,.878,.79,0x7e5a45)
 hoop(d,0,.427,-1.61,.151,red)
 return g
}

// A single pool of spray and bubbles rises in an ellipse around the keel.
function splash({Shape}){
 const g=new Shape()
 for(let i=0;i<31;i++){
  const a=i*2.4,x=.76*cos(a),z=1.93*sin(a)
  const r=.054+.033*cos(i*9.4)
  g.ball(x,.021,z,.12,.054,.22,0xcfeaf2,0,-a,0,5)
  g.ball(x*1.18,.51+.42*cos(i*7.3),z*1.1,r,1.82*r,r,0xedf7f9,0,0,0,5)
 }
 return g
}
function seam(kit,n){
 const {Shape,beam}=kit,g=new Shape()
 const paths=[
  [[-.04,-.16],[.093,.147],[-.081,.255],[.07,.534]],
  [[-.081,.255],[-.21,.27],[-.328,.39]],
  [[.093,.147],[.193,.026],[.259,.064],[.331,-.014]],
  [[.07,.534],[.209,.623],[.056,.689],[.109,.74]],
  [[-.081,.255],[-.201,.092],[-.117,.031],[-.198,-.123]]
 ]
 const line=paths[n]
 for(let i=0;i<line.length-1;i++){
  const [a,b]=line[i],[c,d]=line[i+1]
  beam(g,[a-2.4,b,3.927],[c-2.4,d,3.927],n?.018:.028,0x211713)
 }
 return g
}

export function buildYard(kit,site=shedSite){
 const {Shape,coast,beam,floor,wave}=kit
 const removable=[],panels=[],rubble=[],cracks=[],meshes=[]
 const east=(x,z)=>[X-z,Z+x]
 const world=(m,x,y,z)=>{
  m.position.set(X-z,y,Z+x)
  m.rotation.order='YXZ'
  m.rotation.y=turn
  return m
 }
 function mount(g,x=0,y=0,z=0){
  const m=world(g.mesh(),x,y,z)
  m.userData.island=true
  meshes.push(m)
  return m
 }
 function register(g,permanent=false){
  // Colliders are in world space. Mesh vertices remain local to their hinge.
  const p=g.p.slice()
  for(let j=0;j<p.length;j+=3){
   p[j]=X-g.p[j+2];p[j+2]=Z+g.p[j]
  }
  const batch=coast.add({p,i:g.i},'wood')
  if(!permanent)removable.push(batch)
 }
 const stump=new Shape()
 for(const side of sides){
  for(const roof of [false,true]){
   const g=new Shape(),details=new Shape()
   if(roof)truss(kit,g,details,side)
   else{
    pilings(kit,stump,g,details,side)
    workshop(kit,g,details,side)
    if(side<0){
     // The orange straps frame the split timber. The wheel is on the next pile.
     g.box(-2.4,.249,3.72,.688,1.032,.398,oak)
     for(const y of [-.18,.706]){
      g.box(-2.4,y,3.733,.744,.09,.413,0xe8792a)
      for(const a of sides)details.ball(-2.4+.272*a,y,3.953,.038,.037,.021,iron,0,0,0,6)
     }
     beam(g,[-4.107,.893,3.34],[-4.107,.893,4.152],.124,iron)
     for(const sign of sides)beam(g,[-4.107,.893,3.27],[-4.107+.79*sign,1.26,3.27],.077,cedar)
    }
   }
   register(g)
   const x=side*(roof?2.95:3.834),y=roof?5.29:1.8
   for(const a of [g,details])for(let i=0;i<a.p.length;i+=3){a.p[i]-=x;a.p[i+1]-=y}
   const mesh=mount(g,x,y,0),detail=details.mesh(mesh)
   detail.userData.fine=true
   const bed=floor(...east(x+side*(roof?6.22:3.14),-.84))
   panels.push({mesh,detail,x,y,side,roof,bed})
  }
 }
 register(stump,true)
 const foot=mount(stump)
 const rimTrim=new Shape(),axle=mount(wheel(kit,rimTrim),-4.107,.893,4.033)
 const blades=rimTrim.mesh(axle)
 blades.userData.fine=true
 const rim=new Shape()
 // Treat the turning blades as a smooth drum for contacts.
 rim.ball(-4.107,.893,4.033,1.34,1.34,.378,cedar,0,0,0,12)
 register(rim)
 const sling=new Shape()
 for(const side of sides)for(const z of [-1.15,1.08]){
  const x=.728*side
  beam(sling,[x,1.79,z],[x,4.21,z],.034,cord)
  beam(sling,[0,1.79,z],[x,1.79,z],.048,cedar)
  sling.pole(x,3.87,z,.117,.272,iron,.106,7)
  sling.pole(x,3.86,z,.121,.075,brass,.115,7)
 }
 const trim=new Shape(),rig=mount(sling),boat=mount(dory(kit,trim),0,2.079,0)
 const seats=trim.mesh(boat),spray=mount(splash(kit))
 seats.userData.fine=spray.userData.fine=true
 const hull=new Shape()
 // The collision hull is considerably simpler than the planked dory.
 hull.ball(0,.08,0,.621,.335,2.05,iron,0,0,0,12)
 coast.attach(boat,hull,'wood')
 for(let i=0;i<5;i++)cracks.push(mount(seam(kit,i)))
 for(let j=0;j<8;j++){
  const plank=new Shape(),w=.68+.115*(j%5)
  plank.box(0,0,0,w,.078,.207,j%2?oak:red)
  plank.box(-w*.337,.04,0,.044,.011,.06,iron)
  rubble.push(mount(plank))
 }
 let broken=false,asleep=false
 function tick(time,count,lastHit,p){
  const lost=count>=site.hits
  if(lost!==broken){
   for(const batch of removable)batch.active=!lost
   coast.revision++
   broken=lost
  }
  const d=hypot(p.x-X,p.z-Z),near=d<48
  if(d>=105){
   if(!asleep)for(const m of meshes)m.visible=false
   asleep=true
   return
  }
  asleep=false
  const age=Number.isFinite(lastHit)?max(0,time-lastHit):30
  const phase=min(age,30),damage=count/site.hits
  const recoil=count&&!lost?.038*exp(-5*phase)*sin(28*phase):0
  const slack=count>=12?.14:count>=6?.045:0
  const t=lost?phase:0
  foot.visible=boat.visible=axle.visible=true
  seats.visible=blades.visible=near
  for(const {mesh,detail,x,y,side,roof,bed} of panels){
   const a=max(0,t-(roof?.19:.46)-(side<0?0:.19))
   const fall=ease(a/(roof?1.1:1.47))
   const drop=ease((a-(roof?1.03:1.29))/4.1)
   const swing=fall*(roof?1.5:1.18)
   const depth=bed+(roof?2.8:1.79)
   const Y=y-(roof?5.72:2.51)*fall+drop*(depth-y+(roof?5.72:2.51))
   world(mesh,x+side*((roof?4.7:1.67)*fall+1.5*drop+recoil),Y,-.84*fall)
   mesh.rotation.z=-side*swing+recoil+(roof?side*slack*.13:0)
   mesh.rotation.y+=.22*side*drop
   mesh.visible=!drop||near
   detail.visible=near&&drop<.46
  }
  const release=ease((t-.15)/1.44)
  world(axle,-4.107-1.09*release,.893-1.768*release+recoil,4.033-.095*release)
  axle.rotation.x=-.54*release
  // The hub wedges against the submerged outer stump at a fixed angle.
  const start=.09*(time-t)%(2*PI)
  axle.rotation.z=-start-(2*PI+.34-start)*release-recoil
  rig.visible=near&&(!lost||t<.78)
  rig.scale.y=(1+slack/2.42)*(1-ease(t/.8))
  rig.position.y=4.21*(1-rig.scale.y)
  for(let i=0;i<5;i++)cracks[i].visible=near&&!lost&&count>=i*4
  // Drop from the broken cradle under gravity, with a damped pitch and
  // upward rebound at water contact. The current sweeps the bow to port.
  const drop=max(0,t-.093),height=2.079-slack,impact=Math.sqrt(2*height/9.81)
  const wet=max(0,drop-impact),drift=ease(wet/5.6),spin=ease((wet-1)/4.93)
  const bx=(doryLanding.z-Z)*spin,bz=(X-doryLanding.x)*drift
  const bob=wave(X-bz,Z+bx)*.79+.027*cos(time*2.27)
  const by=drop<impact?height-4.905*drop*drop:
    bob+(.074-1.24*sin(wet*7.8))*exp(-wet*2.58)
  world(boat,bx,by+recoil,bz)
  boat.rotation.y+=.825*spin+.031*sin(time*.61)*drift
  boat.rotation.x=.055*damage*(1-release)+.147*sin(6*wet)*exp(-wet*1.68)+.021*sin(time*1.99)*release
  boat.rotation.z=recoil-.27*sin(5.34*wet)*exp(-wet*1.12)+.042*cos(time*1.55)*release
  spray.visible=near&&wet>0&&wet<.85
  if(spray.visible){
   const crest=wet/.85
   spray.scale.set(.76+1.63*crest,3.4*crest*(1-crest),.86+.77*crest)
   spray.position.y=wave(X,Z)-.19*crest**4
  }
  for(let j=0;j<rubble.length;j++){
   const m=rubble[j],u=max(0,t-.36-.092*j),side=j%2?1:-1
   m.visible=near&&u>0
   if(!m.visible)continue
   const k=ease(u/2.93)
   const x=side*(2.37+k*(.78+j*.318)),z=3.52+sin(j*7.31)*k*1.58
   const y=max(.029+wave(X-z,Z+x),1.49+u*(1.27+.083*j-4.905*u))
   world(m,x,y,z)
   m.rotation.z=side*(1.174*sin(4*u)*exp(-u*1.7)+.049*cos(2*time+j))
   m.rotation.y+=(1.42+j*.19)*k
  }
 }
 tick(0,0,-Infinity,{x:X,z:Z})
 return {tick,boatPosition:boat.position}
}
