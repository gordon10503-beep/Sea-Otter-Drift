import {companionRules as friends,rewards} from './tuning.js?v=82'
import {LIMIT} from './world.js?v=107'
// The recovery state is deliberately smaller than the scene. A refresh can't
// restore confiscated gear, refill shell gifts or reset a failed stone search.
export function restore(saved,earned){
 const reserve=saved?.gifts
 return {friends:Array.isArray(saved?.friends)?saved.friends.filter(k=>typeof k==='string'):[],
  gifts:Math.max(0,Math.min(rewards.maxGifts,Number.isInteger(reserve)?reserve:earned)),
  trial:[0,1,2].includes(saved?.trial)?saved.trial:0,missing:saved?.missing===true}
}
export const odds=trial=>[1/3,2/3,1][trial]
export function inspect(gear,roll=Math.random()){
 if(!gear.missing)return false
 if(gear.trial===2||roll<odds(gear.trial)){
  gear.missing=false;gear.trial=0
  return true
 }
 gear.trial++
 return false
}
export function spend(gear){
 if(gear.gifts<1)return false
 gear.gifts--;return true
}
// A new beach pebble sits in clear water, away from the place of capture.
// Later candidates are close enough for a short swim, never at the same spot.
export function findBed(pos,trial,floor,clear,start=Math.random()*6.283185){
 for(let j=0;j<400;j++){
  const a=start+2.399963*j
  const r=(trial?5:14)+j%4+Math.floor(j/64)*2
  const x=pos.x+r*Math.cos(a),z=pos.z+r*Math.sin(a),y=floor(x,z)
  if(Math.hypot(x,z)>LIMIT-3||y> -2||!clear(x,y,z))continue
  return {x,y,z}
 }
 throw new Error('No clear seabed for a replacement stone')
}

// An otter can give a welcome gift on its first invitation only. Keep
// this alongside the pouch so a refresh cannot reroll the same friend.
export function welcome(gear,id,roll=Math.random){
 if(!id||gear.friends.includes(id))return false
 gear.friends.push(id)
 if(roll()>=friends.welcomeChance||gear.gifts>=rewards.maxGifts)return false
 gear.gifts++
 return true
}
export function perks(followers,nearby){
 return {swim:Math.min(friends.maxSwimPercent,followers*friends.swimPercent),slow:Math.min(friends.maxSlowPercent,nearby*friends.slowPercent)}
}
export function prize(gear){
 gear.gifts=rewards.maxGifts
 return rewards.collapsePoints
}
