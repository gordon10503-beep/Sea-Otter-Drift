import {slots,readText,writeText} from './saves.js?v=82'
// Lightweight, original procedural sound. No recordings, network requests or microphone.
let ctx,out,filter,grain,surf,hum,water=false,enabled=true
const random=Math.random
enabled=readText(slots.audio)!=='off'
const icon=document.getElementById('sound')
function display(){
 icon.setAttribute('aria-pressed',String(enabled))
 icon.setAttribute('aria-label',enabled?'Mute sounds':'Enable sounds')
 document.getElementById('waves').style.display=enabled?'':'none'
 document.getElementById('quiet').style.display=enabled?'none':''
}
display()
function start(){
 if(!enabled)return
 try{
 if(!ctx){
  const Audio=window.AudioContext||window.webkitAudioContext
  if(!Audio)return
  ctx=new Audio()
  filter=ctx.createBiquadFilter()
  filter.frequency.value=10000
  filter.Q.value=.33
  out=ctx.createGain();out.gain.value=.68
  let limit=ctx.createDynamicsCompressor()
  limit.threshold.value=-16;limit.ratio.value=5;limit.attack.value=.006
  filter.connect(out);out.connect(limit);limit.connect(ctx.destination)
  grain=ctx.createBuffer(1,ctx.sampleRate*3,ctx.sampleRate)
  const data=grain.getChannelData(0)
  for(let j=0;j<data.length;j++)data[j]=random()*2-1
  // Two quiet bands crossfade at the waterline.
  function bed(freq,level){
   let n=ctx.createBufferSource(),f=ctx.createBiquadFilter(),g=ctx.createGain()
   n.buffer=grain;n.loop=true;f.type='lowpass';f.frequency.value=freq
   g.gain.value=level;n.connect(f);f.connect(g);g.connect(filter);n.start()
   return g.gain
  }
  surf=bed(990,.029);hum=bed(230,.05)
  setWater(water,true)
 }
 if(ctx.state==='suspended')ctx.resume().catch(()=>{})
 }catch{enabled=false;display()}
}
window.addEventListener('pointerdown',start,{capture:true})
window.addEventListener('keydown',start,{capture:true})
icon.onclick=()=>{
 enabled=!enabled
 if(enabled)start()
 if(out)out.gain.setTargetAtTime(enabled?.68:0,ctx.currentTime,.02)
 writeText(slots.audio,enabled?'on':'off')
 display()
 if(enabled)call(true)
}
document.addEventListener('visibilitychange',()=>{
 if(!ctx)return
 if(document.hidden)ctx.suspend().catch(()=>{})
 else if(enabled)ctx.resume().catch(()=>{})
})
function note(freq,dur,volume,delay=0,kind='sine',attack=.009,pan=0){
 if(!ctx||!enabled)return
 let t=ctx.currentTime+delay,a=ctx.createGain(),source
 if(kind==='noise'){
  source=ctx.createBufferSource();source.buffer=grain
  let band=ctx.createBiquadFilter();band.type='bandpass';band.frequency.value=freq;band.Q.value=.75
  source.connect(band);band.connect(a)
 }else{
  source=ctx.createOscillator();source.type=kind;source.connect(a)
  const list=Array.isArray(freq)?freq:[freq]
  source.frequency.setValueAtTime(list[0],t)
  for(let i=1;i<list.length;i++)source.frequency.exponentialRampToValueAtTime(list[i],t+dur*i/(list.length-1))
 }
 a.gain.setValueAtTime(0,t);a.gain.linearRampToValueAtTime(volume,t+attack)
 a.gain.exponentialRampToValueAtTime(.00008,t+dur)
 if(pan&&ctx.createStereoPanner){
  let p=ctx.createStereoPanner();p.pan.value=pan;a.connect(p);p.connect(filter)
 }else a.connect(filter)
 source.start(t);source.stop(t+dur+.01)
 return source
}
// A voiced glide with a breath onset, pitch flutter and a softer second formant.
export function call(pup=false,delay=0,pan=0,volume=1){
 if(!ctx||!enabled)return
 const f=(pup?1070:625)*(.95+.11*random())
 for(let j=0;j<(pup?2:1);j++){
  const d=(pup?.205:.425)*(1+random()*.16),start=delay+j*.223
  const curve=Array.from({length:21},(_,i)=>{
   let u=i/20
   return f*(.73+.63*Math.sin(Math.PI*u**.66)-u*.22+.038*Math.sin(u*39))*(1-j*.17)
  })
  for(let h=1;h<=4;h++)note(curve.map(v=>v*h),d,volume*[0,.119,.049,.025,.009][h],start,'sine',d*.25,pan)
  note(f*2.15,d,.049*volume,start,'noise',.042,pan)
 }
}
export function setWater(on,force=false){
 if(on===water&&!force)return
 water=on
 if(!ctx)return
 let now=ctx.currentTime
 filter.frequency.setTargetAtTime(on?1380:10600,now,.105)
 surf.setTargetAtTime(on?.002:.035,now,.17)
 hum.setTargetAtTime(on?.17:.013,now,.21)
 if(!force){
  note(on?620:2350,.59,.23,0,'noise',.033)
  for(let i=0;i<6;i++)bubble(i*.059)
 }
}
export function bubble(delay=0){
 let base=240+random()*520
 note([base,base*1.65,base*1.7],.093,.041,delay,'sine',.005,random()-.5)
}
export function wash(speed,t,air){
 if(ctx&&enabled&&!water&&air?.rain>.03){
  note(3100,.7,.021*air.rain,0,'noise',.11,0)
 }
 if(!ctx||!enabled)return
 const flow=.5+.5*Math.sin(t*.82)
 surf.setTargetAtTime(water?.002:.022+.032*flow+.04*speed+.05*(air?.wind||0)-.012*(air?.cold||0),ctx.currentTime,.19)
 if(speed>.25){
  if(water)bubble()
  else{
   const v=Math.min(1.5,speed)*.044,pan=(random()-.5)*.8
   note(490+random()*250,.57,v,0,'noise',.095,pan)
   note(1120,.32,v*.42,.089,'noise',.046,-pan)
   for(let j=0;j<3;j++){
    const f=235+random()*360
    note([f*.76,f,f*1.4],.075+random()*.075,v*.78,.044+j*.052+random()*.03,'sine',.009,pan)
   }
  }
 }
}
export function dash(){
 if(!ctx||!enabled)return
 // A short push of water, then the quieter fizz of bubbles shedding off the feet.
 note(water?255:425,.33,.18,0,'noise',.023)
 note(water?570:1780,.46,.13,.038,'noise',.069,-.32)
 note(water?730:2760,.37,.10,.09,'noise',.055,.36)
 if(water)for(let i=0;i<5;i++)bubble(i*.042)
}
export function collect(){
 [784,1175,1568].forEach((f,i)=>note(f,.38,.08/(1+i*.22),.071*i))
}
export function knock(hull=false,hard=false,horn=true){
 if(hull){
  for(let i=0;i<2;i++){
   const d=i*.235
   note(2100,.13,.27,d,'noise',.002)
   ;[124,226,351,563,929].forEach((f,j)=>note([f*1.08,f,f*.99],.62-.075*j,.205/(1+j*.48),d,'sine',.003))
  }
  // A short two-note acknowledgement from the ferry.
  if(horn)for(let d of [.78,1.27])for(let n=1;n<=5;n++)
   note([190*n,202*n,202*n,198*n],.56,.13/n,d,'sine',.102,-.18)
 }else{
  note(2770,.075,.31,0,'noise',.002)
  note([690,287,190],.093,.19)
  note(1540,.062,.11,.011)
  if(hard)for(let i=0;i<6;i++)note(900+random()*4400,.084,.14,.026*i,'noise',.001)
 }
}

// Different materials excite different resonances. Each hit has a second,
// slightly higher answer, almost like a two-note conversation.
export function tap(kind,variant=0){
 if(!ctx||!enabled)return
 const pitch=(.97+.07*random())*[1,1.125,.89,1.33][variant%4]
 const timbre={
  ice:variant?[340,1620,3590,.42]:[480,2060,4190,.18],boat:[147,312,691,.28],bell:[599,913,1420,1.15],patrol:[209,422,870,.32],wreck:[102,221,505,.62],office:[123,278,468,.34],wood:[172,398,708,.22],rock:[526,861,1717,.24],reef:[371,761,1261,.18],
  ladder:[665,991,1597,.67],shell:[862,1294,1727,.46],urchin:[588,1156,1755,.135]
 }[kind]
 for(let i=0;i<2;i++){
  const t=i*.235,k=pitch*(1+.114*i)
  if(timbre){
   note(2140,.064,.16,t,'noise',.002)
   timbre.slice(0,3).forEach((f,j)=>note([f*k*1.08,f*k,f*k*.995],timbre[3],.17/(j+1),t,'sine',.002))
  }else if(kind==='tire'){
   note([96,412,145,313,135,191].map(x=>x*k),.37,.13,t,'triangle',.004)
   note(240,.13,.26,t,'noise',.002)
  }else if(kind==='kelp'||kind==='fish'){
   note([520*k,92,65],.129,.16,t,'triangle',.006)
   note(1840,.19,.26,t,'noise',.004)
   bubble(t+.085)
  }else if(kind==='otter'){
   note([468*k,858*k,747*k],.12,.074,t)
  }else if(kind==='sand'){
   note(343,.26,.45,t,'noise',.013)
   note([128*k,52],.19,.17,t)
  }else{
   if(kind==='water')note(1540,.38,.29,t,'noise',.013)
   note([172*k,630*k],.098,.145,t)
   for(let j=0;j<4;j++)bubble(t+j*.042)
  }
 }
 if(kind==='otter')call(true,.34,.21,.85)
 if(kind==='fish')note([771,1224,454],.23,.08,.32)
 if(kind==='ladder')note(1582*pitch,.5,.055,.43)
}
export function whistle(forgiven){
 if(forgiven){
  for(let [i,f] of [587,740,880,1175].entries())note(f,.38,.057,i*.084)
 }else{
  note([535,736,669],.33,.096,0,'triangle')
  note([640,510,432],.34,.076,.31,'triangle')
 }
}

export function beacon(stage){
 const f=[196,294,370,440,588,784][stage]
 note(f,.93,.095,0,'sine',.045)
 note(f/2,1.06,.06,.065,'sine',.063)
 if(stage===4){note(93,1.83,.13,0,'noise',.18);bubble(.21);bubble(.57)}
}

// Project Drift's recorded call and distant reply. Uses the normal mute and water mix.
export function surveySignal(){
 for(const [i,f] of [330,440,660,330].entries()){
  note([f*.98,f,f],.46,i===3?.052:.095,[0,.24,.48,1.28][i],'sine',.017)
 }
 bubble(.84)
}

// Original, repeatable reconstructions of two field recordings. Both keep
// the same reference ping. Never capture the microphone or the player's calls.
let take=[]
export function stopTake(){
 for(const source of take)source.stop()
 take=[]
}
export function fieldTake(recent){
 stopTake()
 start()
 if(!ctx||!enabled)return false
 const play=(...args)=>take.push(note(...args))
 play(290,2.85,.14,0,'noise',.31)
 for(let i=0;i<10;i++)play([105,86],.34,.059,i*.24,'triangle',.035,-.38+.07*i)
 play([538,522],.38,.093,.51,'sine',.01)
 if(recent){
  play([406,687,789,645,392],.52,.13,.94,'sine',.081,-.44)
  for(const t of [1.72,2.07])play([750,1120,886,638],.27,.097,t,'sine',.049,.49)
 }
 return true
}

// Original nonmusical calls. Keep the upper partial audible on phone speakers.
export function whales(level,reply){
 const delay=reply?.52:0
 for(const [f,v] of [[1,.115],[2,.036],[3,.013]]){
  note([148,117,112,124,106,86].map(h=>f*h),2.65,v*level,delay,'sine',.54,-.24)
 }
 note([325,372,378,341,276],1.38,level*.056,delay+1.48,'sine',.25,.28)
}
export function blow(level){
 note(940,1.43,.15*level,0,'noise',.12)
 note(310,1.64,.22*level,.08,'noise',.09)
}
export function salvage(id){
 if(id===2){
  for(const d of [0,.32,.66])note([823,812],.48,.094/(1+d*7),d)
  whales(.58,true)
 }else{
  note([123,86,144,82],1.05,.046,0,'triangle',.17)
  for(let i=0;i<(id?9:4);i++)note(522, .19,.083,i*.27,'noise')
 }
}
