import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import packs from '../src/public-draft-result-pack.json' with {type:'json'};
import roster from '../src/approved-native-compact-group-source-extent.json' with {type:'json'};
import {readCurrentApprovedNativeWholeGroups} from '../src/approved-native-group-source.mjs';
import {recordNativeItemOwnership,nativeLineSourceProjection,bindNativeItemOwnershipDocument} from '../src/native-item-ownership.mjs';
const H=x=>createHash('sha256').update(x).digest('hex');
const pack=packs.find(x=>x.id==='foamtec-04');
const fixture=(page,{alter,missing,foreign,reverse,nonCardinal=false}={})=>{
 const lines=pack.body[page-1].lines.slice();
 if(alter!==undefined)lines[alter]+='!';
 if(missing!==undefined)lines.splice(missing,1);
 const items=lines.map((str,i)=>({str,dir:'ltr',transform:[10,nonCardinal?1:0,0,10,35,1200-i*20],width:Math.min(str.length*3,520),height:10,hasEOL:true,fontName:'F1'}));
 const raw={items:reverse?items.slice().reverse():items};
 const section={p:page,label:'PDF 第 '+page+' 頁',view:{width:600,height:1400,rotation:0,viewBox:[0,0,600,1400],transform:[1,0,0,-1,0,1400]},units:items.map(item=>({text:item.str,orig:item.str,tr:null,boxes:[{...nativeLineSourceProjection([item]),noOverlay:nonCardinal}]}))};
 const bindings=new Map(section.units.map((u,i)=>[u.boxes[0],[reverse?items.length-i-1:i]]));
 if(foreign!==undefined)bindings.set(section.units[foreign].boxes[0],[reverse?items.length-1:0]);
 recordNativeItemOwnership(raw,section,bindings);
 const sections=Array.from({length:page},(_,i)=>i===page-1?section:{p:i+1,units:[]});
 const doc={fileDigest:pack.rawSHA,sections,scannedPages:[],renderComparison(){}};doc.nativeSourceItemAt=bindNativeItemOwnershipDocument(sections,pack.rawSHA);
 return {doc,section,raw,lines};
};
test('all exact current independently approved compact Fo04 source extents resolve without raw fragment model guessing',()=>{
 let total=0;
 for(const page of new Set(roster.rows.map(x=>x.page))){
  const {doc,lines}=fixture(page,{nonCardinal:true}),expected=roster.rows.filter(x=>x.page===page);
  assert.equal(H(JSON.stringify(lines)),expected[0].rosterSHA,'exact retained source roster');
  const groups=readCurrentApprovedNativeWholeGroups(doc,page);
  for(const r of expected){const found=groups.find(g=>g.sourceSHA===r.sourceSHA&&g.ordinals.join()===r.ordinals.join());
   assert.ok(found?.current(),'exact native owner group page '+page+' ordinal '+r.ordinals[0]);
   assert.equal(H(found.source),r.sourceSHA);assert.equal(H(found.expectedTarget),r.targetSHA);assert.equal(found.paintAuthority,false);assert.equal(found.sourceOnly,true);total++;}
 }
 assert.equal(total,19);
});
test('compact route fails changed, absent and foreign source custody, and revokes changed previously issued member',()=>{
 const page=1,r=roster.rows.find(x=>x.page===page),match=doc=>readCurrentApprovedNativeWholeGroups(doc,page).find(g=>g.sourceSHA===r.sourceSHA);
 assert.equal(match(fixture(page,{nonCardinal:true,alter:r.ordinals[0]}).doc),undefined);
 assert.equal(match(fixture(page,{nonCardinal:true,missing:r.ordinals[0]}).doc),undefined);
 assert.equal(match(fixture(page,{nonCardinal:true,foreign:11}).doc),undefined);
 const x=fixture(page,{nonCardinal:true}),g=match(x.doc);assert.ok(g?.current());
 x.raw.items[r.ordinals[0]].str+='!';assert.equal(g.current(),false);
 x.raw.items[r.ordinals[0]].str=x.lines[r.ordinals[0]];assert.equal(g.current(),false);
 const stale=fixture(page,{nonCardinal:true});stale.doc.fileDigest='0'.repeat(64);assert.equal(match(stale.doc),undefined);
});
