import {HOME_RADIUS,LIMIT} from './world.js?v=323'
import {isles,outerIsles,seabed} from './coast.js?v=332'
import {trenchTile} from './trench.js?v=330'

// Continue the original ten-metre grid. The deep ring is streamed, while
// authored shores keep their rocks, trees and collision surfaces on revisit.
export function outerShelf({Shape,coast,nature,floor,tint,landscape,prepareBed,seabedTiles}){
 const active=new Map(),groves=new Set()
 let lastX=0,lastZ=0,queue=[]
 const size=10,range=94,retain=114
 function plant(i){
  if(groves.has(i))return
  groves.add(i)
  const blocks=nature.grove(outerIsles[i],isles.length+i)
  if(blocks)blocks.material=landscape
  coast.revision++
 }
 function load({key,x,z,adjacent}){
  const g=new Shape(),deep=trenchTile(x,z),n=deep?14:adjacent.length?18:5
  for(const i of adjacent)plant(i)
  g.grid(n,n,(u,v)=>{
   const a=x+u*size,b=z+v*size,h=floor(a,b)
   if(deep&&h< -20){
    const sand=seabed(a,b,h,tint),t=Math.min(1,(-20-h)*.11)
    const vein=.89+.11*Math.cos(a*2.34+Math.sin(b*1.47)+b*.71)
    const stone=tint(h< -34?0x586386:0x393c68,vein)
    return [a,h,b,sand.map((v,k)=>v+(stone[k]-v)*t)]
   }
   return [a,h,b,seabed(a,b,h,tint)]
  })
  const batch=coast.add(g,'sand')
  // Vertical skirts seal the joins between the shelf and denser beaches.
  // They never become collision walls.
  for(const [a,b,step] of [[0,0,1],[0,n,1],[0,0,n+1],[n,0,n+1]]){
   g.grid(n,1,(u,v,k)=>{
    const i=(b*(n+1)+a+k*step)*3
    return [g.p[i],g.p[i+1]-v*1.4,g.p[i+2],g.c.slice(i,i+3)]
   })
  }
  const mesh=g.mesh()
  mesh.userData.bottom=true
  prepareBed(mesh)
  active.set(key,{x,z,batch,mesh})
 }
 function free(key,{x,z,batch,mesh}){
  coast.removeTile(batch,x,z,size)
  mesh.removeFromParent()
  mesh.geometry.dispose()
  const i=seabedTiles.indexOf(mesh)
  if(i>=0){seabedTiles[i]=seabedTiles.at(-1);seabedTiles.pop()}
  active.delete(key)
 }
 function plan(px,pz){
  lastX=px;lastZ=pz;queue=[]
  for(const [key,tile] of active){
   if(Math.hypot(px-tile.x-5,pz-tile.z-5)>retain)free(key,tile)
  }
  // Begin construction half a minute before a normal swim reaches a new island.
  if(Math.hypot(px,pz)<HOME_RADIUS-46)return
  for(let x=Math.floor((px-range-5)/size)*size;x<px+range;x+=size){
   for(let z=Math.floor((pz-range-5)/size)*size;z<pz+range;z+=size){
    const u=x+5,v=z+5,r=Math.hypot(u,v),d=Math.hypot(u-px,v-pz),key=x*1024+z
    if(r<=HOME_RADIUS+11||r>LIMIT+11||d>range||active.has(key))continue
    const adjacent=[]
    for(const [i,[a,b,radius]] of outerIsles.entries()){
     if(Math.hypot(u-a,v-b)<radius+10)adjacent.push(i)
    }
    queue.push({key,x,z,d,adjacent})
   }
  }
  queue.sort((a,b)=>b.d-a.d)
 }
 function stream(p){
  if((p.x-lastX)**2+(p.z-lastZ)**2>16)plan(p.x,p.z)
  // A scene preset can start at any shore. Normal travel fills in the
  // approach over several seconds, ahead of the free camera's reach.
  let budget=3
  while(queue.length&&(budget>0||queue.at(-1).d<24)){
   const tile=queue.pop()
   budget-=tile.adjacent.length||trenchTile(tile.x,tile.z)?3:1
   load(tile)
  }
 }
 return {stream,get count(){return active.size}}
}
