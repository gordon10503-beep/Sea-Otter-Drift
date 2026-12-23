// Both renderers draw the sky and world into separate layers. Copy them in
// the same task as rendering, before the browser discards the WebGL buffer.
export function savePicture(doc,sky,world){
 const out=doc.createElement('canvas')
 out.width=world.width;out.height=world.height
 const pen=out.getContext('2d')
 pen.drawImage(sky,0,0)
 pen.drawImage(world,0,0)
 const link=doc.createElement('a')
 link.download='Sea-Otter-Drift-'+new Date().toISOString().replace(/[:.]/g,'-')+'.png'
 link.href=out.toDataURL('image/png')
 link.click()
}

export function photoMode({$,cam,pos,canvas,sky,ready,clear,paint,floor,motion}){
 const panel=$('studio'),surface=$('compose')
 let saved,drag,angle,tilt,range,frame,portrait,last
 let playing=false,elapsed=0
 const toggle=$('playPose')
 function playback(on){
  playing=on
  last=undefined
  toggle.textContent=on?'Ⅱ Pause':'▶ Play'
  if(on)schedule()
 }
 toggle.onclick=()=>playback(!playing)
 const clamp=(x,a,b)=>Math.min(b,Math.max(a,x))
 function reset(){
  const delta=saved.point.clone().sub(pos)
  angle=Math.atan2(delta.x,delta.z)
  tilt=Math.atan2(delta.y,Math.hypot(delta.x,delta.z))
  range=delta.length()
  $('distance').value=range
  $('lift').value=$('panShot').value=0
  render()
 }
 function render(){
  if(!panel.open)return
  cam.position.setFromSphericalCoords(+$('distance').value,Math.PI/2-tilt,angle).add(pos)
  cam.position.y=Math.max(cam.position.y,floor(cam.position.x,cam.position.z)+.18)
  const aim=pos.clone()
  aim.x+=Math.cos(angle)*Number($('panShot').value)
  aim.z-=Math.sin(angle)*Number($('panShot').value)
  aim.y+=.12+Number($('lift').value)
  cam.lookAt(aim);cam.updateMatrixWorld()
  paint(angle)
 }
 function schedule(){
  if(frame==null)frame=requestAnimationFrame(tick)
 }
 function tick(ms){
  frame=null
  if(!panel.open)return
  if(playing){
   if(last!==undefined)elapsed+=Math.min(.08,(ms-last)/1000)
   last=ms
   portrait.pose(elapsed)
   schedule()
  }
  render()
 }
 $('camera').onclick=()=>{
  if(!ready()||saved)return
  saved={point:cam.position.clone(),rotation:cam.quaternion.clone()}
  clear()
  document.body.dataset.photo='yes'
  portrait=motion()
  elapsed=0
  playback(false)
  panel.showModal()
  reset()
 }
 surface.onpointerdown=e=>{
  surface.setPointerCapture(e.pointerId)
  drag={x:e.clientX,y:e.clientY,id:e.pointerId}
 }
 surface.onpointermove=e=>{
  if(drag?.id!==e.pointerId)return
  angle-=(e.clientX-drag.x)*.009
  tilt=clamp(tilt+(e.clientY-drag.y)*.008,-1.42,1.48)
  drag.x=e.clientX;drag.y=e.clientY
  schedule()
 }
 surface.onlostpointercapture=()=>drag=null
 $('distance').oninput=$('lift').oninput=$('panShot').oninput=schedule
 $('reframe').onclick=reset
 $('shutter').onclick=()=>{
  render()
  try{savePicture(document,sky,canvas)}
  catch{$('shutter').textContent='Retry PNG'}
 }
 $('leavePhoto').onclick=()=>panel.close()
 panel.addEventListener('close',()=>{
  if(!saved)return
  playback(false)
  if(frame!=null)cancelAnimationFrame(frame)
  frame=null
  portrait.restore()
  delete document.body.dataset.photo
  cam.position.copy(saved.point);cam.quaternion.copy(saved.rotation);cam.updateMatrixWorld()
  saved=drag=null
  clear()
 })
 window.addEventListener('resize',()=>{if(panel.open)schedule()})
 return panel
}

// Animate relative to the captured pose, leaving physics, timers and the
// swimmer's heading alone. Sleeping eyes and occupied paws stay in place.
export function portraitMotion({otter,head,chin,tail,limbs,eyes,resting,braced}){
 const joints=[otter,head,chin,tail,...limbs.map(p=>p.limb)]
 const rotations=joints.map(j=>j.rotation.clone())
 const lids=eyes.map(e=>e.scale.y)
 function restore(){
  joints.forEach((j,i)=>j.rotation.copy(rotations[i]))
  eyes.forEach((e,i)=>e.scale.y=lids[i])
 }
 function pose(t){
  restore()
  const sway=Math.sin(t*1.7),stroke=Math.sin(t*2.48)
  otter.rotation.x+=.017*stroke
  otter.rotation.z+=.025*sway
  head.rotation.x+=.07*sway
  head.rotation.y+=(resting?.035:.21)*Math.sin(t*1.24)
  head.rotation.z+=.055*Math.sin(t*1.42)
  chin.rotation.x-=.042*(1-Math.cos(t*3))
  tail.rotation.y+=.115*stroke
  tail.rotation.x+=.044*sway
  if(!resting){
   const blink=Math.max(.065,Math.min(1,Math.abs(t%4.77-2.1)*10))
   eyes.forEach((e,i)=>e.scale.y=blink*Math.min(1,lids[i]+t*9))
  }
  if(!braced)for(const {limb,d,back} of limbs){
   if(!back&&resting)continue
   limb.rotation.x+=back?.24*d*stroke:.28*stroke
   limb.rotation.y+=d*(back?.17:.22)*sway
  }
 }
 return {pose,restore}
}
