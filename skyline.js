// North Quay. Only the water-facing foundations enter the contact index.
export function northQuay({Shape,coast,beam,T,relics}){
 const quay=new Shape(),g=new Shape(),white=0xf8f4df,steel=0x2e4656
 // Two tidal tunnels sit between the existing piers. The beams still
 // block surface vessels, but leave an uninterrupted path along the bed.
 for(const [left,right] of [[5,13.6],[18.4,26.9],[31.9,43]]){
  quay.box((left+right)/2,-8.42,-41,right-left,19,14,0x637373)
 }
 for(const [x,width] of [[16,4.8],[29.4,5]]){
  quay.box(x,-.16,-41,width,2.48,14,0x547078)
  for(const side of [-1,1]){
   const edge=x+side*(width/2-.08)
   for(const z of [-48,-44.5,-41,-37.5,-34]){
    quay.box(edge,-4.2,z,.19,5.7,.21,steel)
    quay.box(edge-side*.11,-3.54,z,.06,2.28,.14,[.32,1.48,1.36])
    beam(quay,[edge,-2.42,z],[edge-side*.91,-1.43,z],.12,steel)
   }
   for(const z of [-48.04,-33.96]){
    quay.box(x+side*.72,.22,z,1.56,.12,.11,0xffcb4c,0,side*.34)
   }
  }
 }
 quay.box(24,1.05,-41,38,.29,14,0xc9bb9f)
 for(const x of [10,22,37]){
  quay.box(x,.87,-31,6,.48,7,0x825740)
  for(const d of [-1,1])for(let z=-33;z<=-28;z+=2.4)quay.pole(x+d*2.77,-8.2,z,.18,18.9,steel)
 }
 coast.add(quay,'office')
 quay.mesh().userData.island=true
 // The shipyard and the tower share weathered metalwork. All fittings
 // stay above the piers, separate from the contact and collapse geometry.
 const copper=0x378779,bronze=0x92512c,oak=0x65382e,stone=0xffd69a
 function garden(x,y,z,a,span,drop){
  const c=Math.cos(a),s=Math.sin(a)
  const at=(u,v,r)=>[x+u*c+r*s,y+v,z-u*s+r*c]
  g.box(x,y,z,span,.29,.42,copper,a)
  g.box(...at(0,.14,0),span+.04,.055,.46,stone,a)
  const n=Math.ceil(span/.36)
  for(let i=0;i<n;i++){
   const u=((i+.5)/n-.5)*span,h=.22+.13*Math.cos(i*2.2+a)
   g.ball(...at(u,.18,.03),.31,h,.31,i%2?0x497838:0x8baa40,0,a,0,7)
   if((i+1)%3===0)continue
   // Folded leaves trail down the outer lip in uneven lengths.
   const length=drop*(.64+.35*Math.sin(i*4+a))
   const tip=j=>at(u+.08*Math.sin(j+i),.21-length*j/6,.29+.04*Math.cos(j))
   for(let j=0;j<6;j++){
    const d=(j%2?1:-1)*(.19-.01*j)
    const p=tip(j),q=tip(j+1),leaf=at(u+d,.14-length*j/6,.37)
    g.tri(p,leaf,q,(j+i)%2?0x598a37:0x2e6940)
    g.tri(p,leaf,at(u+d*.8,.02-length*j/6,.36),0x93b84a)
   }
  }
 }
 // Slim window boxes and the promenade beds can be seen at water level.
 // Keep all foliage on the land side of the quay and above the tunnel markings.
 const planters=[]
 function windowBox(x,y,z,front,w,seed){
  planters.push([x,y,z,front,w,seed])
 }
 function plant(x,y,z,front,w,seed){
  const at=(u,v,d)=>[x+u,y+v,z+front*d]
  const trim=seed%2?copper:oak
  g.box(x,y,z,w,.29,.4,trim)
  g.box(...at(0,.145,0),w+.07,.065,.45,stone)
  g.box(...at(0,-.13,.2),w,.045,.03,bronze)
  for(const d of [-1,1])g.box(...at(d*w*.39,0,.201),.07,.28,.042,bronze)
  const count=Math.ceil(w/.33)
  for(let i=0;i<count;i++){
   const u=w*((i+.5)/count-.5),phase=i*2.4+seed
   const h=.28+.096*Math.sin(phase)+.045*Math.cos(seed*3)
   // A darker mass behind the blades keeps the silhouette legible at distance.
   g.ball(...at(u,.19,0),.255,h*.54,.24,i%2?0x31644a:0x508239,0,0,0,7)
   for(let k=0;k<5;k++){
    const angle=phase+k*1.25,dx=.36*Math.cos(angle),dz=.31*Math.sin(angle)
    const root=at(u,.16,0),tip=at(u+dx,h+.1+dz*.61,dz)
    const fold=at(u+dx*.4,h+.14,dz*.55)
    for(const side of [-1,1]){
     const edge=at(u+dx*.51+side*dz*.29,h*.79+.11,dz*.5-side*dx*.29)
     const green=side<0?0x448350:(i+k)%3?0x90b73e:0xc3d766
     g.tri(root,edge,fold,green)
     g.tri(fold,edge,tip,green)
    }
   }
   if((i+seed)%3===0)continue
   const len=(.48+.2*(1+Math.cos(phase)))*(y<1.4&&z< -47?.47:1)
   const stem=t=>at(u+.065*Math.sin(phase+t*5),.26-len*t,.258+.048*Math.sin(t*3))
   for(let j=0;j<5;j++){
    const [px,py,pz]=stem(j/5),next=stem((j+1)/5)
    const dir=(j%2?1:-1)*(.2-.019*j)
    const end=[px+dir,py-len*.26,pz+.06*front]
    g.tri([px,py,pz],[px+dir,py-.045,pz],end,0x82ae3d)
    g.tri([px,py,pz],end,next,0x35744a)
   }
  }
 }
 function warehouse(x,z,n,front){
  const at=(u,y,r=2)=>[x+u,y,z+front*r]
  for(const u of [-1.75,0,1.75]){
   g.box(...at(u,1.2+n/2),.24,n,.26,0x994932)
   g.box(...at(u,n+.91),.35,.17,.33,stone)
  }
  for(const u of [-.87,.87]){
   const arch=j=>at(u+.75*Math.cos(j*Math.PI/8),n+.52+.52*Math.sin(j*Math.PI/8),2.04)
   for(let j=0;j<8;j++)beam(g,arch(j),arch(j+1),.074,stone)
   g.box(...at(u,n+1.02,2.09),.19,.24,.14,white)
  }
  g.box(...at(0,n+1.25),3.95,.23,.53,copper)
  g.box(...at(0,n+1.08),3.84,.092,.44,bronze)
  g.pole(...at(1.61,n/2+1.21,2.19),.066,n,bronze)
 }
 const colors=[0x498598,0x82adc1,0x226082,0x396481]
 for(let row=0;row<2;row++)for(let i=0;i<9;i++){
  if(i===2&&row)continue
  const x=7+i*4.22,z=-38-row*6,n=(row?[8,12,0,8,15,21,14,19,11]:[4,5,3,6,4,8,11,6,8])[i]
  const face=row||i>4?colors[(3*i+row)%4]:[0xd19b74,0xab6246,0xdabda1][i%3]
  g.box(x,1.2+n*.5,z,3.6,n,3.76,face)
  for(let j=1;j<=n;j++){
   g.box(x,.68+j,z,3.65,.57,3.82,row?0x294a63:steel)
   g.box(x,.96+j,z,3.69,.08,3.87,0x98bac1)
  }
  for(let a=-2;a<=2;a++)g.box(x+.89*a,1.2+n*.5,z,.104,n,3.9,face)
  g.box(x,1.24+n,z,3.82,.24,4,white)
  g.box(x+.51,1.54+n,z,1.64,.58,2,steel)
  const front=row?-1:1
  g.box(x,2.26,z+front*2.11,3.52,.1,.61,steel)
  g.box(x,2.25,z+front*2.42,3.52,.072,.03,i%2?0xffb549:white)
  for(let j=0;j<4;j++)g.box(x+.51,1.36+n+j*.12,z+front*1.02,1.39,.049,.05,0x253d50)
  for(let j=2;j<n;j+=3){
   const pane=(j+i)%4-1.5
   g.box(x+.89*pane,.68+j,z+front*1.916,.76,.5,.022,(j+i)%3?0x598da1:0xffd49b)
  }
  if((!row&&i<4)||(row&&(i===0||i===3)))warehouse(x,z,n,front)
  if((row&&i===3)||(!row&&(i===1||i===5||i===7))){
   garden(x-.31,n+1.49,z+front*2.04,row?Math.PI:0,2.86,1.88)
  }
  if((row?[0,1,3,4,6,7]:[0,2,4,6,8]).includes(i)){
   windowBox(x+(i%2?.66:-.57),2.49,z+front*2.18,front,i%3?1.65:2.12,i+row)
  }
  if(n>12){
   g.pole(x-.9,n+2.13,z,.037,1.66,white,undefined,6)
   g.ball(x-.9,n+2.98,z,.075,.09,.075,0xff4335)
  }
 }
 for(let d of [-1,1]){
  beam(g,[15+1.5*d,1,-44],[15,17,-44],.22,white)
  beam(g,[15,10,-44],[15+1.8*d,16,-44],.14,white)
 }
 for(const [y,r,h,end,c] of [[16,.75,.75,2.56,white],[16.6,2,.54,2.13,steel],[17,2.36,.45,.7,white],[17.42,.68,.43,.28,0xf86935],[19,.15,3,.035,white]])g.pole(15,y,-44,r,h,c,end,32)
 // The old service ledge leaves gaps at the supports and clear glazing above.
 g.grid(32,1,(u,v)=>{
  const a=u*2*Math.PI,r=2.29+.29*v
  return [15+Math.cos(a)*r,16.24+.14*v,-44+Math.sin(a)*r,bronze]
 })
 for(const i of [0,1,4,5,6,9,10]){
  const a=i*Math.PI/6
  garden(15+2.42*Math.sin(a),16.36,-44+2.42*Math.cos(a),a,1.22,2.25)
 }
 for(const x of [10,37]){
  g.box(x,2.47,-31.5,4.8,2.76,6.3,0xb85337)
  g.box(x,2.31,-28.33,4.51,1.55,.14,steel)
  for(let j=-3;j<=3;j++)g.box(x+j*.69,2.31,-28.21,.085,1.6,.12,white)
  for(const side of [-1,1])windowBox(x+side*1.31,1.52,-27.91,1,1.52,x+side)
  for(const d of [-1,1])g.box(x+d*1.24,4.14,-31.5,2.83,.18,6.81,0x633c31,0,-d*.31)
  for(const side of [-1,1]){
   const post=x+side*2.26
   g.box(post,2.46,-28.16,.23,2.72,.22,oak)
   beam(g,[post,2.83,-28],[x+side*1.48,3.61,-28],.094,oak)
   g.pole(post,3,-27.91,.117,.32,0xffd578)
   g.pole(post,3.22,-27.91,.203,.12,copper)
   g.box(post,3.13,-28.06,.09,.1,.34,bronze)
  }
  g.box(x,3.63,-28.11,4.82,.2,.32,oak)
  g.box(x,3.77,-28.09,4.84,.11,.41,copper)
  // A suspended brass pulley under the old loading beam.
  g.box(x,4.04,-27.99,.19,.19,.97,oak)
  g.pole(x,3.77,-27.58,.033,.44,bronze)
  g.grid(18,5,(u,v)=>{
   const a=u*Math.PI*2,b=v*Math.PI*2,r=.21+.057*Math.cos(b)
   return [x+r*Math.cos(a),3.44+r*Math.sin(a),-27.58+.057*Math.sin(b),v<.5?0xfabc54:bronze]
  })
  g.tri([x-2.46,3.8,-28.34],[x+2.46,3.8,-28.34],[x,4.54,-28.34],0xc86542)
 }
 for(let x=6;x<43;x+=1.75){
  g.pole(x,1.94,-34.68,.09,1.72,0x573d33)
  g.ball(x,2.88,-34.68,.67,.94,.64,x%2<1?0x589742:0x367553,0,0,0,7)
 }
 // Leave the bollards, ladders, stall fronts and both tunnel approaches open.
 for(const x of [6.25,14.2,25.45,33.1,40.94])windowBox(x,1.35,-34.22,1,1.78,x|0)
 for(const x of [8,12.51,18.56,25.35,31.55,35.7,38.1])windowBox(x,1.35,-47.62,-1,1.66,x|0)
 for(const x of [20.02,23.98])windowBox(x,1.27,-27.71,1,1.38,x|0)
 // Open timber piers project north beyond the sea wall. Swim between pilings.
 const timber=new Shape(),red=0xea5235,teal=0x10968c,gold=0xffbf45
 function jetty(x,z,w){
  const length=-48-z
  timber.box(x,.87,z+length/2,w,.44,length,0x86513e)
  timber.box(x,1.06,z+length/2,w+.09,.1,length+.06,0xd9a667)
  for(let side of [-1,1])for(let a=z+.25;a<-48;a+=2.35){
   const k=x+side*(w/2-.26)
   timber.pole(k,-7.43,a,.19,17.65,0x534139)
   timber.pole(k,1.4,a,.218,.14,white)
   timber.pole(k,-.35,a,.201,.81,0x315052)
   if(a+2.35< -48)beam(timber,[k,.72,a],[k,-1.6,a+2.35],.087,0x734735)
  }
  for(let i=0;i<4;i++)timber.box(x,.4-i*.35,z-.09,.65,.055,.094,white)
  for(const d of [-1,1])timber.pole(x+.3*d,.46,z-.1,.04,1.88,gold)
 }
 jetty(10,-53,7);jetty(22,-57,8);jetty(36,-53,7)
 for(let x=5.6;x<43;x+=2.18){
  const lintel=Math.abs(x-16)<2.55||Math.abs(x-29.4)<2.65
  timber.pole(x,lintel?-.04:-6.8,-48.06,.125,lintel?2.48:16,0x513b30)
  timber.geom(new T.TorusGeometry(.31,.087,5,14),x,.46,-48.24,0x233343)
 }
 // Two rusted footings face open water.
 for(const [x,z] of [[19.5,-57],[24.5,-57],[37,-53]]){
  timber.box(x,-7.6,z,1.12,17.48,.8,0x985039)
  timber.box(x,.7,z,1.19,.13,.86,steel)
  for(const d of [-1,1])timber.ball(x+d*.46,.45,z-.404,.048,.048,.03,gold)
 }
 coast.add(timber,'wood')
 timber.mesh().userData.island=true
 function stall(x,z,w,c){
  g.box(x,1.56,z,w,.92,1.14,c)
  g.box(x,2.04,z,w+.18,.13,1.37,white)
  for(let i=0;i<9;i++){
   const a=x+w*(i-4)/9
   g.geom(new T.BoxGeometry(),a,3.39,z,w/9+.005,.1,1.85,i%2?white:c,-.15)
   g.box(a,3.13,z-.89,w/9+.006,.29,.08,i%2?white:c)
   g.ball(a,2.129,z-.42,.126,.102,.111,[gold,teal,red][i%3])
  }
  for(const d of [-1,1])g.pole(x+d*(w/2-.1),2.26,z,.059,2.34,steel)
 }
 stall(10,-51,4.4,red);stall(29.3,-47.02,3.8,teal);stall(41,-47,3.2,gold)
 stall(22,-31.1,4.5,teal)
 for(const x of [6,13.8,17.4,26.6,32,39.9,42.6]){
  g.pole(x,2.64,-47.86,.065,3,steel)
  g.ball(x,4.16,-47.86,.16,.24,.16,0xffe196)
  g.pole(x,4.4,-47.86,.258,.16,steel,.05)
 }
 for(let i=0;i<42;i++){
  const point=k=>[6+k*.87,4.03-.62*Math.abs(Math.sin(k*Math.PI/14)),-47.86]
  beam(g,point(i),point(i+1),.017,steel)
  const [x,y,z]=point(i)
  g.tri([x,y,z],[x+.44,y,z],[x+.22,y-.43,z],[red,gold,teal,white][i%4])
 }
 // Clock tower with four faces, brass hands and a separate copper spire.
 const tower=new Shape(),spire=new Shape()
 tower.box(37,3.19,-52,1.82,4.2,1.82,0xb44836)
 for(const d of [-1,1])for(const e of [-1,1])tower.box(37+d*.86,3.19,-52+e*.86,.15,4.27,.15,white)
 for(const y of [1.3,3.37,5.25])tower.box(37,y,-52,2.1,.19,2.1,steel)
 for(let i=0;i<4;i++){
  const a=i*Math.PI/2,dx=Math.cos(a),dz=Math.sin(a)
  const pt=(u,v,r)=>[37+r*dx-u*dz,4.33+v,-52+r*dz+u*dx]
  tower.geom(new T.TorusGeometry(.62,.074,6,24),...pt(0,0,.94),gold,0,Math.PI/2-a)
  tower.ball(...pt(0,0,.94),.62,.62,.042,white,0,Math.PI/2-a,0,20)
  for(const [u,v] of [[-.33,.17],[.24,.41]])beam(tower,pt(0,0,1),pt(u,v,1),.042,steel)
 }
 spire.pole(37,6.15,-52,1.55,1.76,0x218580,.14,4)
 spire.pole(37,7.35,-52,.046,1.25,steel)
 spire.tri([37,7.91,-52],[37,7.52,-52],[38,7.71,-52],red)
 relics.register('quayClock','Pier Clock',37,-53.4,[tower,spire],'clock')
 const legs=[new Shape(),new Shape()],wheel=new Shape(),fragment=new Shape()
 for(let i=0;i<2;i++){
  const d=i*2-1
  for(const z of [-56.67,-54.55]){
   beam(legs[i],[22+d*2.5,1.1,z],[22,7.6,z],.18,white)
   beam(legs[i],[22+d*2.5,1.1,z],[22,1.1,z],.13,teal)
  }
  for(const [panel,angle,start] of [[wheel,4*Math.PI/3,-Math.PI/6],[fragment,2*Math.PI/3,7*Math.PI/6]]){
   for(const [r,w,c] of [[5.68,.089,white],[5.05,.045,gold]]){
    panel.geom(new T.TorusGeometry(r,w,6,Math.round(angle*36/Math.PI),angle),0,0,d*.36,c,0,0,start)
   }
  }
 }
 beam(wheel,[0,0,-1.26],[0,0,1.26],.48,teal)
 wheel.ball(0,0,-1.27,.38,.38,.07,gold)
 for(let i=0;i<36;i++){
  const a=(i+.5)*Math.PI/18-Math.PI/6,x=5.68*Math.cos(a),y=5.68*Math.sin(a)
  const panel=i<24?wheel:fragment
  // A broken spoke stays with each side of the fracture.
  const cut=i<24?0:.56+.12*Math.sin(i*7)
  if(cut)beam(wheel,[0,0,0],[x*cut,y*cut,0],.039,white)
  beam(panel,[x*cut,y*cut,0],[x,y,0],.039,white)
  beam(panel,[x,y,-.36],[x,y,.36],.064,white)
  if(i%2)continue
  panel.ball(x,y,0,.46,.47,.56,[red,teal,gold,0x386fa8][i/2%4])
  panel.ball(x,y,-.38,.364,.325,.24,steel)
  panel.ball(x+.07,y+.08,-.57,.17,.111,.046,0xb4ebee)
 }
 for(const panel of [wheel,fragment])for(let j=0;j<panel.p.length;j+=3){
  panel.p[j]+=19.5;panel.p[j+2]-=57.4
 }
 const site=relics.register('quayWheel','Harbour Wheel',19.5,-57.4,[...legs,wheel,fragment],'wheel')
 const ride=site.parts[2].mesh,remnant=site.parts[3].mesh
 const broken=()=>site.count===relics.knockGoal||site.other.count===relics.knockGoal
 if(Math.min(site.count,site.other.count)<relics.knockGoal){
  for(const m of [ride,remnant])m.position.set(22,7.6,-55.61)
 }
 // Keep close details at the end of the same mesh. Both renderers can
 // skip their triangles offshore without a new draw call or another material.
 const farCount=g.i.length
 for(const box of planters)plant(...box)
 const district=g.mesh()
 district.userData.island=true
 let detailed=false
 let last=0,fastUntil=0
 return {
  spin(t,eye){
   const distance=Math.hypot(Math.max(0,Math.abs(eye.x-24)-19),Math.max(0,Math.abs(eye.z+38)-11))
   detailed=distance<(detailed?32:29)
   district.geometry.setDrawRange(0,detailed?Infinity:farCount)
   const dt=Math.min(.1,t-last)
   if(!broken())ride.rotation.z+=dt*(t<fastUntil?.88:.092)
   else if(Math.min(site.count,site.other.count)<relics.knockGoal){
    // The emergency brake settles the lower segment against the deck.
    const a=ride.rotation.z
    ride.rotation.z-=Math.atan2(Math.sin(a),Math.cos(a))*(1-Math.exp(-dt*2.4))
   }
   remnant.rotation.z=ride.rotation.z
   last=t
  },
  whirl(t){
   if(broken())return false
   fastUntil=t+6
   return true
  }
 }
}
