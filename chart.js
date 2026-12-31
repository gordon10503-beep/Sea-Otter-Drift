import {translate} from './language.js?v=450'
import {shoreSites} from './coastlines.js?v=450'
import {drainPin} from './echoes.js?v=440'
import {soundPin} from './giants.js?v=430'
import {cityPin} from './pacificCity.js?v=421'
import {channel} from './tides.js?v=410'
import {currentGates} from './starCurrent.js?v=421'
import {gardens,courses} from './depths.js?v=451'
import {LIMIT,passages,outposts as shores} from './world.js?v=323'
// Both maps use north-up world coordinates. The symbols keep a constant screen
// size at every scale, including when a tracked object is beyond the radar rim.
import {allIsles as isles,shore} from './coast.js?v=400'
import {bells} from './islands.js?v=400'
const {sin,cos,PI,abs,min,max,hypot,round}=Math
const clamp=(v,a,b)=>min(b,max(a,v)),fmt=x=>Math.round(x*10)/10
const ink='#082d42',paper='#fff9e7'
const paw='<ellipse cx="-5" cy="-1.8" rx="1.8" ry="2.35"/><ellipse cx="-1.9" cy="-4.25" rx="1.8" ry="2.4"/><ellipse cx="1.9" cy="-4.25" rx="1.8" ry="2.4"/><ellipse cx="5" cy="-1.8" rx="1.8" ry="2.35"/><path d="M0 0C4 0 7 6 3.7 6.4Q0 5.4-3.7 6.4C-7 6-4 0 0 0"/>'
const art={
 you:['You','#1999fa',paper,'<path d="M0-8 7 6 0 3-7 6Z"/>'],
 captain:['Captain','#151922','#ff5946','<path d="M-7-1H7L4 4H-4Z M-4-2V-5H4V-2Z" fill="#ff493a"/><path d="M-4 5L0 7 4 5M-4 -7L0 -5 4 -7" fill="none" stroke="#ffdc75" stroke-width="1.45"/>'],
 backup:['Backup','#aa254b',paper,'<path d="M-7-1H7L4 4H-4Z M-4-2V-5H-1V-7H2V-5H4V-2Z"/><path d="M-6 6Q-3 4 0 6Q3 4 6 6" fill="none" stroke="white" stroke-width="1.3"/><circle cx="6" cy="-5" r="2" fill="#ffda43"/>'],
 patrol:['Patrol','#e74044',paper,'<path d="M-7-1H7L4 4H-4Z M-4-2V-5H-1V-7H2V-5H4V-2Z"/><path d="M-6 6Q-3 4 0 6Q3 4 6 6" fill="none" stroke="white" stroke-width="1.3"/>'],
 diver:['Diver','#ffb74a',ink,'<path d="M-7 -4H5V1Q3 5 0 2L-1 1-2 2Q-6 5-7 1ZM7-6V3Q6 7 0 7V5Q5 5 5 3V-6Z"/><path d="M-5-2H-2V0H-5ZM0-2H3V0H0Z" fill="#ffb74a"/>'],
 tram:['Submarine','#49d9d3',ink,'<rect x="-7" y="-2" width="14" height="7" rx="3.5"/><path d="M-2-1V-4H0V-7H4V-5H2V-1Z"/><path d="M-4 1.5H4" stroke="#ffdf70" stroke-width="2" stroke-linecap="round" stroke-dasharray=".2 3.7"/>'],
 board:['Powerboard','#ff7b38',ink,'<g transform="rotate(37)"><path d="M0-8Q5-5 3 6L0 7-3 6Q-5-5 0-8Z" fill="#fff6d9"/><path d="M0-6V5M-3 0H3M-3 3H3" fill="none" stroke="#0d465e" stroke-width="1.5"/></g>'],
 follow:['Following','#ffe269',ink,paw],
 local:['Roaming','#76eabe',ink,paw],
 bell:['Bell buoy','#ffd050',ink,'<path d="M-6 3Q-4 1-4-2A4 4 0 0 1 -1-6V-7H1V-6A4 4 0 0 1 4-2Q4 1 6 3V4H-6ZM-2 5H2A2 2 0 0 1-2 5"/>'],
 shell:['Shell','#ffad81',ink,'<path d="M-2 6Q-7 1-7-2Q-7-5-4-5Q-2-8 0-6Q2-8 4-5Q7-5 7-2L2 6Z"/><path d="M0 4V-4M-1 4-4-3M1 4 4-3" stroke="#ffad81" stroke-width="1.2" fill="none"/>'],
 urchin:['Urchin','#d7a8ff','#412258','<path d="M0-8 2-4 6-6 5-2 8 0 5 2 6 6 2 5 0 8-2 5-6 6-5 2-8 0-5-2-6-6-2-4Z"/><circle r="1.7" fill="#f6dfff"/>'],
 stone:['Stone','#5de0ed',ink,'<path d="M-7 2-4-4 2-6 7-1 5 5-4 6Z"/><path d="M-4 0-2-3 2-4" fill="none" stroke="white" stroke-width="1.4"/>'],
 goal:['Waypoint','#fffcec','#0675bb','<path d="M-5 7V-7H-3Q1-4 6-6V1Q2 4-3 1V7Z"/>']
}
function badge(k){
 const [,bg,fg,d]=art[k]
 return '<circle r="11.1" fill="'+ink+'"/><circle r="9.45" stroke="'+paper+'" stroke-width="1.06" fill="'+bg+'"/><g fill="'+fg+'">'+d+'</g>'
}
const symbol=(k,x,y,r=11,angle=0)=>'<g transform="translate('+fmt(x)+' '+fmt(y)+') rotate('+fmt(angle)+') scale('+r/11+')" stroke="none">'+badge(k)+'</g>'
const dot=(x,y,r,c)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+c+'"/>'
const stroke=(d,c,w)=>'<path d="'+d+'" fill="none" stroke="'+c+'" stroke-width="'+w+'"/>'
const line=(x,z,u,v,c,w)=>stroke('M'+fmt(x)+' '+fmt(z)+'L'+fmt(u)+' '+fmt(v),c,w)
const outposts=[...shores,['Starfall Deep',-119,106],['Resting Cove',0,151],[channel.name,channel.x,channel.z],cityPin,soundPin,drainPin,...shoreSites.map(s=>[s.name,s.x,s.z])]
const places=[
 ['North Quay',22,-59],
 ['Beacon Isle',-4,-21],['Ferry Pier',-6,-5],
 ['Fish Market',11,-11],['Rescue Station',31,-11],
 ['Kelp Forest',16,1],['Pebble Beach',-14,18],
 ['Gull Village',-46,-22],['Sun Arch',54,-23],
 ['Coral Lagoon',36,49],['Wreck Reef',-36,52],
 ['Bell Point',4,-60],['Blue Channel',8,34],
 ['Canal Bridge',20.38,-12.55],['Ticket Office',-8,-4],
 ['Ferry Cove',-2,7],['Pilot Tug',-16,3],['Bait Shed',11,13],
 ['Signal Tower',-39,-18],['Ice Works',43,-8],['Bath House',17,41],
 ['North Bridge',25.62,-19.64],['West Fish Shop',6.78,-11.98],['Market Hall',12,-11.98],
 ['Harbour Wheel',19.5,-58.2],['Pier Clock',37,-54.2],
 ...gardens.map(([name,x,z])=>[name,x,z]),
 ['Nagi Village',-15,-87],['Hana’s reef',-6,-91],
 ...passages.map(([name,x,z])=>[name,x,z]),
 ...outposts.map(([name,x,z])=>[name,x,z])
].map(([name,x,z],i)=>({name,x,z,id:'place'+i,kind:'place',local:i>=13&&i<29}))
function coastline(){
 let content='<path d="M-5 -96h10M-6 -95v-2M6 -95v-2" stroke="#ff8e64" stroke-width="1.4"/><path d="M-99 0h10" stroke="#e4dcbc" stroke-dasharray="1 .6" stroke-width="2.5"/>'
 content+='<g fill="#16294d" fill-opacity=".49" stroke="#66a9be" stroke-width=".45"><path d="M-144 115Q-141 96-121 92T-94 104L-93 121Q-103 135-116 140L-136 133Z"/><path d="M-135 117Q-128 95-113 101T-102 121L-116 132-130 128Z"/><path d="M-125 124l5-2 2-6 2 6 5 2-5 1-2 6-2-6Z" fill="#c3ecff"/></g>'
 content+=dot(-119,106,1.7,'#ffbb47')+dot(-109,114,1,'#6cf5fd')+dot(-126,114,1,'#c4a7fe')
 for(const x of [89,111])for(const z of [-132,-110]){
  content+='<rect x="'+(x-7)+'" y="'+(z-7)+'" width="14" height="14" fill="#c3aea5"/><rect x="'+(x-5)+'" y="'+(z-4)+'" width="10" height="8" fill="#965037"/>'
 }
 for(const z of [-110,-135])content+=line(94,z,106,z,'#c55637',1.8)
 content+=line(94,-128,102,-128,'#ffcd60',1.6)
 for(const z of [-43,-33,-23]){
  content+='<g transform="translate(-143 '+z+') rotate('+z+')"><path d="M-5 2Q-8-3-2-5L3-4Q7-1 4 3L0 5Z" fill="#3e9ca3" stroke="#e0c591" stroke-width="1.2"/><path d="M-3 0q1-2 3 0t3 0" fill="none" stroke="#d8faff"/></g>'
 }
 for(const [x,z] of [[89,-8],[97,1],[86,9]])content+=dot(x,z,1.19,'#dff9fd')
 for(const isle of isles){
  const [a,b]=isle
  let d=''
  for(let j=0;j<64;j++){
   const t=2*PI*j/64,u=cos(t),v=sin(t),k=shore(isle,u,v)
   d+=(j?'L':'M')+fmt(u*k)+' '+fmt(v*k)
  }
  content+='<g transform="translate('+a+' '+b+')"><path d="'+d+'Z" fill="#ddc78a" stroke="#55bec0" stroke-opacity=".5" stroke-width="2.4"/><path d="'+d+'Z" fill="#7baa76" stroke="#f7d899" stroke-width=".91"/><path transform="scale(.66)" d="'+d+'Z" fill="#528d70"/></g>'
 }
 content+='<path fill="#c5b399" d="M5 -48h38v14H5Z M6.5 -53h7v5h-7Z M18 -57h8v9h-8Z M32.5 -53h7v5h-7Z M7 -34h6v6.5H7Z M19 -34h6v6.5H19Z M34 -34h6v6.5H34Z"/>'
 for(const x of [16,29.4]){
  content+=line(x,-48,x,-34,'#368e9d',2.7)
  for(const z of [-47,-41,-35])content+=dot(x,z,.58,'#b9fff7')
 }
 // The arch leaves a continuous channel between its stone supports.
 for(const side of [-1,1])content+=dot(54+4.78*side,-23,2.1,'#edba82')
 content+=stroke('M49 -23H59','#d5a568',.73)
 content+='<path d="M-53 -29h5v14h-5Z M4 -22h16v10H4Z M26 -22h10v10H26Z M-25 -10H2v3h-27Z" fill="#d7b68e"/><path d="M4.5 -21H19v6H4.5Z" fill="#8f6348"/><path d="M26.6 -21h8.4v6h-8.4Z M17 -14h12v1.5H17Z M-10 -7.5h4V-5h-4Z" fill="#fe7a51"/><path d="M-15 -14.7H0L-2 -11h-12Z" fill="#f8f4e8" stroke="#315568" stroke-width=".45"/>'
 content+='<path d="M6 1Q10-10 20-8Q27-4 26 3Q21 14 10 10Z" fill="#3da989" opacity=".77"/>'
 for(let k=0;k<8;k++){
  const x=16+cos(k*2.4)*sqrtRadius(k),z=1+sin(k*2.4)*sqrtRadius(k)
  content+=stroke('M'+fmt(x)+' '+fmt(z)+'q-1-1 0-3m0 3 1-2','#88d8a6',.55)
 }
 content+='<path fill="#c69167" d="M-22 -94h14v4h-14Z M-16.7 -90h3.4v2.5h-3.4Z"/>'
 for(const x of [-19.6,-15,-10.4])content+='<path fill="#294e62" d="M'+(x-2)+' -91v-2.5l2-1 2 1v2.5Z"/>'
 // Roofs, bridge and open slips along the outer shores.
 content+='<path fill="#d3b183" d="M153 -13h11v6h-3v-3h-2v3h-6Z M170 -12h2v24h-2Z M-130 -99h16v7h-16Z"/>'
 content+='<path fill="#b15436" d="M154 -12h9v3h-9Z M170 -7h2v14h-2Z M-128 -98h10v4h-10Z"/>'
 // Two walls flank the swimmable channel through Driftwood Yard.
 content+='<path fill="#bd5538" stroke="#ffd999" stroke-width=".7" d="M128 51h8v4h-8Z M128 59h8v4h-8Z"/>'+dot(127.9,52.9,1.34,'#ffcb73')
 return content
}
function sqrtRadius(k){return 2.4*Math.sqrt(k)}
// Spread tightly packed symbols around their anchors. Short leaders point
// to the exact location. Critical markers always reserve their space first.
function fit(x,y,r,boxes,mini){
 function fits(x,y){
  if(mini?hypot(x-68,y-68)+r>66:x<r||y<r||x>400-r||y>400-r)return false
  return !boxes.some(([u,v,w,h])=>abs(u-x)<w+r&&abs(v-y)<h+r)
 }
 if(fits(x,y))return [x,y]
 const a=Math.atan2(y-68,x-68)
 for(let n=1;n<=(mini?4:8);n++)for(let i=0;i<12;i++){
  const t=a+(i%2?1:-1)*Math.ceil(i/2)*PI/6
  const u=x+cos(t)*n*r*.75,v=y+sin(t)*n*r*.75
  if(fits(u,v))return [u,v]
 }
}
export function makeChart({$,pos,picks,family,notice,callRadius,moorings}){
 const coast=coastline(),map=$('baymap'),radar=$('chart'),dialog=document.querySelector('dialog')
 const mobile={tram:{name:'Blue Channel submarine'},backup3:{name:'Captain'},diver3:{name:'Third diver'},backup:{name:'Second patrol'},stone:{name:'Stone'},patrol:{name:'Patrol boat'},diver:{name:'Diver'},diver2:{name:'Second diver'}}
 for(const [id,o] of Object.entries(mobile))Object.assign(o,{kind:id==='backup3'?'captain':id==='diver3'||id==='diver2'?'diver':id,id,x:0,z:0,active:false})
 const fleet=moorings.map((spot,i)=>mobile['board'+i]={id:'board'+i,kind:'board',name:spot.name+' board',x:spot.x,z:spot.z,active:true})
 const crew=family.map((o,i)=>({id:'crew'+i,body:o.body,active:true}))
 const buoys=bells.map(([x,z],i)=>({x,z,kind:'bell',id:'bell'+i,name:'Bell buoy '+(i+1)}))
 const food=picks.map(item=>({id:'food'+item.site,x:item.model.position.x,z:item.model.position.z,kind:item.type?'urchin':'shell',name:item.type?'Sea urchin':'Scallop shell',item}))
 const gates=courses.flatMap(c=>c.rings).concat(currentGates)
 const records=[...gates,...Object.values(mobile),...food,...buoys,...crew,...places]
 const all=Object.fromEntries(records.map(o=>[o.id,o]))
 let track=null,step=0,centerX=0,centerZ=0,mode='places',view=0,last=-10,drag=null
 const range=o=>hypot(o.x-pos.x,o.z-pos.z)
 const group=(id,s)=>'<g data-key="'+id+'" tabindex="0" role="button" aria-label="Track '+all[id].name+'">'+s+'</g>'
 const use=(k,x,y,r=11,a=0)=>'<use href="#sprite-'+k+'" transform="translate('+fmt(x)+' '+fmt(y)+') rotate('+fmt(a)+') scale('+fmt(r/11)+')"/>'
 const ring=()=>'<circle cx="68" cy="68" r="66" stroke="#d5ffff" stroke-opacity=".64" stroke-width="1.1" fill="none"/><path d="M63 3H73L68 8Z" fill="white"/><text x="68" y="19" font-size="12" text-anchor="middle" fill="white" stroke="'+ink+'" stroke-width="2.7" paint-order="stroke">N</text>'
 const icons=Object.keys(art).map(k=>'<g id="sprite-'+k+'">'+badge(k)+'</g>').join('')
 const world='<circle r="'+LIMIT+'" fill="#166579" stroke="#83c6c9" stroke-dasharray="1.1 1" stroke-width=".55"/>'+coast
 radar.innerHTML='<svg viewBox="0 0 136 136" aria-hidden="true"><defs>'+icons+'</defs><g id="closeLand">'+world+'</g><circle id="callCircle" cx="68" cy="68" r="'+(callRadius*3.98)+'" fill="none" stroke="#aaf8d19e" stroke-width=".8" stroke-dasharray="2 4"/><g id="nearby"></g>'+ring()+'</svg>'
 $('keyGrid').innerHTML=Object.entries(art).filter(([k])=>k!=='goal').map(([k,[title]])=>'<span><svg viewBox="-12 -12 24 24" aria-hidden="true">'+badge(k)+'</svg>'+title+'</span>').join('')
 // Zoom the live radar independently of the orbit camera. A pinch or
 // cancelled drag must never fall through to the button's map action.
 let radarScale=3.98,spread=0,startScale=0,blockTap=false
 const touches=new Map()
 function gap(){
  const [a,b]=touches.values()
  return max(1,hypot(a.x-b.x,a.y-b.y))
 }
 function resizeRadar(s){
  radarScale=clamp(s,1.5,6)
  $('callCircle').setAttribute('r',fmt(callRadius*radarScale))
  last=-10
 }
 radar.onpointerdown=e=>{
  if(e.button!==0||touches.size>=2)return
  if(!touches.size)blockTap=false
  touches.set(e.pointerId,{x:e.clientX,y:e.clientY,ox:e.clientX,oy:e.clientY})
  radar.setPointerCapture(e.pointerId)
  if(touches.size===2){blockTap=true;spread=gap();startScale=radarScale}
 }
 radar.onpointermove=e=>{
  const p=touches.get(e.pointerId)
  if(!p)return
  p.x=e.clientX;p.y=e.clientY
  if(hypot(p.x-p.ox,p.y-p.oy)>7)blockTap=true
  if(touches.size===2)resizeRadar(startScale*gap()/spread)
 }
 radar.onpointerup=radar.onpointercancel=radar.onlostpointercapture=e=>{
  if(touches.delete(e.pointerId)&&e.type!=='pointerup')blockTap=true
 }
 radar.addEventListener?.('click',e=>{
  if(blockTap&&e.detail){e.preventDefault();e.stopImmediatePropagation()}
 },true)
 radar.onwheel=e=>{
  e.preventDefault()
  resizeRadar(radarScale*Math.exp(-clamp(e.deltaY,-120,120)*.002))
 }
 // Keep live positions separate from the paused, zoomable chart.
 function marker(id){
  const o=mobile[id]
  return (x,z,active,depth)=>{
   o.x=x;o.z=z;o.active=active
   if(id==='tram'){
    // The berth is a destination even when the ride is offline.
    o.active=true;o.y=depth
    o.name=active?'Submarine · Online':'Submarine · Dormant'
   }
  }
 }
 function animals(){
  // New residents join the live array when their remote island is first built.
  while(crew.length<family.length){
   const i=crew.length,id='crew'+i
   const member={id,body:family[i].body,active:true}
   crew.push(member);records.push(member);all[id]=member
  }
  crew.forEach((o,i)=>{
   o.incoming=!!family[i].invite
   o.kind=family[i].following||o.incoming?'follow':'local'
   const status=o.incoming?'Swimming over':o.kind==='follow'?'Following':'Roaming'
   o.name=translate(status+(family[i].pup?' sea otter pup':' sea otter'))
   o.x=o.body.x;o.z=o.body.z
  })
 }
 function targets(mini,chase=false){
  const list=[mobile.patrol,mobile.backup3,mobile.diver3,mobile.diver,mobile.diver2,mobile.backup,mobile.stone].filter(o=>o.active)
  const nearest=(arr,kind)=>arr.filter(o=>o.kind===kind&&o.active!==false&&!o.item?.until)
   .sort((a,b)=>range(a)-range(b))[0]
  if(mini){
   // Only the primary action for this depth, one companion group, and
   // persistent navigation. Leave the radar clear during a chase.
   if(!chase){
    const local=crew.find(o=>o.incoming&&range(o)<=callRadius)??nearest(crew,'local')
    if(local&&range(local)<=callRadius)list.push(local)
    if(pos.y<-.45){
     for(const k of ['shell','urchin']){
      const f=nearest(food,k)
      if(f&&range(f)<10)list.push(f)
     }
    }else{
     const b=nearest(fleet,'board')
     if(b&&range(b)<6)list.push(b)
    }
   }
   return list
  }
  if(mode==='otters'){
   if(track&&crew.includes(track))list.push(track)
   for(const o of crew.slice().sort((a,b)=>range(a)-range(b))){
    if(!list.some(q=>q.kind===o.kind&&hypot(q.x-o.x,q.z-o.z)<11/2**step))list.push(o)
   }
  }else if(mode==='food')list.push(...food.filter(o=>!o.item.until))
  else list.push(...fleet.filter(o=>o.active),...buoys)
  return list
 }
 // Echoes mark real bearings on the rim. Collapse multiple replies from
 // the same direction into the nearest one so pups don't obscure adults.
 let echoesUntil=-1,previous=''
 function echoes(t){
  if(t>=echoesUntil)return ''
  const dirs=[]
  let svg=''
  for(const o of crew.filter(o=>o.kind==='local'&&range(o)>callRadius).sort((a,b)=>range(a)-range(b))){
   const a=Math.atan2(o.x-pos.x,pos.z-o.z)
   if(dirs.some(b=>cos(a-b)>.82))continue
   dirs.push(a)
   const p=(t*1.32)%1
   svg+='<g data-echo="'+o.id+'" transform="rotate('+fmt(a*180/PI)+' 68 68)"><path d="M60 10 68 3 76 10" stroke="'+ink+'" stroke-width="6"/><path d="M60 10 68 3 76 10" stroke="#7effcf" stroke-width="3.6"/><path d="M62 12 68 7 74 12" transform="translate(0 '+fmt((1-p)*6)+')" stroke="#e2fff6" opacity="'+fmt(1-p)+'" stroke-width="1.8"/></g>'
   if(dirs.length===3)break
  }
  return '<g fill="none" stroke-linejoin="round" opacity="'+fmt(min(1,(echoesUntil-t)*2))+'">'+svg+'</g>'
 }
 $('pinIcon').innerHTML=badge('goal')
 const guide=$('destination'),sheet=$('route'),clear=$('unpin')
 function label(){
  const name=track?track.name+(track.y<0?' · '+(-track.y).toFixed(1)+' m deep':'')+' · '+round(range(track))+' m':translate('Tap a name or symbol to track it.')
  if(sheet.textContent!==name)sheet.textContent=name
  const short=track&&currentGates.includes(track)?'Ring '+(currentGates.indexOf(track)+1)+' · 4.5m ↓ · '+round(range(track))+'m':name
  if(track&&guide.textContent!==short)guide.textContent=short
  guide.hidden=clear.hidden=!track
 }
 function update(time,orbit,chase=false){
  if(time-last<.09)return
  last=time;view=-orbit*180/PI;animals()
  if(track){
   if(track.follow){
    const p=track.follow()
    track.x=p.x;track.z=p.z
   }
   if(track.active===false||track.item?.until||track.id==='fieldPin'&&range(track)<2.1&&abs(track.y-pos.y)<1.7)track=null
   else if(track!==mobile.tram&&track.kind!=='stone'&&(!track.y||abs(track.y-pos.y)<1.4)&&range(track)<(track.kind==='place'?2.9:.93)){
    notice('Reached '+track.name,1.5);track=null
   }
   label()
  }
  const s=radarScale
  $('closeLand').setAttribute('transform','translate('+fmt(68-pos.x*s)+' '+fmt(68-pos.z*s)+') scale('+s+')')
  const boxes=[[68,68,11,11],[68,10,6,8]]
  let marks='',leaders=''
  if(pos.y<-.6)for(const g of gates)if(range(g)*s<56)marks+=dot(68+(g.x-pos.x)*s,68+(g.z-pos.z)*s,4,g.lit?'#59ffdc':'#ffd453')
  const items=targets(true,chase)
  if(track)items.unshift(track)
  // Reserve the boat's true bearing before placing other symbols. Ordinary
  // collision packing can make a moving boat appear to jump between slots.
  if(mobile.patrol.active)items.unshift(mobile.patrol)
  let count=0
  for(const o of new Set(items)){
   if(count>=3&&o!==track&&!Object.values(mobile).includes(o))continue
   if(count>=3&&o.kind==='board'&&o!==track)continue
   const pin=o===track,kind=pin&&o.kind==='place'?'goal':o.kind
   const d=range(o),r=pin?10:kind==='patrol'||kind==='backup'||kind==='captain'||kind==='diver'?10:kind==='board'||kind==='bell'?8.6:7.65
   if(d*s>54.13&&!pin&&kind!=='patrol'&&kind!=='backup'&&kind!=='captain'&&kind!=='diver'&&kind!=='stone')continue
   const k=min(s,(64-r)/max(.001,d)),x=68+(o.x-pos.x)*k,y=68+(o.z-pos.z)*k
   let slot
   if(kind==='patrol'){
    const arm=clamp(d*s,22,54),u=d?(o.x-pos.x)/d:0,v=d?(o.z-pos.z)/d:-1
    // Ease under the north label and keep clear of the player arrow.
    const low=32-14*clamp((abs(arm*u)-16)/10,0,1)
    slot=[68+arm*u,max(low,68+arm*v)]
   }else slot=fit(x,y,r,boxes,true)
   if(!slot)continue
   const [a,b]=slot
   if(abs(x-a)+abs(y-b)>4)leaders+=line(x,y,a,b,'#f1fcfa',1.24)
   if(d*s>59.7){
    const ang=Math.atan2(o.x-pos.x,pos.z-o.z)*180/PI
    leaders+='<path d="M64 6 68 1 72 6Z" transform="rotate('+ang+' 68 68)" fill="'+art[kind][1]+'"/>'
   }
   boxes.push([a,b,r,r])
   const halo=pin?dot(a,b,r+2.4,'#ffec5c'):''
   count++
   marks+='<g data-blip="'+o.id+'">'+halo+use(kind,a,b,r)+'</g>'
  }
  const markup=leaders+marks+use('you',68,68,11.7,view)+echoes(time)
  if(previous!==markup){$('nearby').innerHTML=markup;previous=markup}
 }
 const fitScale=181/LIMIT,nearScale=181/60
 const scale=()=>step<1?fitScale*(nearScale/fitScale)**step:nearScale*2**(step-1)
 function aim(x,y,d,origin=pinch){
  const next=clamp(origin.scale*d/origin.d,fitScale,nearScale*4)
  step=stepAt(next)
  centerX=origin.x-x/next
  centerZ=origin.z-y/next
  redraw()
 }
 function stepAt(s){
  return s===fitScale?0:s<nearScale?Math.log(s/fitScale)/Math.log(nearScale/fitScale):1+Math.log2(s/nearScale)
 }
 function bounds(){
  const lim=step?LIMIT:0
  centerX=clamp(centerX,-lim,lim);centerZ=clamp(centerZ,-lim,lim)
 }
 const dx=x=>200+(x-centerX)*scale(),dy=z=>200+(z-centerZ)*scale()
 function redraw(){
  bounds()
  const boxes=[[24,28,11,20]],s=scale(),px=dx(pos.x),py=dy(pos.z)
  let links='',labels='',pins=''
  const base='<g transform="translate('+dx(0)+' '+dy(0)+') scale('+s+')">'+world+'</g>'
  let grid=''
  for(let i=-LIMIT;i<=LIMIT;i+=20)grid+='M'+dx(i)+' 0v400M0 '+dy(i)+'h400'
  const inside=(x,y)=>x>0&&y>0&&x<400&&y<400
  if(inside(px,py))boxes.push([px,py,12,12])
  const targetsHere=mode==='trails'?[]:targets(false)
  if(mobile.tram.active)targetsHere.unshift(mobile.tram)
  if(track?.id==='fieldPin')targetsHere.unshift(track)
  // Keep a selected point identifiable even while comparing another layer.
  if(track&&!targetsHere.includes(track)&&!(mode==='places'&&places.includes(track))&&
     !(mode==='trails'&&gates.includes(track))){
   targetsHere.unshift({...track,kind:'goal',pinned:true})
  }
  const mark=o=>{
   const x=dx(o.x),y=dy(o.z)
   if(!inside(x,y))return
   const r=o.item?8.6:10.45
   const slot=fit(x,y,r,boxes,false)
   if(!slot)return
   const [a,b]=slot
   if(abs(a-x)+abs(b-y)>5)links+=line(x,y,a,b,'#a1d4d4',1.24)+dot(x,y,1.8,art[o.kind][1])
   boxes.push([a,b,r,r])
   const halo=track===o||o.pinned?dot(a,b,r+2.6,'#ffec5c'):''
   pins+=group(o.id,halo+dot(a,b,r+2,'transparent')+symbol(o.kind,a,b,r))
  }
  for(const o of targetsHere)if(o.kind!=='bell'&&!o.item)mark(o)
  // Score the distance to the nearest text edge, not a hand-placed
  // offset. Crowded harbour names gain space as the player zooms in.
  function nearbyLabel(x,y,w,limit=18){
   let best=Infinity,slot
   for(const oy of [-20,20,0,-29,29,-40,40]){
    const v=y+oy
    if(v<13||v>387)continue
    for(const ox of [0,-w*.52,w*.52,-w+7,w-7,-w-10,w+10,-w-20,w+20]){
     const u=clamp(x+ox,3+w,397-w)
     const gap=hypot(max(0,abs(u-x)-w),max(0,abs(oy)-11))
     const score=gap+.12*hypot(u-x,oy)
     if(gap<6||gap>limit||score>=best)continue
     if(boxes.some(([a,b,hw,hh])=>abs(a-u)<hw+w+2&&abs(b-v)<hh+13))continue
     best=score;slot=[u,v]
    }
   }
   if(slot)boxes.push([...slot,w,11])
   return slot
  }
  const outer=places.slice(-outposts.length)
  const labelsInOrder=places.filter(o=>step>=.8||!o.local||o===track)
   .sort((a,b)=>Number(b===track)-Number(a===track)||Number(outer.includes(b))-Number(outer.includes(a))||Number(a.local)-Number(b.local))
  if(mode==='trails'){
   if(mobile.tram.active)labels+=group('tram','<text x="'+dx(mobile.tram.x)+'" y="'+(dy(mobile.tram.z)+23)+'" font-size="11" stroke="#072636" stroke-width="3" fill="#ffd95c" paint-order="stroke">'+mobile.tram.name+'</text>')
   for(const g of gates)boxes.push([dx(g.x),dy(g.z),7,7])
   const start=currentGates[0]
   for(const [i,g] of currentGates.entries()){
    const x=dx(g.x),y=dy(g.z),prior=currentGates[i-1]
    if(prior)links+=line(dx(prior.x),dy(prior.z),x,y,'#79e5ff',2)
    if(inside(x,y))pins+=group(g.id,dot(x,y,step?6:3,'#79e5ff'))
   }
   if(inside(dx(start.x),dy(start.z))){
    const [x,y]=nearbyLabel(dx(start.x),dy(start.z),56,31)||[clamp(dx(start.x)+57,62,338),clamp(dy(start.z)+19,14,386)]
    labels+=group(start.id,'<rect x="'+(x-56)+'" y="'+(y-12)+'" width="112" height="24" rx="12" fill="#06314b"/><text x="'+x+'" y="'+(y+4)+'" font-size="12" fill="#9ef0ff">Starfall current</text>')
   }
   for(const c of courses){
    for(let j=1;j<c.rings.length;j++)links+=line(dx(c.rings[j-1].x),dy(c.rings[j-1].z),dx(c.rings[j].x),dy(c.rings[j].z),'#8ac6ce',2)
    const w=c.name.length*3.5+8
    for(const g of c.rings){
     const gx=dx(g.x),gy=dy(g.z)
     if(!inside(gx,gy))continue
     const slot=nearbyLabel(gx,gy,w,31)
     if(!slot)continue
     labels+='<text x="'+slot[0]+'" y="'+(slot[1]+4)+'" fill="white" font-size="12" stroke="#062c44" stroke-width="3" paint-order="stroke">'+c.name+(c.done?' ✓':'')+'</text>'
     break
    }
    for(const g of c.rings){
     const x=dx(g.x),v=dy(g.z)
     pins+=group(g.id,dot(x,v,step?8:5,g.lit?'#54ffce':'#ffcd54')+(step>=1.25&&x<357&&!boxes.some(([a,b,w,h])=>abs(x+26-a)<w+15&&abs(v-b)<h+6)?'<text x="'+(x+25)+'" y="'+(v+4)+'" font-size="11" fill="white">'+(-g.y).toFixed(1)+'m</text>':''))
    }
   }
  }
  if(mode==='places')for(const o of labelsInOrder){
   const x=dx(o.x),y=dy(o.z)
   if(!inside(x,y))continue
   const active=track===o,w=o.name.length*(step>=.8?3.87:3.44)+8
   const slot=nearbyLabel(x,y,w,active||outer.includes(o)?32:19)
   if(!slot){
    links+=group(o.id,dot(x,y,4,paper)+dot(x,y,2,ink))
    continue
   }
   const [u,v]=slot
   const edgeX=clamp(x,u-w,u+w),edgeY=clamp(y,v-11,v+11)
   links+=line(edgeX,edgeY,x,y,active?'#ffd362':'#c1e7ed',1.5)+dot(x,y,3,active?'#ffe076':paper)
   boxes.push([x,y,3,3])
   labels+=group(o.id,'<rect x="'+(u-w)+'" y="'+(v-11)+'" width="'+(w*2)+'" height="22" rx="8" fill="'+(active?'#ffda77':'#082f43')+'" fill-opacity=".94"/><text x="'+u+'" y="'+(v+4.6)+'" font-size="'+(step>=.8?13.7:12)+'" fill="'+(active?ink:paper)+'">'+o.name+'</text>')
  }
  for(const o of targetsHere)if(o.kind==='bell'||o.item)mark(o)
  if(track&&mode==='trails'&&gates.includes(track)){
   pins+='<circle cx="'+dx(track.x)+'" cy="'+dy(track.z)+'" r="11" fill="none" stroke="#ffdf62" stroke-width="2"/>'
  }
  if(track)links+='<path d="M'+px+' '+py+'L'+dx(track.x)+' '+dy(track.z)+'" stroke="#fff5ae" stroke-width="1.8" stroke-dasharray="4 4"/>'
  if(inside(px,py))pins+=symbol('you',px,py,12.35,view)
  map.innerHTML=base+stroke(grid,'#dafbff23',.8)+links+labels+pins+'<path fill="#fa745d" d="M24 12 31 33 24 29 17 33Z" stroke="#fff" stroke-width="1.4"/><text x="24" y="49" font-size="14" fill="white">N</text>'
  map.setAttribute('data-zoom',String(step))
  $('mapPlus').disabled=step===3;$('mapMinus').disabled=step===0
  $('mapRoute').disabled=!track
  $('mapAll').setAttribute('aria-pressed',String(!step))
  $('trails').setAttribute('aria-pressed',String(mode==='trails'))
  $('places').setAttribute('aria-pressed',String(mode==='places'))
  $('otters').setAttribute('aria-pressed',String(mode==='otters'))
  $('food').setAttribute('aria-pressed',String(mode==='food'))
  label()
 }
 function home(){
  step=max(1,step)
  centerX=pos.x;centerZ=pos.z;redraw()
 }
 function showRoute(){
  if(!track)return home()
  mode=gates.includes(track)||track===mobile.tram?'trails':crew.includes(track)?'otters':track.item?'food':'places'
  const span=max(abs(track.x-pos.x),abs(track.z-pos.z),1)
  step=stepAt(clamp(306/span,fitScale,nearScale*2))
  centerX=(track.x+pos.x)/2;centerZ=(track.z+pos.z)/2
  redraw()
 }
 function zoom(by){
  step=clamp((by>0?Math.floor(step):Math.ceil(step))+by,0,3)
  redraw()
 }
 $('nagiMap').onclick=()=>{mode='places';step=3;centerX=-12;centerZ=-91;redraw()}
 $('mapPlus').onclick=()=>zoom(1)
 $('mapMinus').onclick=()=>zoom(-1)
 $('mapHome').onclick=home
 $('mapAll').onclick=()=>{step=0;redraw()}
 $('mapRoute').onclick=showRoute
 for(const id of ['places','otters','food','trails'])$(id).onclick=()=>{mode=id;redraw()}
 function choose(el){
  const key=el.closest('[data-key]')?.getAttribute('data-key')
  if(!key)return
  track=track===all[key]?null:all[key]
  last=-10;redraw()
 }
 clear.onclick=()=>{track=null;last=-10;redraw()}
 const fingers=new Map()
 let pinch=null
 function pair(){
  const [a,b]=fingers.values(),box=map.getBoundingClientRect()
  return {x:((a.x+b.x)/2-box.left)*400/box.width-200,
   y:((a.y+b.y)/2-box.top)*400/box.height-200,d:max(1,hypot(a.x-b.x,a.y-b.y))}
 }
 function beginDrag(p,moved){
  drag={...p,cx:centerX,cz:centerZ,scroll:dialog.scrollTop,moved}
 }
 map.onwheel=e=>{
  if(fingers.size)return
  e.preventDefault()
  const b=map.getBoundingClientRect()
  const x=(e.clientX-b.left)*400/b.width-200,y=(e.clientY-b.top)*400/b.height-200
  aim(x,y,Math.exp(-clamp(e.deltaY,-120,120)*.002),{scale:scale(),d:1,x:centerX+x/scale(),z:centerZ+y/scale()})
 }
 map.onpointerdown=e=>{
  if(e.button!==0||fingers.size>=2)return
  const p={x:e.clientX,y:e.clientY,el:e.target}
  fingers.set(e.pointerId,p)
  map.setPointerCapture(e.pointerId)
  if(fingers.size===1)beginDrag(p,false)
  else{
   const {x,y,d}=pair()
   pinch={x:centerX+x/scale(),z:centerZ+y/scale(),d,scale:scale()}
   drag=null
  }
 }
 map.onpointermove=e=>{
  const p=fingers.get(e.pointerId)
  if(!p)return
  p.x=e.clientX;p.y=e.clientY
  if(pinch){
   const {x,y,d}=pair()
   aim(x,y,d)
   return
  }
  const x=p.x-drag.x,y=p.y-drag.y
  if(!drag.moved&&hypot(x,y)<6)return
  drag.moved=true
  if(!step){dialog.scrollTop=drag.scroll-y;return}
  const u=400/map.getBoundingClientRect().width/scale()
  centerX=drag.cx-x*u;centerZ=drag.cz-y*u;redraw()
 }
 function endPointer(e){
  if(!fingers.delete(e.pointerId))return
  if(e.type==='pointerup'&&drag&&!drag.moved&&hypot(e.clientX-drag.x,e.clientY-drag.y)<7)choose(drag.el)
  pinch=drag=null
  if(fingers.size)beginDrag(fingers.values().next().value,true)
 }
 map.onpointerup=map.onpointercancel=map.onlostpointercapture=endPointer
 map.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();choose(e.target)}}
 function open(route=false){
  dialog.scrollTop=0
  fingers.clear();drag=pinch=null
  animals()
  if(route&&track)return showRoute()
  step=1
  home()
 }
 // Only a deliberately selected field goal gets a marker.
 function pinField(name,{x,y=0,z},follow){
  track=all.fieldPin={id:'fieldPin',kind:'goal',name,x,y,z,follow}
  last=-10
  label()
 }
 function clearField(){
  if(track?.id==='fieldPin'){track=null;last=-10;label()}
  delete all.fieldPin
 }
 return {update,open,marker,pinField,clearField,ping(t){echoesUntil=t+8;last=-10},follow(id){track=all[id]??null;last=-10;label()}}
}
