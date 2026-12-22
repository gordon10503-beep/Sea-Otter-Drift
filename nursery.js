// A pair of local observations. Nearby urchins, natural respawns and the
// original forest stay intact. Times are deliberately compressed for play.
export const beds=[
 {id:'fronds',kind:'Nature',x:14,z:-2,goal:'Gather an urchin in the north bed and eat it at the surface.',title:'A little more light',
  text:'With fewer mouths grazing here, young kelp can grow alongside the remaining urchins. What takes weeks in nature takes seconds in this bay.'},
 {id:'shelter',kind:'Nature',x:17,z:6,goal:'Try a meal from the south bed in Kelp Forest.',title:'The southern bed',
  text:'New fronds break up the current. They can shelter little fish. The water still needs to be cool and clear enough for kelp.'}
]
export const observations=[
 {id:'gift',kind:'Finds',goal:'Swim over an orange scallop to collect a gift.',title:'Scallop shell',text:'One for the collection. A shell gift may also persuade a pursuit diver to let you go.'},
 ...beds,
 {id:'return',kind:'Nature',revisit:true,goal:'Dive back to the new fronds after they grow.',title:'Room for both',
  text:'The rock still has spines and now it has shade too. The next cove may respond differently to the same meal.'}
]
export function nursery({Shape,floor,book,picks}){
 // Clone one small mesh. Keep it outside the seeded world and collision grid.
 let template
 function grow(b){
  if(!template){
   const s=new Shape()
   for(let i=0;i<15;i++){
    const a=i*2.4,length=1.24+(i%5)*.28
    s.grid(2,10,(u,t)=>{
     const w=(u-.5)*.29*Math.sin(Math.PI*t)**.55
     const r=.28+t*.58+.11*Math.sin(t*7+i)
     const shade=u===.5?0xabce59:i%2?0x45995a:0x7cac36
     return [r*Math.cos(a)-w*Math.sin(a),t*length-.18,r*Math.sin(a)+w*Math.cos(a),shade]
    })
   }
   template=s.mesh()
   template.layers.set(1)
   template.userData.submerged=true
  }
  const plant=template.clone()
  template.parent.add(plant)
  template.visible=false
  plant.position.set(b.x+.57,floor(b.x+.57,b.z),b.z)
  return plant
 }
 const patches=beds.map(b=>{
  const item=picks.find(q=>q.type&&q.model.position.x===b.x&&Math.abs(q.model.position.z-b.z)<.2)
  if(item)item.bed=b.id
  return {...b,item,start:book.has(b.id)?-12:null}
 })
 function eat(id,time){
  const patch=patches.find(o=>o.id===id)
  if(!patch||!book.unlock(id))return false
  patch.start=time
  return true
 }
 function draw(p,t){
  for(const patch of patches){
   const {start}=patch
   if(start===null)continue
   const plant=patch.plant??=grow(patch)
   const d=p.distanceToSquared(plant.position)
   plant.visible=d<40**2
   if(!plant.visible)continue
   const f=Math.max(0,Math.min(1,(t-start)/12))
   const k=Math.min(1,(40-Math.sqrt(d))/6)
   plant.scale.set(k,(.14+.86*f*f*(3-2*f))*k,k)
   plant.rotation.z=.095*Math.sin(t*1.4)
   if(f===1&&p.y< -1&&d<16&&book.unlock('return'))return true
  }
 }
 function reset(){
  for(const patch of patches){
   patch.start=null
   if(patch.plant)patch.plant.visible=false
  }
 }
 return {eat,draw,patches,reset}
}
