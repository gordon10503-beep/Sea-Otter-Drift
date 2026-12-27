import {joSite,estuary} from './estuary.js?v=107'
import {riverOtters,riverCourse} from './riverOtters.js?v=107'
import {researchIsland,stationPages} from './researchIsland.js?v=107'

const cedar=[
 {id:'riverFriends',kind:'Nature',title:'Which otter?',...joSite,
  goal:'Find Jo on the timber landing in Cedar Inlet, east of Windward Point.',
  text:'Jo · “See Reed’s long, pointed tail? He’s a North American river otter. He swims belly down and visits the sea, too. Your tail is shorter and flatter. When you roll over to eat, I know I’m watching a sea otter.”'},
 {id:'leafRun',kind:'Nature',title:'Three leaves',x:143,z:0,
  goal:'Call near the river otters west of Jo. Swim out with Reed and Pip, then follow the golden leaves home.',
  text:'Pip brought a leaf to the landing. Reed brought two. You brought a stone. For once, nobody quite knew what to do with it.'},
 {id:'cedarSign',kind:'History',title:'Behind the rain',x:183.5,z:0,
  goal:'Swim upstream through the covered bridge. What is the waterfall hiding?',
  text:'Someone carved two otters into an old cedar board. One holds a stone above its tummy. The other slips past with a long tail behind it. Both noses are polished smooth.'}
]
export const offshoreNotes=[
 ...cedar.map(e=>({...e,place:'Cedar Inlet'})),
 ...stationPages.map(e=>({...e,place:'Breakwater Station'}))
]
const facts=[
 'Jo · “A long, pointed tail? That’s a river otter. Yours is short and flat.”',
 'Jo · “River otters swim in salt water too. Watch how Reed stays belly down.”',
 'Jo · “Sea otters often float on their backs to eat. You even have a table on your tummy.”',
 'Jo · “Silver bib? Reed. Cinnamon coat? Pip. Try calling them by the leaves.”'
]
const near=(p,{x,z},r)=>p.y>-.55&&(p.x-x)**2+(p.z-z)**2<r*r

// Loading is local to the two shores. Independent local roots let the renderer
// skip an entire harbour while its interactions and saved repairs stay intact.
export function outerWaters({makeKit,book,sound,notice}){
 let inlet,station,river,joLine=0
 const end=riverCourse.length
 function tick(dt,time,p,pose,yaw){
  const east=(p.x-161)**2+p.z*p.z<103**2
  const west=(p.x+122)**2+(p.z+96)**2<108**2
  if(east&&!inlet){
   const kit=makeKit()
   inlet={root:kit.scene,site:estuary(kit)}
  }
  if(inlet){
   inlet.root.visible=east
   if(east)inlet.site.tick(dt,time,p)
   if(!river&&p.x>99&&Math.abs(p.z)<44){
    river=riverOtters({...makeKit(),notice,onFinish(){
     book.unlock('leafRun')
     sound.collect()
     notice('Reed and Pip stay for a photo.',3)
    }})
   }
  }
  if(river&&(east||river.stage>=0||river.friends[0].root.visible))river.tick(dt,time,p,pose,yaw)
  if(west&&!station){
   const kit=makeKit()
   station={root:kit.scene,site:researchIsland({...kit,book,notice,sound})}
  }
  if(station){
   station.root.visible=west
   if(west)station.site.tick(dt,time,p)
  }
 }
 function inReach(entry,p){
  if(entry.id==='riverFriends')return near(p,joSite,3.6)
  if(entry.id==='leafRun')return near(p,cedar[1],4.8)
  if(entry.id==='cedarSign')return near(p,cedar[2],1.09)
  return !!station?.site.inReach(entry,p)
 }
 function prompt(p){
  if(near(p,joSite,3.6))return 'Talk to Jo'
  if(!book.has('cedarSign')&&near(p,cedar[2],1.09))return 'Read carving'
  return station?.site.prompt(p)
 }
 function perform(p){
  if(near(p,joSite,3.6)){
   book.unlock('riverFriends')
   notice(facts[joLine++%facts.length],6)
   return true
  }
  if(near(p,cedar[2],1.09)&&book.unlock('cedarSign')){
   sound.collect()
   return true
  }
  return !!station?.site.perform(p)
 }
 function hint(p){
  if(!river||p.y< -1.6)return ''
  const goal=riverCourse[river.stage]
  if(goal){
   const d=Math.round(Math.hypot(p.x-goal.x,p.z-goal.z))
   return 'Leaves '+(river.stage+1)+' / '+end+' · '+d+' m '+(p.x<goal.x?'east':'west')
  }
  if(river.stage<0&&river.canCall(p))return 'Call to play with Reed & Pip'
  return ''
 }
 function reset(){
  river?.release()
  joLine=0
 }
 return {tick,prompt,perform,inReach,hint,reset,
  call:p=>!!river?.call(p),release:()=>river?.release(),
  get playing(){return !!river&&river.stage>=0},
  get friends(){return river?.friends},get stage(){return river?.stage??-1}}
}
