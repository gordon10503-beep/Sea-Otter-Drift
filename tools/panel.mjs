// In-memory presets. Share a URL to repeat a trial on another local checkout.
const fields=[
 ['movementRules','swim','Swim (m/s)',2,5,.1],
 ['movementRules','vertical','Rise / dive (m/s)',1,4,.05],
 ['movementRules','dash','Dash (m/s)',8,16,.1],
 ['patrolRules','captainSpeedScale','Captain speed ×',.7,1.3,.01],
 ['tourRules','speedScale','Tour speed ×',.8,1.6,.01]
]
const initial={}
export function tune(group,defaults,params=new URLSearchParams(location.search)){
 const result={...defaults}
 for(const [section,key,,min,max] of fields){
  if(group!==section)continue
  const n=Number(params.get(key))
  if(n>=min&&n<=max)result[key]=n
  initial[key]=result[key]
 }
 return Object.freeze(result)
}

const scenes={
 pier:'Ferry Cove',
 cedar:'Cedar Inlet · River otters',
 station:'Breakwater Station',
 yard:'Driftwood Yard',
 deep:'Starfall Deep',
 cove:'Resting Cove',
 falls:'Cedar Falls',
 bed:'Kelp bed · gather',
 canopy:'Kelp bed · Float',
 rings:'Lantern Arcade',
 clock:'North Quay clock',
 patrol:'Captain chase',
 ride:'Submarine ride',
 surface:'Surface tour'
}
export function startScene(id,{pos,vel,courses,tram,patrol,mischief,relics,forest,look}){
 if(id==='cove'){pos.set(0,0,147);look(Math.PI,.13)}
 else if(id==='deep'){pos.set(-118,-29,106);look(Math.PI,.16)}
 else if(id==='yard'){pos.set(116,0,57);look(-Math.PI/2,.13)}
 else if(id==='cedar'||id==='falls'||id==='station'){
  if(id==='station'){pos.set(-116,0,-86);look(0,.18)}
  else{pos.set(id==='cedar'?140:179,0,0);look(-Math.PI/2,.18)}
 }else if(id==='bed'||id==='canopy'){
  const bed=forest.patches[0]
  if(id==='canopy'){
   forest.eat(bed.id,-12)
   pos.set(bed.x,0,bed.z+.35)
   look(0,.68)
  }else{
   pos.set(bed.x-.55,bed.y+1.38,bed.z+1.2)
   look(0,.42)
  }
 }else if(id==='rings'){
  const {x,y,z,angle}=courses[0].rings[0]
  pos.set(x-4*Math.sin(angle),y,z-4*Math.cos(angle))
  look(angle+Math.PI,.06)
 }else if(id==='clock'){
  const clock=relics.seams.find(s=>s.id==='quayClock')
  pos.set(clock.x,0,clock.z-.75)
  look(Math.PI,.22)
 }else if(id==='patrol'){
  mischief(2500)
  patrol.alert(1,pos)
 }else if(id==='ride'||id==='surface'){
  courses.forEach(c=>c.done=true)
  tram.seek(id==='ride'?23:145)
  tram.aboard=true
  pos.copy(tram.seat)
 }else return
 vel.set(0,0,0)
}

export function mount(game){
 const id=new URLSearchParams(location.search).get('scene')||'pier'
 startScene(id,game)
 const host=document.createElement('div')
 host.style.cssText='position:fixed;top:6px;left:50%;transform:translateX(-50%);z-index:9999;pointer-events:auto'
 const root=host.attachShadow({mode:'open'})
 root.innerHTML=`<style>
  details{background:#062735f2;color:#ebfcff;font:14px system-ui;border:1px solid #76cfd4;
   border-radius:14px;max-height:80vh;overflow:auto;box-shadow:0 4px 12px #0003}
  summary{padding:8px 15px;cursor:pointer;text-align:center;color:#8ee7df}
  form{display:grid;gap:10px;width:min(70vw,265px);padding:6px 16px 16px}
  label{display:flex;align-items:center;justify-content:space-between}
  button,input,select,a{background:#15485b;color:inherit;border:none;border-radius:6px;padding:8px;font:inherit}
  input{width:64px}button{background:#9debd6;color:#03262b;cursor:pointer;font-weight:700}
  a{text-align:center;text-decoration:none}small{color:#bedbe2}
 </style><details><summary>Local preview</summary>
 <form method="get"><select name="scene" aria-label="Scene"></select>
 <button>Restart with settings</button><a href="/">Restore defaults</a>
 <small>Progress resets on reload. Copy the address to repeat this setup.</small></form></details>`
 const form=root.querySelector('form')
 const select=form.querySelector('select')
 for(const [key,title] of Object.entries(scenes))select.add(new Option(title,key,false,key===id))
 for(const [,name,text,min,max,step] of fields){
  const label=document.createElement('label')
  label.textContent=text
  const input=document.createElement('input')
  Object.assign(input,{type:'number',name,min,max,step,value:initial[name],required:true})
  label.append(input)
  form.insertBefore(label,form.querySelector('button'))
 }
 for(const type of ['pointerdown','pointermove','wheel','keydown'])host.addEventListener(type,e=>e.stopPropagation())
 document.body.append(host)
}
