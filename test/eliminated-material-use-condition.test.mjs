import test from 'node:test';
import assert from 'node:assert/strict';
import {conditionScreen} from '../src/whole-source-operational-screen.mjs';
import {readFile} from 'node:fs/promises';
test('actual retained complete material-removal benefit preserves the no-longer-needed use role',async()=>{
 const p=JSON.parse(await readFile(new URL('../src/public-draft-result-pack.json',import.meta.url),'utf8')).find(p=>p.id==='foamtec-05'),s=p.body[0].lines[16],t=p.body[0].result[16];
 assert.match(s,/Eliminates the use of Scotch-Brite™ and\/or ceramic scrappers to remove slurry build up from CMP equipment/u);
 assert.match(t,/無須再使用 Scotch-Brite™ 菜瓜布及／或陶瓷刮刀，即可去除 CMP 設備上累積的研磨液殘留物/u);
 assert.equal(conditionScreen(s,t),true);
 for(const bad of [t.replace('無須再使用','必須使用'),t.replace('無須再使用','不得使用'),t.replace('陶瓷刮刀','陶瓷研磨墊'),t.replace('CMP 設備','PVD 設備'),t.replace('研磨液','冷卻水'),t.replace('及／或','以及'),t.replace('即可去除','即可留下'),t+' 無須再檢查。'])assert.equal(conditionScreen(s,bad),false,bad);
 assert.equal(conditionScreen(s.replace('Eliminates the use of','Requires the use of'),t),false);
 assert.equal(conditionScreen(s,t.replace('無須再使用','無需使用')),true);
});
