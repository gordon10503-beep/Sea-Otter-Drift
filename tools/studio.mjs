// The production entry point has no dependency on this server or its panel.
import {createServer} from 'node:http'
import {existsSync,readFileSync} from 'node:fs'
import {pathToFileURL} from 'node:url'

const root=new URL(existsSync(new URL('../dist/bay.js',import.meta.url))?'../dist/':'../',import.meta.url)
const defaults=await import(new URL('tuning.js',root))
const instrument=`
import {mount} from './panel.mjs'
mount({
  pos,vel,courses,tram,patrol,mischief,relics,forest,
  look(angle,tilt){manual=true; orbit=yaw=angle; pitch=tilt; diveMode=pos.y<0}
})
`

export function studio(){
 return createServer((req,res)=>{
  const path=req.url.split('?')[0]
  res.setHeader('Cache-Control','no-store')
  if(req.method!=='GET'||!/^\/(?:index\.html|panel\.mjs|[a-zA-Z0-9_-]+\.js)?$/.test(path)){
   res.writeHead(404).end()
   return
  }
  const name=path==='/'?'index.html':path.slice(1)
  const file=name==='panel.mjs'?new URL('./panel.mjs',import.meta.url):new URL(name,root)
  if(!existsSync(file)){res.writeHead(404).end();return}
  let data=readFileSync(file,'utf8')
  if(name==='bay.js')data+=instrument
  if(name==='saves.js')data=`
    const storage=new Map()
    const localStorage={getItem:k=>storage.get(k)??null,setItem:(k,v)=>storage.set(k,v)}
  `+data
  if(name==='tuning.js'){
   data="import {tune} from './panel.mjs'\n"+Object.entries(defaults).map(([key,values])=>
    'export const '+key+'=tune('+JSON.stringify(key)+','+JSON.stringify(values)+')'
   ).join('\n')
  }
  res.setHeader('Content-Type',name==='index.html'?'text/html; charset=utf-8':'text/javascript; charset=utf-8')
  res.end(data)
 })
}

if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 studio().listen(4173,'127.0.0.1',()=>console.log('Sea Otter Drift preview at http://127.0.0.1:4173/'))
}
