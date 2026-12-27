import {ease,mix} from './math.js?v=83'

const {sin,cos,hypot}=Math
// Starfall Deep fits entirely outside the original shelf and the tour route.
// Keep its floor flat enough to follow the lights without fighting the slope.
export function trenchDepth(x,z,ambient){
 if(x< -146||x> -90||z<88||z>144)return ambient
 const r=hypot(x+118,z-116)
 if(r>=28)return ambient
 const basin=-35.6+.29*sin(.47*x+.23*z)+.19*cos(.83*z-.27*x)
 if(r<=15)return basin
 const ripple=sin(.16*x+.53*z)+.62*cos(.63*x+.31*z)
 const u=(r-15)/13
 const edge=ease(u+.083*ripple*sin(u*Math.PI))
 return mix(basin,ambient,edge)
}
export function trenchTile(x,z){
 // x and z denote the northwest corner of a ten-metre tile.
 return (x+5+118)**2+(z+5-116)**2<36**2
}
