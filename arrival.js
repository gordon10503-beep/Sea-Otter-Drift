// A prelude to the playable day. The local clock never runs the simulation.
const beats=[
 [0,'North Pacific','A storm scattered my family. I drifted alone all night.'],
 [4.3,'Lantern Strait','By dawn the current had carried me here. I swam between the red posts.'],
 [9.6,'Nagi Village','Hana had counted otters from this pier for years. Page after page of zeros.'],
 [14.6,'Hana’s field book','“One. The first sea otter back in these islands.”'],
 [18.8,'Ferry Cove  ·  Weeks later','Others followed me through the gate.']
]
export const duration=22.5
export const arrivalKey='otter-first-return-v1'
export function arrivalShot(t){
 const n=beats.findLastIndex(([at])=>t>=at)
 const [at,place,line]=beats[n]
 const u=(t-at)/((beats[n+1]?.[0]??duration)-at)
 // Fade through sea blue on the cuts. The caption and Skip stay legible.
 const fade=Math.max(0,1-Math.min(t-at,(beats[n+1]?.[0]??duration)-t)/.42)
 const shot={n,place,line,fade}
 if(n===0)return {...shot,x:.34*Math.sin(t),z:-114+8*u,yaw:Math.PI+.11*Math.sin(t),
  az:.48+1.38*u,range:2.12+1.27*u,height:.56+.39*u,aim:.13}
 if(n===1)return {...shot,x:.16*Math.sin(t),z:-106+13*u,yaw:Math.PI+.06*Math.sin(t*2),
  az:Math.PI+.19*(1-u),range:4.9+u,height:1.12+1.4*u,aim:1.42-.46*u}
 if(n===2)return {...shot,x:-10.5-4.5*u,z:-85.8+.44*Math.sin(u*Math.PI),yaw:1.53-.33*u,
  az:0,range:7.2-3.8*u,height:1.54-.59*u,aim:1.03-.12*u,targetX:-12.95-2.05*u}
 if(n===3)return {...shot,x:-15-.26*u,z:-85.8-u*.26,yaw:1.2+1.61*u,
  az:.65-.45*u,range:2.52-.46*u,height:.54,aim:.17}
 return {...shot,x:-2.2,z:7,yaw:2.61,az:-.24*(1-u),range:4.9-2.34*u,height:1.6-.82*u,aim:.52-.31*u}
}

export function opening({$,read,write,start,draw,restore}){
 const overlay=$('arrival')
 let elapsed=0,active=false,chapter=-1
 function skip(){
  if(!active)return
  active=false
  restore()
  overlay.hidden=true
  document.body.removeAttribute('data-arrival')
  write(arrivalKey,'seen')
 }
 function play(){
  if(active)return
  active=true;elapsed=0;chapter=-1
  start()
  overlay.hidden=false
  document.body.setAttribute('data-arrival','yes')
  $('skipArrival').focus({preventScroll:true})
  frame(0)
 }
 function frame(dt){
  if(!active)return
  elapsed+=dt
  if(elapsed>=duration){skip();return}
  const shot=arrivalShot(elapsed)
  if(shot.n!==chapter){
   chapter=shot.n
   overlay.dataset.adrift=String(chapter===0)
   $('arrivalPlace').textContent=shot.place
   $('arrivalLine').textContent=shot.line
   $('arrivalTitle').hidden=chapter!==4
  }
  $('arrivalFade').style.opacity=shot.fade
  draw(shot,elapsed)
 }
 $('skipArrival').onclick=skip
 return {play,skip,frame,active:()=>active,firstRun:()=>!read(arrivalKey)}
}
