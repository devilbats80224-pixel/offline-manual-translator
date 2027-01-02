// Actual fixed original metadata only, two pages with fragmented raster paint.
// No OCR/model/render, no claim that the groups contain readable text.
import assert from 'node:assert/strict';
import {readFile,lstat,realpath} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import path from 'node:path';
import {getDocument,OPS,VerbosityLevel} from 'pdfjs-dist/legacy/build/pdf.mjs';
import {rasterBounds,captureSourceTextGeometry,ocrTextBox} from '../src/pdf-image-bounds.mjs';
import {sourceGraphicInventory} from '../src/source-graphic-inventory.mjs';
import {continuousGraphicStripAreas,graphicFragmentAreas,graphicFragmentContextAreas,wholePageGraphicFragmentPlan,takeWholePageGraphicFragmentObservation,imageTextCandidates,planImageCrops} from '../src/ocr-coverage.mjs';
import {publicCompositedSourceGroups} from '../src/public-composited-source-claims.mjs';
const H=x=>createHash('sha256').update(x).digest('hex');
export async function verifyGraphicFragmentSourceFixture(root,observe){
 const manifest=await readFile(path.join(root,'manifest.json'));assert.equal(H(manifest),'18712042fed9d8f5d6cf903f365b2892f6be934f14910747b55de0e0e0e498a5');
 const out=[];
 for(const [id,page,expected] of [['foamtec-10',1,2332],['amat-p5000-rit-teos',4,463]]){
  const m=JSON.parse(manifest).rows.find(x=>x.id===id),file=path.join(await realpath(path.join(root,'fixtures')),id+'.pdf'),st=await lstat(file);
  assert.ok(st.isFile()&&!st.isSymbolicLink());assert.equal(await realpath(file),file);
  const source=await readFile(file);assert.equal(source.length,m.bytes);assert.equal(H(source),m.sha256);
  const task=getDocument({data:new Uint8Array(source),disableFontFace:true,isEvalSupported:false,verbosity:VerbosityLevel.ERRORS});
  try{
   const doc=await task.promise,p=await doc.getPage(page),base=p.getViewport({scale:1}),v=p.getViewport({scale:Math.min(2.5,2200/Math.max(base.width,base.height))}),operatorList=await p.getOperatorList(),raw=await p.getTextContent(),paintReceipts=[],uprightNamed=[];
   assert.equal(doc.numPages,m.pages);assert.equal(base.rotation,0);
   const raster=rasterBounds(operatorList,OPS,{onRasterPaint:r=>paintReceipts.push(r),onUprightNamed:r=>uprightNamed.push(r)});
   const inventory=sourceGraphicInventory(operatorList,OPS,raster,paintReceipts,(await p.getAnnotations({intent:'any'})).length);
   const rect=([l,b,r,t])=>{const [x,y]=v.convertToViewportPoint(l,b),[a,e]=v.convertToViewportPoint(r,t);return {x:Math.min(x,a),y:Math.min(y,e),w:Math.abs(a-x),h:Math.abs(e-y)};};
   const regions=raster.map(box=>({...rect(box),ownerFigure:box})),textRegions=captureSourceTextGeometry(raw.items).map(box=>rect(ocrTextBox(box))),width=Math.ceil(v.width),height=Math.ceil(v.height);
   assert.equal(regions.length,expected);
   const reviewedGroups=publicCompositedSourceGroups.filter(g=>g.kind==='strip-all'&&g.edition===m.sha256&&g.page===page&&g.rotation===base.rotation);
   const context={regions,paintReceipts,uprightNamed,textRegions,width,height,rotation:base.rotation,inventory,reviewedGroups};
   const prior=continuousGraphicStripAreas(context),plans=graphicFragmentAreas(context,prior),old=planImageCrops(regions,[],width,height,{groupedPlans:[...prior,...plans],groupContext:context});
   // Preserve all previously fingerprinted actual geometry while allowing
   // additional physically valid contexts outside historic size gates.
   const previous=plans.filter(p=>p.groupBox.w>=18&&p.groupBox.h>=6&&p.groupBox.w*p.groupBox.h<=width*height*.3&&Math.min(3.5,1440/Math.max(p.w,p.h))>=1.18);
   const members=plans.flatMap(x=>x.members),previousMembers=previous.flatMap(x=>x.members);
   assert.deepEqual(previous.map(x=>x.members.length),id==='foamtec-10'?[537,404,155,127,107,103,98,85,78]:[233]);assert.equal(new Set(members.map(x=>x.index)).size,members.length);assert.equal(previousMembers.length,id==='foamtec-10'?1694:233);
   for(const x of members){assert.deepEqual(x.anchor,regions[x.index].ownerFigure);assert.ok(!prior.some(p=>p.members.some(m=>m.index===x.index)));}
   const memberIdentitySHA=H(JSON.stringify(members.map(m=>[m.operatorIndex,m.ordinal]))),groupSHA=H(JSON.stringify(plans.map(p=>[p.x,p.y,p.w,p.h,p.members.map(m=>[m.operatorIndex,m.ordinal,m.anchor])])));
   assert.equal(H(JSON.stringify(previous.slice(0,id==='foamtec-10'?8:previous.length).flatMap(p=>p.members.map(m=>[m.operatorIndex,m.ordinal])))),id==='foamtec-10'?'fede7ea11282b7e42c8e4e2f09964bc593cf47e622ddbfff5ab0ec29aaa9d454':'21ff40e3444548a9fad8f46d5bba3417162308b7595e547a6770eda2523cb280');
   assert.equal(H(JSON.stringify(previous.map(p=>[p.x,p.y,p.w,p.h,p.members.map(m=>[m.operatorIndex,m.ordinal,m.anchor])]))),id==='foamtec-10'?'f40d115c90a6abd77fe0f88abc59e7c576e78b29b64bcacc3324e0496919c07f':'ba1ca9ddbb174e976dcb941c3145ae388552296c456dc9998666a64593741b1e');
   observe?.(id,page,members.map(x=>[x.operatorIndex,x.ordinal]));
   const all=graphicFragmentContextAreas(context,prior),none=wholePageGraphicFragmentPlan([],all,context);
   const allSHA=H(JSON.stringify(all.map(p=>[p.x,p.y,p.w,p.h,p.members.map(m=>[m.operatorIndex,m.ordinal,m.anchor])])));
   assert.equal(allSHA,groupSHA);assert.equal(none.candidateGroups,plans.length);assert.equal(none.candidateMembers,members.length);assert.equal(none.scheduledMembers,members.length);assert.equal(none.heldGeometryMembers,0);assert.equal(none.observations.length,0);
   let syntheticActualGeometryPositive=0;
   if(id==='foamtec-10'){
    // Real source paint positions, invented OCR words solely for a
    // geometry/refusal test. This does NOT assert actual words exist here.
    const group=all.find(p=>p.members.some(m=>m.index===1869)&&p.members.some(m=>m.index===1875));assert.equal(group.members.length,78);
    const [a,b]=[1869,1875].map(i=>{assert.ok(group.members.some(m=>m.index===i));return regions[i];});
    const x=Math.min(a.x,b.x),y=Math.min(a.y,b.y),r=Math.max(a.x+a.w,b.x+b.w),t=Math.max(a.y+a.h,b.y+b.h),box={x,y,w:r-x,h:t-y};
    assert.equal(H(JSON.stringify(box)),'b2adf8088c075c4fc1865b80c5aa83c5740b073f2e435d7c13b78d931046ec7e');
    const mock={text:'CONTROL PANEL',confidence:96,bbox:{x0:x,y0:y,x1:r,y1:t}};
    assert.equal(imageTextCandidates([mock],{imageRegions:regions,textRegions}).labels.length,0);
    const q=wholePageGraphicFragmentPlan([mock],all,context),label=takeWholePageGraphicFragmentObservation(q.observations[0],context);
    assert.equal(q.crops.length,all.length);assert.equal(q.priorityCrops.length,1);assert.equal(q.priorityCrops[0],group);
    assert.ok(label?.readingOnly&&label.sourceGroupedObservation&&label.graphicMemberIDs.length===2&&!label.figure&&!label.box);
    assert.equal(takeWholePageGraphicFragmentObservation(q.observations[0],context,[{rect:box}]),null);
    assert.equal(wholePageGraphicFragmentPlan([{...mock,confidence:84}],all,context).observations.length,0);
    syntheticActualGeometryPositive++;
   }
   out.push({id,page,sourceRegions:regions.length,oldCrops:old.length,oldGrouped:prior.length,oldGroupMembers:prior.reduce((n,p)=>n+p.members.length,0),actualFragmentGroups:plans.length,actualFragmentMembers:members.length,groupSizes:plans.map(x=>x.members.length),memberIdentitySHA,groupSHA,geometryCandidates:none.candidateGroups,geometryMembers:none.candidateMembers,geometryHeldMembers:none.heldGeometryMembers,actualWholePageOCRObserved:0,syntheticActualGeometryPositive,allGeometrySHA:allSHA,annotation:inventory.annotation,unbound:inventory.unboundRaster,rendered:false,model:0,paintAuthority:false});
  }finally{await task.destroy();}
 }
 return out;
}
