// Working waterfront, built in metres. Z increases towards the ferry landing.
// Only fixed masonry and low fittings go in the swimmers' contact grid.
// Each board has its own resting position, paint and (where present) owner.
export const moorings=[
 {name:'Cove',x:1.75,z:5.84,paint:0xff682d},
 {name:'Market',x:15.5,z:-10.07,paint:0x36d2c7,owner:[15.5,1.09,-12.45]},
 {name:'Rescue',x:28.25,z:-10.03,paint:0xf94551,owner:[28.25,1.09,-12.51]},
 {name:'Village',x:-46.58,z:-22,paint:0x6ca2f7,owner:[-48.7,.71,-22,Math.PI/2]},
 {name:'Lagoon',x:37,z:41.4,paint:0xf77bb8,owner:[37,.36,38.9],raft:true},
 {name:'Arch',x:59,z:-13.6,paint:0x90e678,owner:[59,.36,-16.1],raft:true},
 {name:'Strait',x:7,z:-89,paint:0xf65b35,owner:[7,.36,-91.5],raft:true},
 {name:'Keys',x:-6,z:87,paint:0x36c99f,owner:[-6,.36,84.5],raft:true}
]
export function waterfront({floor,footing,Shape,group,scene,coast,tint,beam,hoop,T,relics,splash}){
 const {sin,cos,PI,abs,hypot}=Math
 const white=0xfff3d4,iron=0x243f4a,glass=0x245068,slate=0x335062,wood=0x824826,
       navy=0x144862,red=0xda4930,teal=0x267f80,gold=0xffb641,black=0x182932
 const walls=new Shape(),rims=new Shape(),shops=new Shape(),station=new Shape()
 const top=1.09,sites=[]
 function block(g,x,y,z,w,h,l,c,rx=0){
  g.geom(new T.BoxGeometry(w,h,l),x,y,z,c,rx)
 }
 function ring(g,x,y,z,r){
  hoop(g,x,y,z,r,0xfc6034)
  for(let i=0;i<4;i++)g.box(x+r*cos(i*PI/2),y+r*sin(i*PI/2),z,.55*r,.36*r,.51*r,white,0,i*PI/2)
 }
 function quay(g,x,w,front){
  const z=front-5
  // Stepped masonry courses and ribbed buttresses descend to bedrock.
  // Draw the facade in the permanent wall batch, independent of the shops.
  for(let side of [-1,1]){
   const Z=z+side*5
   for(let j=0;j<w;j+=2){
    const X=x-w/2+j+1
    const bed=Math.min(-1,floor(X,Z),floor(X-1,Z),floor(X+1,Z))-.85
    walls.box(X,(bed+.95)/2,Z-side*.27,2,.95-bed,.54,0x465d60)
    for(let y=-.38,k=0;y>bed;y-=.94,k++){
     const shade=[0x516c6d,0x607982,0x536e77,0x6b8282][(j/2+k)%4]
     walls.box(X,y-.47,Z,1.97,.91,.108,k?shade:0x3b5a4a)
    }
    if(j%4===0)footing(walls,X,Z,-.31,.236)
   }
   // Return walls face the canal. Leave the navigation channel clear.
   const X=x+side*w/2
   for(let j=-4;j<=4;j+=2){
    const bed=Math.min(-1,floor(X,z+j-1),floor(X,z+j),floor(X,z+j+1))-.92
    walls.box(X-side*.25,(bed+.95)/2,z+j,.5,.95-bed,2,0x546f75)
    for(let y=-.5;y>bed;y-=1.48)walls.box(X,y,z+j,.16,.126,2,0x3e5456)
    footing(walls,X-side*.07,z+j,-.32,.15)
   }
  }
  walls.box(x,.7,z,w,.5,10,0x84949a)
  walls.box(x,1,z,w+.08,.18,10.08,0xc6b9a2)
  for(let d of [-1,1]){
   const face=z+d*5
   for(let j=0;j<3;j++)for(let i=0;i<w;i++){
    const a=x-w/2+i+.5
    g.box(a,.067+j*.342,face,.975,.324,.026,tint([0x485f5c,0x82949a,0xb0b0a5][j],.9+.13*sin(i*23+j*4)))
   }
   g.box(x,-.256,face,w,.34,.024,0x435950)
   for(let i=1;i<w;i+=3){
    const b=x-w/2+i
    g.pole(b,1.195,face-d*.35,.086,.216,iron)
    g.pole(b,1.313,face-d*.35,.126,.049,iron)
    if(d>0){
     rims.box(b,.435,face+.097,.23,1.28,.19,0x414145)
     rims.box(b,.69,face+.198,.225,.072,.02,gold)
     if(i%2)hoop(rims,b,.48,face+.24,.314,black)
    }
   }
   for(let j=0;j<3;j++)g.box(x+d*w*.5,.18+j*.29,z,.03,.26,9.99,[0x556c6d,0x8d9491,0xa5aa9e][j])
  }
  for(let i=-1;i<=1;i+=2){
   const a=x+i*(w*.5-.5)
   g.pole(a,2.54,front-1.45,.047,2.9,iron)
   g.pole(a,3.94,front-1.45,.143,.39,0xffeab0,.19,6)
   g.pole(a,4.21,front-1.45,.277,.159,iron,.05,6)
  }
 }
 function window(g,x,y,z,w,h,face=1,trim=white){
  g.box(x,y,z,w+.135,h+.145,.109,trim)
  g.box(x,y,z+face*.068,w,h,.042,glass)
  g.box(x,y+.29*h,z+face*.095,w,.165*h,.016,0x57909f)
  g.box(x,y,z+face*.119,.048,h,.048,trim)
  g.box(x,y-.5*h,z+face*.095,w+.248,.092,.215,trim)
 }
 function roof(g,x,y,z,w,d,color){
  const slope=.406,H=d*.5*Math.tan(slope)
  for(let a of [-1,1]){
   block(g,x,y+H*.5,z+a*d*.25,w,.155,d*.5/cos(slope),color,slope*a)
   g.box(x,y-.065,z+a*d*.5,w+.05,.161,.10,iron)
   for(let i=-w*.5+.21;i<w*.5;i+=.454)
    block(g,x+i,y+H*.5+.085,z+a*d*.25,.032,.049,d*.503/cos(slope),tint(color,1.31),slope*a)
   const b=x+a*(w*.5-.32)
   g.tri([b,y-.13,z-d*.5],[b,y+H,z],[b,y-.13,z+d*.5],0x9c7654)
  }
  g.box(x,y+H+.049,z,w+.07,.147,.15,slate)
 }
 function rail(g,x,y,z,w){
  for(let h of [.38,.847])g.box(x,y+h,z,w,.046,.055,white)
  for(let i=0;i<=8;i++)g.box(x+w*(i/8-.5),y+.44,z,.048,.86,.046,white)
 }
 function flat(g,x,y,z,w,d){
  g.box(x,y,z,w+.4,.22,d+.4,0xf8e3be)
  g.box(x,y+.174,z,w+.35,.14,d+.35,slate)
  g.box(x-.15*w,y+.61,z,.31*w,.8,1.19,0xada99d)
  for(let n=0;n<5;n++)g.box(x-.15*w,y+.38+.09*n,z+.61,.26*w,.044,.05,slate)
  const a=x+w*.3
  g.pole(a,y+1.12,z,.025,1.95,iron)
  g.box(a,y+1.83,z,1.33,.03,.036,iron)
  for(let j=-2;j<3;j++)g.box(a+j*.247,y+1.84,z,.023,.023,.85,iron)
 }
 function fishSign(g,x,y,z,w){
  g.box(x,y,z,w,1,.13,navy)
  g.box(x,y+.476,z,w,.07,.174,gold)
  g.ball(x+.1,y,z+.072,.531,.243,.057,white,0,0,.05)
  g.tri([x-.28,y,z+.114],[x-.77,y+.273,z+.114],[x-.77,y-.285,z+.114],white)
  g.ball(x+.417,y+.06,z+.123,.049,.049,.018,navy)
  for(let d of [-1,1])for(let i=0;i<2;i++)
   g.box(x+d*(w*.24+.45),y+.086-i*.17,z+.077,w*.48-1.99,.036,.032,0x61d3cc)
 }
 function market(){
  let g=shops
  quay(g,12,16,-12)
  const face=-15.7
  for(let i=0;i<3;i++){
   const x=6.78+i*5.22,w=5.12,h=[6.13,8.16,5.73][i],c=[0xefc485,0xf6e5c9,0x9ecabb][i]
   const shell=i<2?new Shape():walls
   g=i<2?new Shape():shops
   const cap=i<2?new Shape():g
   shell.box(x,(h+top)/2,face-2.846,w,h-top,5.69,c)
   g.box(x,2.49,face,w-.18,2.79,.121,0x4f382c)
   for(let d of [-1,1]){
    g.box(x+d*(w*.5-.155),h*.5+.5,face+.06,.156,h-1,.21,wood)
    g.box(x+d*1.29,2.32,face+.069,2,2.39,.15,0x233b41)
    g.box(x+d*1.29,2.88,face+.161,2,.12,.061,wood)
    for(let f of [1,-1]){
     const z=f<0?face-5.69:face
     window(g,x+d*1.15,4.95,z,1.58,1.09,f)
     if(i===1)window(g,x+d*1.15,6.95,z,1.6,1.07,f)
     if(f<0)window(g,x+d*1.15,2.45,z,1.49,1.91,-1,wood)
    }
   }
   if(i===1){
    flat(cap,x,h,face-2.846,w,5.69)
    g.box(x,6.23,face+.43,w,.139,.97,white)
    rail(g,x,6.3,face+.904,w)
    fishSign(g,x,4.31,face+1.66,4.66)
   }else roof(cap,x,h,face-2.846,w+.14,6.41,i?0x2d6363:slate)
   for(let j=0;j<11;j++){
    const a=x+(j-5)*.463,c=j%2===1?white:[0xe45636,0x2d8e95,0xe59d3d][i]
    block(g,a,3.592,face+.874,.467,.10,1.928,c,.295)
    g.box(a,3.208,face+1.794,.467,.21,.071,c)
    g.ball(a,3.12,face+1.794,.232,.08,.042,c,0,0,0,7)
   }
   for(let d of [-1,1]){
    const a=x+2.39*d
    g.pole(a,2.22,face+1.71,.055,2.26,wood,undefined,6)
    g.ball(a,2.945,face+1.85,.165,.261,.165,red)
    for(let k of [-1,1])g.pole(a,2.945+k*.23,face+1.85,.114,.064,iron)
   }
   // Ice trays, striped fish, yellow price cards and stacks of return crates.
   const z=face+1.593
   g.box(x,1.505,z,3.48,.805,.81,0x975c38)
   for(let j=0;j<5;j++)g.box(x,1.29+j*.145,z+.412,3.48,.029,.023,0x714325)
   for(let j=-1;j<=1;j++){
    const a=x+1.13*j
    g.box(a,1.96,z,1.046,.165,.691,0xacc1ba)
    g.box(a,2.043,z,.977,.04,.63,white)
    for(let k=-1;k<=1;k++){
     const X=a+.282*k
     g.ball(X,2.084,z,.091,.067,.218,j===0?0xff8852:0x7eafb7,0,.24,0,6)
     g.tri([X-.028,2.11,z-.128],[X-.163,2.1,z-.29],[X+.04,2.1,z-.3],slate)
    }
    g.box(a+.28,2.007,z+.35,.297,.14,.019,gold)
   }
   if(i<2){
    // Brickwork split from the awning to the windows above the stall.
    const X=x+1.96,Z=face+.08
    beam(g,[X,3.59,Z],[X-.22,4.06,Z],.038,wood)
    beam(g,[X-.22,4.06,Z],[X+.12,4.52,Z],.031,wood)
    beam(g,[X+.12,4.52,Z],[X-.16,5.4,Z],.026,wood)
    if(!i)g.box(4.202,4.69,-18.52,.05,1.4,5.28,glass)
    // A collapsed market leaves masonry on the quay behind the ladder.
    const debris=[]
    for(let row=0;row<3;row++){
     const slab=new Shape()
     for(let k=0;k<20;k++){
      const a=k*2.4+row,b=x+((k%5)-2)*.9+.13*sin(a)
      const Z=face+.96-Math.floor(k/5)*1.43+.24*cos(a)
      slab.box(b,top+.49+.36*row+.11*sin(a),Z,.91,.48,1.48,k%5?c:wood,.32*cos(a),.32*sin(a))
      if(k%3===0)slab.box(b,top+.7+.36*row,Z,.22,.14,1.54,slate,a)
     }
     debris.push(slab)
    }
    sites.push(relics.register(i?'hall':'stall',i?'Market Hall':'West Fish Shop',x,-11.978,[shell,g,cap,...debris],i?'tall':'shop'))
   }
  }
  g=shops
  for(let d of [1]){
   let a=12+d*7.798
   for(let k=0;k<3;k++){
    const z=-16.58-k*1.928
    g.box(a,4.69,z,.055,1.34,1.31,white)
    g.box(a+.032*d,4.69,z,.04,1.23,1.19,glass)
   }
  }
  for(let i=0;i<3;i++)for(let j=0;j<=i%3;j++){
   const x=4.58+5.18*i,y=1.286+.382*j
   g.box(x,y,-13.797,.709,.36,.54,teal)
   for(let b of [-1,1])g.box(x,y+.136*b,-13.797,.731,.043,.562,0x5abbac)
  }
 }
 function rescueHouse(){
  const g=station
  quay(g,31,10,-12)
  const z=-15.44
  // Lookout tower, wraparound glazing, radio mast and a white rescue cross.
  walls.box(33.48,4.615,-18.32,4.08,7.05,5.77,0xb54632)
  g.box(33.48,8.18,-18.32,4.8,.31,6.26,white)
  g.box(33.48,9.01,-18.32,4.38,1.43,5.96,glass)
  for(let d of [-1,1]){
   for(let i=-2;i<3;i++){
    g.box(33.48+i*1.063,9.02,-18.32+2.99*d,.081,1.51,.09,white)
    g.box(33.48+2.215*d,9.02,-18.32+1.435*i,.065,1.51,.092,white)
   }
   g.box(33.48+1.925*d,4.61,z+.049,.205,7.02,.141,white)
   g.box(33.48,5.5,z+.056,d<0?2.45:.708,d>0?2.45:.708,.19,white)
  }
  g.box(33.48,7.87,z+.535,4.87,.17,1.29,white)
  rail(g,33.48,7.934,z+1.076,4.72)
  g.box(33.48,9.74,-18.32,4.94,.24,6.44,white)
  g.box(33.48,9.96,-18.32,4.82,.23,6.28,red)
  g.pole(33.67,11.74,-18.5,.076,3.62,white,.031)
  for(let j=0;j<4;j++)g.box(33.67,11.17+j*.45,-18.5,1.55-.261*j,.048,.046,iron)
  g.ball(33.67,13.56,-18.5,.112,.126,.112,red)
  g.box(33.48,2.352,z+.081,1.499,2.544,.208,white)
  g.box(33.48,2.29,z+.19,1.245,2.438,.056,navy)
  window(g,33.48,2.77,z+.215,.838,.761)
  g.box(33.89,2.19,z+.31,.111,.066,.12,gold)
  ring(g,34.962,2.445,z+.139,.368)
  // Boat shed and folding shutters.
  walls.box(29.015,3.166,-18.414,4.835,4.152,5.945,red)
  roof(g,29.015,5.283,-18.414,5.19,6.86,0x9b4934)
  g.box(29.015,2.807,z,4.34,3.442,.188,iron)
  for(let i=0;i<15;i++)g.box(29.015,1.24+i*.213,z+.134,4.127,.199,.09,i===10?glass:0xe2dfc9)
  for(let i=-1;i<2;i++)g.box(29.015+1.547*i,3.37,z+.19,.119,.21,.042,white)
  for(let a of [-1,1])g.box(29.015+a*2.249,2.853,z+.089,.204,3.57,.236,white)
  for(let i=0;i<4;i++)window(g,27.71+2.22*i,3.07,-21.39,1.53,1.32,-1)
  for(let i=0;i<5;i++)g.box(29,1.101,-14.86+i*.575,4.249,.012,.14,white)
  for(let x of [27.32,31.43,35.55]){
   g.pole(x,1.46,-12.591,.09,.766,red)
   g.pole(x,1.61,-12.591,.096,.144,white)
  }
  // A dockside emergency ladder reaching below the tide.
  const bars=new Shape()
  for(let d of [-1,1])bars.pole(33.64+.303*d,.32,-11.72,.041,2.916,white)
  for(let j=0;j<10;j++)bars.box(33.64,-1+j*.282,-11.72,.67,.049,.05,white)
  coast.add(bars,'ladder');bars.mesh().userData.island=true
 }
 function span(x){
  const t=(x-23)/5.6
  return top+1.91*(1-t*t)
 }
 function footbridge(z,north){
  // The arch is open down to the seabed, even for the patrol launch.
  const halves=Array.from({length:6},()=>new Shape()),paint=north?teal:red
  const x=north?25.62:20.38
  // A full-height abutment carries each end of the walkway.
  for(const [i,X] of [20.38,25.62].entries()){
   const half=halves[i]
   half.box(X,.25,z,.76,3.24,1.53,0xaa9780)
   for(const d of [-1,1])footing(half,X,z+d*.43,-1.24,.29)
   for(let y=-1.63;y>floor(X,z)+.6;y-=2.65)half.box(X,y,z,.72,.18,1.6,iron)
   half.box(X,1.75,z,.85,.29,1.58,iron)
  }
  for(let i=0;i<24;i++){
   const g=halves[i<6?0:i>=18?1:2+Math.floor((i-6)/3)]
   const a=17.4+11.2*i/24,b=a+11.2/24,y=span(a),h=span(b)
   const w=hypot(b-a,h-y),r=Math.atan2(h-y,b-a)
   g.box((a+b)*.5,(y+h)*.5-.1,z,w+.028,.195,1.38,0xbc8050,0,r)
   for(let d of [-1,1]){
    const face=z+.68*d
    g.box((a+b)*.5,(y+h)*.5-.231,face,w+.045,.237,.098,0xab3622,0,r)
    for(let k of [.43,.859])g.box((a+b)*.5,(y+h)*.5+k,face,w+.023,.074,.086,paint,0,r)
    if(i%2===0)g.box(a,y+.39,face,.083,1.054,.085,paint)
    if(i%4===0){
     g.pole(a,y+.997,face,.094,.21,iron,.044,6)
     if(i===8||i===16){
      g.pole(a,y+1.234,face,.115,.361,0xffdf8e,.14,6)
      g.pole(a,y+1.46,face,.212,.116,iron,.034,6)
     }
    }
   }
  }
  for(let d of [-1,1])for(let f of [-1,1]){
   const g=halves[d<0?0:1]
   const a=23+5.6*d
   g.box(a,top+.406,z+.68*f,.164,1.098,.173,red)
   g.pole(a,top+1.04,z+.68*f,.136,.161,iron,.047,6)
  }
  if(north)[halves[0],halves[1]]=[halves[1],halves[0]]
  sites.push(relics.register(north?'north':'arch',north?'North Bridge':'Canal Bridge',x,z+.765,halves,'span'))
 }
 market();rescueHouse();footbridge(-13.31,false);footbridge(-20.4,true)
 coast.add(walls,'office');coast.add(rims,'tire')
 for(const g of [walls,rims,shops,station])g.mesh().userData.island=true

 // Each person has a small animated skeleton. A vendor will wave back when
 // called. A knock against nearby wood or masonry makes them jump instead.
 const cast=[]
 function person(x,y,z,coat,style,turn=0,walk=0){
  const body=group(scene,x,y,z),g=new Shape(),j=cast.length
  const skin=[0xecad76,0xae6951,0xffc594,0xcf906c][j%4],hair=style==='elder'||style==='mender'?0xd6d6cc:[0x382829,0x603d30,0x26252b][j%3]
  const pants=[0x385870,0x2f353c,0x504844][j%3],hat=style==='angler'?0xedb755:style==='crew'?red:white
  body.rotation.y=turn
  g.ball(0,.899,0,.202,.132,.123,pants)
  // Jacket, zip and collar.
  g.grid(10,5,(u,v,i,k)=>{
   const a=u*2*PI,w=[.188,.196,.167,.215,.19,.078][k]
   return [w*sin(a),[.853,.913,1.078,1.325,1.389,1.427][k],w*.668*cos(a),
    tint(k===0||k===4&&style==='crew'?style==='crew'?gold:navy:coat,.841+.12*cos(a)+.138*v)]
  })
  g.box(0,1.128,.12,.017,.531,.031,white)
  // Jacket seams, folded lapels and a small chest pocket.
  for(const d of [-1,1]){
   g.tri([0,1.302,.15],[.105*d,1.386,.098],[.056*d,1.418,.068],white)
   g.box(d*.056,1.629,.138,.051,.009,.01,hair,0,d*.12)
   g.box(.018*d,1.525,.137,.04,.007,.008,0x873e36,0,d*.22)
  }
  g.box(-.089,1.24,.123,.094,.013,.015,style==='crew'?gold:white)
  g.pole(0,1.441,0,.07,.142,skin,.077,7)
  g.ball(0,1.58,.012,.126,.152,.131,skin,0,0,0,9)
  g.ball(0,1.657,-.012,.138,.113,.138,hair,.21,0,0,9)
  g.ball(0,1.562,.139,.023,.027,.023,skin,0,0,0,6)
  for(let d of [-1,1]){
   g.ball(d*.119,1.563,0,.026,.04,.03,skin,0,0,0,6)
   g.ball(d*.054,1.592,.13,.013,.018,.011,black,0,0,0,6)
  }
  if(style==='elder'){
   g.ball(0,1.682,-.022,.148,.09,.144,hair)
   g.ball(0,1.704,-.145,.081,.083,.08,hair)
   g.box(0,1.089,0,.4,.138,.264,0xc44939)
   g.box(0,1.29,.137,.041,.29,.032,white,0,.47)
  }else if(style==='traveller'){
   g.ball(0,1.629,-.15,.086,.079,.096,hair)
   g.box(0,1.164,-.171,.29,.392,.143,0x265462)
   for(let d of [-1,1])g.box(.133*d,1.248,.087,.039,.297,.068,0x536164)
   g.box(.207,1.213,-.029,.144,.125,.07,white)
  }else{
   g.pole(0,1.702,.012,.149,.121,hat,.115,9)
   if(style==='angler'){
    g.pole(0,1.669,.017,.226,.029,hat,.207,11)
    g.pole(0,1.692,.011,.152,.026,wood)
   }else g.ball(0,1.668,.12,.134,.018,.095,hat)
  }
  if(style==='seller'){
   g.box(0,1.016,.128,.336,.558,.033,white)
   g.box(0,1.011,.15,.231,.091,.025,red)
  }
  g.mesh(body)
  const legs=[],arms=[]
  for(let d of [-1,1]){
   const leg=group(body,d*.097,.877,0),l=new Shape()
   l.pole(0,-.199,0,.081,.475,pants,.092,7)
   l.pole(0,-.579,.004,.069,.394,pants,.079,7)
   l.ball(0,-.805,.046,.077,.066,.149,black,0,0,0,7)
   l.mesh(leg);legs.push(leg)
   const arm=group(body,d*.204,1.321,0),a=new Shape()
   a.ball(.024*d,-.124,0,.077,.207,.079,coat,0,0,.144*d,8)
   const hand=style==='angler'?[.015*d,-.328,.244]:[.045*d,-.542,.094]
   beam(a,[.046*d,-.266,0],hand,.059,coat)
   a.ball(...hand,.057,.08,.053,skin,0,0,0,7)
   if(style==='angler'&&d>0){
    beam(a,[0,-.373,.063],[.159,.592,2.196],.015,iron)
    beam(a,[.159,.592,2.196],[.159,-2.689,2.296],.004,0xc7dfe2)
    a.ball(.159,-2.473,2.296,.045,.078,.045,red)
    a.ball(.011,-.387,.209,.042,.065,.051,iron)
   }
   a.mesh(arm);arms.push(arm)
  }
  body.scale.setScalar(.94+(j%3)*.034)
  const person={x,y,z,body,arms,legs,walk,turn,style,j,jump:-10,reaction:-20,busy:0}
  cast.push(person)
  return person
 }
 person(-1.179,1.238,-6.813,gold,'angler',.136)
 person(.997,1.238,-7.77,0xea694d,'traveller',-.61)
 person(-5.17,1.238,-7.597,teal,'traveller',.24)
 person(-13.26,1.238,-7.67,0x397e99,'crew',0,1.39)
 for(let i=0;i<3;i++){
  const vendor=person(6.51+i*5.22,top,-14.861,[navy,red,teal][i],'seller',i*.14-.1)
  if(i<2)rescueRoute(vendor,sites[i])
 }
 person(10.35,top,-12.817,0x489ab8,'traveller',0,5.37)
 for(const site of sites.slice(2)){
  const walker=person(23,span(23),site.z-.765,site.id==='arch'?gold:red,'bridge',0,1.85)
  rescueRoute(walker,site)
 }
 person(33.52,7.95,-14.829,red,'crew',-.19)
 person(31.83,top,-13.597,red,'crew',-.67)
 const owners=moorings.map((spot,id)=>{
  if(!spot.owner)return null
  const [x,y,z,turn=0]=spot.owner
  if(spot.raft){
   const dock=new Shape()
   dock.box(x,.055,z,2.53,.435,1.87,iron)
   for(let j=0;j<12;j++)dock.box(x+j*.211-1.16,.315,z,.194,.09,1.91,j%2?0xb97644:0xce9051)
   for(const d of [-1,1]){
    dock.pole(x+1.13*d,.43,z-.72,.083,.66,white)
    dock.box(x,.11,z+.94*d,2.54,.128,.043,spot.paint)
   }
   dock.pole(x-1.05,1.28,z-.72,.025,1.925,white)
   for(const d of [-1,1])dock.tri([x-1.05,2.18,z-.72],[x-1.05,1.77,z-.72],[x-.32,2.03,z-.72+d*.08],spot.paint)
   coast.add(dock,'wood');dock.mesh().userData.island=true
  }
  const owner=person(x,y,z,spot.paint,'surfer',turn)
  owner.board=id;return owner
 })
 // Append residents so saved encounters at older docks keep their ids.
 person(24.95,1.11,-56.54,red,'operator',PI)
 person(10,1.11,-51.94,teal,'seller',PI)
 person(7.12,1.11,-52.5,gold,'angler',PI+.33)
 person(34.14,1.11,-52.52,navy,'traveller',PI)
 person(29.05,1.195,-47.68,gold,'traveller',PI,1.64)
 person(15.6,1.195,-47.53,red,'crew',PI,1.07)
 person(22,1.11,-28.14,gold,'traveller',0,1.72)
 const actions={
  mender:['Talk to Ren','Mind my nets.'],
  elder:['Talk to Hana','Welcome back.'],
  operator:['Spin the wheel','One express ride coming up!'],
  traveller:['Pose for a photo','Hold still, little star!'],
  angler:['Splash the angler','That was my good hat!'],
  seller:['Beg for a snack','Fresh sardines for my best customer!'],
  crew:['Salute the crew','Permission to float granted!'],
  bridge:['Wave up at the bridge','Look, an otter!'],
  surfer:['Distract the surfer','Wait, is that a pup?']
 }
 function nearby(p,t){
  if(p.y<-.14)return null
  let best=null,range=4.9
  for(const a of cast){
   const q=a.body.position
   if(a.fall||a.busy>t||q.y>4.5)continue
   const d=hypot(q.x-p.x,q.z-p.z)
   if(d<range){range=d;best=a}
  }
  return best
 }
 function react(a,t,theft=false){
  a.reaction=t;a.last=t;a.leap=null;a.splashed=false;a.busy=t+9;a.theft=theft
  if(theft||a.style==='angler')a.jump=t
  if(a.style==='surfer')a.distracted=theft?0:t+8
  return actions[a.style][1]
 }
 const startle=(p,t)=>{
  for(const a of cast)if(hypot(a.body.position.x-p.x,a.z-p.z)<6)a.jump=t
 }
 // Run along the quay, or swim a short loop out from a floating platform.
 // A distracted owner never starts a pursuit.
 function chase(a,t,pos){
  const {x,y,z,body,arms,legs,board}=a
  const raft=moorings[board].raft,age=t-a.reaction
  const dt=Math.max(0,Math.min(.1,t-a.last))
  a.last=t
  const bound=(v,lo,hi)=>Math.max(lo,Math.min(hi,v))
  const ease=v=>{v=bound(v,0,1);return v*v*(3-2*v)}
  const returning=age>4.5
  const loc=body.position
  let tx=x,tz=z
  // Wait until the board clears the landing zone before jumping.
  if(raft&&!a.leap&&age>.37&&age<3.45&&hypot(pos.x-x,pos.z-z)>4.45)a.leap=t
  const airborne=a.leap?t-a.leap:0
  if(!returning&&age>.37&&(!raft||a.leap)){
   if(raft){
    const dx=pos.x-x,dz=Math.max(0,pos.z-z)
    const length=hypot(dx,dz)||1
    const radius=bound(length-2.45,0,6.4)
    tx=x+radius*dx/length;tz=z+Math.max(1.75,radius*dz/length)
    if(airborne<.71)tx=x
   }else if(board===3)tz=bound(pos.z,z-5.7,z+5.7)
   else tx=board===1?bound(pos.x,6,19.4):bound(pos.x,26.6,35.3)
  }
  const dx=tx-loc.x,dz=tz-loc.z,d=hypot(dx,dz)
  const stride=Math.min(d,dt*(raft?2.53:3.65))
  const swim=raft?ease((airborne-.32)/.43)*ease((loc.z-z-.75)/.95):0
  const turn=d>.2?Math.atan2(dx,dz):returning?a.turn:Math.atan2(pos.x-loc.x,pos.z-loc.z)
  body.rotation.order='YXZ'
  const delta=turn-body.rotation.y
  body.rotation.y+=Math.atan2(sin(delta),cos(delta))*(1-Math.exp(-dt*12))
  if(d>.001){
   const nx=loc.x+stride*dx/d,nz=loc.z+stride*dz/d
   if(!raft||returning||nz-z<1.45||!coast.nearest(new T.Vector3(nx,-.28,nz),.52)){
    loc.x=nx;loc.z=nz
   }
  }
  const run=Math.min(1,d*4),beat=age*(raft?7:13)
  const wave=!returning?1-run:0
  const hop=raft?Math.sin(PI*bound(airborne/.69,0,1))*.31:.11*Math.abs(Math.sin(beat))*run
  loc.y=y+hop+swim*(-y-.56+.055*sin(beat))+.16*sin(PI*bound(age/.39,0,1))
  body.rotation.x=swim*1.11+.14*run*(1-swim)
  body.rotation.z=.08*sin(beat)*run
  for(let i=0;i<2;i++){
   const sign=i?1:-1
   legs[i].rotation.x=sign*sin(beat)*(.72-.42*swim)*run
   arms[i].rotation.x=-sign*sin(beat)*run*1.04-.5*swim
   arms[i].rotation.z=sign*(.12+wave*(2.29+.39*cos(11*age))+swim*.44)
  }
  if(returning&&d<.02){
   loc.set(x,y,z);body.rotation.set(0,a.turn,0)
   for(const leg of legs)leg.rotation.x=0
   a.theft=false;a.busy=t
  }
 }
 // A pedestrian pitches forward, hits the water, then swims to a fixed
 // shoreline ladder. The landing is also the safe pose for a loaded wreck.
 function rescueRoute(a,site){
  const span=site.style==='span',east=site.id==='north'
  const edge=span?(east?26:20):site.x+1.02
  const along=span?(east?-17.65:-15.82):-12
  const dx=span?(east?-1:1):0,dz=span?0:1
  const ladder=new Shape()
  const axis=(side,out,y)=>[edge+dx*out+dz*side,y,along+dz*out+dx*side]
  for(const d of [-1,1])beam(ladder,axis(.26*d,.13,-.82),axis(.26*d,.13,1.47),.037,gold)
  for(let i=0;i<8;i++)beam(ladder,axis(-.26,.13,-.62+i*.27),axis(.26,.13,-.62+i*.27),.026,white)
  coast.add(ladder,'ladder');ladder.mesh().userData.island=true
  a.site=site
  a.rung=axis(0,.43,0)
  a.safe=axis(0,-.68,top)
  if(site.count>=relics.knockGoal)land(a)
 }
 function land(a){
  a.body.position.set(...a.safe)
  a.x=a.safe[0];a.y=top;a.z=a.safe[2];a.walk=0
  a.style='traveller';a.turn=0;a.body.rotation.set(0,0,0)
  for(const limb of a.legs.concat(a.arms))limb.rotation.set(0,0,0)
  a.site=null;a.fall=null
 }
 const sat=v=>Math.max(0,Math.min(1,v))
 function tumble(a,t){
  const {site,body,legs,arms,rung,safe}=a
  const start=a.fall??= {at:site.at,x:body.position.x,y:body.position.y,z:body.position.z}
  const u=t-start.at,span=site.style==='span'
  const flight=span?.88:1.12
  const x=span?23+(start.x-23)*.42:site.x-.68,z=span?start.z+1.85:-10.5
  const swimTime=Math.max(1.5,hypot(rung[0]-x,rung[2]-z)/1.62)
  const f=sat(u/flight),k=sat((u-flight)/swimTime),climb=sat((u-flight-swimTime)/1.48)
  if(climb===1){land(a);return}
  if(f===1&&!start.wet){
   start.wet=true
   splash(x,z)
  }
  const step=sat((climb-.65)/.35),swing=sin(u*10)
  const height=start.y+(-.56-start.y)*f+(span?1.5:5.6)*f*(1-f)
  body.position.set(start.x+(x-start.x)*f+(rung[0]-x)*k+(safe[0]-rung[0])*step,
   height+.056*swing*k+1.65*sat(climb/.76)+.18*sin(PI*step),
   start.z+(z-start.z)*f+(rung[2]-z)*k+(safe[2]-rung[2])*step)
  const heading=k===1?Math.atan2(safe[0]-rung[0],safe[2]-rung[2]):f<1?Math.atan2(x-start.x,z-start.z):Math.atan2(rung[0]-x,rung[2]-z)
  const turn=heading-body.rotation.y
  body.rotation.order='YXZ'
  body.rotation.y+=Math.atan2(sin(turn),cos(turn))*.37
  body.rotation.x=1.08*sat((f-.74)/.26)*(1-sat(climb*6))
  body.rotation.z=.12*swing*(1-climb)
  for(let j=0;j<2;j++){
   const d=j?1:-1
   arms[j].rotation.z=d*(f<1?2.12+.4*swing:.24)
   arms[j].rotation.x=k===1?1.97+d*.43*swing:f<1?.4:1.52+d*1.32*swing
   legs[j].rotation.x=d*.44*swing
  }
 }
 function update(t,pos,callTime){
  for(const a of cast){
   const {body,x,y,z,arms,legs,walk,style,j}=a
   const near=hypot(body.position.x-pos.x,body.position.z-pos.z)
   if(a.fall||a.site?.at!=null&&t>=a.site.at){
    body.visible=near<=48
    tumble(a,t)
    continue
   }
   if(style==='surfer'&&a.theft){
    body.visible=near<=48
    chase(a,t,pos)
    continue
   }
   if(near>48){body.visible=false;continue}
   body.visible=true
   const start=t-a.jump,hop=start>=0&&start<.58?sin(start*PI/.58):0
   const phase=t*(.99/Math.max(1,walk))+j
   let step=0
   if(walk){
    body.position.x=x+walk*sin(phase)
    step=.438*sin(phase*walk*10.5)*Math.min(1,abs(cos(phase))*5)
    body.rotation.y=Math.atan(9*cos(phase))
    for(let i=0;i<2;i++)legs[i].rotation.x=i?step:-step
   }
   const deck=style==='bridge'?span(body.position.x):y
   body.position.y=deck+.19*hop-.061*abs(step)
   const reacting=t-a.reaction<2.38,lookingAway=a.distracted>t
   const age=t-Math.max(callTime,a.reaction)-.19
   if(lookingAway)body.rotation.y=a.turn+2.42
   else if(reacting)body.rotation.y=Math.atan2(pos.x-body.position.x,pos.z-z)
   else if(!walk)body.rotation.y=a.turn
   const wave=near<16&&age>0&&age<2.39?Math.min(1,age*4,(2.39-age)*4):0
   if(style==='angler'){
    arms[1].rotation.x=arms[0].rotation.x=.014*sin(t*1.72)-.125*hop
   }else{
    arms[0].rotation.x=.022*sin(t+j)+.71*step
    arms[1].rotation.x=-arms[0].rotation.x
    arms[1].rotation.z=.09+Math.max(wave*(2.54+.28*cos(age*10)),1.41*hop)
    arms[0].rotation.z=-.079-1.43*hop
    if(reacting&&style==='crew')arms[1].rotation.z=2.76
   }
  }
 }
 return {get villagers(){return cast.filter(a=>a.style==="elder"||a.style==="mender")},elder:()=>{person(-15,.97,-87.94,0x284b73,'elder');person(-20.8,.98,-89.22,0x518679,'mender',.24)},residents:cast.filter(a=>a.safe),update,startle,nearby,react,owners,prompt:a=>a.style==='operator'&&relics.seams.some(s=>s.id.startsWith('quayWheel')&&s.count===relics.knockGoal)?'Check on operator':actions[a.style][0]}
}
