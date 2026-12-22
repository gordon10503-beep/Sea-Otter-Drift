// clearControls replaces the key map on blur or opening the chart.
// Fetch the active map on each event so releases cannot target an old one.
export function bindDepth({$,getKeys,pos,hint,rest,clearControls,window=globalThis.window,document=globalThis.document}){
 // The depth rocker owns just its pointer. Thumb changes don't cancel
 // steering, Dash or camera gestures on other fingers.
 let depthTouch=null
 function setDepth(id){
  for(const k of ['up','down']){
   getKeys()[k]=id===k
   $(k).classList.toggle('held',getKeys()[k])
  }
 }
 function endDepth(e){
  if(depthTouch===e.pointerId){depthTouch=null;setDepth(null)}
 }
 for(const id of ['up','down']){
  const button=$(id)
  button.onpointerdown=e=>{
   if(e.button!==0)return
   // A fresh press supersedes a stale capture after a system gesture.
   if(depthTouch!==null)setDepth(null)
   e.preventDefault();hint()
   depthTouch=e.pointerId
   try{button.setPointerCapture(e.pointerId)}catch{}
   if(id==='up'&&pos.y>=-.1)rest()
   else setDepth(id)
  }
  button.onpointermove=e=>{
   if(depthTouch!==e.pointerId)return
   const pad=$('depthPad').getBoundingClientRect()
   const delta=e.clientX-pad.x-pad.width*.5
   if(Math.abs(delta)<5)return
   const next=delta<0?'up':'down'
   if(!getKeys()[next]&&(next!==id||getKeys().up||getKeys().down))setDepth(next)
  }
  button.onpointerup=button.onpointercancel=button.onlostpointercapture=endDepth
 }
 // A cancelled iOS long press may end outside the original button.
 for(const type of ['pointerup','pointercancel'])window.addEventListener(type,endDepth,true)
 function releaseDepth(){depthTouch=null;setDepth(null)}
 window.addEventListener('pagehide',releaseDepth)
 document.addEventListener('visibilitychange',()=>{if(document.hidden)clearControls()})
 for(const type of ['touchend','touchcancel'])window.addEventListener(type,e=>{
  if(!e.touches.length&&depthTouch!==null)releaseDepth()
 },{capture:true,passive:true})
 $('depthPad').oncontextmenu=e=>e.preventDefault()
 return releaseDepth
}

export function keyboardControls({getKeys,isRevealing,isPaused,endReveal,hint,actions,document=globalThis.document}){
 function down(e){
  if(isRevealing()){
   if(e.key==='Escape'||e.key===' '){e.preventDefault();endReveal()}
   return
  }
  if(isPaused())return
  const key=e.key.toLowerCase()
  if(!e.repeat){
   document.body?.setAttribute('data-keyboard','yes')
   if(key===' ')e.preventDefault()
   const action=e.key==='Shift' ? 'Shift' : key.length===1 ? key : ''
   if(action)actions[action]?.()
  }
  getKeys()[key]=true
  hint()
 }
 function up(e){getKeys()[e.key.toLowerCase()]=false}
 return {down,up}
}
