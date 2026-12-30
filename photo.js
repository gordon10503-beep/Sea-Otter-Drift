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

export function photoMode({$,cam,pos,canvas,sky,ready,clear,paint,floor,motion,settings={},subject=()=>null}){
 const panel=$('studio'),surface=$('compose')
 let saved,angle,tilt,range,frame,portrait,last,guest,pivot,framed=false
 let playing=false,elapsed=0
 const pointers=new Map(),lens=$('photoZoom')
 let pinch
 function zoomTo(value){
  lens.value=clamp(value,.6,4).toFixed(2)
  $('zoomReadout').textContent=Number(lens.value).toFixed(2)+'×'
  if(cam.zoom!==Number(lens.value)){
   cam.zoom=Number(lens.value)
   cam.updateProjectionMatrix()
  }
 }
 const toggle=$('playPose')
 function playback(on){
  playing=on
  last=undefined
  toggle.textContent=on?'Ⅱ Pause':'▶ Play'
  if(on)schedule()
 }
 toggle.onclick=()=>playback(!playing)
 const clamp=(x,a,b)=>Math.min(b,Math.max(a,x))
 // Keep flight input separate from swimming and from the portrait clock.
 const stick=$('photoStick'),knob=$('photoKnob'),held=new Set()
 let free=false,stickId,verticalId,side=0,forward=0,rise=0
 function stop(){
  stickId=verticalId=null
  pointers.clear();pinch=null
  side=forward=rise=0
  held.clear()
  knob.style.transform=''
  $('photoRise').classList.remove('held')
  $('photoDive').classList.remove('held')
  last=undefined
 }
 function fly(){
  if(!free){
   // Derive the new view from the actual lens, including pan and lift.
   const dir=cam.getWorldDirection(pos.clone())
   angle=Math.atan2(-dir.x,-dir.z)
   tilt=Math.asin(clamp(-dir.y,-1,1))
   free=true
   panel.classList.add('flying')
   $('photoHint').textContent='Drag to look · Reset to orbit'
  }
  schedule()
 }
 function steer(e){
  if(e.pointerId!==stickId)return
  const r=stick.getBoundingClientRect(),radius=r.width*.33
  const x=e.clientX-r.left-r.width/2,y=e.clientY-r.top-r.height/2
  const len=Math.hypot(x,y),factor=Math.min(1,radius/(len||1))
  knob.style.transform='translate('+x*factor+'px,'+y*factor+'px)'
  const gain=clamp((len/radius-.1)/.9,0,1)**1.5/(len||1)
  side=x*gain;forward=-y*gain
  if(side||forward)fly()
 }
 stick.onpointerdown=e=>{
  if(stickId!=null)return
  stickId=e.pointerId
  stick.setPointerCapture(stickId)
  steer(e)
 }
 stick.onpointermove=steer
 stick.onpointerup=stick.onpointercancel=stick.onlostpointercapture=e=>{
  if(e.pointerId!==stickId)return
  stickId=null;side=forward=0;knob.style.transform=''
 }
 for(const [button,sign] of [[$('photoRise'),1],[$('photoDive'),-1]]){
  button.onpointerdown=e=>{
   if(verticalId!=null)return
   verticalId=e.pointerId
   button.setPointerCapture(verticalId)
   button.classList.add('held')
   rise=sign
   fly()
  }
  button.onpointerup=button.onpointercancel=button.onlostpointercapture=e=>{
   if(e.pointerId!==verticalId)return
   verticalId=null;rise=0;button.classList.remove('held')
  }
 }
 panel.onkeydown=e=>{
  const k=e.key.toLowerCase()
  if(!/^[wasdqe]$/.test(k)||e.ctrlKey||e.metaKey||e.altKey)return
  e.preventDefault()
  if(!e.repeat){held.add(k);fly()}
 }
 panel.onkeyup=e=>held.delete(e.key.toLowerCase())
 window.addEventListener('blur',stop)
 document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()})
 function move(dt){
  const x=side+held.has('d')-held.has('a'),z=forward+held.has('w')-held.has('s')
  const y=rise+held.has('e')-held.has('q')
  if(!x&&!y&&!z)return
  const d=dt*3/Math.max(1,Math.hypot(x,z)),p=cam.position
  p.x+=d*(x*Math.cos(angle)-z*Math.sin(angle))
  p.z-=d*(x*Math.sin(angle)+z*Math.cos(angle))
  const limit=Math.max(1,Math.hypot(p.x-pos.x,p.z-pos.z)/32)
  p.x=pos.x+(p.x-pos.x)/limit;p.z=pos.z+(p.z-pos.z)/limit
  p.y=clamp(p.y+clamp(y,-1,1)*dt*3,floor(p.x,p.z)+.18,Math.max(28,pos.y+10))
  schedule()
 }
 function compact(on){
  framed=on
  panel.classList[on?'add':'remove']('framed')
  if(guest)$('frameGuest').textContent=on?'Adjust':guest.label
 }
 function reset(target=false){
  stop()
  compact(target)
  pivot=framed&&guest?guest.point:pos
  free=false
  zoomTo(1)
  $('aperture').value=$('focusPlane').value=0
  panel.classList.remove('flying')
  $('photoHint').textContent='Drag to orbit · Move to fly'
  const delta=framed&&guest?guest.offset:saved.point.clone().sub(pos)
  angle=Math.atan2(delta.x,delta.z)
  tilt=Math.atan2(delta.y,Math.hypot(delta.x,delta.z))
  range=delta.length()
  $('distance').value=range
  $('lift').value=$('panShot').value=0
  render()
 }
 function render(){
  if(!panel.open)return
  if(free){
   cam.rotation.set(-tilt,angle,0,'YXZ')
  }else{
   cam.position.setFromSphericalCoords(+$('distance').value,Math.PI/2-tilt,angle).add(pivot)
   cam.position.y=Math.max(cam.position.y,floor(cam.position.x,cam.position.z)+.18)
   const aim=pivot.clone()
   aim.x+=Math.cos(angle)*Number($('panShot').value)
   aim.z-=Math.sin(angle)*Number($('panShot').value)
   aim.y+=.12+Number($('lift').value)
   cam.lookAt(aim)
  }
  cam.updateMatrixWorld()
  const strength=Number($('aperture').value)/100
  const manual=Number($('focusPlane').value)
  // Depth along the optical axis stays correct when framing off-centre.
  const distance=manual? .3*Math.pow(250,manual/100):Math.max(.3,-pivot.clone().applyMatrix4(cam.matrixWorldInverse).z)
  const label=manual?distance.toFixed(distance<10?1:0)+' m':'Auto'
  if($('focusLabel').textContent!==label)$('focusLabel').textContent=label
  paint(angle,strength?{distance,strength,band:manual?.07:.5}:null)
 }
 function schedule(){
  if(frame==null)frame=requestAnimationFrame(tick)
 }
 function tick(ms){
  frame=null
  if(!panel.open)return
  const dt=last===undefined?0:clamp((ms-last)/1000,0,.08)
  last=ms
  if(free)move(dt)
  if(playing){
   elapsed+=dt
   portrait.pose(elapsed)
   schedule()
  }
  if(frame==null)last=undefined
  render()
 }
 $('camera').onclick=()=>{
  if(!ready()||saved)return
  saved={zoom:cam.zoom,point:cam.position.clone(),rotation:cam.quaternion.clone()}
  clear()
  document.body.dataset.photo='yes'
  guest=subject()
  $('frameGuest').hidden=!guest
  if(guest)$('frameGuest').textContent=guest.label
  portrait=motion()
  elapsed=0
  playback(false)
  panel.showModal()
  reset()
 }
 // Track only fingers on the viewfinder, never joystick or depth touches.
 const gap=()=>{
  const [a,b]=pointers.values()
  return Math.max(8,Math.hypot(a.x-b.x,a.y-b.y))
 }
 surface.onpointerdown=e=>{
  if(pointers.size>=2)return
  surface.setPointerCapture(e.pointerId)
  pointers.set(e.pointerId,{x:e.clientX,y:e.clientY})
  if(pointers.size===2)pinch={span:gap(),zoom:cam.zoom}
 }
 surface.onpointermove=e=>{
  const point=pointers.get(e.pointerId)
  if(!point)return
  const dx=e.clientX-point.x,dy=e.clientY-point.y
  point.x=e.clientX;point.y=e.clientY
  if(pinch)zoomTo(pinch.zoom*gap()/pinch.span)
  else{
   const gain=.7/Math.max(1,cam.zoom)
   angle-=dx*.009*gain*(settings.invertX?-1:1)
   tilt=clamp(tilt+dy*(free?-.008:.008)*gain,-1.56,1.56)
  }
  schedule()
 }
 surface.onpointerup=surface.onpointercancel=surface.onlostpointercapture=e=>{
  if(pointers.delete(e.pointerId))pinch=null
 }
 surface.onwheel=e=>{
  e.preventDefault()
  const unit=e.deltaMode===1?16:e.deltaMode===2?400:1
  zoomTo(cam.zoom*Math.exp(-e.deltaY*unit*.0015))
  schedule()
 }
 lens.oninput=()=>{zoomTo(+lens.value);schedule()}
 $('aperture').oninput=$('focusPlane').oninput=$('distance').oninput=$('lift').oninput=$('panShot').oninput=schedule
 $('reframe').onclick=()=>reset()
 $('frameGuest').onclick=()=>{
  if(!saved||!guest)return
  if(framed)compact(false)
  else reset(true)
 }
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
  stop()
  portrait.restore()
  delete document.body.dataset.photo
  cam.position.copy(saved.point);cam.quaternion.copy(saved.rotation);cam.updateMatrixWorld()
  cam.zoom=saved.zoom;cam.updateProjectionMatrix()
  saved=guest=pivot=null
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
