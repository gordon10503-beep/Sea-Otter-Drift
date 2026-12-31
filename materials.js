import * as T from './three.js'
import {V} from './math.js?v=83'

// Each game instance owns one uniform set shared across all material variants.
export function createMaterials({undercoat,ripples,grainMap}){
const uniforms={fogBank:{value:0},gust:{value:0},front:{value:new T.Vector2()},towerFade:{value:0},spine:{value:new T.Vector4()},sight:{value:new T.Vector2()},reliefMap:{value:grainMap.texture},pile:{value:undercoat.texture},slopeMap:{value:ripples.texture},mirror:{value:0},reflection:{value:null},screenSize:{value:new T.Vector2()},wet:{value:0},clock:{value:0},
 lamp:{value:V()},lampDir:{value:V()},lit:{value:0}}
function material(water=false,fur=false,land=false,player=false){
 return new T.ShaderMaterial({defines:fur?{FUR:1}:land?{COAST:1}:{},side:T.DoubleSide,uniforms,vertexColors:true,transparent:water,depthWrite:!water,
 vertexShader:`varying vec3 col,wp;varying float d;
 ${water?'attribute vec3 seaInfo;varying vec3 waterData;':''}
 #ifdef TOWER
 varying vec2 deck;
 #endif
 #ifdef BOUGHS
 uniform float gust,clock;
 #endif
 #ifdef FUR
 attribute vec3 strand,coatNormal;
 varying vec3 hair;
 varying vec4 furLight;
 uniform float clock;
 #endif
 void main(){
 vec3 localPos=position;
 #ifdef BOUGHS
 // The two detail meshes bend in the same world-space gust. Bark is
 // warmer than the needles, which keeps trunks and roots stationary.
 float tip=smoothstep(.007,.11,color.g-color.r);
 float gustPhase=position.x*.75+position.z*.38-clock*1.78;
 localPos.xz+=vec2(1.,.42)*tip*gust*(sin(gustPhase)+.35*sin(2.34*gustPhase+position.y));
 #endif
 #ifdef TOWER
 deck=position.yz;
 #endif
 ${water?'waterData=seaInfo;':''}
 #ifdef FUR
 hair=strand;
 vec3 normalW=normalize(mat3(modelMatrix)*coatNormal);
 vec3 along=normalize(mat3(modelMatrix)*vec3(0.,0.,1.));
 vec3 tangent=normalize(along-normalW*.986*dot(normalW,along));
 vec3 sight=normalize(cameraPosition-(modelMatrix*vec4(position,1.)).xyz);
 vec3 sun=normalize(vec3(-.46,.73,-.87));
 vec3 halfDir=normalize(sight+sun);
 float sheen=dot(halfDir,tangent);
 furLight=vec4(dot(normalW,sun),normalW.y,abs(dot(normalW,sight)),exp(-29.*sheen*sheen));
 float sway=sin(position.z*24.+clock*3.+strand.x*6.28);
 float below=1.-smoothstep(-.08,.052,(modelMatrix*vec4(position,1.)).y);
 localPos+=strand.z*vec3(.085*sway,.053*cos(clock*2.9+position.x*20.),.08+below*.16);
 localPos-=coatNormal*strand.z*(.19*below);
 #endif
 wp=(modelMatrix*vec4(localPos,1.)).xyz;col=color;vec4 p=viewMatrix*vec4(wp,1.);d=-p.z;gl_Position=projectionMatrix*p;}`,
 fragmentShader:`varying vec3 col,wp;varying float d;uniform float wet,clock,mirror;uniform vec2 front;uniform float fogBank,gust;uniform sampler2D reflection,slopeMap;uniform vec2 screenSize;
 ${water?'varying vec3 waterData;':''}
 #ifdef TOWER
 uniform float towerFade;
 varying vec2 deck;
 #endif
 uniform vec2 sight;uniform vec4 spine;
 uniform vec3 lamp,lampDir;uniform float lit;
 #ifdef COAST
 uniform sampler2D reliefMap;
 #endif
 #ifdef FUR
 varying vec3 hair;
 varying vec4 furLight;
 uniform sampler2D pile;
 #endif
 float hash(vec2 p){vec3 q=fract(p.xyx*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
 float noise(vec2 p){vec2 i=floor(p),u=fract(p);u=u*u*(3.-2.*u);
 return mix(mix(hash(i),hash(i+vec2(1,0)),u.x),mix(hash(i+vec2(0,1)),hash(i+1.),u.x),u.y);}
 void main(){
 if(mirror>.5 && wp.y<-.015)discard;vec3 c=col;float a=1.;float viewAlpha=1.;
 ${player?'':`
 // Only cut pixels between the viewer and swimmer. Merged reefs and the
 // rest of a passing animal stay visible outside this feathered aperture.
 if(mirror<.5 && d<sight.x){
  vec2 px=gl_FragCoord.xy-screenSize*.5;
  vec2 axis=spine.zw-spine.xy;
  vec2 v=px-spine.xy;
  float t=clamp(dot(v,axis)/max(1.,dot(axis,axis)),0.,1.);
  float r=length(v-axis*t)/sight.y;
  float feather=1.62+.84*(1.-smoothstep(.35,2.2,d));
  float cover=(1.-smoothstep(.47,feather,r))*smoothstep(0.,.36,sight.x-d);
  cover=max(cover,1.-smoothstep(.09,.76,d));
  #ifdef TOWER
  if(deck.y>1.32)cover=max(cover,towerFade*smoothstep(.94,1.25,deck.x));
  #endif
  ${water?'viewAlpha=1.-cover;':'if(cover>0. && cover>fract(52.982*fract(dot(floor(gl_FragCoord.xy),vec2(.06711,.00584)))))discard;'}
 }`}
 #ifdef COAST
 vec2 coord=(wp.xz+wp.y*vec2(.37,1.12))*.315;
 float grain=texture2D(reliefMap,coord).r-.5;
 float mottling=texture2D(reliefMap,wp.xz*.187+wp.y*vec2(-.14,.07)).r-.5;
 float stone=1.-smoothstep(.051,.23,abs(c.r-c.b));
 c*=1.+grain*mix(.46,.91,stone)+.39*mottling;
 // A wet edge follows the broken grain. Patches of ochre lichen
 // interrupt the exposed grey faces above the reach of the wash.
 float edge=wp.y+grain*.36+mottling*.15;
 float dampStone=(1.-smoothstep(.015,.46,edge))*smoothstep(-.84,-.16,edge);
 c*=1.-(.19+.12*stone)*dampStone;
 float patches=smoothstep(.09,.25,grain+.63*mottling)*smoothstep(.29,.61,edge)*stone;
 c=mix(c,c*vec3(1.12,1.04,.53),patches*.79);
 #endif
 #ifdef FUR
 float grain=texture2D(pile,hair.xy).r-.51;
 float roots=1.-smoothstep(.001,.013,hair.z);
 float damp=1.-smoothstep(-.025,.105,wp.y+grain*.028);
 float tips=smoothstep(.004,.021,hair.z);
 float key=smoothstep(-.41,.97,furLight.x);
 float skyLight=clamp(.54+.45*furLight.y,0.,1.);
 float rim=pow(clamp(1.-furLight.z,0.,1.),3.);
 c*=1.+grain*(.51+.21*roots)-damp*.128-.064*roots;
 c*=vec3(.732,.794,.831)+skyLight*vec3(.108,.118,.139)+key*vec3(.208,.16,.102);
 c+=vec3(.051,.079,.078)*(1.-skyLight)*(1.-roots*.7);
 // Broken, narrow highlights run along damp guard hairs and pick up sky light.
 float sheen=furLight.w*(.16+.84*key)*(.6+.4*damp);
 c+=vec3(.997,.985,.953)*(sheen*.18+rim*.12)*(.17+tips)*(.72+grain);
 c+=vec3(.064,.085,.11)*rim*skyLight;
 #endif
 ${water?`
 // Three bands of wind ripples, transported in different directions.
 // The broad slope comes from the displaced mesh, including boat wakes.
 vec2 p=wp.xz,wind=vec2(.035,.017)*clock;
 vec4 drift=texture2D(slopeMap,p*vec2(.061,.103)+wind*.41);
 vec2 field=(drift.rg-.5)*.048;
 vec4 chop=texture2D(slopeMap,p*vec2(.203,.323)-wind+field);
 vec4 grain=texture2D(slopeMap,p.yx*vec2(.58,.91)+wind.yx*1.72+(chop.gr-.5)*.043);
 vec2 wrinkle=(drift.rg-.5)*.32+(chop.rg-.5)*.30+(grain.gr-.5)*.16;
 // Long smooth patches between small capillary ripples. Use the existing
 // slope samples for streaks so phones need no extra texture reads.
 float lee=waterData.z;
 float slick=smoothstep(.37,.7,drift.a*.69+chop.b*.31);
 wrinkle*=mix(1.,.68,slick)*(1.-lee*.56);
 vec3 geometryNormal=normalize(cross(dFdx(wp),dFdy(wp)));
 if(geometryNormal.y<0.)geometryNormal=-geometryNormal;
 vec3 n=normalize(vec3(wrinkle.x,1.,wrinkle.y)+.46*geometryNormal);
 vec3 eye=normalize(cameraPosition-wp);
 float cosine=clamp(abs(dot(n,eye)),.0,1.);
 float grazing=1.-cosine;
 float fr=.022+.978*grazing*grazing*grazing*grazing*grazing;
 float deep=smoothstep(.04,7.6,waterData.x);
 float light=dot(vec3(drift.a,chop.a,grain.a)-.5,vec3(.67,.38,.19));
 float foamy=smoothstep(.038,.41,waterData.y*(.53+.96*grain.a+.55*chop.b));
 float crest=smoothstep(.69,.94,drift.a*.49+chop.a*.31+grain.a*.2);
 float margin=waterData.x+.17*(chop.a-.5)+.1*(grain.a-.5);
 float lace=1.-smoothstep(.035,.14,abs(margin-.24-.12*drift.a));
 foamy=max(foamy,lace*smoothstep(.25,.82,grain.b*.58+chop.a*.42)*(.93-.39*lee));
 float roughness=.034+.12*abs(chop.a-.5)+.17*foamy;
 vec2 uv=gl_FragCoord.xy/screenSize;
 uv+=(wrinkle+.18*geometryNormal.xz)*(1.-lee*.31)*vec2(.058,.169)*(.4+.6*smoothstep(.25,5.,d));
 vec4 reflected=texture2D(reflection,clamp(uv,.003,.997));
 vec3 sky=mix(vec3(.24,.54,.73),vec3(.74,.87,.91),pow(1.-abs(eye.y),3.));
 vec3 image=mix(sky,reflected.rgb,reflected.a);
 // Longer paths absorb more red. At a grazing angle even clear turquoise
 // shallows give way to a hazy reflection, with limited direct glare.
 float path=max(0.,waterData.x)/(.26+.74*cosine);
 vec3 transmission=exp(-vec3(.39,.12,.075)*min(18.,path));
 c*=.88+.12*transmission;
 c+=vec3(.084,.159,.151)*light+vec3(.012,.028,.036)*crest;
 c+=vec3(.047,.106,.079)*(chop.b+grain.b)*(1.-deep);
 float gloss=clamp(.054+fr*.63+reflected.a*(.118+.126*lee)+.047*slick-roughness*.51,.045,.74);
 c=mix(c,image,gloss);
 vec3 sun=normalize(vec3(-.45,.46,-.89));
 float align=max(0.,dot(reflect(-eye,n),sun));
 float sparkle=pow(align,328.)*(.043+.065*grain.a)+.013*pow(align,38.);
 c+=vec3(1.,.94,.78)*sparkle*(1.18+.61*slick);
 c+=vec3(.048,.09,.097)*crest*(1.-lee);
 c=mix(c,vec3(.806,.963,.94),foamy*(.48+.31*grain.a));
 a=clamp(.207+.66*fr+.083*deep+.038*d+.55*foamy,.24,.997);
 if(wet>.5){
  // Total internal reflection outside the underwater window.
  float windowLight=smoothstep(.63,.707,cosine);
  float beam=pow(max(0.,dot(-eye,normalize(vec3(-.29,.808,-.54)))),34.);
  vec3 scatter=mix(vec3(.01,.17,.235),vec3(.064,.524,.57),abs(eye.y));
  c=mix(scatter,vec3(.69,.93,.91),windowLight*(.69+.25*drift.a));
  c+=vec3(.46,.56,.42)*beam*(chop.a+.36*grain.b)+vec3(.185,.24,.213)*light;
  c=mix(c,vec3(.67,.91,.915),foamy*.46);
  a=.965;
 }`:`
 if(wp.y<-.02){
 float y=min(1.,-wp.y*1.8);
 vec2 p=wp.xz+wp.y*vec2(.31,.54);
 float level=clamp(-wp.y*.063,0.,1.);
 vec3 waves=texture2D(slopeMap,p*.165+vec2(.027,-.019)*clock).rgb;
 vec3 secondary=texture2D(slopeMap,p.yx*.219+(waves.rg-.5)*.036-vec2(.014,.025)*clock).rgb;
 float light=waves.b*.69+secondary.b*.56+waves.b*secondary.b*.29;
 c*=mix(vec3(1.),mix(vec3(.92,1.,1.),vec3(.82,1.01,1.06),level),y);
 c+=vec3(.34,.39,.225)*y*light*(1.-.22*level);
 c=mix(c,vec3(.02,.52,.57),(1.-wet)*min(.94,-wp.y*.21));
 }`}
 if(wp.x<2.8 && wp.x>-25. && wp.y<.8)c*=1.-.39*(1.-smoothstep(1.1,2.1,abs(wp.z+8.2)));
 // Light is absorbed by travelled distance and by the depth of the lit object.
 float depth=max(0.,-cameraPosition.y);

 vec3 ray=normalize(wp-cameraPosition);
 float low=smoothstep(0.,17.,depth);
 float trench=smoothstep(20.,33.,-cameraPosition.y);
 float canopy=1.-smoothstep(4.,12.,length(wp.xz-vec2(16.,1.)));
 float lookUp=smoothstep(-.43,.78,ray.y);
 vec3 haze=mix(vec3(.017,.48,.55),vec3(.025,.29,.46),low);
 haze=mix(haze,mix(vec3(.018,.25,.37),vec3(.012,.16,.31),low),.66*(1.-lookUp));
 haze=mix(haze,vec3(.15,.72,.75),lookUp*.86);
 haze=mix(haze,vec3(.075,.36,.33),canopy*.32);
 haze=mix(haze,mix(vec3(.025,.069,.21),vec3(.115,.38,.64),lookUp),trench);
 float fog=smoothstep(8.,127.,d);
 fog=max(fog,smoothstep(3.,103.-front.x*80.,d)*min(1.,front.x*1.6));
 if(fogBank>0. && wet<=0.){
  float bank=noise(wp.xz*.086+vec2((gust>0.?clock*.024:0.),0.));
  float low=1.-smoothstep(.3,5.5+bank*4.,wp.y);
  fog=mix(fog,smoothstep(3.,32.-low*(7.+bank*12.),d),fogBank);
 }
 vec3 dry=mix(c*(1.-front.y*.76),vec3(.79,.91,.97)*(1.-front.y*.78),fog);
 if(wet>0.){
  float range=max(0.,length(wp-cameraPosition)-1.55);
  fog=1.-exp(-range*(.025+low*.006+canopy*.006+trench*.026));
  c*=vec3(1.13,1.12,1.09)*exp(-vec3(.021,.008,.002)*range);
  c*=mix(vec3(1.),vec3(.74,.8,.99),trench*smoothstep(1.,12.,range));
  c=mix(c,haze,fog);
  vec2 shafts=wp.xz+wp.y*vec2(.37,.19);
  float beam=noise(shafts*.39+clock*.05)*.7+noise(shafts*1.12-clock*.074)*.3;
  c+=vec3(.14,.29,.25)*pow(smoothstep(.35,.89,beam),3.)*(1.-fog)*.68*(1.-trench*.96);
  // Pools of coloured light follow the three cables without shadow passes.
  if(trench>0. && wp.y< -19.){
   vec3 site=wp-vec3(-119.,-30.,106.);
   vec3 east=site-vec3(8.,-1.,4.);
   vec3 west=site-vec3(-7.,0.,7.);
   vec3 south=site-vec3(0.,0.,14.);
   vec3 pools=vec3(.06,.55,.65)/(1.+.16*dot(east,east))
             +vec3(.44,.17,.68)/(1.+.14*dot(west,west))
             +vec3(.8,.41,.11)/(1.+.12*dot(south,south));
   float pulse=.85+.15*sin(clock*1.3+site.x*.52+site.z*.23);
   c+=trench*(1.-fog)*smoothstep(19.,26.,-wp.y)*pulse*
      (pools*.62+vec3(.05,.33,.39)/(1.+.16*dot(site,site)));
  }
  if(lit>.5){
   vec3 q=wp-lamp;
   float r=length(q),spot=smoothstep(.855,.97,dot(q,lampDir)/max(r,.001));
   vec3 edge=cameraPosition-lamp+ray*clamp(dot(lamp-cameraPosition,ray),.0,length(wp-cameraPosition));
   float glow=exp(-5.*length(edge));
   c+=vec3(.96,1.,.76)*(.66*spot*exp(-r*.35)+.78*glow);
  }
  c=mix(c,mix(vec3(.046,.416,.51),vec3(.024,.071,.208),trench),smoothstep(42.,70.,range));
 }
 c=mix(dry,c,wet);
 gl_FragColor=vec4(c,a*viewAlpha);
 }`})
}
const landscape=material(false,false,true),solid=material(),liquid=material(true),coat=material(false,true)
return {uniforms,material,landscape,solid,liquid,coat}
}
