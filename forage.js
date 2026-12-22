// Match by position and species so a reordering of forage sites cannot
// transfer a cooldown to a different reef. Active play still uses game time.
const key=item=>[item.type,item.model.position.x,item.model.position.z].join('/')
export function recordPickup(stats,item,duration,now=Date.now()){
 const resting=stats.resting??={}
 for(const id of Object.keys(resting))if(resting[id]<=now)delete resting[id]
 resting[key(item)]=now+duration*1000
 if(item.type){
  stats.holding=true
  if(item.bed)stats.bed=item.bed
  else delete stats.bed
 }
}
export function restoreForage(picks,stats,saved,now=Date.now()){
 for(const item of picks){
  if(stats.holding&&item.bed&&saved?.bed===item.bed)stats.bed=item.bed
  const id=key(item),expiry=saved?.resting?.[id]
  if(!Number.isFinite(expiry)||expiry<=now)continue
  item.until=Math.min(item.type?76:62,(expiry-now)/1000)
  item.model.visible=false
  const resting=stats.resting??={}
  resting[id]=now+item.until*1000
 }
}

// Restore only mission beds. A carried urchin can still finish its own bed.
export function resetBeds(patches,stats){
 for(const {item,id} of patches){
  if(!item||stats.holding&&stats.bed===id)continue
  item.until=0
  item.model.visible=true
  if(stats.resting)delete stats.resting[key(item)]
 }
}
