// Actual fixed original metadata only, two pages with fragmented raster paint.
// No OCR/model/render, no claim that the groups contain readable text.
import assert from 'node:assert/strict';
import {readFile,lstat,realpath} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import path from 'node:path';
import {getDocument,OPS,VerbosityLevel} from 'pdfjs-dist/legacy/build/pdf.mjs';
import {rasterBounds,captureSourceTextGeometry,ocrTextBox} from '../src/pdf-image-bounds.mjs';
import {sourceGraphicInventory} from '../src/source-graphic-inventory.mjs';
import {continuousGraphicStripAreas,graphicFragmentAreas,planImageCrops} from '../src/ocr-coverage.mjs';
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
   const prior=continuousGraphicStripAreas(context),plans=graphicFragmentAreas(context,prior),old=planImageCrops(regions,[],width,height);
   const members=plans.flatMap(x=>x.members);assert.deepEqual(plans.map(x=>x.members.length),id==='foamtec-10'?[537,404,155,127,107,103,98,85]:[233]);assert.equal(new Set(members.map(x=>x.index)).size,members.length);assert.ok(plans.length<=8);
   for(const x of members){assert.deepEqual(x.anchor,regions[x.index].ownerFigure);assert.ok(!prior.some(p=>p.members.some(m=>m.index===x.index)));}
   const memberIdentitySHA=H(JSON.stringify(members.map(m=>[m.operatorIndex,m.ordinal]))),groupSHA=H(JSON.stringify(plans.map(p=>[p.x,p.y,p.w,p.h,p.members.map(m=>[m.operatorIndex,m.ordinal,m.anchor])])));
   assert.equal(memberIdentitySHA,id==='foamtec-10'?'fede7ea11282b7e42c8e4e2f09964bc593cf47e622ddbfff5ab0ec29aaa9d454':'21ff40e3444548a9fad8f46d5bba3417162308b7595e547a6770eda2523cb280');
   assert.equal(groupSHA,id==='foamtec-10'?'c130c859c5a131dd1bc890c0ec644f8c06516dfe0099e646ed6c3280cb8049e2':'ba1ca9ddbb174e976dcb941c3145ae388552296c456dc9998666a64593741b1e');
   observe?.(id,page,members.map(x=>[x.operatorIndex,x.ordinal]));
   out.push({id,page,sourceRegions:regions.length,oldCrops:old.length,oldGrouped:prior.length,oldGroupMembers:prior.reduce((n,p)=>n+p.members.length,0),actualFragmentGroups:plans.length,actualFragmentMembers:members.length,groupSizes:plans.map(x=>x.members.length),memberIdentitySHA,groupSHA,annotation:inventory.annotation,unbound:inventory.unboundRaster,rendered:false,model:0,paintAuthority:false});
  }finally{await task.destroy();}
 }
 return out;
}
