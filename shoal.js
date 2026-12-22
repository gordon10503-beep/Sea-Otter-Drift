// A sleepy little stuffed reef shark with a stitched smile and a star patch.
export function plush(Shape,beam,tint){
 const g=new Shape(),blue=0x4186ab,cream=0xffefd3,ink=0x172737
 g.grid(36,36,(u,v)=>{
  const a=2*Math.PI*u,y=Math.cos(a),r=.48*Math.sqrt(1-(2*v-1)**2)*(1.31-v)
  return [r*Math.sin(a),y*r*.87,2*v-1,tint(y<-.26?cream:blue,.86+.14*y)]
 })
 for(const d of [-1,1]){
  g.ball(.35*d,.068,-.63,.044,.046,.045,ink)
  g.ball(.37*d,.084,-.663,.011,.011,.011,cream)
  g.ball(.47*d,-.11,-.12,.345,.062,.149,blue,0,-d*.48,-d*.35)
  g.ball(0,d*.145,.99,.062,.243,.101,blue,-d*.5)
  for(let i=0;i<8;i++){
   const p=t=>[d*.28*t,-.102+.082*t*t,-.966+.154*t*t]
   beam(g,p(i/8),p((i+.94)/8),.012,ink)
  }
  for(let i=0;i<3;i++)beam(g,[.431*d,0,-.42+i*.063],[.429*d,-.067,-.399+i*.063],.01,0x265779)
 }
 g.ball(0,.424,.04,.073,.262,.134,blue,.43)
 for(let i=0;i<5;i++){
  const a=i*2*Math.PI/5
  beam(g,[0,.362,-.57],[.086*Math.sin(a),.362+.05*Math.cos(a),-.57+.086*Math.cos(a)],.018,0xffbf46)
 }
 return g.mesh()
}
