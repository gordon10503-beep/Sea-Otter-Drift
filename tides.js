import {ease,clamp} from './math.js?v=83'

// The flood runs north through three protected bowls, the ebb runs south.
// Only this inlet changes level. The open ocean keeps its old waterline.
export const channel={x:-143,z:-33,name:'Chime Pools'}
const phase=Math.PI/36
export function tideLevel(x,z,t){
 if(x< -161||x> -125||z< -61||z> -5)return 0
 const weight=ease((18-Math.abs(x-channel.x))/9)*ease((28-Math.abs(z-channel.z))/10)
 return -.16*Math.cos(t*phase)*weight
}
export function poolBed(x,z,bed){
 const a=Math.abs(x-channel.x),b=Math.abs(z-channel.z)
 if(a>=12||b>=22)return bed
 const rise=ease((12-a)/6)*ease((22-b)/7)
 return bed+rise*(-3.3+.32*Math.sin(x*1.41+z*.41)-bed)
}
export function flow(t){return -Math.sin(t*phase)}
export function drift(p,t,dt){
 const dx=p.x-channel.x,dz=p.z-channel.z
 if(Math.abs(dx)>=2.2||Math.abs(dz)>=16||p.y<-.1)return
 const k=ease((2.2-Math.abs(dx))/1.15)
 const current=flow(t)
 p.z+=dt*current*3.35*k*ease((16-Math.sign(current)*dz)/3)
}

// The sheltered channels have wide, feathered mouths. This field
// stays in world space when the sea mesh recentres or the camera flies.
export function shelter(x,z){
 if(x< -125&&x> -161&&z< -5&&z> -61)return .93*ease((15-Math.abs(x+143))/10)*ease((28-Math.abs(z+33))/11)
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
 return tideLevel(x,z,t)+ripples*(1-lee*.52)+wave*(1-lee*.79)
}
