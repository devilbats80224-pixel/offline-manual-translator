// Source-only test seam for the actual full-target planning branch. The
// controlled measure is NOT browser/font/physical acceptance evidence.
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {fitPdfRows,pdfWrapAtoms} from '../src/layout-report.mjs';
import {verifiedConsumableMaterialList} from '../src/approved-consumable-brands.mjs';
import {compactPdfHeading,preferredVerifiedDiamondRow,preferredVerifiedUltraSolvRow} from '../src/supply-labels.mjs';
export async function verifyGenericFullTargetPlan(unit,target){
 const source=await readFile(new URL('../src/layout.mjs',import.meta.url),'utf8'),a=source.indexOf('          let glyphs=styledAtoms(t.tr);'),b=source.indexOf('          let compactScopedControl=false,compactMethod=false;',a);
 assert.ok(a>=0&&b>a);
 const run=new Function('t','genericPageToken','m','fitPdfRows','styledAtoms','styleFont','traitsAt','emphasis','contextualActive','verifiedConsumableMaterialList','compactPdfHeading','preferredVerifiedDiamondRow','preferredVerifiedUltraSolvRow','scale','rejectGenericOwner',source.slice(a,b)+'return {compact,found,draw,boxes};');
 const t={orig:unit.orig,tr:target,boxes:unit.boxes},scale=2.5;
 function inspect(token,{wide=false,narrow=false,live=true}={}){
  let rejections=0;const m={font:'',measureText(text){const size=Number(this.font);return {width:wide?100000:([...text].reduce((n,c)=>n+(/\p{Script=Han}/u.test(c)?1:.55),0)*size*scale*(narrow ? .1 : 1))};}};
  const result=run(t,token,m,fitPdfRows,pdfWrapAtoms,size=>String(size),()=>({bold:false,italic:false}),null,false,verifiedConsumableMaterialList,compactPdfHeading,preferredVerifiedDiamondRow,preferredVerifiedUltraSolvRow,scale,()=>{rejections++;return live?'rejected':'stale';});
  return {result,rejections};
 }
 // The real ordinary planner still selects the prior compact role first.
 const old=inspect(null);assert.equal(old.result.compact,true);assert.equal(old.rejections,0);
 // A controlled strict token chooses the exact whole target or holds. Its
 // selection here is not an owner-mint test; runtime private admission stays.
 const next=inspect(Object.freeze({}));if(next.result==='rejected')assert.equal(next.rejections,1);else{
  assert.equal(next.result.compact,false);assert.equal(next.result.found,true);assert.equal(next.result.boxes,unit.boxes);assert.equal(next.result.draw.length,1);assert.equal(next.result.draw[0].box,unit.boxes[0]);assert.equal(next.result.draw[0].s,target);assert.equal(next.rejections,0);
 }
 // A second explicitly controlled width proves there is no forced
 // compact choice when the exact complete target fits the original box.
 const full=inspect(Object.freeze({}),{narrow:true});assert.equal(full.rejections,0);assert.equal(full.result.compact,false);assert.equal(full.result.found,true);assert.equal(full.result.draw[0].s,target);assert.equal(full.result.draw[0].box,unit.boxes[0]);
 const priorFull=inspect(null,{narrow:true});assert.equal(priorFull.result.compact,true);
 const material=verifiedConsumableMaterialList(unit.orig),priorTarget=material?.full===target?material.compact:compactPdfHeading(unit.orig,target);
 assert.ok(priorTarget);assert.equal(priorFull.result.draw[0].s,priorTarget,'native ordinary compact role uses its exact current approved wording, which may already equal the full target');
 const noFit=inspect(Object.freeze({}),{wide:true});assert.deepEqual(noFit,{result:'rejected',rejections:1});
 const stale=inspect(Object.freeze({}),{wide:true,live:false});assert.deepEqual(stale,{result:'stale',rejections:1});
 const absent=inspect(null,{wide:true});assert.equal(absent.result.compact,true);assert.equal(absent.result.found,false);assert.equal(absent.rejections,0);
 return next.result==='rejected'?'held':'full';
}
