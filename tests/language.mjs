import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {stories,translate} from '../language.js'

test('Traditional Chinese includes a title, a story and a lead for every current journal page',()=>{
 assert.equal(Object.keys(stories).length,38)
 for(const fields of Object.values(stories)){
  assert.equal(fields.length,3)
  for(const line of fields)assert.match(line,/\p{Script=Han}/u)
 }
 const html=readFileSync(new URL('../index.html',import.meta.url),'utf8')
 assert.equal((html.match(/<p data-guide>/g)||[]).length,25)
 assert.equal((html.match(/<span lang="zh-Hant">/g)||[]).length,25)
})
test('English is the default, language reads only its own slot and keeps numeric depth',async()=>{
 assert.equal(translate('Dive'),'Dive')
 globalThis.localStorage={getItem(key){assert.equal(key,'otter-language-v1');return 'zh-Hant'}}
 try{
  const {translate:t}=await import('../language.js?traditional')
  assert.equal(t('Dive'),'下潛')
  assert.equal(t('Turn red valve'),'轉動紅色閥門')
  assert.equal(t('“One express ride coming up!”  +5 collection'),'「坐穩了，要加速了！」 +5 收藏分')
  assert.equal(t('▶ Play'),'▶ 播放')
  assert.equal(t('12.5 m deep'),'水深 12.5 米')
  assert.equal(t('Roam · 3'),'解散 · 3')
  assert.equal(t('Starfall Deep'),'Starfall Deep')
 }finally{delete globalThis.localStorage}
})
