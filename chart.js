import {currentGates} from './starCurrent.js?v=405'
import {gardens,courses} from './depths.js?v=404'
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
 board:['Powerboard','#ff7b38',ink,'<path d="M-1 7Q-7-3 0-8Q7-3 1 7Z" transform="rotate(38)" stroke="#fff5dc" stroke-width="1.15"/><path d="M-2 1 3-4-1 2Z" fill="white"/>'],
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
const outposts=[...shores,['Starfall Deep',-119,106],['Resting Cove',0,151]]
const places=[
 ['North Quay',22,-59,23,-59],
 // Label offsets keep the dense ferry district legible at whole-bay scale.
 ['Beacon Isle',-4,-21,-13,-39],['Ferry Pier',-6,-5,-24,-9],
 ['Fish Market',11,-11,3,-20],['Rescue Station',31,-11,24,-32],
 ['Kelp Forest',16,1,32,6],['Pebble Beach',-14,18,-24,29],
 ['Gull Village',-46,-22,-56,-29],['Sun Arch',54,-23,61,-31],
 ['Coral Lagoon',36,49,39,58],['Wreck Reef',-36,52,-41,59],
 ['Bell Point',4,-60,4,-74],['Blue Channel',8,34,12,34],
 ['Canal Bridge',20.38,-12.55,21,-10],['Ticket Office',-8,-4,-11,-9],
 ['Ferry Cove',-2,7,-1,10],['Pilot Tug',-16,3,-16,3],['Bait Shed',11,13,11,13],
 ['Signal Tower',-39,-18,-39,-18],['Ice Works',43,-8,43,-8],['Bath House',17,41,17,41],
 ['North Bridge',25.62,-19.64,26,-21],['West Fish Shop',6.78,-11.98,5,-10],['Market Hall',12,-11.98,12,-14],
 ['Harbour Wheel',19.5,-58.2,20,-61],['Pier Clock',37,-54.2,39,-55],
 ...gardens.map(([name,x,z])=>[name,x,z,x,z]),
 ['Nagi Village',-15,-87,-33,-85],['Hana’s reef',-6,-91,-4,-83],
 ...passages.map(([name,x,z])=>[name,x,z,x*1.04,z*1.075]),
 ...outposts.map(([name,x,z])=>[name,x,z,x,z-23])
].map(([name,x,z,lx,lz],i)=>({name,x,z,lx,lz,id:'place'+i,kind:'place',local:i>=13&&i<29}))
function coastline(){
 let content='<path d="M-5 -96h10M-6 -95v-2M6 -95v-2" stroke="#ff8e64" stroke-width="1.4"/><path d="M-99 0h10" stroke="#e4dcbc" stroke-dasharray="1 .6" stroke-width="2.5"/>'
 content+='<g fill="#16294d" fill-opacity=".49" stroke="#66a9be" stroke-width=".45"><ellipse cx="-118" cy="116" rx="26" ry="24"/><ellipse cx="-118" cy="116" rx="17" ry="16"/></g>'
 content+=dot(-119,106,1.7,'#ffbb47')+dot(-109,114,1,'#6cf5fd')+dot(-126,114,1,'#c4a7fe')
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
 radar.innerHTML='<svg viewBox="0 0 136 136" aria-hidden="true"><defs>'+icons+'</defs><g id="closeLand">'+world+'</g><circle cx="68" cy="68" r="'+(callRadius*3.98)+'" fill="none" stroke="#aaf8d19e" stroke-width=".8" stroke-dasharray="2 4"/><g id="nearby"></g>'+ring()+'</svg>'
 $('keyGrid').innerHTML=Object.entries(art).filter(([k])=>k!=='goal').map(([k,[title]])=>'<span><svg viewBox="-12 -12 24 24" aria-hidden="true">'+badge(k)+'</svg>'+title+'</span>').join('')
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
   o.name=(o.incoming?'Swimming over':o.kind==='follow'?'Following':'Roaming')+(family[i].pup?' pup':' otter')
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
  const name=track?track.name+(track.y<0?' · '+(-track.y).toFixed(1)+' m deep':'')+' · '+round(range(track))+' m':'Tap a name or symbol to track it.'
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
  const s=3.98
  $('closeLand').setAttribute('transform','translate('+fmt(68-pos.x*s)+' '+fmt(68-pos.z*s)+') scale('+s+')')
  const boxes=[[68,68,11,11],[68,10,6,8]]
  let marks='',leaders=''
  if(pos.y<-.6)for(const g of gates)if(range(g)<14)marks+=dot(68+(g.x-pos.x)*s,68+(g.z-pos.z)*s,4,g.lit?'#59ffdc':'#ffd453')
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
   if(d>13.6&&!pin&&kind!=='patrol'&&kind!=='backup'&&kind!=='captain'&&kind!=='diver'&&kind!=='stone')continue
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
   if(d>15){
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
 const scale=()=>step?181/120*2**step:181/LIMIT
 function bounds(){
  const lim=step?LIMIT+6-200/scale():0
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
  if(track?.id==="fieldPin")targetsHere.unshift(track)
  const mark=o=>{
   const x=dx(o.x),y=dy(o.z)
   if(!inside(x,y))return
   const r=o.item?8.6:10.45
   const slot=fit(x,y,r,boxes,false)
   if(!slot)return
   const [a,b]=slot
   if(abs(a-x)+abs(b-y)>5)links+=line(x,y,a,b,'#a1d4d4',1.24)+dot(x,y,1.8,art[o.kind][1])
   boxes.push([a,b,r,r])
   const halo=track===o?dot(a,b,r+2.6,'#ffec5c'):''
   pins+=group(o.id,halo+dot(a,b,r+2,'transparent')+symbol(o.kind,a,b,r))
  }
  for(const o of targetsHere)if(o.kind!=='bell'&&!o.item)mark(o)
  // Give each outer label space in its own compass quadrant first.
  const labelsInOrder=step?places:[...places.slice(-outposts.length),...places.slice(-outposts.length-passages.length,-outposts.length),...places.slice(0,-outposts.length-passages.length)]
  if(mode==='trails'){
   if(mobile.tram.active)labels+=group('tram','<text x="'+dx(mobile.tram.x)+'" y="'+(dy(mobile.tram.z)+23)+'" font-size="11" stroke="#072636" stroke-width="3" fill="#ffd95c" paint-order="stroke">'+mobile.tram.name+'</text>')
   const start=currentGates[0]
   for(const [i,g] of currentGates.entries()){
    const x=dx(g.x),y=dy(g.z),prior=currentGates[i-1]
    if(prior)links+=line(dx(prior.x),dy(prior.z),x,y,'#79e5ff',2)
    if(inside(x,y))pins+=group(g.id,dot(x,y,step?6:3,'#79e5ff'))
   }
   if(inside(dx(start.x),dy(start.z))){
    const x=clamp(dx(start.x)+57,62,338),y=dy(start.z)+18
    labels+=group(start.id,'<rect x="'+(x-56)+'" y="'+(y-12)+'" width="112" height="24" rx="12" fill="#06314b"/><text x="'+x+'" y="'+(y+4)+'" font-size="12" fill="#9ef0ff">Starfall current</text>')
   }
   for(const c of courses){
    const a=c.rings[0],b=c.rings[3],x=dx(a.x),y=dy(a.z)
    for(let j=1;j<c.rings.length;j++)links+=line(dx(c.rings[j-1].x),dy(c.rings[j-1].z),dx(c.rings[j].x),dy(c.rings[j].z),'#8ac6ce',2)
    const right=a.x>0
    const labelX=clamp(x+(right?54:-54),57,343)
    labels+='<text x="'+labelX+'" y="'+(y+(c===courses[0]?50:-10))+'" fill="white" font-size="11" stroke="#062c44" stroke-width="3" paint-order="stroke">'+c.name+(c.done?' ✓':'')+'</text>'
    for(const g of c.rings){
     const x=dx(g.x),v=dy(g.z)
     pins+=group(g.id,dot(x,v,step?8:5,g.lit?'#54ffce':'#ffcd54')+(step?'<text x="'+(x+25)+'" y="'+(v+4)+'" font-size="11" fill="white">'+(-g.y).toFixed(1)+'m</text>':''))
    }
   }
  }
  if(mode==='places')for(const o of labelsInOrder){
   if(!step&&o.local)continue
   const x=dx(o.x),y=dy(o.z)
   if(!inside(x,y))continue
   let u=step?x:dx(o.lx),v=step?y-19:dy(o.lz)
   const w=o.name.length*(step?3.87:3.38)+7
   u=clamp(u,w+3,397-w);v=clamp(v,14,386)
   let best=Infinity,bx=u,by=v
   for(const ny of [v,v-24,v+24,v-48,v+48,v-72,v+72,v-96,v+96,v-120,v+120]){
    if(ny<13||ny>387)continue
    for(let nx=w+3;nx<397-w;nx+=3){
     const score=hypot(nx-u,ny-v)+.3*hypot(nx-x,ny-y)+(abs(x-200)>110&&(nx-200)*(x-200)<0?400:0)
     if(score>=best||boxes.some(([a,b,hw,hh])=>abs(a-nx)<hw+w+1&&abs(b-ny)<hh+12))continue
     best=score;bx=nx;by=ny
    }
   }
   if(!Number.isFinite(best))continue
   u=bx;v=by
   boxes.push([u,v,w,11])
   const active=track===o
   links+=line(u,v,x,y,active?'#ffd362':'#91c2c4',1.21)+dot(x,y,2.8,active?'#ffe076':paper)
   labels+=group(o.id,'<rect x="'+(u-w)+'" y="'+(v-11)+'" width="'+(w*2)+'" height="22" rx="8" fill="'+(active?'#ffda77':'#082f43')+'" fill-opacity=".94"/><text x="'+u+'" y="'+(v+4.6)+'" font-size="'+(step?13.7:12)+'" fill="'+(active?ink:paper)+'">'+o.name+'</text>')
  }
  for(const o of targetsHere)if(o.kind==='bell'||o.item)mark(o)
  if(track)links+='<path d="M'+px+' '+py+'L'+dx(track.x)+' '+dy(track.z)+'" stroke="#fff5ae" stroke-width="1.8" stroke-dasharray="4 4"/>'
  if(inside(px,py))pins+=symbol('you',px,py,12.35,view)
  map.innerHTML=base+stroke(grid,'#dafbff23',.8)+links+labels+pins+'<path fill="#fa745d" d="M24 12 31 33 24 29 17 33Z" stroke="#fff" stroke-width="1.4"/><text x="24" y="49" font-size="14" fill="white">N</text>'
  map.setAttribute('data-zoom',String(step))
  $('mapPlus').disabled=step===3;$('mapMinus').disabled=step===0
  $('mapHome').textContent=step?'Recenter':'Find me'
  $('trails').setAttribute('aria-pressed',String(mode==='trails'))
  $('places').setAttribute('aria-pressed',String(mode==='places'))
  $('otters').setAttribute('aria-pressed',String(mode==='otters'))
  $('food').setAttribute('aria-pressed',String(mode==='food'))
  label()
 }
 function home(){
  centerX=pos.x;centerZ=pos.z;redraw()
 }
 function zoom(by){
  step=clamp(step+by,0,3)
  if(step===1&&by===1){
   centerX=track?.x??pos.x;centerZ=track?.z??pos.z
  }
  redraw()
 }
 $('nagiMap').onclick=()=>{mode='places';step=3;centerX=-12;centerZ=-91;redraw()}
 $('mapPlus').onclick=()=>zoom(1)
 $('mapMinus').onclick=()=>zoom(-1)
 $('mapHome').onclick=()=>{if(!step)step=1;home()}
 for(const id of ['places','otters','food','trails'])$(id).onclick=()=>{mode=id;if(id==='trails'){step=1;centerX=8;centerZ=13}redraw()}
 function choose(el){
  const key=el.closest('[data-key]')?.getAttribute('data-key')
  if(!key)return
  track=track===all[key]?null:all[key]
  last=-10;redraw()
 }
 clear.onclick=()=>{track=null;last=-10;redraw()}
 map.onpointerdown=e=>{
  if(e.button!==0)return
  drag={x:e.clientX,y:e.clientY,cx:centerX,cz:centerZ,id:e.pointerId,el:e.target,moved:false}
  if(step)map.setPointerCapture(e.pointerId)
 }
 map.onpointermove=e=>{
  if(!step||!drag||drag.id!==e.pointerId)return
  const x=e.clientX-drag.x,y=e.clientY-drag.y
  if(!drag.moved&&hypot(x,y)<6)return
  drag.moved=true
  const u=400/map.getBoundingClientRect().width/scale()
  centerX=drag.cx-x*u;centerZ=drag.cz-y*u;redraw()
 }
 map.onpointerup=e=>{
  if(drag&&e.pointerId===drag.id&&!drag.moved&&hypot(e.clientX-drag.x,e.clientY-drag.y)<7)choose(drag.el)
  drag=null
 }
 map.onpointercancel=()=>{drag=null}
 map.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();choose(e.target)}}
 function open(){
  dialog.scrollTop=0
  step=0
  if(pos.y<-.7&&hypot(pos.x,pos.z)<110){
   mode='trails'
   if(track?.id!=='fieldPin'){step=1;centerX=8;centerZ=13}
  }else if(mode==='trails')mode='places'
  drag=null
  animals()
  redraw()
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
