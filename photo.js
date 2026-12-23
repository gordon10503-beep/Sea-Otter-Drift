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

export function photoMode({$,cam,pos,canvas,sky,ready,clear,paint,floor}){
 const panel=$('studio'),surface=$('compose')
 let saved,drag,angle,tilt,range,frame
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
  if(!frame)frame=requestAnimationFrame(()=>{frame=0;render()})
 }
 $('camera').onclick=()=>{
  if(!ready()||saved)return
  saved={point:cam.position.clone(),rotation:cam.quaternion.clone()}
  clear()
  document.body.dataset.photo='yes'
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
  delete document.body.dataset.photo
  cam.position.copy(saved.point);cam.quaternion.copy(saved.rotation);cam.updateMatrixWorld()
  saved=drag=null
  clear()
 })
 window.addEventListener('resize',()=>{if(panel.open)schedule()})
 return panel
}
