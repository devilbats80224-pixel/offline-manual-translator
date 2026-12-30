import test from 'node:test';import assert from 'node:assert/strict';
import packs from '../src/public-draft-result-pack.json' with {type:'json'};
import {printedLiteralPolicy} from '../src/printed-literal-policy.mjs';
import {inspectOrdinaryVisualPage} from '../src/ordinary-visual-completion.mjs';
import {verifiedPublicFilenameFooterLiteral} from '../src/native-filename-footer.mjs';
const byId=id=>packs.find(p=>p.id===id);
const context=(p,page,index)=>{const s=p.nativeSkeleton[page-1],b=p.body[page-1];return {documentDigest:p.rawSHA,sourcePage:page,sourceOrdinal:index,nativePageLines:b.lines,nativePageUnits:s.units,nativePageRotation:s.view.rotation,nativePageView:s.view};};
const inspect=(p,page,nativeSection=p.nativeSkeleton[page-1],body=p.body[page-1],edition=p.rawSHA)=>{const frame={page,sourceSHA:edition,sourceOnly:true,saveVerified:false,rotation:0,canvasWidth:928,canvasHeight:1200,rows:body.lines.map((source,rowId)=>({rowId,memberOrdinals:[rowId],source,translation:body.result[rowId],boxes:[[1,rowId*20,30,rowId*20+10]]})),overflow:[],layout:[],current:()=>true};return inspectOrdinaryVisualPage({page,frame,body,image:{lines:[],result:[],unresolved:[]},nativeSection});};
test('actual printed vacuum-chamber identity table rows retain exact AMAT or AMAT WxP without treating other English as a literal',()=>{
 for(const [id,index] of [['foamtec-17',7],['foamtec-18',10],['foamtec-19',9],['amat-wxp-wxz-correct',8]]){
  const p=byId(id),b=p.body[0],s=b.lines[index];assert.equal(b.result[index],s);assert.equal(printedLiteralPolicy(s,context(p,1,index)).approved,true,'actual printed cell '+id);assert.ok(!inspect(p,1).evidence.bodyReadingHeld.includes(index),id);
  const c=context(p,1,index);assert.equal(printedLiteralPolicy(s,{...c,nativePageLines:[s]}).approved,false);const moved=c.nativePageLines.slice();moved[index-1]='Follow these instructions:';assert.equal(printedLiteralPolicy(s,{...c,nativePageLines:moved}).approved,false);
 }
 assert.equal(printedLiteralPolicy('AMAT WxP must be cleaned',{nativePageLines:['Vacuum Chamber:','AMAT WxP must be cleaned','Vacuum Chamber Process Residue:','film','Vacuum Chamber Components:']}).approved,false);
});
test('all seven exact recurring Fo20 original native filename footers are immutable only under the original page graph; ordinary current inspection sees legal source reading',()=>{
 const p=byId('foamtec-20');for(let page=1;page<=7;page++){
  const b=p.body[page-1],index=b.lines.findIndex(s=>s==='Implant Quantum X Process Chamber PM 102910.docx'),s=b.lines[index],c=context(p,page,index);assert.ok(verifiedPublicFilenameFooterLiteral(s,c),'exact original native footer '+page);assert.equal(printedLiteralPolicy(s,c).approved,true);
  assert.ok(!inspect(p,page).evidence.bodyReadingHeld.includes(index),page);assert.ok(inspect(p,page,null).evidence.bodyReadingHeld.includes(index),'no native source geometry cannot waive exact footer');assert.ok(inspect(p,page,p.nativeSkeleton[page-1],b,'f'.repeat(64)).evidence.bodyReadingHeld.includes(index),'wrong edition');
  const moved=structuredClone(p.nativeSkeleton[page-1]);moved.units[index].boxes[0].y+=200;assert.ok(inspect(p,page,moved).evidence.bodyReadingHeld.includes(index),'moved native source remains held');
 }
});
test('actual Fo23/Fo27 prior exact native graph and current retained source variants and Fo24 new printed footer all remain strictly source-bound',()=>{
 for(const [id,pages] of [['foamtec-23',[2,3]],['foamtec-27',[6]],['foamtec-24',[1,2,3,4,5]]]){
  const p=byId(id);for(const page of pages){const b=p.body[page-1],i=b.lines.findIndex(s=>s.endsWith('.docx')),s=b.lines[i],c=context(p,page,i);assert.ok(verifiedPublicFilenameFooterLiteral(s,c),id+':'+page);assert.ok(!inspect(p,page).evidence.bodyReadingHeld.includes(i),id+':'+page);assert.equal(verifiedPublicFilenameFooterLiteral(s,{...c,documentDigest:'f'.repeat(64)}),false);const units=structuredClone(c.nativePageUnits);units[i].boxes[0].x+=1;assert.equal(verifiedPublicFilenameFooterLiteral(s,{...c,nativePageUnits:units}),false);const lines=c.nativePageLines.slice();lines[lines.length-1]+=' altered';assert.equal(verifiedPublicFilenameFooterLiteral(s,{...c,nativePageLines:lines}),false);}
 }
});

test('actual recurring Fo32/Fo33 original filename pages and regrouped Fo34 footer retain exact current source printing only',()=>{
 for(const [id,pages] of [['foamtec-32',[1,2,3,4,5]],['foamtec-33',[2,5,6,8,12]],['foamtec-34',[6]]]){
  const p=byId(id);for(const page of pages){const b=p.body[page-1],i=b.lines.findIndex(s=>/\.docx$/iu.test(s)),s=b.lines[i],c=context(p,page,i);assert.ok(verifiedPublicFilenameFooterLiteral(s,c),id+':'+page);assert.ok(!inspect(p,page).evidence.bodyReadingHeld.includes(i),id+':'+page);assert.equal(verifiedPublicFilenameFooterLiteral(s,{...c,documentDigest:'f'.repeat(64)}),false);const units=structuredClone(c.nativePageUnits);units[i].boxes[0].x+=1;assert.equal(verifiedPublicFilenameFooterLiteral(s,{...c,nativePageUnits:units}),false);const lines=c.nativePageLines.slice();lines[lines.length-1]+=' altered';assert.equal(verifiedPublicFilenameFooterLiteral(s,{...c,nativePageLines:lines}),false);}
 }
});

test('nine additional actual fourth-batch native printed filename rows require exact source and current graph',()=>{
 for(const [id,pages] of [['foamtec-33',[1,7,11,13]],['tel-unity-drm',[2,3,4]],['foamtec-32',[6]],['foamtec-34',[5]]]){
  const p=byId(id);for(const page of pages){const b=p.body[page-1],i=b.lines.findIndex(s=>/\.docx$/iu.test(s)),s=b.lines[i],c=context(p,page,i);assert.ok(verifiedPublicFilenameFooterLiteral(s,c),id+':'+page);assert.ok(!inspect(p,page).evidence.bodyReadingHeld.includes(i),id+':'+page);assert.equal(verifiedPublicFilenameFooterLiteral(s,{...c,documentDigest:'f'.repeat(64)}),false);const units=structuredClone(c.nativePageUnits);units[i].boxes[0].x+=1;assert.equal(verifiedPublicFilenameFooterLiteral(s,{...c,nativePageUnits:units}),false);const lines=c.nativePageLines.slice();lines[lines.length-1]+=' altered';assert.equal(verifiedPublicFilenameFooterLiteral(s,{...c,nativePageLines:lines}),false);}
 }
});
