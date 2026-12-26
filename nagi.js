// A fishing hamlet on the south shore of the western Lantern Strait island.
export const villageNotes=[
 {id:'hana',kind:'History',x:-15,z:-87,title:'Hana’s empty racks',
  goal:'Meet Hana on the wooden landing west of Lantern Gate.',
  text:'“My father taught me to count the little noses between the kelp blades. One winter I wrote zero on every page. Then the urchins grazed this cove bare. I still put out the drying poles each spring.”'},
 {id:'nagi',kind:'Nature',x:-6,z:-91,title:'The first ribbon',
  goal:'Dive east of Hana’s landing. Gather the glowing urchin and crack it at the surface.',
  text:'A single patch of kelp catches the light. Hana ties the first green ribbon to the old rack. There are still empty poles along the shore.'}
]

export function nagiShore({Shape,coast,beam,port}){
 const caps=new Shape(),dock=new Shape(),town=new Shape(),harvest=new Shape()
 const wood=0x814530,cedar=0xb7693d,ink=0x213944,paper=0xffe2a2,red=0xc94125
 dock.box(-15,.66,-92,14,.65,4,0x655248)
 dock.box(-15,.73,-88.8,3.4,.45,2.6,wood)
 // Ren works on the seaward side of the net, clear of the curtain.
 const benchX=-20.8
 dock.box(benchX,.78,-89.35,2.12,.32,1.56,wood)
 for(const dx of [-.87,.87]){
  dock.pole(benchX+dx,-2.6,-88.76,.12,7.2,wood)
  town.pole(benchX+dx,1.03,-88.76,.13,.07,paper)
 }
 for(let j=0;j<6;j++)town.box(benchX,.955,-89.95+j*.245,2.14,.045,.226,j%2?cedar:wood)
 for(const x of [-21,-18,-16.5,-13.5,-12,-9]){
  const z=Math.abs(x+15)===1.5?-87.81:-90.28
  dock.pole(x,-6,z,.165,14.4,wood)
  town.pole(x,1.21,z,.178,.09,paper)
  beam(town,[x,-.88,z],[x+(x< -15?1:-1),.53,z],.075,wood)
 }
 coast.add(dock,'wood')
 dock.mesh().userData.island=true
 for(let k=0;k<3;k++){
  const x=-19.6+k*4.6,h=k===1?4.29:3.43
  town.box(x,(h+1)/2,-92.33,4.31,h-1,3.1,wood)
  for(const d of [-1,1]){
   for(let j=0;j<7;j++)town.box(x+d*2.16,1.18+j*.312,-92.33,.044,.029,3.07,cedar)
   town.box(x+d*2.19,2.19,-92.33,.084,1.15,1.72,ink)
   for(let j=-2;j<=2;j++)town.box(x+d*2.24,2.19,-92.33+j*.303,.036,.91,.253,paper)
   town.box(x+d*2.28,2.8,-92.33,.44,.126,2.08,ink)
  }
  // Slatted screens, split shop curtains and two tiers of tiled eaves.
  for(let j=-2;j<=2;j++){
   const a=x+j*.77
   town.box(a,1.99,-90.74,.68,1.62,.085,j===0?ink:paper)
   for(const d of [-1,1])town.box(a+d*.136,1.99,-90.68,.032,1.63,.04,wood)
   if(k===1)town.box(a,3.75,-90.74,.66,.56,.09,paper)
   town.box(a,2.47,-90.29,.735,.65,.046,[0x225165,red,0x387368][k])
   town.ball(a,2.47,-90.25,.115,.115,.023,paper,0,0,0,7)
  }
  for(const y of [1.29,1.94,2.71,3.23])town.box(x,y,-90.66,4.36,.065,.08,wood)
  town.box(x,2.9,-90.51,4.46,.145,1.01,ink)
  for(const d of [-1,1]){
   town.box(x+d*2.04,1.97,-90.34,.129,2,.14,cedar)
   town.ball(x+d*1.91,2.51,-90.06,.168,.286,.168,red)
   for(const sign of [-1,1])town.pole(x+d*1.91,2.51+sign*.25,-90.06,.12,.069,ink)
   town.tri([x+2.15*d,h,-94],[x+2.15*d,h,-90.69],[x+2.15*d,h+.94,-92.33],wood)
   caps.grid(13,5,(u,v)=>[
    x+4.6*(u-.5),h+1.03*(1-v)**2+.19*Math.abs(2*u-1)**6,-92.33+d*v*2.22,
    v>.8?0xc3d9eb:0xf5fcff])
   town.grid(26,5,(u,v,i)=>{
    const edge=Math.abs(2*u-1)
    return [x+4.6*(u-.5),h+1.03*(1-v)**2+.19*edge**6,-92.33+d*v*2.22,i%2?0x466372:ink]
   })
   town.box(x,h,-92.33+d*2.21,4.6,.105,.12,ink)
  }
  town.box(x,h+1.05,-92.33,4.75,.16,.19,ink)
 }
 for(const x of [-19,-11]){
  for(const d of [-1,1])town.pole(x+d*1.25,1.78,-90.12,.059,1.62,cedar)
  town.box(x,2.52,-90.12,2.84,.075,.075,paper)
  // Only the rack beside the recovering bed fills.
  if(x===-11)for(let j=0;j<7;j++)harvest.grid(2,10,(u,v)=>[
   x-1+j*.322+u*.17+.055*Math.sin(9*v+j),2.58-v*(.78+.42*Math.sin(j)**2),
   -89.99+.07*Math.cos(v*8+j),u===.5?0xaeb73a:0x617533])
 }
 // A patched net and floats on the older fisherman's side.
 for(let j=0;j<=10;j++){
  const x=-20.13+j*.224
  town.box(x,1.95,-90.08,.019,1,.018,0xc8bea2)
  if(j%2===0)town.ball(x,2.55,-90.05,.075,.098,.075,j%4?paper:red,0,0,0,7)
 }
 for(let j=0;j<6;j++)town.box(-19,1.49+j*.17,-90.07,2.28,.018,.018,0xc8bea2)
 town.mesh().userData.island=true
 const fronds=harvest.mesh()
 let cover
 fronds.userData.snow=amount=>{
  if(!amount&&!cover)return
  cover??=caps.mesh()
  cover.visible=amount>.04
  cover.position.y=.14*amount
 }
 fronds.visible=false
 port.elder()
 return fronds
}
