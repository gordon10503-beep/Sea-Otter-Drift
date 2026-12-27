// Each drawing owns its strokes so the same icon works on the HUD and in
// the map dialog. Only these constant strings go into the buttons.
const cloud='<path d="M6 14a4 4 0 0 1-.25-8 6 6 0 0 1 11.58.77A3.66 3.66 0 1 1 18 14Z" fill="#83bfdd" fill-opacity=".26"/>'
const drawings={
 Auto:'<path d="M3 10a9.2 9.2 0 0 1 16.8-3L21 9m0-5v5h-5M21 14a9.2 9.2 0 0 1-16.8 3L3 15m0 5v-5h5"/><circle cx="12" cy="12" r="3.1" fill="#ffda83" stroke="none"/>',
 Clear:'<g stroke="#ffda83"><circle cx="12" cy="12" r="4.4" fill="#ffda83"/><path d="M12 1.6v2.2M12 20.2v2.2M1.6 12h2.2m16.4 0h2.2M4.65 4.65l1.6 1.6m11.5 11.5 1.6 1.6m-14.7 0 1.6-1.6m11.5-11.5 1.6-1.6"/></g>',
 Rain:cloud+'<path d="M7.6 17.3 6 20.5m6.6-3.2-2.2 4.5m7.2-4.5L16 20.5" stroke="#93ddff" stroke-width="2.1"/>',
 Storm:cloud+'<path d="M12 9.5h4.5l-3.6 5H17l-8 8 2.2-6h-4Z" fill="#ffda83" stroke="#ffda83" stroke-width="1.1"/>',
 Fog:'<path d="M7 11a5 5 0 0 1 10 0M12 2v1M4.4 4.8l1 1m13.2 0 1-1" stroke="#ffda83"/><path d="M2 11h20M5 15.5h10m4 0h2M3 20h3m4 0h9"/>',
 Snow:'<path d="M12 2v20M3.34 7l17.32 10M3.34 17 20.66 7"/><path d="m9 3.8 3 2.6 3-2.6m-6 16.4 3-2.6 3 2.6M3.4 10.5l3.8-1.3-.8-3.9m11.2 13.4-.8-3.9 3.8-1.3m-17.2 0 3.8 1.3-.8 3.9M17.6 5.3l-.8 3.9 3.8 1.3" stroke="#aadfff" stroke-width="1.55"/>'
}
function icon(name){
 return '<svg aria-hidden="true" focusable="false" viewBox="0 0 24 24"><g fill="none" stroke="#fff5da" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">'+drawings[name]+'</g></svg>'
}

export function weatherHud({$,air,open,close}){
 const button=$('weather'),sky=$('skyIcon'),badge=$('weatherAuto'),select=$('forecast')
 const choices=Object.keys(drawings)
 let mode='Auto',shownMode,current
 function refresh(){
  if(shownMode===mode&&current===air.name)return
  if(shownMode!==mode){
   shownMode=mode
   select.value=mode
   badge.hidden=mode!=='Auto'
   for(const name of choices){
    const pick=$('pick'+name),selected=String(mode===name)
    pick.dataset.selected=selected
    pick.setAttribute('aria-pressed',selected)
   }
  }
  if(current!==air.name){
   current=air.name
   sky.innerHTML=icon(current)
  }
  const setting=mode==='Auto'?'Auto':mode===current?'Manual':mode+' selected'
  button.title='Weather · '+setting+' · Now '+current
  button.setAttribute('aria-label',button.title)
 }
 function choose(name){
  if(!choices.includes(name)){
   select.value=mode
   return
  }
  mode=name
  air.choose(mode)
  refresh()
 }
 for(const name of choices){
  const pick=$('pick'+name)
  pick.innerHTML=icon(name)+'<span>'+name+'</span>'
  pick.onclick=()=>{choose(name);close()}
 }
 button.onclick=()=>open()
 badge.textContent='A'
 badge.setAttribute('aria-hidden','true')
 select.onchange=()=>choose(select.value)
 refresh()
 return refresh
}
