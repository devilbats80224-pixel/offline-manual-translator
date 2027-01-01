import {verifyReviewedSingletonSource} from './reviewed-native-singleton-source-fixture.mjs';
import {verifyReviewedGroupAssociations,currentGroupExpectation} from './reviewed-group-association-source-fixture.mjs';
// The existing mandatory public-source fixture calls this with the actual
// untouched native page. No browser, inference, original text publication or
// physical target segmentation.
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFile} from 'node:fs/promises';
import {verifyReviewedShortStepSource} from './reviewed-short-step-source-fixture.mjs';
import {compileSourceExtraction} from './source-extraction-closure.mjs';
import reviewed from '../src/reviewed-complete-native-source-groups.json' with {type:'json'};
import {preparePublicReconstructedBodyReading,readPublicReconstructedBodyReading,readPublicReconstructedPrimaryGroups} from '../src/public-reconstructed-body-reading.mjs';
import {nativeItemOwnershipForPage} from '../src/native-item-ownership.mjs';
import {readPublicPrimaryBodyReading} from '../src/public-technical-phrases.mjs';
import {guardDomainSenseDraft,admitsDomainSentence} from '../src/domain-candidate-admission.mjs';
import {printedNumericInvariant} from '../src/printed-literal-policy.mjs';
import {translationIssues} from '../src/translation-quality.mjs';
const H=s=>createHash('sha256').update(s).digest('hex');
const app=await readFile(new URL('../src/app.mjs',import.meta.url),'utf8');
export async function verifyReviewedCompleteNativeSource({doc,args,proof}){
 const s0=args.section,native=H(JSON.stringify([s0.p,s0.view.rotation,s0.units.map(u=>[u.text,u.orig,u.boxes.map(b=>[b.x,b.y,b.w,b.h,b.noOverlay===true])])]));
 const pagePins=[...reviewed.pages,...(reviewed.sourceShapeVariants??[])].filter(p=>p.edition===args.edition&&p.page===s0.p);
 const exact=pagePins.filter(p=>p.nativeSHA===native);if(pagePins.length)assert.equal(exact.length,1,'exact current reviewed native source shape');
 const pin=exact[0];
 if(!pin)return {groups:0,singletons:0,members:0,newAffected:0,negatives:0,associations:{known:0,active:0,held:0,preprovider:0,provider:0,negatives:0,priorNoGroup:0,sourceContextHeld:0,currentTermConflict:0,wholeQualityHeld:0,currentContextHeld:0,memberProviderMiss:0}};
 const singleton=await verifyReviewedSingletonSource(doc,app,proof,pin,{sourceBytes:args.source});
 const associations=await verifyReviewedGroupAssociations(doc,pin,proof,args.source);
 const s=args.section,newRows=proof.readings.filter(r=>r.reviewedCompleteNativeGroup);
 if(reviewed.pages.some(p=>p.edition===pin.edition&&p.groups.some(g=>g.beforeProvider))){const step=await verifyReviewedShortStepSource(doc,app,proof,pin);assert.equal(step.groups,pin.groups.some(g=>g.beforeProvider)?1:0);}
 assert.deepEqual(newRows.map(r=>r.targetSHA),pin.groups.map(r=>currentGroupExpectation(pin,r).targetSHA));
 assert.equal(readPublicReconstructedPrimaryGroups(proof,{edition:args.edition,section:s,sections:doc.sections}),null);
 let members=0;
 for(const [i,g] of pin.groups.map(g=>currentGroupExpectation(pin,g)).entries()){
  const source=g.rows.map(r=>s.units[r.index].text).join(' '),r=newRows[i];
  assert.equal(H(source),g.sourceSHA);assert.equal(H(r.target),g.targetSHA);assert.equal(r.source,source);
  assert.ok(printedNumericInvariant(source,r.target).exact);assert.ok(admitsDomainSentence(source,r.target));assert.deepEqual(translationIssues(source,r.target,true),[]);
  assert.equal(r.sourceOnly,true);assert.equal(r.review,true);assert.equal(r.paintAuthority,false);assert.equal(r.ownerApproved,false);assert.equal(r.automaticStore,false);
  for(const a of g.rows){assert.equal(H(s.units[a.index].text),a.sourceSHA);assert.ok(proof.affectedRows.some(q=>q.index===a.index&&q.sourceSHA===a.sourceSHA));members++;}
 }
 const token=await preparePublicReconstructedBodyReading(args);assert.ok(token);
 const body={label:s.label,lines:s.units.map(u=>u.text),result:s.units.map(u=>u.orig)},d={fileDigest:args.edition,sections:doc.sections,publicReconstructedBodyReadingAt:p=>p===s.p?readPublicReconstructedBodyReading(token):null},job={doc:d,sections:[body]},before=JSON.stringify(body),start=app.indexOf('async function reconstructedBodySection('),end=app.indexOf('function card(',start);
 assert.ok(start>0&&end>start);let revision=0,override=null;
 const bindings={coverageRevision:()=>[revision],termsFor:()=>new Map(),memoryScopeFor:()=> 'fab',fileCorrectionScope:()=> 'fab:document-'+args.edition,scopeFor:()=> 'fab',sourceConflictFor:()=>false,findScopedCorrection:(_c,_scope,t)=>t===override?'owner correction':null,corrections:[],guardDomainSenseDraft,readPublicReconstructedPrimaryGroups,readPublicPrimaryBodyReading};
 const run=new Function(...Object.keys(bindings),app.slice(start,end)+'return reconstructedBodySection;')(...Object.values(bindings));
 const card=await run(job,body);assert.ok(!card||card.current());assert.equal(JSON.stringify(body),before);const visible=(card?.section.result??[]).map(H);assert.ok(pin.groups.every(g=>visible.includes(currentGroupExpectation(pin,g).targetSHA)===Boolean(g.beforeProvider&&!g.associationSourceGlossary||g.singletonBeforeProvider)));
 let negatives=singleton.negatives;
 const supersession=pin.groups.find(g=>g.supersedes);
 if(supersession){
  const old=supersession.supersedes,prior=proof.readings.find(r=>r.index===old.index&&r.sourceSHA===old.sourceSHA&&r.targetSHA===old.targetSHA);
  assert.ok(prior);assert.equal(proof.supersededReadings?.length,1);assert.equal(proof.supersededReadings[0],prior);
  assert.ok(!visible.includes(old.targetSHA));assert.ok(supersession.target.includes(prior.target));
  // Mutate only the independent reviewed registry, never a real original.
  // No supersession marker or a wrong old source/target must leave the
  // original source-only reading independently available and unsuppressed.
  const sourceURL=new URL('../src/public-reconstructed-body-reading.mjs',import.meta.url),moduleSource=await readFile(sourceURL,'utf8');
  const compile=await compileSourceExtraction({sourceURL,source:moduleSource,body:moduleSource.replace(/^import .*;$/gmu,'').replace(/export /gu,''),mockImports:['reviewedComplete'],suffix:'return {preparePublicReconstructedBodyReading,readPublicReconstructedBodyReading};'});
  for(const mutate of [g=>delete g.supersedes,g=>g.supersedes.sourceSHA='0'.repeat(64),g=>g.supersedes.targetSHA='0'.repeat(64),g=>g.supersedes.index=-1,g=>{g.target='其他譯文';g.targetSHA=H(g.target);},g=>{g.target+=prior.target;g.targetSHA=H(g.target);}]) {
   const all=structuredClone(reviewed),g=all.pages.find(p=>p.edition===pin.edition&&p.page===pin.page).groups.find(g=>g.supersedes);mutate(g);const api=compile({reviewedComplete:all});
   const held=api.readPublicReconstructedBodyReading(await api.preparePublicReconstructedBodyReading(args));
   assert.ok(held?.readings.some(r=>r.targetSHA===old.targetSHA));assert.ok(!held?.readings.some(r=>r.reviewedCompleteNativeGroup));assert.ok(!held?.supersededReadings?.length);negatives++;
  }
 }
 const boundary=pin.groups.find(g=>g.nextBoundary)?.nextBoundary;
 if(boundary){
  const next=doc.sections[boundary.page-1];assert.ok(next?.units?.length);const delayed=doc.sections.slice();
  delayed[boundary.page-1]={p:boundary.page};const delayedToken=await preparePublicReconstructedBodyReading({...args,sections:delayed});
  const pending=readPublicReconstructedBodyReading(delayedToken);assert.ok(pending);assert.ok(!pending.readings.some(r=>r.reviewedCompleteNativeGroup));assert.ok(pending.readings.length>0);
  delayed[boundary.page-1]=next;const available=readPublicReconstructedBodyReading(delayedToken);assert.deepEqual(available.readings.filter(r=>r.reviewedCompleteNativeGroup).map(r=>r.targetSHA),pin.groups.map(g=>g.targetSHA));negatives++;
  const u=next.units[0],text=u.text;u.text=u.orig=text+' drift';
  try{const stale=readPublicReconstructedBodyReading(delayedToken);assert.ok(stale?.readings.length&&!stale.readings.some(r=>r.reviewedCompleteNativeGroup));}
  finally{u.text=u.orig=text;}
  assert.ok(!readPublicReconstructedBodyReading(delayedToken)?.readings.some(r=>r.reviewedCompleteNativeGroup));negatives++;
  const copied=doc.sections.slice();copied[boundary.page-1]={...next,units:next.units.map(u=>({...u,boxes:u.boxes.map(b=>({...b}))}))};
  const foreign=readPublicReconstructedBodyReading(await preparePublicReconstructedBodyReading({...args,sections:copied}));assert.ok(foreign?.readings.length&&!foreign.readings.some(r=>r.reviewedCompleteNativeGroup));negatives++;
  let calls=0;const accessor=doc.sections.slice();Object.defineProperty(accessor,String(boundary.page-1),{get(){calls++;return next;}});
  const wrong=readPublicReconstructedBodyReading(await preparePublicReconstructedBodyReading({...args,sections:accessor}));assert.ok(wrong?.readings.length&&!wrong.readings.some(r=>r.reviewedCompleteNativeGroup));assert.equal(calls,0);negatives++;
 }
 override=s.units[pin.groups[0].rows[0].index].text;revision++;assert.ok(!card||!card.current());assert.equal(await run(job,body),null);override=null;negatives++;
 const fake={...s,units:s.units.map(u=>({...u,boxes:u.boxes.map(b=>({...b}))}))},sections=doc.sections.slice();sections[s.p-1]=fake;
 const forged=readPublicReconstructedBodyReading(await preparePublicReconstructedBodyReading({...args,section:fake,sections}));
 assert.ok(!forged?.readings.some(r=>r.reviewedCompleteNativeGroup));negatives++;
 assert.equal(await preparePublicReconstructedBodyReading({...args,edition:'0'.repeat(64)}),null);negatives++;
 const firstIndex=pin.groups[0].rows[0].index,priorBoundary=pin.groups[0].previousBoundary;
 if(priorBoundary){
  const previous=doc.sections[priorBoundary.page-1],missing=doc.sections.slice();delete missing[priorBoundary.page-1];
  const absent=readPublicReconstructedBodyReading(await preparePublicReconstructedBodyReading({...args,sections:missing}));assert.ok(!absent?.readings.some(r=>r.reviewedCompleteNativeGroup));negatives++;
  const forgedPrior=doc.sections.slice();forgedPrior[priorBoundary.page-1]={...previous,units:previous.units.map(u=>({...u,boxes:u.boxes.map(b=>({...b}))}))};
  const bad=readPublicReconstructedBodyReading(await preparePublicReconstructedBodyReading({...args,sections:forgedPrior}));assert.ok(!bad?.readings.some(r=>r.reviewedCompleteNativeGroup));negatives++;
  let calls=0;const accessor=doc.sections.slice();Object.defineProperty(accessor,String(priorBoundary.page-1),{get(){calls++;return previous;}});
  const wrong=readPublicReconstructedBodyReading(await preparePublicReconstructedBodyReading({...args,sections:accessor}));assert.ok(!wrong?.readings.some(r=>r.reviewedCompleteNativeGroup));assert.equal(calls,0);negatives++;
  const swapped=doc.sections.slice(),original=await preparePublicReconstructedBodyReading({...args,sections:swapped});assert.ok(readPublicReconstructedBodyReading(original));
  swapped[priorBoundary.page-1]=forgedPrior[priorBoundary.page-1];assert.ok(!readPublicReconstructedBodyReading(original)?.readings.some(r=>r.reviewedCompleteNativeGroup));swapped[priorBoundary.page-1]=previous;
  assert.ok(!readPublicReconstructedBodyReading(original)?.readings.some(r=>r.reviewedCompleteNativeGroup));negatives++;
 }
 const neighbor=priorBoundary?doc.sections[priorBoundary.page-1].units.at(-1):s.units[firstIndex-1],old=neighbor.text;neighbor.text=neighbor.orig=old+' drift';
 try{assert.equal(readPublicReconstructedBodyReading(token),null);}finally{neighbor.text=neighbor.orig=old;}
 assert.ok(!readPublicReconstructedBodyReading(token)?.readings.some(r=>r.reviewedCompleteNativeGroup));negatives++;
 const fontToken=await preparePublicReconstructedBodyReading(args),exactFontReading=readPublicReconstructedBodyReading(fontToken);
 assert.deepEqual(exactFontReading?.readings.filter(r=>r.reviewedCompleteNativeGroup).map(r=>r.targetSHA),pin.groups.map(g=>g.targetSHA));
 // Same canonical font partition is not sufficient for a mutated live
 // source: an exact runtime line witness must still bind the raw font IDs.
 const owned=nativeItemOwnershipForPage(s).rows[pin.groups[0].rows[0].index],first=owned.indices[0],font=args.raw.items[first].fontName,
  sameFont=args.raw.items.filter(r=>r.fontName===font);
 assert.ok(sameFont.length>0);const replacement='foreign-font-'+font;assert.ok(!args.raw.items.some(r=>r.fontName===replacement));
 for(const item of sameFont)item.fontName=replacement;
 try{
  assert.ok(!readPublicReconstructedBodyReading(fontToken)?.readings.some(r=>r.reviewedCompleteNativeGroup));
  const changed=readPublicReconstructedBodyReading(await preparePublicReconstructedBodyReading(args));assert.ok(!changed?.readings.some(r=>r.reviewedCompleteNativeGroup));
 }finally{for(const item of sameFont)item.fontName=font;}
 const revoked=readPublicReconstructedBodyReading(fontToken);assert.ok(!revoked?.readings.some(r=>r.reviewedCompleteNativeGroup));
 if(supersession){assert.ok(revoked?.readings.some(r=>r.targetSHA===supersession.supersedes.targetSHA));assert.ok(!revoked?.supersededReadings?.length);}
 negatives+=2;
 const reloaded=readPublicReconstructedBodyReading(await preparePublicReconstructedBodyReading(args));
 assert.deepEqual(reloaded?.readings.filter(r=>r.reviewedCompleteNativeGroup).map(r=>r.targetSHA),pin.groups.map(g=>g.targetSHA));
 return {groups:newRows.length,singletons:singleton.groups,members,newAffected:members-(proof.supersededReadings?.length??0),negatives:negatives+associations.negatives,associations};
}
