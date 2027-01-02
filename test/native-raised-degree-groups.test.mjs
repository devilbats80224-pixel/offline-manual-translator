import test from 'node:test';
import assert from 'node:assert/strict';
import {extractNativePdfPageText} from '../src/native-page-text.mjs';
import {nativeRaisedDegreeGroups,bindNativeRaisedDegreeDocument} from '../src/native-raised-degree-groups.mjs';
import {pageCoverage,uploadCoverage} from '../src/upload-coverage.mjs';
const run=(str,x,y,w,h,hasEOL=false,fontName='f1')=>({str,dir:'ltr',transform:[h,0,0,h,x,y],width:w,height:h,fontName,hasEOL});
const input=(trailing=false)=>({items:trailing?[run('Maintain the bath at 40 degrees C',10,80,160,12),run('o',170,85.52,4,8.04),run('',10,60,0,0,true)]:[run('Maintain the bath temperature at 65',10,80,160,12),run('o',170,85.52,4,8.04),run('C.',174,80,12,12,true)]});
const view={rotation:0,width:300,height:100,transform:[1,0,0,-1,0,100],viewBox:[0,0,300,100]};
const extract=async raw=>(await extractNativePdfPageText({pg:{rotate:0},raw,view,p:1,OPS:{}})).section;
test('generic raised Celsius triad is source-only exact group; original source rows and target status unchanged',async()=>{
 const raw=input(),section=await extract(raw),g=nativeRaisedDegreeGroups(section);
 assert.deepEqual(section.units.map(u=>u.text),['Maintain the bath temperature at 65','o','C.']);
 assert.equal(g.length,1);assert.deepEqual(g[0],{role:'raised-celsius-unit',temperature:'65',raisedOrdinal:1,memberOrdinals:[0,1,2],rawOrdinals:[0,1,2]});
 const doc={fileDigest:'a'.repeat(64),sections:[section],renderComparison(){}};
 bindNativeRaisedDegreeDocument(doc);
 const saved={lines:section.units.map(u=>u.text),result:section.units.map(u=>u.text)};
 const result=pageCoverage(doc,0,saved);
 assert.equal(result.nativeGroupReview,1);assert.equal(result.rows[1].sourceGroupReading,'whole-reading-not-proved');
 assert.equal(result.rows[1].state,'unchanged-needs-role-review');
 assert.equal(result.rows[2].state,'unchanged-needs-role-review');
 assert.equal(uploadCoverage(doc,[saved],[]).nativeGroupReview,1);
 assert.equal(uploadCoverage(doc,[saved],[]).semanticAccepted,false);
 assert.equal(pageCoverage(doc,0,null).nativeGroupReview,1);
 assert.deepEqual(pageCoverage(doc,0,saved).counts,{'unchanged-needs-role-review':3});
 section.units[0].put('任何譯文');assert.equal(nativeRaisedDegreeGroups(section).length,1);
 assert.equal(pageCoverage({...doc},0,saved).nativeGroupReview,0);
 doc.fileDigest='b'.repeat(64);assert.equal(pageCoverage(doc,0,saved).nativeGroupReview,0);
});
test('explicit Celsius plus trailing raised glyph is one redundant source mark, never a new standalone translation',async()=>{
 const raw=input(true),section=await extract(raw);
 assert.deepEqual(section.units.map(u=>u.text),['Maintain the bath at 40 degrees C','o']);
 assert.deepEqual(nativeRaisedDegreeGroups(section)[0],{role:'redundant-raised-celsius-mark',temperature:'40',raisedOrdinal:1,memberOrdinals:[0,1],rawOrdinals:[0,1]});
 const wrong=input(true);wrong.items[0].str='Maintain the bath at 40 degrees F';assert.deepEqual(nativeRaisedDegreeGroups(await extract(wrong)),[]);
});
test('independent letter, model suffix, font, baseline, geometry, EOL, foreign unit and rotation do not prove a degree role',async()=>{
 for(const change of [
  a=>a[0].str='Check the part PX65',a=>a[0].str='Find the item 65',a=>a[1].str='O',a=>a[1].transform[5]=80,
  a=>a[1].transform[4]+=1,a=>a[1].fontName='foreign',a=>a[1].hasEOL=true,a=>a[2].str='CPU',a=>a[2].str='F.',
  a=>a[2].transform[4]+=1,a=>a[2].transform[5]+=2,a=>a[1].dir='rtl',a=>a[0].hasEOL=true
 ]){
  const raw=input();change(raw.items);assert.deepEqual(nativeRaisedDegreeGroups(await extract(raw)),[]);
 }
 const section=(await extractNativePdfPageText({pg:{rotate:90},raw:input(),view:{...view,rotation:90},p:1,OPS:{}})).section;
 assert.deepEqual(nativeRaisedDegreeGroups(section),[]);
});
test('current raw/source membership and geometry are required; no restored, copied or stale role',async()=>{
 for(const change of [
  (r,s)=>r.items[1].str='a',(r,s)=>r.items[1].transform[4]+=1,(r,s)=>r.items=[...r.items],
  (r,s)=>r.items[1]={...r.items[1]},(r,s)=>r.items.push(run('extra',1,1,5,10,true)),
  (r,s)=>s.units[1].text='other',(r,s)=>s.units[1].boxes[0].x+=1,(r,s)=>s.units[1]={...s.units[1]},
  (r,s)=>s.units.push({...s.units[1]})
 ]){
  const raw=input(),section=await extract(raw);assert.equal(nativeRaisedDegreeGroups(section).length,1);change(raw,section);assert.deepEqual(nativeRaisedDegreeGroups(section),[]);
 }
 const raw=input(),section=await extract(raw);assert.deepEqual(nativeRaisedDegreeGroups({...section}),[]);
 const doc={fileDigest:'a'.repeat(64),sections:[section],renderComparison(){}};
 bindNativeRaisedDegreeDocument(doc);
 const rows={lines:section.units.map(u=>u.text),result:['a','o','C.','foreign']};
 assert.equal(pageCoverage(doc,0,rows).nativeGroupReview,0);
});
test('ordinary reading accepts only the physically proved raised Celsius target symbol and unit suffix, not arbitrary letter',async()=>{
 const raw=input(),section=await extract(raw),lines=section.units.map(u=>u.text);
 const {currentNativeRaisedCelsiusLiteral}=await import('../src/native-raised-degree-groups.mjs'),{readApprovedDomainRelation}=await import('../src/approved-domain-relations.mjs'),{ordinaryVisualPageComplete}=await import('../src/ordinary-visual-completion.mjs');
 assert.equal(currentNativeRaisedCelsiusLiteral('o',section,1,lines),'°');
 assert.equal(readApprovedDomainRelation('o',lines,{nativeSectionRef:section,sourceOrdinal:1}),'°');
 assert.equal(currentNativeRaisedCelsiusLiteral('C.',section,2,lines),'C.');
 const result=['維持浴槽溫度 65','°','C.'],body={lines,result,unresolved:[false,false,false]},image={lines:[],result:[]};
 function frame(b){return {page:1,rows:b.lines.map((source,rowId)=>({rowId,source,translation:b.result[rowId],boxes:[[10,rowId*15+1,100,rowId*15+12]]})),layout:[],overflow:[],current:()=>true};}
 assert.equal(ordinaryVisualPageComplete(frame(body),body,image,section),true,'all exact source members have actual-shaped current rows and approved printed role');
 const changed={...body,result:[result[0],'o','C.']};assert.equal(ordinaryVisualPageComplete(frame(changed),changed,image,section),false);
 const wrong={...body,result:[result[0],'°','F.']};assert.equal(ordinaryVisualPageComplete(frame(wrong),wrong,image,section),false);
 assert.equal(ordinaryVisualPageComplete(frame(body),body,image,{...section}),false);
 raw.items[1].transform[5]=80;
 assert.equal(currentNativeRaisedCelsiusLiteral('o',section,1,lines),null);
 assert.equal(ordinaryVisualPageComplete(frame(body),body,image,section),false);
});

test('actual-shaped separate numeral only inherits adjacent exact same-owner temperature phrase, not a foreign label',async()=>{
 const raw={items:[run('Change the lamp temperature to',10,80,150,12,false,'f1'),run(' ',160,80,3,0,false,'f1'),run('390',163,80,18,12,false,'f2'),run('o',181,84,4,8.04,false,'f2'),run('C',185,80,8,12,false,'f2'),run(', select',193,80,42,12,true,'f1')]};
 const section=await extract(raw),g=nativeRaisedDegreeGroups(section);assert.equal(g.length,1);assert.equal(g[0].temperature,'390');assert.deepEqual(g[0].rawOrdinals,[2,3,4]);
 for(const mutate of [r=>r[0].str='Change the machine identifier to',r=>r[0].hasEOL=true,r=>r[0].transform[5]-=2,r=>r[0].width=100,r=>r[4].str='F']){const bad=structuredClone(raw);mutate(bad.items);assert.deepEqual(nativeRaisedDegreeGroups(await extract(bad)),[]);}
 raw.items[0].str='Changed source';assert.deepEqual(nativeRaisedDegreeGroups(section),[]);
});

test('complete grouped Chinese Celsius reading is not held because original glyph extraction was separate',async()=>{
 const raw=input(),section=await extract(raw),lines=section.units.map(u=>u.text),{ordinaryVisualPageComplete}=await import('../src/ordinary-visual-completion.mjs');
 const target='將浴槽溫度維持在 65°C。',image={lines:[],result:[],unresolved:[]};
 const body={lines,result:[target,'',''],unresolved:[false,false,false]};
 const frame=t=>({page:1,rows:[{rowId:0,source:lines.join(' '),translation:t,memberOrdinals:[0,1,2],boxes:[[10,10,150,30]]}],layout:[],overflow:[],current:()=>true});
 assert.equal(ordinaryVisualPageComplete(frame(target),body,image,section),true);
 for(const wrong of ['將浴槽溫度維持在 66°C。','將浴槽溫度維持在 65°F。','將浴槽溫度維持在 65。']){
  assert.equal(ordinaryVisualPageComplete(frame(wrong),{...body,result:[wrong,'','']},image,section),false);
 }
 assert.equal(ordinaryVisualPageComplete(frame(target),body,image,{...section}),false,'foreign source must not acquire the original glyph role');
 raw.items[1].transform[5]=80;
 assert.equal(ordinaryVisualPageComplete(frame(target),body,image,section),false,'stale typographic source cannot normalize the degree');
});
