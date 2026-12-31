import test from 'node:test';
import assert from 'node:assert/strict';
import {readReviewedSupplierMaintenanceRole,projectReviewedSupplierMaintenanceRole} from '../src/reviewed-supplier-maintenance-roles.mjs';
import {readApprovedDomainRelation} from '../src/approved-domain-relations.mjs';
import {printedNumericInvariant} from '../src/printed-literal-policy.mjs';
import {extractNativePdfPageText,readNativeRecoveredLegacyOwnerMap,readNativePreSopHeadingOwnerMap} from '../src/native-page-text.mjs';
import {nativeOwnedLineIndicesForPage} from '../src/native-item-ownership.mjs';
import packs from '../src/public-draft-result-pack.json' with {type:'json'};
import pins from '../src/exact-authored-supplier-source-pins.json' with {type:'json'};
import {readExactAuthoredTailVariant,verifyCurrentAuthoredTailVariant} from '../src/exact-authored-tail-variant.mjs';
import {readEarlyBundledDraft,readBundledNativeSkeleton,readBundledDraftResult,readBundledCompletedVisualFrame,retainedInstalledBodyDraft} from '../src/reviewed-results-pack.mjs';
import {verifiedCanonicalPublicSourceOrigin} from '../src/verified-public-query.mjs';
const run=(str,x,y,w,h=12,hasEOL=true,fontName='body')=>({str,dir:'ltr',transform:[h,0,0,h,x,y],width:w,height:h,fontName,hasEOL});
const view={rotation:0,width:612,height:792,transform:[1,0,0,-1,0,792],viewBox:[0,0,612,792]};
const extract=async raw=>(await extractNativePdfPageText({pg:{rotate:0},raw,view,p:1,OPS:{}})).section;
test('authored centered Decel note is one whole source owner, not a tiny independent fragment',async()=>{
 const first='THE USE OF HT5790S MiraWIPES® DURING THE FINAL WIPE PROCEDURE IS A CRITICAL STEP TO EFFECTIVELY REMOVE PARTICLE DEFECTS FROM IMPLANT',tail='DECEL COLUMN',target='在最終擦拭程序中使用 HT5790S MiraWIPES® 高纖無塵布，是有效去除植入設備減速柱上微粒缺陷的關鍵步驟。';
 const input=()=>({items:[run('IMPORTANT NOTE',241,665,130,14),run(first,78.66,625.92,471.2159999999998),run(tail,266.64,612.96,95.18639999999982),run('NOTE:',54,585.36,37.5)]});
 const q=input(),s=await extract(q);assert.deepEqual(s.units.map(x=>x.orig),['IMPORTANT NOTE',first+' '+tail,'NOTE:']);assert.deepEqual(nativeOwnedLineIndicesForPage(s,1,q),[[1],[2]]);assert.equal(readApprovedDomainRelation(s.units[1].orig,s.units.map(x=>x.orig)),target);assert.ok(readNativeRecoveredLegacyOwnerMap(q,s)?.current());
 for(const change of [a=>a[2].transform[4]+=20,a=>a[2].fontName='other',a=>a[2].transform[5]-=14,a=>a[2].str='OTHER COLUMN',a=>a[1].str='INDEPENDENT SOURCE FROM IMPLANT']){const q=input();change(q.items);assert.equal((await extract(q)).units.some(u=>u.orig===first+' '+tail),false);}
});
test('true separate SOP Objective heading preserves the old exact pre-split graph without disabling unrelated authored groups',async()=>{
 const line1='Standard Operating Procedure (SOP) for Preventive',line2='Maintenance and Wet Cleaning of TEL OXS® Modules',objective=pins.find(x=>x.id==='tel-oxs-sop').split.amendments[0].source;
 const input=()=>({items:[run(line1,72,703.08,413.2152,18,true,'title'),run(line2,72,677.646,426.9906,18,false,'title'),run('Objective',72,646.08,69.584004,15.96,false,'title'),run(objective,72,619.2,449.6484,12,true,'body')]});
 const q=input(),s=await extract(q);assert.deepEqual(s.units.slice(0,3).map(x=>x.orig),[line1+' '+line2,'Objective',objective]);assert.deepEqual(nativeOwnedLineIndicesForPage(s,0,q),[[0],[1]]);assert.deepEqual(nativeOwnedLineIndicesForPage(s,1,q),[[2]]);
 const prior=readNativePreSopHeadingOwnerMap(q,s);assert.ok(prior?.current());assert.equal(prior.legacy.units[0].orig,line1+' '+line2+' Objective');assert.equal(prior.map([0]),null);assert.deepEqual(prior.map([1]),[2]);
 const lines=s.units.map(x=>x.orig);assert.equal(readApprovedDomainRelation('Objective',lines),'目的');
 for(const change of [a=>a[2].transform[4]+=20,a=>a[2].fontName='foreign',a=>a[2].transform[5]-=60,a=>a[0].str='Regular operation instructions']){const inputRaw=input();change(inputRaw.items);assert.equal(readNativePreSopHeadingOwnerMap(inputRaw,await extract(inputRaw)),null);}
});
test('exact named supplier and abrasive roles preserve source material grade, printed SKU and distinct equipment fields; unrelated identities stay untouched',()=>{
 const p=packs.find(x=>x.id==='foamtec-12'),s=p.body[2].lines[11],old=p.body[2].result[11],target=readReviewedSupplierMaintenanceRole(s,p.body[2].lines);assert.equal(target,'將 HT4754 UltraSOLV® 無塵清潔海綿及 HT4536D 360 Grit 鑽石研磨墊（Diamond ScrubPAD）放入盛有去離子水的容器中（見圖 6）。');assert.equal(projectReviewedSupplierMaintenanceRole(s,old),target);assert.equal(readApprovedDomainRelation(s,p.body[2].lines),target);assert.equal(printedNumericInvariant(s,target).exact,true);
 for(const bad of [s.replace('Diamond Grit','Grit'),s.replace('DI water','acetone'),'Foamtec® product ID HT1234','Foamtec','FoamTec logo'])assert.equal(readReviewedSupplierMaintenanceRole(bad),null);
 const t=pins.find(x=>x.id==='tel-oxs-sop').split;for(const a of t.amendments){assert.equal(projectReviewedSupplierMaintenanceRole(a.source,a.oldTarget),a.target);assert.equal(readReviewedSupplierMaintenanceRole(a.source.replace(/Foamtec/i,'Unrelated'),[]),null);assert.equal(printedNumericInvariant(a.source,a.target).exact,true);}
 assert.equal(t.amendments[1].target.split('\n').length,4);
});
test('two exact actual source variant pins preserve historical original source and deny old frame on changed source geometry',async()=>{
 for(const pin of pins){const p=packs.find(x=>x.rawSHA===pin.edition),old=JSON.stringify(p),v=readExactAuthoredTailVariant(p,pin.page);assert.ok(v);assert.equal(v.paintAuthority,false);assert.equal(v.saveAuthority,false);assert.equal(v.automaticStore,false);
 const args={sha:p.rawSHA,bytes:p.rawBytes,recipe:p.recipe},prior=readEarlyBundledDraft(args),skeleton=await readBundledNativeSkeleton(prior.lazySource,args);assert.deepEqual(skeleton.sections[pin.page-1],v.section);assert.deepEqual(prior.body[pin.page-1].lines,v.body.lines);assert.equal(retainedInstalledBodyDraft(prior,p.rawSHA,pin.page,pin.ordinal,v.body.lines[pin.ordinal])?.target,v.body.result[pin.ordinal]);if(prior.completedFramePages?.includes(pin.page)){const f=await readBundledCompletedVisualFrame(prior,pin.page,{current:()=>true});assert.ok(f?.current(),'new effective archive');assert.ok(f.bodyRows.some(r=>(r.memberOrdinals??[r.rowId]).includes(pin.ordinal)&&r.source.includes(v.body.lines[pin.ordinal])));assert.equal(await readBundledCompletedVisualFrame(prior,pin.page,{body:p.body[pin.page-1],image:p.images[pin.page-1],current:()=>true}),null,'old source variant must remain unmounted');}
 const origin=verifiedCanonicalPublicSourceOrigin(p.rawSHA,p.rawBytes,p.pages),actual=readBundledDraftResult({origin,sections:skeleton.sections,recipe:p.recipe});assert.ok(actual);assert.deepEqual(actual.body[pin.page-1].lines,v.body.lines);assert.equal(readBundledDraftResult({origin,sections:p.nativeSkeleton,recipe:p.recipe}),null);
 for(const mutate of [q=>q.rawBytes++,q=>q.nativeSkeleton[pin.page-1].units[pin.ordinal].boxes[0].x++,q=>q.body[pin.page-1].result[pin.ordinal]+='變更']){const copy=structuredClone(p);mutate(copy);assert.equal(readExactAuthoredTailVariant(copy,pin.page),null);}
 assert.equal(verifyCurrentAuthoredTailVariant({edition:p.rawSHA,page:pin.page,raw:{items:[]},section:v.section}),false);assert.equal(JSON.stringify(p),old);
 }
});
