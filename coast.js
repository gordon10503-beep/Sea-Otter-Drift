// Every contour uses the same radial samples, from the chart to the seabed
// and the otters' collision boundary. Distances are in metres, +Z is south.
const {PI,sin,cos,atan2,abs,hypot,min,max,exp}=Math, turn=2*PI
const sat=t=>max(0,min(1,t))
const blend=(a,b,t)=>a+(b-a)*t
const dip=(x,z,dir,width)=>exp(-(1-(x*cos(dir)+z*sin(dir)))/width)
const rng=s=>()=>((s=Math.imul(s,1664525)+1013904223>>>0)/4294967296)
export const isles=[
 [-4.15,-29,6,3.5,'beacon'],[-19,28,12,4,'beach'],[-31,-6,8,6,'crag'],
 [35,8,6,4,'pine'],[-16,-39,9,4,'pine'],[-61,-22,9,4,'village'],
 [-53,-35,6,2.6,'pine'],[57,-33,9,5.1,'arch'],[68,-11,6,2.8,'crag'],
 [47,51,8,3.4,'lagoon'],[23,58,6,2.7,'beach'],[-47,53,7,2.8,'pine'],
 [4,-68,7,3.8,'crag'],
 [-15,-99,7,4.1,'pine'],[15,-99,7.5,4.9,'crag'],
 [102,-15,8,4.2,'pine'],[99,14,5,3.4,'crag'],
 [12,101,8,2.6,'lagoon'],[-10,104,6,2.1,'beach'],
 [-105,7,7,4.9,'crag'],[-100,-12,6,2.4,'beach']
]
// Append only. The contour phase and grove seed both depend on this order.
export const outerIsles=[
 [148,-21,12,5,'pine'],[152,20,12,4,'beach'],[175,-18,10,6,'crag'],
 [178,17,9,4,'pine'],[191,0,6,4,'crag'],
 [-122,-121,15,6,'crag'],[-144,-102,8,4,'pine'],[-101,-132,6,3,'crag']
]
export const allIsles=[...isles,...outerIsles]
// Reserve a shallow throat between facing headlands. The skiffs draw
// 1.02 m, deeper than the 0.66 slope across either half of the cut.
const banks=new Map()
for(const [i,j,offset] of [[0,4,6.75],[5,6,8.63]]){
 const [x,z]=isles[i],dx=isles[j][0]-x,dz=isles[j][1]-z,d=hypot(dx,dz)
 banks.set(i,{nx:dx/d,nz:dz/d,limit:offset-1.26})
 banks.set(j,{nx:-dx/d,nz:-dz/d,limit:d-offset-1.26})
}
const divisions=192
const shapes=new Map()
for(const [i,isle] of allIsles.entries()){
 const [,,r,,kind]=isle,p=i*2.32+.85,curve=new Float32Array(divisions+1)
 for(let j=0;j<divisions;j++){
  const a=j*turn/divisions,x=cos(a),z=sin(a)
  let d=.957+.106*sin(2*a+p)+.068*cos(a*3-p*1.6)+.055*sin(a*5+p)
        +.042*cos(8*a-p)+.018*sin(13*a+p)+.013*sin(17*a+2*p)
  if(kind==='lagoon')d-=.31*dip(x,z,-2.83,.18)
  if(kind==='arch')d-=.39*dip(x,z,2.0,.16)
  if(kind==='beach')d-=.246*dip(x,z,-1.03,.166)
  if(kind==='village')d=min(d,.89+.54*abs(z))
  if(kind==='crag')d+=.088*cos(4*a+1.9)
  const bank=banks.get(i)
  const dot=bank?x*bank.nx+z*bank.nz:0
  curve[j]=dot>0?min(r*d,bank.limit/dot):r*d
 }
 curve[divisions]=curve[0]
 shapes.set(isle,curve)
}
export function shore(isle,x,z){
 const curve=shapes.get(isle)
 const j=(atan2(z,x)/turn+1)%1*divisions,k=j|0
 return blend(curve[k],curve[k+1],j-k)
}
// Each terrain sample needs only the islands whose shelf reaches its cell.
const shelves=new Map()
for(const isle of allIsles){
 const [x,z,r]=isle,R=r+16
 for(let i=Math.floor((x-R)/16);i<=(x+R)/16;i++)for(let j=Math.floor((z-R)/16);j<=(z+R)/16;j++){
  const key=i*256+j
  if(!shelves.has(key))shelves.set(key,[])
  shelves.get(key).push(isle)
 }
}
export function groundHeight(x,z,depth){
 const nearby=shelves.get(Math.floor(x/16)*256+Math.floor(z/16))
 if(!nearby)return depth
 let y=depth
 for(const isle of nearby){
  const [a,b,r,h,kind]=isle,X=x-a,Z=z-b
  if(X*X+Z*Z>(r+16)**2)continue
  const l=Math.sqrt(X*X+Z*Z),d=shore(isle,X,Z)-l
  if(d<0){
   // Join the irregular shallows to the deeper open-water shelves.
   y=max(y,.66*blend(d,r-l,sat((-d-1)/6)))
   continue
  }
  const beach=kind==='beach'||kind==='lagoon'
  const ridge=.56*sin(x*.92+z*.47)+.29*cos(z*1.42-x*.72)+.15*sin(x*2.41+z*1.79)
  const summit=h*(1-.23*l/r)+.62*ridge
  let up=beach?.40*d+.48*max(0,d-2.46):d*(kind==='crag'?1.45:.91)
  if(kind==='beacon')up=blend(min(h,up),h,sat(2.2-l))
  else up=min(summit,up+.34*ridge*sat(d*1.2))
  y=max(y,up)
 }
 return y
}
const scatter=(x,z)=>sin(x*37.5+z*71.8)*.51+.49*sin(x*11.8+z*20.7)
export function seabed(x,z,h,tint){
 const grain=scatter(x,z),m=sin(.89*x+sin(1.4*z))*.4+cos(.65*z-.43*x)*.6
 const n=h+.14*grain+.27*m
 const c=n<-.95?0xc5bb98:n<.11?0xc7b38d:n<.65?0xf2d499:
         n<.91?0xc2bc6c:n<1.48?0x94aa58:m<-.22?0x547946:0x759346
 return tint(c,.968+.057*grain+.071*m)
}

export function coastModels({Shape,coast,floor,tint,beam,gl}){
 const stands=[],shadows=[]
 // A warped polygon with a tilted, stepped crown. Adjacent faces keep
 // separate colours for fractured edges and share a waterline stain.
 function rock(g,x,y,z,w,h,d,rot=0,base=0x858b88,wet=true){
  const seed=x*71.62+z*8.91+w*171.2,rand=rng((seed*42891)|0)
  const n=w>1.09?9:w>.51?7:6,c=cos(rot),s=sin(rot)
  const tilt=(rand()-.5)*.64,slant=(rand()-.5)*.47
  const sides=Array.from({length:n},(_,i)=>{
   const a=(i+rand()*.38)*turn/n,rad=.78+.34*rand()
   return [sin(a)*rad,cos(a)*rad,rand()-.5]
  })
  const levels=w>.68?[[0,-.95],[.91,-.49],[1,.15],[.88,.47],[.94,.56],[.69,.79],[.53,.95],[0,1]]:
                          [[0,-.88],[1,-.18],[.89,.47],[.53,.81],[0,.95]]
  let prev
  for(const [r,q] of levels){
   const row=sides.map(([u,v,j])=>{
    const sc=r*(.92+.16*rand()),a=u*sc+q*tilt*.57,b=v*sc+q*slant*.68
    return [x+a*c*w+b*s*d,y+h*(q+r*(.28*j+u*tilt+v*slant)),z+b*c*d-a*s*w]
   })
   if(prev)for(let i=0;i<n;i++){
    const k=(i+1)%n,[u,v]=sides[i]
    const sun=.84-.19*(c*u+s*v)+.11*(c*v-s*u)+.17*q,grain=.9+rand()*.16
    const first=g.p.length/3
    for(let p of [prev[i],prev[k],row[k],row[i]]){
     let t=p[1],paint=base
     if(wet&&t<.33+scatter(p[0],p[2])*.15)paint=t<-.18?0x50636a:0x465351
     if(wet&&q>.55&&t>.38&&scatter(p[0]*.41,p[2]*.41)>.22)paint=0x839148
     const seam=wet&&q===.47
     const band=seam?.63:q===.56?1.11:q<0?.89:1
     if(wet&&q===.79&&t>.6&&u*v>.24)paint=0x999d67
     g.v(...p,tint(paint,sun*grain*band*(.964+.076*rand())))
    }
    if(prev[0][0]!==prev[1][0])g.i.push(first,first+1,first+2)
    if(r>0)g.i.push(first,first+2,first+3)
   }
   prev=row
  }
 }
 // Crowns built from planes of tapered boughs. Low poly silhouettes are
 // switched in across the bay, in both the view and the water reflection.
 function crown(g,x,y,z,w,h,c,phase,count,detail){
  const mid=[x+w*.13*cos(phase),y+h,z+w*.11*sin(phase)],bottom=[x,y-h*.17,z]
  const ends=Array.from({length:count},(_,i)=>{
   const a=turn*i/count+phase,r=w*(.92+.145*sin(18.7*i+phase))
   return [x+cos(a)*r,y+h*(.22+.094*cos(11*i+phase)),z+sin(a)*r]
  })
  for(let i=0;i<count;i++){
   const a=turn*(i+.5)/count+phase,u=ends[i],v=ends[(i+1)%count]
   const tone=.99-.14*cos(a)+.09*sin(a)+.066*sin(a*3+phase)
   if(detail){
    const rad=w*(1.03+.22*sin(phase*5+i*9.3))
    const tip=[x+rad*cos(a),y-h*(.18+.2*sin(phase+i*13)),z+rad*sin(a)]
    const ridge=[x+.57*w*cos(a),y+h*.68,z+.57*w*sin(a)]
    const j=g.v(...mid,tint(c,tone*1.18))
    g.v(...u,tint(c,tone*.82));g.v(...v,tint(c,tone*.75))
    g.v(...tip,tint(c,tone*(1.08+.18*sin(i*4+phase))));g.v(...ridge,tint(c,tone))
    g.v(...bottom,tint(c,.55))
    g.i.push(j,j+1,j+4,j,j+4,j+2,j+4,j+1,j+3,j+4,j+3,j+2,j+5,j+3,j+1,j+5,j+2,j+3)
   }else{
    g.tri(mid,u,v,tint(c,tone));g.tri(bottom,v,u,tint(c,.67))
   }
  }
 }
 function fir(g,x,y,z,h,rand,detail){
  const p=rand()*turn,slant=h*(rand()*.177-.023),spread=.81+rand()*.52
  const bark=0x654433,c=[0x1e674f,0x25644a,0x326e4d,0x2c7861][rand()*4|0]
  if(detail)beam(g,[x,y-.18,z],[x+slant*.83,y+.85*h,z],.026*h,bark)
  else g.pole(x,y+h*.21,z,h*.03,h*.53,bark,h*.022,5)
  for(let k=0;k<(detail?7:3);k++){
   const u=k/(detail?6:2),r=h*(.208-.143*u)*spread
   const Y=y+h*(.26+.61*u)
   crown(g,x+slant*u,Y,z,r,h*(detail?.212-.07*u:.385-.22*u),tint(c,.67+.57*u),p+k*2.4,detail?9:6,detail)
  }
 }
 function windPine(g,x,y,z,h,rand,detail){
  const p=rand()*turn,f=cos(p),s=sin(p),bark=0x624432
  const base=[x,y-.135,z],fork=[x+f*.16*h,y+.39*h,z+s*.16*h],trunk=[x+f*.137*h,y+.67*h,z+s*.136*h]
  beam(g,base,fork,h*.043,bark);beam(g,fork,trunk,h*.029,bark)
  for(let j=0;j<(detail?6:3);j++){
   const u=j/(detail?5:2),a=p+2.397*j,r=h*(.265-.23*u)
   const end=[trunk[0]+r*cos(a),y+h*(.51+.368*u),trunk[2]+r*sin(a)]
   if(detail)beam(g,u>.45?trunk:fork,end,h*.018,bark)
   crown(g,...end,h*(.233-.065*u),h*.126,tint(0x418453,.72+.53*u),p+j,detail?9:6,detail)
  }
 }
 function grove(isle,index){
  const [a,b,r,,kind]=isle,rand=rng(10473+index*32323)
  const details=[],far=new Shape(),stones=new Shape(),bank=new Shape()
  const beach=kind==='beach'||kind==='lagoon',trees=[]
  const pos=(angle,t)=>{
   const u=cos(angle),v=sin(angle),dist=shore(isle,u,v)*t
   return [a+dist*u,b+dist*v]
  }
  for(let i=0;i<r*4;i++){
   const t=.23+.66*Math.sqrt(rand()),u=i*2.39996+rand()*.42
   const [x,z]=pos(u,t),y=floor(x,z)
   if(y<.7||kind==='beacon'&&hypot(x-a,z-b)<1.65||kind==='village'&&x>-54.33||
     beach&&z<b-1.28&&x>a-3||trees.some(([X,Z])=>(X-x)**2+(Z-z)**2<1.74))continue
   const h=(1.54+rand()*3.5)*(kind==='beacon'?.77:beach?.84:1)*(.87+.25*(1-t))
   const tree=rand()<(beach?.63:kind==='crag'?.11:.27)?windPine:fir
   const seed=(rand()*4294967296)>>>0
   details.push(g=>tree(g,x,y-.14,z,h,rng(seed),true));tree(far,x,y-.14,z,h,rng(seed),false)
   trees.push([x,z])
   shadows.push([x+.122*h,z+.069*h,.332*h,.22])
   if(kind==='beach'&&h>2.3){
    for(let k=0;k<3;k++){
     const X=x+cos(u*9+k*2.37),Z=z+sin(u*9+k*2.37)
     const Y=floor(X,Z)
     if(Y<.77)continue
     const samples=[rand(),rand(),rand(),rand()]
     details.push(g=>{let k=0;fir(g,X,Y-.09,Z,h*.43,()=>samples[k++],true)})
     fir(far,X,Y-.09,Z,h*.43,rand,false)
    }
   }
  }
  // Break up the rocky capes and leave a stretch of open sand on beaches.
  const palette=kind==='arch'?[0xc69668,0xc9a174,0xa78060]:
   beach?[0xb6a590,0x958c81,0xc2b496]:[0x8e928e,0x969694,0x838989,0xb3ab99]
  for(let i=0;i<r*5.8;i++){
   const u=turn*i/(r*5.8),crag=sin(3*u+index)+.53*cos(5*u-.5*index)
   if(beach&&sin(u)<.31&&cos(u)>-.5||kind==='village'&&cos(u)>.67)continue
   if(crag<-.7&&kind!=='crag')continue
   const t=.74+rand()*.32,[x,z]=pos(u,t),y=floor(x,z)
   const w=.54+.74*rand()+.44*max(0,crag),h=(.58+rand()*.53)*w*(kind==='crag'?1.48:beach?.63:1)
   shadows.push([x,z,w*1.42,.39])
   rock(stones,x,y-.43,z,w,h,w*(.65+.43*rand()),u+.52*rand(),palette[palette.length*rand()|0])
  }
  for(let i=0;i<r*10;i++){
   const u=turn*rand(),[x,z]=pos(u,.64+.423*rand()),y=floor(x,z)
   if(kind==='village'&&x>-54)continue
   if(y<.44){
    const w=.097+.275*rand()
    rock(stones,x,y-.04,z,w,w*(.3+rand()*.4),w*.73,u,palette[palette.length*rand()|0])
   }else{
    const r=.19+.49*rand()
    crown(bank,x,y-.016,z,r,r*.86,i%2?0x6c9742:0x65883c,u,7,true)
    for(let k=0;k<9;k++){
     const X=x+cos(k*2.4)*r,Z=z+sin(k*2.4)*r,Y=floor(X,Z)-.04
     const h=.123+.265*rand()
     bank.tri([X-.025,Y,Z],[X+.04,Y,Z+.046],[X+.091,Y+h,Z+.08],k%2?0xb2bb54:0x8fa642)
     if(beach&&k%2===1)bank.tri([X+.022,Y+h,Z+.08],[X+.139,Y+h+.025,Z+.1],[X+.07,Y+h-.081,Z+.027],k%3?0xffd35c:0xfff8e1)
    }
   }
  }
  // Tuck protruding boulders into the bank before registering triangles.
  // Use the same vertices for collision and rendering.
  const edge=banks.get(index)
  if(edge){
   const {nx,nz,limit}=edge,p=stones.p
   for(let i=0;i<p.length;i+=3){
    const protrusion=(p[i]-a)*nx+(p[i+2]-b)*nz-limit
    if(protrusion>0){
     const trim=protrusion-.29*Math.tanh(protrusion/.45)
     p[i]-=nx*trim;p[i+2]-=nz*trim
    }
   }
  }
  coast.add(stones,'rock')
  const blocks=stones.mesh();blocks.userData.island=blocks.userData.relief=true
  if(details.length){
   const low=far.mesh(),under=bank.mesh()
   low.userData.island=under.userData.relief=true
   stands.push({a,b,r,low,under,details,blocks,outer:index>=isles.length})
  }
  return blocks
 }
 function detail(p){
  for(const stand of stands){
   const {a,b,r,low,under}=stand,d=hypot(p.x-a,p.z-b)-r
   const close=d<(gl?32:19)
   if(close&&!stand.near){
    const fine=new Shape()
    for(const add of stand.details)add(fine)
    stand.details=null
    const near=stand.near=fine.mesh(undefined,under.material)
    near.userData.island=near.userData.relief=true
   }
   if(stand.near)stand.near.visible=close
   if(stand.outer)stand.blocks.visible=d<126
   low.visible=!close&&stand.blocks.visible
   under.visible=d<(gl?35:24)
  }
 }
 // Bake contact shade once, using the same coordinates on both sides
 // of a tile boundary. No shadow maps or extra render pass on phones.
 function shade(ground){
  const {position:p,color:c}=ground.geometry.attributes
  const x=p.getX(0),z=p.getZ(0)
  const near=shadows.filter(([a,b,r])=>abs(x+5-a)<r+5&&abs(z+5-b)<r+5)
  if(!near.length)return
  for(let i=0;i<p.count;i++){
   if(p.getY(i)<-.85)continue
   const X=p.getX(i),Z=p.getZ(i)
   let f=1
   for(const [a,b,r,t] of near){
    const u=(a-X)/r,v=(b-Z)/r
    f*=1-t*sat(1-u*u-v*v)
   }
   f=max(.48,f)
   c.setXYZ(i,c.getX(i)*f,c.getY(i)*f,c.getZ(i)*(.13+.87*f))
  }
 }
 return {grove,detail,rock,fir,crown,shade}
}

// Seamless grain shared by the WebGL coast and software fallback. Low bands
// suggest sediment, thin seams pick out fractures, and fine flecks break up
// the large faces. No downloaded textures are needed.
export function coastalGrain(T){
 const random=rng(921033),field=Float32Array.from({length:65536},()=>random()-.5)
 const pixels=new Uint8Array(65536)
 function noise(x,y,f){
  const u=x*f,v=y*f,i=Math.floor(u),j=Math.floor(v)
  const a=u-i,b=v-j
  const at=(x,y)=>field[(x&(f-1))+((y&(f-1))<<8)]
  return blend(blend(at(i,j),at(i+1,j),a),blend(at(i,j+1),at(i+1,j+1),a),b)
 }
 for(let i=0;i<65536;i++){
  const x=(i&255)/256,y=(i>>8)/256
  const cloud=noise(x,y,8)+.56*noise(x,y,16)+.37*noise(x,y,32)
  const fine=noise(x,y,64)+.66*noise(x,y,128)
  const edge=abs(noise(x,y,4)+cloud*.21+fine*.027)
  const striation=sin(turn*(y*13-x*2)+cloud*1.65+fine*.45)
  pixels[i]=max(24,min(239,128+cloud*55+fine*27+field[i]*30+striation*8-37*sat(1-edge*39)))
 }
 const texture=new T.DataTexture(pixels,256,256,T.RedFormat)
 texture.wrapS=texture.wrapT=T.RepeatWrapping
 texture.generateMipmaps=true;texture.minFilter=T.LinearMipmapLinearFilter
 texture.magFilter=T.LinearFilter;texture.needsUpdate=true
 return {pixels,texture}
}
