// Existing fixed public original. Native source metadata only, no OCR, raster
// render, model call or placement acceptance. Reuse the retained 57-owner
// composited source group's exact identity, not a new semantic approval.
import assert from 'node:assert/strict';
import {readFile,lstat,realpath} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import path from 'node:path';
import {getDocument,OPS,VerbosityLevel} from 'pdfjs-dist/legacy/build/pdf.mjs';
import {rasterBounds,captureSourceTextGeometry,ocrTextBox} from '../src/pdf-image-bounds.mjs';
import {sourceGraphicInventory} from '../src/source-graphic-inventory.mjs';
import {continuousGraphicStripAreas,planImageCrops} from '../src/ocr-coverage.mjs';
import {publicCompositedSourceGroups} from '../src/public-composited-source-claims.mjs';
const H=x=>createHash('sha256').update(x).digest('hex');
export async function verifyContinuousGraphicStripSourceFixture(root){
 const manifest=await readFile(path.join(root,'manifest.json'));assert.equal(H(manifest),'18712042fed9d8f5d6cf903f365b2892f6be934f14910747b55de0e0e0e498a5');
 const m=JSON.parse(manifest).rows.find(x=>x.id==='amat-p5000-rit-teos');
 const file=path.join(await realpath(path.join(root,'fixtures')),m.id+'.pdf'),st=await lstat(file);
 assert.ok(st.isFile()&&!st.isSymbolicLink());assert.equal(await realpath(file),file);
 const source=await readFile(file);assert.equal(source.length,m.bytes);assert.equal(H(source),m.sha256);
 const group=publicCompositedSourceGroups.find(g=>g.kind==='strip-all'&&g.edition===m.sha256&&g.page===4&&g.rotation===0);
 assert.equal(group?.owners.length,57);
 const task=getDocument({data:new Uint8Array(source),disableFontFace:true,isEvalSupported:false,verbosity:VerbosityLevel.ERRORS});
 try{
  const doc=await task.promise,p=await doc.getPage(4),base=p.getViewport({scale:1}),v=p.getViewport({scale:Math.min(2.5,2200/Math.max(base.width,base.height))}),operatorList=await p.getOperatorList(),raw=await p.getTextContent(),paintReceipts=[],uprightNamed=[];
  assert.equal(doc.numPages,m.pages);assert.equal(base.rotation,0);
  const raster=rasterBounds(operatorList,OPS,{onRasterPaint:r=>paintReceipts.push(r),onUprightNamed:r=>uprightNamed.push(r)});
  const inventory=sourceGraphicInventory(operatorList,OPS,raster,paintReceipts,(await p.getAnnotations({intent:'any'})).length);
  const rect=([l,b,r,t])=>{const [x,y]=v.convertToViewportPoint(l,b),[a,e]=v.convertToViewportPoint(r,t);return {x:Math.min(x,a),y:Math.min(y,e),w:Math.abs(a-x),h:Math.abs(e-y)};};
  const regions=raster.map(box=>({...rect(box),ownerFigure:box})),textRegions=captureSourceTextGeometry(raw.items).map(box=>rect(ocrTextBox(box))),width=Math.ceil(v.width),height=Math.ceil(v.height);
  assert.equal(regions.length,463);
  const args={regions,paintReceipts,uprightNamed,textRegions,width,height,rotation:base.rotation,inventory,reviewedGroups:[group]};
  assert.equal(planImageCrops(regions,[],width,height).length,0,'prior per-member crop missed the full group');
  const plans=continuousGraphicStripAreas(args),matched=plans.filter(x=>x.reviewedGeometry);
  assert.equal(matched.length,1);const plan=matched[0];assert.equal(plan.members.length,57);
  assert.deepEqual(plan.members.map(x=>[x.operatorIndex,x.anchor]),group.owners.map(x=>[x.operatorIndex,x.anchor]));
  assert.equal(plans.filter(x=>!x.reviewedGeometry).length,0,'exact existing source is not re-OCR');
  assert.equal(continuousGraphicStripAreas({...args,textRegions:[...textRegions,plan.groupBox]}).length,0,'native overlap must remain held');
  return {members:57,sourceRegions:463,reviewedGeometry:1,addedOCR:0,rendered:false,model:0,paintAuthority:false};
 }finally{await task.destroy();}
}
