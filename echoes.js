// Pacific City's old storm drain and the service boat lost off its mouth.
export const drainPin=['Old Drain',111,-91]
const {sin,cos,PI,hypot,min,max}=Math
const iron=0x304958,rust=0xa44e30,stone=0x78847d,cream=0xddc9a0,brass=0xe39739
const glow=[2.2,1.26,.38],blue=[.3,1.52,1.7],both=[-1,1]
const ease=x=>{x=max(0,min(1,x));return x*x*(3-2*x)}

function tunnel({Shape,beam,coast,floor}){
 const wall=new Shape(),trim=new Shape()
 // A gap between the two barrel vaults gives a direct ascent to open water.
 const arch=(i,z,r=3)=>[111+r*cos(i*PI/14),-14.3+r*sin(i*PI/14),z]
 for(const z of [-97,-87]){
  for(const d of both){
   wall.box(111+d*3.14,-17,z,.32,5.5,6,stone)
   for(const y of [-15.5,-14.65]){
    const x=111+d*2.82
    beam(trim,[x,y,z-3],[x,y,z+3],.117,y===-15.5?rust:iron)
    for(const k of [-2.8,0,2.8])beam(trim,[x,y,z+k-.06],[x,y,z+k+.06],.17,brass)
   }
   for(const k of [-2.85,2.85]){
    trim.box(111+d*2.88,-14.05,z+k,.28,.65,.31,iron)
    trim.ball(111+d*2.74,-14,z+k,.15,.22,.19,blue)
   }
  }
  for(const r of [3,3.32])wall.grid(14,4,(u,v,i,j)=>[...arch(i,z+6*v-3,r),j%2?0x758788:stone])
  for(const end of [z-3,z+3]){
   wall.grid(14,1,(u,v,i)=>[...arch(i,end,3+.32*v),rust])
   for(let i=0;i<14;i++)beam(trim,arch(i,end,3.04),arch(i+1,end,3.04),.117,iron)
   for(let i=1;i<14;i++)trim.ball(...arch(i,end,3.17),.068,.068,.085,brass)
  }
  for(let i=0;i<4;i++){
   const q=z-2.25+i*1.5
   trim.box(111,-11.37,q,.65,.18,.44,iron)
   trim.box(111,-11.48,q,.5,.08,.32,glow)
  }
 }
 // Broken service ladder beside the open shaft.
 for(const x of [108.1,108.73])beam(trim,[x,-18.7,-92],[x,-10.45,-92],.052,rust)
 for(let k=0;k<21;k++)if(k!==14)trim.box(108.41,-18.45+k*.39,-92,.64,.055,.076,cream)
 wall.box(113.53,-15.79,-96.7,.82,3.04,3.44,iron)
 trim.box(113.1,-15.92,-96.2,.08,1.94,1.76,0x122332)
 for(const z of [-97.13,-95.29])trim.box(112.86,-15.83,z,.48,2.25,.14,brass)
 trim.box(113.01,-14.55,-96.3,.2,.18,1,glow)
 coast.add(wall,'wreck')
 wall.mesh()
 const valve=new Shape(),gate=new Shape()
 for(let i=0;i<18;i++){
  const pt=k=>[0,.54*cos(k*PI/9),.54*sin(k*PI/9)]
  beam(valve,pt(i),pt(i+1),.076,0xef5822)
  if(i%3===0)beam(valve,[0,0,0],pt(i),.04,brass)
 }
 beam(valve,[.4,0,0],[-.12,0,0],.12,brass)
 valve.ball(-.08,.54,0,.1,.1,.1,cream)
 const wheel=valve.mesh()
 wheel.position.set(112.79,-15.54,-97.84)
 for(let j=-4;j<=4;j++)gate.box(0,0,j*.19,.1,1.8,.061,stone)
 for(const y of [-.85,.85])gate.box(0,y,0,.13,.1,1.8,rust)
 const grille=gate.mesh()
 trim.box(112.87,-16.86,-96.2,.74,.16,1.93,iron)
 const crab=new Shape()
 crab.ball(0,.1,0,.22,.115,.16,0xe45730)
 for(const d of both){
  crab.ball(d*.088,.19,.117,.036,.04,.036,iron)
  for(let j=0;j<4;j++){
   const z=.08*j-.13
   beam(crab,[d*.12,.08,z],[d*.3,.13,z*1.55],.022,brass)
   beam(crab,[d*.3,.13,z*1.55],[d*.355,0,z*2],.019,rust)
  }
  crab.ball(.225*d,.16,.21,.075,.067,.115,0xf77a35)
 }
 const lead=crab.mesh(),crabs=[lead,lead.clone(),lead.clone()]
 lead.parent.add(crabs[1],crabs[2])
 for(const m of crabs)m.scale.setScalar(1.05)
 return {trim,pose(age,t){
  const open=ease((age-.4)/1.3)
  wheel.rotation.x=ease(age/1.65)*PI*3
  grille.position.set(112.63,-15.92+open*1.94,-96.2)
  crabs.forEach((m,i)=>{
   const f=ease((age-.83-i*.42)/3.1)
   const x=112.97-f*(1.2+i*1.24),z=-96.78+i*.58+f*f*(2+i*.6)
   m.position.set(x,-16.77+(floor(x,z)+16.86)*ease(f*1.9),z)
   m.rotation.z=.062*sin(7*t+i)
   m.rotation.y=-PI/2+.35*sin(f*4+i)
  })
 }}
}

function launch({Shape,coast,beam,floor,hoop},trim){
 const hull=new Shape(),bell=new Shape()
 // Salvors removed the stern and some of the cabin roof. Both remain open.
 hull.box(118,-14.32,-80,4.8,.26,8.4,0x765340)
 for(const d of both){
  for(let j=0;j<6;j++){
   if(d===1&&j===5)continue
   hull.box(118+2.32*d,-14.96+j*.42,-80,.23,.4,8.4,j===4?cream:j===5?rust:0x286075)
  }
  for(const k of [-3.9,-2,0,2,3.85]){
   const x=118+d*2.1,z=-80+k
   trim.box(x,-13.38,z,.17,1.86,.19,rust)
   for(let j=0;j<4;j++)trim.ball(x-d*.09,-13.61+j*.18,z,.078,.111,.16,iron,.45,0,0,6)
  }
  for(const z of [-82,-79]){
   hull.box(118+1.88*d,-12.05,z,.2,4.36,.2,cream)
   trim.box(118+1.88*d,-11.96,z,.25,.33,.26,brass)
  }
  trim.box(118+1.88*d,-11.02,-80.5,.14,.18,3.1,cream)
  trim.box(118+1.88*d,-10.55,-80.5,.08,.1,3.1,iron)
  beam(trim,[118+d*2.28,-13.1,-76],[118+d*.23,-13.1,-74],.12,cream)
  // Taper both sides down into a buried keel, with ribs showing at the torn stern.
  hull.grid(10,6,(u,v,i,j)=>[118+d*(2.33-1.83*v*v),-14.25-v*4.2,-84.15+u*8.4,
   j<2?0x235867:j===2?cream:0x8b4737])
  hull.grid(7,8,(u,v,i,j)=>[118+d*2.32*(1-u*u),-13.08-v*4.8,-75.87+2.09*u,
   j===0?rust:j===1?cream:j<5?0x235867:0x8b4737])
  for(let k=0;k<4;k++){
   const x=118+d*(.31+.52*k)
   beam(trim,[x,-14.4,-84.21],[x-.21*d,floor(x,-84.1)-.3,-84.43],.11,rust)
  }
 }
 hull.grid(8,6,(u,v,i,j)=>[118+(2*u-1)*(2.33-1.83*v*v),-14.25-v*4.2,-84.15,j===2?cream:j<2?0x265663:rust])
 hull.box(118,-12.99,-75.87,4.51,2.45,.23,0x356979)
 hull.box(118,-9.93,-80.5,4.29,.22,3.51,cream)
 for(let j=0;j<3;j++){
  trim.box(117+j,-13.67,-76.12,.94,.91,.42,0x253b4d)
  hoop(trim,117+j,-13.56,-76.36,.23,brass)
 }
 trim.pole(118,-8.68,-80.5,.082,2.4,iron)
 trim.box(118,-7.77,-80.5,2.36,.12,.12,cream)
 trim.ball(118,-7.37,-80.5,.16,.19,.16,glow)
 trim.box(118,-10.25,-81.92,.24,.65,.21,iron)
 bell.pole(0,-.33,0,.43,.61,brass,.18)
 bell.pole(0,-.68,0,.52,.16,cream,.4)
 bell.ball(0,-.82,0,.114,.14,.114,iron)
 const m=bell.mesh()
 m.position.set(118,-10.52,-81.92)
 coast.add(hull,'wreck')
 hull.mesh()
 return age=>{m.rotation.z=.82*sin(age*8)*Math.exp(-age*1.62)}
}

function habitat({beam,floor},g){
 // Tube sponges and branching soft corals grow along the outer seams.
 for(let j=0;j<32;j++){
  const x=j<16?107.39+.38*sin(j*2):120.98+.43*cos(j)
  const z=j<16?-100+j*1.04:-85+(j-16)*.67,y=floor(x,z)
  for(let k=0;k<4;k++){
   const h=.24+.29*(1+sin(3*j+4*k))
   g.pole(x+.31*sin(k+j),y+h*.5-.21,z+.28*cos(k+j),.083,h+.48,k%2?0xb86549:0xdd9762,.14,7,true)
  }
  if(j%3)continue
  for(let k=-3;k<=3;k++){
   const tip=[x+.22*k,y+1.34-.065*k*k,z+.1*k]
   beam(g,[x,y-.1,z],tip,.043,0xcf585b)
   for(const d of both)beam(g,tip,[tip[0]+d*.1,tip[1]+.3,tip[2]],.026,0xf09573)
  }
 }
}
export function echoes({makeKit,sound,notice}){
 let root,pump,ring,turned=-Infinity,rung=-Infinity
 function tick(p,t){
  const d=hypot(p.x-114,p.z+90)
  if(!root&&d<87){
   const kit=makeKit()
   root=kit.scene
   pump=tunnel(kit)
   ring=launch(kit,pump.trim)
   habitat(kit,pump.trim)
   pump.trim.mesh()
   root.traverse(m=>{if(m.isMesh){m.layers.set(1);m.userData.submerged=true}})
   kit.coast.revision++
  }
  if(!root||!(root.visible=d<79))return
  pump.pose(Number.isFinite(turned)?t-turned:0,t)
  ring(Number.isFinite(rung)?t-rung:0)
 }
 const valve=p=>p.x<113.15&&hypot(p.x-112.79,p.y+15.54,p.z+97.84)<2.53
 function prompt(p,t){
  if(!root)return
  if(valve(p)&&turned===-Infinity)return 'Turn red valve'
  if(p.y< -10.2&&hypot(p.x-118,p.y+11.28,p.z+81.92)<2.7&&t-rung>3)return 'Ring ship bell'
 }
 function perform(p,t){
  if(!prompt(p,t))return false
  if(valve(p)){
   turned=t;sound.salvage(1);sound.bubble(.7)
   notice('The grate lifts. Three little crabs slip out.',4)
  }else{
   rung=t;sound.tap('bell',2)
   notice('The crew rang this bell before opening the city drains.',4)
  }
  return true
 }
 function hint(p){
  if(hypot(p.x-111,p.z+98)<6&&p.y> -10)return 'Old Drain · Dive to 15 m'
  if(turned===-Infinity&&p.y< -11&&Math.abs(p.x-111)<2.8&&p.z> -95&&p.z< -85)return 'Follow the blue lamps to the red valve'
 }
 return {tick,prompt,perform,hint,near:p=>p.y< -6&&hypot(p.x-114,p.z+90)<14}
}
