// Cedar Inlet. All positions are in metres, with the boat slip opening south.
export const joSite={x:155,z:-4.9}

const {PI,sin,cos,min,max,hypot}=Math
const cedar=0xa35435,wood=0x74412c,dark=0x472f2b,iron=0x253e48,cream=0xffe6b4
const pine=0x226464,green=0x42877c,ochre=0xe79d40,lamp=0xffde80,red=0xe25637
const ends=[-1,1]

// Shared fittings. The dark tide mark stays on the post, even between waves.
function pile(frame,trim,x,z,top,floor,r=.16){
 const bed=min(floor(x,z)-.42,-.5)
 frame.pole(x,(bed+top)/2,z,r,top-bed,wood,r,8)
 trim.pole(x,-.07,z,r+.007,.57,0x45413b,r+.007,8)
 trim.pole(x,top-.12,z,r+.014,.085,iron,r+.014,8)
 trim.pole(x,top+.014,z,r+.002,.033,0xd7a46e,r+.002,8)
}

function lantern(g,x,y,z){
 g.pole(x,y,z,.087,.211,lamp,.087,6)
 for(const d of ends)g.pole(x,y+.12*d,z,.121,.044,iron,.11,6)
 g.pole(x,y+.17,z,.13,.069,iron,.044,6)
}

function boathouse({Shape,beam,hoop,coast,floor}){
 const frame=new Shape(),trim=new Shape()
 // Finger piers around a flooded slip. Nothing spans the mouth at water level.
 for(const d of ends){
  const x=160.5+2.43*d
  frame.box(x,.54,-9.67,1.15,.31,6.5,dark)
  for(let i=0;i<23;i++)trim.box(x,.71,-12.77+i*.282,1.16,.049,.271,i%3?0xb47248:0xc28657)
  for(const z of [-12.48,-9.88,-6.67]){
   pile(frame,trim,x,z,.86,floor)
   frame.box(x,2.18,z,.231,3.06,.231,wood)
   beam(frame,[x,2.66,z],[x-d*.86,3.63,z],.102,cedar)
   if(z< -7)beam(frame,[x,2.66,z],[x,3.63,z+.9],.092,cedar)
  }
  // Light enters the slip through broad strips of clerestory glass.
  const wall=160.5+2.81*d
  frame.box(wall,2.18,-9.72,.143,3,5.81,cedar)
  for(const y of [.88,1.54,3.12,3.55])trim.box(wall,y,-9.72,.26,.107,5.85,wood)
  for(let i=0;i<4;i++){
   const z=-11.86+1.39*i
   trim.box(wall,2.36,z,.188,1.23,1.221,0x7ca9a8)
   for(const k of [-.62,0,.62])trim.box(wall,2.36,z+k,.222,1.33,.066,cream)
   for(const k of [-.61,.19,.61])trim.box(wall,2.36+k,z,.218,.059,1.303,cream)
  }
  frame.box(x,2.18,-6.8,.83,3,.17,cedar)
  for(let j=-1;j<=1;j++)trim.box(x+j*.26,2.18,-6.68,.046,2.89,.093,wood)
  trim.box(x-d*.417,2.17,-6.63,.122,3.09,.155,cream)
  trim.box(x+d*.42,2.17,-6.64,.117,3.09,.15,cream)
  trim.box(x,2.84,-6.56,.18,.33,.22,iron)
  lantern(trim,x,2.81,-6.399)
  // Ribbed verdigris roof and eave fascia.
  const pitch=-d*Math.atan(.52)
  frame.box(160.5+d*1.625,4.48,-9.73,3.69,.16,6.92,pine,0,pitch)
  for(let j=0;j<15;j++)trim.box(160.5+d*1.625,4.587,-12.99+j*.469,3.69,.067,.064,green,0,pitch)
  for(const z of [-6.262,-13.2])trim.box(160.5+d*1.625,4.472,z,3.69,.239,.105,cream,0,pitch)
  for(const z of [-6.61,-12.84]){
   frame.tri([160.5,5.32,z],[160.5,3.63,z],[160.5+d*3.25,3.63,z],cedar)
   beam(trim,[160.5,3.7,z+.062],[160.5+d*1.62,4.48,z+.062],.095,wood)
  }
  // Rolled doors and the two lower bumpers keep the entry legible from offshore.
  for(let i=0;i<3;i++)trim.box(x,1.24+i*.18,-6.58,.694,.143,.104,0xca7141)
  hoop(trim,x,.46,-6.306,.263,0x28343b)
  beam(trim,[x,.962,-6.57],[x,.58,-6.302],.027,0xc6a674)
 }
 frame.box(160.5,5.35,-9.73,.186,.19,7.041,green)
 frame.box(160.5,3.61,-6.619,5.89,.237,.279,wood)
 trim.box(160.5,3.495,-6.45,5.92,.094,.115,cream)
 trim.box(160.5,4.423,-6.509,.175,1.524,.14,wood)
 // A brass and enamel salmon weather vane above the gable.
 trim.pole(160.5,5.84,-7.02,.034,.937,iron)
 trim.ball(160.5,6.128,-7.02,.435,.142,.045,ochre,0,0,0,8)
 trim.tri([160.861,6.128,-7.02],[161.11,6.322,-7.018],[161.11,5.956,-7.018],ochre)
 trim.ball(160.21,6.157,-6.978,.034,.034,.02,iron,0,0,0,6)
 frame.box(160.5,.524,-12.435,4.85,.355,.897,wood)
 frame.box(160.5,2.213,-12.717,5.53,3.011,.243,cedar)
 for(let i=-5;i<=5;i++)trim.box(160.5+.463*i,2.161,-12.571,.081,2.878,.066,wood)
 for(const z of [-9.79,-12.274])frame.box(160.5,3.585,z,5.604,.213,.283,wood)
 // A two-tone canoe in the roof slings. A hollow hull and a pair of thwarts.
 const rib=(t,d)=>{
  const u=t*2-1
  return [160.5+.403*d*(1-u*u),2.915+.24*u**4,-9.672+2.061*u]
 }
 for(const d of ends){
  trim.grid(16,3,(t,v)=>{
   const [x,y,z]=rib(t,d)
   return [160.5+(x-160.5)*Math.sqrt(v),y+.313*(v-1),z,v>.9?cream:v>.33?red:0x9b3726]
  })
  for(const z of [-10.93,-8.42]){
   beam(trim,[160.5+d*.485,3.91,z],[160.5+d*.273,2.596,z],.026,iron)
   trim.box(160.5,2.588,z,.573,.039,.05,iron)
  }
 }
 for(const z of [-10.33,-9.02])trim.box(160.5,2.903,z,.71,.041,.132,ochre)
 // Oars and crab-pot floats hang up to dry above the old net.
 for(const d of ends){
  beam(trim,[160.5+d*1.41,1.24,-12.414],[160.5-d*1.35,2.671,-12.414],.044,cream)
  trim.ball(160.5+d*1.194,1.352,-12.399,.458,.112,.05,ochre,0,0,-d*.486,7)
 }
 for(let i=0;i<9;i++){
  const x=159.2+i*.325,y=2.72-.296*sin(i*PI/8)
  beam(trim,[x,3.536,-11.54],[x,y,-11.54],.013,dark)
  trim.pole(x,y,-11.54,.082,.225,i%3?red:ochre,.073,7)
  trim.pole(x,y+.029,-11.54,.086,.056,cream,.086,7)
 }
 // A low walk connects Jo's seat with the workshop, then the west pier.
 frame.box(155.902,.363,-8.55,4.439,.331,5.119,wood)
 for(let i=0;i<17;i++)trim.box(155.902,.545,-10.94+i*.3,4.428,.039,.286,i%3?0xb66e45:0xc2814e)
 for(const x of [153.889,157.464]){
  for(const z of [-6.192,-8.461,-10.71])pile(frame,trim,x,z,.812,floor,.126)
  beam(frame,[x,-.814,-6.192],[x+(x<155?1:-1),.335,-6.192],.083,wood)
 }
 // The field office. Warm blue siding, a sliding window and a rain hood.
 frame.box(155.751,1.729,-9.54,3.651,2.38,2.54,pine)
 for(let i=0;i<12;i++)trim.box(155.75,.677+i*.19,-9.521,3.686,.161,2.586,i%4?0x387373:green)
 for(const x of [153.91,157.58])trim.box(x,1.765,-8.18,.133,2.406,.142,cream)
 trim.box(155.191,1.956,-8.191,1.936,1.232,.119,0xf6c676)
 for(let i=-2;i<=2;i++)trim.box(155.191+i*.47,1.956,-8.116,.056,1.298,.082,cream)
 for(const y of [1.338,2.067,2.568])trim.box(155.191,y,-8.111,1.986,.062,.088,cream)
 trim.box(155.191,1.261,-8.065,2.044,.107,.266,wood)
 trim.box(156.989,1.602,-8.168,.853,2.062,.207,cedar)
 for(const x of [156.604,157.374])trim.box(x,1.611,-8.029,.085,2.09,.076,cream)
 trim.box(156.992,2.147,-8.051,.53,.55,.052,0x91b0bc)
 trim.ball(157.212,1.585,-7.993,.049,.047,.06,ochre,0,0,0,6)
 frame.box(155.73,3,-9.414,4.172,.191,3.321,iron)
 trim.box(155.73,2.959,-7.731,4.163,.156,.111,cream)
 trim.pole(154.492,3.789,-9.7,.164,1.585,iron)
 trim.pole(154.492,4.612,-9.7,.244,.118,iron,.14)
 trim.pole(154.492,4.487,-9.7,.196,.13,0xc88c59)
 // Galvanised ladder on the end of the landing.
 const ladder=new Shape()
 for(const x of [156.146,156.643]){
  ladder.pole(x,-.283,-5.913,.032,2.329,0xa2b4b1)
  beam(ladder,[x,.88,-5.913],[x,.578,-6.186],.039,0xa2b4b1)
 }
 for(let j=0;j<7;j++)ladder.box(156.397,.511-j*.303,-5.91,.471,.042,.069,0x798f91)
 // A ring with white grip bands, a tackle box and a flask.
 hoop(trim,157.423,1.39,-6.27,.304,red)
 for(const d of ends){
  trim.box(157.423+.307*d,1.39,-6.266,.173,.127,.173,cream)
  trim.box(157.423,1.39+.307*d,-6.266,.127,.173,.173,cream)
 }
 trim.pole(157.423,1.187,-6.436,.056,1.323,wood)
 trim.box(154.324,.697,-6.477,.501,.239,.311,iron)
 trim.box(154.324,.845,-6.477,.527,.077,.33,ochre)
 trim.box(154.324,.773,-6.304,.091,.107,.027,cream)
 trim.box(154.324,.899,-6.477,.212,.053,.055,iron)
 trim.pole(155.5,.704,-6.32,.066,.266,red)
 trim.pole(155.5,.867,-6.32,.058,.067,iron)
 coast.add(frame,'wood')
 coast.add(ladder,'ladder')
 const steps=ladder.mesh()
 steps.userData.fine=true
 const model=frame.mesh(),detail=trim.mesh()
 model.userData.island=detail.userData.island=true
 detail.userData.fine=true
 return {model,detail,steps}
}

// Jo sits at the water's edge. The near hand greets the approaching swimmer
// while the field glasses and far hand rest against the jacket.
function naturalist({Shape,group,beam,tint,scene}){
 const seat=group(scene,joSite.x,.664,-6.241)
 const body=new Shape(),skin=0xc9865a,hair=0x432f31,ink=0x172c3c
 const slicker=0xffb638,boots=0x385767
 body.ball(0,0,0,.19,.106,.155,ink)
 body.grid(12,6,(u,v,i,j)=>{
  const a=2*PI*u,w=[.182,.19,.168,.178,.216,.19,.086][j]
  return [sin(a)*w,[.025,.075,.175,.321,.447,.493,.539][j],.069*v+cos(a)*w*.72,
   tint(j===1?0xec8225:slicker,.89+.133*cos(a)+v*.09)]
 })
 // Folded hood, tarred boots with ochre sole, canvas bib and pockets.
 body.ball(0,.432,-.057,.222,.107,.109,0xd97533)
 body.ball(0,.181,.145,.151,.183,.055,boots)
 body.pole(0,.546,.075,.071,.152,skin,.074,8)
 body.pole(0,.539,.062,.131,.069,red,.116,10)
 for(const d of ends){
  const x=d*.102
  body.ball(x,.002,.18,.094,.089,.251,boots,-.067,0,0,8)
  body.pole(x,-.116,.397,.066,.272,ink,.084,8)
  body.pole(x,-.256,.399,.074,.229,pine,.082,8)
  body.pole(x,-.162,.399,.085,.052,ochre,.085,8)
  body.ball(x,-.345,.44,.083,.064,.138,pine,0,d*.19,0,8)
  body.box(x,-.39,.442,.144,.023,.229,ochre,d*.19)
  beam(body,[d*.119,.489,.169],[d*.084,.259,.184],.022,boots)
  body.ball(d*.087,.291,.207,.014,.015,.008,lamp,0,0,0,5)
  beam(body,[d*.143,.484,.133],[d*.049,.359,.233],.012,ink)
  body.pole(d*.044,.335,.231,.035,.105,ink,.032,7)
  body.pole(d*.044,.294,.231,.041,.044,iron,.037,7)
  body.pole(d*.044,.274,.231,.032,.009,0x76bccc,.032,7)
 }
 body.box(0,.36,.23,.104,.029,.028,iron)
 body.box(0,.166,.194,.155,.073,.013,0x527586)
 body.box(0,.204,.193,.154,.016,.015,0xa1b6af)
 beam(body,[-.183,.441,.065],[-.23,.201,.133],.073,slicker)
 beam(body,[-.23,.201,.133],[-.151,.115,.337],.062,slicker)
 body.ball(-.132,.096,.383,.059,.041,.078,skin,0,.23,0,7)
 beam(body,[.172,.444,.065],[.273,.259,.152],.077,slicker)
 body.ball(.273,.259,.152,.079,.075,.077,slicker,0,0,0,7)
 body.mesh(seat)
 const forearm=group(seat,.273,.259,.152),arm=new Shape()
 arm.pole(0,.127,0,.062,.25,slicker,.054,8)
 arm.pole(0,.237,0,.058,.04,pine,.058,8)
 arm.ball(0,.309,0,.054,.081,.034,skin,0,0,0,8)
 arm.ball(-.044,.307,.015,.024,.043,.023,skin,0,0,.59,6)
 arm.mesh(forearm)
 const head=group(seat,0,.57,.071),face=new Shape()
 face.ball(0,.146,-.046,.149,.162,.122,hair,0,0,0,10)
 face.ball(0,.138,.014,.128,.153,.131,skin,0,0,0,12)
 face.ball(0,.113,.144,.023,.027,.022,skin,0,0,0,7)
 const eyes=new Shape()
 for(const d of ends){
  face.ball(d*.122,.114,-.009,.025,.041,.027,skin,0,0,0,6)
  face.ball(d*.117,.177,.013,.022,.059,.064,hair,0,0,0,7)
  face.ball(d*.112,.067,.018,.015,.022,.02,lamp,0,0,0,6)
  face.box(d*.052,.181,.132,.045,.008,.014,hair,0,-d*.14)
  face.box(d*.018,.076,.134,.041,.009,.009,0x8e4234,0,d*.24)
  eyes.ball(d*.052,0,0,.012,.017,.009,ink,0,0,0,6)
  eyes.ball(d*.052-.003,.005,.008,.004,.004,.003,cream,0,0,0,5)
 }
 // Watch cap, ribbed turn-up and wool tuft.
 face.ball(0,.225,-.012,.155,.132,.154,0xd95536,0,0,0,10)
 face.pole(0,.232,-.014,.158,.063,red,.157,14)
 for(let i=0;i<23;i++){
  const a=i*2*PI/23
  face.pole(.157*cos(a),.232,-.014+.157*sin(a),.006,.058,0xe26338,.006,4)
 }
 face.ball(0,.36,-.026,.043,.039,.044,cream,0,0,0,7)
 face.mesh(head)
 const blink=eyes.mesh(head)
 blink.position.set(0,.143,.136)
 forearm.rotation.x=1.68
 return (dt,t,p)=>{
  const x=p.x-joSite.x,z=p.z-seat.position.z,r=hypot(x,z)
  seat.visible=r<42
  if(r>27)return
  const close=max(0,min(1,(9-r)/4)),k=1-Math.exp(-dt*6)
  const look=max(-.86,min(.86,Math.atan2(x,max(.09,z))))*close
  const down=min(.65,Math.atan2(1.37-p.y,max(.3,r)))*close
  head.rotation.y+=k*(look+.072*sin(1.1*t)-head.rotation.y)
  head.rotation.x+=k*(down+.063+.034*sin(t*2)-head.rotation.x)
  blink.scale.y=1-.94*Math.exp(-(((t%4.2-.9)*16)**2))
  const wave=close*Math.max(0,Math.min(1,1.16+.9*cos(t*1.09)))
  forearm.rotation.x+=k*(1.68-1.35*wave-forearm.rotation.x)
  forearm.rotation.z+=k*(-.37+wave*(.12+.53*sin(7*t))-forearm.rotation.z)
 }
}

// The upper chord carries the roof over a single navigable span.
// Abutments sit beyond the play lane, with a short stair down to the beach.
function footbridge({Shape,beam,coast,floor}){
 const frame=new Shape(),trim=new Shape()
 const x=171,z=.48,span=20.4,deck=3.87,top=6.34
 const bay=span/8,post=i=>z-span/2+i*bay
 const moss=0x356972
 for(const d of ends){
  const a=x+d*1.22
  frame.box(a,deck-.22,z,.33,.41,span+.36,dark)
  frame.box(a,top,z,.265,.274,span+.31,wood)
  frame.box(a,deck+.32,z,.116,.615,span,cedar)
  trim.box(a,deck+.664,z,.196,.085,span+.22,cream)
  for(let i=0;i<=8;i++){
   const b=post(i)
   frame.box(a,5.06,b,.231,2.52,.235,wood)
   trim.box(a+d*.122,5.09,b,.077,2.196,.117,0xc97842)
   for(const y of [4.017,6.123]){
    trim.box(a+d*.135,y,b,.089,.258,.304,iron)
    for(const k of ends)trim.box(a+d*.188,y+.061*k,b,.024,.048,.048,0xf1b96f)
   }
   if(i<8){
    const f=i<4?i:8-(i+1),low=f===0?.11:.19
    beam(frame,[a,deck+.563,post(i)+(i<4?bay-low:low)],[a,top-.051,post(i)+(i<4?low:bay-low)],.11,cedar)
    if(i===3||i===4)beam(frame,[a,deck+.563,post(i)+(i<4?low:bay-low)],[a,top-.051,post(i)+(i<4?bay-low:low)],.08,cedar)
    for(let k=0;k<3;k++){
     trim.box(a+d*.07,deck+.122+k*.182,b+bay/2,.048,.157,bay-.24,k===1?0xb25231:0xc46037)
    }
    if(i%3===2){
     beam(trim,[a+d*.14,6.15,b],[a+d*.39,6.15,b],.037,iron)
     lantern(trim,a+d*.39,5.932,b)
    }
   }
  }
  // Corrugated roof with raised seams, braced bargeboards and rain gutters.
  const pitch=-d*Math.atan(.52)
  // Each panel stops at a truss so looking sideways under the roof
  // cannot clip the whole canopy at the software camera's near plane.
  for(let j=0;j<8;j++){
   const len=bay+(j===0||j===7?.5:0)
   frame.box(x+d*.944,6.908,post(j)+bay/2+(j===0?-.25:j===7?.25:0),2.131,.14,len,moss,0,pitch)
  }
  for(let i=0;i<29;i++)trim.box(x+d*.934,6.978,z+(i-14)*.754,2.14,.054,.072,0x54868b,0,pitch)
  trim.box(x+d*1.895,6.409,z,.12,.157,span+1,iron)
  for(const k of ends){
   const b=z+k*(span+.97)/2
   frame.tri([x,7.42,b],[x,top,b],[x+d*1.909,top,b],wood)
   trim.box(x+d*.943,6.928,b,2.17,.197,.119,cream,0,pitch)
   beam(trim,[a,top-.56,b-k*.46],[x+d*.71,top,b-k*.46],.088,cedar)
  }
  // Wide knees leave a clear centre even in the reflection.
  for(const k of ends){
   const b=k<0?-6.8:7.8
   pile(frame,trim,a,b,deck-.25,floor,.213)
   beam(frame,[a,1.17,b],[a,deck-.277,b-k*2.327],.129,wood)
   beam(frame,[a,1.49,b],[a,deck-.246,b+k*1.992],.119,wood)
   for(const y of [.65,1.244,3.212])trim.pole(a,y,b,.232,.13,iron,.232,8)
  }
 }
 frame.box(x,deck-.038,z,2.641,.194,span+.18,wood)
 trim.box(x,7.436,z,.178,.116,span+1.096,0x669897)
 for(let i=0;i<57;i++)trim.box(x,deck+.07,z+(.5+i-28.5)*span/57,2.334,.055,span/57-.012,i%3?0xac6b47:0xc18352)
 for(let i=0;i<=8;i++){
  frame.box(x,deck-.27,post(i),2.975,.294,.196,wood)
  frame.box(x,top,post(i),2.91,.19,.19,0xb3693b)
  if(i<8)beam(trim,[x-1.11,deck-.213,post(i)],[x+1.11,deck-.213,post(i+1)],.093,dark)
 }
 for(const b of [-6.8,7.8]){
  frame.box(x,deck-.514,b,3.16,.24,.427,dark)
  for(const d of ends)beam(frame,[x+d*1.22,.425,b],[x-d*1.22,3.166,b],.086,cedar)
 }
 // A pair of concrete seats at the cliff end, timber steps at the lower end.
 for(const d of ends){
  const a=x+1.033*d
  for(const b of [post(0),post(8)]){
   const ground=min(floor(a,b)-.24,deck-.36)
   frame.box(a,(ground+3.679)/2,b,.684,3.679-ground,.76,0x878e88)
  }
  beam(frame,[a,deck-.116,post(8)],[a,1.41,15.28],.137,wood)
  beam(trim,[a,deck+.743,post(8)],[a,2.269,15.28],.055,wood)
 }
 for(let i=1;i<=12;i++){
  const b=post(8)+i*.383,y=deck+.064-.203*i
  frame.box(x,y,b,2.369,.192,.426,wood)
  trim.box(x,y+.091,b,2.391,.051,.435,0xc78654)
  if(i%4===0)for(const d of ends){
   const a=x+1.033*d,ground=min(y-.15,floor(a,b)-.25)
   frame.pole(a,(ground+y+.716)/2,b,.083,y+.716-ground,wood,.078,7)
  }
 }
 coast.add(frame,'wood')
 const model=frame.mesh(),detail=trim.mesh()
 model.userData.island=detail.userData.island=detail.userData.fine=true
 return {model,detail}
}

// A weathered sign hiding just behind the water. Reliefs show two different
// silhouettes. The broad sea otter is on its back, the river swimmer stretched out.
function plaque(frame,trim){
 frame.box(184.491,1.047,0,.174,1.176,1.883,wood)
 for(const z of [-.765,.765]){
  frame.pole(184.559,.548,z,.092,2.314,dark,.092,7)
  trim.pole(184.559,1.691,z,.108,.057,ochre,.092,7)
 }
 for(let i=0;i<7;i++)trim.box(184.399,.581+i*.156,0,.047,.147,1.846,i%3?0xa26039:0xb47147)
 for(const d of ends){
  trim.box(184.359,1.049+d*.558,0,.094,.071,1.874,ochre)
  trim.box(184.359,1.049,d*.898,.094,1.11,.07,ochre)
  for(const f of ends)trim.ball(184.305,1.035+d*.485,f*.816,.022,.037,.037,lamp,0,0,0,6)
 }
 // Carved in the grain, inlaid shell eyes and curling ripples.
 const paint=0x492c24
 const oval=(z,y,w,h,c,angle=0,x=184.337)=>trim.ball(x,y,z,.029,h,w,c,angle,0,0,10)
 oval(-.037,1.314,.391,.129,paint,.056)
 oval(-.42,1.364,.132,.122,cream)
 oval(-.537,1.405,.054,.041,cream)
 oval(-.438,1.395,.018,.018,0x172c3c,0,184.304)
 oval(.39,1.292,.139,.044,paint,.14)
 for(const z of [.239,.314])oval(z,1.431,.096,.048,paint,-.84)
 for(const z of [-.18,-.096])oval(z,1.443,.037,.066,paint,.31)
 oval(-.127,1.492,.073,.042,lamp,0,184.308)
 oval(.126,.878,.328,.081,paint,-.1)
 oval(.443,.948,.104,.084,paint,-.089)
 oval(.535,.935,.057,.038,cream)
 oval(.466,.963,.012,.012,lamp,0,184.304)
 trim.grid(8,1,(u,v)=>[184.332,.866-.049*sin(PI*u)+.118*(v-.5)*(1-u),-.075-.595*u,paint])
 for(const d of [-.051,.232])oval(d,.81,.105,.033,paint,-.24)
 for(const y of [.687,1.132])for(const k of [-1,0,1]){
  trim.grid(8,1,(u,v)=>[184.360,y+.015*cos(2*PI*u)+.017*v,.484*k+.426*(u-.5),cream])
 }
}

// Paired basalt shoulders enclose a short passage behind the falls.
// The spray and falling highlights share one indexed, reusable buffer.
function waterfall({Shape,nature,tint,coast,wave,landscape}){
 const stone=new Shape(),frame=new Shape(),trim=new Shape(),river=new Shape()
 for(const d of ends){
  nature.rock(stone,185.147,.792,d*2.671,1.746,2.995,1.201,d*.21,0x766c61)
  nature.rock(stone,186.714,1.91,d*2.327,1.679,2.043,1.23,d*.3,0x5e6667)
  nature.rock(stone,183.457,-.631,d*2.983,1.194,1.531,1.221,-d*.77,0x6a7274)
  nature.rock(stone,184.211,1.277,d*2.731,1.054,1.069,.753,d*.23,0x4b6867)
 }
 nature.rock(stone,185.717,2.735,0,1.739,.597,2.284,.029,0x72706b)
 // A dark recess at the cliff and a cascade that can be entered from below.
 stone.grid(12,8,(u,v,i,j)=>[
  184.963+.152*cos(11*u-3*v)+.11*sin(47*u+v*7),-.597+3.414*v,
  4.421*(u-.5),tint(0x3f5555,.68+.34*sin(i*17+j*9)+.37*v)])
 plaque(frame,trim)
 for(const d of ends){
  for(const y of [.713,1.388])frame.box(184.943,y,.766*d,.92,.099,.117,dark)
  for(let i=0;i<19;i++){
   const x=184.777+.31*cos(i*1.2),z=d*(1.12+.435*sin(i*.78)),h=.218+.192*sin(i*.91)
   trim.tri([x,2.67,z-.065],[x-.062,2.67,z+.065],[x-.112,2.22-h,z-.012],i%2?0x52723e:0x456535)
  }
 }
 coast.add(stone,'rock');coast.add(frame,'wood')
 const rock=stone.mesh(undefined,landscape),board=frame.mesh(),carving=trim.mesh()
 rock.userData.island=board.userData.island=carving.userData.fine=true
 const fall=(u,v)=>[
  184.753-2.518*v+.068*cos(16*u+2.5*v)+.099*sin(9*u)+.13*v*cos(31*u),
  3.429-.19*v-3.431*v*v+.062*sin(u*9),
  (u-.5)*(2.14+1.04*v)+.052*sin(12*u+v*4)+.039*v*cos(26*u+5*v)]
 river.grid(16,6,(u,v)=>[184.73+3.49*v,3.422+.416*v+.076*sin(9*u+v*4),(u-.5)*(2.144+.287*v),tint(0x6ec8dd,.88+.177*sin(9*u+5*v))])
 const curtainStart=river.p.length
 for(let i=0;i<16;i++){
  // A few narrow gaps between veils catch the glint of the carving from outside.
  const narrow=i===5||i===10
  river.grid(1,14,(s,v)=>{
   const u=(i+s*(narrow?.68+.24*cos(7*v+i):1))/16
   const [x,y,z]=fall(u,v)
   const vein=.5+.5*cos(48*u+2.5*v+sin(13*u))
   const cloud=.33+.37*v+.26*vein+.13*sin(22*u-1.59*v)
   return [x,y,z,[.065+.68*cloud,.35+.55*cloud,.44+.52*cloud]]
  })
 }
 const water=river.mesh(),foam=new Shape(),count=62
 water.userData.island=true
 // The usual chase camera trails the swimmer through the curtain. Thin
 // the opaque strips into spray at close range, including on the software
 // renderer. Keep the rim flowing and reuse the original positions.
 const surface=water.geometry.attributes.position,offsets=new Float32Array(surface.array.length)
 for(let i=curtainStart;i<offsets.length;i+=6){
  const edge=max(0,1-max(0,Math.abs(river.p[i+2])-.911)*5)
  const low=max(0,min(1,(3-river.p[i+1])*2.4))
  for(let k=0;k<3;k++)offsets[i+3+k]=(river.p[i+k]-river.p[i+3+k])*low*edge
 }
 const streaks=water.geometry.attributes.color
 let mist=-1
 for(let i=0;i<count;i++){
  const n=4*i
  for(let k=0;k<4;k++)foam.v(182,0,0,i%3?0xe4f9ff:0xb5eefa)
  foam.i.push(n,n+1,n+2,n,n+2,n+3)
 }
 const spray=foam.mesh(),p=spray.geometry.attributes.position
 spray.userData.fine=true
 spray.frustumCulled=false
 return (t,distance)=>{
  board.visible=rock.visible=water.visible=distance<80
  carving.visible=distance<28
  spray.visible=distance<41
  if(!spray.visible)return
  const clear=max(0,min(1,(3.6-distance)/2.45))
  if(clear!==mist){
   mist=clear
   const scale=clear*clear*(3-2*clear)
   for(let i=curtainStart;i<offsets.length;i+=6){
    for(let k=i+3;k<i+6;k++)surface.array[k]=river.p[k]+scale*offsets[k]
   }
   surface.needsUpdate=true
  }
  // Light travels along the ballistic fall. Each filament picks up
  // aeration before the next one, breaking up the flat vertical bands.
  if(distance<24){
   for(let i=curtainStart;i<offsets.length;i+=6){
    const j=(i-curtainStart)/6,ribbon=Math.floor(j/15),v=j%15/14
    const a=13.1*ribbon+v*16-t*(14+2.7*cos(ribbon))
    const foam=(.44+.38*sin(a)+.17*cos(1.6*a+.38*ribbon))**3
    const white=.47*foam+.34*v**5
    for(let k=i;k<i+6;k++){
     const colour=river.c[k]
     streaks.array[k]=colour+(1.21-colour)*white
    }
   }
   streaks.needsUpdate=true
  }
  for(let i=0;i<count;i++){
   const n=4*i
   if(i<28){
    const u=(i*.618)%1,a=(t*(.92+.18*sin(3*i))+i*.271)%1
    const r=.005+(.006+.024*a)*sin(3*i)**2
    for(let k=0;k<4;k++){
     const v=min(1,a+(k>1?.062+.067*sin(i)**2:0))
     const [x,y,z]=fall(u,v)
     p.setXYZ(n+k,x-.048,y,z+(k===1||k===2?r:-r))
    }
   }else{
    const a=(t*1.54+i*.312)%1,z=1.52*sin(9*i)+a*.145*cos(i*4)
    const x=182.164-.54*a*(.62+sin(i)*.3)+.193*sin(i*21)
    const y=wave(x,z)+.048+(i%3?.261:1.16)*a*(1-a)
    const w=(i%3?.118:.035)*(1-a*.81)
    p.setXYZ(n,x-w,y,z-w)
    p.setXYZ(n+1,x+w,y-.048,z-w)
    p.setXYZ(n+2,x+w,y,z+w)
    p.setXYZ(n+3,x-w,y+.066,z+w)
   }
  }
  p.needsUpdate=true
 }
}

// Follow the real bank contour so the reeds grow from shallows and the
// bleached limbs rest against beach gravel in every season.
function wetland({Shape,coast,floor,beam,tint}){
 const reeds=new Shape(),drift=new Shape()
 function edge(x){
  for(let z=5.71;z<17.9;z+=.17)if(floor(x,z)>-.211)return z
 }
 for(let i=0;i<51;i++){
  const x=138+.627*i+.179*sin(i*17),z=edge(x)
  if(!z||i%17<4||cos(i*3.83)<-.66)continue
  for(let j=0;j<21;j++){
   const X=x+.629*sin(17*j+i),Z=z+.505*cos(i*13+j*5)
   const Y=floor(X,Z)-.155,h=.711+.58*sin(i+.81*j)**2
   if(Y<-.69||Y>.6)continue
   const angle=2.39*j+i*.77,w=.023+.037*sin(i+j)**2
   const dx=cos(angle),dz=sin(angle),b=.197+.159*cos(i*11+j*19)
   reeds.grid(1,3,(u,v)=>[X+v*v*b*dx+w*dz*(2*u-1)*(1-v*v),Y+h*v,
    Z+v*v*b*dz-w*dx*(2*u-1)*(1-v*v),tint(j%3?0x9baf4f:0x71994d,.67+.46*v+.069*u)])
   if(j%9===0)reeds.ball(X+b*dx,Y+h*.956,Z+b*dz,.042,.147,.042,0x985931,0,0,-dx*.15,5)
  }
 }
 for(const [x,dx] of [[143,1.7],[151.4,2.8],[162.52,1.99]]){
  const z=edge(x),end=edge(x+dx)
  if(!z||!end)continue
  const a=[x,floor(x,z)+.16,z],b=[x+dx,floor(x+dx,end)+.211,end]
  beam(drift,a,b,.193,0x968871)
  beam(drift,[x+.72*dx,a[1]*.28+b[1]*.72,z+.72*(end-z)],[x+.93*dx,.322,end-.897],.086,0xb49a75)
  beam(drift,a,[x-.61,.304,z+.432],.11,0xaf9872)
  beam(drift,a,[x-.47,.521,z-.362],.079,0x997857)
 }
 coast.add(drift,'wood')
 const log=drift.mesh(),marsh=reeds.mesh()
 log.userData.island=marsh.userData.fine=true
 return {log,marsh}
}

export function estuary(options){
 const house=boathouse(options),bridge=footbridge(options)
 const jo=naturalist(options),falls=waterfall(options),bank=wetland(options)
 function tick(dt,time,pos){
  const shore=hypot(pos.x-157,pos.z+8)
  house.model.visible=shore<88
  house.detail.visible=house.steps.visible=shore<43
  const cross=hypot(pos.x-171,pos.z)
  bridge.model.visible=cross<95
  bridge.detail.visible=cross<49
  bank.log.visible=shore<72
  bank.marsh.visible=hypot(pos.x-154,pos.z-11)<45
  jo(dt,time,pos)
  falls(time,hypot(pos.x-183,pos.z))
 }
 return {tick}
}
