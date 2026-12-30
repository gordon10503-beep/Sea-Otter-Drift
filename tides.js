import {ease,clamp} from './math.js?v=83'

// The sheltered channels have wide, feathered mouths. This field
// stays in world space when the sea mesh recentres or the camera flies.
export function shelter(x,z){
 if(z>132&&z<174&&Math.abs(x)<22)
  return .94*ease(1-(x/22)**2-((z-153)/21)**2)
 if(x>117&&x<200&&Math.abs(z)<25)
  return ease((x-117)/40)*ease((25-Math.abs(z))/16)*ease((200-x)/12)
 if(x< -36&&x> -80&&z< -7&&z> -43)
  return .84*ease(1-((x+55)/19)**2-((z+25)/18)**2)
 if(z< -77&&z> -114&&Math.abs(x)<21)
  return .87*ease(1-(x/21)**2-((z+96)/18)**2)
 return 0
}

// Keep contact points, floating props, spray and the surface on one swell.
// Local wakes, rainfall and the player's ripples are layered on afterwards.
export function swell(x,z,t,wind,lee=shelter(x,z)){
 const ripples=.021*Math.sin(1.97*x+1.22*z+t*1.59)+.013*Math.sin(3.6*z-2.3*x+t*2.46)
  +.006*Math.sin(6.84*x+4.83*z-t*3.27)
 const height=.014+.039*wind+.019*clamp((Math.abs(x)+Math.abs(z)-22)/32)
 const wave=height*Math.sin(.41*x+.52*z-t*1.12)
 return ripples*(1-lee*.52)+wave*(1-lee*.79)
}
