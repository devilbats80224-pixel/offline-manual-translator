import {test} from 'node:test';
import assert from 'node:assert/strict';
import {reviewedCorpusTerms} from '../src/verified-corpus-terms.mjs';
import {deriveConsumableTerms,catalogConflict} from '../src/document-consumables.mjs';
import {resolveScopedLexicalTerms,scopedLexicalConflict} from '../src/scoped-lexical-resolution.mjs';
const edition='2c5cfee880bb2c691e77d03e55d062bce1391722c6c12be2965cd72047dc94d8';
const source='\u0083 (4) HT4790-5 UltraSOLV® Wipers',legacy='UltraSOLV® 無塵布',canonical='UltraSOLV® 無塵泡棉擦拭片';
function fixture(){
 const first={p:1,view:{rotation:0},units:Array.from({length:23},()=>({text:'',orig:''}))};
 first.units[0]={text:'AMAT ETCHERS',orig:'AMAT ETCHERS'};
 first.units[1]={text:'Foamtec International',orig:'Foamtec International'};
 first.units[22]={text:source,orig:source,boxes:[{x:72,y:260.52,w:194.376,h:13.5}]};
 return [first,{p:2,units:[]},{p:3,units:[]}];
}
test('only exact source-bound AMAT Etchers BOM corrects the stale reviewed foam wiper role',()=>{
 const s=fixture(),catalogue=deriveConsumableTerms(s);
 assert.equal(reviewedCorpusTerms(s,edition).get('ht4790-5'),canonical);
 const resolved=resolveScopedLexicalTerms({defaults:new Map(),current:new Map(),catalogue,reviewed:reviewedCorpusTerms(s,edition)});
 assert.equal(catalogConflict(source,catalogue),null);
 assert.equal(scopedLexicalConflict(source,resolved),null);
 const old=resolveScopedLexicalTerms({defaults:new Map(),current:new Map(),catalogue,reviewed:new Map([['ht4790-5',legacy]])});
 assert.equal(scopedLexicalConflict(source,old),'ht4790-5');
 assert.equal(reviewedCorpusTerms(s,'0'.repeat(64)).get('ht4790-5'),undefined,'retired wrong lexical sense is never an alternative for foreign edition');
 for(const mutate of [
  u=>{u[0].units[22].text='HT4790-5 UltraSOLV® Swabs';},
  u=>{u[0].units[22].orig='foreign';},
  u=>{u[0].units[22].boxes[0].x+=.01;},
  u=>{u[0].units[22].boxes[0].noOverlay=true;},
  u=>{u[0].units.unshift(u[0].units[22]);},
  u=>{u[0].view.rotation=90;},
  u=>{u.pop();},
 ]){
  const changed=fixture();mutate(changed);
  assert.notEqual(reviewedCorpusTerms(changed,edition).get('ht4790-5'),canonical);
 }
});
