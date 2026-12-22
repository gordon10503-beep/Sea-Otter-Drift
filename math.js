import {Vector3} from './three.js'

export const V=(...xyz)=>new Vector3(...xyz)
export const clamp=(x,low=0,high=1)=>Math.max(low,Math.min(high,x))
export const mix=(a,b,t)=>a+(b-a)*t
export function ease(value) {
 const t=clamp(value)
 return t*t*(3-2*t)
}
