// Sample the travel mode once per frame. Smaller steps during a dash prevent
// tunnelling through narrow supports. Pose the character only on the last tick.
export function createFrameLoop({
 revealing, revealFrame, paused, balanceFrameTime, bursting, boarding,
 advance, draw, schedule = requestAnimationFrame
}){
 let last=0
 function animate(ms){
  const dt=Math.min(.21,(ms-last)*.001)
  last=ms
  if(revealing()){
   revealFrame(dt)
  }else if(!paused()){
   balanceFrameTime(dt)
   const limit = bursting() ? .008 : boarding() ? .012 : .019
   const count=Math.max(1,Math.ceil(dt/limit))
   for(let i=0;i<count;i++)advance(dt/count,i===count-1)
   draw(dt)
  }
  schedule(animate)
 }
 return animate
}
