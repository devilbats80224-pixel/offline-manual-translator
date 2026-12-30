import test from 'node:test';import assert from 'node:assert/strict';
import packs from '../src/public-draft-result-pack.json' with {type:'json'};
import {printedLiteralPolicy,printedNumericInvariant} from '../src/printed-literal-policy.mjs';
const byId=id=>packs.find(p=>p.id===id);
const scope=(p,page,i)=>({nativePageLines:p.body[page-1].lines,sourceOrdinal:i,maintenanceContext:true});
test('actual standalone manufacturer headers and adjacent printed kit SKU stay literal, no ordinary English instruction exemption',()=>{
 for(const [id,source] of [['foamtec-06','AMAT ENDURA®'],['foamtec-12','AMAT PRODUCER®']]){
  const p=byId(id);for(let n=1;n<=p.pages;n++){const lines=p.body[n-1].lines,i=lines.indexOf(source);assert.ok(i>=0,id+':'+n);assert.equal(printedLiteralPolicy(source,scope(p,n,i)).approved,true,id+':'+n);}
 }
 for(const [id,source] of [['foamtec-12','HT4500-HARP1'],['foamtec-24','HT4500-LAMEL1']]){
  const p=byId(id),i=p.body[0].lines.indexOf(source),c=scope(p,1,i);assert.equal(printedLiteralPolicy(source,c).approved,true);const altered=c.nativePageLines.slice();altered[i-1]='Unrelated instructions:';assert.equal(printedLiteralPolicy(source,{...c,nativePageLines:altered}).approved,false);
 }
 const p=byId('foamtec-03');for(const i of [6,8])assert.equal(printedLiteralPolicy('FTPEN-1',scope(p,6,i)).approved,true);
 assert.equal(printedLiteralPolicy('FTPEN-1',{nativePageLines:['Fig 12: unrelated with','FTPEN-1']}).approved,false);
 assert.equal(printedLiteralPolicy('AMAT PRODUCER® must be cleaned',{}).approved,false);
 assert.equal(printedLiteralPolicy('UNKNOWN PRODUCER®',{}).approved,false);
});
test('literal hyphen in positive spelled volume is never sign or conversion',()=>{
 const p=byId('foamtec-19'),b=p.body[1],s=b.lines[17],t=b.result[17];assert.ok(printedNumericInvariant(s,t).exact);
 assert.ok(printedNumericInvariant('Use a 2-liter container.','使用 2 公升的容器。').exact);
 for(const z of ['圖 1：2 公升去離子水中的鑽石研磨墊（ScrubPAD）和海綿。','圖 1：1 毫升去離子水中的鑽石研磨墊（ScrubPAD）和海綿。'])assert.equal(printedNumericInvariant(s,z).exact,false);
 assert.equal(printedNumericInvariant('Pressure is -1 liter','壓力為 1 公升').exact,false);
});
