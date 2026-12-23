// North Quay's working street. Distances are in metres from each facade,
// positive towards the water on both shores. Only the quay has contacts.
const cream=0xffefd1,iron=0x243e4a,brass=0xefad49,teak=0x834832,ink=0x143e53
const paint=[0xc74730,0x177a76,0xe69a32,0x2d5876,0x8f3633]
const sides=[-1,1]

function facade(g,x,z,front){
 const pt=(u,y,r)=>[x+u,y,z+front*r]
 function block(u,y,r,w,h,d,color){
  g.box(...pt(u,y,r),w,h,d,color)
 }
 // A single shaded face is enough for glass, stripes and inset panels.
 function pane(u,y,r,w,h,low,high=low){
  g.grid(1,1,(s,t)=>[...pt(u+(s-.5)*w,y+(t-.5)*h,r),t?high:low])
 }
 function canvas(w,y,d,accent,stripes){
  for(let k=0;k<stripes;k++){
   const start=w*(k/stripes-.5),width=w/stripes,col=k%2?cream:accent
   g.grid(1,1,(s,t)=>[...pt(start+width*s,y+.33*(1-t),.055+t*d),col])
   pane(start+width*.5,y-.087,d+.055,width,.18,col)
   g.tri(pt(start,y-.176,d+.055),pt(start+width*.5,y-.246,d+.055),pt(start+width,y-.176,d+.055),col)
  }
  block(0,y-.04,d+.015,w,.08,.059,teak)
 }
 function emblem(u,y,r,kind,scale){
  const p=(a,b,c=0)=>pt(u+a*scale,y+b*scale,r+c)
  if(kind===0){
   g.ball(...p(.06,0),.46*scale,.195*scale,.038,cream,0,0,.09,7)
   g.tri(p(-.28,0,.02),p(-.62,.22,.02),p(-.62,-.23,.02),cream)
   g.ball(...p(.32,.06,.04),.041*scale,.041*scale,.02,ink,0,0,0,7)
  }else if(kind===1){
   // A two-sail pilot boat.
   g.tri(p(-.44,0),p(-.03,.47),p(-.03,0),cream)
   g.tri(p(.04,0),p(.04,.36),p(.41,0),brass)
   g.tri(p(-.57,-.06),p(.54,-.06),p(-.28,-.3),cream)
   g.tri(p(-.28,-.3),p(.54,-.06),p(.26,-.3),cream)
  }else{
   // A radiating scallop over the shell merchant's door.
   for(let i=0;i<7;i++){
    const lobe=j=>p(.53*Math.sin(j*.34),.63*Math.cos(j*.34)-.32)
    g.tri(p(0,-.34),lobe(i-3.5),lobe(i-2.5),i%2?brass:cream)
   }
  }
 }
 return {block,pane,canvas,emblem,pt}
}

function shop(g,x,z,front,index,old){
 const {block,pane,canvas,emblem}=facade(g,x,z+front*1.88,front)
 const color=paint[index%paint.length],trim=old?teak:iron
 block(0,2.12,.055,3.54,1.85,.13,trim)
 for(const d of sides){
  const m=d*1.11
  pane(m,1.99,.13,1.06,1.29,0x193848,0x659399)
  pane(m,2.47,.135,1.06,.065,cream)
  block(m,1.35,.155,1.18,.1,.17,cream)
  block(d*1.68,2.14,.137,.14,1.88,.19,cream)
  block(d*.475,2.02,.148,.09,1.64,.11,brass)
  pane(.21*d,2.13,.128,.38,1.12,ink,0x457381)
  block(.075*d,1.95,.158,.038,.25,.052,brass)
  // A pool of warm light across the top of each shop window.
  pane(m,2.57,.14,.85,.075,0xffba5b,0xffebba)
 }
 if(old||index%2)canvas(3.44,2.97,.82,color,9)
 else{
  block(0,2.93,.54,3.72,.11,1.17,iron)
  block(0,2.9,1.125,3.71,.09,.037,brass)
  for(const d of sides)block(d*1.63,2.02,.99,.078,1.7,.078,iron)
 }
 block(0,3.43,.19,3.6,.47,.26,old?ink:color)
 pane(0,3.63,.325,3.56,.042,brass)
 if(index%3!==2){
  emblem(0,3.415,.341,index%3,.57)
  for(const d of sides)for(const k of [-1,1])pane(d*1.03,3.43+k*.037,.332,1.01,.027,cream)
 }else{
  block(1.41,3.69,.6,.1,.083,1.18,iron)
  block(1.41,3.4,1.11,.71,.58,.118,ink)
  emblem(1.41,3.4,1.19,2,.63)
 }
}

export function cityBlock(g,{x,z,n,front,i,row,old},details){
 const key=i+row*9,style=key%3
 const masonry=[0xc37754,0xe0ae78,0xe4c7a2,0x994736]
 const frame=[0x416f7e,0xaacdd0,0x31506b][style]
 const wall=old?masonry[key%4]:frame
 const top=n+1.2
 g.box(x,1.2+n*.5,z,3.6,n,3.76,wall)
 // Continuous bands on the side streets, with projecting ledges at the
 // mechanical floors. The public face has individually shaded panes.
 const {block,pane}=facade(g,x,z+front*1.88,front)
 const glaze=[0x477986,0x6298aa,0x366a91][style]
 const bays=old?2:style===0?3:5
 // Rear windows face the service lane between the two rows.
 const rear=facade(g,x,z-front*1.88,-front)
 for(const d of sides){
  rear.block(d*1.67,(top+1.2)*.5,.07,.11,n,.15,old?teak:frame)
  rear.pane(d*.79,2.31,.043,1.41,1.42,0x122839,glaze)
 }
 for(let j=3;j<n;j++){
  const y=1.64+j
  g.box(x,y,z-front*.035,3.641,.69,3.78,old?iron:ink)
  rear.pane(0,y,.054,3.28,.67,0x16384c,old?0x58818c:glaze)
  if(!(j%4)&&!old)g.box(x,y-.448,z,3.77,.11,3.92,style===1?iron:cream)
  for(let k=0;k<bays;k++){
   const u=(k-(bays-1)/2)*3.44/bays
   const lit=(k*5+j*7+key*3)%23===0
   const h=old?.71:.82,w=old?1.24:3.44/bays-.057
   if(old){
    pane(u,y,.028,w+.17,h+.13,cream)
    block(u,y-.39,.072,w+.23,.082,.19,cream)
    pane(u,y,.064,.065,h,cream)
   }
   pane(u,y,.045,w,h,lit?0xe78742:0x183849,lit?0xffdf94:old?0x518695:glaze)
   if(!lit&&old)pane(u,y+.16,.059,w,.042,cream)
   if(!old&&(k+j*3+key)%7===0)pane(u,y+.27,.055,w,.2,0x8bb0b7)
  }
 }
 if(!old){
  // Three distinct structures interrupt the repeated floors.
  if(style===0){
   for(const u of [-1.73,-.58,.58,1.73])block(u,(top+3.7)/2,.089,.106,top-3.7,.17,cream)
  }else if(style===1){
   for(const d of sides)block(d*1.7,(top+3.7)/2,.12,.21,top-3.7,.26,iron)
  }else{
   block(-1.23,(top+3.7)/2,.12,.34,top-3.7,.29,frame)
   block(-1.23,(top+3.7)/2,.278,.082,top-3.7,.039,brass)
  }
 }
 g.box(x,top,z,3.84,.17,4,old?cream:iron)
 g.box(x,top+.102,z,3.87,.065,4.03,old?teak:cream)
 if(n>11){
  const rise=[.73,1.48,1.03][style],offset=(style-1)*.34
  g.box(x+offset,top+rise*.5,z,2.61,rise,2.89,ink)
  for(const d of sides)g.box(x+offset+d*1.22,top+rise*.5,z,.146,rise,3,frame)
  g.box(x+offset,top+rise,z,2.81,.14,3.09,cream)
  if(style===1)g.box(x+offset,top+rise+.22,z,1.59,.44,1.68,iron)
  // Stepped copper crown over the tallest harbour office.
  if(n===21){
   for(let k=-2;k<=2;k++){
    const h=2.36-.55*Math.abs(k)
    g.box(x+.37*k,top+h*.5,z+.16,.355,h,2.71,0x408688)
    g.box(x+.37*k,top+h*.5,z-1.21,.095,h,.17,brass)
   }
   g.pole(x,top+2.91,z,.042,1.36,cream)
  }
 }else if(old&&i%2===0){
  for(const d of sides){
   g.box(x+d*.94,top+.414,z,2.05,.15,4.14,0x275662,0,-d*.36)
   g.tri([x-1.87,top,z+front*1.938],[x+1.87,top,z+front*1.938],[x,top+.76,z+front*1.938],wall)
  }
  g.box(x,top+.8,z,.16,.14,4.21,iron)
 }else{
  g.box(x+.43,top+.38,z,1.64,.58,2,iron)
  for(let j=0;j<4;j++)g.box(x+.43,top+.2+j*.12,z+front*1.02,1.39,.049,.05,0x678894)
 }
 // The rooftop header tank still sits over the western brick warehouse.
 if(row&&i===0){
  for(const d of sides)for(const e of sides)g.box(x+d*.47,top+.91,z+e*.47,.11,1.66,.11,iron)
  g.pole(x,top+1.85,z,.77,1.28,teak)
  for(const dy of [-.49,.49])g.pole(x,top+1.85+dy,z,.795,.084,iron)
  g.grid(10,1,(u,v)=>{
   const a=2*u*Math.PI,r=.89*(1-v)
   return [x+r*Math.sin(a),top+2.49+v*.41,z+r*Math.cos(a),ink]
  })
 }
 // Dark plinth remains visible from offshore.
 g.box(x,2.39,z,3.67,2.38,3.824,iron)
 details.push(()=>shop(g,x,z,front,key,old))
}

// A chandlery and a fish counter occupy the old loading bays.
export function shedFront(g,x){
 const marine=x>20,{block,pane,emblem}=facade(g,x,-28.35,1)
 const coat=marine?0x297988:0xbc5037
 block(0,2.46,.082,4.31,2.23,.18,cream)
 for(const d of sides){
  const u=1.32*d
  pane(u,2.41,.18,1.43,1.65,0x1a3941,0x568595)
  block(u,2.82,.243,1.48,.064,.094,cream)
  block(u,2.42,.226,.068,1.68,.113,cream)
  block(u,1.74,.235,1.58,.106,.18,teak)
  pane(u,2.035,.201,1.38,.103,teak)
  for(let j=0;j<4;j++){
   const a=u+(j-1.5)*.303
   pane(a,2.18,.212,.164,.23,[brass,marine?cream:0xf15a37,0x51aba6,0xe9c789][j])
   pane(a,2.32,.213,.078,.061,cream)
  }
  // Horizontal boards and two framed windows down the long side.
  for(let i=0;i<11;i++)g.box(x+d*2.401,1.32+i*.24,-31.51,.03,.025,6.27,marine?0x225469:0x933e29)
  for(const z of [-30.1,-32.72]){
   g.box(x+d*2.44,2.53,z,.085,1.29,1.72,cream)
   for(const k of sides)g.box(x+d*2.5,2.53,z+k*.396,.068,1.09,.707,ink)
   g.box(x+d*2.56,2.73,z,.071,.06,1.6,cream)
   g.box(x+d*2.53,1.91,z,.22,.115,1.87,teak)
  }
 }
 block(0,2.03,.215,1.13,1.86,.12,teak)
 pane(0,2.02,.279,.96,1.76,coat)
 pane(0,2.32,.292,.767,.889,ink,0x468297)
 pane(0,2.32,.3,.77,.039,cream)
 pane(0,2.32,.3,.037,.89,cream)
 pane(0,1.51,.286,.714,.437,marine?ink:0x8d3528)
 block(.37,1.85,.33,.071,.22,.097,brass)
 block(0,1.17,.42,1.19,.14,.41,teak)
 block(0,2.997,.279,2.47,.484,.135,ink)
 for(const d of sides){
  pane(0,3+d*.21,.353,2.45,.038,brass)
  for(const k of sides)pane(.8*d,3+.052*k,.354,.62,.04,cream)
 }
 emblem(0,3,.38,marine?1:0,.63)
}

export function marketCounter(g,x,z,w,front,kind){
 const {block,pane,emblem,pt}=facade(g,x,z,front)
 // Slatted fronts with enamel signs, ice trays, produce and price cards.
 for(let j=0;j<5;j++)pane(0,1.21+j*.169,.577,w,.035,teak)
 for(const d of sides){
  block(d*(w*.5-.15),1.57,.58,.132,.87,.099,teak)
  const u=d*(w*.5-.29)
  block(u,2.94,.83,.04,.39,.04,iron)
  g.ball(...pt(u,2.752,.83),.129,.206,.129,kind===0?0xffb74f:0xf56231,0,0,0,7)
  for(const k of sides)block(u,2.755+k*.17,.83,.173,.054,.157,iron)
 }
 block(0,1.59,.625,1.21,.66,.092,cream)
 pane(0,1.59,.679,1.099,.54,ink)
 emblem(0,1.59,.709,kind,.614)
 for(let j=-1;j<=1;j++){
  const u=j*w*.28
  block(u,2.15,.321,w*.26,.12,.611,0x965937)
  block(u,2.221,.33,w*.247,.05,.55,cream)
  for(let k=-1;k<=1;k++){
   const a=u+k*w*.074
   if(kind===0){
    g.ball(...pt(a,2.296,.32),.093,.088,.241,j===0?0xf27c47:0x6bafbc,0,.19,0,7)
    g.tri(pt(a,2.3,.17),pt(a-.119,2.31,.019),pt(a+.083,2.31,.006),iron)
   }else{
    g.ball(...pt(a,2.298,.36),.137,.136,.153,[0xee5728,0xffb929,0x87ae34][j+1],0,0,0,7)
   }
  }
  pane(u+.21,2.19,.64,.28,.14,brass)
 }
}

export function pierFace(g,x,z,w,front){
 const {block,pane}=facade(g,x,z,front)
 block(0,1.049,.031,w,.104,.124,0xe8b574)
 for(let j=0;j<3;j++)pane(0,.709+.122*j,.012,w,.025,0x51322c)
 for(const d of sides){
  for(const u of [w*.208,w*.396]){
   if(x===36&&d===1&&u<w*.3)continue // clock base
   block(d*u,.862,.041,.23,.438,.085,iron)
   for(const k of sides)pane(d*u,.858+k*.117,.086,.063,.063,brass)
  }
 }
}

// Flush masonry faces follow the existing collision walls. The central
// spans are lintels, so courses end above the chevrons at both tunnel mouths.
export function seaWall(g,front){
 const z=front===1?-34:-48
 const {pane}=facade(g,0,z,front)
 for(const [left,right] of [[5,13.6],[18.4,26.9],[31.9,43]]){
  const count=Math.ceil((right-left)/1.46),w=(right-left)/count
  for(let k=0;k<count;k++){
   const x=left+(k+.5)*w
   pane(x,.084,.023,w-.024,.57,0x284b45,0x446461)
   pane(x,.633,.024,w-.026,.486,0x4d6364,[0x8b9c96,0x869692,0x809698][k%3])
   pane(x,1.06,.029,w-.026,.272,0xa6967d,cream)
  }
 }
 for(const x of [16,29.4]){
  pane(x,.826,.021,4.7,.094,iron)
  for(const d of sides){
   pane(x+d*1.96,.79,.04,.41,.27,ink)
   pane(x+d*1.96,.79,.047,.28,.129,brass)
  }
 }
}
