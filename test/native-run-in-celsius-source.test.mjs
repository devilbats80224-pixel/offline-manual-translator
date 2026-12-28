import test from 'node:test';
import assert from 'node:assert/strict';
import {extractNativePdfPageText,readNativeRecoveredLegacyOwnerMap} from '../src/native-page-text.mjs';
import {recoverNativeRunInCelsiusSourceRows,nativeRunInCelsiusSourceGroups,readNativeRunInCelsiusPhysicalRows,readNativeRunInCelsiusPhysicalGroup,projectNativeRunInCelsiusStyleRuns} from '../src/native-run-in-celsius-source.mjs';
function specimen(extraWrap=false){
 const items=[];
 const run=(str,x,y,width,height=12,hasEOL=false,fontName='body',size=height||12)=>{const r={str,dir:'ltr',fontName,transform:[size,0,0,size,x,y],width,height,hasEOL};items.push(r);return r;};
 const top=100,h=12,rise=5.5,raised=8,left=10;
 const heading=run('Purpose:',left,top,48,h,false,'heading'),headingSpace=run(' ',58,top,5,0,false,'heading');
 run('A synthetic example uses a brand',63,top,100);run('®',163,top+rise,6,raised);run(' ',169,top+rise,4,0,false,'body',raised);run('for the printed multi-',173,top,72,h,true);
 let y=top-14;
 if(extraWrap){run('line example has additional text',left,y,120,h,true);y-=14;}
 const endFirst=run(extraWrap?'and completes this original sentence.':'line example completes this original sentence.',left,y,120);
 run(' ',130,y,6,0);const temperature=run('Record the example temperature at 65',136,y,108);
 const degree=run('o',244,y+rise,4.4,raised),suffix=run('C,',248.4,y,10,h,true);
 y-=14;
 if(extraWrap){run('and review the existing text',left,y,139,h,true);y-=14;}
 const endSecond=run(extraWrap?'and complete the other original sentence.':'and complete the other original sentence.',left,y,145,h,true);
 run('Unrelated source row.',left,y-14,97,h,true,'other');
 return {items,heading,headingSpace,endFirst,temperature,degree,suffix,endSecond};
}
const first=extraWrap=>'A synthetic example uses a brand® for the printed multi-'+(extraWrap?'line example has additional text and completes this original sentence.':'line example completes this original sentence.');
const second=extraWrap=>'Record the example temperature at 65°C, '+(extraWrap?'and review the existing text ':'')+'and complete the other original sentence.';
const view={rotation:0,width:300,height:150,viewBox:[0,0,300,150],transform:[1,0,0,-1,0,150]};
const extract=items=>extractNativePdfPageText({pg:{rotate:0},raw:{items},view,p:3,OPS:{}});
test('actual generic native extraction recovers two complete run-in sentences with true typography and variable wrapped lines',async()=>{
 for(const extraWrap of [false,true]){
  const f=specimen(extraWrap),n=await extract(f.items),units=n.section.units;
  const a=units.find(u=>u.text===first(extraWrap)),b=units.find(u=>u.text===second(extraWrap));assert.ok(a&&b);
  assert.equal(units.indexOf(b),units.indexOf(a)+1);assert.ok(a.boxes[0].noOverlay&&b.boxes[0].noOverlay);
  assert.equal(a.boxes[0].recoveredRunInCelsiusSource,true);assert.equal(b.boxes[0].recoveredRunInCelsiusSource,true);
  assert.ok(units.some(u=>u.text==='Purpose:'));assert.ok(units.some(u=>u.text==='Unrelated source row.'));
  assert.equal(units.some(u=>u.text==='o'||u.text==='C,'),false);
  const proof=nativeRunInCelsiusSourceGroups(n.section);assert.equal(proof.length,1);assert.equal(proof[0].paintAuthority,false);assert.equal(proof[0].sourceOnly,true);
  assert.deepEqual(proof[0].memberOrdinals,[units.indexOf(a),units.indexOf(b)]);assert.deepEqual(proof[0].rawOrdinals,[a.boxes[0].proof.sourceItemIndices,b.boxes[0].proof.sourceItemIndices]);
  // A later user translation is not a source mutation. Raw geometry drift
  // and restoration invalidate the genuine owner evidence permanently.
  b.put('測試譯文');assert.equal(nativeRunInCelsiusSourceGroups(n.section).length,1);
  f.degree.transform[4]+=1;assert.deepEqual(nativeRunInCelsiusSourceGroups(n.section),[]);f.degree.transform[4]-=1;assert.deepEqual(nativeRunInCelsiusSourceGroups(n.section),[]);
 }
});
test('native run-in recovery holds foreign typography, ambiguous paint, detached columns, missing sentence or source geometry',async()=>{
 const wrong=[
  f=>f.heading.str='Purpose',f=>f.heading.fontName='body',f=>f.headingSpace.width=20,
  f=>f.degree.str='0',f=>f.degree.fontName='foreign',f=>f.degree.transform[4]+=2,
  f=>f.degree.transform[5]=f.temperature.transform[5],f=>f.suffix.str='F,',
  f=>f.temperature.str='Record the example number 65',f=>f.endFirst.str='An incomplete original sentence',
  f=>f.endSecond.str='and incomplete text',f=>f.endSecond.transform[4]+=40,
  f=>f.endSecond.str='2) Separate instruction.',f=>f.items.push({...f.degree,transform:f.degree.transform.slice()}),
  f=>{const at=f.items.indexOf(f.endFirst);f.items.splice(at,0,{str:'Foreign logo',dir:'ltr',fontName:'foreign',transform:[12,0,0,12,90,86],width:30,height:12,hasEOL:false});}
 ];
 for(const change of wrong){const f=specimen();change(f);assert.deepEqual(recoverNativeRunInCelsiusSourceRows(f.items),[]);const n=await extract(f.items);assert.deepEqual(nativeRunInCelsiusSourceGroups(n.section),[]);}
 const f=specimen();assert.deepEqual(recoverNativeRunInCelsiusSourceRows(f.items,{rotation:90}),[]);
 const n=await extract(f.items);const proof=nativeRunInCelsiusSourceGroups(n.section);assert.equal(proof.length,1);const box=n.section.units[proof[0].memberOrdinals[0]].boxes[0];box.x+=1;assert.deepEqual(nativeRunInCelsiusSourceGroups(n.section),[]);box.x-=1;assert.deepEqual(nativeRunInCelsiusSourceGroups(n.section),[]);
 const alias=specimen(),a=await extract(alias.items),group=nativeRunInCelsiusSourceGroups(a.section)[0],actual=a.section.units[group.memberOrdinals[0]].boxes[0];let getterCalls=0;
 Object.defineProperty(actual.proof,'toJSON',{configurable:true,get(){getterCalls++;actual.x+=1;return ()=>({});}});
 assert.deepEqual(nativeRunInCelsiusSourceGroups(a.section),[]);delete actual.proof.toJSON;assert.equal(getterCalls,0);assert.deepEqual(nativeRunInCelsiusSourceGroups(a.section),[]);
});

test('same actual raw legacy projection rebinds unchanged shifted owner only, never changed group or foreign source',async()=>{
 const f=specimen(),raw={items:f.items},r=await extractNativePdfPageText({pg:{rotate:0},raw,view,p:3,OPS:{}}),section=r.section;
 const proof=readNativeRecoveredLegacyOwnerMap(raw,section);assert.ok(proof);assert.notEqual(proof.legacy,section);assert.equal(proof.paintAuthority,false);
 const old=proof.legacy.units.findIndex(u=>u.text==='Unrelated source row.'),now=section.units.findIndex(u=>u.text==='Unrelated source row.');
 assert.ok(old>=0&&now>=0);assert.notEqual(old,now);assert.deepEqual(proof.map([old]),[now]);
 const changed=proof.legacy.units.findIndex(u=>u.text.includes('65'));assert.ok(changed>=0);assert.equal(proof.map([changed]),null);
 assert.equal(readNativeRecoveredLegacyOwnerMap({items:raw.items},section),null);
 const selected=section.units[now].boxes[0];selected.x+=1;assert.equal(proof.current(),false);selected.x-=1;assert.equal(proof.current(),false);
});

test('actual complete legacy catalogue reproof retains only the exact unchanged shifted native primary and holds foreign source',async()=>{
 const {compileReconstructedFixture}=await import('./source-extraction-closure.mjs'),{createHash}=await import('node:crypto');
 const H=x=>createHash('sha256').update(x).digest('hex'),f=specimen(),raw={items:f.items},source=new Uint8Array([3,8,9,10]),edition=H(source);
 const {section}=await extractNativePdfPageText({pg:{rotate:0},raw,view,p:1,OPS:{}}),map=readNativeRecoveredLegacyOwnerMap(raw,section);
 assert.ok(map);
 const from=map.legacy.units.findIndex(u=>u.text==='Unrelated source row.'),to=section.units.findIndex(u=>u.text==='Unrelated source row.'),rawIndex=raw.items.findIndex(r=>r.str==='Unrelated source row.');
 assert.notEqual(from,to);assert.deepEqual(map.map([from]),[to]);assert.ok(from>=0&&to>=0&&rawIndex>=0);
 const text=section.units[to].text,target='無關的來源列。',sourceSHA=H(text),targetSHA=H(target),rawShape=JSON.stringify(raw.items.map(r=>[r.str,r.dir,r.transform,r.width,r.height,r.hasEOL]));
 const shape=section=>JSON.stringify([section.p,section.view.rotation,section.units.map(u=>[u.text,u.orig,u.boxes.map(b=>[b.x,b.y,b.w,b.h,b.noOverlay===true])])]);
 const catalogue={edition,page:1,pageCount:1,rotation:0,rawCount:raw.items.length,rawSHA:H(rawShape),nativeSHA:H(shape(map.legacy)),affected:[{index:from,sourceSHA}],members:[{indices:[rawIndex],slices:[[rawIndex,0,text.length]],sourceSHA,targetSHA,target}],primaryGroups:[{member:0,joiners:[],rows:[{index:from,sourceSHA,targetSHA,target,literal:false}]}]};
 assert.notEqual(H(shape(section)),catalogue.nativeSHA);
 const compile=await compileReconstructedFixture(),api=compile([catalogue]),sections=[section],input={source,edition,pageCount:1,raw,section,sections};
 const token=await api.preparePublicReconstructedBodyReading(input);assert.ok(token);assert.equal(api.sealPublicReconstructedBodyDocument(token,sections),true);
 const read=api.readPublicReconstructedBodyReading(token);assert.ok(read);assert.equal(read.paintAuthority,false);assert.equal(read.automaticStore,false);
 assert.deepEqual(read.affectedRows,[{index:to,sourceSHA}]);assert.equal(read.readings[0].target,target);
 assert.equal(api.readPublicReconstructedPrimaryGroups(read,{edition,section,sections})[0].rows[0].index,to);
 assert.equal(await api.preparePublicReconstructedBodyReading({...input,source:new Uint8Array([1,2,3])}),null);
 const bad=compile([{...catalogue,nativeSHA:'a'.repeat(64)}]);assert.equal(await bad.preparePublicReconstructedBodyReading(input),null);
 const box=section.units[to].boxes[0];box.x+=1;assert.equal(api.readPublicReconstructedBodyReading(token),null);box.x-=1;assert.equal(api.readPublicReconstructedBodyReading(token),null);
});


test('recovered native source has disjoint actual physical lines and one exact raised style alias, not its broad noOverlay box',async()=>{
 for(const extra of [false,true]){
  const f=specimen(extra),{section}=await extract(f.items),g=nativeRunInCelsiusSourceGroups(section)[0];
  const [a,b]=g.memberOrdinals.map(i=>readNativeRunInCelsiusPhysicalRows(section,i));assert.ok(a&&b);
  assert.equal(a.rows.length,extra?3:2);assert.equal(b.rows.length,extra?3:2);
  assert.equal(a.paintAuthority,false);assert.equal(b.paintAuthority,false);
  const joint=readNativeRunInCelsiusPhysicalGroup(section,g.memberOrdinals[0]);
  assert.ok(joint);assert.equal(joint.members.length,2);assert.equal(joint.rows.length,extra?5:3);
  assert.deepEqual(joint.sources,[a.source,b.source]);assert.equal(joint.raisedOffset!==null,true);
  assert.equal(readNativeRunInCelsiusPhysicalGroup(section,g.memberOrdinals[1]),joint);
  assert.deepEqual(joint.indices,[...a.indices,...b.indices]);
  assert.equal(readNativeRunInCelsiusPhysicalRows(section,g.memberOrdinals[0]),a);assert.equal(readNativeRunInCelsiusPhysicalRows(section,g.memberOrdinals[1]),b);
  assert.equal(a.raisedOffset,null);assert.equal(b.rawSource[b.raisedOffset],'o');
  const r=b.rows.map(q=>({text:q.text,ink:'#000000',bold:false,italic:false})),projected=projectNativeRunInCelsiusStyleRuns(b,r);
  assert.ok(projected);assert.equal(projectNativeRunInCelsiusStyleRuns({...b},r),null);assert.ok(projected.map(q=>q.text).join('').includes('65°C'));assert.ok(r.map(q=>q.text).join('').includes('65oC'));
  assert.equal(projectNativeRunInCelsiusStyleRuns(b,r.map((q,i)=>i===0?{...q,text:q.text.replace('65','66')}:q)),null);
  assert.ok(a.indices.every(i=>!b.indices.includes(i)));assert.ok(a.rows.at(-1).scope[2]<b.rows[0].scope[0]);
  assert.equal(readNativeRunInCelsiusPhysicalRows(section,g.memberOrdinals[0]-1),null);
  f.degree.transform[4]+=1;assert.equal(b.current(),false);f.degree.transform[4]-=1;assert.equal(b.current(),false);
  assert.equal(projectNativeRunInCelsiusStyleRuns(b,r),null);
 }
});


test('actual recovered native source adapter enters independent original only for exact current canonical BODY, not old noOverlay generic or foreign',async()=>{
 const {prepareRecoveredRunInAdaptiveSource,prepareOrdinaryPrimaryAdaptiveSource}=await import('../src/native-ordinary-primary-adaptive-source.mjs');
 const {resolveCompleteChamberWipePair}=await import('../src/wipe-action-roles.mjs');
 const {maintenanceContext}=await import('../src/translation-quality.mjs'),{boundedSourceSHA256:hash}=await import('../src/bounded-source-sha.mjs'),{createHash}=await import('node:crypto');
 const {pageCoverage}=await import('../src/upload-coverage.mjs'),{observeCurrentNativePage}=await import('../src/current-page-completion.mjs');
 const complete=()=>{
  const items=[];let x=10,y=160;
  const run=(str,{font='body',height=12,size=height||12,eol=false,width=Math.max(1,str.length*3),rise=0}={})=>{items.push({str,dir:'ltr',fontName:font,transform:[size,0,0,size,x,y+rise],width,height,hasEOL:eol});x+=width;};
  run('Purpose:',{font:'heading',width:48});run(' ',{font:'heading',height:0,width:5});
  run('The technician should mix and match the UltraSOLV® HT4123A-11 ');run('Diamond-',{eol:true});
  x=10;y-=14;run('based ScrubPAD with an UltraSOLV® HT4567B-12 SIC-based, ');run('slitted ScrubPAD to clean the lid, lip and walls of the chamber.');
  run(' ',{height:0,width:6});run('Because the chamber is typically cleaned at 72.5');run('o',{height:8,size:8,width:4.4,rise:5.5});run('C,',{eol:true});
  x=10;y-=14;run('then it is recommended to immediately wipe the just scrubbed areas with the back of the ');
  run('ScrubPAD or an UltraSOLV® HT4812 Wiper, so as to prevent re-adhesion to the chamber.',{eol:true});
  x=10;y-=14;run('Unrelated protected row.',{font:'other',eol:true});
  return {items};
 };
 const view={rotation:0,width:1200,height:220,viewBox:[0,0,1200,220],transform:[1,0,0,-1,0,220]};
 const source=new Uint8Array(40).fill(3),edition=createHash('sha256').update(source).digest('hex');
 const setup=async()=>{
  const raw=complete(),{section}=await extractNativePdfPageText({pg:{rotate:0},raw,view,p:1,OPS:{}}),units=section.units,lines=units.map(u=>u.text);
  const group=nativeRunInCelsiusSourceGroups(section)[0];assert.ok(group);
  const doc={fileDigest:edition,sections:[section],renderComparison(){},scannedPages:[]},terms=new Map([['chamber','腔室']]),ordinal=group.memberOrdinals[0],unit=units[ordinal];
  const context={nativeDocumentRef:doc,nativeSectionRef:section,nativePageUnits:units,nativePageView:view,nativePageRotation:0,documentDigest:edition,sourcePage:1,sourceOrdinal:ordinal,nativePageLines:lines.slice(),nativeDocumentLines:lines.slice(),nativeAdjacentPageLines:{prev:null,next:null},maintenanceContext:maintenanceContext(lines),documentMaintenanceContext:maintenanceContext(lines)};
  const target=resolveCompleteChamberWipePair(unit.orig,lines,terms)?.text;assert.ok(target);unit.put(target);
  const memberTargets=group.memberOrdinals.map(i=>resolveCompleteChamberWipePair(units[i].orig,lines,terms)?.text);assert.ok(memberTargets.every(Boolean));group.memberOrdinals.forEach((i,k)=>units[i].put(memberTargets[k]));
  const body={lines,result:units.map(u=>u.tr??u.orig),unresolved:units.map(u=>u.tr===null)};
  let opens=0,stages=[];
  const open=()=>{opens++;throw Error('source-only controlled independent original boundary');},args={doc,section,ordinal,source,terms,context,committedTarget:memberTargets.join(' '),open,OPS:{},current:()=>true,onStage:s=>stages.push(s)};
  return {raw,doc,section,unit,ordinal,context,terms,target,body,args,opens:()=>opens,stages};
 };
 const good=await setup();
 assert.equal(await prepareOrdinaryPrimaryAdaptiveSource(good.args),null);assert.equal(good.opens(),0,'old ordinary route has no recovered native row authority');
 assert.equal(await prepareRecoveredRunInAdaptiveSource(good.args),null);assert.equal(good.opens(),1,'exact current genuine recovered route reaches independently opened original boundary, no physical credit');
 assert.ok(good.stages.includes('ordinary-primary-source-style'));
 const bad=await setup();bad.unit.put('另一個看似完整的中文。');
 assert.equal(await prepareRecoveredRunInAdaptiveSource({...bad.args,committedTarget:bad.unit.tr}),null);assert.equal(bad.opens(),0);
 const stale=await setup();const degree=stale.raw.items.find(x=>x.str==='o');
 assert.equal(await prepareRecoveredRunInAdaptiveSource({...stale.args,current:()=>{degree.transform[4]++;return true;}}),null);assert.equal(stale.opens(),0);
 degree.transform[4]--;assert.equal(await prepareRecoveredRunInAdaptiveSource(stale.args),null);assert.equal(stale.opens(),0);
 const wrongTerms=await setup();Object.defineProperty(wrongTerms.terms,'userKeys',{value:new Set(['chamber'])});
 assert.equal(await prepareRecoveredRunInAdaptiveSource(wrongTerms.args),null);assert.equal(wrongTerms.opens(),0);
 const forged=await setup(),old=forged.doc.sections[0];forged.doc.sections[0]={...old};
 assert.equal(await prepareRecoveredRunInAdaptiveSource({...forged.args,section:forged.doc.sections[0]}),null);assert.equal(forged.opens(),0);
 const coverage=pageCoverage(good.doc,0,good.body,{maintenance:true}),owned=coverage.rows[good.ordinal].nativeSourceItems,physical=readNativeRunInCelsiusPhysicalRows(good.section,good.ordinal);
 assert.equal(owned.role,'native-run-in-celsius-complete-source');assert.equal(owned.sourceSHA,hash(good.unit.orig));assert.equal(owned.anchorSHA,physical.anchorSHA);assert.equal(owned.paintAuthority,false);
 const observed=readCoverage=>observeCurrentNativePage({doc:good.doc,entry:good.body,page:1,current:()=>true,readCoverage,readAssociation:()=>null,readParagraphs:()=>[],readPlacement:()=>null});
 assert.equal(observed(()=>coverage).groups.find(g=>g.members[0]===good.ordinal).state,'association-held');
 const wrong={...coverage,rows:coverage.rows.map((r,i)=>i===good.ordinal?{...r,nativeSourceItems:{...owned,anchorSHA:'0'.repeat(64)}}:r)};
 assert.equal(observed(()=>wrong).groups.find(g=>g.members[0]===good.ordinal).state,'source-held');
});


test('actual same-owner close leading retains both complete raw line envelopes for independently measured joint source',async()=>{
 const f=specimen(false);
 // Increase coarse typographic metrics uniformly only when doing so
 // preserves the actual recovered role; normal run-in has a common line.
 const {section}=await extract(f.items),g=nativeRunInCelsiusSourceGroups(section)[0];assert.ok(g);
 const joint=readNativeRunInCelsiusPhysicalGroup(section,g.memberOrdinals[0]);assert.ok(joint);
 assert.equal(joint.paintAuthority,false);assert.equal(joint.rows.length,3);
 assert.deepEqual(joint.members,g.memberOrdinals);
 assert.ok(joint.indices.length>=4);
});
