import * as T from './three.js'
import {V,clamp,mix,ease} from './math.js?v=83'
const {abs,min,max,hypot,sqrt,exp}=Math

// Separable, depth-aware blur. The software buffer holds reciprocal view
// depth, while the hardware pass reconstructs it from the depth texture.
function blurRadius(inv,focus,size){
 return size*clamp(Math.abs(1-focus.distance*inv)-focus.band*inv)
}
export function soften(pixels,z,W,H,focus,scratch){
 const size=Math.min(15,Math.max(W,H)*.014)*focus.strength
 for(let axis=0;axis<2;axis++){
  const src=axis?scratch:pixels,dst=axis?pixels:scratch
  const stride=axis?W:1,span=axis?H:W
  for(let i=0;i<z.length;i++){
   const radius=blurRadius(z[i],focus,size)
   const q=i*4
   let r=src[q],g=src[q+1],b=src[q+2],a=src[q+3],sum=1
   if(radius>.5){
    const x=axis?Math.floor(i/W):i%W
    for(let k=-6;k<=6;k++){
     if(!k)continue
     const d=Math.round(radius*k/6)
     if(!d||x+d<0||x+d>=span)continue
     const j=i+d*stride
     if(blurRadius(z[j],focus,size)+.5<Math.abs(d))continue
     const w=1-.022*k*k,p=j*4
     r+=src[p]*w;g+=src[p+1]*w;b+=src[p+2]*w;a+=src[p+3]*w;sum+=w
    }
   }
   dst[q]=r/sum;dst[q+1]=g/sum;dst[q+2]=b/sum;dst[q+3]=a/sum
  }
 }
}

function makeLens(){
 const source=new T.WebGLRenderTarget(1,1,{depthTexture:new T.DepthTexture(1,1)})
 const temp=new T.WebGLRenderTarget(1,1,{depthBuffer:false})
 const u={imageMap:{value:null},depthMap:{value:source.depthTexture},axis:{value:new T.Vector2()},
  lens:{value:new T.Vector3()},clipRange:{value:new T.Vector2()}}
 const mat=new T.ShaderMaterial({
  uniforms:u,depthTest:false,depthWrite:false,
  vertexShader:`varying vec2 st;
   void main(){st=uv;gl_Position=vec4(position.xy,0.,1.);}`,
  fragmentShader:`varying vec2 st;
   uniform sampler2D imageMap,depthMap;
   uniform vec2 axis,clipRange;
   uniform vec3 lens;
   float radiusAt(vec2 p){
    float inv=mix(clipRange.x,clipRange.y,texture2D(depthMap,p).r);
    return lens.z*clamp(abs(1.-lens.x*inv)-lens.y*inv,0.,1.);
   }
   void main(){
    float radius=radiusAt(st);
    vec4 color=texture2D(imageMap,st);
    float weight=1.;
    if(radius>.5)for(int k=-6;k<=6;k++){
     if(k==0)continue;
     float f=float(k),d=radius*f/6.;
     vec2 p=st+axis*d;
     if(radiusAt(p)+.5<abs(d))continue;
     float w=1.-.022*f*f;
     color+=w*texture2D(imageMap,p);
     weight+=w;
    }
    gl_FragColor=color/weight;
   }`
 })
 const quad=new T.Mesh(new T.PlaneGeometry(2,2),mat),camera=new T.Camera()
 quad.frustumCulled=false
 return {
  draw(gpu,scene,cam,W,H,focus){
   source.setSize(W,H);temp.setSize(W,H)
   u.clipRange.value.set(1/cam.near,1/cam.far)
   u.lens.value.set(focus.distance,focus.band,Math.min(15,Math.max(W,H)*.014)*focus.strength)
   gpu.setRenderTarget(source)
   try{
    gpu.render(scene,cam)
    u.imageMap.value=source.texture;u.axis.value.set(1/W,0)
    gpu.setRenderTarget(temp);gpu.render(quad,camera)
   }finally{gpu.setRenderTarget(null)}
   u.imageMap.value=temp.texture;u.axis.value.set(0,1/H)
   gpu.render(quad,camera)
  },
  dispose(){source.dispose();temp.dispose();quad.geometry.dispose();mat.dispose()}
 }
}

// Scene objects remain live across frames. Size and typed buffers change on resize.
export function createRenderer({
 gl,gpu,cpu,scene,cam,uniforms,water,seabedTiles,pearls,landscape,heroBody,heroFur,
 towerMaterial,grainMap,undercoat,ripples,deck,pier,ferry,cutters,boards,otter,family,
 bottomDepth,glints
}){
 const reflectedCam=new T.PerspectiveCamera(),flipY=new T.Matrix4().makeScale(1,-1,1)
 const targetRT=gl?new T.WebGLRenderTarget(1,1):null
 // Portable software path for webviews without WebGL. Reuse the scene graph and indexed mesh data.
 const vp=new T.Matrix4(),mv=new T.Matrix4(),fr=new T.Frustum()
 let tmp=new Float32Array(270000)
 // Match the open-water clear colour to the remote end of the fog.
 let lens,scratch
 function hardware({W,H,time,under,focus}){
  const trench=ease((-cam.position.y-20)/13)
  const sea=Math.round(12-6*trench)<<16|Math.round(106-88*trench)<<8|Math.round(130-77*trench)
  gpu.setClearColor(sea,under?1:0)
  for(const item of pearls)item.halo.visible=under&&item.model.visible&&item.halo.position.distanceToSquared(cam.position)<625
  for(const tile of seabedTiles){
   // Deep sand is fully hidden by water and haze well before the horizon.
   const reach=under?76:tile.userData.top< -1.75?26:Infinity
   const sphere=tile.geometry.boundingSphere
   tile.visible=sphere.center.distanceToSquared(cam.position)<(reach+sphere.radius)**2
  }
  if(refreshMirror(W,H,time,under)){
  // Mirror the world across sea level. The mirrored pass only contains objects above water.
  let w=Math.ceil(W*.41),h=Math.ceil(H*.41)
  targetRT.setSize(w,h)
  reflectedCam.matrixWorldAutoUpdate=false
  reflectedCam.projectionMatrix.copy(cam.projectionMatrix)
  reflectedCam.matrixWorld.multiplyMatrices(flipY,cam.matrixWorld)
  reflectedCam.matrixWorldInverse.copy(reflectedCam.matrixWorld).invert()
  water.visible=false;uniforms.mirror.value=1;uniforms.reflection.value=null
  gpu.setRenderTarget(targetRT);gpu.render(scene,reflectedCam)
  water.visible=true;uniforms.mirror.value=0;uniforms.reflection.value=targetRT.texture
  gpu.setRenderTarget(null)
  }
  uniforms.screenSize.value.set(W,H)
  if(focus)(lens??=makeLens()).draw(gpu,scene,cam,W,H,focus)
  else gpu.render(scene,cam)
 }
 let mirrorPix,mirrorPass=false
 // Reuse a reflection briefly while the lens is still. As soon as the
 // camera moves, turns or zooms, reproject it in the same frame.
 let reflectedAt=-1,mirrorWidth=0,mirrorHeight=0,mirrorFov=0,mirrorZoom=1
 const mirrorPos=V(),mirrorDir=new T.Quaternion()
 function refreshMirror(W,H,time,under){
  if(under){reflectedAt=-1;return false}
  if(time-reflectedAt<(gl?.032:.14)&&W===mirrorWidth&&H===mirrorHeight&&
     cam.zoom===mirrorZoom&&abs(cam.fov-mirrorFov)<.15&&cam.position.distanceToSquared(mirrorPos)<.0016&&
     abs(mirrorDir.dot(cam.quaternion))>.999985)return false
  mirrorWidth=W;mirrorHeight=H;mirrorFov=cam.fov;mirrorZoom=cam.zoom;reflectedAt=time
  mirrorPos.copy(cam.position);mirrorDir.copy(cam.quaternion)
  return true
 }
 const floorCoord=v=>Math.floor(v*512)&511
 function software({W,H,time,under,frame,zbuf,focus}){
  const {x:mist,y:shade}=uniforms.front.value
  const pix=frame.data
  pix.fill(0);zbuf.fill(0)
  const trench=ease((-cam.position.y-20)/13)
  const red=Math.round(12-6*trench),green=Math.round(106-88*trench),blue=Math.round(130-77*trench)
  if(under)new Uint32Array(pix.buffer).fill(0xff000000|blue<<16|green<<8|red)
  vp.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse);fr.setFromProjectionMatrix(vp)
  let focal=H*.5*cam.projectionMatrix.elements[5]
  function draw(obj){
  if(!obj.isMesh||!obj.visible||obj!==water&&!fr.intersectsObject(obj))return
  const mask=!mirrorPass&&obj.material!==heroBody&&obj.material!==heroFur&&uniforms.sight.value.x>0
  if(mirrorPass&&obj.userData.fine)return
  if(mirrorPass&&obj.userData.island){
   const sphere=obj.geometry.boundingSphere
   if(sphere&&sphere.center.distanceToSquared(cam.position)>(45+sphere.radius+obj.position.length())**2)return
  }
  if(!under&&(obj.userData.top< -1.75||obj.userData.submerged&&cam.position.y<1.24&&bottomDepth(obj.position.x,obj.position.z)>3.6))return
  const g=obj.geometry,U=g.attributes.strand?.array,P=g.attributes.position.array,C=g.attributes.color.array,I=g.index.array,sea=obj===water
  if(under&&obj!==water&&g.boundingSphere&&g.boundingSphere.center.clone().applyMatrix4(obj.matrixWorld).distanceTo(cam.position)>74+g.boundingSphere.radius)return
  let M=mv.multiplyMatrices(cam.matrixWorldInverse,obj.matrixWorld).elements,A=obj.matrixWorld.elements
  // Reflections and far-away otters only need the continuous, textured coat.
  const simple=U&&(mirrorPass||-M[14]>4.7*hypot(A[0],A[1],A[2]))
  const endP=simple?obj.userData.underfur:P.length,endI=simple?obj.userData.skin:min(I.length,g.drawRange.count)
  const relief=obj.material===landscape&&!mirrorPass&&cam.position.y> -8
  const normals=U&&g.attributes.coatNormal.array
  const lightX=-.36*A[0]+.71*A[1]-.59*A[2],lightY=-.36*A[4]+.71*A[5]-.59*A[6],lightZ=-.36*A[8]+.71*A[9]-.59*A[10]
  const deep=clamp(-cam.position.y/15)
  if(tmp.length<P.length*2)tmp=new Float32Array(P.length*2)
  let T=tmp
  for(let i=0,j=0;i<endP;i+=3,j+=6){
  let x=P[i],y=P[i+1],z=P[i+2],d=-(M[2]*x+M[6]*y+M[10]*z+M[14])
  if(d<.025||mirrorPass&&A[1]*x+A[5]*y+A[9]*z+A[13]<-.03){T[j+2]=-1;continue}
  let k=focal/d
  T[j]=W*.5+(M[0]*x+M[4]*y+M[8]*z+M[12])*k
  T[j+1]=H*.5-(M[1]*x+M[5]*y+M[9]*z+M[13])*k;T[j+2]=1/d
  let Y=A[1]*x+A[5]*y+A[9]*z+A[13]

  let fog=clamp((d-13)*.01)
  let r=C[i],b=C[i+2],h=C[i+1]
  if(normals){
   const key=clamp(.55+(lightX*normals[i]+lightY*normals[i+1]+lightZ*normals[i+2])*.005)
   const dim=.84+.206*key-.132*clamp((.078-Y)*8)
   r*=dim;h*=dim+.016;b*=dim+.032
  }
  if(!sea&&Y<.77&&abs(A[14]+z-deck)<1.74&&A[12]+x<2.6&&A[12]+x>-25){r*=.66;h*=.72;b*=.78}
  if(sea&&under){
   let up=clamp((Y-cam.position.y)/d)
   r=.045+up*up*.71+r*.44;h=.57+up*.28+h*.11;b=.64+up*.27+b*.11
  }else if(!sea&&Y<-.04){
   let k=clamp(-Y*1.8),deep=clamp(-Y/16)
   r*=1-k*(.055+deep*.14);h*=1-k*(.016+deep*.075);b*=1+.04*k
   if(under&&obj.userData.bottom){
    const ix=((x+Y*.31)*42+time*6.9)&255,iy=((z+Y*.54)*42-time*4.86)&255
    const sun=ripples.texels[((ix+iy*256)<<2)+2]/255
    r+=sun*.36;h+=sun*.4;b+=sun*.23
   }
   if(!under){
    let haze=clamp(-Y*.24,0,.97)
    r=mix(r,.022,haze);h=mix(h,.37,haze);b=mix(b,.46,haze)
   }
  }
  let hr=.79,hg=.91,hb=.97
  if(!under&&mist>0){
   fog=max(fog,ease((d-3)/(100-mist*80))*min(1,mist*1.6))
   const dim=1-shade*.76
   r*=dim;h*=dim;b*=dim;hr*=dim;hg*=dim;hb*=dim
  }
  if(under){
   let up=clamp(((Y-cam.position.y)/d+.43)*.83)
   const range=sqrt((M[0]*x+M[4]*y+M[8]*z+M[12])**2+(M[1]*x+M[5]*y+M[9]*z+M[13])**2+d*d)
   fog=clamp(1-exp(-max(0,range-1.55)*(.025+deep*.006+trench*.026)))
   hr=.018+up*.081;hg=mix(.39,.22,deep)+(.338+deep*.21)*up;hb=mix(.49,.36,deep)+up*.38
   r*=1.14-fog*.25;h*=1.13-fog*.086;b*=1.09
   if(trench){
    hr=mix(hr,.025+.09*up,trench);hg=mix(hg,.069+.311*up,trench);hb=mix(hb,.21+.43*up,trench)
    const dim=trench*ease((range-2.55)/11)
    r*=1-.26*dim;h*=1-.2*dim;b*=1-.01*dim
   }
   const fade=clamp((range-43.55)/28)
   const u=fade*fade*(3-2*fade)
   r=mix(mix(r,hr,fog),red/255,u);h=mix(mix(h,hg,fog),green/255,u);b=mix(mix(b,hb,fog),blue/255,u)
   fog=0
  }
  T[j+3]=255*mix(r,hr,fog);T[j+4]=255*mix(h,hg,fog);T[j+5]=255*mix(b,hb,fog)

  }
  for(let i=0;i<endI;i+=3){
  let a=I[i]*6,b=I[i+1]*6,c=I[i+2]*6
  if(T[a+2]<0||T[b+2]<0||T[c+2]<0)continue
  let ax=T[a],ay=T[a+1],bx=T[b],by=T[b+1],cx=T[c],cy=T[c+1]
  let x0=max(0,Math.ceil(min(ax,bx,cx))),x1=min(W-1,max(ax,bx,cx)),y0=max(0,Math.ceil(min(ay,by,cy))),y1=min(H-1,max(ay,by,cy))
  if(x1<x0||y1<y0)continue
  let dx=bx-ax,dy=by-ay,ex=cx-ax,ey=cy-ay,det=dx*ey-dy*ex
  if(abs(det)<1e-7)continue
  let du=ey/det,dv=-dy/det
  for(let y=y0;y<=y1;y++){
  let u=(x0-ax)*du-(y-ay)*ex/det,v=(x0-ax)*dv+(y-ay)*dx/det
  for(let x=x0,j=y*W+x0;x<=x1;x++,j++,u+=du,v+=dv){
  let w=1-u-v
  if(u<0||v<0||w<0)continue
  let iz=w*T[a+2]+u*T[b+2]+v*T[c+2]
  if(iz<=zbuf[j])continue
  if(mask&&iz*uniforms.sight.value.x>1){
   const r=uniforms.sight.value.y
   const s=uniforms.spine.value,dx=s.z-s.x,dy=s.w-s.y
   const X=x-W*.5-s.x,Y=H*.5-y-s.y,t=clamp((X*dx+Y*dy)/max(1,dx*dx+dy*dy))
   const edge=((X-t*dx)**2+(Y-t*dy)**2)/(r*r)
   const depth=1/iz,feather=1.62+.84*(1-ease((depth-.35)/1.85))
   let cover=max(1-ease((depth-.09)/.67),(1-ease((sqrt(edge)-.47)/(feather-.47)))*ease((uniforms.sight.value.x-depth)/.36))
   if(obj.material===towerMaterial&&uniforms.towerFade.value){
    const height=P[a/2+1]*w+P[b/2+1]*u+P[c/2+1]*v
    if(P[a/2+2]*w+P[b/2+2]*u+P[c/2+2]*v>1.32)
     cover=max(cover,uniforms.towerFade.value*ease((height-.94)/.31))
   }
   const noise=52.982*((x*.06711+y*.00584)%1)
   if(cover>noise%1)continue
  }
  let alpha=sea&&zbuf[j]&&!under?.39+.61*clamp((1/zbuf[j]-1/iz)*.69):1
  zbuf[j]=iz
  let q=j*4
  if(alpha===1){
   pix[q]=w*T[a+3]+u*T[b+3]+v*T[c+3]
   pix[q+1]=w*T[a+4]+u*T[b+4]+v*T[c+4]
   pix[q+2]=w*T[a+5]+u*T[b+5]+v*T[c+5]
  }else for(let l=0;l<3;l++)pix[q+l]=mix(pix[q+l],w*T[a+3+l]+u*T[b+3+l]+v*T[c+3+l],alpha)
  if(relief&&iz>.045){
   const X=(P[a/2]+P[a/2+1]*.37)*w+(P[b/2]+P[b/2+1]*.37)*u+(P[c/2]+P[c/2+1]*.37)*v
   const Z=(P[a/2+2]+P[a/2+1]*1.12)*w+(P[b/2+2]+P[b/2+1]*1.12)*u+(P[c/2+2]+P[c/2+1]*1.12)*v
   const grain=grainMap.pixels[(Math.floor(X*80.64)&255)+((Math.floor(Z*80.64)&255)<<8)]
   const f=1+(grain-128)*.0032*clamp((iz-.045)*12)
   pix[q]*=f;pix[q+1]*=f;pix[q+2]*=f
  }
  if(U){
  let tx=U[a/2]*w+U[b/2]*u+U[c/2]*v,ty=U[a/2+1]*w+U[b/2+1]*u+U[c/2+1]*v
  let f=1+(undercoat.texels[((floorCoord(ty))<<9)+floorCoord(tx)]-131)*.00235
  pix[q]*=f;pix[q+1]*=f;pix[q+2]*=f
  }
  if(sea){
   // Perspective-correct world samples keep the ripples fixed to the sea
   // when the camera orbits or the otter swims across the bay.
   const u0=w*T[a+2]/iz,u1=u*T[b+2]/iz,u2=1-u0-u1
   const X=P[a/2]*u0+P[b/2]*u1+P[c/2]*u2,Z=P[a/2+2]*u0+P[b/2+2]*u1+P[c/2+2]*u2
   const k=4*(((X*43-time*8.96+8192)&255)+(((Z*68-time*4.35+8192)&255)<<8))
   const k2=4*(((Z*103+time*6.3+16384)&255)+(((X*150+time*11+24576)&255)<<8))
   const slope=ripples.texels
   const gloss=clamp(iz*7)
   const wave=((slope[k+3]-128)*.005+(slope[k2+3]-128)*.002*gloss)*gloss
   const fleck=wave*(under?34:12)+max(0,wave-.45)*14
   if(!under){
    const xx=clamp(Math.round(x+(slope[k]-128)*W*.00015*gloss),0,W-1)
    const yy=clamp(Math.round(y+((slope[k+1]-128)*.00046+wave*.013)*H*gloss),0,H-1)
    const n=(yy*W+xx)*4
    const edge=1-clamp(cam.position.y*iz)
    const strength=(.048+.249*edge**4+(mirrorPix[n+3]?.109:0))*alpha
    for(let l=0;l<3;l++)pix[q+l]=mix(pix[q+l],mirrorPix[n+3]?mirrorPix[n+l]:117+48*l,strength)+fleck
   }else{
    pix[q]+=fleck;pix[q+1]+=fleck;pix[q+2]+=fleck*.87
   }
  }
  pix[q+3]=255
  }}}
  }
  if(refreshMirror(W,H,time,under)){
  mirrorPass=true
  cam.matrixWorldInverse.multiply(flipY)
  fr.setFromProjectionMatrix(vp.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse))
  pier.traverse(draw);ferry.traverse(draw);for(let cutter of cutters)cutter.boat.traverseVisible(draw);for(let craft of boards)craft.root.traverseVisible(draw);otter.traverseVisible(draw);for(let friend of family){friend.root.traverseVisible(draw);draw(friend.distant)}
  for(let m of scene.children)if(m.userData.island)draw(m)
  mirrorPass=false
  cam.matrixWorldInverse.multiply(flipY)
  fr.setFromProjectionMatrix(vp.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse))
  if(!mirrorPix||mirrorPix.length!==pix.length)mirrorPix=new Uint8ClampedArray(pix.length)
  mirrorPix.set(pix);zbuf.fill(0);pix.fill(0)
  }
  scene.traverseVisible(draw);if(under)glints(pix,focal)
  if(focus){
   if(scratch?.length!==pix.length)scratch=new Uint8ClampedArray(pix.length)
   soften(pix,zbuf,W,H,focus,scratch)
  }
  cpu.putImageData(frame,0,0)
 }
 return {hardware,software,releaseLens(){lens?.dispose();lens=scratch=null}}
}
