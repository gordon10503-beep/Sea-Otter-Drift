// Append to the coast's shared stand. Both distances grow from the same
// spine and branch tips. Only the folds, roots and twigs disappear offshore.
const {PI,sin,cos,hypot,abs}=Math,turn=2*PI
const spruce=[0x326657,0x376853,0x2f6458,0x416f5c]
const cedar=[0x4e7449,0x386947,0x477044,0x416b4b]
const shorePine=[0x577946,0x506c3e,0x44734c,0x52734d]
const mix=(a,b,t)=>a+(b-a)*t

export function pacificTrees({floor,tint}){
 function grow(g,x,y,z,h,sample,detail,kind,pine){
  // Four samples for every fir (including Sun Arch), one per pine. Never
  // draw a twig from the grove stream or change the position of later rocks.
  const phase=sample(),lean=pine?0:sample(),spread=pine?1:sample(),swatch=pine?phase:sample()
  let seed=(phase*4294967296)^0x13ef85a7
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
  const sheltered=kind==='pine'||kind==='village'
  const redcedar=!pine&&rand()<(kind==='crag'?.09:sheltered?.65:.31)
  const snag=kind==='crag'&&!pine&&h>2.6&&rand()<.08
  const bark=snag?0x958574:redcedar?0x90583c:pine?0x80593e:0x735848
  const foliage=(pine?shorePine:redcedar?cedar:spruce)[swatch*4|0]
  const angle=phase*turn,c=cos(angle),s=sin(angle)
  const tilt=pine?.16+.19*rand():.018+.09*lean
  const kink=(rand()-.5)*(pine?.16:.06)
  // Each row is height, displacement downwind, crosswind and bark radius.
  const path=pine?
   [[-.05,0,0,.046],[.24,tilt*.28,kink,.029],[.42,tilt*.7,kink*.5,.021],
    [.65,tilt*.64,-kink,.013],[.906,tilt,-kink*.6,.004]]:
   [[-.05,0,0,redcedar?.046:.033],[.23,tilt*.11,0,.021],[.59,tilt*.44,kink,.011],
    [snag?.91:.968,tilt,0,snag?.011:.001]]
  const spine=path.map(([u,v,w])=>[x+h*(c*v-s*w),y+h*u,z+h*(s*v+c*w)])
  function trunk(t){
   let j=1
   while(j<path.length-1&&t>path[j][0])j++
   const u=(t-path[j-1][0])/(path[j][0]-path[j-1][0])
   return spine[j-1].map((v,k)=>mix(v,spine[j][k],u))
  }
  // Keep the original five-sided basal trunk at both distances. Only
  // the thin upper leader changes detail. Lean the bark into the bend.
  if(!pine){
   const start=g.p.length
   g.pole(x,y+h*.10,z,h*.03,h*.30,bark,h*.022,5,true)
   for(let i=start;i<g.p.length;i+=3){
    const k=(g.p[i+1]-y+.05*h)/(.30*h)
    g.p[i]+=k*(spine[1][0]-x)
    g.p[i+2]+=k*(spine[1][2]-z)
    g.c[i]*=.58+.53*k;g.c[i+1]*=.58+.53*k;g.c[i+2]*=.58+.53*k
   }
  }
  const sides=detail?6:3,first=pine?0:1
  for(let j=first;j<path.length;j++){
   const [X,Y,Z]=spine[j],r=h*path[j][3]
   for(let i=0;i<sides;i++){
    const a=angle+turn*i/sides,grain=.86+.19*sin(17*i+angle)-.18*cos(a)+.11*sin(a)
    const index=g.v(X+cos(a)*r,Y,Z+sin(a)*r,tint(bark,grain*(j===0?.6:j===1?1:pine?.84:.59)))
    if(j>first){
     const next=i===sides-1?index-sides+1:index+1
     g.i.push(index,next,index-sides,next,next-sides,index-sides)
    }
   }
  }
  // A tapered three-sided limb, pigmented across the grain. Thin distant
  // branches only need one upright facet in the double-sided coast material.
  function limb([X,Y,Z],[u,v,w],r,wood){
   const i=g.v(u,v,w,tint(wood,1.05))
   g.v(X,Y+r,Z,tint(wood,1.14))
   if(!detail){g.v(X,Y-r,Z,tint(wood,.51));g.i.push(i,i+1,i+2);return}
   const k=r/(hypot(w-Z,u-X)||1),a=(w-Z)*k,b=(X-u)*k
   g.v(X+a,Y-r*.63,Z+b,tint(wood,.58))
   g.v(X-a,Y-r*.63,Z-b,tint(wood,.82))
   g.i.push(i,i+1,i+2,i,i+2,i+3,i,i+3,i+1)
  }
  // Leave a splintered top on isolated snags along exposed cliffs.
  if(snag){
   const [X,Y,Z]=spine.at(-1)
   const tip=g.v(X+h*.011*c,Y+h*.053,Z+h*.011*s,0xc6ad85)
   const base=tip-sides
   for(let k=0;k<sides;k++)g.i.push(tip,base+k,base+(k+1)%sides)
   if(detail)limb(trunk(.85),[X-h*.032*s,Y+h*.034,Z+h*.032*c],h*.009,0xb09879)
  }
  // Broken lower limbs stay visible in the gaps between live boughs.
  const dead=snag?8:pine?2:3
  for(let i=0;i<dead;i++){
   const t=(snag?.22:pine?.23:.16)+(snag?.66:pine?.23:.19)*(i+rand())/dead
   const base=trunk(t),a=angle+2.4*i+rand(),r=h*(snag?.073+.138*rand():.052+.054*rand())
   const end=[base[0]+cos(a)*r,base[1]+r*(rand()*.95-.26),base[2]+sin(a)*r]
   if(snag||detail)limb(base,end,h*(snag?.017-.008*t:.009),bark)
   if(detail){
    const spur=[end[0]-.46*r*sin(a),end[1]+(.21+.32*sin(i))*r,end[2]+.43*r*cos(a)]
    limb(base.map((v,j)=>mix(v,end[j],.47)),spur,h*(snag?.008:.0045),bark)
   }
  }
  const count=pine?8:redcedar?17:18
  const start=pine?.51:redcedar?.32:.31+.05*rand()
  const reach=h*(.92+.29*spread)
  for(let i=0;!snag&&i<count;i++){
   const t=(i+rand()*.75)/count,u=mix(start,pine?.916:.973,t)
   const a=angle+i*2.4+(rand()-.5)*.81,f=cos(a),d=sin(a)
   const size=(.84+.36*rand())*(1-.74*t)
   const length=reach*(pine?.21-.045*t:(redcedar?.252:.207)*size)
   const width=length*(pine?.77:redcedar?.53:.64)
   const thick=h*(pine?.089:redcedar?.126-.07*t:.108-.05*t)
   const fall=length*(pine?.03+.08*rand():redcedar?.33+.19*rand():.06+.24*rand())
   const [X,Y,Z]=trunk(u),offset=pine?h*(.111-.117*t):0
   const ox=X+f*offset,oz=Z+d*offset
   const sun=.94-.136*f+.075*d
   const needles=tint(foliage,sun*(.78+.37*t)*(.82+.34*rand()))
   function point(v,w,q,shade){
    const paint=tint(needles,shade)
    paint[0]*=1+.18*q
    paint[2]*=1-.06*q
    return g.v(ox+f*v*length-d*w*width,Y+q*thick-v*fall,oz+d*v*length+f*w*width,paint)
   }
   if(pine){
    const fork=trunk(u-.182),end=[ox+length*f*.34,Y,oz+length*d*.34]
    limb(fork,end,h*(.022-.011*t),bark)
    if(detail){
     const split=fork.map((v,j)=>mix(v,end[j],.59))
     limb(split,[ox-d*width*.47,Y,oz+f*width*.47],h*.012,bark)
     limb(split,[ox+d*width*.53,Y,oz-f*width*.53],h*.008,bark)
    }
   }
   const top=point(pine?.19:-.055,0,1,1.34),tip=point(1,.26*(rand()-.5),0,1.22)
   const left=point(.28+.31*rand(),-1,-.02,.91),right=point(.32+.26*rand(),1,-.19,.86)
   // Only the sparse high spire and the pine's open crown need back
   // faces offshore. The rest keep their four outer points.
   const backed=pine||i>count-4
   const root=(detail||backed)&&point(pine?-.37:-.19,0,-.26,.44)
   if(!detail){
    g.i.push(top,left,tip,top,tip,right)
    if(backed)g.i.push(root,top,left,root,right,top)
    if(pine)g.i.push(root,left,tip,root,tip,right)
    continue
   }
   const ridge=point(.52,0,.49,1.21)
   g.i.push(root,top,left,root,right,top,top,ridge,left,top,right,ridge,
            ridge,tip,left,ridge,right,tip,root,left,tip,root,tip,right)
   // Split sprays under each live branch, drooping on a cedar and
   // curling upwards at the tips of exposed spruce.
   for(const sign of [-1,1]){
    const side=sign<0?left:right
    const flutter=sin(53.7*i+angle+5*sign)
    const low=point(.87+flutter*.11,sign*.78,redcedar?-.78:pine?-.16:-.49,.84)
    const high=point(.43+flutter*.2,sign*.67,pine?.72+.35*flutter:.55,1.36)
    const fringe=point(.24+sign*.12,sign*1.22,redcedar?-.79:-.41,1.09)
    const outer=point(.72+sign*.05,sign*.93,redcedar?-.31:pine?.24:.27,1.21)
    g.i.push(high,ridge,low,high,low,side,high,side,fringe,high,fringe,top,high,side,outer)
    if(pine){
     const crest=point(.55+flutter*.15,sign*.71,.9+.29*flutter,1.4)
     const lip=point(.63+.19*flutter,sign*(1.13-.19*flutter),-.02+.29*flutter,.96)
     const inner=point(.16,sign*.72,.53,1.14)
     const shadow=point(.49,sign*.81,-.33,.68)
     g.i.push(crest,inner,lip,crest,lip,outer,crest,outer,ridge,crest,ridge,inner,
              shadow,inner,lip,shadow,lip,outer,shadow,outer,ridge,shadow,ridge,inner)
    }
   }
  }
  // Sun Arch trees sit on a separate sandstone mesh above the heightfield.
  if(!detail||abs(floor(x,z)-y)>.2)return
  for(let i=0;i<5;i++){
   const a=angle+(i+rand()*.55)*turn/5,f=cos(a),d=sin(a)
   const r=h*(.11+rand()*.09),w=h*.024,X=x+f*r,Z=z+d*r
   const Y=floor(X,Z)
   if(Y>y+.18*h||Y<y-.25*h)continue
   const base=trunk(.15+.07*rand())
   const j=g.v(...base,tint(bark,.93))
   g.v(x+d*w,y,z-f*w,tint(bark,.56))
   g.v(x-d*w,y,z+f*w,tint(bark,.42))
   g.v(X,Y-.045,Z,tint(bark,.65))
   const u=x+f*r*.42,v=z+d*r*.42
   g.v(u,floor(u,v)+w*1.25,v,tint(bark,1.12))
   g.i.push(j,j+1,j+4,j,j+4,j+2,j+4,j+1,j+3,j+4,j+3,j+2)
  }
 }
 function fir(g,x,y,z,h,rand,detail,kind){
  grow(g,x,y,z,h,rand,detail,kind,false)
 }
 function windPine(g,x,y,z,h,rand,detail,kind){
  grow(g,x,y,z,h,rand,detail,kind,true)
 }
 return {fir,windPine}
}
