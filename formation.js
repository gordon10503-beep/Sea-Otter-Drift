// Offsets are lateral and forward distances in the swimmer's frame.
// Leave a channel down the middle for the camera and the player's paws.
const lanes=[
 [-.83,.84],[1.04,.43],[-1.23,-.81],[1.14,-1.06],
 [-1.61,2.01],[1.55,1.88],[-2.27,.38],[2.42,.49],
 [-2.48,-1.35],[2.38,-1.52],[-1.19,-2.43],[1.13,-2.56],
 [-.69,3.28],[.76,3.03],[-3.34,1.87],[3.26,2.17],
 [-3.65,-.45],[3.67,-.71],[.06,-3.76]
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
 return {side,lead,y}
}
export function groupFrame(n,aspect){
 const growth=max(0,sqrt(n)-1)
 return 1+growth*(.43+.44*min(1,max(0,(1-aspect)*1.9)))
}
