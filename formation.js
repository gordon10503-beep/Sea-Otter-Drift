import {companionRules} from './tuning.js?v=82'
// Offsets are lateral and forward distances in the swimmer's frame.
// Leave a channel down the middle for the camera and the player's paws.
const lanes=[
 [-.83,.84],[1.04,.43],[-1.23,-.81],[1.14,-1.06],
 [-1.61,2.01],[1.55,1.88],[-2.27,.38],[2.42,.49],
 [-2.48,-1.35],[2.38,-1.52],[-1.19,-2.43],[1.13,-2.56],
 [-.69,3.28],[.76,3.03],[-3.34,1.87],[3.26,2.17],
 [-3.65,-.45],[3.67,-.71],[.06,-3.76],[-2.55,3.14],[2.55,3.14]
]
const {sin,cos,min,max,sqrt}=Math
export function station(rank,t,speed,depth,rest,pup){
 const [x,z]=lanes[rank]
 const phase=2.4*rank+t*(.47+.046*(rank%4))
 const spread=1+.054*min(speed,2)
 const side=x*spread+.137*sin(phase)
 const lead=z+.177*cos(phase*.83)-.136*min(speed,2)*Math.abs(x)
 // In deep water weave above and below the leader. At the surface
 // let just a few dive for short spells, with shallower dips for pups.
 const dip=max(0,sin(.55*t+rank*2.4)-.46)**2*(pup?1.54:3.67)
 const band=[.26,-.64,.76,-.19][rank%4]+.24*sin(phase)
 const submerged=min(1,max(0,-depth/1.1))
 const y=min(0,depth+band*submerged-(1-submerged)*dip)*(1-rest)
 // Six neighbours beside the leader, then two staggered rows.
 const pair=rank>>1, row=pair%3, lane=1+Math.floor(pair/3)
 const across=(rank%2?1:-1)*(.55*lane+(row?.09:0))+.021*sin(phase)
 const along=[0,1.72,-1.72][row]+.09*cos(phase)
 return {side:side+(across-side)*rest,lead:lead+(along-lead)*rest,y}
}
export function groupFrame(n,aspect){
 const growth=max(0,sqrt(n)-1)
 return 1+growth*(.43+.44*min(1,max(0,(1-aspect)*1.9)))
}

// A reply reserves no formation slot. Only swimmers that reach the group
// can grant perks. Repeated calls must not restart their turn or stroke.
export const callRadius=companionRules.callRadius
export function invite(o,distance,t,order){
 if(distance>callRadius||o.following||o.invite)return false
 o.invite={start:t+.12+.09*Math.min(4,order)}
 return true
}
export function approachSpeed(o,t,distance,turn,leaderSpeed=0){
 const age=Math.max(0,t-o.invite.start)
 const cruise=(o.pup?2.65:3.05)+Math.min(2,Math.max(0,distance-3)*.39)
 return Math.max(cruise,Math.min(5.1,leaderSpeed+1.15))*(1-Math.exp(-age*3))*Math.max(0,Math.cos(turn))
}
export function reached(o,t,distance){
 return t>=o.invite.start+.18&&distance<=2.35
}
