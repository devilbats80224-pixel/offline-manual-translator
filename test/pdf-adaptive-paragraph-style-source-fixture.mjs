import assert from 'node:assert/strict';
import {resolveAdaptiveParagraphStyles} from '../src/pdf-adaptive-paragraph-style.mjs';
import catalog from '../src/public-reconstructed-body-catalog.json' with {type:'json'};
import {translationIssues} from '../src/translation-quality.mjs';
import {printedNumericInvariant} from '../src/printed-literal-policy.mjs';
import {acceptsApprovedEtchText} from '../src/etch-equipment-terms.mjs';
import {acceptsApprovedBrandText} from '../src/approved-consumable-brands.mjs';
import {readPublisherResidueToolRelation,resolvePublisherResidueToolCommittedTarget} from '../src/publisher-residue-tool-relations.mjs';
import {createHash} from 'node:crypto';
const HASH=t=>createHash('sha256').update(t).digest('hex');
export async function verifyActualAdaptiveParagraphStyleFixture(source){
 assert.equal(HASH(source),'b9ca42d0d48d396d82ea045f3d6eedf300684ecdb3d21c364987b9895b9b3154');
const context={prev:'Step 3:'},target=readPublisherResidueToolRelation(source,context),H=t=>createHash('sha256').update(t).digest('hex');
const focus='UNLOAD ScrubPAD AS NECESSARY',at=source.indexOf(focus),base={bold:false,italic:false,ink:'#000000'},bold={...base,bold:true};
const runs=[{text:source.slice(0,at),...base},...focus.split(' ').map(text=>({text,...bold})),{text:source.slice(at+focus.length),...base}];
const args={source,target,context,runs,approvedTargetCurrent:()=>true};
{
 assert.equal(H(target),'479f5b63bb4ef67aafee1421bee72ae0f0079606c80429a1bfdb2f13de9d3d56');
 const plan=resolveAdaptiveParagraphStyles(args);assert.ok(plan);assert.deepEqual(plan.baseStyle,base);
 assert.equal(plan.styles.length,1);assert.deepEqual({...plan.styles[0],start:0,end:0},{start:0,end:0,...bold});
 assert.equal(target.slice(plan.styles[0].start,plan.styles[0].end),'視需要清除 ScrubPAD 研磨墊附著的沉積物');
}
{
 const sourceFocus='('+focus+')',i=source.indexOf(sourceFocus);
 const p=resolveAdaptiveParagraphStyles({...args,runs:[{text:source.slice(0,i),...base},{text:sourceFocus,...bold},{text:source.slice(i+sourceFocus.length),...base}]});
 assert.ok(p);assert.equal(target.slice(p.styles[0].start,p.styles[0].end),'（視需要清除 ScrubPAD 研磨墊附著的沉積物）');
}
{
 assert.equal(resolveAdaptiveParagraphStyles({...args,approvedTargetCurrent:()=>false}),null);
 assert.equal(resolveAdaptiveParagraphStyles({...args,target:target.replace('清除 ScrubPAD 研磨墊','清除 ScrubPAD 清潔研磨墊')}),null);
 assert.equal(resolveAdaptiveParagraphStyles({...args,runs:runs.map(r=>r.bold?{...r,ink:'#ff0000'}:r)}),null);
 assert.equal(resolveAdaptiveParagraphStyles({...args,runs:runs.map((r,i)=>i===2?{...r,text:'OTHER'}:r)}),null);
}
{
 const old=catalog.find(p=>p.edition==='e0d1ddd1ce70631d6b9eec37859238098472c962a8028444de849a10c5d07acf'&&p.page===5).primaryGroups.flatMap(g=>g.rows).find(r=>r.index===4);
 assert.equal(H(source),old.sourceSHA);assert.equal(H(old.target),old.targetSHA);assert.equal(old.targetSHA,'76907a1ac23764bfefce11a1ec022662d44df7d2461e97482fd73cdfd326db2b');
 const selected=resolvePublisherResidueToolCommittedTarget(source,context,old.target);assert.equal(selected?.target,old.target);assert.equal(selected?.canonical,target);assert.equal(selected?.variant,true);
 assert.equal(translationIssues(source,old.target,true).length,0);assert.equal(printedNumericInvariant(source,old.target).exact,true);assert.equal(acceptsApprovedEtchText(source,old.target),true);assert.equal(acceptsApprovedBrandText(source,old.target),true);
 const sourceFocus='('+focus+')',i=source.indexOf(sourceFocus),p=resolveAdaptiveParagraphStyles({...args,target:old.target,committedTarget:old.target,runs:[{text:source.slice(0,i),...base},{text:sourceFocus,...bold},{text:source.slice(i+sourceFocus.length),...base}]});
 assert.ok(p);assert.equal(old.target.slice(p.styles[0].start,p.styles[0].end),'（視需要清除 ScrubPAD 清潔研磨墊附著的沉積物）');
 assert.equal(resolvePublisherResidueToolCommittedTarget(source,context,old.target.replace('去離子水','清水')),null);
 assert.equal(resolvePublisherResidueToolCommittedTarget(source,context,old.target.replace('360','280')),null);
 assert.equal(resolvePublisherResidueToolCommittedTarget(source.replace('AS NECESSARY','EVERY TIME'),context,old.target),null);
 assert.equal(resolveAdaptiveParagraphStyles({...args,target:old.target,committedTarget:old.target+'其他'}),null);
}
{
 const {readFile}=await import('node:fs/promises'),app=await readFile(new URL('../src/app.mjs',import.meta.url),'utf8'),a=app.indexOf('const ordinaryAdaptivePreviewCovers='),b=app.indexOf('function prepareReviewedDamagedExportCover',a);assert.ok(a>=0&&b>a);
 const make=new Function('resolvePublisherResidueToolCommittedTarget','resolveOrdinaryPrimaryAdaptiveTarget','readPublicPrimaryBodyReading','termsFor','captureScopedLexicalInputCurrent','captureScopedLexicalResultCurrent','defaultTerms','activeGlossary','verifiedPublicSource','maintenanceRenderingContext','chamberScopeFor','documentMaintenanceFor','__LITE__','nativeParagraphReadings',app.slice(a,b)+'return prepareOrdinaryAdaptivePreviewCover;');
 const old=catalog.find(p=>p.edition==='e0d1ddd1ce70631d6b9eec37859238098472c962a8028444de849a10c5d07acf'&&p.page===5).primaryGroups.flatMap(g=>g.rows).find(r=>r.index===4);
 const unit={orig:source,text:source,tr:null},mark={...old,text:old.target,primaryOnly:true,nativeOnly:false},section={units:[unit]},body={lines:[source],result:[old.target]},j={doc:{sections:[section],prepareOrdinaryAdaptiveParagraphPreview:()=>{}},sections:[body]};
 const cover=make(resolvePublisherResidueToolCommittedTarget,()=>null,u=>u===unit?mark:null,()=>new Map(),()=>null,()=>()=>true,()=>'',()=>'',()=>null,()=>context,()=>null,()=>null,false,new WeakMap());
 const selected=cover(j,1,'mobile');assert.equal(selected?.rows[0].target,old.target);assert.notEqual(selected?.rows[0].target,target);assert.equal(selected.current(),true);body.result[0]='未核准';assert.equal(selected.current(),false);assert.equal(cover(j,1,'mobile'),null);
}
 return Object.freeze({sourceSHA:HASH(source),checks:5,physicalAcceptance:false});
}
