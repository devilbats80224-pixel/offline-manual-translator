import test from 'node:test';import assert from 'node:assert/strict';import {readFile} from 'node:fs/promises';import {createHash} from 'node:crypto';
import {extractNativePdfPageText} from '../src/native-page-text.mjs';
import {nativeRunInCelsiusSourceGroups} from '../src/native-run-in-celsius-source.mjs';
import {bindNativeItemOwnershipDocument} from '../src/native-item-ownership.mjs';
import {captureDocumentSourceContext,captureImageCoverageContext} from '../src/upload-coverage.mjs';
import {parseGlossary} from '../src/core.mjs';import {defaultTerms} from '../src/glossary.mjs';import {detectDocumentProfile} from '../src/document-profile.mjs';import {maintenanceContext} from '../src/translation-quality.mjs';
import {compileSourceExtraction} from './source-extraction-closure.mjs';
import {captureReviewedFallbackGlossary} from '../src/reviewed-pair-app-bridge.mjs';
const H=x=>createHash('sha256').update(x).digest('hex'),edition='055856c92056b76851d49f2ca0d54e52104967bdfb3f41f4062098bb4cd91e39';
async function fixture(){
 const items=[],run=(str,x,y,width,height=12,hasEOL=false,fontName='body',size=height||12)=>items.push({str,dir:'ltr',fontName,transform:[size,0,0,size,x,y],width,height,hasEOL});
 run('Purpose:',10,100,48,12,false,'heading');run(' ',58,100,5,0,false,'heading');
 run('A synthetic example uses a brand',63,100,100);run('®',163,105.5,6,8);run(' ',169,105.5,4,0,false,'body',8);run('for the printed multi-',173,100,72,12,true);
 run('line example completes this original sentence.',10,86,120);run(' ',130,86,6,0);run('Record the example temperature at 65',136,86,108);run('o',244,91.5,4.4,8);run('C,',248.4,86,10,12,true);run('and complete the other original sentence.',10,72,145,12,true);run('Unrelated source row.',10,58,97,12,true,'other');
 const view={rotation:0,width:300,height:150,viewBox:[0,0,300,150],transform:[1,0,0,-1,0,150]},raw={items},n=await extractNativePdfPageText({pg:{rotate:0},raw,view,p:1,OPS:{}}),section=n.section;
 const group=nativeRunInCelsiusSourceGroups(section)[0];assert.ok(group);const ordinal=group.memberOrdinals[1],unit=section.units[ordinal],source=unit.orig,target='記錄範例溫度 65°C，並完成另一個原始句子。';
 const doc={fileDigest:edition,sections:[section],scannedPages:[],renderComparison(){}};doc.nativeSourceItemAt=bindNativeItemOwnershipDocument(doc.sections,edition);
 const profile=detectDocumentProfile(doc.sections),terms=parseGlossary(defaultTerms(profile)),lines=section.units.map(u=>u.orig),rev=['current'];
 const context={nativePageLines:lines,nativeDocumentLines:lines,nativeAdjacentPageLines:{prev:null,next:null},nativeDocumentRef:doc,nativeSectionRef:section,nativePageUnits:section.units,nativePageView:view,nativePageRotation:0,documentDigest:edition,sourcePage:1,maintenanceContext:maintenanceContext(lines),documentMaintenanceContext:maintenanceContext(lines)};
 const seed={edition,page:1,role:group.role,sourceSHA:H(source),targetSHA:H(target),neighborSHAs:[H(lines[ordinal-1]),H(lines[ordinal+1])],rawOwnerSHA:H(JSON.stringify(group.rawOrdinals[1])),geometrySHA:H(JSON.stringify(unit.boxes.map(b=>['x','y','w','h'].map(k=>Math.round(b[k]*1000))))),reviewSha:H('synthetic independently reviewed target'),target};
 const sourceProof=captureImageCoverageContext(doc,1,rev,captureDocumentSourceContext(doc));
 const args={doc,section,page:1,unit,profile,terms,context,sourceProof,readRevision:()=>rev,current:()=>true,blocked:()=>false};
 return {args,seed,raw,unit,target,group,doc,section,context};
}
async function compiler(){
 const sourceURL=new URL('../src/reviewed-recovered-native-target.mjs',import.meta.url),source=await readFile(sourceURL,'utf8'),body=source.replace(/^import .*;$/gmu,'').replace(/export /gu,'');
 const run=await compileSourceExtraction({sourceURL,source,body,mockImports:['pack','captureReviewedFallbackGlossary'],suffix:'return {captureNativeRecoveredCurrentOwner,captureReviewedRecoveredNativeTarget,proveReviewedRecoveredNativeTarget,prepareReviewedRecoveredNativeTargetPage};'});
 return (rows,gate=captureReviewedFallbackGlossary)=>run({pack:{schema:'reviewed-recovered-native-target-v1',rows},captureReviewedFallbackGlossary:gate});
}
test('actual recovered source role reuses only current independently prior-reviewed whole target, never old ordinal or paint',async()=>{
 const make=await compiler(),x=await fixture(),owner=make([]).captureNativeRecoveredCurrentOwner(x.args);assert.ok(owner);assert.equal(owner.paintAuthority,false);assert.equal(owner.automaticStore,false);assert.equal(make([]).captureReviewedRecoveredNativeTarget(x.args),null);
 const api=make([x.seed]),p=api.captureReviewedRecoveredNativeTarget(x.args);assert.ok(p);assert.equal(p.text,x.target);assert.equal(p.paintAuthority,false);assert.equal(p.automaticStore,false);
 assert.equal(await api.proveReviewedRecoveredNativeTarget(p),true);
 const map=await api.prepareReviewedRecoveredNativeTargetPage(x.args);assert.equal(map.get(x.unit)?.text,x.target);
 for(const change of [{rawOwnerSHA:'a'.repeat(64)},{geometrySHA:'b'.repeat(64)},{neighborSHAs:['c'.repeat(64),'d'.repeat(64)]},{sourceSHA:'e'.repeat(64)}])assert.equal(make([{...x.seed,...change}]).captureReviewedRecoveredNativeTarget(x.args),null);
 assert.equal(api.captureReviewedRecoveredNativeTarget({...x.args,unit:{...x.unit}}),null);
 const stale=await fixture(),a=make([stale.seed]);const proof=a.captureReviewedRecoveredNativeTarget(stale.args);assert.ok(proof);stale.unit.boxes[0].x++;assert.equal(proof.current(),false);stale.unit.boxes[0].x--;assert.equal(proof.current(),false);
 const changed=await fixture(),b=make([changed.seed]);let invoked=0;const denied=await b.prepareReviewedRecoveredNativeTargetPage({...changed.args,current:()=>{invoked++;changed.unit.tr='foreign';return true;},blocked:()=>{changed.unit.tr=null;return false;}});assert.ok(invoked);assert.equal(denied.size,0);
 const after=await fixture();let checks=0;const gate=(source,terms,profile)=>{const captured=captureReviewedFallbackGlossary(source,terms,profile);return ()=>{checks++;if(checks===2)after.unit.tr='foreign';else if(checks===3)after.unit.tr=null;return captured();};};
 const held=await make([after.seed],gate).prepareReviewedRecoveredNativeTargetPage(after.args);assert.ok(checks>=2);assert.equal(held.size,0);
});
